"""수상한 그림 찾기 · 서재. boardgameworld-web에서: python3 src/mansion/build_library.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다.
base 평소 / plate 움직일 물건을 모두 치운 방
e1 붉은 눈 올빼미·입 벌린 해골·웃는 흉상·배 없는 바다·빈 새장·의자에 앉은 사람·달의 눈·앉은 고양이·책 사이의 손
e2 비밀 문·머리 없는 흉상·깨진 등·창밖의 얼굴·날개 편 까마귀·해골 지구본·책 속의 눈·등 세운 고양이
"""
from dots import *
import wonders
N, P, E1, E2 = [corner(load('art-src/mansion/library/' + n + '.webp')) for n in ('base', 'plate', 'e1', 'e2')]; f = N.astype(np.float32)
at = lambda s, x0, y0, L: [((x - x0[0]) / s + x0[1], (y - y0[0]) / s + y0[1]) for x, y in L]                            # 확대해서 잰 자리를 원래 자리로
def shape(a, low=26, close=9, least=500): return tuck(matte(N, P, a, low, close, least) * within(a))
# ---- 떼어 낸 물건
cat = furry(N, shape((674, 606, 800, 678), 30, 7)); owl = shape((200, 20, 280, 142)) * (1 - (xx < 212) * (yy < 92)); skull = tuck(cv2.morphologyEx(((shape((36, 336, 89, 402)) > .5) & (f.max(-1) > 74)).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))))
globe = shape((848, 390, 962, 570)); bust = tuck(cv2.morphologyEx(((shape((360, 270, 456, 398)) > .5) & (f.max(-1) > 92)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((21, 21)))); books = shape((798, 604, 888, 672), 34, 7); raven = shape((1018, 340, 1090, 412), 22, 5, 200)
lamp = tuck(polygon(at(4, (930, 500), (0, 340), [(1052, 36), (1092, 36), (1093, 98), (1126, 99), (1123, 136), (1166, 186), (1184, 236), (1176, 256), (1142, 262), (1112, 306), (1133, 312), (1133, 332), (1116, 336), (1131, 352), (1130, 372), (1096, 428), (1140, 488), (1137, 510), (1003, 510), (1000, 488), (1050, 428), (1012, 372), (1012, 350), (1040, 316), (1006, 262), (964, 256), (957, 236), (974, 186), (1021, 136), (1017, 99), (1051, 98)])))
quill = polygon(at(4, (930, 500), (0, 340), [(1300, 274), (1301, 302), (1272, 372), (1228, 430), (1214, 452), (1204, 446), (1211, 398), (1230, 338), (1262, 298)])); well = polygon(at(4, (930, 500), (0, 340), [(1180, 448), (1226, 448), (1222, 470), (1246, 492), (1246, 522), (1164, 523), (1162, 492), (1186, 470)]))
u = lambda L: at(3, (1150, 1040), (570, 360), L); stick = np.maximum.reduce([polygon(u([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])) for x0, y0, x1, y1 in ((1542, 640, 1568, 778), (1627, 584, 1654, 745), (1714, 632, 1741, 780))] + [polygon(u([(x - 25, y - 22), (x + 25, y - 22), (x + 17, y - 4), (x + 26, y + 18), (x - 26, y + 18), (x - 17, y - 4)])) for x, y in ((1555, 796), (1641, 764), (1727, 796))]
    + [ink([u([(1641 + d * 86, 816), (1641 + d * 82, 842), (1641 + d * 56, 860), (1641 + d * 30, 842), (1641 + d * 12, 832)])], 4.2) for d in (-1, 1)] + [polygon(u([(1630, 784), (1652, 784), (1656, 830), (1650, 880), (1656, 920), (1650, 980), (1668, 1008), (1697, 1020), (1696, 1036), (1588, 1036), (1587, 1020), (1618, 1008), (1632, 980), (1626, 920), (1634, 880), (1626, 830)]))])
v = lambda L: at(1.9, (0, 160), (0, 200), L); ladder = tuck(np.maximum.reduce([polygon(v(L)) for L in ([(57, 32), (72, 20), (87, 26), (263, 814), (240, 822)], [(146, 56), (160, 46), (174, 52), (339, 760), (304, 771)], [(108, 137), (187, 154), (187, 168), (112, 161)], [(130, 235), (207, 242), (207, 256), (134, 252)], [(152, 330), (230, 330), (230, 343), (156, 344)],
    [(172, 425), (250, 418), (250, 432), (176, 441)], [(194, 520), (271, 505), (271, 520), (198, 536)], [(216, 610), (291, 593), (293, 608), (222, 631)], [(238, 705), (312, 679), (315, 694), (244, 728)], [(214, 764), (240, 764), (240, 800), (242, 822), (228, 834), (208, 834), (198, 818), (202, 798), (216, 790)], [(330, 724), (344, 734), (344, 750), (332, 758)])]))
chess = shape((1050, 482, 1190, 532)) * (1 - stick); tall = tuck(within((87.5, 325, 127, 400)))
desk = np.maximum(within((456, 452, 826, 545)), lamp); curtL, curtR = [shape(a, 20, 9, 2000) * (1 - desk) * (1 - w) for a, w in (((446, 60, 556, 542), (xx > 506) * (yy > 340)), ((724, 60, 842, 542), (xx < 768) * (yy > 446)))]
drapes = np.maximum(curtL, curtR); no_drape = lay(N, P, tuck(cv2.dilate(drapes, np.ones((9, 9))) * (1 - desk)))
without = lambda m, r=11: lay(N, P, tuck(cv2.dilate(m, np.ones((r, r)))))
place = Place('library', N, more=[E1, E2, (P * .5).astype(np.uint8)]); place.empty = P
only = lambda img, a: cut_in(N, img, a)

# ---- 늘 움직이는 것
FLAMES = [(1174.6, 391, 8), (1204, 374, 9), (1232, 391, 8)]; candles(place, N, FLAMES)
def breeze(t):
    p = tau * t; w = np.where(yy < 368, np.sin(np.pi * np.clip((yy - 66) / 302, 0, 1)) ** 2, np.clip((yy - 372) / 120, 0, 1) * .5); side = np.where(xx < 640, 1, -1)
    dx = cell(w * side * (4.2 * np.sin(p - yy * .013) + 2 * np.sin(2 * p - yy * .03 + xx * .05) - 2.5)).astype(np.float32); return lay(no_drape, shift(N, dx, dx * 0), shift(drapes, dx, dx * 0) * (1 - desk))
wind = [breeze(i / 10) for i in range(10)]; place.move('curtainL', wind, (446, 56, 556, 545)); place.move('curtainR', wind, (724, 56, 842, 545))
rug = without(cat); chest = np.clip(1.35 - np.hypot((xx - 740) / 52, (yy - 640) / 34), 0, .5) * 2; place.move('breath', [carried(rug, shift(N, xx * 0, cell((672 - yy) * .05 * chest * k)), shift(cat, xx * 0, cell((672 - yy) * .05 * chest * k))) for k in (-.6, .8)], (674, 600, 800, 680))
perch = without(raven, 5); place.move('raven', [lay(perch, spin(N, 1050, 398, a), spin(raven, 1050, 398, a)) for a in (.09, -.08)] + [carried(perch, N, raven, 0, -2.7)], (1014, 332, 1094, 416))

# ---- 고친 그림에서 온 이상한 점
hot = lambda i, c: (np.clip((i[..., 0].astype(np.float32) - i[..., 2] - c) / 30, 0, 1) * (i[..., 0] > 150)).astype(np.float32)
place.strange('owlRed', lay(only(E1, (236, 34, 276, 58)), np.array([255, 74, 38], np.uint8) * np.ones_like(N), np.maximum(oval(249, 45, 3.6, 3.4, .4), oval(262, 45.6, 3.4, 3.4, .4)) * (E1.max(-1) > 90)), (232, 30, 280, 62), glow=np.maximum(oval(249, 45, 3.6, 3.4, .4), oval(262, 45.6, 3.4, 3.4, .4)))
for name, img, a in [('skullOpen', E1, (36, 334, 93, 404)), ('bustSmile', E1, (388, 272, 436, 332)), ('shipGone', E1, (844, 238, 942, 350)), ('ravenGone', E1, (966, 336, 1092, 434)), ('guest', E1, (578, 326, 704, 604)), ('catSit', E1, (670, 550, 802, 682)), ('secretDoor', E2, (170, 246, 270, 628)), ('headless', E2, (356, 272, 434, 350)),
                     ('lampOut', E2, (470, 344, 586, 482)), ('ravenWings', E2, (992, 334, 1118, 416)), ('skullGlobe', E2, (856, 400, 946, 496)), ('bookEyes', E2, (604, 444, 676, 464)), ('catArch', E2, (670, 552, 802, 680))]: place.strange(name, only(img, a), a)
moon = only(E1, (668, 172, 716, 206)); place.strange('moonEye', moon, (664, 168, 720, 210), glow=hot(E1, 40) * within((668, 172, 716, 206)))
place.strange('face', only(E2, (682, 348, 744, 426)), (680, 344, 746, 428)); reach = cv2.dilate((unlike(E1, N) > .4).astype(np.uint8), np.ones((7, 7))) * within((962, 286, 1014, 324)); place.strange('hand', [lay(N, shift(E1, 56 * (1 - k) * -np.ones_like(xx), xx * 0), tuck(shift(reach.astype(np.float32), 56 * (1 - k) * -np.ones_like(xx), xx * 0) * (xx < 1012))) for k in steps(8)], (960, 284, 1016, 326))

# ---- 떼고, 옮기고, 물들인 이상한 점
cat_acts(place, N, rug, cat, (738, 674), (672, 602, 802, 680)); place.strange('catDesk', paste((N * (1 - .4 * oval(700, 466, 44, 5, .8))[..., None]).astype(np.uint8), N, cat, (738, 674), (712, 467), .62), (660, 418, 764, 474))
bare_shelf = lay(N, P, tuck(within((174, 210, 341, 650)) * np.clip(cv2.dilate((unlike(P, N) > .5).astype(np.uint8), np.ones((15, 15))), 0, 1)))
place.strange('ladderMove', [carried(bare_shelf, N, ladder, -46 * k, -13 * k) for k in steps(16)], (112, 184, 352, 656)); place.strange('ladderGone', bare_shelf, (170, 206, 346, 656))
place.strange('owlGone', without(owl), (196, 16, 284, 146)); place.strange('skullGone', without(skull), (32, 332, 96, 406)); place.strange('globeGone', lay(N, P, tuck(cv2.dilate((unlike(P, N) > .3).astype(np.uint8), np.ones((41, 41))) * within((848, 390, 962, 572)))), (844, 386, 966, 574)); place.strange('glassGone', lay(N, P, tall), (84, 322, 130, 404)); place.strange('chessGone', lay(N, P, tuck(cv2.dilate(chess, np.ones((11, 11))) * (1 - stick))), (1044, 478, 1194, 536))
no_books = without(books); place.strange('booksFloat', [carried((no_books * (1 - .45 * oval(842, 664, 42, 9, .7))[..., None]).astype(np.uint8), N, books, 0, -58 * k) for k in steps(12)], (790, 540, 894, 676))
top_book = books * (yy < 632 + (xx - 800) * .02); place.strange('booksTall', [carried(carried(N, N, books, 2, -44), N, books, 2 - 5 * (k * 2 - 1), -44 * k * 2) if k > .5 else carried(N, N, books, 2, -44 * k * 2) for k in steps(8)], (788, 506, 896, 676))
pen = lay(N, P, tuck(cv2.dilate(quill, np.ones((9, 9))) * (1 - well)))
def scribble(k): q = min(1, k * 1.6); dx, dy = 62 * q + 10 * max(0, k - .62) * np.sin(k * 60), -2 * q - 9 * np.sin(np.pi * min(1, q)); return carried(pen, N, tuck(quill), dx, dy)
place.strange('quill', [scribble(k) for k in steps(14)], (552, 392, 670, 476)); no_stick = lay(N, P, tuck(cv2.dilate(stick, np.ones((9, 9))) * (1 - chess * (xx < 1186)))); place.strange('stickFloat', [carried((no_stick * (1 - .4 * oval(1204, 514, 26, 6, .8))[..., None]).astype(np.uint8), N, tuck(stick), 0, -40 * k) for k in steps(12)], (1160, 320, 1250, 520), glow=[shift(tuck(tips(FLAMES) > .5), xx * 0, 40 * k * np.ones_like(xx)) for k in steps(12)])
canvas = within((845.5, 238.5, 924.5, 347.5)); place.strange('shipNear', [lay(N, grow(N, (884, 318), 1 + .8 * k), canvas) for k in steps(12)], (840, 234, 946, 352)); place.strange('shipFlip', lay(N, flip(N, 885), canvas), (840, 234, 946, 352))
hung = polygon([(826, 218), (944, 218), (944, 365), (826, 365)]).astype(np.float32); behind = fill(N, cv2.dilate(hung, np.ones((15, 15))), 7); place.strange('tilt', [lay(behind, spin(N, 885, 222, .13 * k), spin(hung, 885, 222, .13 * k)) for k in steps(12)], (800, 204, 972, 390))
place.strange('wallWord', [written(N, '쉿', 402, 214, 44, k, -.08) for k in steps(8)], (370, 178, 436, 250)); place.strange('crack', [carve(N, grown(crack(986, 88, 2.6, 120, 6, .42, .3) + crack(986, 88, .4, 34, 4, .4, .2), k), 1.1, .64, within((850, 60, 1000, 214))) for k in steps(10)], (850, 58, 1000, 216))
prints = [(318 + 34 * i, 709 - 9 * (i % 2), 1.0, 1.35) for i in range(6)]
place.strange('soles', [wet_steps(N, prints, k) for k in steps(12)], (300, 686, 512, 719))
mark = hand(619, 334, .8, -.1); place.strange('palm', lay(N, np.clip(N * 1.7 + 46, 0, 255).astype(np.uint8), mark * .8), (596, 300, 642, 354))
tome = polygon([(104, 431), (120, 431), (121, 506), (105, 508)]); warm = np.clip(N * np.array([2.4, 1.9, 1.0]) + np.array([70, 44, 4]), 0, 255).astype(np.uint8); halo = np.clip(1 - np.hypot((xx - 112) / 34, (yy - 470) / 60), 0, 1); place.strange('glowBook', lay(lay(N, np.clip(N * np.array([1.5, 1.3, 1.0]), 0, 255).astype(np.uint8), halo * .8), warm, tuck(tome)), (76, 404, 150, 534), glow=tome)
# ---- 창과 빛
f = P.astype(np.float32); arch = polygon([(538, 424), (538, 240), (544, 190), (560, 150), (586, 116), (618, 92), (640, 82), (664, 92), (696, 118), (720, 152), (736, 194), (742, 240), (742, 424)]); panes = arch * ((f[..., 2] > f[..., 0] * 1.12) & (f[..., 2] > 48)); panes = tuck(cv2.morphologyEx(panes.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3))), .8)
seat = tuck(polygon([(594, 470), (598, 402), (612, 390), (640, 383), (668, 390), (682, 402), (684, 470)])); glass = panes * (1 - drapes) * (1 - lamp) * (1 - seat) * (1 - quill)
wonders.add(place, N, P); place.finish(glass=glass, flames=[[round(q * .75, 1) for q in p] for p in FLAMES])
nightfall(N, [(535, 410, 330), (1204, 390, 300)], place.out + '/dark.webp', [(640, 470, 420)]); bolt(glass, (640, 300), place.out + '/flash.webp')
