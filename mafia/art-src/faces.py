"""초상화 90장: 큰 원본 칸을 그대로 쓰고(예전 160px → 256px), 밋밋한 바탕을 촛불이 비친 벽지로 바꾼다."""
import os
HERE=os.path.dirname(os.path.abspath(__file__)); P=HERE+'/../public/art/'; U=os.environ.get('MAFIA_ORIG',HERE+'/orig')+'/'; SHEET=os.environ.get('MAFIA_SHEETS',HERE+'/sheets')+'/'
import json, numpy as np, cv2, os
from PIL import Image
M=json.load(open(HERE+'/match.json')); N=256
M['p20-talk'][1]='faces2-0'
S={}
def sheet(f):
    if f not in S: S[f]=np.asarray(Image.open(f'{SHEET}{f}.png').convert('RGB')).astype(np.float32)
    return S[f]
back=np.asarray(Image.open(P+'roles/back.webp').convert('RGB')).astype(np.float32)[560:700,90:230].mean(2); back=cv2.resize(back,(N,N),interpolation=cv2.INTER_AREA); back=(back-cv2.GaussianBlur(back,(0,0),18)); back/=back.std()
WALL=[(104,38,44),(34,74,78),(52,50,104),(92,66,34),(74,40,88),(44,76,50)]
yy,xx=np.mgrid[0:N,0:N].astype(np.float32); B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
def wall(k):
    c=np.float32(WALL[k%len(WALL)]); lit=np.exp(-(((xx-92)/120)**2+((yy-84)/120)**2)); d=3; bay=np.kron(np.tile(B4,(N//(4*d)+1,N//(4*d)+1)),np.ones((d,d)))[:N,:N]
    q=np.floor((lit+bay*.16)*7)/7; q=np.clip(q,0,1); v=.30+.86*q; col=c*v[...,None]+q[...,None]*np.float32([34,16,4]); col*=(1+.13*np.clip(back,-1.6,2.2)*(.35+q))[...,None]
    pn=np.exp(-((np.abs(xx-128)-112)/2.2)**2)*.35; col*=(1-pn)[...,None]; edge=np.clip((np.hypot((xx-128)/150,(yy-128)/150)-.72)/.45,0,1); return np.clip(col*(1-.5*edge)[...,None],0,255)
def cut(name):
    _,f,i,j,_,_=M[name]; im=sheet(f); H,W=im.shape[:2]; nx,ny=(4,4) if W==H else (3,2); x0,x1,y0,y1=[int(round(v)) for v in (W*i/nx,W*(i+1)/nx,H*j/ny,H*(j+1)/ny)]; a=im[y0:y1,x0:x1]
    blk=a.max(2)<14; bx=np.where(blk.mean(0)<.6)[0]; by=np.where(blk.mean(1)<.6)[0]; a=a[by[0]+3:by[-1]-2,bx[0]+3:bx[-1]-2]; s=min(a.shape[:2]); ox=(a.shape[1]-s)//2; a=a[a.shape[0]-s:,ox:ox+s]
    return cv2.resize(a,(N,N),interpolation=cv2.INTER_CUBIC if s<N else cv2.INTER_AREA)
TIGHT={4:9,6:9,2:7,5:6,29:6,1:6,21:6,24:5,22:5,11:5}
def mask(a,name):
    lab=cv2.cvtColor((np.clip(a,0,255)/255).astype(np.float32),cv2.COLOR_RGB2LAB); e=np.concatenate([lab[4:60,3:16].reshape(-1,3),lab[4:60,-16:-3].reshape(-1,3)]); c=np.median(e,0); d=np.sqrt((((lab-c)*np.float32([1.15,1,1]))**2).sum(2)).astype(np.float32); d=cv2.medianBlur(d,5); near=(d<6.6).astype(np.uint8)
    # 외곽선의 가는 틈으로 새어 들지 않게, 굵은 붓이 들어가는 곳만 바탕으로 보고 가장자리까지 조금씩 넓힌다
    r=TIGHT.get(int(name[1:3]),4); near=(d<(5.8 if r>4 else 6.6)).astype(np.uint8); el=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)); pad=cv2.copyMakeBorder(near,r,r,r,r,cv2.BORDER_REPLICATE); core=cv2.erode(pad,el)[r:-r,r:-r]
    n,l,st,_=cv2.connectedComponentsWithStats(core,connectivity=4); keep=np.zeros_like(near); edge=set(l[0,:])|set(l[:200,0])|set(l[:200,-1])
    for k in range(1,n):
        if k in edge or (r==4 and st[k,4]>40 and d[l==k].mean()<2.6): keep[l==k]=1
    for _ in range(r+1): keep=cv2.dilate(keep,np.ones((3,3),np.uint8))&near
    keep=cv2.morphologyEx(keep,cv2.MORPH_CLOSE,np.ones((3,3))); fg=1-keep; n,l,st,_=cv2.connectedComponentsWithStats(fg.astype(np.uint8)); 
    for k in range(1,n):
        if st[k,4]<26 or d[l==k].mean()<7.5: fg[l==k]=0
    return cv2.GaussianBlur(fg.astype(np.float32),(0,0),.7)
def make(name):
    k=int(name[1:3])-1; a=cut(name); m=mask(a,name); w=wall(k); L=cv2.GaussianBlur(m,(0,0),2.2); gx=cv2.Sobel(L,cv2.CV_32F,1,0,ksize=3); gy=cv2.Sobel(L,cv2.CV_32F,0,1,ksize=3); rim=np.clip(gx*.9+gy*.55,0,1)*m; cool=np.clip(-gx,0,1)*m
    f=a*1.05+rim[...,None]*np.float32([92,54,18])+cool[...,None]*np.float32([4,14,34]); sh=cv2.GaussianBlur(np.roll(m,(5,6),(0,1)),(0,0),7)*.45; w=w*(1-sh)[...,None]
    o=w*(1-m[...,None])+f*m[...,None]; return Image.fromarray(np.clip(o,0,255).astype(np.uint8))
if __name__=='__main__':
    T=Image.new('RGB',(10*200,9*200)); z=0
    for n in sorted(M):
        im=make(n); im.save(P+f'portraits/{n}.webp',quality=88,method=6); z+=os.path.getsize(P+f'portraits/{n}.webp'); k=int(n[1:3])-1; r={'':0,'-talk':1,'-worry':2}[n[3:]]; T.paste(im.resize((196,196),Image.LANCZOS),((k%10)*200,(k//10*3+r)*200))
    T.save('faces-check.jpg',quality=90); print(z//1024,'KB')
