"""생쥐 네 장·거미·나방·낙엽을 한 장에 담는다(128px 칸 여덟). boardgameworld-web에서: python3 src/mansion/build_critters.py"""
import numpy as np
from PIL import Image
from art_kit import *
CELL = 128
c = np.array(Image.open('art-src/mansion/critters.webp').convert('RGB')).astype(np.float32); h, w = c.shape[:2]; cw, ch = w // 3, h // 2
key = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]; al = np.clip(1 - (key - 40) / 130, 0, 1) * 255      # 자홍 바탕을 투명하게
al[int(h * .86):, int(w * .92):] = 0                                                                       # 제미나이 표시
spill = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1] * 1.12, 0, 255); c[..., 0] -= spill; c[..., 2] -= spill
cells = [np.dstack([c, al])[r * ch:(r + 1) * ch, k * cw:(k + 1) * cw] for r in range(2) for k in range(3)]
hall, plate = load('art-src/mansion/hall/room0.webp'), load('art-src/mansion/hall/plate.webp')
leaf = (346, 662, 406, 702); b = box(*leaf)
cells.append(np.dstack([hall[b], matte(hall, plate, leaf, 14, 5, 60)[b] * 255]).astype(np.float32))
sheet = Image.new('RGBA', (CELL * 8, CELL))
for i, cell in enumerate(cells):
    ys, xs = np.where(cell[..., 3] > 128); box4 = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); cw2, ch2 = box4[2] - box4[0], box4[3] - box4[1]
    s = 118 / 780 if i < 4 else 118 / max(cw2, ch2)                                                        # 네 장의 생쥐는 같은 배율
    a = cell[box4[1]:box4[3], box4[0]:box4[2]]; pre = a.copy(); pre[..., :3] *= a[..., 3:] / 255
    small = np.dstack([np.array(Image.fromarray(pre[..., k]).resize((max(1, round(cw2 * s)), max(1, round(ch2 * s))), Image.LANCZOS)) for k in range(4)])
    small[..., :3] /= np.maximum(small[..., 3:] / 255, .02)
    art = Image.fromarray(np.clip(small, 0, 255).astype(np.uint8), 'RGBA')
    sheet.paste(art, (CELL * i + (4 if i < 4 else (CELL - art.width) // 2), CELL - art.height - 3 if i < 4 else (CELL - art.height) // 2))
sheet.save('public/mansion/critters.png')
