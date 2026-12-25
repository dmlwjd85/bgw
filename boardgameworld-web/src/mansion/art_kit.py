"""저택 그림을 나눌 때 두 방이 함께 쓰는 도구. 좌표는 모두 1280×720 기준이다."""
import cv2, numpy as np
from PIL import Image
W, H, K = 2560, 1440, 2.0
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / K
to8 = lambda a: np.clip(np.asarray(a) * 255, 0, 255).astype(np.uint8)
box = lambda x0, y0, x1, y1: (slice(int(max(0, y0) * K), int(min(720, y1) * K)), slice(int(max(0, x0) * K), int(min(1280, x1) * K)))

def load(path):
    return np.array(Image.open(path).convert('RGB').resize((W, H), Image.LANCZOS))

def unmark(img, dx, dy, x=1222, y=663):
    """오른쪽 아래 제미나이 표시를 옆 바닥(dx, dy만큼 떨어진 곳)으로 메운다."""
    m = np.zeros((H, W), np.uint8); cv2.circle(m, (int(x * K), int(y * K)), int(19 * K), 255, -1)
    b = box(x - 22, y - 22, x + 22, y + 22); g = cv2.cvtColor(img[b], cv2.COLOR_RGB2GRAY)
    star = np.zeros((H, W), np.uint8); star[b] = ((g.astype(int) - cv2.medianBlur(g, 61)) > 9) * 255
    star = cv2.dilate(star, np.ones((9, 9), np.uint8)) & m
    a = cv2.GaussianBlur(star, (0, 0), 2)[..., None] / 255.
    return (img * (1 - a) + np.roll(img, (int(-dy * K), int(-dx * K)), (0, 1)) * a).astype(np.uint8)

def unstar(img, x=2446.5, y=1326.5, r=25.4, a=.262):
    """오른쪽 아래에 겹쳐진 반투명한 흰 표시를 거꾸로 셈해 걷어 낸다. 밑에 있던 그림이 그대로 살아난다"""
    b = (slice(1280, 1374), slice(2400, 2494)); v, u = np.mgrid[1280:1374, 2400:2494].astype(np.float32); m = (a * np.clip((1 - (np.abs(u - x) / r) ** .656 - (np.abs(v - y) / r) ** .656) / .06 + .5, 0, 1))[..., None]
    out = img.copy(); out[b] = np.clip((img[b] - 255 * m) / (1 - m), 0, 255).astype(np.uint8); rim = ((m[..., 0] > .02) & (m[..., 0] < a * .98)).astype(np.uint8); out[b] = cv2.inpaint(out[b], cv2.dilate(rim, np.ones((2, 2), np.uint8)), 2, cv2.INPAINT_TELEA); return out

def matte(one, two, area, low=10, close=9, least=400, fill=True):
    """두 그림에서 달라진 곳이 곧 그 물건의 모양이다."""
    b = box(*area); d = np.zeros((H, W), np.float32)
    v = np.abs(cv2.GaussianBlur(one, (3, 3), 0)[b].astype(np.float32) - cv2.GaussianBlur(two, (3, 3), 0)[b]).max(-1)
    solid = cv2.morphologyEx((v > low).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (close, close)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(solid); keep = np.zeros_like(solid)
    for i in range(1, n):
        if st[i, 4] > least: keep[lab == i] = 1
    inv = 1 - keep; n, lab, st, _ = cv2.connectedComponentsWithStats(inv)      # 안쪽 구멍 메우기
    for i in range(1, n) if fill else []:
        x, y, w, h, a = st[i]
        if x > 0 and y > 0 and x + w < inv.shape[1] and y + h < inv.shape[0]: keep[lab == i] = 1
    d[b] = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), .9)
    return np.clip(d, 0, 1)

def polygon(points):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.int32(np.array(points) * K * 16)], 255, cv2.LINE_AA, 4)
    return m / 255.

def flames(points):
    """촛불이 눕는 폭. 심지는 그대로 두고 위로 갈수록 크게. points: 가운데 x, y, 불꽃 반 높이"""
    R = np.zeros((H, W), np.float32)
    for x, y, h in points:
        up = np.clip((y + h * .8 - yy) / (h * 1.8), 0, 1); side = np.clip(2 - np.abs(xx - x) / (h * .45), 0, 1); cap = np.clip((yy - (y - h * 1.9)) / (h * .5), 0, 1)
        R = np.maximum(R, up * side * cap * min(1, h / 10))
    return R

def light(after, before, path, soft=1.2, fix=None):
    """같은 방의 다른 조명 그림에서 빛만 뽑는다. 밝기 비율 0~4를 제곱근으로 담는다. fix: 모양이 바뀐 곳의 비율을 고친다."""
    s = lambda i: cv2.GaussianBlur(cv2.resize(i.astype(np.float32), (1280, 720), interpolation=cv2.INTER_AREA), (0, 0), soft) + 6
    ratio = np.clip(s(after) / s(before), 0, 4); ratio = fix(ratio) if fix else ratio
    Image.fromarray(to8(np.sqrt(ratio / 4))).save(path, quality=86, method=6)

def save(img, path, quality=88):
    img = Image.fromarray(img if img.dtype == np.uint8 else to8(img))
    img.save(path, quality=quality, method=6) if path.endswith('webp') else img.save(path)

def drift(pairs, area, still=()):
    """두 그림에서 짝이 되는 점들(앞 x, y, 뒤 x, y)로 점마다 얼마나 옮겨 가는지 셈한다. still은 움직이지 않는 점.
    셰이더가 두 그림을 서로를 향해 밀면서 겹치면 고개가 진짜로 돌아가는 것처럼 보인다. 1/3px씩, 128이 0."""
    x0, y0, x1, y1 = area; edge = [(x, y) for x in np.linspace(x0, x1, 7) for y in (y0, y1)] + [(x, y) for y in np.linspace(y0, y1, 7)[1:-1] for x in (x0, x1)]
    P = np.array([p for p in pairs] + [(x, y, x, y) for x, y in [*still, *edge]], np.float64); mid = (P[:, :2] + P[:, 2:]) / 2; d = P[:, 2:] - P[:, :2]
    U = lambda r2: r2 * np.log(r2 + 1e-9); n = len(P); r2 = ((mid[:, None] - mid[None]) ** 2).sum(-1)      # 얇은 판 스플라인
    A = np.zeros((n + 3, n + 3)); A[:n, :n] = U(r2) + np.eye(n) * 2; A[:n, n] = 1; A[:n, n + 1:] = mid; A[n, :n] = 1; A[n + 1:, :n] = mid.T
    w = np.linalg.solve(A, np.vstack([d, np.zeros((3, 2))])); b = box(*area); g = np.stack([xx[b][::4, ::4], yy[b][::4, ::4]], -1).astype(np.float64)
    f = U(((g[..., None, :] - mid) ** 2).sum(-1)) @ w[:n] + w[n] + g @ w[n + 1:]; h, k = xx[b].shape
    f = cv2.resize(f, (k, h), interpolation=cv2.INTER_CUBIC); assert np.abs(f).max() < 42, np.abs(f).max()
    return np.clip(np.round(f * 3) + 128, 0, 255).astype(np.uint8)

def move(out, src, area, dx, dy):
    """src의 area를 out의 빈자리로 (dx, dy)만큼 옮겨 담는다. 셰이더에서는 p+(dx, dy)로 읽는다."""
    x0, y0, x1, y1 = area; b = box(x0 + dx, y0 + dy, x1 + dx, y1 + dy)
    assert not out[b].any(), ('빈자리가 아니다', area, dx, dy)
    out[b] = src[box(*area)]

def collect(areas):
    out = np.zeros((H, W, 3), np.uint8)
    for src, a in areas: out[box(*a)] = src[box(*a)]
    return out
