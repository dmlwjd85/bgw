"""수상한 그림 찾기 · 현관 홀. boardgameworld-web에서: python3 src/mansion/build_hall.py
원화는 식당과 같은 제미나이 채팅에서 '그 부분만 고쳐 그리기'로 받았다.
room0 평소 / plate 등불·흔들의자·커튼·낙엽을 치운 방 / altA 사슴·인형 머리·유령·의자 손님·빈 초상화·외투 손님·발자국·대문 앞 손님
altB 빈 흔들의자·문틈 손가락·물에 비친 여인·돌아선 소년·빨간 공·창밖 얼굴·아이 그림자 / flash 번개 / dark 깊은 밤 (plate 기준) / turn1·turn2 돌아보는 중간 모습 두 장 / wall 사슴이 없는 벽
"""
import cv2, numpy as np
from dots import *
A_ = 'art-src/mansion/hall/'
def clean(img):                                                             # 오른쪽 아래 제미나이 표시 지우기
    b = box(1200, 641, 1244, 685); g = cv2.cvtColor(img[b], cv2.COLOR_RGB2GRAY).astype(int)
    yy2, xx2 = np.mgrid[-44:44, -44:44]; star = ((g - cv2.medianBlur(g.astype(np.uint8), 41)) > 7) & (np.hypot(xx2, yy2) < 40)
    out = img.copy(); out[b] = cv2.inpaint(img[b], cv2.dilate(star.astype(np.uint8), np.ones((7, 7))), 5, cv2.INPAINT_TELEA); return out
room0, plate, A, B, flash, dark, T1, T2, wall = [clean(load(A_ + n + '.webp')) for n in ['room0', 'plate', 'altA', 'altB', 'flash', 'dark', 'turn1', 'turn2', 'wall']]

def part(src, area, low=12, close=15, least=300, base=room0):
    """src가 평소와 달라진 곳만 빈 방 위에 얹는다"""
    m = matte(base, src, area, low, close, least)[..., None]; out = plate.copy(); b = box(*area)
    out[b] = (plate[b] * (1 - m[b]) + src[b] * m[b]).astype(np.uint8); return out

# --- 낙엽은 바닥에 남기고 움직이는 것만 치운 방
leaves = matte(room0, plate, (140, 556, 640, 712), 12, 7, 90); chair_area = np.zeros((H, W), np.float32)
cv2.fillPoly(chair_area, [np.int32(np.array([(140, 440), (330, 440), (330, 640), (345, 664), (262, 694), (200, 690), (148, 652)]) * K)], 1.)
leaves *= 1 - chair_area
room = (plate * (1 - leaves[..., None]) + room0 * leaves[..., None]).astype(np.uint8)

# --- 떼어 낸 물건의 모양
half = [(637, 70), (637, 80), (633.5, 81.5), (633.5, 89.5), (637.5, 92), (630, 95.5), (630, 100.5), (622.6, 104), (620.6, 112), (612, 117), (606.4, 114.6), (607, 121.4), (611.4, 126), (619.6, 167.4), (617.4, 172), (618, 181), (624.6, 181), (632, 187), (637.6, 190), (638, 195), (640, 199)]
lantern = polygon(half + [(1280.6 - x, y) for x, y in half[::-1]])
chain = matte(room0, plate, (632, 0, 649, 80), 14, 5, 40)
left = matte(room0, plate, (1003, 95, 1066, 436), 9, 9, 900); right = matte(room0, plate, (1118, 22, 1238, 676), 9, 9, 900)
chair = matte(room0, plate, (136, 440, 346, 700), 15, 5, 900, fill=False)
R = np.maximum.reduce([lantern, chain, left, right, chair])

# --- 비가 보이는 곳: 열린 문과 깨진 창
door = cv2.GaussianBlur(polygon([(203, 334), (205, 302), (212, 277), (224, 256), (236, 242), (249, 262), (257, 285), (262, 315), (263, 345), (263, 480), (261, 542), (203, 546)]).astype(np.float32), (0, 0), 1.6)
f = plate.astype(np.float32); glass = np.zeros((H, W), np.uint8); q = box(1064, 128, 1168, 470)
glass[q] = (((f[..., 2] > f[..., 0] * 1.2) & (f[..., 2] > 40))[q]) * 255
glass = cv2.GaussianBlur(cv2.morphologyEx(glass, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), (3, 3), 0) / 255.
puddle = cv2.GaussianBlur(polygon([(614, 657), (632, 648), (660, 641), (682, 628), (722, 624), (762, 626), (786, 637), (808, 645), (816, 653), (802, 664), (776, 665), (752, 676), (716, 679), (686, 672), (640, 671), (622, 666)]).astype(np.float32), (0, 0), 2)
flame = flames([(640.4, 141, 11)]) * np.clip((yy - 126) / 4, 0, 1) * np.clip((7 - np.abs(xx - 640.4)) / 3, 0, 1)      # 등불 창살은 휘지 않게 촛불만

deer = (4, 14, 222, 284)
turn_deer = drift([
    (61, 30, 61.5, 38), (88, 26.5, 84.5, 35), (96, 45, 96, 51), (49.5, 54, 55, 60), (66, 62, 66.5, 66), (71, 78, 64, 80), (81, 98, 68, 98), (100, 108, 90, 111), (127, 122, 115, 125), (105, 75, 91, 86), (142, 93, 117.5, 94),
    (134, 130, 122, 133), (156.5, 68, 173, 65), (171, 57, 184, 51), (194.5, 64, 205, 57), (184, 93, 198, 85), (172, 126, 167, 121), (181, 117, 189, 110), (206, 101, 208, 95), (166, 112, 158, 98), (157, 134, 150, 133),
    (97, 121, 85, 123), (120, 148, 113, 148), (185, 140, 184.5, 132), (167, 155, 157, 150), (139.5, 157.5, 118, 155), (168, 158, 155, 160), (174, 183, 138, 178), (165, 196, 138, 191), (181, 186, 148, 181), (157, 189, 128, 183),
    (140, 133, 131, 131), (120, 176, 111, 176), (147, 197, 146, 196)], deer, [(62, 177), (100, 280), (130, 240), (80, 205), (105, 215), (146, 214), (125, 235), (60, 240), (180, 210), (200, 240)])

# ---- 평소 모습
N = room0; place = Place('hall', N, more=[A, B, (flash * .9).astype(np.uint8), dark])
only = lambda img, a: (lambda o: (o.__setitem__(box(*a), img[box(*a)]), o)[1])(N.copy())
hung = np.maximum(lantern, chain).astype(np.float32); drapes = np.maximum(left * (xx < 1070) * (xx > 1000), right * (xx > 1112)).astype(np.float32)
def without(m): return lay(N, room, m.astype(np.float32))                                          # 그 물건만 치운 모습
within = lambda a: ((xx > a[0]) & (xx < a[2]) & (yy > a[1]) & (yy < a[3])).astype(np.float32)
soft_edge = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1)

# ---- 늘 움직이는 것
tree = door * ((xx > 198) & (xx < 268) & (yy > 236) & (yy < 420)) * soft_edge(yy, 400, 300)
place.move('tree', [shift(N, cell(tree * v), tree * 0) for v in (-2.7, -1.35, 1.35, 2.7)], (196, 234, 272, 424))
no_drape = without(drapes)
def breeze(t):
    f = tau * t; r = xx > 1090; top, end = np.where(r, 40, 128), np.where(r, 338, 350); w = np.sin(np.pi * np.clip((yy - top) / (end - top), 0, 1)) ** 2
    dx = cell(w * np.where(r, 11, -8) * (.3 * np.sin(f) + .2 * np.sin(2 * f + 1) + .5 + .35 * np.sin(2 * f - yy * .02)) + w * 2 * np.sin(f - yy * .045 + xx * .05)).astype(np.float32); return lay(no_drape, shift(N, dx, dx * 0), shift(drapes, dx, dx * 0))
wind = [breeze(i / 12) for i in range(12)]; place.move('curtainL', wind, (990, 88, 1080, 444)); place.move('curtainR', wind, (1096, 16, 1248, 684))
dilated = cv2.dilate(hung, np.ones((15, 15))); b = box(520, 0, 780, 240); glow = np.clip((cv2.GaussianBlur(N, (0, 0), 6).astype(np.float32) + 4) / (cv2.GaussianBlur(room, (0, 0), 6) + 4), .5, 4)
soak = np.clip(glow[b] * 60, 0, 255).astype(np.uint8); soak = cv2.inpaint(soak, (dilated[b] > .02).astype(np.uint8), 9, cv2.INPAINT_TELEA); glow[b] = cv2.GaussianBlur(soak, (0, 0), 5) / 60.        # 등불이 벽에 남기는 빛
no_lamp = lay(N, np.clip(room * glow, 0, 255).astype(np.uint8), cv2.GaussianBlur(dilated, (0, 0), 2) * within((560, 0, 720, 212))); swung = lambda a: lay(no_lamp, spin(N, 640, -14, a), spin(hung, 640, -14, a))
place.move('lantern', [swung(a) for a in np.linspace(-.048, .048, 7)], (576, 0, 704, 214))
def groove(t):                                                                 # 도는 음반의 빛줄기
    x, y = (xx - 1148) / 33, (yy - 509.5) / 7.4; r = np.hypot(x, y); g = np.arctan2(y, x) - tau * t; disc = np.clip((1 - r) / .07, 0, 1) * (xx < 1168); out = N.astype(np.float32) + (disc * (r > .42) * np.abs(np.cos(g)) ** 14 * (1 - .4 * r))[..., None] * np.array([80, 88, 100]); tag = disc * (r < .36) * (np.cos(g) > .7); return lay(np.clip(out, 0, 255).astype(np.uint8), np.full_like(N, 1) * np.array([217, 184, 107], np.uint8), (tag * .8).astype(np.float32))
place.move('disc', [groove(i / 12) for i in range(12)], (1108, 494, 1190, 526))

# ---- 이상한 점
def near_by(src, foot, size, drop=0): return shift(src, (foot[0] + (xx - foot[0]) / size) - xx, (foot[1] + (yy - foot[1] - drop) / size) - yy)
unlike = lambda a, b: np.clip((np.abs(a.astype(np.float32) - b).max(-1) / 255 - .02) / .07, 0, 1)
steps = lambda n: np.linspace(0, 1, n + 1)[1:]
way = np.zeros((H, W, 2), np.float32); way[box(*deer)] = (turn_deer.astype(np.float32) - 128) / 3; shapes = []
for src in (room0, A):
    m = matte(wall, src, deer, 13, 5, 60); shapes.append(np.maximum(m, cv2.GaussianBlur(cv2.morphologyEx((m > .5).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9))).astype(np.float32), (0, 0), .9)))
def turning(k):
    p, q = [v.transpose(2, 0, 1) for v in (-way * k, way * (1 - k))]; one, two = shift(shapes[0], *p) * (1 - k), shift(shapes[1], *q) * k; t = np.maximum(one + two, .01)[..., None]
    head = (shift(N, *p) * one[..., None] + shift(A, *q) * two[..., None]) / t; w = np.minimum(1, one + two)[..., None]; return lay(N, wall * (1 - w) + head * w, within((8, 18, 218, 280)))
eyes = np.clip((A[..., 0].astype(np.float32) - A[..., 2] - 60) / 40, 0, 1) * (A[..., 0] > 130) * np.clip(1.5 - np.hypot((xx - 140) / 34, (yy - 152) / 16), 0, 1)
place.strange('deer', [turning(k) for k in steps(11)], deer, glow=[eyes * (k > .8) for k in steps(11)])
place.strange('doll', lay(N, B, chair * within((136, 440, 346, 700))), (130, 440, 350, 704)); place.strange('girl', only(A, (421, 257, 508, 373)), (418, 254, 512, 376))
def child(k): g, r = [near_by(i, (626, 374), .76 + .26 * k, -2) for i in (A, N)]; a = (k * unlike(g, r) * within((596, 222, 650, 374)) * .95).astype(np.float32); return lay(N, g, a), a
walk = [child(k) for k in steps(9)]; place.strange('landing', [f for f, _ in walk], (590, 214, 662, 382), glow=[a for _, a in walk])
place.strange('sheet', [only(T, (858, 406, 1082, 674)) for T in (T1, T2, A)], (856, 404, 1084, 676))
still = without(chair * within((136, 440, 346, 700)))
def rock(a): shade = 1 - .42 * np.clip(1.3 - np.hypot((xx - 238 - a * 90) / 92, (yy - 672) / 17), 0, 1) * soft_edge(yy, 640, 660); c = chair * within((136, 440, 346, 700)); return lay((still * shade[..., None]).astype(np.uint8), spin(N, 246 + a * 150, 690, a), spin(c, 246 + a * 150, 690, a))
place.strange('rocking', [rock(a) for a in np.linspace(-.062, .062, 11)], (110, 420, 380, 712))
place.strange('lantern', [swung(a) for a in steps(12) * .2], (540, 0, 760, 230))
place.strange('neck', [only(T, (174, 454, 278, 562)) for T in (T1, T2, A)], (172, 452, 280, 564)); place.strange('coat', only(A, (8, 288, 180, 416)), (4, 284, 184, 420), glow=(np.clip((A[..., 0].astype(np.float32) - 90) / 40, 0, 1) * np.clip(1.4 - np.hypot((xx - 92) / 26, (yy - 318) / 12), 0, 1)).astype(np.float32))
place.strange('boy', [only(T, (778, 256, 866, 373)) for T in (T1, T2, B)], (766, 248, 880, 382)); place.strange('ball', only(B, (680, 462, 738, 522)), (676, 458, 742, 526)); place.strange('shadow', only(B, (820, 436, 868, 528)), (816, 432, 872, 532))
far = 1 - soft_edge(xx + (720 - yy) * .25, 500, 650); wet = np.clip(N + (A.astype(np.float32) - N) * 1.7, 0, 255).astype(np.uint8)
place.strange('steps', [lay(N, wet, (within((490, 574, 660, 716)) * soft_edge(k - far * .8, 0, .2)).astype(np.float32)) for k in steps(10)], (486, 570, 664, 720))
gate = part(A, (203, 384, 264, 446), 9, 9, 60, base=room0); g = within((206, 388, 262, 443)) * unlike(gate, N); place.strange('gate', lay(N, gate, g.astype(np.float32)), (203, 384, 264, 446), glow=(g * (gate[..., 0] > 130)).astype(np.float32))
def grip(k): dx = 15 * (1 - k); c, r = shift(B, np.minimum(dx, 410 - xx), xx * 0), shift(N, np.minimum(dx, 410 - xx), xx * 0); return lay(N, c, (min(1, k * 1.4) * within((372, 372, 409, 436)) * unlike(c, r)).astype(np.float32))
place.strange('fingers', [grip(k) for k in steps(9)], (364, 366, 412, 440)); place.strange('puddle', only(B, (612, 620, 820, 684)), (606, 616, 826, 688))
ghost = within((1064, 294, 1168, 398)) * unlike(B, N) * (1 - drapes); place.strange('face', lay(N, B, ghost.astype(np.float32)), (1060, 290, 1172, 402), glow=(ghost * (B[..., 0] > 110)).astype(np.float32))
place.finish(glass=np.maximum(door, glass) * (1 - np.maximum(drapes, chair)))
calm = np.maximum(drapes, np.maximum(hung, chair * within((136, 440, 346, 700)))); calm = cv2.resize(calm.astype(np.float32), (1280, 720), interpolation=cv2.INTER_AREA)[..., None]
veil = lambda cap: lambda r: r * (1 - calm) + np.minimum(r.mean(-1, keepdims=True) * np.array([.95, 1, 1.06]), cap) * calm      # 커튼과 의자에 뒤 창의 무늬가 비치지 않게
light(flash, plate, place.out + '/flash.webp', fix=veil(np.where(np.mgrid[0:720, 0:1280][1] < 400, 1.25, 1.9)[..., None])); light(dark, plate, place.out + '/dark.webp', fix=veil(4))
