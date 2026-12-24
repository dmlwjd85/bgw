"""수상한 저택 · 현관 홀 그림 준비. boardgameworld-web에서: python3 src/mansion/build_hall.py
원화는 식당과 같은 제미나이 채팅에서 '그 부분만 고쳐 그리기'로 받았다.
room0 평소 / plate 등불·흔들의자·커튼·낙엽을 치운 방 / altA 사슴·인형 머리·유령·의자 손님·빈 초상화·외투 손님·발자국·대문 앞 손님
altB 빈 흔들의자·문틈 손가락·물에 비친 여인·돌아선 소년·빨간 공·창밖 얼굴·아이 그림자 / flash 번개 / dark 깊은 밤 (plate 기준)
"""
import cv2, numpy as np
from art_kit import *
S, O = 'art-src/mansion/hall/', 'public/mansion/hall/'
def clean(img):                                                             # 오른쪽 아래 제미나이 표시 지우기
    b = box(1200, 641, 1244, 685); g = cv2.cvtColor(img[b], cv2.COLOR_RGB2GRAY).astype(int)
    yy2, xx2 = np.mgrid[-44:44, -44:44]; star = ((g - cv2.medianBlur(g.astype(np.uint8), 41)) > 7) & (np.hypot(xx2, yy2) < 40)
    out = img.copy(); out[b] = cv2.inpaint(img[b], cv2.dilate(star.astype(np.uint8), np.ones((7, 7))), 5, cv2.INPAINT_TELEA); return out
room0, plate, A, B, flash, dark = [clean(load(S + n + '.webp')) for n in ['room0', 'plate', 'altA', 'altB', 'flash', 'dark']]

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
flame = flames([(640.4, 141, 11)])

save(room, O + 'room.webp', 90)
alt = collect([(A, (4, 14, 222, 284)), (A, (4, 284, 184, 420)), (A, (406, 254, 524, 382)), (A, (590, 214, 660, 382)), (A, (856, 404, 1084, 676)), (A, (486, 570, 664, 720)),
               (part(A, (203, 384, 264, 446), 9, 9, 60), (203, 384, 264, 446)), (room0, (598, 0, 682, 206)), (room0, (1000, 90, 1070, 440)), (room0, (1112, 18, 1242, 680))])
c = box(130, 446, 350, 704); alt[c] = room0[c]; save(alt, O + 'alt.webp')
alt2 = collect([(A, (130, 440, 350, 704)), (B, (364, 366, 412, 440)), (B, (766, 248, 880, 382)), (B, (676, 458, 742, 526)), (B, (816, 432, 872, 532)), (B, (606, 616, 826, 688)),
                (part(B, (1060, 290, 1172, 402), 12, 9, 120), (1060, 290, 1172, 402))])
b = box(130, 440, 350, 704); alt2[box(4, 10, 224, 274)] = B[b]; save(alt2, O + 'alt2.webp')       # 빈 흔들의자는 왼쪽 위 빈자리에(-126, -430)
save(np.dstack([to8(flame), to8(puddle), to8(np.maximum(door, glass))]), O + 'mask.png')
save(np.dstack([to8(R), np.zeros((H, W, 2), np.uint8)]), O + 'cut.png')
light(flash, plate, O + 'flash.webp'); light(dark, plate, O + 'dark.webp')
