"""수상한 그림 찾기 · 욕실. boardgameworld-web에서: python3 src/mansion/build_bathroom.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다.
base 평소 / plate 움직일 물건을 모두 치운 방
e1 물속의 여인·거울 속 아이·변기의 촉수·바구니 속 눈·뼈만 남은 금붕어·이 난 오리·붉은 물·앉은 고양이·휘장 뒤의 사람
e2 욕조를 잡은 손·거울장 속 해골·넘치는 변기·이 난 화분·상어·유령 수건·눈알 약병·등 세운 고양이·창밖의 여인·토끼
눈금판의 눈, 지느러미, 달의 눈, 물빛은 여기서 그린다.
"""
from dots import *
import wonders
A, P, E1, E2 = [unmark(load('art-src/mansion/bathroom/' + n + '.webp'), 34, 19) for n in ('base', 'plate', 'e1', 'e2')]; P = relight(A, P); N = A; one = lambda a, m=None, **k: lifted(A, P, a, only=m, **k); o_ = lambda *L: np.maximum.reduce([oval(*l, .06) for l in L]); flat = lambda v: v * np.ones_like(xx); paint = lambda c: np.zeros_like(N) + np.array(c, np.uint8)
# ---- 떼어 낸 물건
cat = furry(A, one((674, 606, 798, 676), trim=False), 84); duck = one((692, 438, 732, 476), np.maximum.reduce([oval(707.5, 451, 8.4, 8.4, .1), polygon([(694.5, 449), (704, 446), (706, 456), (697, 456)]), polygon([(699, 456), (712, 456), (720, 455), (725, 452.5), (729, 460), (727, 467), (720, 471), (706, 471.5), (698, 467), (697, 461)])]))
tub = polygon([(434, 445), (437, 431), (447, 426), (470, 426), (505, 431), (560, 440), (560, 580), (500, 566), (488, 548), (470, 505), (458, 478), (440, 462)]).astype(np.float32)
drape = tuck(polygon([(436, 113), (444, 106), (513, 96), (517, 104), (533, 134), (533, 150), (524, 210), (512, 262), (496, 308), (478, 342), (472, 352), (474, 366), (482, 400), (486, 426), (486, 560), (470, 542), (446, 538), (424, 538), (408, 530), (412, 480), (419, 420), (424, 372), (420, 345), (420, 334), (428, 330), (430, 270), (434, 200)]) * (1 - tub) * cv2.dilate((unlike(P, A) > .2).astype(np.uint8), np.ones((9, 9))))
picture_ = tuck(np.maximum(polygon([(1141, 171), (1249, 143), (1254, 281), (1145, 288)]), one((1140, 122, 1256, 180)))); jars = [one(a) for a in ((130, 298, 163.5, 358), (161, 312, 187, 356), (190, 334, 230, 353), (225, 292, 260, 352))]
pull = one((1094, 200, 1116, 322)); FLAMES = [(370.3, 205.5, 8.5), (416.5, 205.5, 8.5), (858.4, 205.5, 8.5), (904.8, 205.5, 8.5)]
place = Place('bathroom', N, more=[E1, E2, (P * .5).astype(np.uint8), dye(N, within((490, 455, 790, 480)), -.09, .07, 0, 1.5)]); place.empty = P

# ---- 늘 움직이는 것
candles(place, N, FLAMES); pool = swept(N, P, (686, 436, 738, 476), .2, 11)
place.move('duck', [lay(pool, spin(shift(N, flat(0), flat(-1.5 * np.sin(tau * i / 8))), 712, 466, .07 * np.cos(tau * i / 8)), spin(shift(duck, flat(0), flat(-1.5 * np.sin(tau * i / 8))), 712, 466, .07 * np.cos(tau * i / 8)) * (yy < 471)) for i in range(8)], (686, 434, 738, 476))
open_ = lay(N, P, tuck(cv2.dilate(drape, np.ones((13, 13))) * (1 - tub)))
def breeze(t):
    p = tau * t; w = np.where(yy < 350, np.sin(np.pi * np.clip((yy - 108) / 242, 0, 1)) ** 2, np.clip((yy - 352) / 150, 0, 1) * .7); dx = cell(w * (3.4 * np.sin(p - yy * .014) + 1.7 * np.sin(2 * p - yy * .03 + xx * .05))).astype(np.float32); return lay(open_, shift(N, dx, dx * 0), shift(drape, dx, dx * 0) * (1 - tub))
place.move('curtain', [breeze(i / 10) for i in range(10)], (400, 92, 540, 546)); free = lay(N, P, tuck(cv2.dilate(pull, np.ones((9, 9))) * (yy > 200)))
place.move('pull', [lay(free, shift(N, cell(np.clip((yy - 200) / 118, 0, 1.1) * v).astype(np.float32), xx * 0), shift(pull, cell(np.clip((yy - 200) / 118, 0, 1.1) * v).astype(np.float32), xx * 0)) for v in np.linspace(-5.4, 5.4, 9)], (1086, 198, 1124, 324))
mat = lay(N, P, cv2.GaussianBlur(cv2.dilate(cat, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))), (0, 0), 4)); chest = np.clip(1.35 - np.hypot((xx - 752) / 40, (yy - 642) / 27), 0, .5) * 2; place.move('breath', [carried(mat, shift(N, xx * 0, cell((672 - yy) * .06 * chest * k)), shift(cat, xx * 0, cell((672 - yy) * .06 * chest * k))) for k in (-.6, .8)], (674, 602, 798, 678))

# ---- 고친 그림에서 온 이상한 점
glare = lambda img, a, c=100: cv2.dilate(((img[..., 0].astype(int) - img[..., 2] > c) & (img[..., 0] > 165)).astype(np.float32), np.ones((3, 3))) * within(a)
place.strange('catSit', cut_in(mat, E1, (672, 546, 800, 684)), (670, 544, 802, 686), glow=glare(E1, (690, 566, 724, 586))); place.strange('catArch', cut_in(mat, E2, (672, 522, 800, 680)), (670, 520, 802, 682)); place.strange('basketEyes', cut_in(N, E1, (872, 408, 976, 452)), (872, 408, 976, 452), glow=glare(E1, (896, 430, 936, 446), 60))
for n, i, a in [('tubLady', E1, (488, 428, 642, 481)), ('mirrorBoy', E1, (158, 130, 232, 278)), ('toiletArm', E1, (914, 370, 1096, 542)), ('fishBone', E1, (1158, 184, 1232, 262)), ('duckTeeth', E1, (690, 436, 734, 477)), ('sinkRed', E1, (194, 384, 246, 436)), ('curtainMan', E1, (424, 186, 498, 536)),
                ('tubHands', E2, (540, 452, 698, 503)), ('cabinetSkull', E2, (140, 80, 246, 290)), ('toiletSlime', E2, (898, 468, 1052, 620)), ('fernTeeth', E2, (1076, 316, 1258, 482)), ('shark', E2, (1156, 182, 1234, 264)), ('towelGhost', E2, (28, 432, 118, 598)), ('bottleEye', E2, (134, 320, 166, 360)), ('windowLady', E2, (642, 242, 742, 384)), ('rabbit', E2, (354, 510, 462, 594))]: place.strange(n, cut_in(N, i, a) if n != 'toiletArm' else lay(cut_in(N, i, a), N, within((900, 366, 984, 470))), a)      # 함께 바뀐 빨래 바구니는 뺀다

# ---- 여기서 그린 이상한 점
dial = oval(1055.4, 630.5, 21.4, 9.8, .06); iris = oval(1055.4, 630.5, 9.4, 9.2, .1) * dial; eye = lay(N, paint((240, 230, 210)), dial); eye = lay(eye, paint((176, 58, 44)), np.maximum.reduce([ink([l], .8) for l in ([(1036, 630), (1040, 628), (1044, 629)], [(1038, 634), (1042, 633)], [(1075, 629), (1070, 631), (1067, 630)], [(1072, 634), (1068, 634)])]) * dial * .8)
eye = lay(eye, paint((206, 142, 34)), iris); eye = lay(eye, paint((120, 74, 18)), np.clip(iris - oval(1055.4, 630.5, 7.4, 7.2, .1), 0, 1)); eye = lay(eye, paint((12, 9, 10)), oval(1055.4, 630.5, 2.6, 8.4, .15) * dial); eye = lay(eye, paint((250, 246, 236)), oval(1051.6, 627.4, 1.7, 1.5, .2)); place.strange('scaleEye', eye, (1030, 616, 1082, 644))
bare_dial = fill(N, cv2.dilate((polygon([(1049, 628), (1067, 624), (1067, 628), (1056, 634), (1050, 634)]) > 0).astype(np.float32), np.ones((5, 5))), 4)
def needle(a): x, y = 1055.4 + 12 * np.cos(a), 630.8 - 6 * np.sin(a); return lay(lay(bare_dial, paint((40, 22, 18)), np.maximum(ink([[(1055.4, 630.8), (x, y)]], 3.2), oval(1055.4, 630.8, 3.6, 2.8, .1))), paint((84, 48, 36)), np.maximum(ink([[(1055.4, 630.8), (x, y)]], 1.5), oval(1055.4, 630.8, 2.6, 1.9, .1)))
place.strange('scaleSpin', [needle(.62 - 4.6 * k) for k in steps(16)], (1030, 616, 1082, 644))
def fin(k):
    d = 29 * (1 - k); q = lambda L: [(x, y + d) for x, y in L]; sea = (yy < 468 - (xx - 588) ** 2 * .004).astype(np.float32); body = polygon(q([(569, 470), (578, 455), (589, 445), (601, 440), (599, 452), (606, 470)])).astype(np.float32); out = lay(N, paint((20, 24, 30)), tuck(np.maximum(body, ink([q([(569, 470), (578, 455), (589, 445), (601, 440), (599, 452), (606, 470)])], 2.2)), .5) * sea)
    out = lay(out, paint((104, 116, 128)), tuck(cv2.erode(body, np.ones((5, 5))), .5) * sea); out = lay(out, paint((150, 162, 172)), tuck(polygon(q([(573, 468), (580, 457), (590, 448), (598, 443), (586, 456), (581, 468)])), .5) * sea * .8); return lay(out, paint((196, 210, 218)), np.maximum(ink([[(560, 469), (572, 466.5), (588, 468), (604, 466.5), (618, 469)]], 1.4), ink([[(553, 465), (560, 463.5)], [(616, 463.5), (624, 465)]], 1.1)) * edge(k, .1, .4) * .9)
place.strange('fin', [fin(k) for k in steps(10)], (550, 436, 628, 474))
bright = tuck(((A.max(-1) > 138) & (np.hypot(xx - 693.5, yy - 184) < 15)).astype(np.float32), .7); ball = np.clip(1 - np.hypot(xx - 693.5, yy - 184) / 16, 0, 1)[..., None]; amber = np.clip(np.array([226, 150, 34]) + ball * np.array([34, 84, 90]), 0, 255).astype(np.uint8); moon = lay(lay(N, amber, bright), paint((12, 9, 10)), np.minimum(bright, oval(693.5, 184, 2.8, 12, .2))); place.strange('moonEye', moon, (674, 166, 712, 204), glow=bright)
water = tuck(polygon([(497, 461), (540, 458.5), (640, 458), (760, 459), (786, 461), (768, 468), (700, 475), (640, 477), (575, 474), (512, 467)]) * (A.max(-1) < 178)) * (1 - tuck(cv2.dilate(duck, np.ones((5, 5))))); slime = dye(N, (water > 0).astype(np.float32), -.09, .07, 0, 1.5); place.strange('waterGreen', lay(N, slime, water), (492, 454, 792, 480))

# ---- 떼고, 옮기고, 물들인 이상한 점
cat_acts(place, N, mat, cat, (736, 672), (670, 600, 802, 680)); place.strange('catToilet', paste((N * (1 - .4 * oval(981, 494, 44, 7, .8))[..., None]).astype(np.uint8), N, cat, (736, 672), (981, 496), .8), (926, 436, 1040, 506))
for n, a in [('stoolGone', (342, 530, 474, 706)), ('basketGone', (866, 410, 984, 560)), ('towelGone', (32, 362, 114, 580)), ('duckGone', (686, 434, 738, 477)), ('soapGone', (187, 332, 231, 354)), ('brushGone', (225, 290, 262, 353))]: place.strange(n, swept(N, P, a, .22, 15), (a[0] - 2, a[1] - 2, a[2] + 2, a[3] + 2))
keep = np.maximum(within((960, 600, 1107, 712)), within((1060, 300, 1142, 330))); place.strange('fernGone', lay(N, P, tuck(cv2.dilate((unlike(P, N) > .16).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))) * within((1070, 306, 1280, 716)) * (1 - keep), 1.6)), (1068, 304, 1280, 718)); place.strange('chainGone', lay(N, P, tuck(cv2.dilate(np.maximum(pull, within((1099, 74, 1109.5, 206))), np.ones((9, 9))))), (1086, 70, 1122, 324)); place.strange('curtainGone', lay(N, P, tuck(cv2.dilate((unlike(P, N) > .16).astype(np.uint8), np.ones((19, 19))) * within((398, 70, 548, 548)) * (1 - within((398, 190, 422, 300))), 1.6)), (396, 68, 550, 550))
clear = swept(N, P, (118, 288, 262, 358), .2, 13); place.strange('bottlesFloat', [(lambda o: [o := carried(o, N, m, dx * k, -dy * k) for m, dx, dy in zip(jars, (-6, 2, 4, 10), (34, 20, 27, 40))][-1])(clear) for k in steps(12)], (112, 244, 278, 360))
wall = swept(N, P, (1134, 118, 1262, 294), .2, 21); place.strange('tilt', [lay(wall, spin(N, 1194, 128, -.14 * k), spin(picture_, 1194, 128, -.14 * k)) for k in steps(12)], (1112, 112, 1278, 306))
prints = [(812, 606, 1.4, 2.55), (846, 602, 1.4, 2.55), (846, 636, 1.5, 2.55), (884, 632, 1.5, 2.55), (882, 670, 1.6, 2.55), (924, 666, 1.6, 2.55)]; place.strange('soles', [wet_steps(N, prints, k) for k in steps(12)], (784, 580, 960, 700))
place.strange('wallWord', [written(N, '들어와', 366, 128, 32, k, .03) for k in steps(8)], (314, 98, 420, 158)); place.strange('crack', [carve(N, grown(crack(966, 74, 2.35, 130, 6, .42, .3) + crack(966, 74, 1.2, 60, 4, .4, .2), k), 1.6, .72, within((826, 60, 974, 186))) for k in steps(10)], (826, 60, 974, 188))
# ---- 창과 빛
f = A.astype(np.float32); blue = (f[..., 2] > f[..., 0] * 1.1) & (f[..., 2] > 46); glass = tuck(cv2.morphologyEx((polygon([(536, 392), (534, 210), (546, 170), (570, 134), (604, 106), (640, 94), (676, 106), (712, 134), (738, 172), (750, 212), (750, 392)]) * blue).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3))), .8) * (1 - drape)
palm = hand(609, 322, .86, -.1) * tuck(within((592, 280, 640, 372))); place.strange('palm', lay(N, np.clip(N * 1.7 + 46, 0, 255).astype(np.uint8), palm * np.maximum(glass, .3) * .85), (588, 292, 632, 350))
wonders.add(place, N, P); place.finish(glass=glass, flames=[[round(q * .75, 1) for q in p] for p in FLAMES])
nightfall(N, [(393, 215, 250), (881, 215, 250)], place.out + '/dark.webp', [(640, 540, 260), (680, 220, 190)]); bolt(glass, (642, 250), place.out + '/flash.webp')
