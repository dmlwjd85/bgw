"""Index artwork boundaries without modifying the art. Raw candidates for visual review with opencv-python-headless 5.1."""
import json
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor

import cv2 as cv
import numpy as np

ROOT = Path(__file__).resolve().parent
ART = ROOT / '../../public/lens'
cv.setNumThreads(1)
# All boundaries are relative to a 340-unit short side. Each record stores the
# bounding box, an optional plain backdrop colour and a local polygon.
def features(path):
    original = cv.imread(str(path))
    scale = 340 / min(original.shape[:2])
    rgb = cv.cvtColor(cv.resize(original, None, fx=scale, fy=scale, interpolation=cv.INTER_AREA), cv.COLOR_BGR2RGB)
    height, width = rgb.shape[:2]
    smooth = cv.GaussianBlur(rgb, (5,5), 0.95)
    light, a, b = cv.split(cv.cvtColor(smooth, cv.COLOR_RGB2Lab))
    detector = cv.MSER_create(4, 20, 1110, 0.65, 0.15)
    sky = path.parent.name == 'extra' and (int(path.stem) - 1) % 15 in (2,5,8,11)
    choices = []
    seen = set()
    for channel in (light, a, b, cv.cvtColor(smooth, cv.COLOR_RGB2HSV)[:,:,1].copy()):
        regions, boxes = detector.detectRegions(channel)
        for points, (x,y,w,h) in zip(regions, np.asarray(boxes).tolist()):
            cx, cy = x+w/2, y+h/2
            if not (18 <= cx <= width-18 and 18 <= cy <= height-18): continue
            if max(w,h)>37 or min(w,h)<5 or min(w,h)<0.32*max(w,h): continue
            if min(x,y,width-x-w,height-y-h)<4 or len(points)<0.32*w*h: continue
            key = (x,y,w,h)
            if key in seen: continue
            seen.add(key)
            mask = np.zeros((h+8,w+8), np.uint8)
            mask[points[:,1]-y+4,points[:,0]-x+4] = 1
            outline = max(cv.findContours(mask,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE)[0],key=cv.contourArea)
            area = cv.contourArea(outline)
            if area < 14 or len(points) < area*.83: continue
            compact = 4*np.pi*area/cv.arcLength(outline, True)**2
            if compact<.14: continue
            outer = cv.dilate(mask, np.ones((7,7),np.uint8)) - cv.dilate(mask,np.ones((3,3),np.uint8))
            roi = smooth[y-4:y+h+4,x-4:x+w+4]
            mean, spread = cv.meanStdDev(roi,mask=mask)
            bg, noise = cv.meanStdDev(roi,mask=outer)
            contrast = np.linalg.norm(mean-bg)/1.732
            if contrast<12: continue
            chroma = np.ptp(mean)
            # Prefer compact details separated from the background on all sides.
            score = min(1, area/175)**.55 * min(1, 620/area) * compact**.45
            score *= (min(110,contrast)+min(100,chroma)*.65)/(40+spread.mean()+noise.mean()*.6)
            erase = noise.max()<15 and contrast>45 and area<390 and compact>.39
            if erase: score *= 1.25
            # Prefer actual light sources over patches of dust or nebulosity.
            if sky:
                peak = cv.minMaxLoc(light[y-4:y+h+4,x-4:x+w+4],mask=mask)[1]
                if peak > 217 and mean.mean() > bg.mean()+24:
                    score *= 6 if compact > .50 else 3
            elif mean.mean() < 46 or np.ptp(mean) < 15:
                score *= .44
            elif chroma > 62 and compact > .47:
                score *= 1.7
            poly = cv.approxPolyDP(outline, .7, True).reshape(-1,2)-4
            if len(poly)<4: continue
            choices.append((score,cx,cy,[x,y,w,h,bg.round().astype(int).ravel().tolist() if erase else None,poly.ravel().tolist()]))
    chosen = []
    for distance in (42, 34, 27, 21, 16):
        for item in sorted(choices,key=lambda c:-c[0]):
            if all((item[1]-p[1])**2+(item[2]-p[2])**2>=distance**2 for p in chosen):
                chosen.append(item)
                if len(chosen)>=36: break
        if len(chosen)>=26: break
    if len(chosen)<24: print(path.name, len(chosen),flush=True)
    return [width,height,[i[-1] for i in chosen]]

if __name__ == '__main__':
    paths = [ART / folder / f'{i}.webp' for folder, ids in [('extra',range(16,151)),('gallery',range(1,61))] for i in ids]
    with ProcessPoolExecutor(2) as pool:
        data = list(pool.map(features, paths))
    print('min',min(len(i[2]) for i in data),'total',sum(len(i[2]) for i in data))
    if min(len(i[2]) for i in data)>20:
        (ROOT / 'candidates.json').write_text('[\n'+',\n'.join(json.dumps(i,separators=(',',':')) for i in data)+'\n]\n')
