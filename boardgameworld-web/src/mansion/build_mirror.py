"""수상한 그림 찾기 · 거울의 집. boardgameworld-web에서: python3 src/mansion/build_mirror.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다(art-src/park/mirror).
base 평소 / plate 움직일 물건을 모두 치운 방
e1 해골 마네킹·거울 속 여인·이 난 가면·붉은 눈 원숭이·앉은 고양이·입 벌린 인형·거울 속 노인·일어선 장갑·북 치는 손·화난 저울
e2 뒤돌아본 인형·거울 속 그림자·달 가면·등 세운 고양이·눈알이 된 거울 공·거울 속 해골·뼈만 남은 손·박쥐 우산·호박·거미
e3 거울에서 나온 팔·거울 속 아이·뿔 난 그림자·웃는 고양이 가면·웃는 파란 가면·손가락 초·이 난 의자·카드의 눈·등 속의 해골
"""
from dots import *
import wonders
A, P, E1, E2, E3 = [unstar(load('art-src/park/mirror/' + n + '.webp')) for n in ('base', 'plate', 'e1', 'e2', 'e3')]; P = relight(A, P); N = A
flat = lambda v: v * np.ones_like(xx); e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); diff = lambda a, b, t=26: (np.abs(a.astype(int) - b).max(-1) > t).astype(np.uint8); one = lambda a, m=None, **k: lifted(A, P, a, only=m, **k); trace = lambda pts: polygon([(x / 2, y / 2) for x, y in pts])
glare = lambda img, a, c=100: cv2.dilate(((img[..., 0].astype(int) - img[..., 2] > c) & (img[..., 0] > 165)).astype(np.float32), np.ones((3, 3))) * within(a)
place = Place('mirror', N, more=[E1, E2, E3, (P * .5).astype(np.uint8)]); place.empty = P

# ---- 떼어 낸 물건
cat = tuck(cv2.morphologyEx(diff(A, P, 30) * within((392, 478, 526, 548)).astype(np.uint8) * (A.min(-1) > 96).astype(np.uint8), cv2.MORPH_CLOSE, e(25)) * within((392, 478, 526, 548))); cat = tuck(cv2.dilate((cat > .5).astype(np.uint8), e(7)))
quilt = lay(N, P, cv2.GaussianBlur(cv2.dilate(cat, e(19)), (0, 0), 3)); mann = np.maximum(one((24, 238, 200, 668)), tuck(trace([(106, 930), (264, 930), (264, 985), (258, 1015), (243, 1055), (222, 1090), (200, 1118), (196, 1130), (169, 1134), (166, 1100), (163, 1050), (158, 1070), (150, 1110), (148, 1134), (125, 1124), (108, 1097), (99, 1070), (99, 1000)]), .6)); ball = tuck(oval(554.6, 588, 15, 15.4, .04)); chain = np.maximum(tuck(oval(640.5, 129, 52.4, 53, .02)), one((630, 0, 651, 82), trim=False))
hat = tuck(trace([(122, 512), (134, 504), (160, 493), (185, 487), (205, 488), (216, 494), (218, 520), (222, 556), (238, 554), (247, 558), (244, 571), (227, 585), (223, 577), (200, 575), (175, 577), (155, 582), (145, 592), (143, 605), (128, 604), (116, 595), (114, 583), (122, 571), (135, 562), (128, 535)]), .6)

# ---- 늘 움직이는 것
chest = np.clip(1.35 - np.hypot((xx - 430) / 36, (yy - 512) / 24), 0, .5) * 2; place.move('breath', [carried(quilt, shift(N, xx * 0, cell((542 - yy) * .07 * chest * k)), shift(cat, xx * 0, cell((542 - yy) * .07 * chest * k))) for k in (-.6, .8)], (390, 476, 526, 550))
candles(place, N, [(309, 418, 9)]); hung = swept(N, P, (556, 0, 726, 206), .1, 21)
place.move('swing', [lay(hung, spin(N, 640, -14, a), spin(chain, 640, -14, a)) for a in np.linspace(-.17, .17, 13)], (556, 0, 726, 206))
for side, c in (('L', (523, 384)), ('R', (757, 384))):      # 커튼을 묶은 술
    a = (510, 382, 540, 450) if side == 'L' else (742, 382, 772, 450); g = N.astype(int); m = tuck(cv2.morphologyEx(((g[..., 0] > 118) & (g[..., 0] - g[..., 2] > 44) & (g[..., 1] > 78)).astype(np.uint8), cv2.MORPH_CLOSE, e(5)) * within(a)); under = fill(N, cv2.dilate(m, e(7)), 5); place.move('tassel' + side, [lay(under, spin(N, *c, v), spin(m, *c, v)) for v in np.linspace(-.09, .09, 7)], (a[0] - 6, a[1] - 2, a[2] + 6, a[3] + 4))
far = tuck(polygon([(284, 442.5), (289, 442), (294, 447), (297.5, 448), (298.5, 456), (295, 460), (292, 466.5), (287.5, 468), (283.5, 465), (280.6, 456), (281, 447.5)]), .6)
still = lay(N, P, tuck(cv2.dilate(far, e(5)), .6) * (1 - tuck(polygon([(262, 436), (274, 436), (280.4, 450), (279, 464), (273, 471), (262, 471)]), .6))); place.move('clap', [carried(still, N, far, -d, -d * .1) for d in (0, 2.7, 5.4, 6.7)], (268, 438, 302, 472))
needle = tuck(trace([(2013, 770), (2030, 751), (2024, 748), (2043, 734), (2036, 757), (2032, 754), (2019, 775), (2018, 783), (2010, 786), (2006, 797), (1998, 797), (1993, 790), (1998, 785), (2004, 782), (2005, 772)]), .7); dial = fill(N, cv2.dilate(needle, e(7)), 7); place.move('needle', [lay(dial, spin(N, 1005.6, 389, -tau * i / 24), spin(needle, 1005.6, 389, -tau * i / 24)) for i in range(24)], (980, 362, 1032, 416))

# ---- 고친 그림에서 온 이상한 점
def new(n, img, a, g=None, base=N): place.strange(n, cut_in(base, img, a), a, **({} if g is None else dict(glow=g.astype(np.float32))))
for n, i, a, g in [('mannSkull', E1, (66, 280, 122, 336), None), ('mirrorLady', E1, (598, 288, 684, 466), None), ('maskTeeth', E1, (278, 216, 326, 278), None), ('monkeyMad', E1, (244, 410, 284, 446), glare(E1, (262, 420, 282, 434), 110)), ('dummyJaw', E1, (1114, 404, 1174, 478), None), ('ovalMan', E1, (834, 262, 954, 474), None), ('gloveStand', E1, (486, 618, 602, 690), None), ('drumGhost', E1, (736, 498, 878, 594), (E1.min(-1) > 150) * within((738, 500, 876, 556))), ('dialFace', E1, (978, 356, 1034, 420), None),
                   ('dummyBack', E2, (1112, 404, 1176, 478), None), ('mirrorShade', E2, (596, 268, 684, 494), (E2.min(-1) > 150) * within((622, 296, 660, 312))), ('sunMoon', E2, (780, 200, 856, 282), None), ('ballEye', E2, (584, 72, 697, 188), None), ('sunBone', E2, (336, 292, 434, 398), None), ('handBone', E2, (30, 448, 198, 532), None), ('umbrellaBat', E2, (1212, 324, 1262, 552), None), ('ballPumpkin', E2, (526, 548, 588, 610), glare(E2, (538, 574, 576, 600), 110)), ('spider', E2, (858, 66, 916, 368), None),
                   ('greenHand', E3, (984, 270, 1132, 366), None), ('archGirl', E3, (134, 322, 200, 518), None), ('shadowHorn', E3, (0, 246, 72, 440), None), ('catMask', E3, (936, 212, 998, 280), glare(E3, (948, 234, 986, 252), 90)), ('blueSmile', E3, (440, 214, 494, 278), None), ('candleFinger', E3, (300, 415, 319, 450), None), ('stoolTeeth', E3, (416, 540, 530, 608), None), ('cardEyes', E3, (684, 626, 762, 680), None), ('lampSkull', E3, (316, 152, 364, 200), (E3[..., 0] > 200) * within((328, 160, 354, 188)))]: new(n, i, a, g)
new('catSit', E1, (398, 416, 522, 548), glare(E1, (470, 440, 502, 452), -300) * (E1[..., 1].astype(int) - E1[..., 0] > 30), quilt); new('catArch', E2, (390, 402, 526, 548), None, quilt)

# ---- 떼고, 옮기고, 물들인 이상한 점
place.strange('mannGone', swept(N, P, (0, 236, 202, 670), .14, 17), (0, 236, 202, 670)); place.strange('dummyGone', swept(N, P, (1050, 398, 1192, 646), .2, 13), (1050, 398, 1192, 646)); place.strange('sunGone', swept(N, P, (780, 200, 858, 286), .15, 15), (780, 200, 858, 286)); place.strange('gloveGone', swept(N, P, (484, 624, 600, 688), .15, 13), (484, 624, 600, 688)); place.strange('hatGone', swept(N, P, (1144, 252, 1210, 326), .2, 11), (1144, 252, 1210, 326))
off = lay(N, P, tuck(cv2.dilate(mann, e(9)), 1)); foot = (94, 660); place.strange('mannNear', [lay(off, grow(N, foot, 1 + .2 * k, 10 * k), grow(mann, foot, 1 + .2 * k, 10 * k)) for k in steps(10)], (0, 146, 246, 676))
top = trace([(143, 604), (144, 588), (148, 570), (156, 554), (168, 543), (184, 539), (200, 542), (213, 551), (221, 566), (226, 584), (226, 604)]); wood = np.zeros_like(N); row = N[606:614].astype(np.float32).mean(0); wood[:] = np.clip(row * 1.02, 0, 255); wood = np.clip(wood * (1 + .0016 * (590 - yy * 2).clip(-20, 60))[..., None], 0, 255).astype(np.uint8)
under = lay(N, P, tuck(cv2.dilate(hat, e(7)), .7)); under = lay(under, wood, tuck(top, .6) * tuck(cv2.dilate(hat, e(9)))); edge_ = ink([[(x / 2, y / 2) for x, y in [(143, 604), (144, 588), (148, 570), (156, 554), (168, 543), (184, 539), (200, 542), (213, 551), (221, 566), (226, 584), (226, 604)]]], 2.2); under = lay(under, np.zeros_like(N) + np.array([26, 18, 14], np.uint8), edge_ * tuck(cv2.dilate(hat, e(9))))
place.strange('hatFloat', [carried(under, N, hat, 3 * np.sin(k * 7), -84 * k) for k in steps(16)], (50, 146, 132, 308))
place.strange('catGone', quilt, (390, 476, 526, 550)); place.strange('catFloat', [carried((quilt * (1 - .4 * k * oval(458, 536, 52, 9, .7))[..., None]).astype(np.uint8), N, cat, 0, -72 * k) for k in steps(14)], (388, 402, 528, 552))
f = N.astype(np.float32); dark = np.clip((f - 128) * .2 + 38, 6, 255); dark = np.where(f.mean(-1, keepdims=True) < 90, f * .35, dark); place.strange('catBlack', lay(quilt, dark.astype(np.uint8), tuck(cv2.dilate(cat, e(3)))), (390, 476, 526, 550)); place.strange('catFlip', lay(quilt, flip(N, 459), flip(cat, 459)), (390, 476, 528, 550))
floor = swept(N, P, (532, 566, 578, 610), .15, 11)
def roll(k): d = 96 * k; q = 16 * np.sin(k * 1.9); c = (554.6 + d, 588 + q); return lay((floor * (1 - .4 * oval(c[0], c[1] + 14, 14, 4, .8))[..., None]).astype(np.uint8), spin(shift(N, flat(-d), flat(-q)), *c, 6 * k), shift(ball, flat(-d), flat(-q)))
place.strange('ballRoll', [roll(k) for k in steps(16)], (532, 564, 670, 624))
gloom = np.clip(1 - np.hypot(xx - 940, (yy - 176) * .92) / 168, 0, 1) ** .8; hot = tuck(oval(940, 172, 20, 26, .4)); out = np.clip(N * np.array([.5, .52, .62]), 0, 255).astype(np.uint8); out = lay(out, np.clip(out * .5, 0, 255).astype(np.uint8), hot * .8); place.strange('lampOut', lay(N, out, (gloom * .95).astype(np.float32)), (780, 60, 1102, 336))
BULBS = [(1156, 458), (1195, 458), (1236, 440), (1324, 440), (1365, 459), (1403, 458), (1433, 614), (1432, 657), (1440, 698), (1446, 736), (1442, 772), (1433, 813), (1429, 856), (1434, 899), (1444, 942), (1439, 988), (1402, 1000), (1360, 993), (1319, 1007), (1280, 1017), (1241, 1007), (1200, 993), (1160, 1000), (1121, 988), (1116, 942), (1126, 899), (1131, 856), (1126, 813), (1117, 772), (1114, 736), (1120, 698), (1127, 657), (1126, 614)]
pearls = np.maximum.reduce([oval(x / 2, y / 2, 4.2, 4.4, .3) for x, y in BULBS]); glowy = np.maximum.reduce([oval(x / 2, y / 2, 11, 11, .9) for x, y in BULBS]); red = np.clip(N * np.array([1.0, .3, .24]) + np.array([24, 0, 0]), 0, 255).astype(np.uint8); place.strange('bulbsRed', lay(N, red, np.maximum(tuck(pearls, .5), glowy * .5).astype(np.float32)), (548, 208, 732, 518), glow=pearls)
place.strange('mirrorWord', [written(N, '나가', 640, 344, 58, k, -.04, light=(206, 212, 214)) for k in steps(8)], (572, 300, 708, 388)); place.strange('palm', lay(N, np.clip(N * 1.5 + 60, 0, 255).astype(np.uint8), hand(384, 350, 1.35, .1) * .8), (354, 312, 414, 378))
wonders.add(place, N, P); place.finish(bulbs=[v / 2 for p in BULBS for v in p])
nightfall(N, [(341, 172, 260), (940, 172, 260), (309, 420, 150), (640, 360, 210)], place.out + '/dark.webp', [(640, 130, 170), (640, 560, 300)])
