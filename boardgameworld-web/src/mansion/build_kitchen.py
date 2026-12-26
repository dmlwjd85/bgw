"""수상한 그림 찾기 · 부엌. boardgameworld-web에서: python3 src/mansion/build_kitchen.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다.
base 평소 / plate 움직일 물건을 모두 치운 방
e1 솥에서 나온 손·호박 얼굴·열린 뒷문·먹힌 케이크·우는 접시·자루 속 눈·앉은 고양이·넘치는 개수대·눈이 된 시계
e2 찡그린 찻주전자·먹힌 사과·눈알 병·서 있는 칼·해골 마늘·통 속의 눈·입 달린 빵·등 세운 고양이·창밖의 여인
e3 매달린 박쥐·프라이팬 속 얼굴·열린 찬장·냄비 속 개구리·바구니의 뱀·의자에 앉은 아이
"""
from dots import *
import wonders
pic = lambda n: load('art-src/mansion/kitchen/' + n + '.webp')
A, P, E1, E2, E3 = unmark(pic('base'), 36, 0), corner(pic('plate')), pic('e1'), pic('e2'), unmark(pic('e3'), 36, 0); P = relight(A, P)
only = lambda img, a: cut_in(A, img, a); o_ = lambda *L: np.maximum.reduce([oval(*l, .06) for l in L]); one = lambda a, m=None, **k: lifted(A, P, a, only=m, **k)
# ---- 떼어 낸 물건
cat = furry(A, one((300, 545, 405, 606), trim=False), 80); broom = one((250, 300, 320, 545)); stool = one((688, 590, 814, 720), trim=False)
clock = one((688, 168, 768, 240), polygon([(688 + x / 2.75, 168 + y / 2.75) for x, y in ((3, 200), (3, 180), (20, 170), (20, 62), (15, 58), (15, 45), (40, 41), (62, 19), (90, 9), (115, 7), (140, 9), (168, 19), (190, 41), (213, 45), (213, 58), (208, 62), (208, 170), (221, 180), (221, 200))]))
dish = tuck(o_((662.1, 217.5, 22.6, 21.6))); garlic = one((818, 274, 852, 375)); pan = one((876, 268, 920, 362), np.maximum(o_((898.2, 340.6, 22, 22)), within((893, 268, 904, 322)))); ladle = one((922, 268, 946, 342), np.maximum(o_((934, 331, 12, 11.5)), within((929, 268, 936.5, 330))))
potato = one((1096, 654, 1136, 680)); stick = one((826, 408, 884, 526), np.maximum.reduce([within((842, 400, 858, 470)), within((826, 462, 884, 526)) * (xx > 838 - (yy > 498) * 20) * (yy > 455)]))
gone = lambda m, r=11, under=None: lay(A if under is None else under, P, tuck(cv2.dilate(m, np.ones((r, r)))))

# ---- 김이 없는 솥: 바탕에서는 김을 지우고, 김은 따로 피워 올린다
f = A.astype(np.float32); low = f.max(-1) - f.min(-1); steam = ((low < 46) & (f.max(-1) > 74)) * within((606, 296, 690, 391)) * (1 - polygon([(596, 392), (600, 380), (686, 380), (690, 392)])); steam = cv2.dilate(cv2.morphologyEx(steam.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5))), np.ones((9, 9)))
rim = polygon([(599.5, 394), (601, 389.5), (611, 387), (641, 385.5), (671, 387), (681, 389.5), (682.5, 394)]); side = lambda i: cv2.GaussianBlur(np.concatenate([i[:, 1148:1184], i[:, 1388:1420]], 1).astype(np.float32).mean(1, keepdims=True), (1, 41), 0)      # 양옆 벽돌의 밝기를 줄마다 옮긴다
brick = np.clip(P * np.clip(side(A) / (side(P) + 1), .5, 4), 0, 255).astype(np.uint8); veil = cv2.GaussianBlur(within((606, 304, 690, 390)), (0, 0), 7) * (1 - tuck(rim)) * (yy < 394) * (yy > 303); steam = steam.astype(np.float32) * (1 - rim); N = lay(A, brick, np.clip(np.maximum(veil * 1.3, tuck(steam, 2)), 0, 1) * (yy > 301) * (1 - tuck(rim)))
ring = [(640.5 + 41 * np.cos(a), 396 - 43 * np.sin(a)) for a in np.linspace(.12, np.pi - .12, 40)]; iron = [([(596, 337.5), (651, 337.5), (653, 333)], 3.4), ([(640.5, 338), (640.5, 350), (639, 356)], 2.6), (ring, 3.4)]
for l, w in iron: N = lay(N, np.zeros_like(N) + np.array([22, 17, 15], np.uint8), ink([l], w) * (yy < 393)); N = lay(N, np.zeros_like(N) + np.array([84, 70, 60], np.uint8), ink([[(x - .4, y - .5) for x, y in l]], 1) * .8 * (yy < 388))
place = Place('kitchen', N, more=[E1, E2, E3, (P * .5).astype(np.uint8)]); place.empty = P
def wisps(t):
    a = np.zeros((H, W), np.float32); up = np.clip((391 - yy) / 84, 0, 1)
    for x0, s, w, o in ((624, 1, 3.2, 0), (640, -1, 3.8, 2.1), (657, 1, 3.0, 4.0)):
        x = x0 + s * up * 9 * np.sin(yy * .105 + tau * t + o) + 5 * up * np.sin(yy * .05 + tau * t + o * 2) + 8 * up ** 2; a = np.maximum(a, np.clip(1.5 - np.abs(xx - x) / (w * (.7 + 1.3 * up)), 0, 1) * np.sin(np.pi * np.clip(up, 0, 1) ** .7) * (.62 + .38 * np.sin(yy * .16 + tau * t + o)))
    return lay(N, np.full_like(N, 1) * np.array([196, 196, 186], np.uint8), (a * .55 * (yy < 391) * (yy > 303)).astype(np.float32))
place.move('steam', [wisps(i / 12) for i in range(12)], (600, 302, 700, 392))

# ---- 불
flat = ((f[..., 0] > 196) & (f[..., 1] > 92) & (f[..., 2] < 150) & (f[..., 0] - f[..., 2] > 84)).astype(np.float32); hearth = polygon([(556, 482), (556, 400), (585, 396), (592, 440), (606, 458), (674, 458), (690, 440), (694, 396), (726, 396), (712, 446), (688, 470), (686, 482)]).astype(np.float32); hearth = np.maximum(hearth, within((588, 440, 690, 482)))
hot = flat * hearth; hot = tuck(cv2.morphologyEx(hot, cv2.MORPH_CLOSE, np.ones((5, 5))), 1.2); cold = fill(N, cv2.dilate(hot, np.ones((9, 9))) * (yy < 474), 6); table = np.clip((482.4 - yy) / 1.2, 0, 1); G = np.clip((476 - yy) / 26, .1, 1) * hearth
def burn(t):
    q = tau * t; dx = G * (np.sin(yy * .19 + q) * 2.3 + np.sin(yy * .37 + 2 * q) * 1.3); dy = G * (np.sin(xx * .20 + yy * .12 + q) * 5 + np.sin(xx * .41 + 2 * q) * 2.4); a = shift(hot, dx, dy) * table; return lay(cold, shift(N, dx, dy), a), a
burning = [burn(i / 12) for i in range(12)]; place.move('fire', [i for i, _ in burning], (560, 398, 726, 483), glow=[g for _, g in burning])
FLAME = [(850, 420.5, 11)]; candles(place, N, FLAME, r=200, g=110, b=190)

# ---- 고양이, 시계, 흔들리는 프라이팬
seat = gone(cat, 9, N); chest = np.clip(1.35 - np.hypot((xx - 344) / 44, (yy - 572) / 28), 0, .5) * 2; place.move('breath', [carried(seat, shift(N, xx * 0, cell((604 - yy) * .05 * chest * k)), shift(cat, xx * 0, cell((604 - yy) * .05 * chest * k))) for k in (-.6, .8)], (298, 540, 408, 608))
def tick(i): a = tau * i / 10; x, y = np.sin(a), -np.cos(a); return lay(N, np.full_like(N, 1) * np.array([150, 40, 30], np.uint8), np.maximum(ink([[(729.5 - 5 * x, 205.5 - 5 * y), (729.5 + 17 * x, 205.5 + 17 * y)]], 1.5), o_((729.5, 205.5, 2, 2))))
place.move('tick', [tick(i) for i in range(10)], (706, 182, 754, 230)); no_pan = gone(pan, 13, N); behind = oval(868.2, 324.9, 16.8, 16.8, .06); no_pan = lay(no_pan, flip(N, 868.2), behind * tuck(cv2.dilate(pan, np.ones((15, 15))))); place.move('pan', [lay(no_pan, spin(N, 898, 270, a), spin(pan, 898, 270, a)) for a in np.linspace(-.2, .2, 9)], (868, 266, 930, 368))

# ---- 고친 그림에서 온 이상한 점
eyes = lambda img, c=110: ((img[..., 0].astype(int) - img[..., 2] > c) & (img[..., 0] > 170)).astype(np.float32); take = lambda *q: (lambda o: [o := cut_in(o, i, a) for i, a in q][-1])(N)
leaf = E1.copy(); hide = within((340, 486, 396, 560)); slope = yy < 523 - (xx - 320) * .276; floor_ = yy > 524; leaf = lay(leaf, np.where(slope[..., None], shift(E1, xx * 0, yy * 0 - 56), np.where(floor_[..., None], P, np.zeros_like(P) + 6)).astype(np.uint8), hide); place.strange('doorGhost', cut_in(N, leaf, (300, 226, 446, 527)), (298, 222, 448, 530))
dark = cv2.GaussianBlur(E1.max(-1), (0, 0), 1.4); sit = ((dark < 66) & (within((318, 490, 392, 602)) > 0)).astype(np.uint8); sit = cv2.morphologyEx(sit, cv2.MORPH_OPEN, np.ones((5, 5))); c_, l_, st_, _ = cv2.connectedComponentsWithStats(sit); sit = (l_ == 1 + st_[1:, 4].argmax()).astype(np.uint8); sit = tuck(cv2.morphologyEx(sit, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))); place.strange('catSit', lay(seat, E1, sit), (298, 486, 408, 608), glow=eyes(E1) * within((340, 500, 380, 520)))
place.strange('catArch', cut_in(seat, E2, (298, 480, 408, 606)), (296, 478, 410, 608))
g = E1.astype(int); palm = tuck(cv2.dilate(cv2.morphologyEx(((g[..., 1] > g[..., 0] - 4) & (g[..., 1] - g[..., 2] > 22)).astype(np.uint8) * (within((622, 356, 662, 394)) > 0).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9))), np.ones((5, 5)))); place.strange('soupHand', lay(N, E1, palm), (612, 354, 670, 398))
for n, i, a in [('cakeGone', E1, (756, 446, 828, 490)), ('plateFace', E1, (586, 198, 622, 233)), ('eyeClock', E1, (704, 180, 756, 231)), ('teapot', E2, (174, 372, 210, 408)), ('appleCore', E2, (654, 482, 700, 530)), ('eyeJar', E2, (104, 294, 132, 336)), ('skulls', E2, (816, 276, 857, 396)), ('breadMouth', E2, (512, 466, 555, 503)), ('windowLady', np.clip(E2 * 1.25 + 8 * (E2.max(-1) > 120)[..., None], 0, 255).astype(np.uint8), (1100, 214, 1178, 362))]: place.strange(n, cut_in(N, i, a), a)
stuck = take((E2, (556, 430, 646, 528)), (E2, (498, 503, 557, 528))); flat_ = tuck(cv2.dilate(polygon([(536.5, 514), (539, 520.5), (570, 511.5), (592.5, 504.5), (613.5, 491), (611, 489), (587, 494.5), (570, 504.5), (540, 511)]), np.ones((7, 7)))); blade = cv2.dilate(polygon([(563, 512), (579, 487), (589, 490), (570, 512)]), np.ones((9, 9)))
board = fill(lay(N, stuck, flat_ * (blade < .5)), np.maximum(blade * flat_, 0), 5)                    # 칼이 없는 도마
def lifted_knife(k): c = (575.5 + .5 * k, 503.5 - 29.5 * k - 16 * np.sin(np.pi * k)); s = 1 - .07 * k; turn = lambda i: paste(np.zeros_like(i), spin(i, 575.5, 503.5, -np.radians(125) * k), np.ones((H, W), np.float32), (575.5, 503.5), c, s) if i.ndim > 2 else shift(spin(i, 575.5, 503.5, -np.radians(125) * k), 575.5 + (xx - c[0]) / s - xx, 503.5 + (yy - c[1]) / s - yy); return lay(board, turn(N), turn(flat_.astype(np.float32)))
place.strange('knife', [lifted_knife(k) for k in steps(13)[:-1]] + [stuck], (496, 414, 648, 530)); place.strange('slime', take((E1, (974, 383, 1114, 502)), (E1, (936, 500, 1043, 614))), (934, 380, 1116, 616))
lit = lambda img, a: cv2.dilate(eyes(img), np.ones((3, 3))) * within(a)
for n, i, a in [('pumpkin', E1, (688, 466, 742, 504)), ('sackEyes', E1, (1052, 560, 1124, 598)), ('barrelEyes', E2, (1096, 444, 1252, 508))]: place.strange(n, cut_in(N, i, a), a, glow=lit(i, a if n != 'sackEyes' else (1066, 570, 1104, 590)) * (within((1130, 470, 1190, 496)) if n == 'barrelEyes' else 1))
for n, a in [('bat', (330, 72, 392, 212)), ('panFace', (948, 318, 1000, 374)), ('cupboard', (116, 460, 207, 638)), ('frog', (1000, 508, 1038, 548)), ('snake', (1166, 554, 1280, 682)), ('stoolBoy', (698, 462, 804, 682)), ('hairBowl', (46, 96, 146, 210))]: place.strange(n, cut_in(N, E3, a), a)

# ---- 떼고, 옮기고, 물들인 이상한 점
cat_acts(place, N, seat, cat, (354, 602), (296, 540, 410, 610)); place.strange('catBarrel', paste((N * (1 - .4 * oval(1166, 478, 44, 7, .8))[..., None]).astype(np.uint8), N, cat, (354, 602), (1166, 481), .8), (1112, 424, 1222, 492))
place.strange('stoolGone', gone(stool, 13, N), (684, 586, 818, 720)); place.strange('clockGone', gone(clock, 21, N), (680, 162, 776, 241)); place.strange('plateGone', gone(dish, 25, N), (634, 188, 692, 241)); place.strange('garlicGone', gone(garlic, 21, N), (812, 272, 860, 382)); place.strange('ladleGone', gone(ladle, 17, N), (920, 270, 952, 350))
no_broom = gone(broom, 25, N); place.strange('broomGone', no_broom, (246, 298, 324, 548)); place.strange('broomFly', [lay((no_broom * (1 - .35 * k * oval(292, 540, 26, 6, .8))[..., None]).astype(np.uint8), shift(spin(N, 282, 430, .34 * k), -22 * k * np.ones_like(xx), 46 * k * np.ones_like(xx)), shift(spin(broom, 282, 430, .34 * k), -22 * k * np.ones_like(xx), 46 * k * np.ones_like(xx))) for k in steps(14)], (232, 236, 380, 550))
no_potato = gone(potato, 13, N); place.strange('potato', [lay(no_potato, spin(shift(N, 128 * k * np.ones_like(xx), xx * 0), 1116 - 128 * k, 667, -9 * k), spin(shift(potato, 128 * k * np.ones_like(xx), xx * 0), 1116 - 128 * k, 667, -9 * k)) for k in steps(18)], (964, 648, 1140, 686))
rod = np.maximum(within((843.5, 400, 857, 464)) * stick, 0); no_wax = gone(rod, 13, N); no_wax = lay(no_wax, N, stick * (yy > 461)); rod = rod * np.maximum((yy > 433).astype(np.float32), np.clip((cv2.GaussianBlur(N, (0, 0), 1)[..., 0].astype(np.float32) - 214) / 24, 0, 1))      # 불꽃 둘레의 벽은 따라 올라가지 않는다
def tall(k): d = 46 * k; y = np.where(yy > 452, yy, np.where(yy > 452 - d, 446 + np.abs(((yy - 452) % 12) - 6), yy + d)); return lay(no_wax, shift(N, xx * 0, y - yy), shift(rod, xx * 0, y - yy) * (yy < 465))
place.strange('candleTall', [tall(k) for k in steps(12)], (838, 356, 862, 468), glow=[tuck(tips([(850, 420.5 - 46 * k, 11)]) > .5) for k in steps(12)])
place.strange('wallWord', [written(N, '배고파', 540, 148, 34, k, -.03) for k in steps(8)], (488, 118, 592, 178)); place.strange('crack', [carve(N, grown(crack(1052, 176, 2.1, 130, 5, .42, .3) + crack(1052, 176, 1.0, 40, 4, .4, .2), k), 1.7, .74, within((980, 160, 1062, 330)) * (xx < 1060)) for k in steps(10)], (978, 158, 1064, 332))
place.strange('palmDoor', lay(N, np.clip(N * 1.7 + 46, 0, 255).astype(np.uint8), hand(380, 311, .92, .12) * oval(379, 307, 25, 25, .05) * .8), (350, 278, 408, 336))
# ---- 창과 빛
blue = ((f[..., 2] > f[..., 0] * 1.06) & (f[..., 2] > 44)); panes = np.maximum(polygon([(1100, 356), (1098, 240), (1106, 190), (1122, 156), (1138, 140), (1156, 158), (1170, 192), (1176, 240), (1176, 362)]), oval(379, 307, 25, 25, .05)) * blue; glass = tuck(cv2.morphologyEx(panes.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3))), .8)
wonders.add(place, N, P); place.finish(glass=glass, flames=[[round(q * .75, 1) for q in p] for p in FLAME])
nightfall(N, [(640, 130, 330), (642, 440, 280), (850, 420, 170)], place.out + '/dark.webp', [(1130, 440, 300)]); bolt(glass, (1138, 250), place.out + '/flash.webp')
