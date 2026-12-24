"""수상한 저택 · 식당 그림 준비. boardgameworld-web에서: python3 src/mansion/build_dining.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 '그 부분만 고쳐 그리기'로 받아 한 점도 어긋나지 않는다.
room0 평소 / base +고양이·커튼 / altA 초상화·거울·문·여인·오른쪽 잔 / altB 시계·추·투구·촛불·의자·왼쪽 잔
altC 깬 고양이·커튼 뒤 발·고개 돌린 신사·창밖 얼굴 / flash 번개 친 순간 / dark 깊은 밤
"""
import cv2, numpy as np
from PIL import Image
from art_kit import *
S, O = 'art-src/mansion/dining/', 'public/mansion/dining/'
room0, base, A, B, C, flash, dark = [load(S + n + '.webp') for n in ['room0', 'base', 'altA', 'altB', 'altC', 'flash', 'dark']]
room = unmark(room0, -30, -13)
spot = cv2.GaussianBlur((np.hypot(xx - 1222, yy - 663) < 21).astype(np.float32), (0, 0), 3)[..., None]
patch = lambda i: (i * (1 - spot) + room * spot).astype(np.uint8)              # 표시가 있던 자리는 빈 방의 바닥으로
lit, flash, dark = [unmark(i, -30, -13) for i in (base, flash, dark)]; base, C = patch(base), patch(C)

f = room.astype(np.float32); glass = np.zeros((H, W), np.uint8)
blue = ((f[..., 2] > f[..., 0] * 1.22) & (f[..., 2] > 38)).astype(np.uint8) * 255
for a in [(945, 200, 981, 448), (1044, 140, 1099, 462), (1197, 40, 1280, 486)]: glass[box(*a)] = blue[box(*a)]
glass = cv2.morphologyEx(glass, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(glass)
for i in range(1, n):
    if st[i, 4] < 260: glass[lab == i] = 0

R = flames([(555, 108, 9), (587, 90, 9), (640.5, 83, 9.5), (694, 91, 9), (725.5, 108, 9), (569.5, 127, 8), (712, 127.5, 8), (601.5, 134, 7), (680, 133, 7),
            (553, 333.5, 4.5), (565, 326, 4.5), (576.5, 333, 4.5), (704, 333.5, 4.5), (716, 326, 4.5), (727.5, 333, 4.5), (640, 451, 10), (612.5, 465, 9), (668, 465, 9)])
hot = ((f[..., 0] > 205) & (f[..., 1] > 88) & (f[..., 2] < 190) & (f[..., 0] - f[..., 2] > 70)).astype(np.float32)
sel = np.zeros((H, W), np.float32); sel[box(207, 474, 251, 566)] = 1
G = cv2.GaussianBlur(cv2.dilate(hot * sel, np.ones((9, 9))), (0, 0), 4) * np.clip((xx - 207) / 4, 0, 1) * np.clip((568 - yy) / 26, 0, 1) * np.clip((254 - xx) / 5, 0, 1)

cup = polygon([(676, 568), (681, 566), (688, 565.6), (694, 566.4), (697.6, 568.2), (699, 577), (699.4, 584), (698.4, 590), (695.8, 595), (692, 598.4), (689.8, 601), (689, 607), (689.4, 616), (691, 620),
               (696, 621.4), (698.2, 624), (696, 626.8), (688, 628), (680, 627.4), (675.4, 625), (675, 622.6), (679, 620.8), (683.8, 620), (684.6, 616), (684.8, 607), (684, 600.4), (678.6, 595.6), (675, 589), (674, 582), (674.6, 574)])
cat = matte(room0, base, (122, 600, 292, 702), 7, 33)
curtain = matte(room0, base, (1112, 0, 1230, 668), 11, 25)
bob = matte(room0, B, (93, 392, 122, 548), 12, 5, 150)
shape = np.zeros((H, W), np.float32); shape[box(97.6, 392, 108.4, 502)] = 1; shape[box(101.5, 500, 106, 541)] = 1
bob *= np.maximum(shape, (np.hypot(xx - 102.8, yy - 510.6) < 10.2).astype(np.float32))
gold = B.astype(int); near = np.zeros((H, W), np.float32); q = box(94, 392, 118, 460); near[q] = ((gold[q][..., 0] - gold[q][..., 2]) > 34)
near = cv2.GaussianBlur(cv2.morphologyEx(near, cv2.MORPH_CLOSE, np.ones((7, 7))), (0, 0), .8)      # 시계추 앞을 가리는 무게추

clock = box(92, 384, 124, 552); room[clock] = B[clock]
save(room, O + 'room.webp', 90)
save(collect([(A, (196, 135, 276, 350)), (A, (408, 258, 511, 402)), (A, (598, 246, 682, 374)), (A, (764, 262, 874, 520)), (A, (660, 556, 716, 646)),
              (B, (84, 284, 134, 360)), (B, (1050, 284, 1116, 352)), (B, (700, 84, 748, 142)), (B, (780, 500, 1010, 720)), (B, (506, 556, 606, 664)),
              (room0, (92, 384, 124, 552)), (base, (116, 594, 298, 708)), (base, (1106, 0, 1236, 672))]), O + 'alt.webp')
save(collect([(C, (408, 258, 511, 402)), (C, (116, 594, 298, 708)), (C, (1100, 340, 1240, 700)), (C, (1190, 310, 1280, 490))]), O + 'alt2.webp')
save(np.dstack([to8(R), to8(G), cv2.GaussianBlur(glass, (3, 3), 0)]), O + 'mask.png')
save(np.dstack([to8(np.maximum(np.maximum(cup, cat), curtain)), to8(bob), to8(near)]), O + 'cut.png')
light(flash, lit, O + 'flash.webp'); light(dark, lit, O + 'dark.webp')
