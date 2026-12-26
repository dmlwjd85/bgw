"""수상한 그림 찾기 · 침실. boardgameworld-web에서: python3 src/mansion/build_bedroom.py
원화는 제미나이 채팅 gemini.google.com/app/88609b97701443b7에서 받았다.
base 평소 / plate 움직일 물건을 모두 치운 방
e1 옷장 속 손·눈이 빈 인형·해골이 된 부인·빈 액자·이불 속 사람·거울 속 아이·시든 장미·앉은 고양이·침대 밑의 눈
e2 여행 가방의 팔·의자에 앉은 아이·붉은 눈의 부인·돌아선 소년·창밖의 얼굴·이 난 시계·컵 속 틀니·해골 발레리나·등 세운 고양이·그림자
e3 슬리퍼를 신은 다리·휘장의 거미·눈알 향수병·빗의 머리카락·촛불을 든 팔·눈알 실뭉치·해골 장식·우는 문·베개의 얼굴
"""
from dots import *
import wonders
A, P, E1, E2, E3 = [corner(load('art-src/mansion/bedroom/' + n + '.webp')) for n in ('base', 'plate', 'e1', 'e2', 'e3')]; P = relight(A, P); one = lambda a, m=None, **k: lifted(A, P, a, only=m, **k); o_ = lambda *L: np.maximum.reduce([oval(*l, .06) for l in L]); flat = lambda v: v * np.ones_like(xx)
# ---- 떼어 낸 물건
cat = furry(A, one((674, 440, 768, 488), trim=False), 84); chair = one((246, 364, 398, 570)); shoes = one((718, 628, 820, 680)); ball = tuck(one((352, 556, 412, 592)) * o_((393.6, 572.2, 13.6, 13.6))); portrait = o_((346.8, 267, 54.5, 69.5))
left = polygon([(720, 638), (745, 638), (758, 641.5), (767, 650), (776, 658), (782.5, 668), (782, 680), (720, 680)]).astype(np.float32)

# ---- 오르골의 발레리나는 바탕에서 지우고 따로 돌린다
girl = polygon([(1161, 423), (1173, 423), (1175.5, 438), (1177.5, 443), (1175, 448), (1169, 449), (1168.6, 455), (1165.6, 455), (1165.4, 449), (1159, 448), (1156.5, 443), (1159.5, 438)]).astype(np.float32); N = fill(A, cv2.dilate(girl, np.ones((5, 5))), 5); place = Place('bedroom', N, more=[E1, E2, E3, (P * .5).astype(np.uint8)]); place.empty = P; girl = tuck(girl)
def pose(w): w = np.sign(w) * max(.3, abs(w)); x = 1167.2 + (xx - 1167.2) / w - xx; return lay(N, shift(A, x, xx * 0), shift(girl, x, xx * 0))
place.move('dancer', [pose(np.cos(tau * i / 12 + .01)) for i in range(12)], (1152, 420, 1182, 458))
FLAMES = [(426, 250.5, 8), (854.3, 250, 8), (1219.5, 398, 9)]; candles(place, N, FLAMES)
quilt = lay(N, P, cv2.GaussianBlur(cv2.dilate(cat, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))), (0, 0), 5)); chest = np.clip(1.35 - np.hypot((xx - 732) / 34, (yy - 464) / 22), 0, .5) * 2; place.move('breath', [carried(quilt, shift(N, xx * 0, cell((486 - yy) * .07 * chest * k)), shift(cat, xx * 0, cell((486 - yy) * .07 * chest * k))) for k in (-.6, .8)], (674, 438, 770, 490))
def tick(i): a = tau * i / 10; x, y = np.sin(a), -np.cos(a); return lay(N, np.zeros_like(N) + np.array([150, 40, 30], np.uint8), ink([[(448.7, 420), (448.7 + 8 * x, 420 + 8 * y)]], 1.4))
place.move('tick', [tick(i) for i in range(10)], (436, 408, 462, 432))
bare = swept(N, P, (244, 362, 400, 572), .3, 13); place.move('rock', [lay(bare, spin(N, 320, 552, a), spin(chair, 320, 552, a)) for a in np.linspace(-.055, .055, 9)], (228, 354, 416, 578))

# ---- 고친 그림에서 온 이상한 점
glare = lambda img, a, c=100: cv2.dilate(((img[..., 0].astype(int) - img[..., 2] > c) & (img[..., 0] > 165)).astype(np.float32), np.ones((3, 3))) * within(a)
def dark_pet(img, a, top=60, k=31): d = cv2.GaussianBlur(img.max(-1), (0, 0), 1.4); m = ((d < top) & (within(a) > 0)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3))); n, l, st, _ = cv2.connectedComponentsWithStats(m); m = (l == 1 + st[1:, 4].argmax()).astype(np.uint8); return tuck(cv2.dilate(cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))), np.ones((3, 3))))
sit = dark_pet(E1, (690, 404, 756, 486)); place.strange('catSit', lay(quilt, E1, sit), (674, 402, 772, 490), glow=glare(E1, (696, 420, 724, 440)))
lump = E1.copy(); hole = cv2.dilate(sit, np.ones((13, 13))); lump = lay(lump, shift(quilt, flat(0), 2.4 * edge(-xx, -752, -694)), tuck(hole, 2.5)); lump = cut_in(quilt, lump, (546, 384, 772, 490), 2); place.strange('lump', wonders.heave(N, (534, 372, 784, 502), [(534, 432), (584, 426), (639, 423), (684, 424.5), (734, 427), (774, 447), (784, 456)], 494, [(630, 30, 20), (636, 62, 26)], front=cat, bare=quilt), (534, 372, 784, 502))
for n, i, a in [('wardrobe', E1, (170, 194, 242, 548)), ('dollEyes', E1, (300, 420, 330, 450)), ('ladyBone', E1, (316, 222, 374, 304)), ('boyGone', E1, (896, 228, 960, 322)), ('mirrorGirl', E1, (1146, 278, 1214, 422)), ('rosesDead', E1, (814, 344, 886, 444)),
                ('trunk', E2, (158, 572, 346, 678)), ('chairBoy', E2, (280, 390, 374, 542)), ('boyBack', E2, (896, 236, 960, 320)), ('alarmTeeth', E2, (438, 416, 460, 431)), ('teeth', E2, (858, 410, 876, 438)), ('catArch', E2, (640, 380, 772, 490)), ('shadow', E2, (884, 330, 986, 556)),
                ('legs', E3, (722, 552, 796, 660)), ('spiderBed', E3, (662, 222, 722, 288)), ('perfumeEye', E3, (1062, 424, 1084, 452)), ('hair', E3, (1076, 440, 1124, 526)), ('armCandle', E3, (410, 256, 462, 338)), ('woolEye', E3, (350, 555, 412, 596)), ('skullCrown', E3, (572, 97, 708, 138)), ('doorFace', E3, (128, 262, 172, 361)), ('pillowFace', E3, (564, 392, 616, 430))]: place.strange(n, cut_in(N, i, a), a)
place.strange('ladyRed', cut_in(N, E2, (330, 242, 368, 280)), (330, 242, 368, 280), glow=glare(E2, (338, 250, 362, 262), 90)); place.strange('underEyes', cut_in(N, E1, (522, 582, 790, 626)), (522, 582, 790, 626), glow=glare(E1, (690, 592, 736, 612), 70))
place.strange('windowFace', cut_in(N, np.clip(E2.astype(np.float32) * 1.45 + 6, 0, 255).astype(np.uint8), (1101, 244, 1131, 336)), (1086, 240, 1134, 340))
place.strange('boneDancer', [N] * 6 + [lay(pose(1), lay(N, E2, girl), turned_over((1152, 418, 1182, 458), k, 0, 1)) for k in np.linspace(0, 1, 12)], (1152, 418, 1182, 458))      # 앞의 여섯 장은 도는 발레리나가 보이는 동안이다

# ---- 떼고, 옮기고, 물들인 이상한 점
cat_acts(place, N, quilt, cat, (722, 484), (670, 436, 774, 492)); place.strange('catTrunk', paste((N * (1 - .4 * oval(252, 616, 42, 7, .8))[..., None]).astype(np.uint8), N, cat, (722, 484), (250, 618), .82), (196, 568, 306, 628))
place.strange('trunkGone', swept(N, P, (152, 572, 352, 700)), (150, 570, 354, 702)); place.strange('stoolGone', swept(N, P, (996, 518, 1120, 668)), (994, 516, 1122, 670)); place.strange('vaseGone', swept(N, P, (820, 340, 890, 443)), (814, 338, 892, 445))
place.strange('alarmGone', swept(N, P, (432, 394, 463.5, 438), .25, 13), (430, 392, 465, 440)); no_shoes = swept(N, P, (714, 624, 824, 684)); place.strange('slippersGone', no_shoes, (712, 622, 826, 686))
def walk(k):
    out = no_shoes; a, b = [np.interp(k * 4 + s, [0, 1, 2, 3, 4, 5], [0, 0, 2, 2, 4, 4]) / 4 for s in (0, 1)]; hop = lambda s: 7 * max(0, np.sin(np.pi * (k * 4 + s - 1) / 1)) if int(k * 4 + s) % 2 else 0
    for m, q, s in ((shoes * (1 - left), a, 0), (shoes * left, b, 1)): out = carried(out, N, tuck(m, .5), 92 * q, 24 * q - hop(s))
    return out
place.strange('slippersWalk', [walk(k) for k in steps(16)], (714, 616, 924, 712)); no_wool = swept(N, P, (350, 554, 414, 594), .3, 13)
def roll(k):
    X, Y, z = 393.6 + 62 * k, 572.2 + 34 * k, 1 + .18 * k; line = [(357, 586), (366, 585.5), (371, 581), (380, 583)] + [(384 + (X - 384) * v, 583 + (Y + 10 - 583) * v + 3 * np.sin(v * 9) * (1 - v)) for v in np.linspace(0, 1, 14)]
    out = lay(lay(no_wool, np.zeros_like(N) + np.array([50, 36, 26], np.uint8), ink([line], 3.2)), np.zeros_like(N) + np.array([176, 148, 112], np.uint8), ink([line], 1.7)); f = lambda i: spin(shift(i, 393.6 + (xx - X) / z - xx, 572.2 + (yy - Y) / z - yy), X, Y, -4.6 * k); return lay(out, f(N), f(ball))
place.strange('woolRoll', [roll(k) for k in steps(16)], (350, 552, 478, 628))
wall = swept(N, P, (284, 190, 416, 346), .2, 31); place.strange('tilt', [lay(wall, spin(N, 346.8, 200, -.15 * k), spin(portrait, 346.8, 200, -.15 * k)) for k in steps(12)], (280, 186, 420, 350))
place.strange('wallWord', [written(N, '일어나', 918, 178, 34, k, .02) for k in steps(8)], (866, 150, 972, 206)); pane = o_((1181.5, 350, 31, 62)); place.strange('palmMirror', lay(N, np.clip(N * 1.6 + 50, 0, 255).astype(np.uint8), hand(1180, 346, 1.35, .1) * pane * .75), (1148, 312, 1212, 384))
# ---- 창과 빛
f = A.astype(np.float32); blue = (f[..., 2] > f[..., 0] * 1.1) & (f[..., 2] > 50); glass = tuck(cv2.morphologyEx((polygon([(1062, 418), (1060, 240), (1066, 190), (1080, 160), (1096, 148), (1112, 162), (1126, 194), (1130, 240), (1130, 424)]) * blue).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3))), .8)
wonders.add(place, N, P); place.finish(glass=glass, flames=[[round(q * .75, 1) for q in p] for p in FLAMES])
nightfall(N, [(422, 370, 250), (426, 255, 150), (854, 255, 170), (1219, 400, 190)], place.out + '/dark.webp', [(960, 590, 220), (1090, 320, 180)]); bolt(glass, (1096, 280), place.out + '/flash.webp')
