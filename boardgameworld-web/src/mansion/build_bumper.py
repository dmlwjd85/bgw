"""수상한 그림 찾기 · 범퍼카 경기장. boardgameworld-web에서: python3 src/mansion/build_bumper.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다(art-src/park/bumper).
base 평소 / plate 움직일 물건을 모두 치운 경기장 / e1~e3 이상한 점을 그려 넣은 세 장
"""
from dots import *
A, P, E1, E2, E3 = [unstar(load('art-src/park/bumper/' + n + '.webp')) for n in ('base', 'plate', 'e1', 'e2', 'e3')]; P = level(A, P); N = A
flat = lambda v: v * np.ones_like(xx); e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); one = lambda a, **k: lifted(A, P, a, **k); most = lambda *m: np.maximum.reduce(m)
wide = lambda m, n=9, w=.8: tuck(cv2.dilate((m > .3).astype(np.uint8), e(n)), w); f = N.astype(np.float32); poly = lambda pts, w=.6: tuck(polygon(pts), w)
def solid(m):
    """까만 고무 고리처럼 바닥과 빛깔이 비슷해 뚫린 속을 메운다"""
    c, _ = cv2.findContours((m > .4).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); out = np.zeros((H, W), np.uint8); cv2.drawContours(out, c, -1, 1, -1); return tuck(out, .6)
place = Place('bumper', N, more=[E1, E2, E3, (P * .5).astype(np.uint8)]); place.empty = P

# ---- 떼어 낸 물건
red = solid(one((88, 40, 446, 586), least=60)); fox = one((684, 376, 774, 434)); cone = solid(one((1154, 570, 1252, 698))); tire = solid(one((980, 594, 1086, 692))); tires = solid(one((1060, 568, 1176, 692)) * (1 - tire)); cup = one((786, 628, 884, 688)); pistol = one((648, 622, 738, 690)); fan = oval(277, 217.6, 52, 52, .03)

# ---- 늘 움직이는 것
hood = lay(N, P, wide(fox, 9)); hood = fill(hood, wide(fox, 9) * (yy > 398), 7); hood = lay(hood, P, wide(fox, 9) * (yy < 398)); place.empties['hood'] = hood
puff = np.clip(1.4 - np.hypot((xx - 742) / 30, (yy - 404) / 22), 0, .5) * 2; place.move('breath', [carried(hood, shift(N, xx * 0, cell((430 - yy) * .07 * puff * k)), shift(fox, xx * 0, cell((430 - yy) * .07 * puff * k))) for k in (-.6, .8)], (682, 374, 776, 436))
# 선풍기 날개. 철망의 살은 30도마다 같은 자리라, 여러 번 돌려 봐도 늘 어두운 곳이 살이다
hub = (277.2, 218.2); dark = (f.max(-1) < 74).astype(np.float32); wire = sum(cv2.warpAffine(dark, cv2.getRotationMatrix2D((hub[0] * K, hub[1] * K), 30 * i, 1), (W, H)) for i in range(12)) / 12; wire = tuck((wire > .5) * dark, .5); disk = oval(*hub, 47, 47, .03); blades = fill(N, wide(wire, 5) * disk, 5)
place.move('spin', [lay(lay(N, spin(blades, *hub, -np.radians(5 * i)), disk), N, most(wire, oval(*hub, 10, 10, .1)) * disk) for i in range(18)], (226, 166, 330, 272))
# 혼자 가는 빨간 차. 비운 자리와 차를 따로 담는다
bed = wide(red, 11); place.part('redHole', [P], [bed], (82, 34, 454, 592)); rx, ry, rw, rh = place.life['redHole'][0]; under = cv2.resize(red, (DW, DH), interpolation=cv2.INTER_AREA)[ry:ry + rh, rx:rx + rw] > .4; far = cv2.distanceTransform(1 - under.astype(np.uint8), cv2.DIST_L2, 5); place.mapped('redHole', np.where(under, 0, .1 + .85 * far / far.max())); place.part('red', [N], [red], (82, 34, 454, 592))

# ---- 고친 그림에서 온 이상한 점
def new(n, img, a, g=None, base=N): place.strange(n, cut_in(base, img, a), a, **({} if g is None else dict(glow=g.astype(np.float32))))
for n, i, a in [('redFace', E1, (312, 456, 440, 556)), ('blueDummy', E1, (474, 322, 592, 424)), ('fanEye', E1, (252, 194, 304, 242)), ('hornTeeth', E1, (572, 164, 636, 240)), ('bagMonster', E1, (76, 586, 226, 660)), ('helmetSkull', E1, (438, 590, 540, 694)), ('coneGnome', E1, (1150, 558, 1256, 698)), ('windowWhale', E1, (456, 250, 498, 320)), ('strawSnake', E1, (766, 626, 852, 690)), ('oilSmile', E1, (900, 640, 1010, 710)),
                #E2
                #E3
                ]: new(n, i, a)
new('foxSit', E1, (688, 326, 776, 436), None, hood)
donut = lay(lay(N, P, wide(tire, 9) * (1 - (tires > .3))), E1, solid(lifted(E1, P, (984, 594, 1090, 690)))); place.strange('tireDonut', donut, (978, 592, 1092, 692))
#EXTRA

# ---- 떼고, 옮기고, 물들인 이상한 점
gone = lambda n, a, t=.1, r=13: place.strange(n, swept(N, P, a, t, r), a)
place.strange('foxGone', hood, (682, 374, 776, 436)); gone('bagGone', (46, 588, 232, 698)); gone('sockGone', (264, 612, 384, 682)); gone('hornGone', (566, 120, 680, 246)); green = solid(one((790, 66, 1110, 598), least=60)); place.strange('greenGone', lay(N, lay(P, N, wide(cone, 3)), wide(green, 13)), (786, 60, 1112, 602))
wheel = oval(787.4, 260.4, 37, 37, .04); place.strange('lampRoll', [lay(N, spin(N, 787.4, 260.4, -2.6 * k), wheel) for k in steps(26)], (746, 220, 830, 300))
slot = lay(N, P, wide(cone, 9)); my = 634.5; place.empties['noCone'] = slot; place.strange('coneFlip', lay(slot, shift(N, xx * 0, 2 * my - 2 * yy), shift(cone, xx * 0, 2 * my - 2 * yy)), (1150, 566, 1254, 702))
track = lay(N, P, wide(tire, 9) * (1 - (tires > .3))); place.strange('tireRoll', [lay(track, shift(N, flat(float(cell(104 * k))), flat(0)), shift(tire, flat(float(cell(104 * k))), flat(0))) for k in steps(39)], (876, 592, 1090, 694))
oil = poly([(906, 676), (918, 667), (934, 662), (934, 652), (948, 648), (966, 650), (986, 648), (1012, 648), (1026, 652), (1024, 664), (1040, 668), (1062, 666), (1084, 674), (1084, 686), (1064, 694), (1046, 694), (1040, 704), (1014, 708), (988, 704), (978, 694), (950, 696), (920, 690)]); near_ = most(tire, tires, cup, cone); place.strange('oilGrow', [lay(lay(N, grow(P, (994, 678), 1 + .5 * k), grow(oil, (994, 678), 1 + .5 * k)), N, near_) for k in steps(20)], (846, 618, 1146, 720))
place.empties['noPistol'] = lay(N, P, wide(pistol, 9)); place.strange('pistolTurn', lay(place.empties['noPistol'], flip(N, 692.5), flip(pistol, 692.5)), (644, 620, 742, 692))
g_ = P.astype(np.float32); leaf = np.clip((g_[..., 1] - g_[..., 0] - 2) / 10, 0, 1) * np.clip((g_[..., 1] - g_[..., 2] + 2) / 10, 0, 1) * poly([(0, 60), (170, 128), (1112, 136), (1280, 70), (1280, 470), (1246, 456), (1246, 196), (1010, 196), (1010, 430), (190, 424), (0, 470)]) * (1 - within((366, 164, 502, 380))) * (1 - wide(most(red, green, one((436, 112, 620, 520), least=60), one((644, 114, 912, 512), least=60), one((568, 124, 678, 244)), fan), 3)); place.strange('wallPurple', dye(N, cv2.GaussianBlur(leaf.astype(np.float32), (0, 0), 1), .075, -.045, .2, .98), (0, 56, 1280, 474))
place.finish()
nightfall(N, [(787, 260, 240), (1150, 306, 130), (233, 45, 60), (297, 103, 60), (372, 140, 60), (921, 139, 60), (974, 103, 60), (1043, 45, 60)], place.out + '/dark.webp', [(640, 560, 460), (432, 250, 160)])
