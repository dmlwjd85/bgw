#!/usr/bin/env python3
"""목소리 창고: Qwen3-TTS로 게임 대사를 녹음하고, 새 목소리를 만들어 모아 둔다.  쓰는 법은 SKILL.md"""
import argparse, json, os, re, subprocess, sys, time, warnings, zlib
warnings.filterwarnings('ignore')
os.environ.setdefault('HF_HUB_DISABLE_PROGRESS_BARS', '1'); os.environ.setdefault('TRANSFORMERS_VERBOSITY', 'error')
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOME = os.path.expanduser(os.environ.get('VOICE_HOME', '~/.voice-studio'))
MINE = os.path.abspath(os.environ.get('VOICE_EXTRA', 'voices'))            # 새로 만든 목소리를 두는 곳(지금 폴더의 voices)
PY = os.path.join(HOME, 'v', 'bin', 'python')
if os.name == 'nt': PY = os.path.join(HOME, 'v', 'Scripts', 'python.exe')
if os.path.exists(PY) and os.path.realpath(sys.prefix) != os.path.realpath(os.path.join(HOME, 'v')):
    sys.exit(subprocess.call([PY, os.path.abspath(__file__)] + sys.argv[1:]))
REPO = dict(base='Qwen/Qwen3-TTS-12Hz-1.7B-Base', custom='Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice', design='Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign',
            asr='openai/whisper-large-v3-turbo', sex='alefiury/wav2vec2-large-xlsr-53-gender-recognition-librispeech')
SR = 24000


# ── 모델 ────────────────────────────────────────────────────────────────
def need(name):
    d = f'{HOME}/m/{name}'
    if not os.path.exists(d+'/.ok'):
        from huggingface_hub import snapshot_download
        print('받는 중:', REPO[name], flush=True)
        for i in range(14):                                                # 여럿이 쓰는 주소라 허깅페이스가 잠깐씩 막는다(429). 기다렸다 이어 받는다
            try: snapshot_download(REPO[name], local_dir=d, max_workers=2, ignore_patterns=['*.bin']); break
            except Exception as e:
                if i == 13: raise
                w = min(75, 6*2**i); print(f'  {"잠깐 막혀서" if "429" in repr(e)+repr(e.__cause__) else "끊겨서"} {w}초 뒤에 이어 받아요', flush=True); time.sleep(w)
        open(d+'/.ok', 'w').close()
    return d


def tts(kind):
    import contextlib, io, torch
    with contextlib.redirect_stdout(io.StringIO()): from qwen_tts import Qwen3TTSModel
    gpu = torch.cuda.is_available()
    if not gpu: torch.set_num_threads(os.cpu_count() or 2)
    return Qwen3TTSModel.from_pretrained(need(kind), device_map='cuda:0' if gpu else 'cpu', dtype=torch.bfloat16, attn_implementation='sdpa')


def room():                                                                # 한 묶음에 넣을 줄 수: 메모리에 맞춘다
    import torch
    if torch.cuda.is_available(): g = torch.cuda.get_device_properties(0).total_memory/2**30; return (max(4, int(g*2)), max(8, int(g*3)))
    try: g = os.sysconf('SC_PAGE_SIZE')*os.sysconf('SC_PHYS_PAGES')/2**30
    except Exception: g = 8
    return (10, 24) if g < 12 else (24, 40)


def speak(m, texts, prompts=None, speaker=None, styles=None, cap=200):     # 한 줄씩 풀어 메모리를 아낀다
    import numpy as np, torch
    n = len(texts); ids = m._tokenize_texts([m._build_assistant_text(t) for t in texts]); kw = m._merge_generate_kwargs(max_new_tokens=cap); st = m.model.speech_tokenizer
    with torch.inference_mode():
        if prompts:
            C, _ = m.model.generate(input_ids=ids, ref_ids=[m._tokenize_texts([m._build_ref_text(p.ref_text)])[0] for p in prompts], voice_clone_prompt=m._prompt_items_to_voice_clone_prompt(prompts),
                                    languages=['Korean']*n, non_streaming_mode=False, **kw)
        else:
            C, _ = m.model.generate(input_ids=ids, instruct_ids=[m._tokenize_texts([m._build_instruct_text(s)])[0] if s else None for s in styles], languages=['Korean']*n,
                                    **({'speakers': [speaker]*n} if speaker else {}), non_streaming_mode=True, **kw)
        W = []
        if not hasattr(m, 'hush'): m.hush = st.encode(np.zeros(SR, 'float32'), sr=SR).audio_codes[0][6:10]      # 뒤에 조용한 조각을 붙여야 끝소리가 뚝 끊기지 않는다
        for i, c in enumerate(C):
            r = prompts[i].ref_code[-25:].to(c.device) if prompts else c[:0]; k = torch.cat([r, c, m.hush.to(c.device)], 0)
            w, _ = st.decode([{'audio_codes': k}]); W.append(w[0][int(len(r)/len(k)*len(w[0])):])
    return W


# ── 소리 다듬기와 재기 ──────────────────────────────────────────────────
def read(p):
    import numpy as np
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'file:'+p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(b, np.float32).copy()


def tidy(x, head=.05, tail=.14, lufs=-16.):                                # 앞뒤 빈 곳을 자르고 크기를 맞춘다
    import numpy as np, pyloudnorm as pl
    n = int(.02*SR); e = np.sqrt(np.convolve(x**2, np.ones(n)/n, 'same')); on = np.where(e > max(e.max()*.012, 8e-5))[0]
    z = on[-1]; cut = 20*np.log10((np.sqrt(np.mean(x[max(0, z-int(.06*SR)):max(1, z-int(.03*SR))]**2))+1e-9)/(np.abs(x).max()+1e-9))     # 소리가 사라지기 바로 앞의 크기. 크면 뚝 끊긴 것
    y = x[max(0, on[0]-int(head*SR)):min(len(x), z+int(.06*SR))].copy(); k = min(len(y), int(.012*SR)); y[:k] *= np.linspace(0, 1, k); k = min(len(y), int((.17 if cut > -30 else .045)*SR)); y[-k:] *= .5+.5*np.cos(np.linspace(0, np.pi, k))
    y = np.concatenate([y, np.zeros(int(tail*SR), y.dtype)]); g = pl.Meter(SR).integrated_loudness(y if len(y) > SR*.5 else np.concatenate([y, np.zeros(SR, y.dtype)])); y = y*10**((lufs-g)/20)
    if np.abs(y).max() > .95: s = np.abs(y) > .7; y[s] = np.sign(y[s])*(.7+.25*np.tanh((np.abs(y[s])-.7)/.25))
    return y, round(float(cut), 1)


def pitch(x):
    import numpy as np, parselmouth
    f = parselmouth.Sound(x.astype('float64'), SR).to_pitch(pitch_floor=65, pitch_ceiling=600).selected_array['frequency']; f = f[f > 0]
    if not len(f): return 0, 0
    st = 12*np.log2(f/np.median(f)); return round(float(np.median(f))), round(float(np.percentile(st, 95)-np.percentile(st, 5)), 1)


def pace(x, text):                                                         # 쉼을 뺀 1초에 몇 글자
    import numpy as np
    n = int(.02*SR); e = np.array([np.sqrt(np.mean(x[i:i+n]**2)) for i in range(0, max(1, len(x)-n), n)]); return round(len(re.sub(r'[^가-힣0-9A-Za-z]', '', text))/max(.2, float((e > e.max()*.03).sum())*.02), 1)


L_ = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'; V_ = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'; T_ = ['']+list('ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ')
DD = {'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ'}
EE = dict(zip('ㄲㅋㄳㄺㅅㅆㅈㅊㅌㅎㅍㅄㄿㄵㄶㄻㄼㄽㄾㅀ', 'ㄱㄱㄱㄱㄷㄷㄷㄷㄷㄷㅂㅂㅂㄴㄴㅁㄹㄹㄹㄹ')); VV = {'ㅐ': 'ㅔ', 'ㅒ': 'ㅔ', 'ㅖ': 'ㅔ', 'ㅙ': 'ㅔ', 'ㅚ': 'ㅔ', 'ㅞ': 'ㅔ', 'ㅢ': 'ㅣ'}; TT = dict(zip('ㄲㄸㅃㅆㅉ', 'ㄱㄷㅂㅅㅈ'))


def number(n):                                                             # 12 → 십이
    if n == 0: return '영'
    o = ''
    for i, big in enumerate(('', '만', '억')):
        q = n // 10000**i % 10000
        if q: w = ''.join(('' if d == 1 and u else '영일이삼사오육칠팔구'[d])+u for u, d in zip(('천', '백', '십', ''), (q//1000, q//100 % 10, q//10 % 10, q % 10)) if d); o = ('' if w == '일' and big == '만' else w)+big+o
    return o


def plain(t): return re.sub(r'[^가-힣.!?]', '', re.sub(r'\d[\d,]*', lambda m: number(int(m[0].replace(',', ''))), t))


def sounds(t):                                                             # 받침 이어 읽기를 풀어 글자마다 소리 나는 자모로. 문장을 넘어서는 잇지 않는다
    return [x for p in re.split(r'[.!?]+', plain(t)) for x in _sounds(p)]


def _sounds(t):
    S = []
    for c in t: n = ord(c)-0xAC00; S.append([L_[n//588], V_[n % 588//28], T_[n % 28]])
    for a, b in zip(S, S[1:]):
        f = a[2]; q = EE.get(f, f)
        if f and b[0] == 'ㅇ' and f != 'ㅇ':
            d = DD.get(f, f); a[2] = d[0] if len(d) > 1 else ''; b[0] = d[-1] if d[-1] != 'ㅎ' else (a[2] or 'ㅇ')
            if d[-1] == 'ㅎ' and len(d) > 1: a[2] = ''
        elif f in ('ㅎ', 'ㄶ', 'ㅀ') and b[0] in 'ㄱㄷㅈ': b[0] = {'ㄱ': 'ㅋ', 'ㄷ': 'ㅌ', 'ㅈ': 'ㅊ'}[b[0]]; a[2] = '' if f == 'ㅎ' else DD[f][0]
        elif f and b[0] == 'ㅎ' and q in ('ㄱ', 'ㄷ', 'ㅂ'): b[0] = {'ㄱ': 'ㅋ', 'ㄷ': 'ㅌ', 'ㅂ': 'ㅍ'}[q]; a[2] = ''
        elif f and q in ('ㄱ', 'ㄷ', 'ㅂ') and b[0] in 'ㄴㅁ': a[2] = {'ㄱ': 'ㅇ', 'ㄷ': 'ㄴ', 'ㅂ': 'ㅁ'}[q]
        elif (f, b[0]) in (('ㄴ', 'ㄹ'), ('ㄹ', 'ㄴ')): a[2] = b[0] = 'ㄹ'
    return [TT.get(x[0], x[0]).replace('ㅇ', '')+VV.get(x[1], x[1])+EE.get(x[2], x[2]) for x in S]


def spell(t): return ''.join(sounds(t))


GHOST = re.compile(r'(한글\s*자막.*|자막\s*제공.*|자막은 설정.*|시청해\s*주셔서.*|구독과\s*좋아요.*|(MBC|KBS|SBS) 뉴스.*|다음 영상에서.*)$')


def quick():                                                               # 요즘 CPU는 짧은 소수(bfloat16)로 셈하면 몇 배 빠르다
    try: return bool(re.search(r'amx_bf16|avx512_bf16', open('/proc/cpuinfo').read()))
    except Exception: return False


EAR = []


def ears():                                                                # 받아쓰기 모델(한 번만 올린다)
    if not EAR:
        import torch
        from transformers import WhisperForConditionalGeneration, WhisperProcessor
        g = torch.cuda.is_available(); ty = torch.float16 if g else torch.bfloat16 if quick() else torch.float32; d = need('asr'); g or torch.set_num_threads(os.cpu_count() or 2)
        EAR[:] = [WhisperForConditionalGeneration.from_pretrained(d, dtype=ty, attn_implementation='sdpa').eval().to('cuda' if g else 'cpu'), WhisperProcessor.from_pretrained(d), ty, 12 if g else 4]
    return EAR


def hear(items, gap=.6, cap=27.):                                          # [(이름, 소리, 글)] → {이름: (틀린 %, 들린 글)}. 28초씩 이어 붙여 한꺼번에 받아쓴다
    import numpy as np, torch
    from rapidfuzz.distance import Levenshtein as Lv
    if not items: return {}
    m, pro, ty, k = ears(); P = []; cur = []; n = 0; out = {}; T = []
    for it in items:
        s = len(it[1])/SR+gap
        if cur and n+s > cap: P.append(cur); cur = []; n = 0
        cur.append(it); n += s
    if cur: P.append(cur)
    for i in range(0, len(P), k):
        A = []
        for c in P[i:i+k]:
            a = np.concatenate([np.concatenate([it[1], np.zeros(int(gap*SR))]) for it in c]).astype(np.float32)
            A.append(np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-f', 'f32le', '-ar', '16000', '-'], input=a.tobytes(), capture_output=True).stdout, np.float32)[:480000].copy())
        with torch.inference_mode(): T += pro.batch_decode(m.generate(pro(A, sampling_rate=16000, return_tensors='pt').input_features.to(m.device, ty), language='ko', task='transcribe', num_beams=1, max_new_tokens=430), skip_special_tokens=True)
    for c, t in zip(P, T):
        t = GHOST.sub('', t.strip()); G = sounds(t); raw = re.sub(r'[.!?]', '', plain(t)); at = np.cumsum([0]+[len(x) for x in G]); got = ''.join(G); W = [spell(it[2]) for it in c]; w = ''.join(W); miss = np.zeros(len(w)+1); O = Lv.opcodes(w, got); k = 0
        for op in Lv.editops(w, got): miss[min(op.src_pos, len(w)-1)] += 1
        def to(p): return next((o.dest_start+min(p-o.src_start, o.dest_end-o.dest_start) for o in O if o.src_start <= p < o.src_end), len(got))
        for it, x in zip(c, W): u, v = to(k), to(k+len(x)); out[it[0]] = (round(100*float(miss[k:k+len(x)].sum())/max(1, len(x))), ''.join(q for q, z in zip(raw, at) if u <= z < v)); k += len(x)
    return out


# ── 창고 ────────────────────────────────────────────────────────────────
def shelf():
    R = {}
    for d in dict.fromkeys((os.path.join(HERE, 'voices'), MINE)):
        if os.path.exists(d+'/voices.json'):
            for k, v in json.load(open(d+'/voices.json', encoding='utf8')).items(): R[k] = {**v, 'dir': d}
    return R


def pick(R, v):
    if v in R: return v
    for k, x in R.items():
        if x['name'].replace(' ', '') == v.replace(' ', ''): return k
    sys.exit(f'"{v}" 목소리가 없어요. 있는 것: '+', '.join(f"{k}({x['name']})" for k, x in R.items()))


def job(name, J):                                                          # 모델을 하나씩만 올리려고 따로 띄운다
    p = f'{HOME}/job-{os.getpid()}.json'; json.dump(J, open(p, 'w', encoding='utf8'), ensure_ascii=False)
    r = subprocess.run([sys.executable, os.path.abspath(__file__), name, p], stderr=subprocess.PIPE, text=True)
    if r.returncode: sys.stderr.write(r.stderr[-1500:]); sys.exit(f'멈췄어요({name}, {r.returncode}). 메모리가 모자라면 --batch를 줄이세요. 다시 부르면 하던 데서 이어집니다.')
    D = json.load(open(p, encoding='utf8')); os.remove(p); return D


def _gen(p):
    import soundfile as sf, torch
    D = json.load(open(p, encoding='utf8')); R = shelf(); end = D['end']; A, B = room(); made = 0.; t0 = time.time()
    for kind in ('clone', 'preset'):
        J = sorted([j for j in D['jobs'] if (R[j['voice']]['kind'] == kind) and not os.path.exists(j['file'])], key=lambda j: (len(j['say']), j['key']))
        if not J: continue
        if time.time() > end: continue
        m = tts('base' if kind == 'clone' else 'custom'); P = {}; n = D['batch'] or (A if kind == 'clone' else B)
        for v in {j['voice'] for j in J} if kind == 'clone' else ():
            x = R[v]; P[v] = m.create_voice_clone_prompt(ref_audio=(read(os.path.join(x['dir'], x['ref'])), SR), ref_text=x['text'])[0]
        if kind == 'preset': J.sort(key=lambda j: (j['voice'], len(j['say'])))
        i = 0
        while i < len(J):
            if time.time() > end: break
            b = J[i:i+n] if kind == 'clone' else [j for j in J[i:i+n] if j['voice'] == J[i]['voice']]; i += len(b); torch.manual_seed(zlib.crc32((b[0]['key']+b[0]['file']).encode()) % 2**31); T = [j['say'] for j in b]; cap = int(12.5*(3+max(map(len, T))*.42))
            W = speak(m, T, prompts=[P[j['voice']] for j in b], cap=cap) if kind == 'clone' else speak(m, T, speaker=R[b[0]['voice']]['speaker'], styles=[j.get('style') or R[j['voice']].get('style', '') for j in b], cap=cap)
            for j, w in zip(b, W): sf.write(j['file']+'.part.wav', w, SR); os.replace(j['file']+'.part.wav', j['file'])
            made += sum(map(len, W))/SR; print(f'  {i}/{len(J)}줄, 소리 {made:.0f}초, 걸린 {time.time()-t0:.0f}초', flush=True)
        del m
    json.dump(D, open(p, 'w', encoding='utf8'), ensure_ascii=False)


def _check(p):
    D = json.load(open(p, encoding='utf8')); I = []; M = {}
    for j in D['jobs']:
        x = read(j['file'])
        if len(x) < SR*.2: M[j['file']] = dict(err=100, cut=0, f0=0, swing=0, pace=0, sec=0, heard=''); continue
        y, cut = tidy(x); f, s = pitch(y); M[j['file']] = dict(cut=cut, f0=f, swing=s, pace=pace(y, j['say']), sec=round(len(y)/SR, 2)); I.append((j['file'], y, j['say']))
    H = hear(I)                                                            # 길게 묶으면 비슷한 줄을 통째로 빠뜨리기도 한다. 걸린 줄만 짧게 묶어 다시 듣는다
    for k, v in hear([i for i in I if H[i[0]][0] > 9], cap=9.).items(): H[k] = min(H[k], v)
    for k, (e, h) in H.items(): M[k].update(err=e, heard=h)
    D['marks'] = M; json.dump(D, open(p, 'w', encoding='utf8'), ensure_ascii=False)


def bad(m, v):                                                             # 다시 뽑아야 하는 까닭
    w = []
    if m['err'] > 9: w.append(f"발음 {m['err']}%")
    if m['cut'] > -15: w.append('끝이 끊김')
    if v.get('f0') and m['f0'] and not .6 < m['f0']/v['f0'] < 1.65: w.append(f"높이 {m['f0']}Hz")
    if m['pace'] and not 2.6 < m['pace'] < 11: w.append(f"빠르기 {m['pace']}")
    return w


def save(x, out, kbps):
    import soundfile as sf
    if out.endswith('.wav'): sf.write(out, x, SR); return
    b = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', f'{kbps}k', 'file:'+out], input=x.astype('float32').tobytes(), capture_output=True)
    if b.returncode: sys.exit(b.stderr.decode()[-400:])


def lines(a, R):
    src = json.load(open(a.lines, encoding='utf8')) if os.path.exists(a.lines) else {'line': a.lines}; L = []
    for k, v in src.items():
        v = {'text': v} if isinstance(v, str) else v; t = v.get('say') or v['text']; voice = pick(R, v.get('voice') or a.voice or sys.exit(f'{k}: 목소리가 정해지지 않았어요(--voice)'))
        L.append(dict(key=k, say=re.sub(r'\s*[~～]+', '', t) if re.search(r'[~～]+\s*[.!?]', t) else re.sub(r'\s*[~～]+', '!', t), voice=voice, style=v.get('style') or a.style))
    odd = [j['key'] for j in L if re.search(r'[0-9A-Za-z]', j['say'])]
    if odd: print(f'숫자나 영문이 든 줄 {len(odd)}개: 잘못 읽기 쉬우니 "say"에 읽을 글을 한글로 적어 주세요 →', ', '.join(odd[:12]), flush=True)
    return L


def nook(p): return os.path.join(HOME, 'takes', f'{zlib.crc32(os.path.abspath(p).encode()):08x}')   # 임시 소리는 게임 폴더가 아니라 여기에


def say(a):
    R = shelf(); L = lines(a, R); os.makedirs(a.out, exist_ok=True); raw = nook(a.out); os.makedirs(raw, exist_ok=True); note = os.path.join(raw, 'marks.json'); end = time.time()+(a.minutes*60 if a.minutes else 9e9)
    M = json.load(open(note, encoding='utf8')) if os.path.exists(note) else {}; fin = lambda j: os.path.join(a.out, f"{j['key']}.{a.ext}"); put_ = [0, 0.]
    todo = sorted([j for j in L if a.force or not os.path.exists(fin(j))], key=lambda j: len(j['say'])); print(f'모두 {len(L)}줄, 녹음할 {len(todo)}줄', flush=True)
    tag = lambda j, n: os.path.join(raw, f"{j['key']}.{j['voice']}.{zlib.crc32((j['say']+str(j['style'])).encode()):08x}.{n}.wav")
    takes = lambda j: sorted((sum((3 if 'Hz' in w else 1) for w in bad(M[t], R[j['voice']])), M[t]['err'], M[t]['cut'] > -20, t) for n in range(a.retry+1) for t in [tag(j, n)] if t in M)
    good = lambda j: any(x[0] == 0 for x in takes(j)); late = lambda: time.time() > end-15

    def same(j):                                                           # 다시 뽑아도 똑같이 들리면 받아쓰기가 모르는 이름이다. 그만 뽑는다
        H = [spell(M[t]['heard']) for *_, t in takes(j) if all(w.startswith('발음') for w in bad(M[t], R[j['voice']]))]; return len(set(H)) < len(H)

    def check(J):
        C = [j for j in J if os.path.exists(j['file']) and j['file'] not in M]
        for i in range(0, len(C), 80):
            if late(): return
            M.update(job('_check', dict(jobs=C[i:i+80]))['marks']); json.dump(M, open(note, 'w', encoding='utf8'), ensure_ascii=False)

    def put(J):                                                            # 가장 잘 나온 것을 다듬어 넣는다
        for j in J:
            T = takes(j)
            if T: y, _ = tidy(read(T[0][3])); save(y, fin(j), a.kbps); put_[0] += 1; put_[1] += len(y)/SR
    for n in range(a.retry+1):
        J = [dict(j, file=tag(j, n)) for j in todo if not good(j) and not same(j)]
        if not J or late(): break
        print(f'{n+1}번째로 다시 뽑기 {len(J)}줄' if n else f'녹음 {len(J)}줄', flush=True)
        for i in range(0, len(J), a.chunk):
            c = J[i:i+a.chunk]; check(c)
            if not late(): job('_gen', dict(jobs=c, end=min(end, time.time()+max(45, (end-time.time())*.5)), batch=a.batch)); check(c)
            put([j for j in c if good(j)])
            if late(): break
    rest = [j for j in todo if not good(j)]; tried = [j for j in rest if len(takes(j)) > a.retry or same(j)]; put(tried); k = sum(os.path.exists(fin(j)) for j in L)
    print(f'이번에 넣은 것 {put_[0]}줄, 소리 {put_[1]:.0f}초. 끝난 줄 {k}/{len(L)}', flush=True)
    if tried:
        W = {j['key']: dict(say=j['say'], heard=M[takes(j)[0][3]]['heard'], why=bad(M[takes(j)[0][3]], R[j['voice']])) for j in tried}; q = os.path.join(raw, 'look.json'); O = json.load(open(q, encoding='utf8')) if os.path.exists(q) else {}
        json.dump({**O, **W}, open(q, 'w', encoding='utf8'), ensure_ascii=False, indent=1); print(f'귀로 확인할 줄 {len(W)}개({q}):', '; '.join(f"{v['say'][:24]} → 들린 대로 '{v['heard'][:24]}' ({'·'.join(v['why'])})" for v in list(W.values())[:15]))
    if k < len(L): print('시간이 다 돼서 멈췄어요. 같은 명령을 다시 부르면 이어서 합니다.'); sys.exit(3)


def reel(a):                                                               # 여러 목소리로 같은 말을 읽혀 한 파일로
    import numpy as np
    R = shelf(); V = [pick(R, v) for v in a.voices.split(',')] if a.voices else list(R); own = not a.text; V = [v for v in V if not own or R[v].get('ref')]; T = a.text.split('|') if a.text else ['']; d = nook(a.out)
    J = {} if own else {f'{v}-{i}': dict(text=t, voice=v) for v in V for i, t in enumerate(T)}; N = [a.start+i for i in range(len(V))]; call = lambda n: f'{HOME}/num/{a.caller}-{n}.wav'
    J.update({f'num-{n}': dict(text=f'{number(n)} 번.', voice=a.caller) for n in N if a.caller and not os.path.exists(call(n))})
    os.makedirs(d, exist_ok=True); json.dump(J, open(d+'/lines.json', 'w', encoding='utf8'), ensure_ascii=False); say(argparse.Namespace(lines=d+'/lines.json', voice=None, style=None, out=d, ext='wav', kbps=96, retry=2, force=False, batch=a.batch, minutes=0, chunk=240)) if J else None; P = []; at = 0; os.makedirs(HOME+'/num', exist_ok=True)
    for n in N:
        if f'num-{n}' in J: os.replace(f'{d}/num-{n}.wav', call(n))
    for i, v in enumerate(V):
        print(f'{int(at//60)}:{int(at%60):02d}  {a.start+i}번 {R[v]["name"]}')
        for k, g in ([(call(N[i])[:-4], .35)] if a.caller else [])+[(f'{v}-{q}', .5) for q in range(len(T))]: x = tidy(read(os.path.join(R[v]['dir'], R[v]['ref'])))[0] if own and k.startswith(v+'-') else read(k+'.wav' if os.path.isabs(k) else f'{d}/{k}.wav'); P += [x, np.zeros(int(g*SR), x.dtype)]; at += len(x)/SR+g
        P.append(np.zeros(int(.7*SR), 'float32')); at += .7
    save(np.concatenate(P), a.out, 128)


def _design(p):
    import soundfile as sf, torch
    D = json.load(open(p, encoding='utf8')); m = tts('design')
    for i in range(0, len(D['files']), 6):
        b = D['files'][i:i+6]; torch.manual_seed(D['seed']+i); W = speak(m, [D['text']]*len(b), styles=[D['desc']]*len(b), cap=int(12.5*(3+len(D['text'])*.42)))
        for f, w in zip(b, W): sf.write(f, w, SR)
    json.dump(D, open(p, 'w', encoding='utf8'), ensure_ascii=False)


def _sex(p):
    import torch
    from transformers import AutoFeatureExtractor, AutoModelForAudioClassification
    D = json.load(open(p, encoding='utf8')); d = need('sex'); m = AutoModelForAudioClassification.from_pretrained(d).eval(); f = AutoFeatureExtractor.from_pretrained(d); D['fem'] = {}; i = [int(k) for k, l in m.config.id2label.items() if 'fem' in l.lower()][0]
    import numpy as np
    for q in D['files']:
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'file:'+q, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout, np.float32).copy()
        with torch.no_grad(): D['fem'][q] = round(100*float(torch.softmax(m(**f(x, sampling_rate=16000, return_tensors='pt')).logits[0], -1)[i]))
    json.dump(D, open(p, 'w', encoding='utf8'), ensure_ascii=False)


def design(a):
    d = os.path.join('tryout', a.id); os.makedirs(d, exist_ok=True); F = [f'{d}/{a.id}-{a.seed+i}.wav' for i in range(a.n)]; job('_design', dict(files=F, desc=a.desc, text=a.text, seed=a.seed))
    M = job('_check', dict(jobs=[dict(file=f, say=a.text) for f in F]))['marks']; S = job('_sex', dict(files=F))['fem']; json.dump(dict(desc=a.desc, text=a.text), open(f'{d}/about.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    for f in F: m = M[f]; print(f"{f}  여자 {S[f]}%  높이 {m['f0']}Hz  오르내림 {m['swing']}  빠르기 {m['pace']}  길이 {m['sec']}초  발음 틀림 {m['err']}%")
    print('마음에 드는 것을 창고에 넣기: studio.py adopt', F[0], '--name 이름 --use 쓰임새')


def adopt(a):
    d = os.path.dirname(a.wav); B = json.load(open(d+'/about.json', encoding='utf8')); k = a.id or os.path.basename(d); os.makedirs(MINE, exist_ok=True); q = MINE+'/voices.json'; J = json.load(open(q, encoding='utf8')) if os.path.exists(q) else {}
    y, _ = tidy(read(a.wav), tail=.3); f, s = pitch(y); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-sample_fmt', 's16', f'file:{MINE}/{k}.flac'], input=y.astype('float32').tobytes(), check=True)
    J[k] = dict(name=a.name, use=a.use, kind='clone', ref=f'{k}.flac', text=B['text'], f0=f, desc=B['desc']); json.dump(J, open(q, 'w', encoding='utf8'), ensure_ascii=False, indent=1); print('넣음:', k, a.name, f'{f}Hz →', MINE)


if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] in ('_gen', '_check', '_design', '_sex'): globals()[sys.argv[1]](sys.argv[2]); sys.exit()
    P = argparse.ArgumentParser(description=__doc__); S = P.add_subparsers(dest='cmd', required=True)
    S.add_parser('list', help='창고에 있는 목소리'); q = S.add_parser('fetch', help='모델 미리 받기'); q.add_argument('names', nargs='+', choices=list(REPO))
    q = S.add_parser('say', help='대사 녹음'); q.add_argument('lines', help='{"이름":"글"} 꼴 json, 또는 읽을 글'); q.add_argument('--voice'); q.add_argument('--out', default='voice-out'); q.add_argument('--style', help='기본 목소리(소희)에만 듣는 말투 지시')
    q.add_argument('--ext', default='mp3', choices=['mp3', 'wav']); q.add_argument('--kbps', type=int, default=64); q.add_argument('--retry', type=int, default=2); q.add_argument('--batch', type=int, default=0); q.add_argument('--chunk', type=int, default=240); q.add_argument('--minutes', type=float, default=0, help='이만큼만 하고 멈춘다(다시 부르면 이어서)'); q.add_argument('--force', action='store_true')
    q = S.add_parser('reel', help='여러 목소리 들어 보기'); q.add_argument('--voices'); q.add_argument('--text', help='읽힐 대사. 여러 줄이면 | 로 나눈다. 없으면 창고의 본보기 소리를 이어 붙인다'); q.add_argument('--out', default='reel.mp3'); q.add_argument('--start', type=int, default=1); q.add_argument('--caller', default='sohee'); q.add_argument('--batch', type=int, default=0)
    q = S.add_parser('design', help='글로 새 목소리 만들기'); q.add_argument('id'); q.add_argument('--desc', required=True); q.add_argument('--text', required=True); q.add_argument('--n', type=int, default=6); q.add_argument('--seed', type=int, default=1)
    q = S.add_parser('adopt', help='만든 목소리를 창고에 넣기'); q.add_argument('wav'); q.add_argument('--id'); q.add_argument('--name', required=True); q.add_argument('--use', default='')
    a = P.parse_args()
    if a.cmd == 'list':
        for k, v in shelf().items(): print(f"{k:10} {v['name']}  | {v.get('use','')}  | {v.get('f0','-')}Hz")
    elif a.cmd == 'fetch': [need(n) for n in a.names]
    else: globals()[a.cmd](a)
