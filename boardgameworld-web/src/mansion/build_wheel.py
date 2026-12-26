"""수상한 그림 찾기 · 바닷가 관람차. boardgameworld-web에서: python3 src/mansion/build_wheel.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다(art-src/park/wheel).
base 평소 / plate 칸과 물건을 모두 치운 부두 / plate2 바퀴까지 치우고 다리만 남긴 부두
"""
from dots import *
import wonders
A, P, P2, E1, E2, E3 = [unstar(load('art-src/park/wheel/' + n + '.webp')) for n in ('base', 'plate', 'plate2', 'e1', 'e2', 'e3')]; P = level(A, P); P2 = level(A, P2); N = A
flat = lambda v: v * np.ones_like(xx); e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); one = lambda a, **k: lifted(A, P, a, **k); trace = lambda pts: polygon([(x / 2, y / 2) for x, y in pts]); wide = lambda m, n=9, w=.8: tuck(cv2.dilate((m > .3).astype(np.uint8), e(n)), w)
glare = lambda img, a, c=100: cv2.dilate(((img[..., 0].astype(int) - img[..., 2] > c) & (img[..., 0] > 165)).astype(np.float32), np.ones((3, 3))) * within(a); most = lambda *m: np.maximum.reduce(m)
place = Place('wheel', N, more=[E1, E2, E3, (P * .5).astype(np.uint8)]); place.empty = P

# ---- 떼어 낸 물건
gull = one((70, 568, 192, 638)); chair = one((392, 458, 550, 630)); trike = one((514, 536, 688, 692)); boat = one((690, 576, 768, 618)); ship = one((1118, 310, 1192, 374))
ROOM = [(606, 34, 674, 112), (706, 60, 774, 138), (780, 130, 850, 210), (808, 234, 878, 312), (782, 338, 850, 414), (706, 414, 778, 490), (606, 444, 674, 518), (502, 414, 574, 490), (430, 338, 498, 414), (402, 234, 472, 312), (430, 130, 500, 210), (504, 60, 574, 138)]; cabs = [one(a, least=60) for a in ROOM]      # 칸 열둘. 맨 위부터 시계 방향
iron = tuck((np.abs(P.astype(int) - P2).max(-1) > 16).astype(np.uint8) * within((424, 24, 856, 456)) * (np.hypot(xx - 640, yy - 238.4) < 212), .5); legs = tuck(most(oval(640, 237.6, 36, 36, .03), oval(640, 243, 35, 36, .03), trace([(1226, 533), (988, 1012), (1042, 1014), (1082, 980), (1267, 556)]), trace([(1334, 533), (1572, 1012), (1518, 1014), (1478, 980), (1293, 556)])), .6)
hull = lambda m: tuck(cv2.morphologyEx((m > .5).astype(np.uint8), cv2.MORPH_CLOSE, e(17))); fore = tuck((iron > .4) * (np.abs(N.astype(int) - P).max(-1) <= 14), .4); front = lambda img: lay(lay(img, N, fore), N, legs)

left = (np.abs(N.astype(int) - P).max(-1) > 14).astype(np.float32) * most(*[within(a) for a in ROOM])

# ---- 늘 움직이는 것
def sway(i, angles):
    """바퀴 뒤에서 흔들리는 칸. 살에 가려 있던 줄은 둘레 색으로 메운다"""
    h, a = hull(cabs[i]), ROOM[i]; body = fill(N, iron * (h > .2) * within(a), 5); bare = front(lay(N, P, wide(h, 9))); x, y = 640 + 206 * np.sin(i * np.pi / 6), 238.4 - 206 * np.cos(i * np.pi / 6); return [front(lay(bare, spin(body, x, y, v), spin(h, x, y, v))) for v in angles]
for i in (0, 1, 2, 3, 4, 8, 9, 10, 11): a = ROOM[i]; place.move(f'sway{i}', sway(i, (-.05, .05)), (a[0] - 6, a[1] - 4, a[2] + 6, a[3] + 6))
perch = lay(N, P, cv2.GaussianBlur(cv2.dilate(gull, e(15)), (0, 0), 2)); chest = np.clip(1.4 - np.hypot((xx - 150) / 34, (yy - 604) / 24), 0, .5) * 2; place.move('breath', [carried(perch, shift(N, xx * 0, cell((632 - yy) * .07 * chest * k)), shift(gull, xx * 0, cell((632 - yy) * .07 * chest * k))) for k in (-.6, .8)], (70, 566, 194, 640))
calm_sea = lay(N, P, wide(ship, 9)); place.move('bob', [carried(calm_sea, N, ship, 0, d) for d in (-1.34, 1.34)], (1112, 304, 1198, 380))
# 혼자 도는 관람차: 바퀴 없는 하늘, 도는 바퀴, 빛깔만 다른 칸 여섯 가지, 앞에 남는 다리
part_ = (400, 26, 880, 522); place.part('sky', [P2], [tuck(cv2.dilate(most(iron, left, *[hull(c) for c in cabs]).round().astype(np.uint8), e(9)) * (1 - (legs > .5)), .5)], part_)
quarter = lambda m, v: cv2.warpAffine(m, cv2.getRotationMatrix2D((640 * K, 238.4 * K), v, 1), (W, H)); hid = wide(legs, 7); ring_, spokes = P.copy(), iron.copy()
need = hid * (np.hypot(xx - 640, yy - 238.4) > 30); ring_ = lay(ring_, quarter(P, 90), need * (quarter(iron, 90) > .5)); spokes = np.maximum(spokes, quarter(iron, 90) * need)      # 다리에 가린 살은 옆쪽 살을 돌려 채운다
place.part('rim', [ring_], [spokes], (426, 24, 854, 454)); six = hull(cabs[6]); skin = six * (np.clip((N[..., 0].astype(np.float32) - N[..., 1] - 26) / 30, 0, 1))
tints = [N, dye(N, skin, .008, .035, 0, 1.0, .16), dye(N, skin, -.085, .055, 0, .98), dye(N, skin, -.06, -.012, 0, 1.0, .1), dye(N, skin, .012, .115, 0, 1.0, .12), dye(N, skin, -.012, -.075, 0, .98)]; place.part('cab', tints, [six] * 6, (600, 440, 680, 522)); import turns; place.mapped('cab', turns.order(place.life['cab'][1][0][..., 3] > 0))
# 크게 흔들리는 크림색 칸은 가려진 곳이 없는 맨 아래 칸을 옮겨 쓴다
bare = lay(N, P, tuck(within((702, 54, 778, 148)))); at = (740 - 640, 65.6 - 449.6); body, h = shift(tints[1], flat(-at[0]), flat(-at[1])), shift(six, flat(-at[0]), flat(-at[1])); place.move('wild', [N if abs(v) < .01 else front(lay(bare, spin(body, 743, 60, v), spin(h, 743, 60, v))) for v in np.linspace(-.6, .6, 13)], (672, 40, 812, 150)); place.part('legs', [N], [legs], (490, 196, 790, 522))

# ---- 고친 그림에서 온 이상한 점
def new(n, img, a, g=None, base=N): place.strange(n, cut_in(base, img, a), a, **({} if g is None else dict(glow=g.astype(np.float32))))
KEEP = dict(diverOctopus=(279, 364, 290, 390), mermaidBone=(1052, 316, 1094, 358), gateMan=(1136, 340, 1181, 386), trikeWeed=(496, 528, 549, 574), diverWave=(314, 390, 342, 438), scopeStare=(314, 362, 336, 388))      # 같은 그림에서 함께 바뀐 이웃 물건은 평소대로 둔다
for n, i, a, g in [('diverSkull', E1, (234, 336, 286, 384), None), ('mermaidTeeth', E1, (994, 324, 1056, 380), None), ('cabinShade', E1, (402, 234, 472, 312), None), ('seaArm', E1, (870, 296, 960, 468), None), ('chairBone', E1, (392, 450, 552, 632), None), ('scopeEye', E1, (314, 398, 346, 426), None), ('bucketHand', E1, (924, 554, 1016, 640), None), ('candyTeeth', E1, (764, 616, 846, 676), None), ('hubSkull', E1, (604, 202, 676, 274), None), ('ringTeeth', E1, (38, 436, 110, 554), None),
                   ('diverOctopus', E2, (234, 336, 286, 384), None), ('mermaidBone', E2, (958, 320, 1090, 560), None), ('seaSnake', E2, (272, 288, 394, 388), None), ('anchorSnake', E2, (838, 498, 960, 616), None), ('trikeChild', E2, (550, 454, 674, 682), None), ('boatMouse', E2, (688, 560, 772, 622), None), ('cabinGhosts', E2, (430, 338, 498, 414), None), ('railHands', E2, (860, 412, 944, 494), None), ('postFace', E2, (114, 624, 194, 700), None), ('gateMan', E2, (1140, 344, 1268, 644), None),
                   ('chairCrab', E3, (440, 490, 542, 574), None), ('bucketOctopus', E3, (900, 576, 1040, 690), None), ('scopeStare', E3, (318, 368, 402, 430), None), ('trikeWeed', E3, (500, 532, 704, 700), None), ('mermaidBack', E3, (958, 320, 1094, 560), None), ('diverWave', E3, (270, 318, 338, 512), None), ('rainMan', E3, (606, 444, 674, 518), None), ('ringSnake', E3, (34, 432, 124, 562), None), ('candyJelly', E3, (756, 614, 882, 698), None), ('cloudSkull', E3, (886, 64, 1280, 212), None), ('sharkFin', E3, (864, 364, 956, 416), None),
                   ]: new(n, lay(i, N, within(KEEP[n])) if n in KEEP else i, a, g)
new('gullWake', E1, (70, 516, 206, 640), None, perch)
new('ghostShip', E2, (1050, 268, 1186, 380), None, calm_sea); new('gullTwo', E3, (66, 556, 206, 640), None, perch)

# ---- 떼고, 옮기고, 물들인 이상한 점
gone = lambda n, a, t=.1, r=13: place.strange(n, swept(N, P, a, t, r), a)
gone('diverGone', (188, 318, 322, 610)); place.strange('gullGone', perch, (70, 566, 194, 640)); gone('mermaidGone', (958, 320, 1094, 584)); place.strange('shipGone', calm_sea, (1112, 304, 1198, 380)); gone('ringGone', (34, 432, 114, 558)); place.strange('cabinGone', lay(N, P, tuck(within((502, 54, 584, 148)))), (500, 52, 586, 150))
place.strange('shipBack', lay(calm_sea, flip(N, 1155), flip(ship, 1155)), (1112, 304, 1198, 380)); place.strange('chairFlip', lay(lay(N, P, wide(chair, 13)), flip(N, 471), flip(chair, 471)), (388, 454, 556, 634))
way = lay(N, P, wide(trike, 11)); place.strange('trikeRoll', [lay(way, shift(N, flat(108 * k), flat(0)), shift(trike, flat(108 * k), flat(0))) for k in steps(14)], (404, 532, 692, 696))
dry = lay(N, P, wide(boat, 11)); place.strange('boatFloat', [carried((dry * (1 - .35 * k * oval(730, 612, 28, 6, .8))[..., None]).astype(np.uint8), N, boat, 3 * np.sin(k * 7), -92 * k) for k in steps(16)], (682, 480, 776, 624))
f = N.astype(np.float32); red_ = most(*cabs); place.strange('cabinRed', dye(N, red_ * np.clip((f.max(-1) - 40) / 30, 0, 1), .13, .07, .05, 1.0), (400, 30, 880, 522))
deck = trace([(0, 722), (2560, 722), (2560, 1010), (2380, 1000), (2150, 1046), (1890, 1048), (1680, 1046), (1600, 988), (960, 988), (880, 1046), (650, 1048), (380, 1042), (250, 1052), (0, 1140)]); wet = np.clip((f[..., 2] - f[..., 0] - 3) / 12, 0, 1) * deck * (1 - np.clip(most(*cabs[4:9], ship) * 1.0, 0, 1)) * (1 - one((34, 432, 114, 558))); place.strange('seaRed', dye(N, cv2.GaussianBlur(wet.astype(np.float32), (0, 0), .8), .115, .05, .05, 1.0), (0, 356, 1280, 580))
beam = np.clip((f[..., 0] - P2[..., 0] * 0 - f[..., 2] + 34) / 60, 0, 1) * trace([(150, 600), (190, 600), (440, 560), (440, 690), (190, 640), (188, 720), (150, 720)]) * (np.abs(xx - 153) > 9); place.strange('houseRed', dye(N, cv2.GaussianBlur(beam.astype(np.float32), (0, 0), 2), .15, .06, .1, 1.0), (72, 278, 224, 366))
gloom = np.clip(1 - np.hypot(xx - 153, (yy - 236) * .9) / 130, 0, 1) ** .8; flame = tuck(oval(153, 236, 18, 26, .4)); dim = np.clip(N * np.array([.5, .54, .72]), 0, 255).astype(np.uint8); dim = lay(dim, np.clip(dim * .5, 0, 255).astype(np.uint8), flame * .8); place.strange('lampOut', lay(N, dim, (gloom * .95).astype(np.float32)), (24, 108, 284, 382))
wonders.add(place, N, P); place.finish()
nightfall(N, [(153, 236, 230), (83, 306, 60)], place.out + '/dark.webp', [(640, 420, 420), (640, 620, 420)])
