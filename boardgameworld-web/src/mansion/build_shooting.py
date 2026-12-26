"""수상한 그림 찾기 · 사격 놀이터. boardgameworld-web에서: python3 src/mansion/build_shooting.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다(art-src/park/shooting).
base 평소 / plate 움직일 물건을 모두 치운 가게 / e1~e3 이상한 점을 그려 넣은 세 장
"""
from dots import *
import wonders
A, P, E1, E2, E3 = [unstar(load('art-src/park/shooting/' + n + '.webp')) for n in ('base', 'plate', 'e1', 'e2', 'e3')]; P = level(A, P); N = A
flat = lambda v: v * np.ones_like(xx); e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); one = lambda a, **k: lifted(A, P, a, **k); trace = lambda pts: polygon([(x / 2, y / 2) for x, y in pts]); paint = lambda c: np.full_like(N, 1) * np.array(c, np.uint8)
wide = lambda m, n=9, w=.8: tuck(cv2.dilate((m > .3).astype(np.uint8), e(n)), w); f = N.astype(np.float32); most = lambda *m: np.maximum.reduce(m)
place = Place('shooting', N, more=[E1, E2, E3, (P * .5).astype(np.uint8)]); place.empty = P

# ---- 떼어 낸 물건
DUCKS = [450, 546, 641, 736, 832]; duck = [one((x - 28, 190, x + 28, 241.5), least=60) for x in DUCKS]; lamp = one((166, 154, 236, 316)); can = one((516, 326, 541, 357.5), least=60); pogo = one((416, 454, 520, 674)); scarf = one((654, 616, 834, 708)); gun = one((604, 424, 740, 488)) * polygon([(604, 427), (612, 424), (702, 434), (718, 444), (740, 464), (740, 486), (716, 482), (696, 476), (692, 487), (630, 479), (625, 466), (640, 441), (604, 435)]); cactus = one((1096, 532, 1166, 660)); mouse = one((924, 354, 1006, 414)); coon = one((916, 400, 1134, 556))

# ---- 늘 움직이는 것
bare = lay(N, P, wide(lamp, 11)); place.move('swing', [lay(bare, spin(N, 201, 157, a), spin(lamp, 201, 157, a)) for a in np.linspace(-.16, .16, 13)], (136, 150, 268, 322))
puff = np.clip(1.4 - np.hypot((xx - 1050) / 40, (yy - 440) / 30), 0, .5) * 2; body = coon * (yy < 478) * (np.abs(f[..., 0] - f[..., 1]) < 34); body = tuck(cv2.morphologyEx((body > .4).astype(np.uint8), cv2.MORPH_OPEN, e(5))); behind = lay(N, P, wide(body, 7) * (yy < 452)); place.move('breath', [carried(behind, shift(N, xx * 0, cell((486 - yy) * .05 * puff * k)), shift(body, xx * 0, cell((486 - yy) * .05 * puff * k))) for k in (-.6, .8)], (940, 396, 1104, 490))
# 혼자 뛰는 막대와 혼자 도는 태엽. 비운 자리와 물건을 따로 담는다
place.part('pogoHole', [P], [wide(pogo, 9)], (412, 446, 526, 678)); place.part('pogo', [N], [pogo], (412, 446, 526, 678))
key = tuck(most(oval(969.6, 368, 7.4, 7.6, .12), oval(978.2, 370.6, 6.4, 6.4, .12), polygon([(970.5, 372), (976, 373), (973.4, 381), (969, 381)])), .5); place.part('keyHole', [P], [wide(key, 5) * (yy < 380.5)], (956, 356, 990, 384)); place.part('key', [N], [key], (956, 356, 990, 384))

# ---- 고친 그림에서 온 이상한 점
def new(n, img, a, g=None, base=N): place.strange(n, cut_in(base, img, a), a, **({} if g is None else dict(glow=g.astype(np.float32))))
for n, i, a in [('duckBone', E1, (610, 188, 672, 250)), ('robotArms', E1, (282, 158, 354, 246)), ('globeEye', E1, (296, 354, 350, 406)), ('gumEyes', E1, (42, 382, 128, 462)), ('giraffeLong', E1, (884, 260, 1012, 362)), ('scarfBug', E1, (652, 616, 838, 714)), ('cactusHand', E1, (1094, 522, 1168, 614)), ('popMouth', E1, (978, 614, 1096, 706)), ('jarBrain', E1, (380, 408, 436, 474)),
                ('targetEyes', E2, (456, 264, 824, 326)), ('penguinBack', E2, (930, 166, 1004, 244)), ('bellHand', E2, (814, 414, 896, 454)), ('registerMouth', E2, (236, 408, 336, 482)), ('rocketAlien', E2, (306, 274, 344, 308)), ('mouseBone', E2, (924, 356, 1001, 413)), ('binoEyes', E2, (854, 626, 940, 694)), ('cloudsAngry', E2, (392, 172, 890, 378)), ('gumDragon', E2, (42, 382, 128, 462)), ('boardEyes', E2, (700, 500, 806, 606)), ('flamingo', E2, (400, 450, 528, 676)),
                ('ducksLook', E3, (518, 188, 866, 244)), ('cansCry', E3, (602, 326, 678, 414)), ('gunFlowers', E3, (476, 410, 742, 450)), ('lampDancer', E3, (180, 230, 222, 278)), ('stoolMouth', E3, (284, 568, 376, 622)), ('awningTeeth', E3, (336, 68, 946, 154)), ('roofHand', E3, (0, 8, 184, 216)), ('penguinTeeth', E3, (938, 168, 996, 216)), ('robotMouse', E3, (294, 184, 352, 226)), ('popMoths', E3, (942, 574, 1100, 710)), ('globeBroken', E3, (294, 352, 358, 418))]: new(n, lay(i, N, within((450, 262, 830, 330))) if n == 'cloudsAngry' else i, a)      # 같은 그림에서 함께 바뀐 과녁은 평소대로 둔다
# 너구리가 깔고 자던 담요. 가려 있던 가운데는 둘레 무늬로 메운다
rug = lay(N, E1, within((930, 396, 1003, 498)) * wide(coon, 5)); hid = wide(body, 9) * (1 - within((930, 396, 1000, 498))); rug = lay(rug, P, hid * (yy < 452)); rug = lay(rug, fill(rug, hid * (yy >= 450), 9), hid * (yy >= 450)); place.empties['rug'] = rug
new('raccoonSit', lay(E1, rug, within((1054, 340, 1121, 456)) * (1 - tuck(polygon([(1030, 340), (1047, 361), (1046.5, 376), (1052, 394), (1062, 401), (1074, 411), (1082, 426), (1086.5, 440), (1092, 451), (1098, 470), (1030, 470)]), .5))), (912, 348, 1128, 492), None, rug); new('raccoonStand', lay(E2, rug, within((900, 330, 1004, 415))), (912, 348, 1128, 492), None, rug)
# 열린 문. 너구리에 가린 아래쪽은 어둠을 이어 그린다
door = cut_in(N, E1, (1036, 190, 1118, 358)); low = (yy >= 356).astype(np.float32); door = lay(door, paint((13, 13, 17)), tuck(polygon([(1058, 350), (1082.4, 350), (1082.4, 470), (1058, 470)]), .5) * low); door = lay(door, E1, polygon([(1082, 350), (1110, 350), (1110, 470), (1082, 470)]).astype(np.float32) * low * (np.abs(E1.astype(int)[..., 0] - E1[..., 2]) > 12)); door = lay(door, N, wide(coon, 3) * low)
place.strange('doorShade', door, (1034, 188, 1120, 474))

# ---- 떼고, 옮기고, 물들인 이상한 점
gone = lambda n, a, t=.1, r=13: place.strange(n, swept(N, P, a, t, r), a)
gone('targetGone', (666, 262, 720, 328)); place.strange('registerGone', lay(swept(N, P, (160, 330, 330, 484), .1, 13), N, within((293, 340, 352, 407))), (160, 330, 330, 484)); place.strange('raccoonGone', lay(N, P, wide(coon, 11)), (912, 396, 1138, 560))
rail = lay(N, P, wide(most(*duck), 7) * (yy < 241.5)); wall = within((395, 180, 888, 260)); flock = most(*duck)
def march(k): d = float(cell(95.6 * k)); q = lay(rail, shift(N, flat(-d), flat(0)), shift(flock, flat(-d), flat(0)) * wall); return lay(q, shift(N, flat(95.5 - d), flat(0)), shift(duck[0], flat(95.5 - d), flat(0)) * wall)
place.strange('ducksMove', [march(k) for k in steps(36)], (390, 186, 892, 246))
place.empties['noDuck'] = lay(N, P, wide(duck[3], 7) * (yy < 241.5)); place.strange('duckUpside', lay(lay(N, P, wide(duck[3], 7) * (yy < 241.5)), shift(N, flat(0), 2 * 250 - 2 * yy), shift(duck[3], flat(0), 2 * 250 - 2 * yy) * (yy > 257)), (704, 186, 768, 312))
low_can = lay(N, P, wide(can, 5) * (yy < 356)); place.strange('canFloat', [lay(low_can, spin(shift(N, flat(-5 * np.sin(k * 7)), flat(62 * k)), 528 + 5 * np.sin(k * 7), 342 - 62 * k, .25 * np.sin(k * 9)), spin(shift(can, flat(-5 * np.sin(k * 7)), flat(62 * k)), 528 + 5 * np.sin(k * 7), 342 - 62 * k, .25 * np.sin(k * 9))) for k in steps(16)], (506, 258, 552, 362))
tent = (yy < 112) * np.clip((f[..., 1] - f[..., 0] - 2) / 12, 0, 1) * within((36, 0, 1244, 112)); place.strange('awningRed', dye(N, tuck(cv2.morphologyEx((tent > .4).astype(np.uint8), cv2.MORPH_OPEN, e(5)), .8), .13, .035, .08, 1.0), (36, 0, 1244, 114))
floor = lay(N, P, wide(scarf, 11)); crawl = lambda k: (flat(float(cell(104 * k))), cell(2.6 * np.sin(xx * .09 + k * 40) * edge(k, 0, .06) * edge(1 - k, 0, .06)))
place.strange('scarfCrawl', [lay(floor, shift(N, *crawl(k)), shift(scarf, *crawl(k))) for k in steps(26)], (546, 612, 838, 712))
place.strange('word', [written(N, '맞혀 봐', 626, 536, 36, k, 0) for k in steps(9)], (560, 510, 694, 562))
place.empties['noGun'] = lay(N, P, wide(gun, 9)); place.strange('gunTurn', lay(lay(N, P, wide(gun, 9)), flip(N, 672), flip(gun, 672)), (604, 422, 740, 488))
top = cactus * np.maximum((yy < 602).astype(np.float32), within((1114, 590, 1146, 608))); no_top = lay(N, P, wide(top, 7) * (yy < 602)); place.strange('cactusGrow', [lay(no_top, grow(N, (1130, 606), 1 + .62 * k), grow(top, (1130, 606), 1 + .62 * k) * (yy < 608)) for k in steps(14)], (1080, 484, 1186, 616))
cloud = tuck(cv2.dilate(((f.min(-1) > 112) & (within((450, 172, 524, 208)) > 0)).astype(np.uint8), e(21))); place.strange('cloudGone', lay(fill(N, cloud, 9), N, wide(most(*duck), 5)), (448, 170, 528, 210))
glow_ = oval(640, 139, 13, 17, .3); place.strange('bulbGone', lay(N, fill(N, glow_ > .2, 9), glow_), (622, 118, 658, 160))
wonders.add(place, N, P); place.finish()
nightfall(N, [(203, 252, 260)] + [(x * .8, y * .8, 60) for x, y in ((339, 158), (408, 168), (481, 168), (551, 156), (674, 152), (733, 168), (800, 174), (866, 168), (928, 152), (1050, 156), (1120, 170), (1190, 168), (1262, 156))], place.out + '/dark.webp', [(640, 600, 460)])
