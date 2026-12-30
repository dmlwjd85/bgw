"""재판 무대: 탁자를 치운 밤의 방에 한 줄기 불빛을 내린다. 세로 폰에서도 가운데만 잘려 보이게 불빛을 정중앙에 둔다."""
import os
HERE=os.path.dirname(os.path.abspath(__file__)); P=HERE+'/../public/art/'
import numpy as np, cv2
from PIL import Image
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],np.float32)/16-.47
def make():
    a=np.asarray(Image.open(P+'table-hall-night.webp').convert('RGB').resize((960,736),Image.BOX)).astype(np.float32); H,W=a.shape[:2]
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32); cx,floor=480.,470.; rx,ry=172.,62.
    dith=np.tile(B,(H//4+1,W//4+1))[:H,:W]
    # 빛기둥: 천장에서 바닥까지 넓어지고, 가장자리는 점으로 풀린다
    half=26+(rx-26)*np.clip(yy/floor,0,1); edge=1-np.abs(xx-cx)/half; rim=floor+ry*np.sqrt(np.clip(1-((xx-cx)/rx)**2,0,1)); beam=np.clip(edge*2.6,0,1)*np.clip((rim-yy)/70,0,1)*(.5+.5*(1-np.clip(yy/floor,0,1)))
    q=lambda v,n: np.clip(np.floor(v*n+.5+dith*.95)/n,0,1)
    d=((xx-cx)/rx)**2+((yy-floor)/ry)**2; pool=np.clip((1.12-d)*1.7,0,1); halo=np.exp(-(((xx-cx)/330)**2+((yy-floor)/150)**2))
    n=a*np.float32([.34,.36,.5]); warm=np.float32([1.,.86,.62])
    n+=a*(q(pool,7)[...,None]*1.3+q(halo,9)[...,None]*.42)*warm
    n+=q(beam,8)[...,None]*np.float32([58,50,38])+q(pool,7)[...,None]*np.float32([34,28,16])
    # 먼지
    r=np.random.default_rng(7)
    for _ in range(150):
        y=int(r.integers(30,450)); h=26+(rx-26)*y/floor; x=int(cx+r.uniform(-.86,.86)*h); s=int(r.integers(1,3)); n[y:y+s,x:x+s]+=np.float32([70,62,46])*r.uniform(.4,1.3)
    v=np.clip(np.hypot((xx-cx)/560,(yy-400)/470)-.42,0,1); n*=(1-.75*v)[...,None]
    im=Image.fromarray(np.clip(n,0,255).astype(np.uint8)); im.resize((1920,1472),0).save(P+'trial-hall.webp',quality=82,method=6); return im
if __name__=='__main__': make().save('trial-check.png'); print(os.path.getsize(P+'trial-hall.webp')//1024,'KB')
