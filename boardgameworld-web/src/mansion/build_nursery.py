"""수상한 그림 찾기 · 아이들 방. boardgameworld-web에서: python3 src/mansion/build_nursery.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다.
base 평소 / plate 움직일 물건을 모두 치운 방
e1 총을 겨눈 병정·이 난 곰·해골 목마·침대의 아이·분필 아이들·인형의 집 그림자·이 난 광대·줄만 남은 인형·앉은 고양이
e2 상자 속의 눈·목마 탄 아이·해골 임금·돌아앉은 곰·창밖의 노인·쓰러진 병정·벌레 먹은 사과·웃는 달·등 세운 고양이·침대 밑의 손
e3 인형의 집 눈·화난 기차·닫힌 상자·여인의 그림자·거미가 된 별·비명 지르는 집·등불 속 유령·베개 위 인형 머리·깨진 창
"""
from dots import *
import wonders
A, P, E1, E2, E3 = [unmark(load('art-src/mansion/nursery/' + n + '.webp'), -30, 0) for n in ('base', 'plate', 'e1', 'e2', 'e3')]; P = relight(A, P); N = A; one = lambda a, m=None, **k: lifted(A, P, a, only=m, **k); o_ = lambda *L: np.maximum.reduce([oval(*l, .06) for l in L]); flat = lambda v: v * np.ones_like(xx)
# ---- 떼어 낸 물건
cat = furry(A, one((726, 446, 812, 492), trim=False), 84); horse = one((160, 470, 394, 684)); king = one((1080, 148, 1182, 398)); ball = tuck(o_((853, 656.6, 22, 22))); blocks = one((708, 594, 814, 680)); board = tuck(np.maximum(polygon([(328, 247), (485, 247), (486, 366), (324, 366)]), one((322, 214, 488, 368))))
train = one((452, 616, 584, 672)) * (1 - polygon([(452, 672), (466, 668), (500, 665), (586, 650), (586, 676), (452, 676)]))
place = Place('nursery', N, more=[E1, E2, E3, (P * .5).astype(np.uint8)]); place.empty = P

# ---- 늘 움직이는 것
stars = [((582, 144, 606, 169), 594), ((600, 171, 627, 197), 613.5), ((655, 180, 681, 204), 667.5), ((675, 147, 698, 171), 686)]; stars = [(one(a, trim=False), x, a) for a, x in stars]; moon = one((622, 121.5, 664, 166)) * (yy > 121.5)
air = lay(N, P, tuck(within((580, 123.5, 700, 206)) * cv2.dilate((unlike(P, N) > .3).astype(np.uint8), np.ones((15, 15)))))
def hang(t):
    out = air
    for i, (m, x, a) in enumerate(stars): d = 3.4 * np.sin(tau * t + i * 1.7); th = [(x, 121), (x + d, a[1] + 3)]; out = lay(out, np.zeros_like(N) + np.array([60, 46, 32], np.uint8), ink([th], 1.8) * .7); out = lay(out, np.zeros_like(N) + np.array([150, 128, 96], np.uint8), ink([th], .9)); out = carried(out, N, m, d, 0)
    s = .07 * np.sin(tau * t + 1); return lay(out, spin(N, 645, 121, s), spin(moon, 645, 121, s))
place.move('mobile', [hang(i / 12) for i in range(12)], (578, 120, 702, 208))
lid = polygon([(1043.5, 382), (1082, 385), (1066, 424), (1036, 421), (1036, 400)]).astype(np.float32); puppet = one((984, 324, 1080, 420), 1 - lid); spring = np.clip((420 - yy) / 24, 0, 1); hole = lay(N, P, tuck(cv2.dilate(puppet, np.ones((11, 11))) * (1 - lid) * (yy < 400)))
def bob(v): d = cell(v * spring).astype(np.float32); return lay(hole, shift(N, d * 0, d), shift(puppet, d * 0, d))
place.move('clown', [bob(v) for v in (-2.7, -1.35, 1.35, 2.7, 4)], (980, 316, 1082, 422))
bare = lay(N, P, tuck(cv2.dilate(king, np.ones((21, 21))))); place.move('king', [lay(bare, spin(N, 1137, 155, a), spin(king, 1137, 155, a)) for a in np.linspace(-.03, .03, 7)], (1072, 146, 1190, 402))
quilt = lay(N, P, cv2.GaussianBlur(cv2.dilate(cat, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))), (0, 0), 4)); chest = np.clip(1.35 - np.hypot((xx - 782) / 34, (yy - 468) / 22), 0, .5) * 2; place.move('breath', [carried(quilt, shift(N, xx * 0, cell((490 - yy) * .07 * chest * k)), shift(cat, xx * 0, cell((490 - yy) * .07 * chest * k))) for k in (-.6, .8)], (724, 440, 814, 494))
stall = swept(N, P, (156, 466, 398, 690), .3, 13); place.move('rock', [lay(stall, spin(N, 276, 676, a), spin(horse, 276, 676, a)) for a in np.linspace(-.07, .07, 9)], (138, 452, 412, 700))

# ---- 고친 그림에서 온 이상한 점
glare = lambda img, a, c=100: cv2.dilate(((img[..., 0].astype(int) - img[..., 2] > c) & (img[..., 0] > 165)).astype(np.float32), np.ones((3, 3))) * within(a)
place.strange('soldiersAim', lay(N, E1, tuck(cv2.dilate((unlike(E1, N) > .3).astype(np.uint8), np.ones((11, 11))) * within((786, 234, 927, 305)))), (784, 232, 930, 307))
place.strange('teddyTeeth', cut_in(N, E1, (927, 246, 968, 306)), (925, 244, 970, 308), glow=glare(E1, (926, 254, 958, 270), 120)); place.strange('chestEyes', cut_in(N, E2, (930, 434, 1120, 522)), (930, 434, 1120, 522), glow=(E2.max(-1) > 170) * within((1030, 500, 1064, 512)))
place.strange('catSit', cut_in(quilt, E1, (724, 418, 818, 501)), (722, 416, 820, 503), glow=glare(E1, (742, 430, 768, 444))); place.strange('catArch', cut_in(quilt, E2, (724, 383, 818, 496)), (722, 381, 820, 498)); place.strange('houseEye', cut_in(N, E3, (66, 428, 126, 476)), (66, 428, 126, 476), glow=glare(E3, (70, 432, 122, 472), 90))
place.strange('lampGhost', cut_in(N, E3, (1168, 408, 1198, 446)), (1168, 408, 1198, 446), glow=np.maximum(glare(E3, (1170, 384, 1198, 446), 40), (E3.max(-1) > 200) * within((1170, 408, 1198, 446))))
for n, i, a in [('horseSkull', E1, (288, 468, 380, 550)), ('bedChild', E1, (456, 416, 592, 508)), ('chalkKids', E1, (340, 258, 476, 352)), ('dollShade', E1, (172, 362, 194, 410)), ('clownTeeth', E1, (1010, 340, 1046, 378)), ('kingGone', E1, (1080, 200, 1186, 404)),
                ('horseGirl', E2, (228, 434, 316, 618)), ('kingBone', E2, (1106, 250, 1156, 318)), ('teddyBack', E2, (914, 244, 972, 308)), ('windowMan', E2, (622, 288, 698, 420)), ('soldiersFall', E2, (774, 232, 918, 310)), ('ballApple', E2, (824, 624, 888, 684)), ('moonGrin', E2, (622, 122, 664, 166)), ('bedHand', E2, (708, 572, 866, 620)),
                ('trainFace', E3, (448, 620, 512, 676)), ('jackClosed', E3, (982, 322, 1116, 466)), ('shadowWoman', E3, (464, 254, 552, 412)), ('starSpider', E3, (598, 168, 630, 198)), ('chalkScream', E3, (340, 258, 430, 354)), ('pillowHead', E3, (480, 430, 576, 474)), ('windowBroken', E3, (156, 286, 178, 320))]: place.strange(n, cut_in(N, i, a), a)

# ---- 떼고, 옮기고, 물들인 이상한 점
cat_acts(place, N, quilt, cat, (770, 488), (720, 438, 818, 496)); place.strange('catTwin', paste((N * (1 - .4 * oval(502, 486, 44, 7, .8))[..., None]).astype(np.uint8), N, cat, (770, 488), (502, 488), 1), (450, 440, 552, 498))
place.strange('horseGone', stall, (154, 464, 400, 692)); place.strange('ballGone', swept(N, P, (822, 626, 886, 688), .25, 13), (820, 624, 888, 690)); place.strange('teddyGone', swept(N, P, (914, 242, 972, 304), .25, 11), (912, 240, 974, 308)); place.strange('soldierGone', swept(N, P, (837.5, 236, 864, 303), .2, 11), (835, 234, 866, 306)); place.strange('boardGone', swept(N, P, (316, 210, 492, 374), .2, 21), (314, 208, 494, 376))
place.strange('starGone', lay(N, air, within((656, 124, 683, 206)) * (1 - (xx > 674) * (yy < 174))), (654, 122, 685, 208)); no_ball = swept(N, P, (822, 626, 886, 688), .25, 13)
def roll(k): d = -120 * k; q = 26 * np.sin(k * 2.2); c = (853 + d, 656.6 + q); return lay((no_ball * (1 - .4 * oval(c[0], c[1] + 21, 18, 5, .8))[..., None]).astype(np.uint8), spin(shift(N, flat(-d), flat(-q)), *c, 5.6 * k), shift(ball, flat(-d), flat(-q)))
place.strange('ballRoll', [roll(k) for k in steps(18)], (706, 630, 884, 712)); no_blocks = swept(N, P, (704, 590, 816, 682), .25, 13)
# 나무토막마다 (보이는 모양, 다른 토막에 가려 있던 윗면, 떠오르는 폭)
BRICKS = [([(712, 645), (725, 637.5), (731, 638.5), (731.5, 646.5), (738, 648), (743.5, 649), (743.5, 658), (733, 668.5), (712, 665.5)], [(725, 637.5), (744, 641), (744, 652), (733, 647.5), (713, 645)], (-9, -14)), ([(743, 650), (751, 648.5), (770, 650), (774.5, 652), (774.5, 663), (764, 674.5), (743, 671)], [(743, 649.5), (755, 643.5), (775, 647), (775, 653), (764, 653), (744, 651)], (0, -8)), ([(778, 651), (791, 643.5), (809.5, 648), (809.5, 666), (799, 676), (778, 672)], None, (10, -18)),
    ([(730.5, 623), (742, 617.5), (747, 619), (747, 624.5), (759, 627), (759, 639), (751.5, 649), (730.5, 646)], [(742, 617.5), (759.5, 620), (759.5, 629), (751, 627), (731, 623)], (-7, -40)), ([(761, 628), (775, 620.5), (791.5, 625), (791.5, 641), (780, 652.5), (761, 648.5)], [(761, 628), (772, 620.5), (780, 622), (766, 630)], (8, -46)), ([(746, 603), (757, 597.5), (775, 600), (775.5, 620), (765, 627.5), (746, 624)], None, (0, -72))]
def lift(k):
    out = (no_blocks * (1 - .35 * k * oval(760, 670, 50, 8, .8))[..., None]).astype(np.uint8)
    for seen, cap, (dx, dy) in BRICKS:
        one_, m = N, polygon(seen)
        if cap: c = polygon(cap); one_ = lay(lay(N, np.zeros_like(N) + np.array([196, 168, 128], np.uint8), tuck(c * (1 - m))), np.zeros_like(N) + np.array([26, 18, 14], np.uint8), ink([cap + cap[:1]], 1.4) * (1 - m)); m = np.maximum(m, c)
        out = carried(out, one_, tuck(m, .5), dx * k, dy * k)
    return out
place.strange('blocksFloat', [lift(k) for k in steps(12)], (690, 520, 834, 684))
# 기차가 떠난 자리의 선로
ground = swept(N, P, (446, 612, 588, 676), .25, 9); ground = lay(ground, N, tuck(polygon([(440, 700), (440, 672), (452, 664), (466, 664), (486, 672), (500, 667), (590, 652), (590, 700)]))); top = lambda x: 664.5 - (x - 466) * .172; rail = polygon([(462, top(462)), (586, top(586)), (586, top(586) + 8.5), (480, top(480) + 8.5)])
ground = lay(ground, np.zeros_like(N) + np.array([148, 118, 78], np.uint8), tuck(rail)); ground = lay(ground, np.zeros_like(N) + np.array([84, 58, 36], np.uint8), np.maximum(ink([[(x, top(x) + 1.5), (x + 2, top(x) + 7)] for x in range(470, 586, 8)], 2), ink([[(462, top(462) + 1.4), (586, top(586) + 1.4)], [(482, top(482) + 7.2), (586, top(586) + 7.2)]], 1.4)) * tuck(rail)); ground = lay(ground, np.zeros_like(N) + np.array([30, 20, 14], np.uint8), ink([[(462, top(462)), (586, top(586))], [(482, top(482) + 8.6), (586, top(586) + 8.6)]], 1.4))
place.strange('trainRun', [carried(ground, N, train, 44 * k, -7.2 * k + 1.2 * k * k) for k in steps(14)], (446, 604, 640, 678))
wall = swept(N, P, (316, 210, 492, 374), .2, 21); place.strange('boardTilt', [lay(wall, spin(N, 407, 218, .13 * k), spin(board, 407, 218, .13 * k)) for k in steps(12)], (300, 206, 506, 392))
place.strange('wallWord', [written(N, '놀자', 1080, 178, 38, k, .05) for k in steps(8)], (1030, 144, 1130, 212)); place.strange('palm', lay(N, np.clip(N * 1.7 + 46, 0, 255).astype(np.uint8), hand(608, 330, 1.0, -.1) * within((585, 280, 632, 380)) * .8), (584, 296, 634, 360))
# ---- 창과 빛
f = A.astype(np.float32); blue = (f[..., 2] > f[..., 0] * 1.1) & (f[..., 2] > 50); glass = tuck(cv2.morphologyEx((polygon([(584, 424), (582, 260), (590, 214), (616, 186), (640, 178), (664, 186), (690, 214), (698, 260), (696, 424)]) * blue).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3))), .8) * (1 - tuck(within((600, 170, 628, 198)))) * (1 - tuck(within((655, 178, 682, 206))))
wonders.add(place, N, P); place.finish(glass=glass, flames=[])
nightfall(N, [(1183, 420, 300), (170, 400, 170), (96, 450, 90)], place.out + '/dark.webp', [(640, 560, 240), (640, 300, 220)]); bolt(glass, (640, 300), place.out + '/flash.webp')
