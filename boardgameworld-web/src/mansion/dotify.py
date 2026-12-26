"""원화를 작은 도트로 옮긴다. 칸마다 색 하나를 고르고, 정해진 색 가운데 가장 가까운 색으로 맞춘다."""
import numpy as np, cv2
from PIL import Image
M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]], np.float32)
M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]], np.float32)
def lab(c): c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); return (np.cbrt(np.maximum(c @ M1.T, 0)) @ M2.T).astype(np.float32)
BRIGHT = np.arange(256, dtype=np.float32) / 255; BRIGHT = np.where(BRIGHT <= .04045, BRIGHT / 12.92, ((BRIGHT + .055) / 1.055) ** 2.4)      # 셈을 아끼려고 미리 적어 둔 밝기
def rgb(l):
    c = (l @ np.linalg.inv(M2).T) ** 3 @ np.linalg.inv(M1).T; c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055).astype(np.float32)

def shrink(img, w, h, crisp=.9, ink=.6):
    """칸마다 색 하나. 평균만 쓰면 흐려지므로 가는 먹선과 밝은 선은 살리고, 이웃과의 차이를 또렷하게 한다."""
    H, W = img.shape[:2]; n = 4; big = cv2.resize(img, (w * n, h * n), interpolation=cv2.INTER_AREA); L = (np.cbrt(np.maximum(BRIGHT[big] @ M1.T, 0)) @ M2.T).astype(np.float32) if big.dtype == np.uint8 else lab(big.astype(np.float32) / 255)
    cell = L.reshape(h, n, w, n, 3).transpose(0, 2, 1, 3, 4).reshape(h, w, n * n, 3); mean = cv2.resize(L, (w, h), interpolation=cv2.INTER_AREA)
    o = np.argsort(cell[..., 0], -1); s = np.take_along_axis(cell, o[..., None], 2); q = n * n // 4; low, high = s[:, :, :q].mean(2), s[:, :, -q:].mean(2)
    soft = cv2.GaussianBlur(mean, (0, 0), 1.2)
    # 먹선: 둘레보다 어두운 골짜기이면 가장 어두운 쪽 색을, 밝은 등줄기이면 밝은 쪽 색을 쓴다
    down = np.clip((soft[..., 0] - low[..., 0] - .035) / .09, 0, 1) * (mean[..., 0] < soft[..., 0]); up = np.clip((high[..., 0] - soft[..., 0] - .05) / .11, 0, 1) * (mean[..., 0] > soft[..., 0])
    out = mean + (low - mean) * (down * ink)[..., None] + (high - mean) * (up * ink * .8)[..., None]
    d = out[..., 0] - soft[..., 0]; out[..., 0] = np.clip(out[..., 0] + crisp * np.clip(d, -.12, .12), 0, 1); out[..., 1:] = out[..., 1:] + .3 * (out[..., 1:] - soft[..., 1:]); return out

def palette(labs, n, seed=5):
    P = np.concatenate([l.reshape(-1, 3) for l in labs]) * np.array([1, 1.7, 1.7], np.float32); key = np.floor(P / [.03, .025, .025]).astype(int); _, inv, cnt = np.unique(key, axis=0, return_inverse=True, return_counts=True)
    p = 1 / cnt[inv.ravel()] ** .6; pick = np.random.default_rng(seed).choice(len(P), min(len(P), 90000), p=p / p.sum()); cv2.setRNGSeed(seed)
    _, _, c = cv2.kmeans(P[pick], n, None, (3, 50, 1e-5), 2, cv2.KMEANS_PP_CENTERS); return c[np.argsort(c[:, 0])] / np.array([1, 1.7, 1.7], np.float32)

def index(l, pal):
    k = np.array([1, 1.7, 1.7], np.float32); return cv2.batchDistance((l * k).reshape(-1, 3).astype(np.float32), (pal * k).astype(np.float32), cv2.CV_32F, normType=cv2.NORM_L2SQR, K=1)[1].reshape(l.shape[:2])

def tidy(ix, pal, near=.055, rounds=2):
    """외톨이 칸을 둘레 색으로 정리한다. 눈빛처럼 또렷이 다른 칸은 남긴다."""
    k = np.array([1, 1.7, 1.7]); P = pal * k
    for _ in range(rounds):
        nb = np.stack([np.roll(ix, (dy, dx), (0, 1)) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx], -1); same = (nb == ix[..., None]).sum(-1); s = np.sort(nb, -1); best, run, cur = s[..., 0].copy(), np.ones(ix.shape, int), np.ones(ix.shape, int)
        for i in range(1, 8): cur = np.where(s[..., i] == s[..., i - 1], cur + 1, 1); m = cur > run; best = np.where(m, s[..., i], best); run = np.maximum(run, cur)
        d = np.sqrt(((P[ix] - P[best]) ** 2).sum(-1)); ix = np.where((same <= 1) & (run >= 3) & (d < near), best, ix)
    return ix
def picture(ix, pal): return (rgb(pal)[ix] * 255 + .5).astype(np.uint8)
