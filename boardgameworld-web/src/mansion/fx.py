"""이상한 점을 만드는 연출 모음. 방에 이미 있는 그림을 휘고, 부풀리고, 돌리고, 띄우거나, 따로 받은 유령·손·손가락을 얹는다.
방 그림의 칸을 그대로 쓰기 때문에 톤이 달라지지 않는다. 좌표는 모두 1280×720.
모두 [그림을 돌려주는 함수]의 목록을 준다. 한 장씩만 만들어서 기억 장치를 아낀다."""
from functools import lru_cache
from dots import *
U = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
ease = lambda t: t * t * (3 - 2 * t)
part_ = lambda k, a, b: float(np.clip((k - a) / (b - a), 0, 1))
ks = lambda n: np.linspace(0, 1, n + 1)[1:]
count = lambda px, lo=14, hi=48, step=2.2: int(np.clip(abs(px) * .75 / step, lo, hi))      # px만큼 움직일 때 한 장에 두 칸쯤 나아가는 장수
poly = lambda pts, w=.7: tuck(polygon(pts), w)
def over(a, b, m): m = m[..., None] if np.ndim(m) == 2 else m; return (a * (1 - m) + b * m + .5).astype(np.uint8)
class Win:
    """그림에서 네모 하나만 잘라 다룬다"""
    def __init__(s, N, area): s.b = box(*area); s.N = N; s.n = N[s.b]; s.x, s.y = xx[s.b], yy[s.b]; s.x0, s.y0 = float(s.x[0, 0]), float(s.y[0, 0])
    def cut(s, a): return a[s.b]
    def take(s, img, x, y): return cv2.remap(img, ((x - s.x0) * K).astype(np.float32), ((y - s.y0) * K).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE if img.ndim > 2 else cv2.BORDER_CONSTANT)
    def full(s, img): o = s.N.copy(); o[s.b] = img; return o
def film(win, make, n): return [lambda k=k: win.full(make(float(k))) for k in ks(n)]

# ---- 따로 받은 그림. 초록 바탕을 걷어 낸다. 자리는 1600×900 그림에서 잰 것
@lru_cache(None)
def sheet(name):
    a = unstar(load(f'art-src/sprites/{name}.webp')).astype(np.float32); d = a[..., 1] - np.maximum(a[..., 0], a[..., 2]); m = np.clip((84 - d) / 44, 0, 1); a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 12 * cv2.erode((m > .99).astype(np.uint8), np.ones((7, 7)))); return a.astype(np.uint8), m
WHO = dict(lady=('ghosts', 35, 75, 325, 422), oldman=('ghosts', 355, 80, 610, 422), boy=('ghosts', 710, 108, 890, 422), bride=('ghosts', 985, 68, 1235, 422), blank=('ghosts', 1300, 28, 1540, 422), girl=('ghosts', 65, 540, 300, 854), sailor=('ghosts', 355, 500, 625, 854), clown=('ghosts', 660, 520, 955, 854), maid=('ghosts', 995, 495, 1220, 854), hood=('ghosts', 1280, 495, 1565, 854),
           arm=('arms', 60, 52, 160, 696), grey=('arms', 195, 52, 345, 742), bone=('arms', 360, 50, 482, 756), shade=('arms', 480, 52, 650, 782), child=('arms', 645, 52, 755, 412), hang=('arms', 765, 52, 980, 864), glove=('arms', 995, 52, 1112, 546), tentacle=('arms', 1130, 52, 1255, 742), rag=('arms', 1255, 54, 1395, 566), beast=('arms', 1400, 52, 1562, 624),
           f_pale=('fingers', 80, 80, 372, 412), f_bone=('fingers', 450, 85, 754, 404), f_drown=('fingers', 835, 80, 1127, 410), f_shade=('fingers', 1185, 70, 1510, 412), f_child=('fingers', 135, 535, 372, 806), f_beast=('fingers', 435, 490, 754, 842), f_glove=('fingers', 835, 500, 1127, 828), f_wood=('fingers', 1212, 505, 1510, 826),
           crouch=('beasts', 70, 145, 300, 418), peek=('beasts', 345, 180, 640, 376), tarantula=('beasts', 652, 148, 948, 412), thin=('beasts', 1055, 112, 1160, 432), pressed=('beasts', 1270, 165, 1555, 388), palm=('beasts', 1452, 232, 1555, 388), float=('beasts', 55, 495, 318, 800), raven=('beasts', 342, 540, 642, 750), hands=('beasts', 668, 535, 930, 758), fish=('beasts', 975, 545, 1238, 748), eye=('beasts', 1290, 543, 1532, 748))
def sprite(who, high=None, wide=None, face=1, lit=(1, 1, 1)):
    """따로 받은 그림 하나를 높이(또는 너비) 1280×720 크기로. face=-1이면 좌우를 뒤집는다. lit: 그 자리의 빛"""
    s, x0, y0, x1, y1 = WHO[who]; a, m = sheet(s); q = (slice(int(y0 * 1.6), int(y1 * 1.6)), slice(int(x0 * 1.6), int(x1 * 1.6))); a, m = a[q], m[q]; y, x = np.where(m > .3); q = (slice(y.min(), y.max() + 1), slice(x.min(), x.max() + 1)); a, m = a[q], m[q]; z = (high * K / a.shape[0]) if high else wide * K / a.shape[1]; size = (max(2, int(a.shape[1] * z)), max(2, int(a.shape[0] * z)))
    pre = (a * m[..., None]).astype(np.float32); pre, m = [cv2.resize(v, size, interpolation=cv2.INTER_AREA) for v in (pre, m)]; a = np.clip(pre / np.maximum(m, .02)[..., None] * np.array(lit, np.float32), 0, 255); return (a[:, ::-1], m[:, ::-1]) if face < 0 else (a, m)
def stamp(win, img, sp, x, y, clip=1, see=1):
    """창 그림 img에 sp를 왼쪽 위 (x, y)로 얹는다. clip: 보이는 곳"""
    a, m = sp; h, w = m.shape; X, Y = int(round((x - win.x0) * K)), int(round((y - win.y0) * K)); H_, W_ = img.shape[:2]; u0, v0, u1, v1 = max(0, X), max(0, Y), min(W_, X + w), min(H_, Y + h)
    if u1 <= u0 or v1 <= v0: return img
    o = img.copy(); q = (slice(v0, v1), slice(u0, u1)); r = (slice(v0 - Y, v1 - Y), slice(u0 - X, u1 - X)); c = clip[q] if isinstance(clip, np.ndarray) else clip; o[q] = over(img[q], a[r], m[r] * c * see); return o
def bars(N, panes, dark=60, dent=12, size=15):
    """유리창에서 유리만. 창살과 납선처럼 둘레보다 어두운 줄은 뺀다"""
    g = cv2.GaussianBlur(N.astype(np.float32).mean(-1), (3, 3), 0); hat = cv2.morphologyEx(g, cv2.MORPH_BLACKHAT, U(size)); line = ((hat > dent) | (g < dark)).astype(np.float32); glass = np.zeros((H, W), np.float32)
    for p in panes: glass = np.maximum(glass, polygon(p) if len(p) > 2 or not isinstance(p[0], (int, float)) else within(p))
    return glass * (1 - tuck(line, .7))

# ---- 무섭게
def rise(N, who, x, foot, high, see, lit=(.62, .74, .9), dense=.92, face=1, start=1.0):
    """창 아래에서 위로 조금씩 올라오는 사람. (x, foot): 다 올라왔을 때 발치 가운데, see: 보이는 유리"""
    sp = sprite(who, high=high, face=face, lit=lit); w = sp[1].shape[1] / K; win = Win(N, (x - w / 2 - 4, foot - high - 4, x + w / 2 + 4, foot + 4)); c = win.cut(see); return film(win, lambda k: stamp(win, win.n, sp, x - w / 2, foot - high + float(cell((1 - k) * high * start)), c, dense), count(high * start))
def descend(N, who, x, top, long, clip=None, lit=(.8, .8, .85), dense=1, face=1, front=None, sway=0):
    """천장에서 조금씩 내려오는 것. top: 나오는 곳의 높이, clip: 천장에 가린 곳을 뺀 자리, front: 그 앞에 있는 물건"""
    sp = sprite(who, high=long, face=face, lit=lit); w = sp[1].shape[1] / K; win = Win(N, (x - w / 2 - 6, top - 2, x + w / 2 + 6, top + long + 4)); c = (win.y > top).astype(np.float32) if clip is None else win.cut(clip); c = c if front is None else c * (1 - win.cut(front)); return film(win, lambda k: stamp(win, win.n, sp, x - w / 2 + sway * np.sin(k * 5), top - float(cell((1 - k) * long)), c, dense), count(long))
@lru_cache(None)
def fingers(who, high, face, lit):
    """손가락 넷을 하나씩. 손바닥으로 이어진 곳은 잘라 낸다"""
    a, m = sprite(who, high=high, face=1, lit=lit); w = m.shape[1]
    for cut in range(int(w * .97), int(w * .5), -2):
        n, l, st, _ = cv2.connectedComponentsWithStats((m[:, :cut] > .5).astype(np.uint8)); big = [i for i in range(1, n) if st[i, 4] > .09 * (m[:, :cut] > .5).sum()]
        if len(big) == 4: break
    big.sort(key=lambda i: st[i, 1] + st[i, 3] / 2); out = []
    for i in big: q = tuck(cv2.dilate((l == i).astype(np.uint8), np.ones((3, 3))), .6) * m[:, :cut]; out.append((a[:, :cut][:, ::-1], q[:, ::-1]) if face < 0 else (a[:, :cut], q))
    return out, cut / K
def grip(N, who, edge_x, y, high, face=1, lit=(.8, .82, .88), opened=None, clip=None, slant=0, late=.0):
    """문 틈에서 손가락이 하나씩 나와 문을 잡는다. edge_x: 문 끝, y: 손의 위쪽, face=1이면 손가락 끝이 왼쪽을 본다. opened(k): 문이 열려 가는 그림"""
    L, w = fingers(who, high, face, tuple(lit)); x0 = edge_x - w if face > 0 else edge_x; area = [x0 - 4, y - 3, x0 + w + 4, y + high + 3]
    if opened: a = opened.area; area = [min(area[0], a[0]), min(area[1], a[1]), max(area[2], a[2]), max(area[3], a[3])]
    win = Win(N, area); at = edge_x + slant * (win.y - y); c = (win.x < at if face > 0 else win.x > at).astype(np.float32); c = tuck(c, .6) if clip is None else tuck(c, .6) * win.cut(clip); s0 = .42 if opened else 0
    def make(k):
        g = win.cut(opened(part_(k, 0, .45))) if opened else win.n
        for i, f in enumerate(L): t = ease(part_(k, s0 + late + i * (1 - s0 - late) * .22, s0 + late + i * (1 - s0 - late) * .22 + (1 - s0 - late) * .34)); g = stamp(win, g, f, x0 + float(cell((1 - t) * w)) * face, y, c) if t > 0 else g
        return g
    return film(win, make, 48 if opened else 34)
def ajar(N, door, gap, hinge='left', dark=(9, 9, 12), pinch=.03):
    """닫힌 문이 조금씩 열린다. door: 문짝의 네모, gap: 틈의 너비"""
    x0, y0, x1, y1 = door; w = x1 - x0; win = Win(N, (x0 - 1, y0 - 1, x1 + 1, y1 + 1)); inside = tuck(within(door)[win.b], .5); mid = (y0 + y1) / 2
    def make(k):
        g = gap * k; u = (win.x - x0) / (w - g) if hinge == 'left' else (x1 - win.x) / (w - g); on = tuck((u <= 1).astype(np.float32), .5); s = 1 - pinch * k * np.clip(u, 0, 1); src = (x0 + u * w) if hinge == 'left' else (x1 - u * w); y = mid + (win.y - mid) / s; img = win.take(win.n, src, y); on = on * ((y > y0) & (y < y1)); shade = 1 - .35 * k * np.clip(u, 0, 1) ** 3; black = np.zeros_like(win.n) + np.array(dark, np.uint8)
        out = win.full(over(win.n, over(black, (img * shade[..., None]).astype(np.uint8), on), inside)); return out
    make.area = (x0 - 1, y0 - 1, x1 + 1, y1 + 1); return make
def swell(N, area, lumps, clip=None, flat=False, light=(-.6, -.8), depth=1.0, n=36, still=None):
    """천이나 벽이 조금씩 부풀어 오른다. lumps: (x, y, 반너비, 반높이, 높이[, 시작, 끝]). flat이면 누워 있는 천이라 위로 솟는다"""
    win = Win(N, area); c = np.ones_like(win.x) if clip is None else win.cut(clip); c = c if still is None else c * (1 - win.cut(still))
    def tall(k, X, Y):
        h = np.zeros_like(X)
        for l in lumps: x, y, rx, ry, z, *t = l; a, b = t or (0, 1); r = np.clip(1 - np.hypot((X - x) / rx, (Y - y) / ry) / 1.28, 0, 1); h = h + (z * ease(part_(k, a, b)) * r * r * (3 - 2 * r)) ** 2.4
        return h ** (1 / 2.4)
    slope = lambda h: (cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8 * K, cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8 * K)
    def make(k):
        if flat:
            Y = win.y.copy()
            for _ in range(8): Y = win.y + tall(k, win.x, Y)
            h = tall(k, win.x, Y); X = win.x
        else: h = cv2.GaussianBlur(tall(k, win.x, win.y), (0, 0), 3); gx, gy = slope(h); X, Y = win.x + gx * h * .7, win.y + gy * h * .7
        hx, hy = slope(cv2.GaussianBlur(h, (0, 0), 4)); s = -(hx * -light[0] + hy * -light[1]) * -1; lum = 1 + depth * np.where(s > 0, .30, .50) * np.tanh(s * 1.15); dent = np.clip(-cv2.Laplacian(cv2.GaussianBlur(h, (0, 0), 7), cv2.CV_32F, ksize=5) * -.012, 0, .18) * depth; return over(win.n, np.clip(win.take(win.n, X, Y) * np.clip(lum - dent, .35, 1.35)[..., None], 0, 255), c * np.clip(h / 1.2, 0, 1))
    return film(win, make, n)
def puff(N, m, cx, girth, n=36, P=None, light=.16, lean=0):
    """걸려 있는 옷이나 자루가 안에 누가 든 것처럼 옆으로 불룩해진다. girth: [(높이, 반높이, 불어나는 비율[, 시작, 끝])]"""
    y, x = np.where(m > .3); a, b, c, d = x.min() / K, y.min() / K, x.max() / K, y.max() / K; g_ = max(g[2] for g in girth); w = max(cx - a, c - cx); win = Win(N, (max(0, cx - w * (1 + g_) - 5), b - 3, min(1280, cx + w * (1 + g_) + 5), d + 3)); mm = win.cut(m); y_ = win.y[:, 0]
    def make(k):
        f = np.zeros_like(y_)
        for g in girth: h, r, z, *t = g; q = np.clip(1 - np.abs(y_ - h) / r, 0, 1); f = f + (z * ease(part_(k, *(t or (0, 1)))) * q * q * (3 - 2 * q)) ** 2
        f = np.sqrt(f)[:, None]; X = cx + (win.x - cx - lean * f * w) / (1 + f); u = np.clip((X - cx) / w, -1, 1); lum = 1 + light * np.minimum(f * 4, 1) * (.9 * np.exp(-((u + .25) / .34) ** 2) - .9 * np.clip(np.abs(u) - .45, 0, 1)); return over(win.n, np.clip(win.take(win.n, X, win.y) * lum[..., None], 0, 255), win.take(mm, X, win.y))
    return film(win, make, n)

# ---- 말이 안 되게
def bend(N, P, m, foot, long, angle, power=1.6, n=36, way=-1, front=None, pad=None):
    """막대처럼 긴 물건이 제 힘으로 휜다. foot: 붙들린 끝, long: 길이, angle: 끝이 도는 각도(라디안, +는 오른쪽), way: -1 위로 선 것, 1 매달린 것"""
    r = pad or long * 1.05; y, x = np.where(m > .3); x0, x1, y0, y1 = x.min() / K, x.max() / K, y.min() / K, y.max() / K; area = (max(0, min(x0 - 4, foot[0] - r)), max(0, min(y0 - 4, foot[1] - long - 8)), min(1280, max(x1 + 4, foot[0] + r)), min(720, max(y1 + 4, foot[1] + (long + 8 if way > 0 else 8)))); win = Win(N, area); mm, p = win.cut(m), win.cut(P); hole = tuck(cv2.dilate((mm > .25).astype(np.uint8), U(9)), 1); bare = over(win.n, p, hole); fr = None if front is None else win.cut(front); S_ = np.linspace(0, 1.25, 240)
    def make(k):
        A = angle * k; th = A * S_ ** power; cx = np.concatenate([[0], np.cumsum(np.sin((th[1:] + th[:-1]) / 2))]) * long * (S_[1] - S_[0]); cy = np.concatenate([[0], np.cumsum(np.cos((th[1:] + th[:-1]) / 2))]) * long * (S_[1] - S_[0]); X, Y = win.x - foot[0], (win.y - foot[1]) * way; s = np.clip(Y / long, 0, 1.25)
        for _ in range(9): f = lambda v: np.interp(s, S_, v); t = f(th); s = np.clip(s + ((X - f(cx)) * np.sin(t) + (Y - f(cy)) * np.cos(t)) / long * .8, 0, 1.25)
        t = np.interp(s, S_, th); o = (X - np.interp(s, S_, cx)) * np.cos(t) - (Y - np.interp(s, S_, cy)) * np.sin(t); low = Y < 0; sx, sy = np.where(low, win.x, foot[0] + o), np.where(low, win.y, foot[1] + way * s * long); miss = np.abs((X - np.interp(s, S_, cx)) * np.sin(t) + (Y - np.interp(s, S_, cy)) * np.cos(t)) > 2.5; g = over(bare, win.take(win.n, sx, sy), win.take(mm, sx, sy) * np.where(miss & ~low & (s > .02) & (s < 1.24), 0, 1)); return g if fr is None else over(g, win.n, fr)
    return film(win, make, n)
def droop(N, P, m, y0, far, seed=3, n=36, thick=16, floor=720):
    """딱딱한 것이 양초처럼 녹아 아래로 흘러내린다. y0: 녹기 시작하는 높이, far: 가장 길게 늘어지는 길이"""
    y, x = np.where(m > .3); x0, x1, a, b = x.min() / K, x.max() / K, y.min() / K, y.max() / K; win = Win(N, (x0 - 14, a - 4, x1 + 14, min(720, b + far + 6))); mm, p = win.cut(m), win.cut(P); bare = over(win.n, p, tuck(cv2.dilate((mm > .25).astype(np.uint8), U(9)), 1)); r = np.random.default_rng(seed); u = win.x[0]; d = np.zeros_like(u); c = np.linspace(x0 + 4, x1 - 4, max(2, int((x1 - x0) / thick))) + r.uniform(-3, 3, max(2, int((x1 - x0) / thick)))
    for i in c: d = np.maximum(d, r.uniform(.3, 1) * np.clip(1 - np.abs((u - i) / (thick * .62)) ** 2.6, 0, 1) ** .55)
    d = cv2.GaussianBlur((.2 + .8 * d)[None], (0, 0), thick * .16)[0] * far; lean = np.sin(win.y / 23) * 3.5
    def make(k): z = d[None] * ease(k); h = b - y0; v = np.clip((win.y - y0) / (h + z), 0, 2); sy = np.where(win.y < y0, win.y, y0 + h * v ** (1 + .5 * k)); sx = win.x + lean * k * np.clip((win.y - y0) / h, 0, 1); return over(bare, win.take(win.n, sx, sy), win.take(mm, sx, sy))
    return film(win, make, n)
def spun(N, P, m, pivot, angle, n=None, move=(0, 0), front=None, size=1, smooth=True, cover=9):
    """물건이 pivot을 축으로 angle만큼 돌고, move만큼 옮겨 간다. 매달린 것이 거꾸로 서거나 의자가 떠올라 뒤집히는 일"""
    y, x = np.where(m > .3); pts = np.array([[x.min(), y.min()], [x.max(), y.min()], [x.max(), y.max()], [x.min(), y.max()]], np.float32) / K; all_ = [pts]
    at = lambda k: (angle * k, move[0] * k, move[1] * k, 1 + (size - 1) * k)
    for k in np.linspace(0, 1, 13): t, dx, dy, z = at(k); c, s = np.cos(t), np.sin(t); q = (pts - pivot) * z; all_.append(np.stack([q[:, 0] * c - q[:, 1] * s + pivot[0] + dx, q[:, 0] * s + q[:, 1] * c + pivot[1] + dy], 1))
    q = np.concatenate(all_); win = Win(N, (max(0, q[:, 0].min() - 5), max(0, q[:, 1].min() - 5), min(1280, q[:, 0].max() + 5), min(720, q[:, 1].max() + 5))); mm, p = win.cut(m), win.cut(P); bare = over(win.n, p, tuck(cv2.dilate((mm > .25).astype(np.uint8), U(cover)), 1)); fr = None if front is None else win.cut(front); r = np.hypot(*(pts - pivot).T).max(); n = n or count(abs(angle) * r + np.hypot(*move), 20, 48, 3.2)
    def make(k):
        t, dx, dy, z = at(ease(k) if smooth else k); c, s = np.cos(t), np.sin(t); X, Y = (win.x - pivot[0] - dx) / z, (win.y - pivot[1] - dy) / z; sx, sy = pivot[0] + X * c + Y * s, pivot[1] - X * s + Y * c; g = over(bare, win.take(win.n, sx, sy), win.take(mm, sx, sy)); return g if fr is None else over(g, win.n, fr)
    return film(win, make, n)
def roll(N, inner, angle=np.pi, n=40, shape=None):
    """액자 속 그림만 빙 돈다. inner: 액자 안쪽 네모, shape: 동그란 액자처럼 네모가 아닐 때 안쪽의 모양"""
    x0, y0, x1, y1 = inner; win = Win(N, (x0 - 2, y0 - 2, x1 + 2, y1 + 2)); c = tuck(within(inner)[win.b], .5) if shape is None else win.cut(shape); cx, cy, a, b = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    def make(k): t = angle * ease(k); s, q = np.sin(t), np.cos(t); X, Y = (win.x - cx) / a, (win.y - cy) / b; u, v = X * q + Y * s, -X * s + Y * q; z = 1 / max(1e-3, 1 if shape is not None else abs(q) + abs(s)); f = 1 - (1 - 1 / z) * 1; u, v = (u, v) if shape is not None else (u / (abs(q) + abs(s)) * 1, v / (abs(q) + abs(s)) * 1); return over(win.n, win.take(win.n, cx + np.clip(u, -.97, .97) * a, cy + np.clip(v, -.97, .97) * b), c)
    return film(win, make, n)
def stretch(N, P, m, y0, y1, up, n=None, front=None):
    """물건의 y0~y1 사이만 늘어나 위쪽이 그만큼 올라간다. 다리가 길어지는 의자, 높아지는 모자"""
    y, x = np.where(m > .3); win = Win(N, (x.min() / K - 4, max(0, y.min() / K - up - 4), x.max() / K + 4, y.max() / K + 4)); mm, p = win.cut(m), win.cut(P); bare = over(win.n, p, tuck(cv2.dilate((mm > .25).astype(np.uint8), U(9)), 1)); fr = None if front is None else win.cut(front)
    def make(k): d = up * k; t = np.where(win.y > y1, win.y, np.where(win.y > y0 - d, y1 - (y1 - win.y) * (y1 - y0) / (y1 - y0 + d), win.y + d)); g = over(bare, win.take(win.n, win.x, t), win.take(mm, win.x, t)); return g if fr is None else over(g, win.n, fr)
    return film(win, make, n or count(up))
def sliced(N, P, m, cuts, inside=(58, 42, 30), n=26):
    """물건이 가로로 잘려 어긋난 채 서 있다. cuts: [(자르는 높이, 그 위쪽이 옆으로 가는 거리)], 아래에서 위로"""
    y, x = np.where(m > .3); far = max(abs(c[1]) for c in cuts); win = Win(N, (x.min() / K - far - 4, y.min() / K - 4, x.max() / K + far + 4, y.max() / K + 4)); mm, p = win.cut(m), win.cut(P); bare = over(win.n, p, tuck(cv2.dilate((mm > .25).astype(np.uint8), U(9)), 1)); L = sorted(cuts, key=lambda c: -c[0]); bands = [(1e4, 0)] + L + [(-1e4, 0)]
    def make(k):
        g = bare
        for (y1, dx), (y2, _) in zip(bands[:-1], bands[1:]):
            d = float(cell(dx * ease(k))); part = ((win.y <= y1) & (win.y > y2)).astype(np.float32); g = over(g, win.take(win.n, win.x - d, win.y), win.take(mm, win.x - d, win.y) * part); rim = ((win.y > y1 - 1.6) & (win.y <= y1)).astype(np.float32) * win.take(mm, win.x - d, win.y) if y1 < 1e4 else None
            if rim is not None: g = over(g, np.zeros_like(g) + np.array(inside, np.uint8), rim * k)
        return g
    return film(win, make, n)
def waves(N, clip, area, high=9, long=120, turns=1.4, n=44, tilt=.35):
    """딱딱한 바닥이나 벽이 물결처럼 굽이친다"""
    win = Win(N, area); c = win.cut(clip)
    def make(k): a = high * ease(k); z = np.clip((win.y - area[1]) / (area[3] - area[1]), .12, 1); f = (win.x + tilt * (win.y - area[1])) / (long * (.5 + .7 * z)) * 2 * np.pi - turns * 2 * np.pi * k; d = a * z * np.sin(f); lum = 1 + .24 * (a / max(high, 1)) * np.cos(f); return over(win.n, np.clip(win.take(win.n, win.x, win.y + d) * lum[..., None], 0, 255), c)
    return film(win, make, n)
def shrunk(N, P, m, foot, size, n=None):
    """물건이 조금씩 작아지거나 커져서 그대로 있다"""
    y, x = np.where(m > .3); a, b, c, d = x.min() / K, y.min() / K, x.max() / K, y.max() / K; z = max(1, size); win = Win(N, (max(0, foot[0] - (foot[0] - a) * z - 4), max(0, foot[1] - (foot[1] - b) * z - 4), min(1280, foot[0] + (c - foot[0]) * z + 4), min(720, max(d, foot[1] + (d - foot[1]) * z) + 4))); mm, p = win.cut(m), win.cut(P); bare = over(win.n, p, tuck(cv2.dilate((mm > .25).astype(np.uint8), U(9)), 1))
    def make(k): s = 1 + (size - 1) * k; X, Y = foot[0] + (win.x - foot[0]) / s, foot[1] + (win.y - foot[1]) / s; return over(bare, win.take(win.n, X, Y), win.take(mm, X, Y))
    return film(win, make, n or count(max(c - a, d - b) * abs(size - 1)))
def shadow(N, m, wall, move, size, foot, dark=.5, soft=2.2, tone=(.92, .95, 1.05), front=None, turn=0):
    """물건은 가만히 있는데 벽에 진 그림자만 자란다. m: 그림자의 모양이 될 물건, wall: 그림자가 지는 벽"""
    Mz = spin(m, foot[0], foot[1], turn) if turn else m; y, x = np.where(Mz > .3); a, b, c, d = x.min() / K, y.min() / K, x.max() / K, y.max() / K; f = foot; win = Win(N, (max(0, f[0] + move[0] - (f[0] - a) * size - 8), max(0, f[1] + move[1] - (f[1] - b) * size - 8), min(1280, f[0] + move[0] + (c - f[0]) * size + 8), min(720, f[1] + move[1] + (d - f[1]) * size + 8))); w = win.cut(wall); w = w if front is None else w * (1 - win.cut(front)); mm = np.zeros_like(win.x); src = Mz
    def make(k): s = 1 + (size - 1) * k; g = cv2.remap(src, ((f[0] + (win.x - f[0] - move[0] * k) / s) * K).astype(np.float32), ((f[1] + (win.y - f[1] - move[1] * k) / s) * K).astype(np.float32), cv2.INTER_LINEAR); g = cv2.GaussianBlur(g, (0, 0), soft) * w * min(1, k * 3); return over(win.n, np.clip(win.n * (1 - dark) * np.array(tone, np.float32), 0, 255), g)
    return film(win, make, count(max(np.hypot(*move), (d - b) * (size - 1))))
def patch(N, mask, dx, dy, soft=1.2):
    """옆자리를 옮겨 와 가린다. 선반이나 줄이 사라진 자리"""
    o = np.ones_like(xx); return lay(N, shift(N, dx * o, dy * o), tuck((mask > .3).astype(np.float32), soft))
def put(N, who, x, foot, high=None, wide=None, face=1, lit=(1, 1, 1), clip=None, see=1, front=None, turn=0):
    """받은 그림을 그 자리에 놓은 온 그림 한 장. 천천히 비치며 나타나는 것에 쓴다"""
    a, m = sprite(who, high=high, wide=wide, face=face, lit=lit); h, w = m.shape; win = Win(N, (x - w / K / 2 - 2, foot - h / K - 2, x + w / K / 2 + 2, foot + 2)); c = np.ones_like(win.x) if clip is None else win.cut(clip); c = c if front is None else c * (1 - win.cut(front)); return win.full(stamp(win, win.n, (a, m), x - w / K / 2, foot - h / K, c, see))
def swim(N, who, wide, path, lit=(1, 1, 1), n=44, clip=None, front=None, sway=.12, beat=7):
    """따로 받은 것이 길을 따라 움직인다. path: [(x, y, 크기)] 가운데가 지나는 곳. 가는 쪽을 본다"""
    P_ = np.array([p if len(p) > 2 else (*p, 1) for p in path], np.float32); w = wide / 2 * P_[:, 2].max() + 6; win = Win(N, (max(0, P_[:, 0].min() - w), max(0, P_[:, 1].min() - w), min(1280, P_[:, 0].max() + w), min(720, P_[:, 1].max() + w))); t = np.linspace(0, 1, len(P_)); at = lambda k: [float(np.interp(k, t, P_[:, i])) for i in range(3)]; c = np.ones_like(win.x) if clip is None else win.cut(clip); c = c if front is None else c * (1 - win.cut(front))
    def make(k): x, y, z = at(k); d = at(min(1, k + .03))[0] - at(max(0, k - .03))[0]; a, m = sprite(who, wide=wide * z, face=1 if d <= 0 else -1, lit=lit); h, w_ = m.shape; r = cv2.getRotationMatrix2D((w_ / 2, h / 2), np.degrees(sway * np.sin(k * beat * 2)), 1); a, m = [cv2.warpAffine(v, r, (w_, h)) for v in (a, m)]; return stamp(win, win.n, (a, m), x - w_ / K / 2, y - h / K / 2, c)
    return film(win, make, n)
def same(N, P, low=16):
    """빈 그림과 똑같은 곳, 곧 앞을 가리는 물건이 없는 바닥과 벽"""
    return 1 - tuck(cv2.dilate((np.abs(N.astype(np.int16) - P).max(-1) > low).astype(np.uint8), U(9)), 1.5)
def billow(N, L, area, n=14):
    """받은 그림 여러 장을 휘어 가며 잇는다. 천이 부풀어 사람 모양이 되는 일처럼 무늬가 부드러운 것에 쓴다. L: 차례로 바뀐 그림들"""
    win = Win(N, area); A = [win.n] + [win.cut(i) for i in L]; g = [cv2.resize(cv2.cvtColor(i, cv2.COLOR_RGB2GRAY), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA) for i in A]; d = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); up = lambda f: cv2.GaussianBlur(cv2.resize(f, (win.n.shape[1], win.n.shape[0])), (0, 0), 5) * 2 / K; F = [(up(d.calc(a, b, None)), up(d.calc(b, a, None))) for a, b in zip(g[:-1], g[1:])]; out = []
    for i, (f, b) in enumerate(F):
        for k in ks(n): out.append(lambda i=i, f=f, b=b, k=float(k): win.full(A[i + 1] if k == 1 else over(win.take(A[i], win.x - f[..., 0] * k, win.y - f[..., 1] * k), win.take(A[i + 1], win.x - b[..., 0] * (1 - k), win.y - b[..., 1] * (1 - k)), ease(part_(k, .2, .8)))))
    return out
def hush(N, m, grow_=9, gap=3):
    """빈 그림이 없는 물건을 치운다. 줄마다 양옆의 벽을 거울처럼 접어 와서 메운다"""
    q = cv2.dilate((m > .25).astype(np.uint8), U(grow_)) > 0; any_ = q.any(1); a = np.where(any_, q.argmax(1), 0)[:, None]; b = np.where(any_, W - 1 - q[:, ::-1].argmax(1), 0)[:, None]; u = np.arange(W)[None]; mid = (a + b) / 2; w = np.clip((u - a) / np.maximum(b - a, 1), 0, 1); left, right = np.clip(2 * a - u - gap, 0, W - 1), np.clip(2 * b - u + gap, 0, W - 1); r = np.arange(H)[:, None]; g = np.where((w < .5)[..., None], N[r, left], N[r, right]); return lay(N, g.astype(np.uint8), tuck(q.astype(np.float32), 1))
def scatter(N, L, area, n=44, P=None):
    """여러 물건이 저마다 다른 길로 떠오른다. L: [(물건 모양, 옮겨 가는 x, y, 도는 각[, 늦게 뜨는 정도])]. P가 없으면 있던 자리를 어둡게만 한다"""
    win = Win(N, area); I = []; bare = win.n
    for m, dx, dy, a, *late in L: y, x = np.where(m > .3); mm = win.cut(m); I.append((mm, dx, dy, a, (late or [0])[0], x.mean() / K, y.mean() / K)); bare = over(bare, (win.n * .42).astype(np.uint8) if P is None else win.cut(P), tuck(cv2.dilate((mm > .25).astype(np.uint8), U(5)), .8))
    def make(k):
        g = bare if k > .02 else win.n
        for mm, dx, dy, a, late, cx, cy in I: t = ease(part_(k, late, 1)); c, s = np.cos(a * t), np.sin(a * t); X, Y = win.x - cx - dx * t, win.y - cy - dy * t; sx, sy = cx + X * c + Y * s, cy - X * s + Y * c; g = over(g, win.take(win.n, sx, sy), win.take(mm, sx, sy))
        return g
    return film(win, make, n)
def wrap(N, who, pole, y, high, face=1, lit=(.8, .8, .82), n=34):
    """기둥이나 기둥처럼 좁은 것 뒤에서 손가락이 하나씩 감아 쥔다. pole: 기둥의 (왼쪽, 오른쪽)"""
    return grip(N, who, pole[1] if face > 0 else pole[0], y, high, face=face, lit=lit, clip=tuck(((xx > pole[0]) & (xx < pole[1])).astype(np.float32), .5))
def reach(N, f):
    """온 그림들에서 달라지는 곳을 모두 담는 네모"""
    L = f if isinstance(f, list) else [f]; d = np.zeros((H // 4, W // 4), bool)
    for i in sorted({*range(0, len(L), 4), len(L) - 1}): g = L[i]() if callable(L[i]) else L[i]; d |= cv2.resize(np.abs(g.astype(np.int16) - N).max(-1).astype(np.float32), (W // 4, H // 4), interpolation=cv2.INTER_AREA) > 3
    y, x = np.where(d); return max(0, x.min() * 2 - 12), max(0, y.min() * 2 - 12), min(1280, x.max() * 2 + 14), min(720, y.max() * 2 + 14)
def heave(N, area, line, foot, humps, n=36, light=.5, front=None, bare=None):
    """덮은 천의 윗선이 차츰 솟는다. 새 그림 없이 있던 무늬를 그대로 늘여 쓴다. line: 평소 윗선 [(x, y)], foot: 움직이지 않는 아래(높이 하나 또는 선), humps: [(가운데 x, 너비, 높이)]"""
    win = Win(N, area); l = np.array(line, np.float32); X = win.x[0]; top = np.interp(X, l[:, 0], l[:, 1]); foot = np.interp(X, *zip(*foot)) if isinstance(foot, list) else foot; up = sum(h * np.exp(-((X - c) / w) ** 2) for c, w, h in humps); slope = np.gradient(up, X); f = None if front is None else win.cut(front); src = win.n if bare is None else win.cut(bare)
    def make(k):
        k = ease(k); T = top - up * k; y = foot - (foot - win.y) * (foot - top) / (foot - T); a = np.clip((win.y - T) / .9 + .5, 0, 1) * (win.y < foot); c = win.take(src, win.x, y).astype(np.float32); depth = np.clip((foot - win.y) / (foot - T), 0, 1); c = c * (1 + light * k * slope * depth)[..., None]
        return over(over(win.n, np.clip(c, 0, 255), a.astype(np.float32)), win.n, 0 if f is None else f)
    return film(win, make, n)
