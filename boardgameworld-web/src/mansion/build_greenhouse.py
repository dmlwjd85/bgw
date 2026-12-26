"""수상한 그림 찾기 · 온실. boardgameworld-web에서: python3 src/mansion/build_greenhouse.py
새로 받은 원화는 없다. 장면은 greenhouse_scene.py가 다른 방의 원화를 오려 짜고, 이상한 모습도 다른 방의 고친 그림에서 가져온다."""
from greenhouse_scene import *
import wonders
G = stage(); N = G.N; place = Place('greenhouse', N, more=[G.shot({'bigL': dict(part='trap', size=1.5), 'p1': dict(part='jack')}, (0, 300, 1280, 719)), (G.shell * .5).astype(np.uint8)])
place.fine = True
def put(name, frames, area, **k): place.strange(name, [G.shot(c, area) for c in (frames if isinstance(frames, list) else [frames])], area, **k)
swap = lambda who, *parts, **k: [{who: dict(part=p, **k)} for p in parts]; more = lambda layer, *things: {'+' + layer: list(things)}; move = lambda name, frames, area: place.move(name, [G.shot(c, area) for c in frames], area)
tub = lambda x, y: (640 + (x - 640) * .93, 640 + (y - 607) * .93)              # 욕조 원화의 자리 → 온실의 자리
pond = cv2.warpAffine(G.T['tub'].m * 0 + tuck(things()['pond'], .8), np.float32([[.93, 0, (640 - .93 * 640) * K], [0, .93, (640 - .93 * 607) * K]]), (W, H))

# ---- 늘 움직이는 것
hang = lambda a, y=90: dict(turn=a, dx=-y * np.sin(a)); move('cage', [{'chainB': hang(a), 'cage': hang(a)} for a in np.linspace(-.035, .035, 9)], (106, 30, 236, 316)); move('chandSwing', [{'chand': dict(turn=a)} for a in np.linspace(-.2, .2, 13)], (508, 24, 772, 204)); move('breath', swap('cat', 'breath0', 'breath1'), (366, 534, 482, 610)); move('water', swap('tub', *[f'water{i}' for i in range(6)]), (500, 496, 780, 530))
for n, a in (('fernL', (300, 300, 474, 456)), ('fernR', (808, 300, 982, 456)), ('bigL', (0, 456, 224, 670)), ('bigR', (1080, 476, 1280, 676))): move('sway' + n, swap(n, *[f'sway{i}' for i in range(4)]), a)
def swim(i):
    k = i / 10 if i < 10 else (i - 10) / 10; x = 742 - 196 * k if i < 10 else 546 + 196 * k; clean = N.astype(np.float32).copy(); G.draw(clean, (0, 0), 'fish', (x, 512 + 2.4 * np.sin(k * 9)), dict(size=.46, flip=int(i >= 10), turn=.08 * np.sin(k * 11), tone=.92)); w = pond[..., None] * .86; return np.clip(N * (1 - w) + clean * w, 0, 255).astype(np.uint8)
place.move('fish', [swim(i) for i in range(20)], (500, 494, 782, 530)); FLAMES = [(640 + (x / 3.4417 - 110) * .98, 30 + y / 3.4417 * .98, 9.4) for x, y, h in CANDLES]; bare_ = candles(place, N, FLAMES)

# ---- 쉬움
eyes = lambda a, c=60: (lambda i: ((i[..., 0].astype(int) - i[..., 2] > c) & (i[..., 0] > 170)).astype(np.float32) * within(a))
def lit(name, who, part, area, look, c=60): put(name, swap(who, part), area, glow=eyes(look, c)(G.shot({who: dict(part=part)}, area)))
put('tubWoman', swap('tub', 'tubWoman'), (500, 460, 672, 530)); put('tubHands', swap('tub', 'tubHands'), (536, 492, 692, 550)); put('trap', {'bigL': dict(part='trap')}, (0, 430, 230, 712)); put('crowFly', swap('cage', 'crow'), (106, 186, 236, 296)); put('catSit', swap('cat', 'catSit', dy=4), (366, 474, 488, 614)); put('catGone', {'cat': None}, (366, 534, 484, 612)); put('roseWilt', swap('rose', 'wilt'), (196, 372, 298, 520)); lit('jack', 'p1', 'jack', (900, 574, 1012, 668), (918, 602, 1000, 660), 90)
put('armorGone', {'armor': None}, (984, 280, 1180, 700)); red = (pond > .3).astype(np.float32); put('tubRed', swap('tub', 'tubRed'), (500, 494, 780, 530)); put('fernGrow', [{'fernL': dict(size=.84 + .9 * k)} for k in steps(8)], (190, 132, 582, 470)); put('tubFloat', [{'tub': dict(dy=-48 * k)} for k in steps(8)], (440, 356, 836, 652))
near = np.clip(1.5 - np.hypot((xx - 640) / 200, (yy - 140) / 170) * 1.5, 0, 1)[..., None]; dim = np.clip(bare_ * (1 - near * np.array([.50, .42, .28])), 0, 255).astype(np.uint8); place.strange('candlesOut', dim, (440, 0, 840, 312))
f, m = glow_from(art('dining', 'altA'), art('dining', 'base'), (774, 330, 862, 474), (806, 596), size=1.36, gain=1.35, foot=(818, 470)); put('ghost', more('pedR', f), (730, 390, 880, 604), glow=m)
# ---- 보통
put('catArch', swap('cat', 'catArch', dy=2), (354, 466, 502, 614)); put('catTwin', more('p3', ('cat', (762, 700), dict(size=.84, flip=1, shade=(2, 4, 4, .5)), (762, 696, 56, 11, .6))), (694, 626, 828, 716)); put('rabbit', swap('cat', 'rabbit', size=1.02), (366, 508, 482, 612)); put('crowGone', swap('cage', 'nocrow'), (106, 186, 236, 296)); put('armorFace', swap('armor', 'armorFace'), (1064, 326, 1134, 402)); i, m = stare(N, [(1088, 369.5, 2.5)], 1, (255, 96, 40)); place.strange('armorEyes', i, (1072, 360, 1104, 380), glow=m)
f, m = glow_from(art('bathroom', 'e2'), art('bathroom', 'base'), (646, 238, 744, 387), (640 + 55 * .955, SILL + 4 - 69 * .955), size=.955, gain=1.15); put('windowLady', more('shell', f), (644, 236, 744, 390), glow=m); put('spider', more('shell', ('spider', (1010, 96), dict(size=2.3, turn=.3, shade=(4, 6, 6, .4)), None)), (936, 20, 1086, 170)); put('bats', more('shell', *[('bat', p, dict(size=z, shade=(7, 4, 5, .4), tone=1.35), None) for p, z in (((486, 90), .9), ((524, 74), .78), ((448, 106), .8))]), (418, 62, 560, 214))
put('skullPumpkin', swap('p3', 'skull', size=.86, turn=0), (944, 632, 1030, 704)); put('pumpkinRoll', [{'p2': dict(part='pumpkinc', dx=-190 * k, dy=-23 + 10 * k, turn=.08 - 190 * k / 29, ground=(900 - 190 * k, 680 + 10 * k, 44, 10, .7))} for k in steps(17)], (664, 612, 946, 714)); put('duck', more('tub', ('duck', (716, 515), dict(size=.94), None)), (694, 482, 740, 522)); put('tubArm', more('tub', ('arm', (668, 514), dict(size=1.35), None)), (588, 466, 686, 520)); put('underHand', more('chand', ('underhand', (590, 610), dict(size=1.3, turn=.1, tone=2.1), None)), (560, 590, 640, 664))
prints = [(660 + 34 * i - (12 if i % 2 else -12) * .33, 660 + 9 * i + (12 if i % 2 else -12) * .62, 1.45 + .05 * i, 1.92) for i in range(6)]; place.strange('steps', [wet_steps(N, prints, k) for k in steps(6)], (630, 630, 864, 719)); put('fernDead', swap('fernR', 'fernDead'), (806, 300, 984, 470)); put('stoolGone', {'stool': None}, (362, 594, 488, 716)); put('owl', more('armor', ('owl', (1104, 345), dict(size=.66, shade=(3, 3, 4, .35)), None)), (1064, 272, 1130, 352))
# ---- 어려움
put('frog', more('tub', ('frog', (786, 513), dict(size=1.15, shade=(2, 3, 3, .45)), None)), (756, 476, 812, 524)); put('moonEye', more('shell', ('eye', (640, SILL + 4), dict(size=.955), None)), (660, 154, 724, 226)); put('catFlip', {'cat': dict(flip=1)}, (362, 534, 486, 612)); put('armorFlip', {'armor': dict(flip=1)}, (984, 280, 1202, 700)); put('herbGone', {'herb1': None}, (194, 92, 270, 254)); place.empties['herb2'] = G.shot({'herb2': None}, (930, 102, 1036, 310)); put('herbBat', {'herb2': None, '+herb1': [('bat', (984, 126), dict(size=1.12, tone=1.35, shade=(6, 4, 5, .35)), None)]}, (944, 116, 1022, 296)); put('pumpkinGone', {'p3': None}, (948, 636, 1028, 704))
a_ = (106, 186, 236, 296); turned_, hollow = G.shot({'cage': dict(flip=1)}, a_), G.shot({'cage': dict(part='nocrow', flip=1)}, a_); place.strange('crowTurn', lay(G.shot({'cage': dict(part='nocrow')}, a_), turned_, tuck((np.abs(turned_.astype(np.int16) - hollow).max(-1) > 6).astype(np.uint8), .5)), a_)      # 새장은 두고 까마귀만 돌아선다
one = FLAMES[4]; place.strange('candleOne', lay(N, bare_, tuck(within((one[0] - 14, one[1] - 24, one[0] + 14, one[1] + 14)), 2)), (one[0] - 14, one[1] - 24, one[0] + 14, one[1] + 14)); put('roseWhite', swap('rose', 'roseWhite'), (196, 372, 298, 470)); put('poleGone', swap('armor', 'nopole'), (988, 280, 1062, 662)); put('tapGone', swap('tub', 'tapless'), (598, 406, 700, 516))

# ---- 창과 빛
q = N.astype(np.float32); empty = np.clip(G.shell * G.L, 0, 255); free = cv2.dilate((np.abs(q - empty).max(-1) > 5).astype(np.uint8), np.ones((3, 3))) == 0; blue = (q[..., 2] > q[..., 0] * 1.12) & (q[..., 2] > 40) & (yy < 520); glass = tuck(cv2.morphologyEx((blue & free).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3))), .8)
place.strange('palm', lay(N, np.clip(N * 1.7 + 46, 0, 255).astype(np.uint8), hand(580.3, 336, .68, -.06) * glass * .85), (552, 300, 606, 366))
def fogged(k):
    out = N
    for i, (c, x) in enumerate((('도', 567), ('와', 613), ('줘', 667))): out = written(out, c, x, 290, 40, float(np.clip(k * 2.2 - i * .6, 0, 1)), light=(206, 222, 232))
    return lay(N, out, glass)
place.strange('glassWord', [fogged(k) for k in steps(9)], (544, 262, 692, 318))
wonders.add(place, N, G.shell); place.finish(glass=glass, flames=[[round(v * .75, 1) for v in p] for p in FLAMES])
nightfall(N, [(640, 120, 380)], place.out + '/dark.webp', [(640, 600, 260), (690, 300, 260), (110, 330, 300), (1170, 330, 300)]); bolt(glass, (640, 260), place.out + '/flash.webp')
