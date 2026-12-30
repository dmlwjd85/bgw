import os
HERE=os.path.dirname(os.path.abspath(__file__)); P=HERE+'/../public/art/'; U=os.environ.get('MAFIA_ORIG',HERE+'/orig')+'/'; SHEET=os.environ.get('MAFIA_SHEETS',HERE+'/sheets')+'/'
import numpy as np, cv2, glob, json
from PIL import Image
P+='portraits/'
C=[]
for f,(nx,ny) in {'portraits-0':(4,4),'portraits-1':(4,4),'faces1-0':(4,4),'faces1-1':(4,4),'faces1-2':(4,4),'faces1-3':(4,4),'assets2-0':(3,2),'assets3-0':(3,2),'faces2-0':(3,2),'faces2-1':(3,2),'faces2-2':(3,2),'faces2-3':(3,2)}.items():
    im=np.asarray(Image.open(f'{SHEET}{f}.png').convert('RGB')); H,W=im.shape[:2]; 
    for j in range(ny):
        for i in range(nx):
            x0,x1=W*i/nx,W*(i+1)/nx; y0,y1=H*j/ny,H*(j+1)/ny; C.append((f,i,j,im[int(y0)+3:int(y1)-3,int(x0)+3:int(x1)-3]))
g=lambda a:cv2.GaussianBlur(cv2.resize(a,(200,200),interpolation=cv2.INTER_AREA),(0,0),1).astype(np.float32)
M=[(f,i,j,g(a)) for f,i,j,a in C]; out={}
for f in sorted(glob.glob(P+'*.webp')):
    q=np.asarray(Image.open(f).convert('RGB')); best=None
    for s in (150,156,162,168,176,184):
        t=cv2.resize(q,(s,s),interpolation=cv2.INTER_AREA)[8:-8,8:-8].astype(np.float32)
        for k,(sf,i,j,a) in enumerate(M):
            r=cv2.matchTemplate(a,t,cv2.TM_SQDIFF); v,_,p,_=cv2.minMaxLoc(r); v=v/t.size
            if best is None or v<best[0]: best=(float(v),sf,i,j,s,[p[0]-8,p[1]-8])
    out[f.split('/')[-1][:-5]]=best
json.dump(out,open(HERE+'/match.json','w'))
for k,v in out.items(): print(k,round(v[0],1),*v[1:],end=' | ')
