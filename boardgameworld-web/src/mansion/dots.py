"""그림을 도트로 옮겨 게임이 읽는 파일로 묶는다. 한 장면은 960×540칸이다.
모든 움직임과 이상한 점은 '그 순간의 온 그림'을 만들어 넘기면, 바탕과 달라진 칸만 골라 담는다."""
import json, os, shutil
from art_kit import *
from dotify import *
DW, DH = 960, 540
tau = 2 * np.pi
S = W / DW                                                                    # 한 칸 = 원화 2.667점
snap = lambda a: (int(max(0, a[0] * .75 // 3 * 3)), int(max(0, a[1] * .75 // 3 * 3)), int(min(DW, -(-a[2] * .75 // 3) * 3)), int(min(DH, -(-a[3] * .75 // 3) * 3)))   # 1280×720 자리 → 3칸 단위로 맞춘 네모

class Place:
    def __init__(s, name, base, light=(), colors=192, more=()):
        """base: 평소 그림. more: 색을 고를 때 함께 볼 다른 그림들"""
        s.name, s.base = name, base; s.B = shrink(base, DW, DH); s.pal = palette([s.B] + [shrink(m, DW, DH)[::3, ::3] for m in more], colors); s.I = tidy(index(s.B, s.pal), s.pal); s.life, s.odd, s.spot = {}, {}, {}
        s.out = f'public/mansion/{name}'; shutil.rmtree(s.out, ignore_errors=True); os.makedirs(s.out)
    def dots(s, img, d):
        """img의 네모 d(칸)만 도트로"""
        m = 9; x0, y0, x1, y1 = max(0, d[0] - m), max(0, d[1] - m), min(DW, d[2] + m), min(DH, d[3] + m); k = lambda v: int(round(v * S)); L = shrink(img[k(y0):k(y1), k(x0):k(x1)], x1 - x0, y1 - y0)
        return tidy(index(L, s.pal), s.pal)[d[1] - y0:d[3] - y0, d[0] - x0:d[2] - x0]
    def changed(s, ix, d, least=.03):
        k = np.array([1, 1.7, 1.7]); b = s.I[d[1]:d[3], d[0]:d[2]]; m = np.sqrt((((s.pal[ix] - s.pal[b]) * k) ** 2).sum(-1)) > least; near = cv2.filter2D(m.astype(np.uint8), -1, np.ones((3, 3), np.uint8), borderType=cv2.BORDER_CONSTANT); return (m & (near > 1)) | (near > 6)
    def pack(s, frames, area, glow=None, whole=False, only=None):
        """frames: 온 그림들. whole이면 모든 장이 같은 칸을 덮고 맨 앞에 평소 모습을 넣는다(두 장을 섞어 천천히 바꾸려고)."""
        d = snap(area); I = [s.dots(f() if callable(f) else f, d) for f in frames]; M = [s.changed(i, d) for i in I]
        if only is not None: o = cv2.resize(only.astype(np.float32), (DW, DH), interpolation=cv2.INTER_AREA)[d[1]:d[3], d[0]:d[2]] > .02; M = [m & o for m in M]
        if whole: u = np.any(M, 0); I = [s.I[d[1]:d[3], d[0]:d[2]]] + I; M = [u] * len(I)
        if glow is not None and not whole: M = [m | (cv2.resize(v.astype(np.float32), (DW, DH), interpolation=cv2.INTER_AREA)[d[1]:d[3], d[0]:d[2]] > .5) for m, v in zip(M, glow)]   # 빛나는 칸은 바탕과 같아도 담는다
        u = np.any(M, 0); y, x = np.where(u); assert len(y), ('달라진 곳이 없다', s.name, area); q = (slice(y.min(), y.max() + 1), slice(x.min(), x.max() + 1)); G = [None] * len(I)
        if glow is not None:
            g = glow if isinstance(glow, list) else [glow] * len(I); g = [np.zeros((H, W), np.float32)] + g if whole and len(g) < len(I) else g; G = [cv2.resize(v.astype(np.float32), (DW, DH), interpolation=cv2.INTER_AREA)[d[1]:d[3], d[0]:d[2]][q] > .5 for v in g]
        out = []
        for i, m, g in zip(I, M, G): c = picture(i[q], s.pal); a = m[q] * 255; a = np.where(g & (a > 0), 160, a) if g is not None else a; c[a == 0] = 0; out.append(np.dstack([c, a]).astype(np.uint8))
        return (d[0] + int(x.min()), d[1] + int(y.min()), int(x.max() - x.min() + 1), int(y.max() - y.min() + 1)), out
    def move(s, name, frames, area, **k): s.life[name] = s.pack(frames, area, **k)
    def cover(s, name, mask, area):
        """움직이는 것 앞을 가리는 바탕 조각"""
        d = snap(area); m = cv2.resize(mask.astype(np.float32), (DW, DH), interpolation=cv2.INTER_AREA)[d[1]:d[3], d[0]:d[2]] > .5; y, x = np.where(m); q = (slice(y.min(), y.max() + 1), slice(x.min(), x.max() + 1)); c = picture(s.I[d[1]:d[3], d[0]:d[2]][q], s.pal); c[~m[q]] = 0
        s.life[name] = ((d[0] + int(x.min()), d[1] + int(y.min()), c.shape[1], c.shape[0]), [np.dstack([c, m[q] * 255]).astype(np.uint8)])
    def strange(s, name, frames, area, **k):
        """이상한 점: 평소에서 frames를 차례로 지나 마지막 모습까지 천천히 바뀐다"""
        b, f = s.odd[name] = s.pack(frames if isinstance(frames, list) else [frames], area, whole=True, **k); s.put(np.concatenate(f, 1), f'{name}.webp'); return b
    def put(s, a, path): Image.fromarray(a).save(f'{s.out}/{path}', 'webp', lossless=True, quality=90, method=6, exact=True)
    def finish(s, glass=None, **info):
        """glass: 비가 보이는 곳. 바탕의 투명도에 담는다"""
        a = np.full((DH, DW), 255, np.uint8)
        if glass is not None: a[cv2.resize(glass.astype(np.float32), (DW, DH), interpolation=cv2.INTER_AREA) > .5] = 160
        s.put(np.dstack([picture(s.I, s.pal), a]), 'base.webp'); art = dict(life={}, odd={k: [*b, len(f)] for k, (b, f) in s.odd.items()}, **info)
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
        s.put(A, 'life.webp'); open(f'src/mansion/rooms/{s.name}.art.js', 'w').write('// build_%s.py가 만든 파일. 직접 고치지 않는다.\nexport default ' % s.name + json.dumps(art, separators=(',', ':')) + ';\n'); n = {f: os.path.getsize(f'{s.out}/{f}') // 1000 for f in sorted(os.listdir(s.out))}; print(s.name, sum(n.values()), 'KB', A.shape, n)

# ---- 움직임 만들기
def lay(under, over, a): a = a[..., None]; return (under * (1 - a) + over * a + .5).astype(np.uint8)
def shift(img, dx, dy, linear=True):
    """(x, y)에 (x+dx, y+dy)의 색을 가져온다. 단위는 1280×720"""
    return cv2.remap(img, ((xx + dx) * K).astype(np.float32), ((yy + dy) * K).astype(np.float32), cv2.INTER_LINEAR if linear else cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
cell = lambda v: np.round(np.asarray(v) * .75) / .75                            # 1280×720 자리에서 한 칸 단위로 맞춘 움직임
def spin(img, cx, cy, a, size=1): return cv2.warpAffine(img, cv2.getRotationMatrix2D((cx * K, cy * K), np.degrees(a), size), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
def fill(img, mask, r=5):
    """가린 곳을 둘레 색으로 메운다"""
    m = (mask > .02).astype(np.uint8); y, x = np.where(m); p = 30; b = (slice(max(0, y.min() - p), y.max() + p), slice(max(0, x.min() - p), x.max() + p)); out = img.copy(); out[b] = cv2.inpaint(img[b], m[b], r, cv2.INPAINT_TELEA); return out
