"""수상한 그림 찾기 · 식당. boardgameworld-web에서: python3 src/mansion/build_dining.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 '그 부분만 고쳐 그리기'로 받아 한 점도 어긋나지 않는다.
room0 평소 / base +고양이·커튼 / altA 초상화·거울·문·여인·오른쪽 잔 / altB 시계·추·투구·촛불·의자·왼쪽 잔
altC 깬 고양이·커튼 뒤 발·고개 돌린 신사 / flash 번개 친 순간 / dark 깊은 밤
ajar 맨 앞 창 한 짝이 살짝 열린 모습 / turn1·turn2 신사·고양이·커튼 손님의 중간 모습(turn2에 창틈의 얼굴도)
"""
import cv2, numpy as np
from PIL import Image
from dots import *
A_ = 'art-src/mansion/dining/'
room0, base, A, B, C, ajar, flash, dark, T1, T2 = [load(A_ + n + '.webp') for n in ['room0', 'base', 'altA', 'altB', 'altC', 'ajar', 'flash', 'dark', 'turn1', 'turn2']]
room = unmark(room0, -30, -13)
spot = cv2.GaussianBlur((np.hypot(xx - 1222, yy - 663) < 21).astype(np.float32), (0, 0), 3)[..., None]
patch = lambda i: (i * (1 - spot) + room * spot).astype(np.uint8)              # 표시가 있던 자리는 빈 방의 바닥으로
lit, flash, dark = [unmark(i, -30, -13) for i in (base, flash, dark)]; base, C, T1, T2 = [patch(i) for i in (base, C, T1, T2)]

curtain = matte(room0, base, (1112, 0, 1230, 668), 11, 25)

# --- 맨 앞 창: 커튼 옆 한 짝이 살짝 열려 바람이 든다
w = matte(base, ajar, (1240, 284, 1280, 514), 9, 9, 500)
for y in range(int(286 * K), int(514 * K)):                                   # 커튼에 가려 안 보이던 창틀은 커튼 뒤로 조금 이어 준다
    x = int(1130 * K) + np.where(curtain[y, int(1130 * K):] > .02)[0].max() + 4
    ajar[y, x - 28:x] = ajar[y, x]; w[y, x - 28:int(1242 * K)] = 1
fade = np.clip((yy - 286) / 3, 0, 1) * np.clip((513 - yy) / 3, 0, 1)
w = (cv2.GaussianBlur(w, (0, 0), .8) * fade)[..., None]
room = (room * (1 - w) + ajar * w).astype(np.uint8)
g = matte(room0, C, (1100, 330, 1213, 512), 11, 15)[..., None]; q = box(1160, 338, 1240, 506)        # 커튼 뒤 손님 옆으로 보이는 창도 열린 창으로
C[q] = (room[q] * (1 - g[q]) + C[q] * g[q]).astype(np.uint8)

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
bob = matte(room0, B, (93, 392, 122, 548), 12, 5, 150)
shape = np.zeros((H, W), np.float32); shape[box(97.6, 392, 108.4, 502)] = 1; shape[box(101.5, 500, 106, 541)] = 1
bob *= np.maximum(shape, (np.hypot(xx - 102.8, yy - 510.6) < 10.2).astype(np.float32))
gold = B.astype(int); near = np.zeros((H, W), np.float32); q = box(94, 392, 118, 460); near[q] = ((gold[q][..., 0] - gold[q][..., 2]) > 34)
near = cv2.GaussianBlur(cv2.morphologyEx(near, cv2.MORPH_CLOSE, np.ones((7, 7))), (0, 0), .8)      # 시계추 앞을 가리는 무게추

chair = matte(room0, B, (784, 500, 1006, 720), 12, 15, 900)                  # 생쥐를 가리는 맨 앞 오른쪽 의자
chair[box(780, 500, 850, 720)] = 0
dial = np.maximum(room, B)                                                     # 바늘이 다른 두 시계에서 밝은 쪽만 남기면 바늘 없는 문자판
soft = cv2.medianBlur(dial, 21); inner = np.hypot((xx - 109) / .62, yy - 324) < 17.5                          # 바늘 가장자리의 흰 실선 지우기
bright = cv2.dilate(((dial.astype(int) - soft).max(-1) > 7).astype(np.uint8), np.ones((3, 3))) > 0
dial[inner & bright & (np.hypot((xx - 109) / .62, yy - 324) > 4)] = soft[inner & bright & (np.hypot((xx - 109) / .62, yy - 324) > 4)]
# --- 고개를 돌리는 길: 투구와 여인의 얼굴
helmet, lady = (1050, 284, 1116, 352), (196, 135, 276, 350)
turn_helmet = drift([
    (1069, 318, 1079, 318), (1073, 305, 1079.5, 305), (1078, 297.5, 1081.5, 299), (1088, 292, 1086, 292.5), (1063, 323.5, 1077.5, 323), (1068.6, 333, 1079.4, 333), (1074, 342.5, 1081, 343.5),
    (1060, 322, 1064.6, 321.5), (1064, 333, 1068.6, 333), (1069, 341, 1073, 341), (1071, 326, 1082.5, 326), (1076, 338, 1084, 338), (1075, 325, 1086, 325.5), (1079, 336, 1087.5, 336.5), (1079, 325, 1089.5, 325),
    (1082, 334, 1090.5, 335), (1083, 324, 1092, 324), (1085.5, 332.5, 1092.5, 332), (1086, 320, 1095, 320), (1099, 314, 1104, 316), (1091, 333, 1096, 333), (1076, 304, 1083, 304.5), (1095, 312, 1103, 312.5),
    (1105.8, 316, 1105, 316), (1103, 336.5, 1103, 337), (1078, 346, 1081, 347.5), (1069.5, 306, 1067.5, 310)], helmet, [(1062, 349), (1075, 350.5), (1100, 350), (1112, 344), (1108, 330), (1097, 293), (1070, 292), (1056, 300)])
turn_lady = drift([
    (232.8, 203.3, 234.7, 203.5), (240, 205, 241.3, 205.8), (235.7, 212, 237.8, 212.5), (235.3, 216, 237.5, 217.2), (233.4, 215.6, 234.6, 215), (238, 216.2, 241.2, 215.4), (236.5, 186.5, 238.7, 188),
    (229, 196, 227, 198), (249, 203, 249.5, 203), (236, 222, 238, 223), (237, 181, 237, 180), (231.3, 208, 231.3, 208), (244, 211, 244.6, 212)], lady, [(225, 234), (238, 236), (252, 234), (222, 180), (256, 185), (236, 290), (215, 250), (260, 260)])

# ---- 평소 모습
empty = room.copy(); clock = box(92, 384, 124, 552); empty[clock] = B[clock]                       # 고양이·커튼·시계추가 없는 방
drape = curtain * ((xx > 1103) & (xx < 1241) & (yy < 675))
def swing(v): return lay(empty, spin(room0, 102.7, 386, .034 + .034 * v), spin(bob.astype(np.float32), 102.7, 386, .034 + .034 * v) * (1 - near))
N = lay(lay(swing(0), lit, cat), lit, drape)
glass = cv2.GaussianBlur(glass, (3, 3), 0) / 255.
place = Place('dining', N, more=[A, C, T2, (flash * .9).astype(np.uint8), dark])
only = lambda img, a: (lambda o: (o.__setitem__(box(*a), img[box(*a)]), o)[1])(N.copy())             # 그 네모만 다른 그림으로

# ---- 늘 움직이는 것
FLAMES = [(555, 108, 9), (587, 90, 9), (640.5, 83, 9.5), (694, 91, 9), (725.5, 108, 9), (569.5, 127, 8), (712, 127.5, 8), (601.5, 134, 7), (680, 133, 7),
          (553, 333.5, 4.5), (565, 326, 4.5), (576.5, 333, 4.5), (704, 333.5, 4.5), (716, 326, 4.5), (727.5, 333, 4.5), (640, 451, 10), (612.5, 465, 9), (668, 465, 9)]
tip = np.zeros((H, W), np.float32)
for x, y, h in FLAMES: tip = np.maximum(tip, np.clip(1.6 - np.hypot((xx - x) / (h * .42), (yy - (y - h * .1)) / (h * 1.15)), 0, 1))
wax = cv2.dilate(hot, np.ones((5, 5))) * (tip > .2); bare = fill(N, cv2.dilate(wax, np.ones((5, 5))), 4); wax = cv2.GaussianBlur(wax, (0, 0), 1.2)
def lean(s): dx, dy = R * -6.5 * s, R * 1.6 * abs(s); return lay(bare, shift(N, dx, dy), shift(wax, dx, dy))
blown = [lean(s) for s in np.linspace(-1, 1, 7)]
for i, (x, y, h) in enumerate(FLAMES): place.move(f'flame{i}', blown + [bare], (x - h * 1.5, y - h * 2.2, x + h * 1.5, y + h * 1.3), glow=[shift(wax, R * -6.5 * s, R * 1.6 * abs(s)) for s in np.linspace(-1, 1, 7)] + [wax * 0])
logs = hot * sel; logs = cv2.GaussianBlur(cv2.morphologyEx(logs, cv2.MORPH_CLOSE, np.ones((7, 7))), (0, 0), 1.4); brick = fill(N, cv2.dilate(logs, np.ones((9, 9))) * (yy < 545), 6)
def burn(t):
    f = tau * t; dx = G * (np.sin(yy * .17 + f) * 2.1 + np.sin(yy * .33 + 2 * f) * 1.2); dy = G * (np.sin(xx * .22 + yy * .12 + f) * 4.6 + np.sin(xx * .42 + 2 * f) * 2.2); a = shift(logs, dx, dy); return lay(brick, shift(N, dx, dy), a), a
burning = [burn(i / 12) for i in range(12)]; place.move('fire', [f for f, _ in burning], (196, 440, 262, 572), glow=[g for _, g in burning])
place.move('pendulum', [lay(lay(swing(v), lit, cat), lit, drape) for v in np.linspace(-1, 1, 9)], (84, 384, 126, 556))
soft = lambda c, r: np.clip((1.35 - np.hypot((xx - c[0]) / r[0], (yy - c[1]) / r[1])) / .5, 0, 1)
def pet(dx=0, dy=0): dx, dy = cell(dx) * np.ones((H, W), np.float32), cell(dy) * np.ones((H, W), np.float32); return lay(lay(swing(0), shift(lit, dx, dy), shift(cat, dx, dy)), lit, drape)
chest = soft((186, 655), (48, 36)); place.move('breath', [pet(dy=(690 - yy) * .045 * chest * v) for v in (-.6, 0, .75)], (110, 590, 262, 676))
place.move('tail', [pet(dy=soft((214, 682), (17, 11)) * v) for v in (1.4, 2.7)], (188, 664, 246, 708)); ear = soft((268, 632), (9, 9)); place.move('ear', [pet(dx=ear * 1.5, dy=ear * -1.5)], (252, 616, 286, 650))
def breeze(t):
    f = tau * t; w = np.clip((np.abs(yy - 450) - 4) / 126, 0, 1); w = w * w * (3 - 2 * w) * np.clip((yy - 30) / 170, 0, 1) * np.where(yy > 450, .7, 1); dx = cell(w * 4 * (np.sin(f - yy * .013) + .45 * np.sin(2 * f - yy * .03 + xx * .05))).astype(np.float32)
    return lay(lay(swing(0), lit, cat), shift(lit, dx, dx * 0), shift(drape, dx, dx * 0))
place.move('curtain', [breeze(i / 10) for i in range(10)], (1096, 0, 1248, 684))
cloth = (xx < 884 + 21 * np.clip((yy - 657) / 63, 0, 1)).astype(np.float32)
place.cover('chair', np.maximum(chair, cloth * (xx > 820)), (820, 640, 1010, 720))                    # 생쥐 앞을 가리는 의자와 식탁보

# ---- 이상한 점
def near_by(src, foot, size, k, drop=0): return shift(src, (foot[0] + (xx - foot[0]) / size) - xx, (foot[1] + (yy - foot[1] - drop) / size) - yy)
unlike = lambda a, b: np.clip((np.abs(a.astype(np.float32) - b).max(-1) / 255 - .02) / .07, 0, 1)
def visitor(k):
    size = .78 + .24 * k; g = near_by(A, (818, 510), size, k, -4); r = near_by(N, (818, 510), size, k, -4); a = k * unlike(g, r) * ((xx > 768) & (xx < 870) & (yy > 266) & (yy < 516)) * .95; return lay(N, g, a.astype(np.float32)), a
walk = [visitor(k) for k in np.linspace(0, 1, 9)[1:]]; place.strange('arch', [f for f, _ in walk], (764, 262, 876, 520), glow=[a for _, a in walk])
def reflect(k):
    g = near_by(A, (640, 372), 1 + .22 * k, k); f = N.astype(np.float32) / 255; a = k * ((xx > 602) & (xx < 678) & (yy > 250) & (yy < 370)) * np.clip((.17 - (f[..., 0] - f[..., 2])) / .11, 0, 1); return lay(N, g, a.astype(np.float32))
place.strange('mirror', [reflect(k) for k in np.linspace(0, 1, 8)[1:]], (598, 246, 682, 374))
hang = soft((640, 120), (112, 100)) * (yy < 262); place.strange('chandelier', [shift(N, *(lambda a: (((xx - 640) * np.cos(a) - (yy + 60) * np.sin(a) + 640 - xx), ((xx - 640) * np.sin(a) + (yy + 60) * np.cos(a) - 60 - yy)))(hang * .055 * v)) for v in np.linspace(-1, 1, 11)], (484, 0, 796, 262))
place.strange('chair', only(B, (784, 503, 1006, 720)), (780, 500, 1010, 720)); place.strange('portrait', only(A, (411, 261, 508, 398)), (408, 258, 511, 402)); place.strange('cup', only(B, (514, 568, 573, 658)), (506, 556, 606, 664))
place.strange('candle', only(B, (705, 90, 742, 137)), (700, 84, 748, 142)); place.strange('face', only(T2, (1206, 314, 1240, 486)), (1200, 300, 1250, 500), glow=((yy < 440) & (T2[..., 0] > 120)).astype(np.float32))
place.strange('feet', [only(T, (1103, 340, 1240, 698)) for T in (T1, T2, C)], (1100, 340, 1244, 700)); place.strange('gaze', [only(T, (411, 261, 508, 399)) for T in (T1, T2, C)], (408, 258, 511, 402))
eyes = np.clip((C[..., 1].astype(np.float32) - C[..., 2] - 40) / 30, 0, 1) * (C[..., 1] > 90) * soft((252, 652), (24, 16)); place.strange('cat', [only(T, (118, 596, 296, 706)) for T in (T1, T2, C)], (112, 590, 300, 710), glow=[eyes * 0, eyes * 0, eyes])
clear = lay(N, A, ((xx > 664) & (xx < 713) & (yy > 560) & (yy < 642)).astype(np.float32))
place.strange('glass', [lay(clear, shift(N, 34 * k * np.ones_like(xx), 9 * k * np.ones_like(xx)), shift(cup, 34 * k * np.ones_like(xx), 9 * k * np.ones_like(xx))) for k in np.linspace(0, 1, 13)[1:]], (626, 545, 720, 650))
def morph(way, a, to, k, fade):
    d = np.zeros((H, W, 2), np.float32); d[box(*a)] = (way.astype(np.float32) - 128) / 3; one, two = shift(N, *(-d * k).transpose(2, 0, 1)), shift(to, *(d * (1 - k)).transpose(2, 0, 1)); return lay(N, lay(one, two, np.full((H, W), fade, np.float32)), ((xx > a[0] + 3) & (xx < a[2] - 3) & (yy > a[1] + 3) & (yy < a[3] - 3)).astype(np.float32))
even = lambda k: float(np.clip((k - .08) / .84, 0, 1)); red = np.clip((B[..., 0].astype(np.float32) - B[..., 1] - 46) / 50, 0, 1)
place.strange('helmet', [morph(turn_helmet, helmet, B, k, even(k)) for k in steps(10)], (1050, 284, 1116, 352), glow=[red * (k > .75) for k in steps(10)]); place.strange('lady', [morph(turn_lady, lady, A, k, k) for k in steps(10)], (196, 135, 276, 350))
def back(k):                                                                   # 긴 바늘만 떼어 거꾸로 돌린다
    ux, uy = (xx - 109) / .62, yy - 324; w = 5.1 * k; gx, gy = ux * np.cos(w) - uy * np.sin(w), ux * np.sin(w) + uy * np.cos(w); r = np.hypot(gx, gy); hand = np.clip(((gx * .82 - gy * .57) / np.maximum(r, .1) - .8) / .1, 0, 1) * (r > 2.5) * (r < 26)
    at = lambda i: shift(i, 109 + gx * .62 - xx, 324 + gy - yy).astype(np.float32); shade = np.minimum(1, at(N) / np.maximum(at(dial), 12)); still = np.maximum((ux <= 0) * (np.hypot(ux, uy) < 20), np.hypot(ux, uy) < 3.5)[..., None]
    out = (dial * (1 - still) + N * still) * (1 - hand[..., None] * (1 - shade)); q = ((xx > 90) & (xx < 129) & (yy > 292) & (yy < 356)).astype(np.float32); return lay(N, out, q)
place.strange('clock', [back(k) for k in np.linspace(0, 1, 17)[1:]], (84, 284, 134, 360))

# ---- 있는 그림을 떼고, 옮기고, 물들여 만든 이상한 점
hall, hallA, hallB = [load('art-src/mansion/hall/' + n + '.webp') for n in ('room0', 'altA', 'altB')]
bare_floor = lay(swing(0), lit, drape); cat = pet_shape(room0, base); pet_box = (112, 560, 330, 720)                                                 # 고양이가 없는 바닥
shade = lambda img, x, y, rx, ry, v=.45: (img * (1 - v * oval(x, y, rx, ry, .7))[..., None]).astype(np.uint8)
place.strange('catGone', bare_floor, pet_box)
def float_(k): u = -52 * k * np.ones_like(xx); return lay(shade(bare_floor, 204, 690, 78, 13, .5), shift(lit, xx * 0, -u), shift(cat, xx * 0, -u))
place.strange('catFloat', [float_(k) for k in steps(12)], (112, 520, 330, 720))
snow = dye(lay(bare_floor, lit, cat), cat, .004, .012, 0, 1.0, 0); f = snow.astype(np.float32); f = np.where(f.mean(-1, keepdims=True) < 22, f + 40, 118 + f * 1.5); place.strange('catWhite', lay(bare_floor, np.clip(f * np.array([1, .97, .93]), 0, 255).astype(np.uint8), cat), pet_box)
place.strange('catBig', [lay(bare_floor, grow(lit, (290, 708), 1 + .55 * k), grow(cat, (290, 708), 1 + .55 * k)) for k in steps(12)], (0, 500, 330, 720))
place.strange('catFlip', lay(bare_floor, flip(lit, 206), flip(cat, 206)), pet_box)
# 꺼진 벽난로에 켜지는 불: 어두운 안쪽에만 비친다
f = N.astype(np.float32); inner = within((592, 430, 690, 500)) * np.clip((62 - f.max(-1)) / 16, 0, 1); inner = cv2.GaussianBlur(inner, (0, 0), 1); rise = []
def second(t):
    f, a = burning[int(t * 12) % 12]; g = lambda i: shift(i, 229 + (xx - 640) / 1.35 - xx, 566 + (yy - 508) / 1.05 - yy); a2 = g(a) * inner; warm = np.clip(N * np.array([3.2, 2.1, 1.5]) + np.array([72, 26, 6]), 0, 255).astype(np.uint8); return lay(lay(N, warm, inner * .8), g(f), a2), a2
pair = [second(i / 12) for i in range(12)]; place.move('hearth', [f for f, _ in pair], (584, 426, 698, 502), glow=[a for _, a in pair]); place.strange('hearthLit', pair[0][0], (584, 426, 698, 502))
snuffed = [np.isin(np.arange(18), order).nonzero()[0] for order in [[0, 4, 6, 1, 8, 3, 5, 7, 2][:n + 1] for n in range(9)]]
around_ = lambda i, v=3.4: oval(FLAMES[i][0], FLAMES[i][1], FLAMES[i][2] * v, FLAMES[i][2] * v, .9)
dim = lambda S: np.clip(1 - .3 * sum(around_(i, 4.6) for i in S), .45, 1)[..., None]
place.strange('darkRing', [lay(N, (bare * dim(S)).astype(np.uint8), np.clip(sum(around_(i, 4.6) for i in S), 0, 1).astype(np.float32)) for S in snuffed], (500, 40, 790, 170))
way = polygon([(768, 520), (768, 372), (772, 330), (786, 298), (804, 276), (818, 268), (834, 278), (852, 300), (864, 330), (868, 372), (868, 500), (800, 520)]); f = N.astype(np.float32); deep = cv2.GaussianBlur(way * np.clip((74 - f.max(-1)) / 20, 0, 1), (0, 0), 1.2)
place.strange('corridor', [lay(N, np.clip(f * (1 + np.array([3.6, 2.5, 1.2]) * k) + np.array([64, 34, 8]) * k * (1.1 - np.hypot((xx - 822) / 90, (yy - 420) / 170))[..., None].clip(0, 1), 0, 255).astype(np.uint8), deep) for k in steps(6)], (762, 262, 876, 524))
# 기울어지는 액자: 벽은 둘레 돌을 옮겨 메운다
hang_ = polygon([(395, 243), (523, 243), (523, 414), (395, 414)]).astype(np.float32); behind = fill(N, cv2.dilate(hang_, np.ones((9, 9))) - cv2.erode(hang_, np.ones((61, 61))), 7)
place.strange('tilt', [lay(behind, spin(N, 459, 250, -.13 * k), spin(hang_, 459, 250, -.13 * k)) for k in steps(12)], (368, 226, 556, 440))
bowl = polygon([(676, 569), (697.4, 569), (698.6, 577), (699, 584), (698, 590), (695.4, 594.6), (691, 598), (683, 598), (678.8, 595), (675.4, 589), (674.4, 582), (675, 575)]).astype(np.float32)
def pour(k): top = 598 - 24 * k; a = bowl * edge(yy, top - .5, top + .5); w = np.clip(N * np.array([.62, .13, .2]) + np.array([24, 0, 6]), 0, 255).astype(np.uint8); return lay(lay(N, w, a * .92), np.full_like(N, 1) * np.array([168, 40, 62], np.uint8), oval(686.8, top + .5, 11.4 * min(1, .55 + k * .6), 1.7, .3) * bowl * .9)
place.strange('wine', [pour(k) for k in steps(10)], (664, 556, 712, 636))
glint = np.random.default_rng(2); wall_lines = crack(566, 196, 2.3, 150, 21, .42, .3) + crack(566, 196, -.5, 70, 8, .5, .2)
stone_ = 1 - np.maximum(within((388, 236, 532, 424)), within((578, 214, 700, 392))); place.strange('crack', [carve(N, grown(wall_lines, k), 1.05, .6, stone_) for k in steps(10)], (440, 150, 640, 330))
mist = words('찾아 줘', 640, 318, 24, -.06); mist = np.maximum(mist, ink([[(622, 330), (621, 338 + 4)], [(646, 329), (646.5, 345)], [(660, 330), (660.4, 336)]], 1.2)); r = N.astype(np.float32); pane = within((603, 250, 677, 368))
place.strange('message', [lay(N, np.array([206, 218, 226], np.uint8) * np.ones_like(N), (mist * pane * edge(k * 1.25 - (xx - 603) / 74 * .5, 0, .25)).astype(np.float32) * .8) for k in steps(8)], (598, 246, 682, 374))
def paws(k):
    m = np.zeros((H, W), np.float32); path = [(566, 614), (583, 605), (577, 590), (595, 580), (589, 564), (607, 554), (602, 539)]
    for i, (x, y) in enumerate(path):
        if i / len(path) < k: s = 1.5 - .06 * i; m = np.maximum.reduce([m, oval(x, y, 5 * s, 3 * s, .3)] + [oval(x + dx * s, y - dy * s, 1.9 * s, 1.5 * s, .4) for dx, dy in ((-5.6, 3), (-2.2, 5.2), (2, 5.2), (5.4, 3))])
    return lay(N, (N * np.array([.34, .27, .22])).astype(np.uint8), m * .85 * np.clip((N.min(-1) - 120) / 30, 0, 1))
place.strange('paws', [paws(k) for k in steps(8)], (550, 510, 640, 630))
canvas_ = within((412.5, 262.5, 506.5, 396.5)); place.strange('near', [lay(N, grow(N, (458, 300), 1 + .75 * k), canvas_) for k in steps(12)], (408, 258, 511, 402))
hat = tuck(polygon(HAT)); place.strange('hat', [paste(N, hallA, hat, (84, 344), (459, 285.5 - 26 * (1 - k)), .52) if k > .15 else N for k in steps(8)][1:], (424, 240, 496, 300))
ball_ = matte(hall, hallB, (684, 466, 736, 520), 14, 9, 900); place.strange('ball', paste(shade(N, 1022, 664, 20, 5, .5), hallB, ball_ * within((684, 466, 736, 520)), (709, 516), (1022, 665), 1.0), (990, 600, 1056, 680))
left_cup = matte(room0, B, (522, 572, 562, 644), 9, 9, 500); no_cup = only(B, (514, 568, 573, 658)); place.strange('upside', lay(no_cup, spin(N, 548, 611, np.pi), spin(left_cup * within((522, 572, 562, 643)), 548, 611, np.pi)), (506, 556, 606, 664))
place.strange('twin', lay(N, shift(N, 78 * np.ones_like(xx), 14 * np.ones_like(xx)), shift(cup, 78 * np.ones_like(xx), 14 * np.ones_like(xx))), (580, 540, 640, 622))
crowd = [(800, 330, 3.2), (838, 352, 2.6), (812, 392, 2.4), (842, 418, 3), (796, 446, 2.6), (826, 470, 2.2)]
def lurk(k): v = [stare(N, [p for i, p in enumerate(crowd) if k > i * .13], min(1, k * 1.6), (255, 92, 44))]; return v[0]
seen_ = [lurk(k) for k in steps(8)]; place.strange('lurkers', [f for f, _ in seen_], (764, 300, 876, 500), glow=[a for _, a in seen_])
beam = [(312, 62, 3), (352, 88, 2.4)]; seen_ = [stare(N, beam, k, (240, 224, 90)) for k in steps(6)]; place.strange('beam', [f for f, _ in seen_], (290, 40, 380, 110), glow=[a for _, a in seen_])
place.strange('noHands', lay(N, dial, within((90, 292, 129, 356))), (84, 284, 134, 360)); spoon = within((708, 628, 742, 672)) * np.clip((222 - N.min(-1).astype(np.float32)) / 14, 0, 1); spoon = cv2.dilate(spoon, np.ones((9, 9))); place.strange('spoon', lay(N, shift(N, 46 * np.ones_like(xx), 654 + (yy - 628) * .3 - yy), tuck(spoon * (xx > 712 - (yy - 630) * .02), 1.5)), (704, 624, 746, 676))
f = N.astype(np.float32)
lady_box = within((200, 210, 272, 346)); gown = lady_box * np.clip((54 - f.max(-1)) / 14, 0, 1) * polygon([(224, 232), (250, 236), (258, 262), (262, 300), (268, 340), (204, 330), (212, 296), (216, 262)]); gown = cv2.GaussianBlur(cv2.morphologyEx(gown.astype(np.float32), cv2.MORPH_CLOSE, np.ones((5, 5))), (0, 0), 1.2); place.strange('dress', dye(N, gown, .13, .05, 0, 1.55, .05), (196, 205, 276, 350))
stain = np.clip(1.15 - np.hypot((xx - 700) / 46, (yy - 694) / 26) + .18 * np.sin(xx * .22 + 1) * np.sin(yy * .3 + xx * .1), 0, 1); place.strange('stain', [lay(N, (N * np.array([.5, .36, .24])).astype(np.uint8), (np.clip((stain - (1 - k)) / .08, 0, 1) * .85 * (.8 + .2 * np.clip((stain - (1 - k)) / .3, 0, 1)) * (yy > 676)).astype(np.float32)) for k in steps(9)], (640, 666, 760, 720))
velvet = within((912, 512, 988, 646)) * np.clip((f[..., 0] - f[..., 1] - 46) / 20, 0, 1) * (f[..., 1] < 80) * (yy < 632 + (xx - 912) * .25); velvet = cv2.GaussianBlur(cv2.morphologyEx(velvet.astype(np.float32), cv2.MORPH_CLOSE, np.ones((5, 5))), (0, 0), 1); place.strange('blueChair', dye(N, velvet, -.02, -.13, 0, 1.02), (905, 505, 992, 720))
blue = np.zeros((H, W), np.float32)
for i in (15, 16, 17): blue = np.maximum(blue, around_(i, 3.2))
blue = blue * np.clip((f[..., 0] - 96) / 60, 0, 1); place.strange('blueCandle', dye(N, blue.astype(np.float32), -.03, -.12, 0, 1.02), (590, 420, 692, 500), glow=(blue > .5).astype(np.float32))
place.finish(glass=glass * (1 - drape), flames=[[round(v * .75, 1) for v in f] for f in FLAMES])
def shutter(ratio):                                                            # 조명 그림은 창이 닫혀 있을 때 것이라, 열린 한 짝은 유리와 창틀의 밝기를 따로 넣는다
    a = (1196, 300, 1238, 500); q = (slice(a[1], a[3]), slice(a[0], a[2])); small = cv2.resize(glass, (1280, 720), interpolation=cv2.INTER_AREA)[q][..., None]
    pane, frame = ratio[340:480, 1246:1276], ratio[320:490, 1239:1243]
    m = cv2.GaussianBlur(np.pad(np.ones((a[3] - a[1] - 8, a[2] - a[0] - 8), np.float32), 4), (0, 0), 1.5)[..., None]
    new = frame.mean((0, 1)) * (1 - small) + np.percentile(pane, 70, axis=(0, 1)) * small
    ratio[q] = ratio[q] * (1 - m) + new * m; return ratio
light(flash, lit, place.out + '/flash.webp', fix=shutter); light(dark, lit, place.out + '/dark.webp', fix=shutter)
