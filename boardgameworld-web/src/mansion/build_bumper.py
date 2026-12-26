"""수상한 그림 찾기 · 범퍼카 경기장. boardgameworld-web에서: python3 src/mansion/build_bumper.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다(art-src/park/bumper).
base 평소 / plate 움직일 물건을 모두 치운 경기장 / e1~e3 이상한 점을 그려 넣은 세 장 / e4 여우·초록 차·기댄 타이어만 치운 그림
"""
from dots import *
import wonders
A, P, E1, E2, E3, E4 = [unstar(load('art-src/park/bumper/' + n + '.webp')) for n in ('base', 'plate', 'e1', 'e2', 'e3', 'e4')]; P = level(A, P); N = A; E4 = level(A, E4)
flat = lambda v: v * np.ones_like(xx); e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); one = lambda a, **k: lifted(A, P, a, **k); most = lambda *m: np.maximum.reduce(m)
wide = lambda m, n=9, w=.8: tuck(cv2.dilate((m > .3).astype(np.uint8), e(n)), w); f = N.astype(np.float32); poly = lambda pts, w=.6: tuck(polygon(pts), w)
def solid(m):
    """까만 고무 고리처럼 바닥과 빛깔이 비슷해 뚫린 속을 메운다"""
    c, _ = cv2.findContours((m > .4).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); out = np.zeros((H, W), np.uint8); cv2.drawContours(out, c, -1, 1, -1); return tuck(out, .6)
place = Place('bumper', N, more=[E1, E2, E3, (P * .5).astype(np.uint8)]); place.empty = P

# ---- 떼어 낸 물건
red = solid(one((88, 40, 446, 586), least=60) * (1 - within((164, 30, 450, 402)))); fox = one((684, 376, 774, 434)); cone = solid(one((1150, 568, 1256, 700)) * poly([(1186, 570), (1218, 570), (1242, 660), (1256, 672), (1256, 688), (1206, 702), (1152, 684), (1154, 670), (1174, 660)])); tire = poly([(1050.7, 600.4), (1057.9, 601.0), (1063.6, 604.3), (1070.7, 610.7), (1077.1, 618.6), (1080.7, 627.9), (1081.1, 636.4), (1079.3, 645.0), (1075.0, 654.3), (1068.6, 663.6), (1059.3, 672.1), (1047.9, 679.3), (1036.4, 683.9), (1025.0, 686.1), (1016.4, 685.3), (1006.4, 680.0), (997.9, 672.1), (992.1, 663.6), (989.6, 655.0), (990.0, 646.4), (992.9, 637.9), (997.9, 629.3), (1006.4, 619.3), (1016.4, 611.4), (1027.9, 605.0), (1039.3, 601.4)]); tires = solid(one((1060, 568, 1176, 692)) * (1 - tire)); cup = one((786, 628, 884, 688)); pistol = one((648, 622, 738, 690)); fan = oval(277, 217.6, 52, 52, .03)

# ---- 늘 움직이는 것
hood = cut_in(N, E4, (680, 372, 778, 438)); place.empties['hood'] = hood
puff = np.clip(1.4 - np.hypot((xx - 742) / 30, (yy - 404) / 22), 0, .5) * 2; place.move('breath', [carried(hood, shift(N, xx * 0, cell((430 - yy) * .07 * puff * k)), shift(fox, xx * 0, cell((430 - yy) * .07 * puff * k))) for k in (-.6, .8)], (682, 374, 776, 436))
# 선풍기 날개. 앞 철망의 살과 고리를 손으로 따라 그려, 날개만 그 뒤에서 돌린다
hub = (277.6, 219); spokes = [[(273.1, 166.9), (275.3, 173.7), (276.7, 186.6), (277.7, 208.0)], [(308.4, 179.7), (304.1, 188.7), (285.6, 210.9)], [(327.0, 216.9), (288.4, 218.9)], [(313.0, 254.3), (286.6, 227.6)], [(277.7, 270.9), (279.6, 262.3), (278.9, 230.1)], [(242.0, 256.6), (271.0, 228.4)], [(224.4, 222.0), (267.0, 220.3)], [(237.4, 184.6), (269.1, 211.7)]]; blade = [[(259.9, 179.4), (266.3, 180.6), (271.0, 184.4), (271.3, 189.4), (269.6, 198.0), (271.0, 205.1), (274.1, 210.1), (268.4, 214.4), (259.9, 213.0), (251.3, 208.0), (245.6, 201.6), (243.4, 195.1), (244.1, 188.7), (247.7, 183.7), (253.4, 180.6)], [(283.4, 191.6), (288.4, 188.0), (295.6, 185.9), (302.7, 187.0), (308.4, 191.6), (312.0, 199.4), (312.7, 208.0), (309.9, 212.7), (305.6, 214.0), (298.4, 212.3), (291.3, 213.0), (287.0, 214.4), (281.3, 210.9), (279.9, 205.1), (282.0, 199.4)], [(285.6, 223.7), (292.7, 225.1), (301.3, 229.4), (307.7, 235.1), (309.9, 240.9), (308.4, 248.0), (303.4, 253.7), (297.0, 256.3), (289.9, 256.3), (284.1, 253.0), (282.0, 246.6), (284.1, 239.4), (282.0, 232.3), (281.3, 228.0)], [(241.3, 228.0), (244.1, 225.9), (251.3, 225.9), (258.4, 225.9), (265.6, 222.3), (271.3, 226.6), (274.1, 232.3), (272.0, 240.9), (268.4, 247.3), (262.7, 251.6), (258.4, 252.6), (249.9, 249.4), (243.4, 243.7), (239.1, 235.9), (239.1, 230.9)]]
rings = np.zeros((H, W), np.uint8); [cv2.ellipse(rings, (int(277.4 * K * 16), int(218.8 * K * 16)), (int(a * K * 16), int(b * K * 16)), 0, 0, 360, 255, int(2 * K), cv2.LINE_AA, 4) for a, b in ((20.6, 20.6), (31, 31.6), (41.8, 42.6))]
wire = most(ink(spokes, 2.9), rings.astype(np.float32) / 255, oval(*hub, 10.6, 10.6, .08)); leafs = wide(most(*[poly(b) for b in blade]), 5) * oval(*hub, 41, 41, .03); bare_fan = fill(N, wide(wire, 3) * oval(*hub, 46, 46, .03), 4)
behind = lay(bare_fan, (P * .86).astype(np.uint8), wide(leafs, 5)); place.move('spin', [lay(lay(behind, spin(bare_fan, *hub, -np.radians(5 * i)), spin(leafs, *hub, -np.radians(5 * i))), N, most(wire, 1 - oval(*hub, 42, 42.6, .02))) for i in range(18)], (226, 166, 330, 272))
# 혼자 가는 빨간 차. 비운 자리와 차를 따로 담는다
bed = wide(red, 11); place.part('redHole', [P], [bed], (82, 34, 454, 592)); rx, ry, rw, rh = place.life['redHole'][0]; under = cv2.resize(red, (DW, DH), interpolation=cv2.INTER_AREA)[ry:ry + rh, rx:rx + rw] > .4; far = cv2.distanceTransform(1 - under.astype(np.uint8), cv2.DIST_L2, 5); place.mapped('redHole', np.where(under, 0, .1 + .85 * far / far.max())); place.part('red', [N], [red], (82, 34, 454, 592))

# ---- 고친 그림에서 온 이상한 점
def new(n, img, a, g=None, base=N): place.strange(n, cut_in(base, img, a), a, **({} if g is None else dict(glow=g.astype(np.float32))))
for n, i, a in [('redFace', E1, (312, 456, 440, 556)), ('blueDummy', E1, (474, 322, 592, 424)), ('fanEye', E1, (252, 194, 304, 242)), ('hornTeeth', E1, (572, 164, 636, 240)), ('bagMonster', E1, (76, 586, 226, 660)), ('helmetSkull', E1, (438, 590, 540, 694)), ('coneGnome', E1, (1150, 558, 1256, 698)), ('strawSnake', E1, (766, 626, 852, 690)), ('oilSmile', lay(E1, N, wide(tire, 7)), (900, 640, 1010, 710)),
                ('blueSleep', E2, (466, 440, 604, 494)), ('yellowMummy', E2, (790, 330, 882, 442)), ('greenMoss', lay(E2, N, within((786, 326, 886, 446))), (790, 384, 1112, 600)), ('foxBone', E2, (682, 376, 776, 436)), ('lampWeb', E2, (750, 222, 826, 298)), ('sockPuppet', E2, (266, 532, 384, 682)),
                ('boxBones', E2, (542, 526, 670, 644)), ('pistolBanana', E2, (640, 612, 738, 690)), ('hornFlower', E2, (556, 150, 676, 250)), ('boothGorilla', E2, (1084, 270, 1182, 454)), ('moonSmile', E2, (396, 214, 450, 262)), ('tireSnake', E2, (1060, 570, 1180, 690)),
                ('greenCrow', E3, (904, 340, 1052, 506)), ('yellowCat', E3, (660, 426, 746, 470)), ('meshHands', E3, (430, 6, 546, 126)), ('helmetTurtle', E3, (420, 590, 556, 698)), ('bagMouth', E3, (46, 588, 232, 698)), ('cupStand', E3, (766, 588, 888, 694)),
                ('stoolSkull', E3, (1120, 350, 1166, 392)), ('boxNest', lay(E3, N, within((528, 604, 557, 664))), (542, 526, 670, 644)), ('blueFins', E3, (416, 388, 642, 470)), ('bulbBerry', E3, (196, 14, 262, 74)),
                ]: new(n, i, a)
new('foxSit', E1, (688, 326, 776, 436), None, hood)
new('windowWhale', np.clip(N + 2.4 * (E1.astype(np.float32) - N), 0, 255).astype(np.uint8), (408, 244, 498, 318))      # 유리 너머라 흐려서 또렷하게 한다
track = lay(N, E4, wide(tire, 13)); donut = lay(track, E1, poly([(997, 642), (1002, 608), (1022, 593), (1050, 592), (1073, 602), (1086, 620), (1086, 644), (1076, 667), (1057, 681), (1033, 683), (1011, 675), (1001, 661)])); place.strange('tireDonut', donut, (978, 592, 1092, 692))
new('brickFace', lay(E3, N, wide(red, 5)), (62, 260, 150, 414))
half = np.where((np.abs(xx - 282) < 6.5)[..., None], shift(E3, 2 * 277.2 - 2 * xx, xx * 0), E3); new('fanHands', half, (224, 164, 332, 272))      # 돌아선 차의 막대가 가린 줄은 반대쪽을 비춰 채운다
no_red = lay(N, P, wide(red, 11)); place.empties['noRed'] = no_red; front_red = most(solid(lifted(E3, P, (172, 398, 398, 590))), tuck(within((278.2, 92, 286, 402)), .4), tuck(within((275, 359, 289.5, 404)), .5), ink([[(266, 80), (269, 77), (274, 77), (279, 82), (282, 92), (282, 100)]], 5)); place.strange('redTurn', lay(no_red, E3, front_red), (84, 36, 450, 592))
place.empties['noHelmet'] = lay(N, P, wide(one((430, 588, 540, 696)), 9)); place.empties['noCup'] = lay(N, P, wide(one((786, 628, 884, 688)), 9))

# ---- 떼고, 옮기고, 물들인 이상한 점
gone = lambda n, a, t=.1, r=13: place.strange(n, swept(N, P, a, t, r), a)
place.strange('foxGone', hood, (682, 374, 776, 436)); gone('bagGone', (46, 588, 232, 698)); gone('sockGone', (264, 612, 384, 682)); place.strange('hornGone', lay(N, P, tuck(within((564, 112, 684, 276)), 5)), (558, 108, 690, 282)); green = solid(one((790, 66, 1110, 598), least=60)); place.strange('greenGone', lay(N, E4, tuck(within((788, 62, 1112, 604)), 2) * (1 - wide(most(tire, tires), 3))), (784, 58, 1116, 608))
wheel = oval(787.4, 260.4, 37, 37, .04); place.strange('lampRoll', [lay(N, spin(N, 787.4, 260.4, -2.6 * k), wheel) for k in steps(26)], (746, 220, 830, 300))
slot = lay(N, P, wide(cone, 9)); my = 634.5; place.empties['noCone'] = slot; place.strange('coneFlip', lay(slot, shift(N, xx * 0, 2 * my - 2 * yy), shift(cone, xx * 0, 2 * my - 2 * yy)), (1150, 566, 1254, 702))
place.strange('tireRoll', [lay(track, shift(N, flat(float(cell(104 * k))), flat(0)), shift(tire, flat(float(cell(104 * k))), flat(0))) for k in steps(39)], (876, 592, 1090, 694))
oil = poly([(906, 676), (918, 667), (934, 662), (934, 652), (948, 648), (966, 650), (986, 648), (1012, 648), (1026, 652), (1024, 664), (1040, 668), (1062, 666), (1084, 674), (1084, 686), (1064, 694), (1046, 694), (1040, 704), (1014, 708), (988, 704), (978, 694), (950, 696), (920, 690)]); near_ = most(tire, tires, cup, cone); place.strange('oilGrow', [lay(lay(N, grow(P, (994, 678), 1 + .5 * k), grow(oil, (994, 678), 1 + .5 * k)), N, near_) for k in steps(20)], (846, 618, 1146, 720))
place.empties['noPistol'] = lay(N, P, wide(pistol, 9)); place.strange('pistolTurn', lay(place.empties['noPistol'], flip(N, 692.5), flip(pistol, 692.5)), (644, 620, 742, 692))
g_ = P.astype(np.float32); leaf = np.clip((g_[..., 1] - g_[..., 0] - 2) / 10, 0, 1) * np.clip((g_[..., 1] - g_[..., 2] + 2) / 10, 0, 1) * poly([(0, 60), (170, 128), (1112, 136), (1280, 70), (1280, 470), (1246, 456), (1246, 196), (1010, 196), (1010, 430), (190, 424), (0, 470)]) * (1 - within((366, 164, 502, 380))) * (1 - wide(most(red, green, one((436, 112, 620, 520), least=60), one((644, 114, 912, 512), least=60), one((568, 124, 678, 244)), fan), 3)); place.strange('wallPurple', dye(N, cv2.GaussianBlur(leaf.astype(np.float32), (0, 0), 1), .075, -.045, .2, .98), (0, 56, 1280, 474))
wonders.add(place, N, P); place.finish()
nightfall(N, [(787, 260, 240), (1150, 306, 130), (233, 45, 60), (297, 103, 60), (372, 140, 60), (921, 139, 60), (974, 103, 60), (1043, 45, 60)], place.out + '/dark.webp', [(640, 560, 460), (432, 250, 160)])
