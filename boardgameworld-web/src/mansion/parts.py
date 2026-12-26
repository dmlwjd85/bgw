"""받아 둔 원화에서 물건·벽·바닥을 오려 새 방을 짜는 도구. 좌표는 1280×720."""
from dots import *
_seen = {}
def art(room, name):
    """원화 한 장. 오른쪽 아래 표시는 지운다"""
    if (room, name) not in _seen:
        a = load(f'art-src/mansion/{room}/{name}.webp'); _seen[room, name] = {'kitchen': lambda: unmark(a, 36, 0), 'nursery': lambda: unmark(a, -30, 0), 'bathroom': lambda: unmark(a, 34, 19)}.get(room, lambda: corner(a))()
    return _seen[room, name]
def bare(room):
    """물건을 치운 빈 방. 밝기를 평소 방에 맞춘다"""
    if (room, 'bare') not in _seen: _seen[room, 'bare'] = relight(art(room, 'room0' if room == 'hall' else 'base'), art(room, 'plate'))
    return _seen[room, 'bare']
def snip(img, poly, grow_=7):
    """대강 두른 점들 안에서 물건의 윤곽을 스스로 찾아 오린다"""
    p = np.array(poly, float); x0, y0 = np.maximum(0, p.min(0) - 16); x1, y1 = np.minimum([1280, 720], p.max(0) + 16); b = box(x0, y0, x1, y1); f = cv2.resize(img[b], None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); q = (polygon(poly)[b][::2, ::2][:f.shape[0], :f.shape[1]] > .5).astype(np.uint8); ball = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
    m = np.full(q.shape, cv2.GC_BGD, np.uint8); m[cv2.dilate(q, ball(2 * grow_ + 1)) > 0] = cv2.GC_PR_BGD; m[q > 0] = cv2.GC_PR_FGD; m[cv2.erode(q, ball(2 * grow_ + 3)) > 0] = cv2.GC_FGD; cv2.grabCut(cv2.cvtColor(f, cv2.COLOR_RGB2BGR), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    a = np.isin(m, (1, 3)).astype(np.uint8); a = cv2.morphologyEx(cv2.morphologyEx(a, cv2.MORPH_OPEN, ball(3)), cv2.MORPH_CLOSE, ball(5)); n, l, st, _ = cv2.connectedComponentsWithStats(a); a = (l == 1 + st[1:, 4].argmax()).astype(np.uint8); big = cv2.resize(cv2.GaussianBlur(a.astype(np.float32), (0, 0), 1), (img[b].shape[1], img[b].shape[0]), interpolation=cv2.INTER_CUBIC)
    out = np.zeros((H, W), np.float32); out[b] = np.clip((big - .5) * 2.4 + .5, 0, 1); return out
def solid(m, close=31, least=900):
    """작은 구멍을 메우고 큰 덩어리만 남긴다"""
    a = cv2.morphologyEx((m > .5).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (close, close))); n, l, st, _ = cv2.connectedComponentsWithStats(a); a = np.isin(l, [i for i in range(1, n) if st[i, 4] > least]).astype(np.float32); return tuck(a)
class Part:
    """오린 물건. put으로 새 방에 놓는다. at: 원래 그림에서 발치"""
    def __init__(s, img, mask, foot): s.img, s.m, s.foot = img, mask.astype(np.float32, copy=False), foot; y, x = np.where(mask > .02); s.b = (max(0, x.min() - 4), max(0, y.min() - 4), min(W, x.max() + 5), min(H, y.max() + 5))
    def matrix(s, to, size=1, flip=0, turn=0): sx = -size if flip else size; c, d = np.cos(turn), np.sin(turn); M = np.array([[c * sx, -d * size], [d * sx, c * size]]); t = (np.array(to) - M @ np.array(s.foot)) * K; return np.hstack([M, t[:, None]])
    def make(s, to, size=1, flip=0, turn=0, tone=1, warm=(1, 1, 1), shade=None, alpha=1):
        """옮기고 키우고 돌린 조각. shade: (오른쪽, 아래, 번짐, 세기) 그림자"""
        M = s.matrix(to, size, flip, turn); x0, y0, x1, y1 = s.b; q = M @ np.array([[x0, x1, x1, x0], [y0, y0, y1, y1], [1, 1, 1, 1]], float); X0, Y0 = np.floor(q.min(1)).astype(int) - 2; X1, Y1 = np.ceil(q.max(1)).astype(int) + 3; A = M.copy(); A[:, 2] += M[:, :2] @ [x0, y0] - [X0, Y0]; src, m = s.img[y0:y1, x0:x1], s.m[y0:y1, x0:x1]
        if size < .8: k = .5 / size; src, m = [cv2.GaussianBlur(i, (0, 0), k) for i in (src, m)]
        w = lambda i: np.clip(cv2.warpAffine(i.astype(np.float32), A, (int(X1 - X0), int(Y1 - Y0)), flags=cv2.INTER_LINEAR if size < .8 else cv2.INTER_CUBIC), 0, 255); a = np.clip(w(m), 0, 1) * alpha; c = w(src) * (tone * np.array(warm, np.float32)); sh = None
        if shade: dx, dy, blur, k = shade; p = int(blur * K * 2.5); z = np.pad(a, p); sh = (int(X0 + dx * K) - p, int(Y0 + dy * K) - p, 1 - k * cv2.GaussianBlur(z, (0, 0), blur * K))
        return int(X0), int(Y0), c, a, sh
def mix_in(R, o, x, y, h, w):
    """그림 R(왼쪽 위가 o)과 조각(왼쪽 위 x, y)이 겹치는 두 자리"""
    x -= o[0]; y -= o[1]; a, b, c, d = max(0, y), min(R.shape[0], y + h), max(0, x), min(R.shape[1], x + w); return (slice(a, b), slice(c, d)), (slice(a - y, b - y), slice(c - x, d - x)), a < b and c < d
class Stage:
    """층으로 쌓은 방. items: (이름, 부품, 자리, 놓는 방법, 바닥 그늘(x, y, 가로, 세로, 세기))
    shot(바꿀 것, 네모): 평소 그림에서 그 네모만 다시 짠 온 그림. 바꿀 것은 {이름: None(없앰) | {놓는 방법} | [여럿], '+이름': 그 층 다음에 더할 것들, 'end': 빛을 비춘 뒤 고칠 것}"""
    def __init__(s, shell, things, items, light): s.shell, s.T, s.items, s.L, s.seen = shell, things, items, light.astype(np.float32), {}; s.N = np.zeros_like(shell); s.N = s.shot({}, (0, 0, 1280, 720))
    def draw(s, R, o, part, to, kw={}, ground=None):
        kw = dict(kw); to = (to[0] + kw.pop('dx', 0), to[1] + kw.pop('dy', 0)); part = kw.pop('part', part); key = repr((part, to, sorted(kw.items())))
        if ground: x, y, rx, ry, k = ground; h, w = R.shape[:2]; X, Y = xx[:h, :w] + o[0] / K, yy[:h, :w] + o[1] / K; R *= (1 - k * np.clip((1 - np.hypot((X - x) / rx, (Y - y) / ry)) / .95 + .5, 0, 1).astype(np.float32))[..., None]
        if key not in s.seen: s.seen[key] = s.T[part].make(to, **kw)
        x, y, c, a, sh = s.seen[key]
        if sh is not None:
            p, q, ok = mix_in(R, o, sh[0], sh[1], *sh[2].shape)
            if ok: R[p] *= sh[2][q][..., None]
        p, q, ok = mix_in(R, o, x, y, *a.shape)
        if ok: m = a[q][..., None]; R[p] = R[p] * (1 - m) + c[q] * m
        if len(s.seen) > 160: s.seen.clear()
    def shot(s, ch, area):
        b = box(max(0, area[0] - 14), max(0, area[1] - 14), min(1280, area[2] + 14), min(720, area[3] + 14)); o = (b[1].start, b[0].start); R = s.shell[b].astype(np.float32)
        def more(L):
            for f in L: f(R, o) if callable(f) else s.draw(R, o, *f)
        more(ch.get('+shell', []))
        for n, part, to, kw, ground in s.items:
            v = ch.get(n, {})
            for one in ([] if v is None else v if isinstance(v, list) else [v]): one = {**kw, **one}; g = one.pop('ground', ground); s.draw(R, o, part, to, one, g)
            more(ch.get('+' + n, []))
        R *= s.L[b]
        for f in ch.get('end', []): f(R, o)
        out = s.N.copy(); out[b] = np.clip(R, 0, 255); return out
def glow_from(img, base, area, to, size=1, flip=0, gain=1, foot=None, k=1, least=4):
    """비치는 유령: 고친 그림이 평소보다 밝아진 만큼을 새 자리에 더한다"""
    x0, y0, x1, y1 = [int(v * K) for v in area]; d = np.clip(img[y0:y1, x0:x1].astype(np.float32) - base[y0:y1, x0:x1] - least, 0, 255); d *= tuck(within((area[0] + 2, area[1] + 2, area[2] - 2, area[3] - 2)), 3)[y0:y1, x0:x1, None]; d = d[:, ::-1] if flip else d; d = cv2.resize(d, None, fx=size, fy=size, interpolation=cv2.INTER_AREA if size < 1 else cv2.INTER_CUBIC); foot = foot or ((area[0] + area[2]) / 2, area[3]); fx = area[2] - foot[0] if flip else foot[0] - area[0]; X, Y = int((to[0] - fx * size) * K), int((to[1] - (foot[1] - area[1]) * size) * K)
    def f(R, o):
        p, q, ok = mix_in(R, o, X, Y, *d.shape[:2])
        if ok: R[p] += d[q] * gain * k
    m = np.zeros((H, W), np.float32); p, q, ok = mix_in(m[..., None], (0, 0), X, Y, *d.shape[:2]); m[p] = (d[q].max(-1) > 16); return f, m
def hug(part, reach=9, dark=74):
    """윤곽 바깥에 묻어 온 옛 배경을 검은 외곽선까지 깎는다. 외곽선이 끊긴 곳으로 새지 않게 얇은 틈은 막는다"""
    x0, y0, x1, y1 = part.b; q = (slice(y0, y1), slice(x0, x1)); l = cv2.GaussianBlur(part.img[q], (0, 0), .8).max(-1); wall = cv2.morphologyEx((l < dark).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5))); out = (part.m[q] < .5).astype(np.uint8); k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)); out = np.pad(out, 1, constant_values=1); w = np.pad(wall, 1)
    for _ in range(reach): out = np.maximum(out, cv2.dilate(out, k) * (1 - w))
    m = cv2.morphologyEx(1 - out[1:-1, 1:-1], cv2.MORPH_OPEN, k); part.m[q] = np.minimum(part.m[q], cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8)); return part
def lift(room, area, name=None, foot=None, only=None, close=0, **k):
    """평소 방과 빈 방을 견줘 물건 하나를 오린다. name: 고친 그림이면 그 이름"""
    name = name or ('room0' if room == 'hall' else 'base'); img = art(room, name); m = lifted(img, bare(room), area, only=only, **k); m = solid(m, close) if close else m; return Part(img, m, foot or ((area[0] + area[2]) / 2, area[3]))
def cutout(room, poly, name=None, foot=None, find=True, **k): name = name or ('room0' if room == 'hall' else 'base'); img = art(room, name); p = np.array(poly, float); return Part(img, snip(img, poly, **k) if find else tuck(polygon(poly)), foot or ((p[:, 0].min() + p[:, 0].max()) / 2, p[:, 1].max()))
def quad(src, a, b, out, mask=None, tone=1):
    """src의 네모 a를 out의 네모 b 자리로 기울여 붙인다"""
    M = cv2.getPerspectiveTransform(np.float32(a) * K, np.float32(b) * K); c = cv2.warpPerspective(src, M, (W, H), flags=cv2.INTER_LINEAR); m = tuck(polygon(b), .7) if mask is None else mask; return lay(out, np.clip(c.astype(np.float32) * tone, 0, 255).astype(np.uint8), m)
def sheet(parts, path, cell=300, cols=6):
    L = []
    for n, p in parts.items():
        x0, y0, x1, y1 = p.b; m = p.m[y0:y1, x0:x1, None]; o = (p.img[y0:y1, x0:x1] * m + np.array([255, 0, 255]) * (1 - m)).astype(np.uint8); f = min(cell / o.shape[0], cell / o.shape[1]); o = cv2.resize(o, None, fx=f, fy=f, interpolation=cv2.INTER_AREA); o = np.pad(o, ((0, cell - o.shape[0]), (0, cell + 6 - o.shape[1]), (0, 0))); cv2.putText(o, n, (4, 14), 0, .5, (255, 255, 0), 1); L.append(o)
    while len(L) % cols: L.append(L[0] * 0)
    Image.fromarray(np.vstack([np.hstack(L[i:i + cols]) for i in range(0, len(L), cols)])).save(path)
