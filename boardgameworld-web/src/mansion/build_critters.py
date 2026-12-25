"""생쥐 네 장·거미·나방·낙엽을 도트로 옮겨 한 장에 담는다(44칸 네모 여덟). boardgameworld-web에서: python3 src/mansion/build_critters.py"""
import numpy as np
from PIL import Image
from art_kit import *
from dotify import *
CELL = 44; WIDE = [42 * .92] * 4 + [15, 15, 18, 42]; TINT = [.46] * 4 + [.75, 1.05, .85, .8]
c = np.array(Image.open('art-src/mansion/critters.webp').convert('RGB')).astype(np.float32); h, w = c.shape[:2]; cw, ch = w // 3, h // 2
key = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]; al = np.clip(1 - (key - 40) / 130, 0, 1) * 255      # 자홍 바탕을 투명하게
al[int(h * .86):, int(w * .92):] = 0                                                                       # 제미나이 표시
spill = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1] * 1.12, 0, 255); c[..., 0] -= spill; c[..., 2] -= spill
cells = [np.dstack([c, al])[r * ch:(r + 1) * ch, k * cw:(k + 1) * cw] for r in range(2) for k in range(3)]
hall, plate = load('art-src/mansion/hall/room0.webp'), load('art-src/mansion/hall/plate.webp')
leaf = (346, 662, 406, 702); b = box(*leaf)
cells.append(np.dstack([hall[b], matte(hall, plate, leaf, 14, 5, 60)[b] * 255]).astype(np.float32)); cells.append(cells[4])      # 마지막 칸은 커진 거미
sheet = np.zeros((CELL, CELL * 8, 4), np.uint8)
for i, c in enumerate(cells):
    ys, xs = np.where(c[..., 3] > 128); c = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h, w = c.shape[:2]; n = WIDE[i] / (780 if i < 4 else max(w, h)); dw, dh = max(1, round(w * n)), max(1, round(h * n))
    a = cv2.resize(c[..., 3], (dw, dh), interpolation=cv2.INTER_AREA) > 110; m = c[..., 3:] / 255; solid = c[..., :3] * m + c[..., :3][c[..., 3] > 200].mean(0) * (1 - m)      # 가장자리에 자홍빛이 묻지 않게
    L = shrink(np.clip(solid * TINT[i], 0, 255).astype(np.uint8), dw, dh); p = palette([L[a][None]], 14); o = np.dstack([picture(index(L, p), p), a * 255]).astype(np.uint8); o[~a] = 0
    x, y = CELL * i + (1 if i < 4 else (CELL - dw) // 2), CELL - dh - 1 if i < 4 else (CELL - dh) // 2; sheet[y:y + dh, x:x + dw] = o
Image.fromarray(sheet).save('public/mansion/critters.webp', lossless=True, exact=True); print('critters', sheet.shape)
