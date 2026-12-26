"""수상한 그림 찾기 · 지하실. boardgameworld-web에서: python3 src/mansion/build_cellar.py
새로 받은 원화는 없다. 장면은 cellar_scene.py가 다른 방의 원화를 오려 짜고, 이상한 모습도 다른 방의 고친 그림에서 가져온다."""
from cellar_scene import *
import wonders
G = stage(); N = G.N; place = Place('cellar', N, more=[G.shot({'corner': dict(part='chestEyes'), 'wash': dict(part='snake')}, (0, 300, 1280, 712)), (shell() * .5).astype(np.uint8)])
place.fine = True
def put(name, frames, area, **k): place.strange(name, [G.shot(c, area) for c in (frames if isinstance(frames, list) else [frames])], area, **k)
swap = lambda who, *parts, **k: [{who: dict(part=p, **k)} for p in parts]; more = lambda layer, *things: {'+' + layer: list(things)}; move = lambda name, frames, area: place.move(name, [G.shot(c, area) for c in frames], area)
def paste_in(img, a):
    m = tuck(within(a), 1.5)
    def f(R, o): b = (slice(o[1], o[1] + R.shape[0]), slice(o[0], o[0] + R.shape[1])); w = m[b][..., None]; R[:] = R * (1 - w) + img[b] * w
    return f

# ---- 늘 움직이는 것
move('lamp', [{'lamp': dict(turn=a)} for a in np.linspace(-.03, .03, 9)], (586, 0, 694, 192)); move('swing', [{'lamp': dict(turn=a)} for a in np.linspace(-.32, .32, 15)], (530, 0, 750, 196)); move('breath', swap('cat', 'breath0', 'breath1'), (516, 484, 626, 556)); move('clown', swap('corner', 'clown0', 'clown1', 'clown2', 'clown3'), (976, 312, 1086, 426))
move('duck', [{'duck': dict(dx=2.4 * np.sin(tau * i / 8), turn=.075 * np.sin(tau * i / 8 + 1.1))} for i in range(8)], (524, 618, 592, 664)); wet = (598, 612, 676, 692); move('shine', [more('shell', paste_in(puddle(G.dry, t=tau * i / 6), wet)) for i in range(6)], wet)
c = (330.5, 276.4); bare_ = G.shot({'clock': dict(part='clockBare')}, (292, 236, 370, 312))
def hands(i):
    v = lambda a, l: (c[0] + np.sin(np.radians(a)) * l, c[1] - np.cos(np.radians(a)) * l); m = np.maximum(ink([[c, v(45.8 + 15 * i, 18)]], 2.2), ink([[c, v(-53.8 - 15 * i, 13.5)]], 3)); return lay(bare_, np.zeros_like(N) + np.array([30, 21, 14], np.uint8), np.maximum(m, oval(*c, 2.6, 2.6, .2)))
place.move('hands', [hands(i) for i in range(24)], (306, 254, 356, 300))

# ---- 쉬움
def ghosts(frames, area, name):
    F, M = zip(*[glow_from(art('hall', 'altA'), art('hall', 'room0'), (597, 252, 650, 374), to, size=z, gain=.72, foot=(622, 371)) for to, z in frames]); put(name, [{'end': [f]} for f in F], area, glow=list(M))
ghosts([((622 + 20 * edge(k, .2, 1), 371 + 190 * edge(k, .2, 1)), (1 + .8 * edge(k, .2, 1)) * min(1, .1 + k * 4.5)) for k in steps(24)], (560, 226, 724, 572), 'ghostDown')
eyes = lambda a: (lambda i: ((i[..., 0].astype(int) - i[..., 2] > 40) & (i[..., 0] > 150)).astype(np.float32) * within(a))
def lit(name, who, part, area, look): put(name, swap(who, part), area, glow=eyes(look)(G.shot({who: dict(part=part)}, area)))
lit('barrelEyes', 'wash', 'barrelEyes', (26, 440, 204, 530), (70, 470, 170, 500)); put('chestEyes', swap('corner', 'chestEyes'), (922, 430, 1122, 536)); put('snake', swap('wash', 'snake'), (0, 560, 130, 710)); put('flood', swap('wash', 'flood'), (174, 396, 346, 574)); lit('hamperEyes', 'hamper', 'hamperEyes', (812, 440, 942, 508), (836, 470, 900, 496))
lake = (416, 602, 720, 698); put('puddleRed', more('shell', paste_in(puddle(G.dry, (112, 16, 18)), lake)), lake); put('duckBig', [{'duck': dict(size=1.15 + 2.3 * k, dy=8 * k)} for k in steps(12)], (484, 544, 640, 672)); put('catSit', swap('cat', 'catSit', dy=4), (510, 428, 640, 562)); put('catGone', {'cat': None}, (512, 486, 632, 558)); put('jackShut', swap('corner', 'jackShut'), (974, 316, 1106, 482))
def ball(k):
    n = 9; v = np.clip((k - .1) / .9, 0, 1) * n; i, u = int(v), v % 1; y0 = 371 + 193 * min(1, i / n); y1 = 371 + 193 * min(1, (i + 1) / n); y = y0 + (y1 - y0) * u ** 2 - 26 * u * (1 - u) * (1 + k); size = .5 + .42 * k; return more('scale', ('ballc', (628 + 62 * k, y - 21 * size + (38 * max(0, k - .9) * 10 if k > .9 else 0)), dict(size=size, turn=5.5 * k, shade=(3, 5, 5, .5)), None))
put('ballStairs', [ball(k) for k in steps(26)], (600, 326, 730, 626))
# ---- 보통
put('doorShut', swap('stairs', *[f'door{i}' for i in range(1, 25)]), (590, 214, 692, 378)); put('doorHand', more('stairs', ('grip', (603, 302), dict(size=1.05), None)), (576, 268, 616, 344)); i, m = stare(N, [(623, 290, 3.8)], 1, (232, 196, 96)); place.strange('doorEyes', i, (606, 280, 640, 300), glow=m); put('wallChild', more('shell', ('child', (432, 543), dict(size=1.75), None)), (394, 402, 472, 550))
put('catArch', swap('cat', 'catArch', dy=2), (500, 420, 648, 562)); put('catTwin', more('wash', ('cat', (124, 498), dict(size=.8, flip=1, shade=(-2, 4, 4, .5)), None)), (66, 432, 190, 508)); put('catBig', [{'cat': dict(size=.8 + .75 * k)} for k in steps(12)], (456, 446, 680, 562)); put('clownTeeth', swap('corner', 'clownTeeth'), (1006, 334, 1058, 388)); put('clockEye', swap('clock', 'clockEye'), (292, 236, 370, 312))
put('skullShelf', {'glass': None, '+glass': [('skull', (398, 307), dict(size=.72, shade=(3, 3, 3, .45)), None)]}, (366, 244, 432, 312)); put('bats', more('shell', *[('bat', p, dict(size=z, shade=(8, 5, 5, .4), tone=1.5), None) for p, z in (((1112, 78), 1.0), ((1062, 34), .86), ((1156, 140), .9))]), (1032, 20, 1186, 250)); place.strange('wallWord', [written(N, '가지 마', 398, 392, 36, k, .03) for k in steps(8)], (326, 366, 470, 420))
def dim(k):
    f = 1 - k * .74 * np.exp(-(((xx - 1190) ** 2 + (yy - 440) ** 2) / 250 ** 2))[..., None]; g = polygon([(1177, 372), (1206, 372), (1207, 398), (1216, 420), (1214, 440), (1204, 454), (1180, 454), (1170, 438), (1170, 420), (1177, 400)]); g = tuck(g, 1)[..., None]
    def h(R, o): b = (slice(o[1], o[1] + R.shape[0]), slice(o[0], o[0] + R.shape[1])); y = R.mean(-1, keepdims=True); R[:] = (R * (1 - g[b] * k) + (y * np.array([.62, .68, .74])) * g[b] * k) * f[b]
    return h
put('lampOff', {'end': [dim(1)]}, (900, 140, 1280, 720)); prints = [(442 - 13 * i + (9 if i % 2 else -9) * .9, 698 - 26 * i - (9 if i % 2 else -9) * .45, 1.5 - .06 * i, -.45) for i in range(6)]; place.strange('steps', [wet_steps(N, prints, k) for k in steps(6)], (344, 548, 476, 718)); put('puddleGone', more('shell', paste_in(G.dry, lake)), lake)
put('scaleGone', {'scale': None}, (800, 616, 948, 716)); put('garlic', swap('rail', 'garlic'), (826, 266, 872, 374)); put('panFace', swap('rail', 'panFace'), (952, 304, 1018, 372)); put('duckTwin', more('shell', ('duck', (482, 642), dict(size=1.0, flip=1), (482, 644, 22, 5, .6))), (456, 610, 510, 654)); put('chestHand', more('hamper', ('underhand', (992, 602), dict(size=1.3, turn=.25, tone=1.35, shade=(2, 3, 3, .4)), None)), (956, 590, 1040, 652))
# ---- 어려움
water = pool()[0]
def mirrored(R, o): b = (slice(o[1], o[1] + R.shape[0]), slice(o[0], o[0] + R.shape[1])); keep = R.copy(); G.draw(R, o, 'man', (634, 604), dict(turn=np.pi, size=.33)); G.draw(R, o, 'man', (634, 604), dict(turn=np.pi, size=.33)); w = water[b][..., None]; R[:] = keep * (1 - w) + R * w
put('puddleMan', more('shell', mirrored), (604, 606, 668, 690)); put('duckGone', {'duck': None}, (524, 618, 592, 666)); put('duckFlip', {'duck': dict(flip=1)}, (524, 618, 592, 666)); put('catFlip', {'cat': dict(flip=1)}, (510, 486, 632, 558)); put('clockGone', {'clock': None}, (290, 236, 372, 312)); place.empties['glass'] = G.shot({'glass': None}, (360, 230, 436, 326)); put('glassFlip', {'glass': dict(turn=np.pi, dy=-51)}, (376, 246, 420, 312)); put('bottleGone', {'bottle2': None}, (410, 262, 446, 312))
put('jar', swap('bottles', 'jar', size=.98), (276, 246, 312, 312)); put('spider', more('shell', ('spider', (262, 146), dict(size=1.05, shade=(3, 4, 3, .4)), None)), (220, 106, 306, 196)); lit('lampGhost', 'corner', 'lampGhost', (1172, 408, 1214, 454), (1174, 410, 1212, 452)); put('green', swap('wash', 'green'), (0, 596, 128, 660)); put('panGone', swap('rail', 'panGone'), (950, 266, 1022, 380)); put('frog', swap('wash', 'frog'), (248, 498, 306, 558))

# ---- 빛
way = tuck(polygon([(597, 222), (678, 222), (649, 241), (649, 372), (597, 372)]), 1.5); wonders.add(place, N, shell()); place.finish(flames=[])
nightfall(N, [(640, 150, 360), (1193, 430, 250)], place.out + '/dark.webp', [(150, 560, 330), (590, 640, 200)]); bolt(way, (622, 300), place.out + '/flash.webp', 460)
