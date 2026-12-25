"""수상한 그림 찾기 · 회전목마. boardgameworld-web에서: python3 src/mansion/build_carousel.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다(art-src/park/carousel).
base 평소 / plate 움직일 물건을 모두 치운 광장
e1 해골 말·붉은 눈의 말·이 난 광대·이 난 곰·손 든 점쟁이·앉은 고양이·거울 속 얼굴·매표소의 여인·부엉이·금붕어
e2 해골 달·말 탄 아이·눈알 팝콘·돌아앉은 토끼·해골 지휘자·웅덩이의 손·신발 속의 뼈·등 세운 고양이·쉿 하는 광대·매표소의 유령
e3 물고기 꼬리 말·혀 내민 아이스크림·이 난 물고기·뱀이 된 코·나무 얼굴·오르간 입·그림자 사람·의자 밑의 손·관람차의 해골·이 드러낸 말
"""
from carousel_horses import *
A, P, E1, E2, E3 = [unstar(load('art-src/park/carousel/' + n + '.webp')) for n in ('base', 'plate', 'e1', 'e2', 'e3')]; b = box(1094, 692, 1168, 720); line = cv2.morphologyEx(cv2.cvtColor(A[b], cv2.COLOR_RGB2GRAY), cv2.MORPH_BLACKHAT, np.ones((13, 13), np.uint8)) > 16; A = A.copy(); A[b] = cv2.inpaint(A[b], cv2.dilate(line.astype(np.uint8), np.ones((5, 5), np.uint8)), 5, cv2.INPAINT_TELEA)      # 서명처럼 보이는 풀 선
P = relight(A, P); M = horses(A, P); N, F = empty(A, P, M)
flat = lambda v: v * np.ones_like(xx); e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); diff = lambda a, b, t=26: (np.abs(a.astype(int) - b).max(-1) > t).astype(np.uint8); one = lambda a, m=None, **k: lifted(A, P, a, only=m, **k)
glare = lambda img, a, c=100: cv2.dilate(((img[..., 0].astype(int) - img[..., 2] > c) & (img[..., 0] > 165)).astype(np.float32), np.ones((3, 3))) * within(a)
place = Place('carousel', A, more=[E1, E2, E3, (P * .5).astype(np.uint8)]); place.empty = P; place.B = shrink(N, DW, DH); place.base = N; place.I = tidy(index(place.B, place.pal), place.pal)

# ---- 말. 바탕에서 떼어 내 봉을 따라 오르내린다
def whole(img, a, m, least=60, t=26):
    """고친 그림에서 말의 새 모양. m 안은 늘 말이고, 그 밖은 빈 광장과 다른 칸만"""
    d = cv2.morphologyEx(diff(img, P, t) * within(a).astype(np.uint8), cv2.MORPH_OPEN, e(3)); d = cv2.morphologyEx(np.maximum(d, (m > .5).astype(np.uint8)), cv2.MORPH_CLOSE, e(5)); n, lab_, st, _ = cv2.connectedComponentsWithStats(d); return tuck(np.isin(lab_, [i for i in range(1, n) if st[i, 4] > least]), .5) * (1 - poles)
AREA = dict(white=(376, 384, 432, 504), black=(430, 384, 554, 524), brown=(556, 390, 708, 536), grey=(710, 384, 840, 532), cream=(834, 386, 902, 506))
for k in ('white', 'black', 'brown', 'grey', 'cream'): place.part(k, [A], [M[k]], AREA[k])
none = np.zeros((H, W), np.float32)
place.morph('horseBone', A, M['white'], E1, whole(E1, AREA['white'], none), AREA['white'])
place.morph('horseStare', A, M['black'], E1, whole(E1, (516, 384, 554, 440), M['black']), AREA['black'], glare(E1, (522, 402, 546, 416), 110))
legs = within((710, 432, 786, 532)); place.morph('horseTail', A, M['grey'], E3, whole(E3, (712, 426, 786, 532), M['grey'] * (1 - legs) * (1 - polygon([(710, 384), (752, 384), (752, 430), (710, 432)]))) * (1 - within((700, 524, 800, 540))), (708, 384, 840, 536))
place.morph('horseScream', A, M['cream'], E3, whole(E3, (856, 386, 908, 436), M['cream'] * (1 - polygon([(866, 386), (908, 386), (908, 432), (884, 432), (872, 420)]))), (834, 384, 910, 506))
girl = cv2.morphologyEx(diff(E2, A, 24) * (within((600, 384, 656, 484)) * (1 - within((634.5, 370, 672, 402)))).astype(np.uint8), cv2.MORPH_CLOSE, e(9)); girl = tuck(girl, .8); place.part('horseGirl', [spin(E2, 634, 462, 0, v) for v in np.linspace(0, 1, 21)[1:]], [spin(girl, 634, 462, 0, v) for v in np.linspace(0, 1, 21)[1:]], (598, 382, 658, 486)); place.part('creamGone', [spin(A, 872, 502, 0, v) for v in np.linspace(1, 0, 23)[1:-1]], [spin(M['cream'], 872, 502, 0, v) for v in np.linspace(1, 0, 23)[1:-1]], AREA['cream'])

# ---- 늘 움직이는 것
knot = (328, 548); balls = tuck(cv2.morphologyEx(diff(A, P, 24) * polygon([(280, 366), (372, 366), (372, 462), (336, 552), (322, 552), (308, 470), (280, 462)]).astype(np.uint8), cv2.MORPH_CLOSE, e(5)), .6); bare = lay(N, P, tuck(cv2.dilate(balls, e(7)), .8))
place.move('balloons', [lay(bare, spin(A, *knot, a), spin(balls, *knot, a)) for a in np.linspace(-.05, .05, 9)], (270, 360, 384, 556))
cat = furry(A, one((228, 556, 342, 614), trim=False), 84) * (1 - within((324, 540, 345, 566))); quilt = lay(N, P, cv2.GaussianBlur(cv2.dilate(cat, e(19)), (0, 0), 3) * (1 - within((320, 530, 345, 562))))
chest = np.clip(1.35 - np.hypot((xx - 268) / 32, (yy - 582) / 24), 0, .5) * 2; place.move('breath', [carried(quilt, shift(N, xx * 0, cell((608 - yy) * .07 * chest * k)), shift(cat, xx * 0, cell((608 - yy) * .07 * chest * k))) for k in (-.6, .8)], (228, 552, 342, 616))
arms = tuck(cv2.morphologyEx(diff(A, P, 24) * within((608, 368, 674, 416)).astype(np.uint8), cv2.MORPH_CLOSE, e(5)), .6) * (1 - within((642.5, 360, 648.8, 420))) * (1 - (F > 0)); stand = lay(N, P, tuck(cv2.dilate(arms, e(7)), .8) * (1 - (F > 0)))
def wave_arms(a):
    out = stand
    for side in (within((600, 360, 631, 420)), within((648.8, 360, 680, 420))): c = (630, 397) if side[0:800, :1262].any() and side[760, 1240] else (650, 393); s = a if c[0] < 640 else -a; out = lay(out, spin(A, *c, s), spin(arms * side, *c, s))
    return lay(out, A, arms * within((631, 360, 648.8, 420)))
place.move('conductor', [wave_arms(a) for a in np.linspace(-.22, .22, 7)], (604, 362, 678, 418))
pool = polygon([(322, 679), (348, 665), (382, 661), (388, 654), (412, 651), (448, 654), (482, 659), (494, 664), (521, 669), (519, 677), (489, 680), (476, 686), (442, 691), (396, 691), (371, 684), (340, 682)]); pool = tuck(cv2.erode(pool, e(7)), 1)
place.move('ripple', [lay(N, shift(N, 1.5 * np.sin(yy * .55 + tau * i / 6) * pool, xx * 0), pool) for i in range(6)], (318, 648, 524, 694))

# ---- 고친 그림에서 온 이상한 점
for n, i, a, g in [('boothLady', E1, (84, 380, 146, 474), None), ('tellerRise', E1, (186, 376, 270, 468), glare(E1, (212, 398, 248, 412), 90)), ('mirrorFace', E1, (600, 194, 682, 240), None), ('clownTeeth', E1, (1072, 356, 1114, 404), None), ('bearTeeth', E1, (1150, 382, 1188, 414), glare(E1, (1156, 388, 1182, 402), 110)), ('crowOwl', E1, (1070, 26, 1152, 102), glare(E1, (1090, 38, 1114, 56), 110)), ('bowlGold', E1, (1206, 456, 1254, 500), None),
                   ('moonSkull', E2, (404, 38, 502, 138), None), ('popEyes', E2, (924, 498, 1048, 548), None), ('rabbitBack', E2, (1166, 356, 1228, 466), None), ('boothGhost', E2, (86, 392, 146, 472), (E2.max(-1) > 200) * within((96, 398, 140, 464))), ('shoeBone', E2, (704, 580, 744, 638), None), ('puddleHand', E2, (318, 592, 524, 700), (E2.min(-1) > 176) * within((410, 596, 470, 676))), ('clownHush', E2, (994, 370, 1136, 454), None),
                   ('coneTongue', E3, (800, 630, 876, 686), None), ('elephantSnake', E3, (1194, 398, 1240, 428), None), ('bowlFish', E3, (1206, 456, 1254, 500), None), ('benchHand', E3, (138, 604, 368, 692), None), ('wheelBone', E3, (92, 214, 146, 270), None), ('shadowMan', E3, (918, 352, 974, 514), (E3.min(-1) > 170) * within((934, 374, 950, 386)))]: place.strange(n, cut_in(N, i, a), a, **({} if g is None else dict(glow=g.astype(np.float32))))
place.strange('catSit', cut_in(quilt, E1, (228, 518, 342, 616)), (226, 516, 344, 618), glow=glare(E1, (278, 530, 304, 546), 80)); place.strange('catArch', cut_in(quilt, E2, (222, 496, 344, 616)), (220, 494, 346, 618), glow=glare(E2, (300, 556, 326, 572), 60))
skull = tuck(within((630.5, 372, 642.6, 389.5)), .6); place.strange('conductorBone', lay(N, E2, skull), (626, 370, 646, 392))
mouthy = cv2.inpaint(E3[box(590, 396, 680, 456)], F[box(590, 396, 680, 456)], 9, cv2.INPAINT_TELEA); W3 = E3.copy(); W3[box(590, 396, 680, 456)] = mouthy; lips = cv2.dilate(diff(E3, A, 26) * within((602, 400, 664, 446)).astype(np.uint8), e(7)); lips = np.maximum(lips, cv2.dilate(lips, e(31)) & (F > 0).astype(np.uint8)) * (1 - within((642.5, 390, 648.8, 460))); place.strange('organTeeth', lay(N, W3, tuck(lips, .8)), (598, 398, 678, 456))
bark = tuck(polygon([(12, 168), (50, 166), (54, 176), (49, 204), (45, 214), (40, 226), (37, 238), (10, 238), (13, 204)]), 5) * polygon([(0, 150), (56, 150), (54, 178), (49.5, 204), (45, 214), (40, 228), (36, 250), (0, 250)]); place.strange('treeFace', lay(N, E3, bark), (4, 158, 60, 246))

# ---- 떼고, 옮기고, 물들인 이상한 점
place.strange('clownGone', swept(N, P, (992, 318, 1140, 598), .25, 13), (990, 316, 1146, 600)); place.strange('crowGone', swept(N, P, (1070, 28, 1152, 100), .2, 11), (1068, 26, 1154, 102)); foot = (290, 606)
place.strange('catGone', quilt, (228, 552, 342, 616)); place.strange('catFloat', [carried((quilt * (1 - .45 * k * oval(290, 598, 44, 8, .7))[..., None]).astype(np.uint8), N, cat, 0, -56 * k) for k in steps(12)], (226, 498, 344, 618))
f = dye(N, cat, .004, .012, 0, 1).astype(np.float32); f = np.where(f.mean(-1, keepdims=True) < 22, f + 40, 118 + f * 1.5); place.strange('catWhite', lay(quilt, np.clip(f * np.array([1, .97, .93]), 0, 255).astype(np.uint8), tuck(cv2.erode(cat, e(11)))), (228, 552, 342, 616))
disc = oval(453, 89.5, 43, 43, .04); halo = np.clip(1 - np.hypot(xx - 453, yy - 89.5) / 92, 0, 1) ** 1.3; warm = lambda m: np.clip(N * m + np.array([70, 0, 0]) * halo[..., None], 0, 255).astype(np.uint8); red = lay(warm(np.array([.9, .5, .46])), warm(np.array([.7, .24, .18])), disc); place.strange('moonRed', lay(N, red, np.maximum(disc, halo * .9).astype(np.float32)), (360, 0, 546, 184), glow=disc)
tent = xx > 466 + (182 - yy) * 1.52; hole = (oval(453, 89.5, 84, 84, .02) > .5) | ((tent | (yy > 156)) & within((386, 0, 700, 240)).astype(bool)); s4 = cv2.resize(N, (640, 360), interpolation=cv2.INTER_AREA); sky = cv2.resize(cv2.GaussianBlur(cv2.inpaint(s4, cv2.resize(hole.astype(np.uint8), (640, 360), interpolation=cv2.INTER_NEAREST), 12, cv2.INPAINT_TELEA), (0, 0), 3), (W, H), interpolation=cv2.INTER_CUBIC); src = shift(N, flat(404), flat(0)); grain = np.clip(src.astype(np.float32) - cv2.GaussianBlur(src, (0, 0), 14), -9, 9)      # 오른쪽 하늘의 붓결을 빌린다
place.strange('moonGone', lay(N, np.clip(sky + grain * .8, 0, 255).astype(np.uint8), tuck(oval(453, 89.5, 80, 80, .28), 2) * (1 - tuck(xx > 472 + (182 - yy) * 1.52, 1))), (360, 0, 546, 184))
place.strange('puddleRed', dye(N, pool, .10, .045, .1, .95), (318, 648, 524, 694)); flame = tuck(oval(1021.5, 482, 13, 20, .3)); place.strange('lampGreen', dye(N, flame, -.12, .035, .1, 1), (1002, 456, 1042, 508), glow=flame > .4)
place.strange('signWord', [written(N, '어서 와', 1189, 319, 30, k, .02) for k in steps(8)], (1134, 294, 1254, 344))
shoe = one((708, 618, 770, 660)); bare_ground = swept(N, P, (706, 616, 772, 662), .22, 11); place.strange('shoeWalk', [carried((bare_ground * (1 - .3 * oval(738 - 104 * k, 653, 26, 5, .8))[..., None]).astype(np.uint8), N, shoe, -104 * k, 6 * k - 5 * abs(np.sin(k * np.pi * 4))) for k in steps(16)], (600, 606, 772, 668))
# 풍선: 파란 풍선만 다룬다. 떠난 자리에는 뒤에 있던 노란 풍선을 이어 그린다
blue = tuck(polygon([(347 + 19.6 * np.cos(t), 427.5 + (24 if np.sin(t) > 0 else 23.4) * np.sin(t)) for t in np.linspace(0, tau, 60)] ), .5); tail = tuck(polygon([(338, 449), (346, 449), (344, 458), (336, 458)]) * diff(A, P, 24), .5); blue = np.maximum(blue, tail); yellow = polygon([(327.6 + 19.4 * np.cos(t), 391 + 23.6 * np.sin(t)) for t in np.linspace(0, tau, 60)])
gone = lay(N, P, tuck(cv2.dilate(blue, e(7)), .8)); hid = ((yellow > .5) & (cv2.dilate(blue, e(9)) > .3)).astype(np.uint8); b = box(290, 360, 380, 460); body = np.where(yellow[..., None] > .5, N, 0)[b]; near = cv2.inpaint(N[b], (cv2.dilate(blue, e(11)) > .1).astype(np.uint8)[b], 9, cv2.INPAINT_TELEA); G = gone.copy(); G[b] = lay(gone[b], near, tuck(hid)[b]); rim = [(327.6 + 19.2 * np.cos(t), 391 + 23.4 * np.sin(t)) for t in np.linspace(0, tau, 60)]; G = lay(G, np.zeros_like(N) + np.array([24, 20, 14], np.uint8), ink([rim], 1.5) * tuck(cv2.dilate(hid, e(5))))
way = lambda k: (30 * min(1, k * 2.6) - 74 * max(0, k - .42) ** .9 / .58 + 3 * np.sin(k * 9), -186 * k ** 1.1); place.strange('balloonFly', [carried(G, N, blue, *way(k)) for k in steps(20)], (276, 206, 400, 462)); place.strange('balloonBlack', dye(N, tuck(cv2.erode(blue, e(5))), 0, 0, .12, .34), (322, 398, 372, 460))
LEFT = [(198, 281), (243, 306), (319, 338), (376, 361), (435, 381), (494, 396), (549, 407), (610, 417), (660, 424)]
def dim(k):
    out = N
    for i, (x, y) in enumerate(LEFT):
        v = np.clip(k * 9 - i, 0, 1)
        if v: g = tuck(oval(x / 2, y / 2, 11, 12, .9)) * v; g2 = tuck(oval(x / 2, y / 2, 5.4, 7.4, .3)) * v; out = lay(out, np.clip(out * .8, 0, 255).astype(np.uint8), g * .6); out = dye(out, g2, 0, -.01, .1, .5)
    return out
place.strange('bulbsOut', [dim(k) for k in steps(9)], (84, 126, 344, 226))

# ---- 지붕의 전구 자리를 찾아 게임에 알려 준다(돌아가며 반짝이게)
g = A.astype(np.float32); spark = ((g[..., 0] > 222) & (g[..., 1] > 186) & (g[..., 2] > 100) & (within((328, 176, 952, 368)) > 0)).astype(np.uint8); n, _, st, c = cv2.connectedComponentsWithStats(cv2.morphologyEx(spark, cv2.MORPH_OPEN, e(3))); lights = sorted((round(float(x) / 2, 1), round(float(y) / 2, 1)) for (x, y), q in zip(c[1:], st[1:]) if 10 < q[4] < 300)
print('전구', len(lights)); place.finish(bulbs=[v for p in lights for v in p])
nightfall(A, [(640, 330, 340), (84, 440, 150), (1040, 92, 190), (1000, 500, 170)], place.out + '/dark.webp', [(453, 89, 150), (430, 670, 110), (640, 640, 320)])
for k, n in (('N', N), ('gone', G)): Image.fromarray(n).save(f'/tmp/car_{k}.png')
