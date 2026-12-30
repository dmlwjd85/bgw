import os
HERE=os.path.dirname(os.path.abspath(__file__)); P=HERE+'/../public/art/'; U=os.environ.get('MAFIA_ORIG',HERE+'/orig')+'/'; SHEET=os.environ.get('MAFIA_SHEETS',HERE+'/sheets')+'/'
import numpy as np, cv2
from PIL import Image
b=np.asarray(Image.open(U+'final_board.png').convert('RGB')).astype(np.float32)
# 탁자 테두리 원을 밝기로 맞춘다
cx,cy=1377.,767.; best=None
L=cv2.GaussianBlur(b@np.float32([.3,.59,.11]),(0,0),3); th=np.linspace(0,2*np.pi,720,endpoint=False)
for x in np.arange(1366,1390,2.):
    for y in np.arange(756,780,2.):
        for r in np.arange(580,612,2.):
            f=lambda q:cv2.remap(L,(x+q*np.cos(th)).astype(np.float32)[None],(y+q*np.sin(th)).astype(np.float32)[None],1).mean(); v=f(r-6)-f(r+8)
            if best is None or v>best[0]: best=(v,x,y,r)
print(best); _,cx,cy,R=best; R-=1
S=1300; o=(S-2*R)/2; th=46      # 두께
yy,xx=np.mgrid[0:S,0:S].astype(np.float32); X=xx-np.float32(S/2); Y=yy-np.float32(S/2-th/2)
top=cv2.remap(b,(X+cx).astype(np.float32),(Y+cy).astype(np.float32),cv2.INTER_LINEAR); r=np.hypot(X,Y); a=np.clip(R-r+.5,0,1)
top=top*1.28+np.float32([6,3,1]); glow=np.exp(-(r/520)**2)[...,None]; top+=glow*np.float32([14,7,3])
# 앞쪽으로 두께: 같은 원을 아래로 내린 옆면
side=np.zeros((S,S),np.float32)
for k in range(0,th+1): side=np.maximum(side,np.clip(R-np.hypot(X,Y-k)+.5,0,1))
ang=np.arctan2(Y-th/2,X); low=np.clip((np.hypot(X,Y)-R)/th/np.maximum(np.sin(ang),.15),0,1); wood=np.float32([74,40,28])*(1-.55*low[...,None])*(1+.12*np.sin(X/5.7)[...,None]*0); band=np.exp(-((low-.5)/.09)**2)[...,None]*np.float32([54,32,16]); lip=np.exp(-((low-.06)/.06)**2)[...,None]*np.float32([90,54,30]); edge=np.clip((low-.86)/.1,0,1)[...,None]
sd=(wood+band+lip)*(1-.75*edge); sd*=(.55+.45*np.abs(np.sin(ang)))[...,None]
col=top*a[...,None]+sd*(1-a[...,None]); al=np.maximum(side,a)
im=np.dstack([np.clip(col,0,255),al*255]).astype(np.uint8); I=Image.fromarray(im,'RGBA')
I=I.crop((int(o)-4,int(o-th/2)-4,int(S-o)+4,int(S-o+th/2)+4)); print(I.size); I.save('table.png')
I.resize((760,round(760*I.height/I.width)),Image.LANCZOS).save(P+'round-table.webp',quality=90,method=6)
