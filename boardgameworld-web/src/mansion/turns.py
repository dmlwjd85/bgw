"""이상한 점이 변해 가는 모습을 만든다.
돌아보거나 자세를 바꾸는 것은 조금씩 다른 그림 여러 장으로 움직인다. 없던 것이 생기거나 있던 것이 사라지는 것은 게임이 한 장을 천천히 비치게 한다.
방마다 무엇이 어떻게 변하는지는 ways.py에 적는다. 좌표는 1280×720, 그림은 원화 크기의 작은 창(색 셋 + 빛나는 자리)이다."""
from art_kit import *
U = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
steps_ = lambda n: np.linspace(0, 1, n + 1)[1:]
def over(under, img, a): a = a[..., None]; return (under * (1 - a) + img * a + .5).astype(np.uint8)
soft = lambda m, w=.9: cv2.GaussianBlur(np.asarray(m, np.float32), (0, 0), w)
def differ(a, b): return np.abs(cv2.GaussianBlur(a[..., :3], (3, 3), 0).astype(np.float32) - cv2.GaussianBlur(b[..., :3], (3, 3), 0)).max(-1)
fine = False                                                                    # 물건을 오려 짠 방은 두 그림이 물건 말고는 똑같다. 어두운 데서는 옅은 차이도 물건으로 친다
def shape(a, b, near=None, low=26, close=11, hole=4000):
    """두 그림에서 달라진 물건의 모양. 옅은 그림자는 빼고 구멍은 메운다. near가 있으면 거기에 닿은 덩어리만"""
    low = np.clip(.3 * np.maximum(a[..., :3], b[..., :3]).max(-1), 7, low) if fine else low; s = cv2.morphologyEx((differ(a, b) > low).astype(np.uint8), cv2.MORPH_CLOSE, U(close)); n, l, st, _ = cv2.connectedComponentsWithStats(s)
    if n < 2: return s.astype(np.float32)
    big = st[1:, 4].max(); s = np.isin(l, [i for i in range(1, n) if st[i, 4] > max(50, .006 * big) and (near is None or near[l == i].mean() > .12)]).astype(np.uint8); inv = 1 - np.pad(s, 1); n, l, st, _ = cv2.connectedComponentsWithStats(inv); f = np.pad(s, 1)
    for i in range(1, n):
        if l[0, 0] != i and st[i, 4] < hole: f[l == i] = 1
    return f[1:-1, 1:-1].astype(np.float32)
class Window:
    """원화에서 잘라 낸 창. N 평소, F 다 변한 모습, E 그 물건이 없는 모습"""
    def __init__(s, N, F, x0, y0, E=None, only=None, straight=False):
        s.straight = straight
        s.N, s.F, s.E, (h, w) = N, F, E, N.shape[:2]; s.v, s.u = np.mgrid[0:h, 0:w].astype(np.float32); s.x, s.y = s.u / K + x0, s.v / K + y0; s.all = np.ones((h, w), np.float32); s.o = (x0, y0); s.only = s.all if only is None else ((s.x > only[0]) & (s.x < only[2]) & (s.y > only[1]) & (s.y < only[3])).astype(np.float32); s.near = cv2.dilate((np.abs(N.astype(np.int16) - F).max(-1) > 12).astype(np.uint8), U(5)).astype(np.float32)
    def take(s, img, x, y): return cv2.remap(img, ((x - s.o[0]) * K).astype(np.float32), ((y - s.o[1]) * K).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE if img.ndim > 2 else cv2.BORDER_CONSTANT)
    def move(s, img, dx, dy): return s.take(img, s.x - dx, s.y - dy)
    def scale(s, img, foot, sx, sy, to=None): to = to or foot; return s.take(img, foot[0] + (s.x - to[0]) / sx, foot[1] + (s.y - to[1]) / sy)
    def spin(s, img, c, a): p, q = np.cos(a), np.sin(a); return s.take(img, c[0] + (s.x - c[0]) * p + (s.y - c[1]) * q, c[1] - (s.x - c[0]) * q + (s.y - c[1]) * p)
    def box(s, m): r = m > .5; assert r.any(), '달라진 모양을 찾지 못했다'; return float(s.x[r].min()), float(s.y[r].min()), float(s.x[r].max()), float(s.y[r].max())
    def hidden(s):
        """물건이 없는 바탕과, 앞뒤 물건의 모양"""
        assert s.E is not None, '그 물건이 없는 그림이 있어야 한다'; a, b = shape(s.N, s.E, s.near), shape(s.F, s.E, s.near); gone = soft(cv2.dilate(np.maximum(a, b), U(13)), 1.4); return over(s.N, s.E, gone), a, b
def foot_of(b, at): return dict(bottom=((b[0] + b[2]) / 2, b[3]), top=((b[0] + b[2]) / 2, b[1]), mid=((b[0] + b[2]) / 2, (b[1] + b[3]) / 2), left=(b[0], (b[1] + b[3]) / 2), right=(b[2], (b[1] + b[3]) / 2))[at]
dots_ = lambda v: v * .75
def parts(m):
    """떨어져 있는 물건들을 나눈다. 가까이 붙은 것은 하나로 친다"""
    n, l = cv2.connectedComponents(cv2.dilate((m > .5).astype(np.uint8), U(19))); L = [m * (l == i) for i in range(1, n)]; big = max(v.sum() for v in L); main = [v for v in L if v.sum() > .12 * big]; rest = sum((v for v in L if v.sum() <= .12 * big), np.zeros_like(m)); main[0] = main[0] + rest; return main
def shrink(w, at='bottom', back=False):
    """조금씩 작아지다 사라진다. back이면 거꾸로 작은 점에서 자라난다. 떨어져 있는 것들은 저마다 제자리에서"""
    A, B = (w.F, w.N) if back else (w.N, w.F); whole = shape(A, B); m = whole * w.only; b = w.box(m); each = [(soft(v), foot_of(w.box(v), at)) for v in parts(m)]; n = int(np.clip(dots_(max(b[2] - b[0], b[3] - b[1])) / 2.5, 16, 44)); hole = soft(cv2.dilate(m, U(9)), 1.2); dim = soft(cv2.dilate((np.abs(A.astype(np.int16) - B).max(-1) > 8).astype(np.uint8), U(9)), 1.5); left = whole * (1 - w.only); turn = np.hypot(w.x - b[0], w.y - b[1]); turn = turn / turn.max() + grain(m.shape); out = []
    for k in steps_(n)[:-1]:
        v = 1 - k; g = over(over(A, B, dim * k * (1 - left)), B, np.maximum(hole, left * (turn < k * 1.1)))
        for p, foot in each: g = over(g, w.scale(A, foot, v, v), w.scale(p, foot, v, v))
        out.append(g)
    return out[::-1] + [w.F] if back else out + [w.F]
def slide(w, way):
    """가려진 곳에서 한 칸씩 나온다. way: 나오는 쪽"""
    whole = shape(w.F, w.N, hole=900); n, l, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(whole.astype(np.uint8), U(9))); big = max(whole[l == i].sum() for i in range(1, n)); m = whole * np.isin(l, [i for i in range(1, n) if whole[l == i].sum() > .1 * big]); small = whole - m; late = grain(m.shape, power=.2) + .55; b = w.box(m); q = m > .5; dx, dy = dict(up=(0, 1), down=(0, -1), left=(1, 0), right=(-1, 0))[way]; long = (b[3] - b[1] if dy else b[2] - b[0]) + 2; h, W_ = q.shape
    if dy: e = q[::-1].argmax(0) if dy > 0 else q.argmax(0); v = (h - 1 - e if dy > 0 else e)[None]; seen = np.where(q.any(0)[None], w.v <= v + 1 if dy > 0 else w.v >= v - 1, False)
    else: e = q[:, ::-1].argmax(1) if dx > 0 else q.argmax(1); v = (W_ - 1 - e if dx > 0 else e)[:, None]; seen = np.where(q.any(1)[:, None], w.u <= v + 1 if dx > 0 else w.u >= v - 1, False)
    if w.straight: seen = (w.y <= b[3]) if dy > 0 else (w.y >= b[1]) if dy else (w.x <= b[2]) if dx > 0 else (w.x >= b[0])      # 천장에서 내려오는 거미처럼 한 줄에서 나온다
    m = soft(m); seen = seen.astype(np.float32); n = int(np.clip(dots_(long), 8, 60)); out = []
    for k in steps_(n)[:-1]: d = np.round(dots_((1 - k) * long)) / .75; out.append(over(over(w.N, w.F, small * (late < k)), w.move(w.F, dx * d, dy * d), w.move(m, dx * d, dy * d) * seen))
    return out + [w.F]
def beside(N, F, P):
    """N에서 F와 달라지는 자리만 빈 그림 P로 비운 모습. 고개처럼 물건의 한쪽만 바뀔 때 쓴다"""
    return over(N, P, soft(cv2.dilate(shape(N, F), U(13)), 1.4))
def swap(w):
    """작아져 사라진 자리에서 다른 것이 자라난다"""
    E, _, _ = w.hidden(); one, two = Window(w.N, E, *w.o), Window(E, w.F, *w.o); return shrink(one) + shrink(two, back=True)
def grain(shape_, seed=3, size=9, power=.05): g = cv2.GaussianBlur(np.random.default_rng(seed).random(shape_).astype(np.float32), (0, 0), size); return (g - g.mean()) / g.std() * power
def about_face(w, thin=.34):
    """제자리에서 돌아선다. 옆으로 얇아졌다가 다른 쪽 모습으로 넓어진다. 떨어져 있는 것들은 저마다 돈다"""
    E, a, b = w.hidden(); one, two = parts(a), parts(b); z = max(w.box(m)[2] - w.box(m)[0] for m in one + two); n = int(np.clip(dots_(z) / 2, 18, 44)); each = lambda L: sorted(((soft(m), foot_of(w.box(m), 'bottom'), w.box(m)[3] - w.box(m)[1]) for m in L), key=lambda v: v[1][0]); L = list(zip(each(one), each(two))) if len(one) == len(two) else [(each([a])[0], each([b])[0])]; out = []
    for t in steps_(n)[:-1]:
        c = max(thin, abs(np.cos(np.pi * t))); g = E
        for (ma, p, hp), (mb, q, hq) in L: at = (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t); tall = hp + (hq - hp) * t; img, m, f, sy = (w.N, ma, p, tall / hp) if t < .5 else (w.F, mb, q, tall / hq); g = over(g, w.scale(img, f, c, sy, at), w.scale(m, f, c, sy, at))
        out.append(g)
    return out + [w.F]
def tumble(w, n=36):
    """그 자리에서 거꾸로 뒤집힌다. 앞뒤가 같은 곳(물건을 받친 것)은 그대로 둔다"""
    E, a, b = w.hidden(); same = cv2.morphologyEx(((differ(w.N, w.F) < 14) & (a > .5)).astype(np.uint8), cv2.MORPH_OPEN, U(17)); same = cv2.dilate(same, U(17)) * (differ(w.N, w.F) < 20); E = over(E, w.N, soft(same)); a, b = soft(a * (1 - same)), soft(b * (1 - same)); p, q = foot_of(w.box(a), 'mid'), foot_of(w.box(b), 'mid'); at = lambda t: (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)
    round_ = lambda img, r, c: w.take(img, p[0] + (w.x - c[0]) * np.cos(r) + (w.y - c[1]) * np.sin(r), p[1] - (w.x - c[0]) * np.sin(r) + (w.y - c[1]) * np.cos(r)); miss = lambda img: float(np.abs(img[..., :3].astype(np.float32) - w.F[..., :3])[b > .5].mean())
    if miss(round_(w.N, np.pi, q)) < miss(w.scale(w.N, p, 1, -1, q)): return [over(E, round_(w.N, np.pi * t, at(t)), round_(a, np.pi * t, at(t))) for t in steps_(n)[:-1]] + [w.F]
    tall = lambda t: max(.3, abs(np.cos(np.pi * t))); return [over(E, w.scale(w.N, p, 1, tall(t), at(t)), w.scale(a, p, 1, tall(t), at(t))) if t < .5 else over(E, w.scale(w.F, q, 1, tall(t), at(t)), w.scale(b, q, 1, tall(t), at(t))) for t in steps_(n)[:-1]] + [w.F]
def pose(w):
    """자세가 바뀌거나 다른 것이 된다. 앞 모습의 너비와 높이가 뒷모습 쪽으로 조금씩 바뀌고, 가운데쯤에서 먼저 남는 곳이 바깥부터 깎이고, 속이 가운데부터 넘어가고, 모자란 곳이 자라난다. 두 모습이 한꺼번에 보이는 때가 없게 차례를 나눈다"""
    E, a, b = w.hidden(); p, q = w.box(a), w.box(b); n = int(np.clip(dots_(max(abs(i - j) for i, j in zip(p, q))) / 1.5, 20, 40)); a, b = soft(a), soft(b); wild = grain(w.x.shape, power=.06); ramp = lambda s, i, j: float(np.clip((s - i) / (j - i), 0, 1)) * 1.3 - .15; out = []
    for t in steps_(n)[:-1]:
        z = [i + (j - i) * t for i, j in zip(p, q)]; to = lambda i, v: w.take(i, v[0] + (w.x - z[0]) * (v[2] - v[0]) / (z[2] - z[0]), v[1] + (w.y - z[1]) * (v[3] - v[1]) / (z[3] - z[1])); s = (t - .26) / .48
        if s <= 0 or s >= 1: out.append(over(E, to(w.N, p), to(a, p)) if s <= 0 else over(E, to(w.F, q), to(b, q))); continue
        ma, mb = to(a, p), to(b, q); A, B = (ma > .5).astype(np.uint8), (mb > .5).astype(np.uint8); far = lambda m, of: (lambda d: d / max(1, d[m > 0].max(initial=1)))(cv2.distanceTransform(1 - of, cv2.DIST_L2, 5)); fit = lambda m: cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8)
        c = np.hypot((w.x - (z[0] + z[2]) / 2) / (z[2] - z[0]), (w.y - (z[1] + z[3]) / 2) / (z[3] - z[1])) * 1.4; keep = fit((B > 0) | (far(A, B) + wild < 1 - ramp(s, 0, .42))); new = fit(np.where(A > 0, c + wild < ramp(s, .3, .6), far(B, A) + wild < ramp(s, .52, 1))); out.append(over(over(E, to(w.N, p), ma * keep), to(w.F, q), mb * new))
    return out + [w.F]
def order(M, way='mid', seed=4):
    """달라진 칸마다 넘어가는 차례(0~1). 덩어리마다 way에서부터 번진다. M은 칸 단위"""
    n, l, st, ce = cv2.connectedComponentsWithStats(cv2.morphologyEx(M.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))); h, w = M.shape; v, u = np.mgrid[0:h, 0:w].astype(np.float32); O = np.ones((h, w), np.float32); g = grain((h, w), seed, 2.5, .045)
    for i in range(1, n):
        s = (l == i) & M
        if not s.any(): continue
        x, y, ww, hh = st[i, :4]; o = dict(mid=np.hypot((u - ce[i][0]) / max(ww, 3), (v - ce[i][1]) / max(hh, 3)), up=(y + hh - v) / hh, down=(v - y) / hh, left=(x + ww - u) / ww, right=(u - x) / ww, inward=1 - np.hypot((u - x - ww / 2) / ww, (v - y - hh / 2) / hh), wide=np.abs(u - x - ww / 2) / ww * 1.8 + .1 * np.abs(v - y - hh / 2) / hh)[way] + g * (1 if way in ('mid', 'inward') else .5); a = o[s]; O[s] = .02 + .95 * ((a.argsort().argsort() + 1) / len(a) * .6 + .4 * (a - a.min()) / (np.ptp(a) + 1e-6))
    return O
def melt(w, n=10):
    """다음 모습으로 가운데부터 스며들듯 넘어간다. 돌아보는 모습처럼 받은 그림이 여러 장일 때 사이를 잇는다"""
    M = (np.abs(cv2.GaussianBlur(w.N, (3, 3), 0).astype(np.int16) - cv2.GaussianBlur(w.F, (3, 3), 0)).max(-1) > 6).astype(np.uint8); O = soft(order(cv2.dilate(M, U(3)) > 0), 2); return [over(w.N, w.F, np.clip((t * 1.5 - O) / .5, 0, 1)) for t in steps_(n)[:-1]] + [w.F]
MADE = dict(melt=melt, shrink=lambda w: shrink(w), shrinktop=lambda w: shrink(w, 'top'), shrinkmid=lambda w: shrink(w, 'mid'), grow=lambda w: shrink(w, 'bottom', True), growmid=lambda w: shrink(w, 'mid', True), growtop=lambda w: shrink(w, 'top', True), rise=lambda w: slide(w, 'up'), drop=lambda w: slide(w, 'down'), fromright=lambda w: slide(w, 'left'), fromleft=lambda w: slide(w, 'right'), sink=lambda w: slide(Window(w.F, w.N, *w.o), 'up')[-2::-1] + [w.F], swap=swap, turn=about_face, head=lambda w: about_face(w, .55), tumble=tumble, pose=pose)
SPREAD = dict(spread='mid', spreadup='up', spreaddown='down', spreadleft='left', spreadright='right', spreadwide='wide', spreadin='inward')
