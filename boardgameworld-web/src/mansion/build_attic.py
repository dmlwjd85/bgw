"""수상한 그림 찾기 · 다락방. boardgameworld-web에서: python3 src/mansion/build_attic.py
새로 받은 원화는 없다. 장면은 attic_scene.py가 다른 방의 원화를 오려 짜고, 이상한 모습도 다른 방의 고친 그림에서 가져온다."""
from attic_scene import *
import wonders
G = stage(); N = G.N; flat = lambda v: v * np.ones_like(xx); place = Place('attic', N, more=[G.shot({'bear': dict(part='bearTeeth'), 'ball': dict(part='eyeball', size=1.6, dy=-24), 'soldiers': dict(part='fallen')}, (490, 380, 760, 712)), (shell() * .5).astype(np.uint8)])
place.fine = True
def put(name, frames, area, **k): place.strange(name, [G.shot(c, area) for c in (frames if isinstance(frames, list) else [frames])], area, **k)
swap = lambda who, *parts, **k: [{who: dict(part=p, **k)} for p in parts]; put3 = lambda layer, *things: {'+' + layer: list(things)}

# ---- 늘 움직이는 것
move = lambda name, frames, area: place.move(name, [G.shot(c, area) for c in frames], area)
move('lamp', [{'lantern': dict(turn=a)} for a in np.linspace(-.028, .028, 9)], (600, 98, 680, 300)); move('swing', [{'lantern': dict(turn=a)} for a in np.linspace(-.3, .3, 15)], (560, 98, 720, 300))
move('king', [{'king': dict(turn=a)} for a in np.linspace(-.032, .032, 7)], (940, 160, 1056, 396)); move('rock', [{'chair': dict(turn=a)} for a in np.linspace(-.07, .07, 9)], (54, 424, 296, 712)); move('owl', swap('owl', 'owlShut', 'owlTurn'), (364, 36, 442, 142)); move('breath', swap('cat', 'breath0', 'breath1'), (872, 518, 998, 592))
c = (1160 + (1147.8 - 1146) * 1.06, 706 + (509 - 700) * 1.06)
def record(a):
    m = np.zeros((H, W), np.float32)
    for i in range(3): b = a + i * tau / 3; m = np.maximum(m, ink([[(c[0] + np.cos(b) * u * 34, c[1] + np.sin(b) * u * 8) for u in (.5, .9)]], 2.2) * .2); m = np.maximum(m, ink([[(c[0] + np.cos(b) * u * 34, c[1] + np.sin(b) * u * 8) for u in (.1, .3)]], 1.4) * .5)
    return lay(N, np.zeros_like(N) + np.array([208, 184, 150], np.uint8), m)
place.move('record', [record(i / 6 * tau / 3) for i in range(6)], (1118, 490, 1206, 518))

# ---- 쉬움
place.strange('sheetMan', wonders.billow(N, [G.shot(c, (796, 418, 1048, 690)) for c in swap('arm', 'sheet0', 'sheet1', 'sheet2')], (786, 408, 1058, 700)), (786, 408, 1058, 700)); put('globeSkull', swap('globe', 'skullGlobe'), (504, 402, 632, 586)); put('trunkHand', swap('trunk', 'trunkOpen'), (568, 566, 772, 704)); put('kingGone', swap('king', 'bar'), (946, 160, 1050, 396)); put('bustless', swap('bust', 'bustless'), (872, 270, 972, 404))
put('catSit', swap('cat', 'catSit', dy=4), (872, 446, 1004, 598)); put('catGone', {'cat': None}, (872, 516, 1000, 596)); put('horseGone', {'horse': None}, (276, 452, 516, 690)); put('girlOut', swap('girl', 'girlOut'), (338, 386, 470, 538))
put('hornHand', [put3('gram', ('hand', (1146, 432), dict(size=v, shade=(-3, 6, 4, .4)), None)) for v in np.linspace(.1, 1.3, 24)], (1060, 392, 1160, 476)); put('shadowMan', put3('shell', ('man', (842, 532), dict(size=1.28), None)), (776, 250, 906, 536))
def ghost(E, B, a, to, layer='end', **k): f, m = glow_from(E, B, a, to, **k); return {layer: [f]}, m
g, m = ghost(art('kitchen', 'e3'), art('kitchen', 'base'), (688, 360, 806, 620), (704, 612), size=.66, gain=.78); put('trunkGhost', g, (656, 430, 756, 622), glow=m)
# ---- 보통
put('dollTurn', swap('chair', 'doll0', 'doll1', 'doll2'), (62, 438, 288, 712)); put('kingBone', swap('king', 'kingBone'), (946, 160, 1050, 396)); put('twinBoy', swap('girl', 'boy'), (338, 386, 470, 538)); put('boyNear', swap('boy', *[f'boy{i}' for i in range(20)]), (756, 386, 888, 540)); put('horseBack', {'horse': dict(flip=1)}, (270, 452, 522, 690))
put('catArch', swap('cat', 'catArch', dy=2), (860, 440, 1016, 598)); put('rabbit', swap('cat', 'rabbit', size=1.08), (868, 494, 1004, 598)); put('owlCat', swap('owl', 'cat', size=.8, dy=3), (358, 30, 484, 148)); put('owlTwin', put3('owl', ('owl', (866, 134), dict(size=.92, flip=1, shade=(5, 4, 5, .35)), None)), (844, 36, 926, 144)); put('bat', put3('shell', ('bat', (838, 146), dict(size=1.05, shade=(8, 5, 5, .4), tone=1.25), None)), (806, 136, 870, 268))
red = lambda a: (lambda i: ((i[..., 0].astype(int) - i[..., 2] > 90) & (i[..., 0] > 150)).astype(np.float32) * within(a)); f = G.shot({'bear': dict(part='bearTeeth')}, (704, 384, 760, 444)); put('bearTeeth', swap('bear', 'bearTeeth'), (704, 384, 760, 444), glow=red((716, 396, 748, 410))(f))
put('fallen', {'soldiers': dict(part='fallen', dx=-12)}, (596, 380, 712, 444)); f = G.shot({'sack': dict(part='sackEyes')}, (1026, 496, 1126, 620)); put('sackEyes', swap('sack', 'sackEyes'), (1026, 496, 1126, 560), glow=red((1040, 500, 1110, 540))(f))
lib = lambda n: art('library', n); g, m = ghost(lib('e2'), lib('base'), (694, 330, 744, 424), (719, 424), '+shell', gain=1.15); put('windowFace', g, (690, 326, 748, 428))
def fly(k): p = lambda n, dx, dy, a: (n, (640 + dx * k, 612 + dy * k), dict(size=.84, turn=a * k), None); return {'books': None, '+trunk': [p('bookLow', 2, -14, .07), p('bookMid', -12, -52, -.16), p('bookTop', 10, -92, .2)]}
put('booksFloat', [fly(k) for k in steps(12)], (578, 440, 708, 618)); put('bustHat', put3('bust', ('hat', (914, 291), dict(size=.86, turn=-.93, shade=(0, 5, 4, .45)), None)), (870, 230, 972, 404)); put('ballEye', swap('ball', 'eyeball', size=1.6, dy=-24.1), (492, 646, 548, 708)); put('ballRoll', [{'ball': dict(part='ballc', dx=-190 * k, dy=-24.1 + 6 * k, turn=-190 * k / 21)} for k in steps(20)], (300, 646, 548, 716))
place.strange('wallWord', [written(N, '돌아봐', 148, 394, 40, k, -.03) for k in steps(8)], (84, 362, 214, 430))
# ---- 어려움
place.empties['bear'] = G.shot({'bear': None}, (690, 370, 774, 458)); put('bearBack', swap('bear', 'bearBack'), (704, 384, 760, 444)); put('four', swap('soldiers', 'four'), (644, 380, 684, 444)); put('rungGone', swap('ladder', 'rungless'), (262, 296, 332, 346)); put('sunCry', swap('board', 'sunCry'), (478, 460, 522, 506)); put('skullBooks', put3('books', ('skull', (640, 573), dict(size=.76, shade=(2, 3, 3, .5)), None)), (612, 512, 676, 580))
put('owlGone', {'owl': None}, (364, 36, 442, 142)); put('spider', put3('shell', ('spider', (372, 292), dict(size=1.02, shade=(3, 4, 3, .4)), None)), (334, 250, 412, 336)); put('blocksGone', {'blocks': None}, (740, 632, 846, 718)); put('catFlip', {'cat': dict(flip=1)}, (868, 516, 1004, 596)); put('bustSmile', swap('bust', 'bustSmile'), (872, 270, 972, 404)); put('underHand', put3('horse', ('underhand', (908, 664), dict(size=1.35, turn=.1, tone=1.75, shade=(2, 3, 3, .4)), None)), (870, 640, 956, 712))
a = (664, 150, 724, 216); d = tuck(cv2.dilate((unlike(lib('e1'), lib('base')) > .3).astype(np.uint8), np.ones((7, 7))) * within(a), 1.2)
def eye(R, o): b = (slice(o[1], o[1] + R.shape[0]), slice(o[0], o[0] + R.shape[1])); R[:] = R * (1 - d[b][..., None]) + lib('e1')[b] * d[b][..., None]
put('moonEye', {'+shell': [eye]}, a)

# ---- 창과 빛
q = N.astype(np.float32); hung = cv2.GaussianBlur(shift(G.T['lantern'].m, flat(0), flat(-100)), (0, 0), 2) > .1; pane = panes(N) * (1 - hung); blue = q[..., 2] > 44; glass = tuck(cv2.morphologyEx((pane * blue).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3))), .8)
place.strange('palm', lay(N, np.clip(N * 1.7 + 46, 0, 255).astype(np.uint8), hand(577.5, 336, .72, -.06) * glass * .85), (538, 290, 606, 364))
wonders.add(place, N, shell()); place.finish(glass=glass, flames=[])
nightfall(N, [(640, 240, 340), (640, 240, 160)], place.out + '/dark.webp', [(640, 610, 230), (640, 300, 240)]); bolt(glass, (640, 260), place.out + '/flash.webp')
