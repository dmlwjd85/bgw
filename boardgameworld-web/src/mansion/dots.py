"""그림을 도트로 옮겨 게임이 읽는 파일로 묶는다. 한 장면은 960×540칸이다.
모든 움직임과 이상한 점은 '그 순간의 온 그림'을 만들어 넘기면, 바탕과 달라진 칸만 골라 담는다."""
import hashlib, json, os, re, shutil
from art_kit import *
from dotify import *
DW, DH = 960, 540
tau = 2 * np.pi
S = W / DW                                                                    # 한 칸 = 원화 2.667점
snap = lambda a: (int(max(0, a[0] * .75 // 3 * 3)), int(max(0, a[1] * .75 // 3 * 3)), int(min(DW, -(-a[2] * .75 // 3) * 3)), int(min(DH, -(-a[3] * .75 // 3) * 3)))   # 1280×720 자리 → 3칸 단위로 맞춘 네모

VIVID = [(255, 74, 38), (214, 40, 28), (255, 150, 60), (255, 214, 72), (255, 240, 170), (70, 130, 235), (120, 190, 255), (70, 200, 110), (244, 238, 226), (12, 9, 10)]      # 눈빛과 불빛처럼 그림에 드문 또렷한 색
class Place:
    def __init__(s, name, base, light=(), colors=192, more=()):
        """base: 평소 그림. more: 색을 고를 때 함께 볼 다른 그림들"""
        s.name, s.base = name, base; s.B = shrink(base, DW, DH); s.pal = np.concatenate([palette([s.B] + [shrink(m, DW, DH)[::3, ::3] for m in more], colors - len(VIVID)), lab(np.array(VIVID, np.float32) / 255)]); s.I = tidy(index(s.B, s.pal), s.pal); s.life, s.odd, s.later, s.empties, s.empty, s.fine = {}, {}, {}, {}, None, False
        s.ids = set(re.findall(r"id: '(\w+)', level", open(f'src/mansion/rooms/{name}.js').read()))      # 이 방에서 쓰는 이상한 점. 목록에 없는 것은 만들지 않는다
        from ways import ways; s.ways = {k: v for k, v in ways(name).items() if k in s.ids}; s.wanted = {a for _, a in s.ways.values() if a and a not in ('~', '+')}; s.wanted = {a.lstrip('~+') for a in s.wanted}
        s.out = f'public/mansion/{name}'; shutil.rmtree(s.out, ignore_errors=True); os.makedirs(s.out)
    def dots(s, img, d):
        """img의 네모 d(칸)만 도트로"""
        m = 9; x0, y0, x1, y1 = max(0, d[0] - m), max(0, d[1] - m), min(DW, d[2] + m), min(DH, d[3] + m); k = lambda v: int(round(v * S)); L = shrink(img[k(y0):k(y1), k(x0):k(x1)], x1 - x0, y1 - y0)
        return tidy(index(L, s.pal), s.pal)[d[1] - y0:d[3] - y0, d[0] - x0:d[2] - x0]
    def changed(s, ix, d, least=.03):
        k = np.array([1, 1.7, 1.7]); b = s.I[d[1]:d[3], d[0]:d[2]]; m = np.sqrt((((s.pal[ix] - s.pal[b]) * k) ** 2).sum(-1)) > least; near = cv2.filter2D(m.astype(np.uint8), -1, np.ones((3, 3), np.uint8), borderType=cv2.BORDER_CONSTANT); return (m & (near > 1)) | (near > 6)
    def pack(s, frames, area, glow=None, only=None):
        """frames: 온 그림들. 장마다 바탕과 달라진 칸만 담는다"""
        d = snap(area); I = [s.dots(f() if callable(f) else f, d) for f in frames]; M = [s.changed(i, d) for i in I]
        if only is not None: o = cv2.resize(only.astype(np.float32), (DW, DH), interpolation=cv2.INTER_AREA)[d[1]:d[3], d[0]:d[2]] > .02; M = [m & o for m in M]
        if glow is not None: g = glow if isinstance(glow, list) else [glow] * len(I); M = [m | (cv2.resize(v.astype(np.float32), (DW, DH), interpolation=cv2.INTER_AREA)[d[1]:d[3], d[0]:d[2]] > .5) for m, v in zip(M, g)]   # 빛나는 칸은 바탕과 같아도 담는다
        u = np.any(M, 0); y, x = np.where(u); assert len(y), ('달라진 곳이 없다', s.name, area); q = (slice(y.min(), y.max() + 1), slice(x.min(), x.max() + 1)); G = [None] * len(I)
        if glow is not None:
            G = [cv2.resize(v.astype(np.float32), (DW, DH), interpolation=cv2.INTER_AREA)[d[1]:d[3], d[0]:d[2]][q] > .5 for v in g]
        out = []
        for i, m, g in zip(I, M, G): c = picture(i[q], s.pal); a = m[q] * 255; a = np.where(g & (a > 0), 160, a) if g is not None else a; c[a == 0] = 0; out.append(np.dstack([c, a]).astype(np.uint8))
        return (d[0] + int(x.min()), d[1] + int(y.min()), int(x.max() - x.min() + 1), int(y.max() - y.min() + 1)), out
    def move(s, name, frames, area, **k): s.life[name] = s.pack(frames, area, **k)
    def cover(s, name, mask, area):
        """움직이는 것 앞을 가리는 바탕 조각"""
        d = snap(area); m = cv2.resize(mask.astype(np.float32), (DW, DH), interpolation=cv2.INTER_AREA)[d[1]:d[3], d[0]:d[2]] > .5; y, x = np.where(m); q = (slice(y.min(), y.max() + 1), slice(x.min(), x.max() + 1)); c = picture(s.I[d[1]:d[3], d[0]:d[2]][q], s.pal); c[~m[q]] = 0
        s.life[name] = ((d[0] + int(x.min()), d[1] + int(y.min()), c.shape[1], c.shape[0]), [np.dstack([c, m[q] * 255]).astype(np.uint8)])
    def morph(s, name, old, a, new, b, area, glow=None):
        """떼어 낸 물건이 다른 모습으로 바뀐다. 앞 모습, 뒷모습, 칸마다 넘어가는 차례"""
        import turns
        s.part(name, [old, new], [a, b], area, None if glow is None else [np.zeros((H, W), np.float32), glow]); f = s.life[name][1]; s.mapped(name, turns.order((f[0][..., 3] > 0) | (f[1][..., 3] > 0)))
    def mapped(s, name, order):
        """떼어 낸 물건 뒤에 칸마다 나타나는 차례(0~1)를 붙인다"""
        o = (np.clip(order, 0, 1) * 255 / 4).round() * 4; s.life[name][1].append(np.dstack([o, o, o, np.full(o.shape, 255)]).astype(np.uint8))
    def part(s, name, imgs, masks, area, glow=None):
        """둘레까지 떼어 낸 물건. 바탕과 견주지 않고 모양(mask)대로 담아서, 게임이 통째로 옮길 수 있다"""
        d = snap(area); half = lambda m: cv2.resize(m.astype(np.float32), (DW, DH), interpolation=cv2.INTER_AREA)[d[1]:d[3], d[0]:d[2]] > .5; I = [s.dots(i, d) for i in imgs]; M = [half(m) for m in masks]; y, x = np.where(np.any(M, 0)); q = (slice(y.min(), y.max() + 1), slice(x.min(), x.max() + 1)); out = []
        for n, (i, m) in enumerate(zip(I, M)):
            c = picture(i[q], s.pal); a = m[q] * 255
            if glow is not None: a = np.where(half(glow[n])[q] & (a > 0), 160, a)
            c[a == 0] = 0; out.append(np.dstack([c, a]).astype(np.uint8))
        s.life[name] = ((d[0] + int(x.min()), d[1] + int(y.min()), int(x.max() - x.min() + 1), int(y.max() - y.min() + 1)), out)
    def strange(s, name, frames, area, glow=None):
        """이상한 점. 여러 장이면 그대로 차례로 보여 주고, 한 장이면 ways.py에 적은 방법으로 사이 그림을 만든다(finish에서)"""
        L = frames if isinstance(frames, list) else [frames]; way = s.ways.get(name, ('', ''))[0]
        if name in s.wanted: s.empties[name] = L[-1]
        if name not in s.ids: return
        s.later.pop(name, None); s.odd.pop(name, None)      # 나중에 만든 것이 앞선 것을 갈음한다
        if len(L) > 7 or len(L) > 1 and not way: s.odd[name] = (*s.pack(L, area, glow), 0); return s.odd[name][0]
        d = snap((area[0] - 12, area[1] - 12, area[2] + 12, area[3] + 12) if way in ('pose', 'turn', 'head', 'tumble', 'swap') else area); m = 9; D = (max(0, d[0] - m), max(0, d[1] - m), min(DW, d[2] + m), min(DH, d[3] + m)); q = s.cell(D); g = glow if isinstance(glow, list) else [glow] * len(L)
        s.later[name] = (d, D, [np.dstack([f[q], np.zeros(f[q].shape[:2], np.uint8) if v is None else (v[q] * 255).astype(np.uint8)]) for f, v in zip(L, g)])
    def cell(s, D): k = lambda v: int(round(v * S)); return (slice(k(D[1]), k(D[3])), slice(k(D[0]), k(D[2])))
    def become(s, name):
        try: s.between(name)
        except AssertionError as e: raise AssertionError(f'{s.name} {name}: {e}') from e
    def tame(s, c):
        """물들인 색이 방의 그림보다 튀지 않게, 밝기마다 그 방에서 가장 진한 만큼까지만 남긴다"""
        if not hasattr(s, 'limit'):
            b = s.B.astype(np.float32) * (1 if s.B.max() > 2 else 255); l, h = b.mean(-1), b.max(-1) - b.min(-1); s.limit = np.array([max(26, np.percentile(h[abs(l - v) < 18], 99.2)) if (abs(l - v) < 18).sum() > 400 else 60 for v in range(0, 256, 16)], np.float32)
        v = c[..., :3].astype(np.float32); l = v.mean(-1); h = v.max(-1) - v.min(-1); k = np.minimum(1, np.interp(l, np.arange(0, 256, 16), s.limit) * .88 / np.maximum(h, 1))[..., None]; return np.dstack([np.clip(l[..., None] + (v - l[..., None]) * k, 0, 255).astype(np.uint8), c[..., 3]])
    def between(s, name):
        """한 장짜리 이상한 점의 사이 그림을 만든다"""
        import turns
        turns.fine = s.fine; d, D, F = s.later.pop(name); q = s.cell(D); way, arg = s.ways.get(name, ('', '')); way = way or 'fade'; four = lambda i: np.dstack([i[q], np.zeros(i[q].shape[:2], np.uint8)]); N = four(s.base); r = (slice(d[1] - D[1], d[3] - D[1]), slice(d[0] - D[0], d[2] - D[0])); w, h = D[2] - D[0], D[3] - D[1]
        look = lambda c: (tidy(index(shrink(c[..., :3], w, h), s.pal), s.pal)[r], (cv2.resize(c[..., 3], (w, h), interpolation=cv2.INTER_AREA) > 127)[r])
        if way in turns.MADE:
            only = tuple(map(int, arg.split(','))) if arg[:1].isdigit() else None; E = s.empties.get(arg.lstrip('~+'), s.empty); E = None if E is None else four(E); L = []; P = N
            for f in F: L += turns.MADE[way](turns.Window(P, f, q[1].start / K, q[0].start / K, turns.beside(P, f, E) if arg[:1] == '~' else E, only, arg[:1] == '+')); P = f
            I = [look(c) for c in L]; M = [s.changed(i, d) | g for i, g in I]; kind = 0
        else:
            i, g = look(s.tame(F[-1]) if way == 'tint' else F[-1]); m = s.changed(i, d) | g; I, M = [(i, g)], [m]; kind = 2 if way in ('tint', 'fade') else 1
        y, x = np.where(np.any(M, 0)); assert len(y), ('달라진 곳이 없다', s.name, name); c = (slice(y.min(), y.max() + 1), slice(x.min(), x.max() + 1)); out = []
        for (i, g), m in zip(I, M): a = np.where(g & m, 160, m * 255)[c]; p = picture(i[c], s.pal); p[a == 0] = 0; out.append(np.dstack([p, a]).astype(np.uint8))
        if kind == 1: o = np.round(turns.order(M[0][c], turns.SPREAD[way]) * 255 / 4) * 4; o[~M[0][c]] = 0; out.append(np.dstack([o, o, o, M[0][c] * 255]).astype(np.uint8))
        s.odd[name] = ((d[0] + int(x.min()), d[1] + int(y.min()), int(x.max() - x.min() + 1), int(y.max() - y.min() + 1)), out, kind)
    def grid(s, name):
        """장들을 바둑판처럼 담는다. 옛 기기는 한쪽이 4096까지다"""
        (x, y, w, h), f, kind = s.odd[name]; n = len(f); per = int(np.clip(np.ceil(np.sqrt(n * h / w)), 1, min(n, 4096 // w))); rows = -(-n // per); assert rows * h <= 4096, (name, w, h, n); A = np.zeros((rows * h, per * w, 4), np.uint8)
        for i, c in enumerate(f): A[i // per * h:, i % per * w:][:h, :w] = c
        s.put(A, f'{name}.webp'); return [x, y, w, h, n if kind == 0 else 1, per, kind]
    def put(s, a, path): Image.fromarray(a).save(f'{s.out}/{path}', 'webp', lossless=True, quality=90, method=6, exact=True)
    def finish(s, glass=None, **info):
        """glass: 비가 보이는 곳. 바탕의 투명도에 담는다"""
        a = np.full((DH, DW), 255, np.uint8)
        if glass is not None: a[cv2.resize(glass.astype(np.float32), (DW, DH), interpolation=cv2.INTER_AREA) > .5] = 160
        s.put(np.dstack([picture(s.I, s.pal), a]), 'base.webp'); [s.become(k) for k in list(s.later)]; art = dict(life={}, odd={k: s.grid(k) for k in s.odd}, **info)
        # 늘 움직이는 것은 한 장에 모은다
        x = y = row = 0; at = {}; order = sorted(s.life.items(), key=lambda v: -v[1][0][3]); wide = 1024
        for k, (b, f) in order:
            w, h = b[2], b[3]; per = max(1, min(len(f), wide // (w + 1))); rows = -(-len(f) // per)
            if x and x + per * (w + 1) > wide: x, y, row = 0, y + row, 0
            at[k] = (x, y, per); row = max(row, rows * (h + 1)); x += per * (w + 1)
        A = np.zeros((y + row, wide, 4), np.uint8)
        for k, (b, f) in s.life.items():
            X, Y, per = at[k]; art['life'][k] = [*b, len(f), X, Y, per]
            for i, c in enumerate(f): A[Y + i // per * (b[3] + 1):, X + i % per * (b[2] + 1):][:b[3], :b[2]] = c
        assert not (left := {k for k in s.ways if k not in s.odd}), ('ways.py에 있지만 만들지 않은 것', left); s.put(A, 'life.webp'); art['v'] = hashlib.md5(b''.join(open(f'{s.out}/{f}', 'rb').read() for f in sorted(os.listdir(s.out)))).hexdigest()[:8]; open(f'src/mansion/rooms/{s.name}.art.js', 'w').write('// build_%s.py가 만든 파일. 직접 고치지 않는다.\nexport default ' % s.name + json.dumps(art, separators=(',', ':')) + ';\n'); n = {f: os.path.getsize(f'{s.out}/{f}') // 1000 for f in sorted(os.listdir(s.out))}; print(s.name, sum(n.values()), 'KB', A.shape, n)

# ---- 움직임 만들기
def lay(under, over, a):
    if np.shape(under) != np.shape(over) or np.shape(a) != under.shape[:2]: a = np.asarray(a)[..., None]; return (under * (1 - a) + over * a + .5).astype(np.uint8)
    out = under.copy(); m = a != 0; y = np.flatnonzero(m.any(1))
    if len(y): x = np.flatnonzero(m.any(0)); q = (slice(y[0], y[-1] + 1), slice(x[0], x[-1] + 1)); a = a[q][..., None]; out[q] = (under[q] * (1 - a) + over[q] * a + .5).astype(np.uint8)      # 겹치는 곳만 셈한다
    return out
def shift(img, dx, dy, linear=True):
    """(x, y)에 (x+dx, y+dy)의 색을 가져온다. 단위는 1280×720"""
    return cv2.remap(img, ((xx + dx) * K).astype(np.float32), ((yy + dy) * K).astype(np.float32), cv2.INTER_LINEAR if linear else cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
cell = lambda v: np.round(np.asarray(v) * .75) / .75                            # 1280×720 자리에서 한 칸 단위로 맞춘 움직임
def spin(img, cx, cy, a, size=1): return cv2.warpAffine(img, cv2.getRotationMatrix2D((cx * K, cy * K), np.degrees(a), size), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
def fill(img, mask, r=5):
    """가린 곳을 둘레 색으로 메운다"""
    m = (mask > .02).astype(np.uint8); y, x = np.where(m); p = 30; b = (slice(max(0, y.min() - p), y.max() + p), slice(max(0, x.min() - p), x.max() + p)); out = img.copy(); out[b] = cv2.inpaint(img[b], m[b], r, cv2.INPAINT_TELEA); return out

# ---- 이상한 점을 그리는 붓. 자리는 모두 1280×720, 원화 크기(2560×1440)에 그린 뒤 도트로 옮긴다
steps = lambda n: np.linspace(0, 1, (n * 3 if n < 9 else n * 2) + 1)[1:]                       # 이웃한 두 장이 한두 칸만 다르도록 촘촘하게
def within(a): return ((xx > a[0]) & (xx < a[2]) & (yy > a[1]) & (yy < a[3])).astype(np.float32)
def edge(v, a, b): return np.clip((v - a) / (b - a), 0, 1)
def oval(x, y, rx, ry, soft=.12): return np.clip((1 - np.hypot((xx - x) / rx, (yy - y) / ry)) / soft + .5, 0, 1).astype(np.float32)
unlike = lambda a, b: np.clip((np.abs(a.astype(np.float32) - b).max(-1) / 255 - .02) / .07, 0, 1)
def grow(img, foot, size, dx=0, dy=0): return shift(img, foot[0] + (xx - foot[0] - dx) / size - xx, foot[1] + (yy - foot[1] - dy) / size - yy)      # foot를 붙들고 키운다
def flip(img, cx): return shift(img, 2 * cx - 2 * xx, xx * 0)
def turned_over(area, k, lo=.34, hi=.66):
    """휘어서 맞춘 두 모습이 가운데쯤에서 칸 단위로 넘어간다. 1이면 뒷모습 칸"""
    from turns import grain
    x0, y0, x1, y1 = area; b = box(*area); q = np.zeros((H, W), np.float32); far = np.hypot((xx[b] - (x0 + x1) / 2) / (x1 - x0), (yy[b] - (y0 + y1) / 2) / (y1 - y0)) * 1.4; q[b] = cv2.GaussianBlur((far + grain(far.shape) < edge(k, lo, hi) * 1.3 - .15).astype(np.float32), (0, 0), .8); return q
def paste(img, src, m, where, to, size): f = lambda i: shift(i, where[0] + (xx - to[0]) / size - xx, where[1] + (yy - to[1]) / size - yy); return lay(img, f(src), f(m.astype(np.float32)))
def dye(img, m, a=0, b=0, keep=0, gain=1, lift=0):
    """밝고 어두운 무늬는 두고 빛깔만 바꾼다(a 초록-빨강, b 파랑-노랑)"""
    q = np.where(m > 0); y0, y1, x0, x1 = q[0].min(), q[0].max() + 1, q[1].min(), q[1].max() + 1; r = (slice(y0, y1), slice(x0, x1)); L = lab(img[r].astype(np.float32) / 255); L[..., 0] = np.clip(L[..., 0] * gain + lift, 0, 1); s = np.clip(L[..., 0] * 1.6, .25, 1)
    L[..., 1] = L[..., 1] * keep + a * s; L[..., 2] = L[..., 2] * keep + b * s; out = img.copy(); out[r] = lay(img[r], (rgb(L) * 255).astype(np.uint8), m[r].astype(np.float32)); return out
def ink(lines, w):
    m = np.zeros((H, W), np.uint8); [cv2.polylines(m, [np.int32(np.array(l) * K * 16)], False, 255, max(1, int(round(w * K))), cv2.LINE_AA, 4) for l in lines]; return m.astype(np.float32) / 255
def crack(x, y, a, long, seed, bend=.5, twig=.22):
    """갈라지며 뻗는 금. 앞에서부터 자라게 [(시작 정도, 선)]으로 준다"""
    r = np.random.default_rng(seed); out = []
    def run(x, y, a, long, at, depth):
        p = [(x, y)]; n = int(long / 7)
        for i in range(n):
            a += r.uniform(-bend, bend); x += 7 * np.cos(a); y += 7 * np.sin(a); p.append((x, y))
            if depth < 2 and r.random() < twig: run(x, y, a + r.choice([-1, 1]) * r.uniform(.5, 1.1), long * r.uniform(.25, .5) * (1 - i / n * .5), at + (i + 1) / n * (1 - at) * .8, depth + 1)
        out.append((at, p))
    run(x, y, a, long, 0, 0); return out
def grown(cracks, k): return [p[:max(2, int(len(p) * min(1, (k - at) / max(.05, 1 - at))) + 1)] for at, p in cracks if k > at]
def carve(img, lines, w=1.5, dark=.72, m=1): a = ink(lines, w) * m; hi = shift(ink(lines, w * .8) * 1., xx * 0 - 1.3, xx * 0 - 1.3) * m; return lay(lay(img, np.clip(img * 1.35 + 14, 0, 255).astype(np.uint8), hi * .45 * (1 - a)), (img * (1 - dark)).astype(np.uint8), a)
def stare(img, pairs, k=1, color=(255, 214, 72)):
    """어둠 속의 눈. pairs: (x, y, 크기). k만큼 뜬다. 그림과 빛나는 자리를 함께 준다"""
    a = np.zeros((H, W), np.float32); out = img
    for x, y, s in pairs:
        for d in (-1, 1): cx = x + d * s * 1.35; e = oval(cx, y + d * d * 0, s, max(.4, s * .72 * k), .3); pupil = oval(cx, y, s * .26, max(.3, s * .62 * k), .3); out = lay(lay(out, np.full_like(img, 1) * np.array(color, np.uint8), e), np.zeros_like(img), pupil); a = np.maximum(a, e)
    return out, a
def words(text, x, y, size, turn=0):
    from PIL import ImageDraw, ImageFont
    f = Image.new('L', (W, H)); d = ImageDraw.Draw(f); d.text((x * K, y * K), text, font=ImageFont.truetype('/home/claude/dotlab/gowun.ttf', int(size * K)), fill=255, anchor='mm'); a = np.array(f).astype(np.float32) / 255
    return spin(a, x, y, turn) if turn else a
def hand(x, y, s, turn=0, right=1):
    """손자국"""
    m = oval(x, y, 9 * s, 10 * s, .25)
    for i, (a, l) in enumerate([(-.42, 15), (-.13, 18), (.12, 17), (.38, 13)]): m = np.maximum(m, ink([[(x + right * (a * 17) * s, y - 7 * s), (x + right * (a * 17 + np.sin(a) * l) * s, y - (7 + np.cos(a) * l) * s)]], 4.4 * s))
    m = np.maximum(m, ink([[(x - right * 7 * s, y + 3 * s), (x - right * 16 * s, y - 5 * s)]], 4.8 * s)); return spin(m, x, y, turn) if turn else m
HAT = [(x / 3, (y - 570) / 3 + 280) for x, y in ((166, 660), (215, 636), (272, 630), (284, 672), (291, 714), (331, 714), (327, 732), (290, 752), (240, 772), (190, 777), (163, 768), (162, 744), (190, 738), (180, 700))]      # 현관 외투걸이에 걸린 모자
def tuck(m, w=.9): return cv2.GaussianBlur(np.asarray(m, np.float32), (0, 0), w)
def pet_shape(room0, base): m = matte(room0, base, (122, 596, 296, 704), 26, 7, 900); return tuck(cv2.morphologyEx((m > .5).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5))))      # 식당 고양이만 꼭 맞게

def nightfall(img, lamps, path, moon=()):
    """깊은 밤의 빛을 셈한다. lamps: 켜진 불 (x, y, 반지름), moon: 달빛이 드는 곳 (x, y, 반지름)"""
    y, x = np.mgrid[0:720, 0:1280].astype(np.float32); near = lambda L: np.clip(sum(np.clip(1 - np.hypot(x - a, y - b) / r, 0, 1) ** 1.6 for a, b, r in L) if len(L) else x * 0, 0, 1)[..., None]
    lum = cv2.GaussianBlur(cv2.resize(img, (1280, 720), interpolation=cv2.INTER_AREA).astype(np.float32), (0, 0), 1.5).max(-1, keepdims=True) / 255
    r = np.array([.30, .33, .44]) + near(moon) * np.array([.34, .42, .56]) + near(lamps) * np.array([.72, .58, .36]) + np.clip(lum - .82, 0, .18) * 3
    Image.fromarray(to8(np.sqrt(np.clip(r, 0, 4) / 4))).save(path, quality=86, method=6)
def relight(N, P, r=22, turns=3):
    """빈 방 P의 밝기를 평소 방 N에 맞춘다. 물건이 있던 곳은 둘레의 빛을 이어받는다"""
    n, p = [cv2.resize(i, (640, 360), interpolation=cv2.INTER_AREA).astype(np.float32) for i in (N, P)]; soft = lambda i, q: cv2.GaussianBlur(i, (0, 0), q); gain = np.ones_like(p)
    for _ in range(turns):
        w = (np.abs(n - p * gain).max(-1) < 24).astype(np.uint8); w = cv2.erode(cv2.morphologyEx(w, cv2.MORPH_OPEN, np.ones((5, 5))), np.ones((3, 3))).astype(np.float32); near, wide = [[soft(i[..., c] * w, q) for i in (n, p) for c in range(3)] for q in (r / 2, r * 2.5)]
        gain = np.dstack([(near[c] + .06 * wide[c] + .02) / (near[c + 3] + .06 * wide[c + 3] + .02) for c in range(3)]); mean = gain.mean(-1, keepdims=True); gain = np.clip(mean * np.clip(gain / mean, .9, 1.12), .5, 2.2)
    return np.clip(P * cv2.resize(gain.astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR), 0, 255).astype(np.uint8)
def level(N, P):
    """빈 방 P가 평소 방 N과 거의 같은 빛일 때: 온 그림의 밝기만 살짝 맞춘다"""
    n, p = N[::4, ::4].astype(np.float32), P[::4, ::4].astype(np.float32); m = np.abs(n - p).max(-1) < 16; return np.clip(P * (n[m].mean(0) / p[m].mean(0)), 0, 255).astype(np.uint8)
def lifted(N, P, area, low=26, close=9, least=300, trim=True, only=None):
    """물건 하나를 그림자는 두고 떼어 낸다. P: 그 물건이 없는 방. only: 이 안에서만"""
    m = matte(N, P, area, low, close, least) * within(area); m = m if only is None else m * only
    if trim:
        b = box(*area); n, p = N[b].astype(np.float32), P[b].astype(np.float32); soft = lambda i: cv2.GaussianBlur(i, (0, 0), 2.2); s = soft((n * p).sum(-1)) / (soft((p * p).sum(-1)) + 1); shade = (s > .42) & (s < 1.04) & (soft(np.abs(n - p * s[..., None]).max(-1)) < 13)
        ball = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)); a = ((m[b] > .5) & ~(cv2.morphologyEx(shade.astype(np.uint8), cv2.MORPH_OPEN, ball(5)) > 0)).astype(np.uint8); a = cv2.morphologyEx(a, cv2.MORPH_OPEN, ball(3)); c, lab_, st, _ = cv2.connectedComponentsWithStats(a); a = np.isin(lab_, [i for i in range(1, c) if st[i, 4] > .12 * st[1:, 4].max()]).astype(np.uint8) if c > 1 else a
        a = cv2.morphologyEx(np.pad(a, 12), cv2.MORPH_CLOSE, ball(7)); inv = 1 - a; c, lab_, st, _ = cv2.connectedComponentsWithStats(inv)
        for i in range(1, c):
            if lab_[0, 0] != i and st[i, 4] < least: a[lab_ == i] = 1
        m = np.zeros((H, W), np.float32); m[b] = a[12:-12, 12:-12]; m = m if only is None else m * only
    return tuck(m)
def swept(N, P, area, least=.3, r=21):
    """그 네모 안의 물건을 통째로 치운 그림(빈 방 P에서 가져온다)"""
    return lay(N, P, tuck(cv2.dilate((unlike(P, N) > least).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))) * within(area), 1.4))
def cut_in(N, src, a, soft=1.2, all_=False):
    """고친 그림에서 그 네모 안의 달라진 곳만 오려 온다"""
    m = within(a) if all_ else cv2.dilate((unlike(src, N) > .35).astype(np.uint8), np.ones((13, 13))) * within(a); return lay(N, src, tuck(m, soft))
def corner(img):
    """오른쪽 아래 제미나이 표시 지우기"""
    b = box(1200, 641, 1244, 685); g = cv2.cvtColor(img[b], cv2.COLOR_RGB2GRAY).astype(int); y, x = np.mgrid[-44:44, -44:44]; star = ((g - cv2.medianBlur(g.astype(np.uint8), 41)) > 7) & (np.hypot(x, y) < 40)
    out = img.copy(); out[b] = cv2.inpaint(img[b], cv2.dilate(star.astype(np.uint8), np.ones((9, 9))), 5, cv2.INPAINT_TELEA); return out
def bolt(panes, at, path, far=620):
    """번개 친 순간의 빛을 셈한다. panes: 유리창, at: 창 가운데"""
    y, x = np.mgrid[0:720, 0:1280].astype(np.float32); p = cv2.resize(panes.astype(np.float32), (1280, 720), interpolation=cv2.INTER_AREA)[..., None]; near = np.clip(1 - np.hypot(x - at[0], (y - at[1]) * .8) / far, 0, 1)[..., None]
    r = np.array([1.0, 1.08, 1.22]) * (1.02 + .95 * near ** 1.4); Image.fromarray(to8(np.sqrt(np.clip(r * (1 - p) + np.array([2.5, 2.55, 2.45]) * p, 0, 4) / 4))).save(path, quality=86, method=6)
def tips(points):
    """촛불마다 불꽃의 자리. points: (x, y, 높이)"""
    t = np.zeros((H, W), np.float32)
    for x, y, h in points: t = np.maximum(t, np.clip(1.6 - np.hypot((xx - x) / (h * .42), (yy - (y - h * .1)) / (h * 1.15)), 0, 1))
    return t
def candles(place, N, points, r=205, g=88, b=190):
    """촛불을 떼어 바람에 눕는 여덟 장으로 만든다(마지막 장은 꺼진 모습). 꺼진 그림을 돌려준다"""
    R = flames(points); f = N.astype(np.float32); hot = ((f[..., 0] > r) & (f[..., 1] > g) & (f[..., 2] < b) & (f[..., 0] - f[..., 2] > 60)).astype(np.float32); wax = cv2.dilate(hot, np.ones((5, 5))) * (tips(points) > .2); bare = fill(N, cv2.dilate(wax, np.ones((5, 5))), 4); wax = tuck(wax, 1.2)
    S = np.linspace(-1, 1, 7); blown = [lay(bare, shift(N, R * -6.5 * s, R * 1.6 * abs(s)), shift(wax, R * -6.5 * s, R * 1.6 * abs(s))) for s in S]; g_ = [shift(wax, R * -6.5 * s, R * 1.6 * abs(s)) for s in S] + [wax * 0]
    for i, (x, y, h) in enumerate(points): place.move(f'flame{i}', blown + [bare], (x - h * 1.5, y - h * 2.2, x + h * 1.5, y + h * 1.3), glow=g_)
    return bare
def carried(under, img, m, dx=0, dy=0): o = np.ones_like(xx); return lay(under, shift(img, -dx * o, -dy * o), shift(m, -dx * o, -dy * o))      # 물건을 (dx, dy)만큼 옮긴다
# ---- 장소마다 되풀이되는 일들
def furry(N, m, top=92):
    """느슨하게 떼어 낸 검은 고양이에서 둘레의 바닥을 덜어 낸다"""
    g = cv2.GaussianBlur(N.max(-1), (0, 0), 2); ball = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); a = ((cv2.morphologyEx((m > .5).astype(np.uint8), cv2.MORPH_CLOSE, ball(81)) > 0) & (g < top)).astype(np.uint8); a = cv2.morphologyEx(a, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
    n, lab_, st, _ = cv2.connectedComponentsWithStats(a); a = (lab_ == 1 + st[1:, 4].argmax()).astype(np.uint8); a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))); return tuck(a)
def wet_steps(N, prints, k):
    """하나씩 찍히는 젖은 맨발 자국. prints: (x, y, 크기, 도는 각)"""
    m = np.zeros((H, W), np.float32); n = len(prints)
    for i, (x, y, s, a) in enumerate(prints):
        if k > i / n:
            side = 1 if i % 2 else -1; one = np.maximum.reduce([oval(x, y + 5 * s, 3.6 * s, 4.4 * s, .25), oval(x, y - 3 * s, 4.4 * s, 5.4 * s, .25)] + [oval(x + side * (j - 1.8) * 2.3 * s, y - (10.4 - .5 * (j - 1) ** 2) * s, (1.7 - .22 * j) * s, (1.9 - .22 * j) * s, .3) for j in range(5)])
            m = np.maximum(m, spin(one, x, y, -a) * edge(k, i / n, i / n + .1))
    return lay(lay(N, np.clip(N * 1.5 + 14, 0, 255).astype(np.uint8), shift(m, xx * 0 - 1.3, xx * 0 - 1.3) * .5), (N * np.array([.30, .36, .46])).astype(np.uint8), m * .9)
def cat_acts(place, N, floor, cat, foot, area, size=.55, up=52):
    """고양이에게 일어나는 일 다섯 가지. floor: 고양이가 없는 그림, foot: 발치"""
    x, y = foot; place.strange('catGone', floor, area); shade = lambda k: (floor * (1 - .5 * k * oval(x, y - 9, (area[2] - area[0]) * .4, 9, .7))[..., None]).astype(np.uint8); place.strange('catFloat', [carried(shade(1), N, cat, 0, -up * k) for k in steps(12)], (area[0], area[1] - up - 4, area[2], area[3]))
    f = dye(N, cat, .004, .012, 0, 1).astype(np.float32); f = np.where(f.mean(-1, keepdims=True) < 22, f + 40, 118 + f * 1.5); place.strange('catWhite', lay(floor, np.clip(f * np.array([1, .97, .93]), 0, 255).astype(np.uint8), tuck(cv2.erode(cat, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))))), area)
    w = (area[2] - area[0]) * size; h = (area[3] - area[1]) * size; place.strange('catBig', [lay(floor, grow(N, foot, 1 + size * k), grow(cat, foot, 1 + size * k)) for k in steps(12)], (area[0] - w, area[1] - h, area[2] + w, area[3] + 4)); place.strange('catFlip', lay(floor, flip(N, x), flip(cat, x)), (area[0] - 14, area[1], area[2] + 14, area[3]))
def written(N, text, x, y, size, k, turn=0, light=None):
    """한 글자씩 나타나는 글씨. light를 주면 밝은 글씨"""
    a = words(text, x, y, size, turn); w = len(text) * size * .5; a = a * edge(k * 1.3 - (xx - x + w) / (2 * w), 0, .25)
    if light: return lay(N, np.array(light, np.uint8) * np.ones_like(N), (a * .85).astype(np.float32))
    return lay(lay(N, np.clip(N * 1.45 + 18, 0, 255).astype(np.uint8), shift(a, xx * 0 - 1.2, xx * 0 - 1.2) * .5), (N * .36).astype(np.uint8), (a * .9).astype(np.float32))
