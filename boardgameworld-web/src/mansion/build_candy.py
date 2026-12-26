"""수상한 그림 찾기 · 과자 가게. boardgameworld-web에서: python3 src/mansion/build_candy.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다(art-src/park/candy).
base 평소 / plate 움직일 물건을 모두 치운 가게 / e1~e3 이상한 점을 그려 넣은 세 장
"""
from dots import *
import wonders
A, P, E1, E2, E3 = [unstar(load('art-src/park/candy/' + n + '.webp')) for n in ('base', 'plate', 'e1', 'e2', 'e3')]; P = level(A, P); N = A
flat = lambda v: v * np.ones_like(xx); e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); one = lambda a, **k: lifted(A, P, a, **k); most = lambda *m: np.maximum.reduce(m)
wide = lambda m, n=9, w=.8: tuck(cv2.dilate((m > .3).astype(np.uint8), e(n)), w); f = N.astype(np.float32); poly = lambda pts, w=.6: tuck(polygon(pts), w)
def solid(m):
    c, _ = cv2.findContours((m > .4).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); out = np.zeros((H, W), np.uint8); cv2.drawContours(out, c, -1, 1, -1); return tuck(out, .6)
place = Place('candy', N, more=[E1, E2, E3, (P * .5).astype(np.uint8)]); place.empty = P

# ---- 떼어 낸 물건
hedge = one((336, 594, 440, 660)); lamp = most(poly([(520, 111), (525.4, 111), (530.4, 124), (543, 129.4), (553.6, 140.5), (555, 153), (547.5, 160.5), (543.2, 187.4), (523, 190), (501, 185.6), (495, 158.5), (490.8, 149.8), (494, 138.6), (506.6, 128.2), (515, 124)]), poly([(520.7, 25), (525, 25), (525, 120), (520.7, 120)], .4)); cake = one((508, 312, 626, 430)); pin = one((136, 604, 325, 678)); jelly = one((820, 526, 900, 588)); gifts = one((456, 516, 574, 668)); sack = one((562, 576, 684, 676))
choc = tuck(cv2.morphologyEx(((f[..., 0] - f[..., 2] > 24) & (f[..., 0] - f[..., 1] > 14) & (f.max(-1) < 178) & (within((726, 272, 794, 369)) > 0) & (np.abs(f - P).max(-1) > 24)).astype(np.uint8), cv2.MORPH_CLOSE, e(9)), .7)

milks = one((692, 540, 776, 664), least=60)

# ---- 늘 움직이는 것
den = lay(N, P, wide(hedge, 9)); puff = np.clip(1.4 - np.hypot((xx - 378) / 34, (yy - 622) / 26), 0, .5) * 2; place.move('breath', [carried(den, shift(N, xx * 0, cell((652 - yy) * .07 * puff * k)), shift(hedge, xx * 0, cell((652 - yy) * .07 * puff * k))) for k in (-.6, .8)], (330, 590, 446, 664)); place.empties['den'] = den
# 흘러내리는 초콜릿. 세로로 긴 윤기가 여덟 장에 한 번 되풀이되며 내려간다
rng = np.random.default_rng(5); tall = int(32 * K); T_ = np.tile(cv2.GaussianBlur(np.tile(rng.standard_normal((tall, W)).astype(np.float32), (3, 1)), (0, 0), sigmaX=1.7 * K / 2, sigmaY=6 * K / 2)[tall:2 * tall], (H // tall + 1, 1))[:H]; T_ /= T_.std()
def flowing(i): t = np.roll(T_, int(i * tall / 8), 0); return lay(N, np.clip(f * (1 + .1 * np.clip(t, -1.6, 2.2))[..., None], 0, 255).astype(np.uint8), choc)
place.move('flow', [flowing(i) for i in range(8)], (724, 270, 811, 373))
# 등이 있던 벽은 빈 그림에서 가져오되, 둘레의 불빛에 밝기를 맞춘다
w_ = (1 - wide(lamp, 17))[..., None] * (1 - wide(one((440, 160, 496, 226), least=60), 9))[..., None]; near_ = lambda i: cv2.GaussianBlur(i.astype(np.float32) * w_, (0, 0), 16 * K / 2) + .001; lit = np.clip(P * np.clip(near_(N) / near_(P), .6, 1.7), 0, 255).astype(np.uint8); bare = lay(N, lit, wide(lamp, 9)); place.move('swing', [lay(bare, spin(N, 522.8, 24, a), spin(lamp, 522.8, 24, a)) for a in np.linspace(-.17, .17, 13)], (440, 18, 606, 204))
dish = lay(N, P, wide(jelly, 9) * (yy < 580)); shake = lambda k: cell(k * np.clip((584 - yy) / 48, 0, 1) ** 1.3 * 3.2); place.move('wobble', [lay(dish, shift(N, shake(k), xx * 0), shift(jelly, shake(k), xx * 0)) for k in (-1, -.5, .5, 1)], (814, 522, 906, 590))

# ---- 고친 그림에서 온 이상한 점
def new(n, img, a, g=None, base=N): place.strange(n, cut_in(base, img, a), a, **({} if g is None else dict(glow=g.astype(np.float32))))
for n, i, a in [('houseFace', E1, (292, 356, 352, 428)), ('cakeHand', E1, (538, 266, 598, 348)), ('coneTongue', E1, (58, 304, 198, 442)), ('apronMan', E1, (788, 204, 902, 500)), ('doorEye', E1, (966, 224, 1056, 316)), ('cowBone', E1, (596, 182, 684, 285)), ('caseEyes', E1, (254, 460, 354, 516)),
                ('giftClaw', E1, (480, 504, 576, 586)), ('jellyFace', E1, (816, 528, 898, 590)), ('caneBones', E1, (1148, 474, 1244, 612)), ('menBite', E1, (338, 158, 396, 226)), ('lampJelly', E1, (484, 112, 562, 230)),
                ('fountSkull', E2, (732, 242, 794, 332)), ('coneSkulls', E2, (54, 228, 196, 446)), ('doorBaker', E2, (966, 224, 1056, 316)), ('macTeeth', E2, (620, 326, 720, 432)), ('scaleTeeth', E2, (938, 592, 996, 646)), ('sackFace', E2, (580, 610, 646, 664)), ('cowOut', E2, (630, 258, 684, 320)),
                ('houseWitch', E2, (308, 374, 360, 430)), ('cakeMouth', E2, (516, 344, 620, 394)), ('jarMan', E2, (310, 260, 364, 324)), ('milkGhost', E2, (728, 590, 770, 650)), ('manBone', E2, (236, 158, 290, 226)),
                ('kettleTrunk', E3, (1094, 342, 1192, 428)), ('fountOcto', E3, (690, 310, 828, 442)), ('giftBite', E3, (458, 608, 526, 668)), ('tileHand', E3, (838, 642, 966, 708)), ('jarHand', E3, (430, 260, 488, 324)), ('cowTurn', E3, (596, 182, 684, 285)),
                ('pinLegs', E3, (138, 606, 326, 686)), ('counterFace', lay(E3, N, wide(milks, 5)), (688, 468, 802, 572)), ('hatMushroom', E3, (854, 228, 932, 324)), ('antsLine', lay(E3, N, within((470, 636, 580, 671))), (474, 650, 648, 719)),
                ]: new(n, i, a)
new('hedgeUp', E1, (322, 556, 454, 664), None, den); new('hedgeCactus', E2, (330, 578, 448, 664), None, den)
# 넘어지는 우유병. 병이 제자리에서 기울다 눕고, 그다음 우유가 병 입구에서 번진다
bottle = solid(milks * poly([(741, 556), (760, 556), (762, 584), (772, 598), (772, 662), (729, 662), (729, 598), (739, 584)])); half = milks * (1 - bottle) * (xx < 716.2); no_milk = lay(lay(lay(N, P, wide(milks, 9)), flip(N, 716), flip(half, 716)), N, half); lying = solid(lifted(E3, P, (708, 604, 836, 690), least=60)); spill = lying * (1 - poly([(706, 606), (734, 604), (799, 634), (801, 654), (786, 668), (730, 662), (706, 640)])); shape_ = lying * (1 - spill)
def falling(k):
    if k < .62: v = k / .62; v = v * v * (3 - 2 * v); a = -np.radians(114) * v; go = (float(cell(6 * v)), float(cell(29 * v))); return carried(no_milk, spin(N, 750.5, 609, a), spin(bottle, 750.5, 609, a), *go)
    v = (k - .62) / .38; return lay(no_milk, E3, most(shape_, spill * oval(798, 654, 4 + 44 * v, 4 + 36 * v, .1)))
place.strange('milkFall', [falling(k) for k in steps(22)], (690, 546, 842, 692))
# 돌아서는 과자 사람 다섯. 저마다 제자리에서 옆으로 얇아졌다가 뒷모습으로 넓어진다
men = [(263, 238.5, 288.5), (314.4, 288.5, 340), (365.4, 340, 391), (415.6, 391, 441), (466, 441, 492)]; crew = one((234, 160, 496, 224)); backs = lifted(E3, P, (234, 160, 496, 224)); no_men = lay(N, P, wide(crew, 9) * (yy < 222.5))
def about(k):
    g = no_men; i, m = (N, crew) if k < .5 else (E3, backs); c = max(abs(np.cos(np.pi * k)), .1)
    for cx, x0, x1 in men: q = m * within((x0, 158, x1, 226)); go = cx + (xx - cx) / c - xx; g = lay(g, shift(i, go, xx * 0), shift(q, go, xx * 0))
    return g
place.strange('menBack', [about(k) for k in steps(20)], (234, 158, 496, 227))
hat = one((860, 228, 924, 306)) * (1 - within((780, 200, 866, 330))); place.empties['noHat'] = lay(N, P, wide(hat, 9))

# ---- 떼고, 옮기고, 물들인 이상한 점
place.strange('fountGreen', dye(N, choc, a=-.1, b=.085, keep=.1, gain=1.22, lift=.1), (724, 270, 811, 373)); place.strange('hedgeGone', den, (330, 590, 446, 664)); place.strange('coneGone', lay(N, P, tuck(within((52, 230, 206, 616)), 3)), (46, 226, 210, 620))
no_cake = lay(N, P, wide(cake, 9)); place.strange('cakeFloat', [carried(no_cake, N, cake, 0, -float(cell(74 * k))) for k in steps(20)], (506, 236, 630, 434))
no_pin = lay(N, P, wide(pin, 9)); place.strange('pinRoll', [carried(no_pin, N, pin, -float(cell(8 * k)), float(cell(38 * k))) for k in steps(16)], (122, 602, 326, 718))
place.strange('kettleGone', lay(N, P, tuck(within((1098, 340, 1184, 428)), 2)), (1092, 336, 1190, 432)); place.strange('giftGone', lay(N, P, wide(gifts, 13) * (1 - wide(sack * (xx > 564), 3))), (452, 512, 584, 672))
place.strange('manGone', lay(N, P, tuck(within((389, 160, 442.5, 224)), 1)), (386, 156, 446, 226)); top = one((650, 328, 690, 354), least=60) * poly([(652, 340), (656, 332), (669, 330), (682, 332), (687, 340), (684, 349), (669, 353), (655, 349)]); place.strange('macGone', lay(N, P, wide(top, 7) * (yy < 351)), (646, 326, 694, 356))
# 기우는 접시저울. 가로대는 기둥 뒤에서 돌고, 두 접시는 걸린 고리를 따라 오르내린다
scale = one((930, 524, 1104, 688), least=30); post = scale * within((1005.5, 524, 1021, 690)); beam = scale * poly([(955, 541), (962, 538), (988, 539), (1006, 545), (1020, 545), (1032, 543), (1048, 550), (1070, 553), (1074, 563), (1062, 566), (1040, 560), (1021, 557), (1006, 557), (985, 552), (970, 552), (958, 548)]) * (1 - post)
left = scale * within((930, 549, 996, 646)) * (1 - beam); right = scale * within((1036, 565, 1104, 664)) * (1 - beam) * (1 - within((1036, 654, 1046, 690))); no_scale = lay(N, P, wide(most(beam, left, right), 7) * (1 - post)); pivot = (1013.7, 551)
def tipped(k):
    a = np.radians(20) * k; go = lambda x, y: (float(cell((x - pivot[0]) * (np.cos(a) - 1) + (y - pivot[1]) * np.sin(a))), float(cell(-(x - pivot[0]) * np.sin(a) + (y - pivot[1]) * (np.cos(a) - 1)))); g = no_scale
    for m, hook in ((left, (963, 549)), (right, (1067, 564))): g = carried(g, N, m, *go(*hook))
    return lay(lay(g, spin(N, *pivot, a), spin(beam, *pivot, a)), N, post)
place.strange('scaleTip', [tipped(k) for k in steps(14)], (924, 518, 1110, 690))
g_ = P.astype(np.float32); pink = np.clip((g_[..., 0] - g_[..., 1] - 26) / 12, 0, 1) * np.clip((g_[..., 2] - g_[..., 1] + 16) / 8, 0, 1) * (yy < 408) * (1 - within((206, 214, 520, 330))) * (1 - within((578, 164, 702, 306))) * (1 - within((925, 170, 1094, 526))) * (1 - wide((cv2.dilate((np.abs(f - g_).max(-1) > 40).astype(np.uint8), e(3)) > 0).astype(np.float32) * (yy > 126), 5)); place.strange('wallGreen', dye(N, cv2.GaussianBlur(pink.astype(np.float32), (0, 0), 1), -.05, .012, .15, 1.02), (0, 40, 1280, 420))
wonders.add(place, N, P); place.finish()
nightfall(N, [(523, 172, 230), (757, 172, 230), (1011, 270, 110), (1140, 480, 60)], place.out + '/dark.webp', [(640, 560, 460), (640, 260, 260)])
