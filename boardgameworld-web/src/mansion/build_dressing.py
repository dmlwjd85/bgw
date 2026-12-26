"""수상한 그림 찾기 · 광대 분장실. boardgameworld-web에서: python3 src/mansion/build_dressing.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다(art-src/park/dressing).
base 평소 / plate 움직일 물건을 모두 치운 방
e1 가발 밑의 얼굴·거울 속 광대·옷 위의 얼굴·앉은 강아지·해골 상자·뛰쳐나온 호랑이·해골 코끼리·해골 앵무새·밀려 나온 북·화난 오리·눈뜬 분첩
e2 뱀 가발·거울의 눈·털북숭이 손·눈이 된 방울·신발 속의 다리·세 강아지·화난 풍선 강아지·등을 쥔 손뼈·옷장 틈의 눈·입이 생긴 공·등에 매달린 박쥐
e3 문틈의 광대·탁자 밑의 짐승·북에서 나온 손·나팔 속의 뱀·닭다리 의자·해골 곤봉·상자 틈의 눈·물감 병의 눈·돌아앉은 호랑이·물구나무선 코끼리·까마귀
"""
from dots import *
import wonders
A, P, E1, E2, E3 = [unstar(load('art-src/park/dressing/' + n + '.webp')) for n in ('base', 'plate', 'e1', 'e2', 'e3')]; P = level(A, P); N = A
flat = lambda v: v * np.ones_like(xx); e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); one = lambda a, **k: lifted(A, P, a, **k); trace = lambda pts: polygon([(x / 2, y / 2) for x, y in pts]); paint = lambda c: np.full_like(N, 1) * np.array(c, np.uint8)
glare = lambda img, a, c=100: cv2.dilate(((img[..., 0].astype(int) - img[..., 2] > c) & (img[..., 0] > 165)).astype(np.float32), np.ones((3, 3))) * within(a)
place = Place('dressing', N, more=[E1, E2, E3, (P * .5).astype(np.uint8)]); place.empty = P

# ---- 떼어 낸 물건
lamp = np.maximum(tuck(trace([(1272, 193), (1263, 197), (1260, 217), (1255, 228), (1245, 239), (1220, 248), (1200, 260), (1188, 277), (1180, 292), (1174, 302), (1177, 308), (1193, 318), (1227, 325), (1280, 328), (1333, 325), (1367, 318), (1387, 306), (1382, 295), (1373, 278), (1360, 258), (1340, 247), (1317, 239), (1307, 228), (1302, 217), (1298, 197), (1289, 193)]), .6), one((614, 4, 664, 98), trim=False))
yellow = np.maximum(one((218, 282, 338, 534)), one((218, 340, 233, 436), trim=False)); striped = one((304, 284, 384, 522)); dog = one((194, 578, 350, 656)); pink = one((366, 588, 480, 700)); cycle = one((1010, 404, 1128, 604)); drum = one((1098, 470, 1252, 650)); duck = one((676, 616, 738, 678)); pin = one((784, 498, 816, 618)); parrot = one((1004, 172, 1052, 226))
wig = tuck(trace([(960, 670), (967, 661), (987, 655), (986, 648), (1000, 640), (1015, 643), (1027, 634), (1040, 639), (1053, 638), (1063, 653), (1080, 656), (1084, 668), (1094, 677), (1093, 690), (1099, 700), (1098, 712), (1093, 720), (1093, 732), (1087, 742), (1077, 750), (1068, 753), (1069, 740), (1072, 727), (1070, 712), (1067, 700), (1053, 697), (1035, 698), (1020, 700), (1015, 707), (1008, 717), (1007, 730), (1000, 743), (1001, 763), (992, 764), (982, 757), (967, 755), (965, 743), (953, 735), (953, 722), (948, 713), (952, 702), (952, 685), (962, 678)]), .6)
crank = tuck(np.maximum(oval(544.6, 611.6, 4.4, 6.6, .2), trace([(1088, 1217), (1106, 1220), (1110, 1226), (1112, 1240), (1118, 1246), (1140, 1254), (1146, 1262), (1142, 1271), (1134, 1271), (1108, 1262), (1106, 1254), (1100, 1248), (1099, 1234), (1088, 1229)])), .5)

# ---- 늘 움직이는 것
clear = lay(N, P, tuck(cv2.dilate(np.maximum(lamp, 0), e(9)), .8)); place.move('swing', [lay(clear, spin(N, 639.6, 14, a), spin(lamp, 639.6, 14, a)) for a in np.linspace(-.24, .24, 13)], (536, 0, 742, 172))
post = tuck(within((232, 292, 241.8, 540)), .5); rack = lay(N, P, tuck(cv2.dilate((yellow > .3).astype(np.uint8), e(7)), .8) * (1 - striped)); place.move('dance', [lay(lay(rack, spin(N, 278, 286, a), spin(yellow, 278, 286, a)), N, post) for a in np.linspace(-.13, .13, 13)], (182, 282, 374, 540))
nest = lay(N, P, tuck(cv2.dilate((dog > .3).astype(np.uint8), e(9)), .8)); chest = np.clip(1.4 - np.hypot((xx - 246) / 40, (yy - 622) / 26), 0, .5) * 2; place.move('breath', [carried(nest, shift(N, xx * 0, cell((652 - yy) * .07 * chest * k)), shift(dog, xx * 0, cell((652 - yy) * .07 * chest * k))) for k in (-.6, .8)], (190, 574, 352, 660))
bars = tuck(((P[..., 0].astype(int) - P[..., 2] > 12)).astype(np.float32) * within((1000, 160, 1064, 232)), .4); cage = lay(N, P, tuck(cv2.dilate((parrot > .3).astype(np.uint8), e(7)), .7)); caged = lambda img, m: lay(lay(cage, img, m), P, bars); place.move('tilt', [caged(spin(N, 1034, 216, a), spin(parrot, 1034, 216, a)) for a in np.linspace(-.12, .12, 5)], (1000, 168, 1056, 230))
box = fill(N, cv2.dilate(crank, e(7)), 7); place.move('crank', [lay(box, spin(N, 544.6, 611.6, -tau * i / 20), spin(crank, 544.6, 611.6, -tau * i / 20)) for i in range(20)], (512, 580, 578, 644))

# ---- 고친 그림에서 온 이상한 점
def new(n, img, a, g=None, base=N): place.strange(n, cut_in(base, img, a), a, **({} if g is None else dict(glow=g.astype(np.float32))))
for n, i, a, g in [('wigFace', E1, (494, 344, 540, 406), None), ('mirrorClown', E1, (580, 260, 700, 392), None), ('yellowHead', E1, (244, 258, 316, 322), None), ('jackBone', E1, (464, 498, 580, 652), None), ('tigerOut', E1, (812, 200, 918, 336), None), ('elephantBone', E1, (372, 184, 476, 314), None), ('parrotBone', E1, (1004, 172, 1052, 226), None), ('drumPush', E1, (1100, 476, 1184, 642), None), ('duckTeeth', E1, (676, 616, 738, 652), None), ('puffEyes', E1, (664, 380, 746, 428), None),
                   ('wigSnake', E2, (456, 300, 566, 418), None), ('mirrorEye', E2, (572, 208, 708, 396), None), ('stripeHands', E2, (310, 414, 388, 468), None), ('pomEyes', E2, (380, 342, 408, 412), None), ('shoeLegs', E2, (334, 478, 446, 588), None), ('balloonTeeth', E2, (416, 588, 486, 654), None), ('lampHand', E2, (744, 344, 802, 426), None), ('wardrobeEyes', E2, (934, 250, 1032, 572), None), ('ballMouth', E2, (914, 578, 1028, 692), None), ('lampBats', E2, (584, 126, 696, 206), None),
                   ('doorClown', E3, (56, 136, 192, 614), None), ('tableCrawler', E3, (450, 464, 588, 562), glare(E3, (530, 488, 566, 504), 90)), ('drumHand', E3, (1060, 474, 1186, 648), None), ('hornSnake', E3, (740, 610, 862, 702), None), ('stoolLegs', E3, (568, 482, 712, 618), None), ('pinSkull', E3, (750, 488, 850, 536), None), ('boxPeek', E3, (480, 560, 582, 620), glare(E3, (514, 578, 552, 598), 90)), ('jarEyes', E3, (546, 386, 640, 426), None), ('tigerBack', E3, (820, 202, 920, 338), None), ('elephantHead', E3, (370, 182, 478, 316), None), ('crow', E3, (1000, 168, 1058, 232), None)]: new(n, i, a, g)
new('dogSit', E1, (182, 546, 352, 690), None, nest); new('dogThree', E2, (182, 572, 352, 690), None, nest)

# ---- 떼고, 옮기고, 물들인 이상한 점
place.strange('dogGone', nest, (190, 574, 352, 660)); place.strange('tigerGone', swept(N, P, (820, 202, 920, 338), .12, 9), (820, 202, 920, 338)); place.strange('elephantGone', swept(N, P, (370, 182, 478, 316), .12, 9), (370, 182, 478, 316)); place.strange('stoolGone', swept(N, P, (580, 478, 700, 622), .12, 15), (580, 478, 700, 622)); place.strange('parrotGone', cage, (1004, 172, 1052, 230)); place.strange('pinGone', swept(N, P, (783, 498, 817, 620), .15, 9), (783, 498, 817, 620))
bald = tuck(trace([(1000, 748), (999, 730), (1001, 712), (1008, 697), (1019, 687), (1034, 682), (1049, 682), (1061, 688), (1068, 700), (1071, 716), (1070, 740), (1066, 752)]), .6); wood = np.clip(np.array([196, 160, 112]) * (1 - .22 * np.clip((1030 - xx * 2) / 30, 0, 1) - .1 * np.clip((700 - yy * 2) / 20, 0, 1))[..., None], 0, 255).astype(np.uint8)
head = lay(N, P, tuck(cv2.dilate(wig, e(9)), .8)); face = tuck(trace([(1000, 743), (1007, 730), (1008, 717), (1015, 707), (1020, 700), (1035, 698), (1053, 697), (1067, 700), (1070, 712), (1072, 727), (1069, 740), (1068, 756), (1060, 780), (1000, 780)]), .5); inside = tuck(cv2.dilate(wig, e(9)), .8)
head = lay(head, wood, bald * inside); head = lay(head, N, face); head = lay(head, paint([24, 16, 12]), ink([[(x / 2, y / 2) for x, y in [(1000, 748), (999, 730), (1001, 712), (1008, 697), (1019, 687), (1034, 682), (1049, 682), (1061, 688), (1068, 700), (1071, 716)]]], 2.0) * inside)
place.strange('wigFloat', [carried(head, N, wig, 2.6 * np.sin(k * 7), -74 * k) for k in steps(16)], (466, 238, 556, 390)); place.strange('wigGreen', dye(N, tuck(cv2.erode(wig, e(3))), -.17, .08, .1, .95), (468, 312, 556, 390))
nopink = lay(N, P, tuck(cv2.dilate((pink > .3).astype(np.uint8), e(9)), .8)); ground = lambda k: (nopink * (1 - .4 * (1 - .5 * k) * oval(418, 688, 44, 9, .8))[..., None]).astype(np.uint8); place.strange('balloonRise', [carried(ground(k), N, pink, 4 * np.sin(k * 6), -150 * k) for k in steps(20)], (362, 436, 484, 702))
aside = lay(N, P, tuck(cv2.dilate((cycle > .3).astype(np.uint8), e(9)), .8) * (1 - drum)); place.strange('cycleRoll', [lay(aside, shift(N, flat(-74 * k), flat(0)), shift(cycle, flat(-74 * k), flat(0)) * (1 - drum)) for k in steps(16)], (1008, 402, 1206, 606))
f = N.astype(np.float32); shade = tuck(cv2.morphologyEx(((f[..., 0] - f[..., 1] > 34) & (f[..., 0] > 70)).astype(np.uint8), cv2.MORPH_CLOSE, e(9)) * trace([(1500, 602), (1572, 602), (1584, 640), (1606, 716), (1602, 736), (1464, 736), (1462, 716), (1486, 650)]), .8); place.strange('shadeBlue', dye(N, shade, -.13, -.04, .1, 1.0), (726, 296, 808, 372))
place.strange('mirrorWord', [written(N, '웃어', 640, 318, 52, k, -.05, light=(158, 58, 52)) for k in steps(8)], (582, 274, 700, 362))
place.strange('duckFlip', lay(lay(N, P, tuck(cv2.dilate((duck > .3).astype(np.uint8), e(11)), .8)), flip(N, 707), flip(duck, 707)), (672, 614, 742, 678)); place.strange('parrotFlip', caged(flip(N, 1030), flip(parrot, 1030)), (1000, 168, 1060, 230))
wonders.add(place, N, P); place.finish()
nightfall(N, [(640, 150, 330), (767, 336, 210)], place.out + '/dark.webp', [(640, 560, 420)])
