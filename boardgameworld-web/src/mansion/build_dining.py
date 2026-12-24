"""수상한 저택 · 식당 그림 준비. boardgameworld-web에서: python3 src/mansion/build_dining.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 '그 부분만 고쳐 그리기'로 받아 한 점도 어긋나지 않는다.
room0 평소 / base +고양이·커튼 / altA 초상화·거울·문·여인·오른쪽 잔 / altB 시계·추·투구·촛불·의자·왼쪽 잔
altC 깬 고양이·커튼 뒤 발·고개 돌린 신사 / flash 번개 친 순간 / dark 깊은 밤
ajar 맨 앞 창 한 짝이 살짝 열린 모습 / turn1·turn2 신사·고양이·커튼 손님의 중간 모습(turn2에 창틈의 얼굴도)
"""
import cv2, numpy as np
from PIL import Image
from art_kit import *
S, O = 'art-src/mansion/dining/', 'public/mansion/dining/'
room0, base, A, B, C, ajar, flash, dark, T1, T2 = [load(S + n + '.webp') for n in ['room0', 'base', 'altA', 'altB', 'altC', 'ajar', 'flash', 'dark', 'turn1', 'turn2']]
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
clock = box(92, 384, 124, 552); room[clock] = B[clock]
save(room, O + 'room.webp', 90)
save(collect([(A, (196, 135, 276, 350)), (A, (408, 258, 511, 402)), (A, (598, 246, 682, 374)), (A, (764, 262, 874, 520)), (A, (660, 556, 716, 646)),
              (dial, (84, 284, 134, 360)), (B, (1050, 284, 1116, 352)), (B, (700, 84, 748, 142)), (B, (780, 500, 1010, 720)), (B, (506, 556, 606, 664)),
              (room0, (92, 384, 124, 552)), (base, (116, 594, 298, 708)), (base, (1106, 0, 1236, 672))]), O + 'alt.webp')
alt2 = collect([(C, (408, 258, 511, 402)), (C, (116, 594, 298, 708)), (C, (1100, 340, 1240, 700)), (T2, (1206, 284, 1280, 500))])
for T, man, cat_, cloth in [(T1, 130, 200, -150), (T2, 260, 400, -300)]:   # 돌아보는 중간 모습은 빈자리에
    move(alt2, T, (408, 258, 511, 402), man, 0); move(alt2, T, (116, 594, 298, 708), cat_, 0); move(alt2, T, (1100, 340, 1240, 700), cloth, 0)
save(alt2, O + 'alt2.webp')
save(np.dstack([to8(R), to8(G), cv2.GaussianBlur(glass, (3, 3), 0)]), O + 'mask.png')
cut = np.dstack([to8(np.maximum(np.maximum(cup, cat), curtain)), to8(bob), to8(np.maximum(near, chair))])
# --- 고개를 돌리는 길: 투구와 여인의 얼굴
helmet, lady = (1050, 284, 1116, 352), (196, 135, 276, 350)
cut[box(*helmet)][..., 1:] = drift([
    (1069, 318, 1079, 318), (1073, 305, 1079.5, 305), (1078, 297.5, 1081.5, 299), (1088, 292, 1086, 292.5), (1063, 323.5, 1077.5, 323), (1068.6, 333, 1079.4, 333), (1074, 342.5, 1081, 343.5),
    (1060, 322, 1064.6, 321.5), (1064, 333, 1068.6, 333), (1069, 341, 1073, 341), (1071, 326, 1082.5, 326), (1076, 338, 1084, 338), (1075, 325, 1086, 325.5), (1079, 336, 1087.5, 336.5), (1079, 325, 1089.5, 325),
    (1082, 334, 1090.5, 335), (1083, 324, 1092, 324), (1085.5, 332.5, 1092.5, 332), (1086, 320, 1095, 320), (1099, 314, 1104, 316), (1091, 333, 1096, 333), (1076, 304, 1083, 304.5), (1095, 312, 1103, 312.5),
    (1105.8, 316, 1105, 316), (1103, 336.5, 1103, 337), (1078, 346, 1081, 347.5), (1069.5, 306, 1067.5, 310)], helmet, [(1062, 349), (1075, 350.5), (1100, 350), (1112, 344), (1108, 330), (1097, 293), (1070, 292), (1056, 300)])
cut[box(*lady)][..., 1:] = drift([
    (232.8, 203.3, 234.7, 203.5), (240, 205, 241.3, 205.8), (235.7, 212, 237.8, 212.5), (235.3, 216, 237.5, 217.2), (233.4, 215.6, 234.6, 215), (238, 216.2, 241.2, 215.4), (236.5, 186.5, 238.7, 188),
    (229, 196, 227, 198), (249, 203, 249.5, 203), (236, 222, 238, 223), (237, 181, 237, 180), (231.3, 208, 231.3, 208), (244, 211, 244.6, 212)], lady, [(225, 234), (238, 236), (252, 234), (222, 180), (256, 185), (236, 290), (215, 250), (260, 260)])
save(cut, O + 'cut.png')
def shutter(ratio):                                                            # 조명 그림은 창이 닫혀 있을 때 것이라, 열린 한 짝은 유리와 창틀의 밝기를 따로 넣는다
    a = (1196, 300, 1238, 500); q = (slice(a[1], a[3]), slice(a[0], a[2])); small = cv2.resize(glass, (1280, 720), interpolation=cv2.INTER_AREA)[q][..., None] / 255.
    pane, frame = ratio[340:480, 1246:1276], ratio[320:490, 1239:1243]
    m = cv2.GaussianBlur(np.pad(np.ones((a[3] - a[1] - 8, a[2] - a[0] - 8), np.float32), 4), (0, 0), 1.5)[..., None]
    new = frame.mean((0, 1)) * (1 - small) + np.percentile(pane, 70, axis=(0, 1)) * small
    ratio[q] = ratio[q] * (1 - m) + new * m; return ratio
light(flash, lit, O + 'flash.webp', fix=shutter); light(dark, lit, O + 'dark.webp', fix=shutter)
