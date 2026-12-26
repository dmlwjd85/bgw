"""수상한 그림 찾기 · 서커스 천막. boardgameworld-web에서: python3 src/mansion/build_circus.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다(art-src/park/circus).
base 평소 / plate 움직일 물건을 모두 치운 천막
e1 등 속의 거미·대포 속의 해골·얼굴 없는 마술사·으르렁대는 사자·앉은 토끼·이가 난 고리·해골 역기·혀 내민 확성기·두꺼비·웃는 아코디언·그림자 관객
e2 장막 틈의 인형·거꾸로 매달린 해골·해골 사자·뿔 난 토끼·신발 속의 뼈·병 속의 유령·입 벌린 대포·상자의 눈·물고기 깃발·긴 바지·고리 너머의 숲
e3 토막 난 상자·사람 얼굴 사자·모자 속의 귀·웃는 등·그네 탄 인형·다리 난 아코디언·연기 손·병 속의 배·지렁이 양동이·울타리를 짚은 손·베일 쓴 여인·얼굴이 된 받침대
"""
from dots import *
import wonders
A, P0, E1, E2, E3 = [unstar(load('art-src/park/circus/' + n + '.webp')) for n in ('base', 'plate', 'e1', 'e2', 'e3')]; P = level(A, P0); N = A
flat = lambda v: v * np.ones_like(xx); e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); one = lambda a, **k: lifted(A, P, a, **k); trace = lambda pts: polygon([(x / 2, y / 2) for x, y in pts]); paint = lambda c: np.full_like(N, 1) * np.array(c, np.uint8)
glare = lambda img, a, c=100: cv2.dilate(((img[..., 0].astype(int) - img[..., 2] > c) & (img[..., 0] > 165)).astype(np.float32), np.ones((3, 3))) * within(a); wide = lambda m, n=9, w=.8: tuck(cv2.dilate((m > .3).astype(np.uint8), e(n)), w)
place = Place('circus', N, more=[E1, E2, E3, (P * .5).astype(np.uint8)]); place.empty = P

# ---- 떼어 낸 물건
globe = tuck(np.maximum.reduce([oval(250.3, 165, 55.4, 50.6, .02), within((231.4, 107, 270.6, 120)), within((232.8, 207, 269.4, 221.6)), ink([[(250, -4), (250, 95)]], 3.6), ink([[(250, 93), (237, 109)], [(250, 93), (264, 109)]], 3.8)]), .6)
bar_ = one((572, 0, 710, 272)); cannon = one((190, 338, 438, 530)); lion = one((968, 370, 1130, 460)); rabbit = one((578, 492, 698, 572)); bell = one((354, 526, 530, 616)); mega = one((426, 606, 542, 688)); squeeze = one((780, 598, 912, 694)); skates = one((244, 596, 356, 686)); bottle = one((988, 598, 1026, 674))

# ---- 늘 움직이는 것
P = lay(P, N, oval(301, 72, 13, 22, .4)); P = fill(P, oval(246, 98.5, 12, 15.5, .1), 9)      # 빈 바탕에만 그려진 전구 둘
w = (1 - (wide(globe, 25) > .02)) * within((150, 40, 352, 276)) * (1 - oval(246, 94, 16, 24)); soft = lambda i: cv2.GaussianBlur(i, (0, 0), 30); glow_ = np.dstack([(soft(N[..., c] * w) + .5) / (soft(P[..., c] * w) + .5) for c in range(3)]); warm = np.clip(P * glow_, 0, 255).astype(np.uint8); empty = lay(N, warm, wide(globe, 13, 1.6)); place.move('swing', [lay(empty, spin(N, 250, -46, a), spin(globe, 250, -46, a)) for a in np.linspace(-.2, .2, 13)], (136, 0, 366, 232))
air = lay(N, P, wide(bar_, 9)); place.move('trapeze', [lay(air, spin(N, 641, -170, a), spin(bar_, 641, -170, a)) for a in np.linspace(-.12, .12, 13)], (516, 0, 766, 286))
stand = lay(N, P, cv2.GaussianBlur(cv2.dilate(rabbit, e(15)), (0, 0), 2)); puff = np.clip(1.4 - np.hypot((xx - 656) / 34, (yy - 536) / 26), 0, .5) * 2; place.move('breath', [carried(stand, shift(N, xx * 0, cell((566 - yy) * .075 * puff * k)), shift(rabbit, xx * 0, cell((566 - yy) * .075 * puff * k))) for k in (-.6, .8)], (576, 488, 700, 574))
den = swept(N, P, (966, 336, 1140, 462), .1, 9); hull = cv2.morphologyEx((lion > .5).astype(np.uint8), cv2.MORPH_CLOSE, e(31)).astype(np.float32); bars = tuck(np.clip(hull - (lion > .5), 0, 1), .5); side = np.clip(1.4 - np.hypot((xx - 1080) / 40, (yy - 420) / 30), 0, .5) * 2
place.move('snore', [lay(lay(den, shift(N, xx * 0, cell((452 - yy) * .06 * side * k)), shift(cv2.morphologyEx(lion, cv2.MORPH_CLOSE, e(31)), xx * 0, cell((452 - yy) * .06 * side * k))), N, bars) for k in (-.6, .8)], (966, 366, 1134, 462))
left = 786; bare = lay(N, P, wide(squeeze, 9)); place.move('squeeze', [lay(bare, shift(N, flat(0) + left + (xx - left) / v - xx, flat(0)), shift(squeeze, flat(0) + left + (xx - left) / v - xx, flat(0))) for v in np.linspace(.84, 1.16, 9)], (778, 596, 936, 696))

# ---- 고친 그림에서 온 이상한 점
def new(n, img, a, g=None, base=N): place.strange(n, cut_in(base, img, a), a, **({} if g is None else dict(glow=g.astype(np.float32))))
for n, i, a, g in [('lanternSpider', E1, (194, 122, 308, 212), None), ('cannonBone', E1, (364, 324, 442, 410), None), ('cabinetMan', E1, (30, 276, 230, 558), None), ('hoopTeeth', E1, (740, 308, 860, 462), None), ('barSkull', E1, (352, 520, 534, 618), None), ('megaTongue', E1, (484, 640, 556, 694), None), ('toad', E1, (882, 498, 948, 560), None), ('accFace', E1, (818, 602, 910, 692), None), ('benchShades', E1, (430, 368, 544, 462), None),
                   ('trapezeBone', E2, (570, 64, 712, 302), None), ('skateBones', E2, (238, 508, 358, 690), None), ('bottleGhost', E2, (986, 596, 1028, 676), None), ('cannonMouth', E2, (364, 330, 442, 412), None), ('cabinetEyes', E2, (30, 276, 192, 556), None), ('stiltPants', E2, (1158, 274, 1256, 594), None), ('hoopForest', E2, (740, 308, 860, 462), None), ('curtainFace', E2, (556, 288, 726, 472), None),
                   ('cabinetCut', E3, (30, 276, 202, 558), None), ('lanternFace', E3, (194, 122, 308, 214), None), ('trapezeDoll', E3, (570, 166, 712, 294), None), ('megaSmoke', E3, (482, 566, 558, 686), None), ('bottleShip', E3, (986, 596, 1028, 676), None), ('wormBucket', E3, (874, 518, 972, 602), None), ('ringHands', E3, (100, 640, 262, 720), None), ('veilLady', E3, (446, 360, 538, 502), None), ('podiumFace', E3, (600, 576, 686, 636), None)]: new(n, i, a, g)
new('lionRoar', E1, (966, 336, 1140, 462), None, den); new('rabbitSit', E1, (580, 448, 700, 574), None, stand)
new('lionBone', E2, (966, 366, 1140, 462), None, den); new('lionMan', E3, (966, 336, 1140, 462), None, den); new('rabbitHorn', E2, (568, 480, 700, 574), None, stand); new('hatEars', E3, (572, 468, 700, 574), None, stand); new('accLegs', E3, (758, 594, 930, 714), None, bare)
# 물고기 뼈로 바뀐 깃발. 해골이 매달려 가려진 가운데 세 자리는 옆의 물고기를 옮겨 온다
fish = cut_in(cut_in(N, E2, (404, 108, 576, 216)), E2, (700, 108, 1184, 204)); clean = lambda x, y: fill(fish, tuck(trace([(x * 2 - 33, y * 2 + 1), (x * 2 + 33, y * 2 + 1), (x * 2 + 2, y * 2 + 78)]), .5), 7)
one_ = fill(N, tuck(trace([(1108, 326), (1170, 330), (1144, 398)]), .5), 7); bone = tuck(cv2.morphologyEx((np.abs(E2.astype(int) - one_).max(-1) > 34).astype(np.uint8), cv2.MORPH_CLOSE, e(3)) * within((560, 157, 581, 212)), .5)
for x, y in ((607.6, 165.6), (641.4, 166), (676.4, 165.4)): fish = clean(x, y)
for x, y in ((609, 165.6), (641.4, 166), (674, 165.4)): fish = lay(fish, shift(E2, flat(570 - x), flat(163.4 - y)), shift(bone, flat(570 - x), flat(163.4 - y)))
place.strange('flagFish', fish, (404, 108, 1184, 216))

# ---- 떼고, 옮기고, 물들인 이상한 점
place.strange('lionGone', den, (966, 366, 1134, 462)); place.strange('cannonGone', swept(N, P, (186, 334, 442, 534), .12, 15), (186, 334, 442, 534)); place.strange('rabbitGone', stand, (576, 488, 700, 574)); place.strange('hoopGone', swept(N, P, (736, 306, 862, 594), .12, 13), (736, 306, 862, 594))
dim = np.clip(N * np.array([.4, .4, .46]), 0, 255).astype(np.uint8); away = np.clip(1.25 - np.hypot(xx - 250, yy - 165) / 190, 0, 1) ** .6; dusk = lay(N, np.clip(P * .82, 0, 255).astype(np.uint8), away * (yy < 280) * edge(280 - yy, 0, 40)); place.strange('lanternOut', lay(lay(dusk, N, globe * (yy <= 92)), dim, globe * (yy > 92)), (96, 0, 412, 282))
coal = N.astype(np.float32); coal = np.where(coal.mean(-1, keepdims=True) < 90, coal * .4, np.clip((coal - 130) * .3 + 34, 8, 255)); red = np.clip((N[..., 0].astype(np.float32) - N[..., 1] - 30) / 40, 0, 1) * within((578, 494, 640, 536)); place.strange('rabbitBlack', lay(stand, coal.astype(np.uint8), tuck(cv2.dilate(rabbit, e(3)))), (576, 488, 700, 574))
veil = np.clip((N[..., 2].astype(np.float32) - N[..., 0] + 2) / 8, 0, 1) * trace([(1118, 930), (1122, 680), (1160, 620), (1230, 596), (1290, 592), (1370, 604), (1420, 640), (1440, 690), (1440, 930)]); veil = tuck(cv2.morphologyEx((veil > .4).astype(np.uint8), cv2.MORPH_CLOSE, e(41)), .8); place.strange('curtainRed', dye(N, veil, .11, .055, .1, 1.12), (556, 290, 724, 470))
sand = lay(N, P, wide(bell, 11)); place.strange('barFloat', [carried((sand * (1 - .3 * k * np.maximum(oval(390, 606, 30, 7, .8), oval(502, 576, 24, 6, .8)))[..., None]).astype(np.uint8), N, bell, 0, -58 * k + 2 * np.sin(k * 9)) for k in steps(14)], (350, 462, 534, 620))
track = lay(N, P, wide(skates, 11)); place.strange('skateRoll', [carried(track, N, skates, 72 * k, 0) for k in steps(16)], (240, 592, 432, 690))
place.strange('bottleFlip', lay(lay(N, P, wide(bottle, 11)), shift(N, xx * 0, 2 * 636 - 2 * yy), shift(bottle, xx * 0, 2 * 636 - 2 * yy)), (984, 596, 1032, 678)); place.strange('megaFlip', lay(lay(N, P, wide(mega, 11)), flip(N, 484), flip(mega, 484)), (424, 604, 546, 690))
place.strange('flagGone', lay(N, shift(N, flat(0), flat(35)), tuck(trace([(1252, 334), (1312, 334), (1284, 406)]), .6)), (620, 164, 662, 206)); place.strange('starGone', lay(N, shift(P, flat(40), flat(-2.4)), oval(457.6, 527.4, 14, 13.4, .16)), (440, 510, 476, 546))
wonders.add(place, N, P); place.finish()
nightfall(N, [(250, 165, 330), (74, 116, 70), (165, 116, 70), (442, 84, 60), (494, 74, 60), (549, 46, 60)], place.out + '/dark.webp', [(640, 600, 460)])
