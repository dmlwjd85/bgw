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

def light(after, before, path, soft=1.2):
    """같은 방의 다른 조명 그림에서 빛만 뽑는다. 밝기 비율 0~4를 제곱근으로 담는다."""
    s = lambda i: cv2.GaussianBlur(cv2.resize(i.astype(np.float32), (1280, 720), interpolation=cv2.INTER_AREA), (0, 0), soft) + 6
    Image.fromarray(to8(np.sqrt(np.clip(s(after) / s(before), 0, 4) / 4))).save(path, quality=86, method=6)

def save(img, path, quality=88):
    img = Image.fromarray(img if img.dtype == np.uint8 else to8(img))
    img.save(path, quality=quality, method=6) if path.endswith('webp') else img.save(path)

def collect(areas):
    out = np.zeros((H, W, 3), np.uint8)
    for src, a in areas: out[box(*a)] = src[box(*a)]
    return out
