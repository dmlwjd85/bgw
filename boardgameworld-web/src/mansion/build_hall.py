"""수상한 저택 · 현관 홀 그림 준비. boardgameworld-web에서: python3 src/mansion/build_hall.py
원화는 식당과 같은 제미나이 채팅에서 '그 부분만 고쳐 그리기'로 받았다.
room0 평소 / plate 등불·흔들의자·커튼·낙엽을 치운 방 / altA 사슴·인형 머리·유령·의자 손님·빈 초상화·외투 손님·발자국·대문 앞 손님
altB 빈 흔들의자·문틈 손가락·물에 비친 여인·돌아선 소년·빨간 공·창밖 얼굴·아이 그림자 / flash 번개 / dark 깊은 밤 (plate 기준) / turn1·turn2 돌아보는 중간 모습 두 장 / wall 사슴이 없는 벽
"""
import cv2, numpy as np
from art_kit import *
S, O = 'art-src/mansion/hall/', 'public/mansion/hall/'
def clean(img):                                                             # 오른쪽 아래 제미나이 표시 지우기
    b = box(1200, 641, 1244, 685); g = cv2.cvtColor(img[b], cv2.COLOR_RGB2GRAY).astype(int)
    yy2, xx2 = np.mgrid[-44:44, -44:44]; star = ((g - cv2.medianBlur(g.astype(np.uint8), 41)) > 7) & (np.hypot(xx2, yy2) < 40)
    out = img.copy(); out[b] = cv2.inpaint(img[b], cv2.dilate(star.astype(np.uint8), np.ones((7, 7))), 5, cv2.INPAINT_TELEA); return out
room0, plate, A, B, flash, dark, T1, T2, wall = [clean(load(S + n + '.webp')) for n in ['room0', 'plate', 'altA', 'altB', 'flash', 'dark', 'turn1', 'turn2', 'wall']]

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

save(room, O + 'room.webp', 90)
alt = collect([(A, (4, 14, 222, 284)), (A, (4, 284, 184, 420)), (A, (406, 254, 524, 382)), (A, (590, 214, 660, 382)), (A, (856, 404, 1084, 676)), (A, (486, 570, 664, 720)),
               (part(A, (203, 384, 264, 446), 9, 9, 60), (203, 384, 264, 446)), (room0, (598, 0, 682, 206)), (room0, (1000, 90, 1070, 440)), (room0, (1112, 18, 1242, 680))])
c = box(130, 446, 350, 704); alt[c] = room0[c]; save(alt, O + 'alt.webp')
alt2 = collect([(A, (130, 440, 350, 704)), (B, (364, 366, 412, 440)), (B, (766, 248, 880, 382)), (B, (676, 458, 742, 526)), (B, (816, 432, 872, 532)), (B, (606, 616, 826, 688)),
                (part(B, (1060, 290, 1172, 402), 12, 9, 120), (1060, 290, 1172, 402))])
b = box(130, 440, 350, 704); alt2[box(4, 10, 224, 274)] = B[b]                                      # 빈 흔들의자는 왼쪽 위 빈자리에(-126, -430)
for T, doll, boy, sheet in [(T1, (724, -436), (0, -240), (30, 0)), (T2, (834, -436), (400, 160), (-486, 40))]:   # 돌아보는 중간 모습
    move(alt2, T, (174, 454, 278, 562), *doll); move(alt2, T, (766, 248, 880, 382), *boy); move(alt2, T, (858, 406, 1082, 674), *sheet)
deer = (4, 14, 222, 284); move(alt2, wall, deer, 236, -4); save(alt2, O + 'alt2.webp')
cut = np.dstack([to8(R), np.zeros((H, W, 2), np.uint8)])
# --- 사슴: 옆을 보던 머리가 정면으로 돌아오는 길, 그리고 두 모습의 모양(오른쪽으로 236 옮겨 담는다)
cut[box(*deer)][..., 1:] = drift([
    (61, 30, 61.5, 38), (88, 26.5, 84.5, 35), (96, 45, 96, 51), (49.5, 54, 55, 60), (66, 62, 66.5, 66), (71, 78, 64, 80), (81, 98, 68, 98), (100, 108, 90, 111), (127, 122, 115, 125), (105, 75, 91, 86), (142, 93, 117.5, 94),
    (134, 130, 122, 133), (156.5, 68, 173, 65), (171, 57, 184, 51), (194.5, 64, 205, 57), (184, 93, 198, 85), (172, 126, 167, 121), (181, 117, 189, 110), (206, 101, 208, 95), (166, 112, 158, 98), (157, 134, 150, 133),
    (97, 121, 85, 123), (120, 148, 113, 148), (185, 140, 184.5, 132), (167, 155, 157, 150), (139.5, 157.5, 118, 155), (168, 158, 155, 160), (174, 183, 138, 178), (165, 196, 138, 191), (181, 186, 148, 181), (157, 189, 128, 183),
    (140, 133, 131, 131), (120, 176, 111, 176), (147, 197, 146, 196)], deer, [(62, 177), (100, 280), (130, 240), (80, 205), (105, 215), (146, 214), (125, 235), (60, 240), (180, 210), (200, 240)])
for i, src in enumerate([room0, A]):
    b = box(*deer); m = matte(wall, src, deer, 13, 5, 60); m = np.maximum(m, cv2.GaussianBlur(cv2.morphologyEx((m > .5).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9))).astype(np.float32), (0, 0), .9))
    cut[box(240, 10, 458, 280)][..., 1 + i] = to8(m[b])
save(np.dstack([to8(flame), to8(puddle), to8(np.maximum(door, glass))]), O + 'mask.png')
save(cut, O + 'cut.png')
light(flash, plate, O + 'flash.webp'); light(dark, plate, O + 'dark.webp')
