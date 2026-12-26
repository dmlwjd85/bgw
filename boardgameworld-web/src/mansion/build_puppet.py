"""수상한 그림 찾기 · 인형 극장. boardgameworld-web에서: python3 src/mansion/build_puppet.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다(art-src/park/puppet).
base 평소 / plate 움직일 물건을 모두 치운 극장 / e1~e3 이상한 점을 그려 넣은 세 장
"""
from dots import *
import wonders
A, P, E1, E2, E3 = [unstar(load('art-src/park/puppet/' + n + '.webp')) for n in ('base', 'plate', 'e1', 'e2', 'e3')]; P = level(A, P); N = A
flat = lambda v: v * np.ones_like(xx); e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); one = lambda a, **k: lifted(A, P, a, **k); most = lambda *m: np.maximum.reduce(m)
wide = lambda m, n=9, w=.8: tuck(cv2.dilate((m > .3).astype(np.uint8), e(n)), w); f = N.astype(np.float32); poly = lambda pts, w=.6: tuck(polygon(pts), w)
place = Place('puppet', N, more=[E1, E2, E3, (P * .5).astype(np.uint8)]); place.empty = P

# ---- 떼어 낸 물건. 인형은 줄까지 함께 뗀다. 줄에는 뒤의 해와 나무 빛깔이 묻어 있어서 새로 긋는다
LINES = dict(wolf=[[(495, 170), (495, 324)], [(530, 170), (530, 338)], [(541, 170), (543, 384)]], girl=[[(578, 170), (579, 330)], [(612, 170), (610, 332)], [(583, 170), (584, 326)]], wiz=[[(651, 170), (648, 392)], [(664, 170), (669, 340)], [(700, 170), (697, 320)], [(709, 170), (712, 392)]], croc=[[(742, 170), (742, 350)], [(781, 170), (780, 336)], [(789, 170), (791, 340)]])
g_ = P.astype(np.float32); open_ = 1 - cv2.dilate(((g_[..., 0] - g_[..., 1] > 24) & (yy < 226)).astype(np.float32), np.ones((3, 3)))      # 위 장막에 가린 곳은 뺀다
string = lambda k: ink(LINES[k], 1.5) * (yy > 172) * open_; strings = most(*[string(k) for k in LINES]); D = lay(N, np.full_like(N, 1) * np.array([40, 42, 40], np.uint8), strings)
def doll(k, a, body): m = one(a, least=60) * poly(body); return most(tuck(cv2.morphologyEx((m > .4).astype(np.uint8), cv2.MORPH_OPEN, e(5)), .6), string(k))
wolf = doll('wolf', (450, 300, 556, 454), [(450, 454), (450, 398), (478, 356), (484, 328), (500, 316), (532, 316), (550, 352), (556, 380), (556, 454)])
girl = doll('girl', (556, 316, 630, 454), [(558, 454), (558, 380), (570, 352), (572, 330), (590, 321), (606, 326), (616, 344), (628, 384), (630, 454)])
wiz = doll('wiz', (634, 296, 728, 454), [(634, 454), (634, 370), (648, 356), (650, 338), (674, 330), (682, 306), (694, 300), (710, 318), (704, 336), (718, 346), (716, 358), (728, 370), (728, 454)])
croc = doll('croc', (726, 326, 842, 456), [(726, 382), (726, 344), (752, 330), (790, 330), (800, 390), (842, 390), (842, 430), (808, 456), (756, 456), (752, 424), (736, 408)])
dolls = most(wolf, girl, wiz, croc); sun = most(oval(557.6, 265, 34, 34, .05), one((506, 214, 604, 314)) * (np.hypot(xx - 557.6, yy - 265) < 50)); cords = ink([[(557, 170), (557, 228)]], 2.6) * (yy > 172) * open_
swan = one((716, 420, 786, 482)) * wide(tuck(cv2.morphologyEx(((f.min(-1) > 146) & (within((716, 420, 786, 482)) > 0)).astype(np.uint8), cv2.MORPH_CLOSE, e(9))), 9, .6); nut = one((880, 400, 958, 610)); crown = one((384, 568, 470, 652)); clock = one((230, 184, 340, 388)); chair = one((594, 540, 686, 700)); can = one((1050, 550, 1208, 676)); squirrel = one((126, 534, 242, 614)); cloud = one((646, 222, 812, 302), low=20) * (f.min(-1) > 60)

# ---- 늘 움직이는 것. 인형은 줄에 매달려 조금씩 흔들린다
front = lambda img: lay(img, N, swan)
def swing(m, x): under = lay(lay(N, P, wide(m, 7)), N, most(sun, cords, cloud)); return lambda a: front(lay(under, spin(N, x, 150, a), spin(m, x, 150, a)))
for n, m, x, a in [('wolf', wolf, 512, (436, 168, 584, 460)), ('girl', girl, 594, (540, 168, 650, 460)), ('wiz', wiz, 680, (618, 168, 748, 460)), ('croc', croc, 780, (706, 168, 862, 462))]:
    s_ = swing(m, x); place.move(n, [s_(v) for v in np.linspace(-.075, .075, 13)], a)
nest = lay(N, P, wide(squirrel, 9)); puff = np.clip(1.4 - np.hypot((xx - 200) / 34, (yy - 582) / 24), 0, .5) * 2; place.move('breath', [carried(nest, shift(N, xx * 0, cell((612 - yy) * .07 * puff * k)), shift(squirrel, xx * 0, cell((612 - yy) * .07 * puff * k))) for k in (-.6, .8)], (124, 532, 244, 616))

# ---- 고친 그림에서 온 이상한 점
def new(n, img, a, g=None, base=N): place.strange(n, cut_in(base, img, a), a, **({} if g is None else dict(glow=g.astype(np.float32))))
KEEP = dict(crossBones=(1010, 346, 1047, 404), shellEyes=(500, 503, 592, 526), wizardBone=(622, 330, 636, 460))      # 같은 그림에서 함께 바뀐 이웃 물건은 평소대로 둔다
for n, i, a in [('wolfGrin', E1, (478, 312, 548, 378)), ('nutTeeth', E1, (892, 440, 946, 498)), ('cuckooBone', E1, (270, 172, 364, 246)), ('sunAngry', E1, (526, 232, 590, 298)), ('pigBoar', E1, (112, 242, 188, 318)), ('puppetWave', E1, (976, 346, 1050, 452)), ('canEye', E1, (1050, 562, 1100, 610)), ('girlWolf', E1, (572, 322, 616, 372)), ('swanBlack', E1, (716, 420, 786, 482)), ('crownFingers', E1, (384, 568, 470, 652)), ('shoesTip', E1, (796, 538, 958, 694)),
                ('wizardBone', E2, (632, 336, 728, 454)), ('crocBite', E2, (724, 330, 800, 386)), ('stringHand', E2, (546, 180, 638, 256)), ('donkeyBack', E2, (116, 320, 186, 404)), ('henRoast', E2, (104, 408, 188, 492)), ('sawTeeth', E2, (1074, 440, 1184, 486)), ('paintHand', E2, (1066, 378, 1124, 464)), ('castleDragon', E2, (610, 256, 668, 312)), ('shellEyes', E2, (430, 474, 850, 520)), ('fanFace', E2, (934, 606, 1078, 684)), ('swordBone', E2, (300, 634, 428, 698)), ('chairCloak', E2, (478, 492, 596, 700)),
                ('waveHands', E3, (444, 432, 720, 494)), ('nutBack', E3, (880, 400, 958, 610)), ('chestTeeth', E3, (80, 484, 304, 672)), ('puppetFace', E3, (1016, 352, 1049, 402)), ('crossBones', E3, (984, 260, 1102, 382)), ('lampScream', E3, (1160, 196, 1222, 294)), ('shoesMushroom', E3, (796, 594, 958, 694)), ('coneEyes', E3, (252, 294, 314, 388)), ('archFace', E3, (606, 40, 674, 142))]: new(n, lay(i, N, within(KEEP[n])) if n in KEEP else i, a)
new('squirrelSit', E1, (120, 530, 246, 616), None, nest)
grip = poly([(819, 304), (836, 300), (840, 307), (845, 311), (846, 320), (846, 327), (844, 334), (838, 342), (832, 341), (827, 333), (823, 324), (819, 316)], .5); place.strange('curtainFingers', lay(N, E3, grip), (810, 292, 854, 348))
# 잎이 진 숲. 양이 된 구름과 장막을 쥔 손은 빼고, 구름은 제자리에 둔다
sheep = most(poly([(656, 238), (690, 230), (712, 236), (712, 252), (704, 256), (704, 274), (690, 274), (686, 264), (672, 264), (672, 272), (660, 272), (656, 256)]), poly([(716, 252), (738, 248), (752, 252), (782, 256), (782, 270), (776, 280), (778, 296), (764, 298), (750, 290), (746, 300), (734, 298), (732, 282), (722, 278)])); wood = fill(E3, wide(sheep, 13), 7); wood = lay(cut_in(N, wood, (440, 184, 840, 436)), N, most(wide(cloud, 3), wide(grip, 15))); place.strange('forestDead', wood, (438, 182, 842, 438))
lamb = [poly(p, .5) for p in ([(658, 246), (660, 241), (666, 240), (672, 236), (690, 237), (693, 233), (702, 233), (704, 238), (711, 239), (708, 243), (708, 251), (704, 254), (700, 252), (697, 258), (701, 267), (697, 269), (693, 261), (690, 262), (693, 272), (688, 272), (684, 263), (671, 262), (670, 270), (666, 270), (667, 261), (662, 269), (659, 268), (663, 258), (661, 252)], [(718, 259), (726, 257), (727, 252), (734, 250), (741, 253), (744, 256), (757, 254), (768, 256), (774, 261), (780, 266), (777, 271), (776, 278), (771, 283), (773, 293), (769, 294), (765, 285), (764, 294), (760, 295), (760, 285), (747, 286), (743, 297), (738, 296), (740, 284), (735, 293), (731, 291), (736, 281), (733, 274), (727, 275), (722, 271), (723, 262)])]
bare_sky = lay(N, P, wide(cloud, 11) * within((640, 222, 812, 306))); bare_sky = lay(bare_sky, D, strings * wide(cloud, 11)); place.strange('cloudSheep', lay(lay(bare_sky, E3, ink([[(681, 170), (681, 238)], [(750, 170), (750, 257)]], 2.4)), E3, most(*lamb)), (644, 180, 812, 304))

# ---- 떼고, 옮기고, 물들인 이상한 점
gone = lambda n, a, t=.1, r=13: place.strange(n, swept(N, P, a, t, r), a)
gone('nutGone', (878, 398, 960, 612)); gone('chairGone', (592, 538, 688, 702)); gone('fanGone', (932, 604, 1080, 686)); gone('clockGone', (228, 182, 342, 392)); place.strange('squirrelGone', nest, (124, 532, 244, 616))
place.empties['noCroc'] = front(lay(N, P, wide(croc * (yy > 326), 9))); place.empties['noShoes'] = lay(N, P, wide(one((796, 607, 960, 694)), 11)); place.strange('crocTurn', front(lay(lay(N, P, wide(croc * (yy > 326), 9)), flip(N, 782), flip(croc * (yy > 330), 782))), (712, 326, 852, 458))
body = girl * (1 - (string('girl') > .1) * (yy < 330)); no_girl = lay(N, P, wide(body, 7)); place.strange('girlFloat', [front(carried(no_girl, N, body, 0, -float(cell(96 * k)))) for k in steps(24)], (552, 180, 634, 456))      # 줄은 그대로 두고 몸만 올라가 줄이 짧아진다
no_sun = lay(N, P, wide(most(sun, cords), 7)); down = lambda k: float(cell(132 * k)); place.strange('sunSet', [lay(carried(lay(no_sun, shift(N, flat(0), 200 - yy), ink([[(557, 172), (557, 228 + down(k))]], 2.4) * open_), N, sun, 0, down(k)), lay(N, D, wide(sun, 9)), dolls) for k in steps(33)], (500, 178, 616, 446))
pond = lay(N, P, wide(swan, 9)); place.strange('swanSwim', [carried(pond, N, swan, -float(cell(236 * k)), float(cell(1.6 * np.sin(k * 40)))) for k in steps(45)], (478, 416, 790, 484))
ground = lay(N, P, wide(crown, 11)); place.strange('crownFloat', [carried((ground * (1 - .3 * k * oval(426, 640, 38, 9, .8))[..., None]).astype(np.uint8), N, crown, 3 * np.sin(k * 8), -78 * k) for k in steps(20)], (378, 486, 474, 656))
plot = lay(N, P, wide(can, 11)); place.strange('canPour', [lay(plot, spin(N, 1160, 664, -.42 * k), spin(can, 1160, 664, -.42 * k)) for k in steps(16)], (1024, 540, 1212, 690))
cloth = np.clip((f[..., 0] - f[..., 1] - 26) / 22, 0, 1) * np.clip((f[..., 0] - f[..., 2] + 6) / 12, 0, 1) * np.clip((f[..., 2] - f[..., 1] + 4) / 8, 0, 1) * poly([(400, 158), (880, 158), (880, 494), (812, 494), (800, 196), (484, 196), (456, 494), (400, 494)]) * (1 - wide(most(sun, dolls), 3)); place.strange('curtainGreen', dye(N, tuck(cv2.morphologyEx((cloth > .3).astype(np.uint8), cv2.MORPH_CLOSE, e(7)), .8), -.15, .045, .12, 1.05), (398, 156, 882, 496))
shade = np.clip((f[..., 1] - f[..., 2] + 6) / 30, 0, 1) * np.clip(1.25 - np.hypot(xx - 1192, (yy - 246) * .8) / 96, 0, 1); place.strange('lampRed', dye(N, cv2.GaussianBlur(shade.astype(np.float32), (0, 0), 1), .1, .025, .3, .98), (1090, 128, 1280, 372))
wonders.add(place, N, P); place.finish()
nightfall(N, [(1192, 246, 230)] + [(x, 498, 130) for x in (450, 544, 640, 736, 830)], place.out + '/dark.webp', [(640, 330, 300), (640, 640, 420)])
