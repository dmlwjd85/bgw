"""수상한 저택 그림 준비: 제미나이 원화 3장(2720×1530)을 움직일 수 있게 나눈다. 새로 그리지 않는다.
쓰는 법(저장소 맨 위에서): python3 boardgameworld-web/src/mansion/build_art.py
원화(boardgameworld-web/art-src/mansion): room0(평소), altA(초상화·거울·문·여인·오른쪽 잔), altB(시계·추·투구·촛불·의자·왼쪽 잔)
제미나이 채팅: gemini.google.com/app/88609b97701443b7
세 장은 같은 채팅에서 '그 부분만 고쳐 그리기'로 받아 한 점도 어긋나지 않는다.
- room.webp : 평소의 방. 시계추는 빼 두고 게임이 흔든다
- alt.webp  : 이상한 일이 벌어진 모습만 모은 그림. 시계추 자리에는 원래 시계추가 있다
- cut.png   : R 오른쪽 유리잔, G 시계추를 오려 낸 모양, B 시계추를 가리는 무게추
- mask.png  : R 촛불이 흔들리는 폭, G 벽난로 불, B 유리창
아래 좌표는 모두 1280×720 기준이다.
"""
import cv2, numpy as np
from PIL import Image
S = 'boardgameworld-web/art-src/mansion/'
O = 'boardgameworld-web/public/mansion/'
W, H, K = 2560, 1440, 2.0
load = lambda n: np.array(Image.open(S + n).convert('RGB').resize((W, H), Image.LANCZOS))
room0, A, B = load('room0.webp'), load('altA.webp'), load('altB.webp')
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / K
box = lambda x0, y0, x1, y1: (slice(int(y0 * K), int(y1 * K)), slice(int(x0 * K), int(x1 * K)))
room = room0.copy()

# --- 오른쪽 아래 제미나이 표시를 마룻바닥으로 메운다
m = np.zeros((H, W), np.uint8); cv2.circle(m, (int(1222 * K), int(663 * K)), int(19 * K), 255, -1)
hole = box(1200, 641, 1244, 685)
diff = cv2.cvtColor(room[hole], cv2.COLOR_RGB2GRAY).astype(int); med = cv2.medianBlur(diff.astype(np.uint8), 61).astype(int)
star = np.zeros((H, W), np.uint8); star[hole] = ((diff - med) > 9) * 255
star = cv2.dilate(star, np.ones((9, 9), np.uint8)) & m
side = np.roll(room, (int(13 * K), int(30 * K)), (0, 1))     # 마룻결 방향으로 옆에서 떠 온다
a = cv2.GaussianBlur(star, (0, 0), 2)[..., None] / 255.; room = (room * (1 - a) + side * a).astype(np.uint8)

# --- 유리창: 창 자리 안에서 푸른 칸만
f = room.astype(np.float32); glass = np.zeros((H, W), np.uint8)
blue = ((f[..., 2] > f[..., 0] * 1.22) & (f[..., 2] > 38)).astype(np.uint8) * 255
for x0, y0, x1, y1 in [(945, 200, 981, 448), (1044, 140, 1099, 462), (1197, 40, 1280, 486)]:
    glass[box(x0, y0, x1, y1)] = blue[box(x0, y0, x1, y1)]
glass = cv2.morphologyEx(glass, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(glass)
for i in range(1, n):
    if st[i, 4] < 260: glass[lab == i] = 0

# --- 촛불: 심지는 그대로, 위로 갈수록 크게 눕는다 (가운데 x, y, 불꽃 반 높이)
flames = [(555, 108, 9), (587, 90, 9), (640.5, 83, 9.5), (694, 91, 9), (725.5, 108, 9), (569.5, 127, 8), (712, 127.5, 8), (601.5, 134, 7), (680, 133, 7),
          (553, 333.5, 4.5), (565, 326, 4.5), (576.5, 333, 4.5), (704, 333.5, 4.5), (716, 326, 4.5), (727.5, 333, 4.5),
          (640, 451, 10), (612.5, 465, 9), (668, 465, 9)]
R = np.zeros((H, W), np.float32)
for x, y, h in flames:
    up = np.clip((y + h * .8 - yy) / (h * 1.8), 0, 1); side = np.clip(2 - np.abs(xx - x) / (h * .45), 0, 1); cap = np.clip((yy - (y - h * 1.9)) / (h * .5), 0, 1)
    R = np.maximum(R, up * side * cap * min(1, h / 10))

# --- 벽난로 불: 타는 색만 부드럽게
f = room.astype(np.float32); hot = ((f[..., 0] > 205) & (f[..., 1] > 88) & (f[..., 2] < 190) & (f[..., 0] - f[..., 2] > 70)).astype(np.float32)
sel = np.zeros((H, W), np.float32); sel[box(207, 474, 251, 566)] = 1
G = cv2.GaussianBlur(cv2.dilate(hot * sel, np.ones((9, 9))), (0, 0), 4) * np.clip((xx - 207) / 4, 0, 1) * np.clip((568 - yy) / 26, 0, 1) * np.clip((254 - xx) / 5, 0, 1)

# --- 오려 내기: 두 그림의 차이가 곧 모양이다
def matte(other, x0, y0, x1, y1, low, high, close):
    d = np.zeros((H, W), np.float32); b = box(x0, y0, x1, y1)
    v = np.abs(cv2.GaussianBlur(room0, (3, 3), 0)[b].astype(np.float32) - cv2.GaussianBlur(other, (3, 3), 0)[b]).max(-1)
    solid = cv2.morphologyEx((v > low).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (close, close)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(solid); keep = np.zeros_like(solid)
    for i in range(1, n):
        if st[i, 4] > 150: keep[lab == i] = 1
    d[b] = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), .8)
    return np.clip(d, 0, 1)
edge = [(676, 568), (681, 566), (688, 565.6), (694, 566.4), (697.6, 568.2), (699, 577), (699.4, 584), (698.4, 590), (695.8, 595), (692, 598.4), (689.8, 601), (689, 607), (689.4, 616), (691, 620),
        (696, 621.4), (698.2, 624), (696, 626.8), (688, 628), (680, 627.4), (675.4, 625), (675, 622.6), (679, 620.8), (683.8, 620), (684.6, 616), (684.8, 607), (684, 600.4), (678.6, 595.6), (675, 589), (674, 582), (674.6, 574)]
cup = np.zeros((H, W), np.uint8); cv2.fillPoly(cup, [np.int32(np.array(edge) * K * 16)], 255, cv2.LINE_AA, 4); cup = cup / 255.
bob = matte(B, 93, 392, 122, 548, 12, 20, 5)               # 시계추만: 막대 틀과 둥근 추. 옆의 무게추는 뺀다
shape = np.zeros((H, W), np.float32); shape[box(97.6, 392, 108.4, 502)] = 1; shape[box(101.5, 500, 106, 541)] = 1
shape = np.maximum(shape, (np.hypot(xx - 102.8, yy - 510.6) < 10.2).astype(np.float32)); bob *= shape
gold = B.astype(int); near = np.zeros((H, W), np.float32)   # 추 앞을 가리는 무게추 두 개
q = box(94, 392, 118, 460); near[q] = ((gold[q][..., 0] - gold[q][..., 2]) > 34)
near = cv2.GaussianBlur(cv2.morphologyEx(near, cv2.MORPH_CLOSE, np.ones((7, 7))), (0, 0), .8)
room[box(92, 384, 124, 552)] = B[box(92, 384, 124, 552)]

# --- 이상한 모습 모으기
alt = np.zeros_like(room)
for src, areas in [(A, [(196, 135, 276, 350), (408, 258, 511, 402), (598, 246, 682, 374), (764, 262, 874, 520), (660, 556, 716, 646)]),
                   (B, [(84, 284, 134, 360), (1050, 284, 1116, 352), (700, 84, 748, 142), (780, 500, 1010, 720), (506, 556, 606, 664)])]:
    for a in areas: alt[box(*a)] = src[box(*a)]
alt[box(92, 384, 124, 552)] = room0[box(92, 384, 124, 552)]

to8 = lambda a: np.clip(a * 255, 0, 255).astype(np.uint8)
Image.fromarray(np.dstack([to8(R), to8(G), cv2.GaussianBlur(glass, (3, 3), 0)])).save(O + 'mask.png')
Image.fromarray(np.dstack([to8(cup), to8(bob), to8(near)])).save(O + 'cut.png')
Image.fromarray(room).save(O + 'room.webp', quality=90, method=6)
Image.fromarray(alt).save(O + 'alt.webp', quality=88, method=6)
