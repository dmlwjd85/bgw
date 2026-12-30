"""사건현장 여섯 장: 있던 방 그림을 한밤으로 가라앉히고, 컷신 속 인물의 그림자를 세운다."""
import os
HERE=os.path.dirname(os.path.abspath(__file__)); P=HERE+'/../public/art/'; U=os.environ.get('MAFIA_ORIG',HERE+'/orig')+'/'; SHEET=os.environ.get('MAFIA_SHEETS',HERE+'/sheets')+'/'
import numpy as np, cv2, os
from PIL import Image
A=lambda f:np.asarray(Image.open(P+f).convert('RGB')).astype(np.float32)
def hat():                                                              # 문간의 모자 쓴 사람: 오른쪽 반을 뒤집어 온몸을 만든다
    a=A('cut-door.webp')[300:845,230:470]; L=cv2.GaussianBlur(a,(0,0),.8).max(2); m=(L<20).astype(np.uint8); ax=92
    r=m[:,ax:ax+100]; n,l,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(r,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))); k=np.argmax(st[1:,4])+1; r=(l==k).astype(np.uint8); r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); f=np.concatenate([r[:,::-1],r],1)
    return f
def coat():                                                             # 걸어오는 코트 입은 사람
    a=A('cut-steps.webp')[60:800,150:420].astype(np.uint8); g=np.full(a.shape[:2],cv2.GC_BGD,np.uint8); H,W=g.shape
    poly=np.array([[88,40],[108,12],[162,12],[176,40],[200,50],[196,66],[186,96],[222,128],[248,200],[262,330],[250,392],[228,380],[238,540],[222,566],[190,600],[192,652],[176,664],[160,640],[158,590],[146,690],[126,722],[80,724],[80,690],[100,640],[100,566],[50,540],[54,392],[28,392],[18,330],[40,200],[62,128],[92,96],[86,66],[84,52]]); cv2.fillPoly(g,[poly],cv2.GC_PR_FGD); core=cv2.erode((g==cv2.GC_PR_FGD).astype(np.uint8),np.ones((17,17))); g[core>0]=cv2.GC_FGD
    bg=np.zeros((1,65));fg=np.zeros((1,65)); cv2.grabCut(a[:,:,::-1].copy(),g,None,bg,fg,4,cv2.GC_INIT_WITH_MASK); m=((g==1)|(g==3)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); return a.astype(np.float32),m
R=np.asarray(Image.open(P+'clue-rooms.webp').convert('RGB')).astype(np.float32); CELL=[(28,14),(532,14),(1042,14),(28,528),(532,528),(1042,528)]; N=468
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
hm=hat(); ca,cm=coat()
def scene(k,who,x,foot,h,flip=0,lamp=None,moon=None,keep=(),dark=1.,warm=(1.5,1.02,.6)):
    ox,oy=CELL[k]; im=R[oy:oy+N,ox:ox+N].copy(); n=im*np.float32([.20,.23,.40]); light=np.zeros((N,N),np.float32)
    if moon: mx,my,mr=moon; q=np.exp(-(((xx-mx)/mr)**2+((yy-my)/(mr*1.35))**2)); n+=im*q[...,None]*np.float32([.26,.36,.62])
    for lx,ly,lr,p in ([lamp] if lamp else [])+list(keep): light+=p*np.exp(-(((xx-lx)/lr)**2+((yy-ly)/lr)**2))
    n+=im*light[...,None]*np.float32(warm)*.62
    src,m=(None,hm) if who=='hat' else (ca,cm); s=h/m.shape[0]; w=int(m.shape[1]*s); mm=cv2.resize(m.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA); mm=(mm>.5).astype(np.float32); f=np.zeros((h,w,3),np.float32)+np.float32([7,6,12])
    if src is not None: f=cv2.resize(src,(w,h),interpolation=cv2.INTER_AREA)*1.15*dark+np.float32([3,2,7])
    if flip: mm=mm[:,::-1]; f=f[:,::-1]
    M=np.zeros((N,N),np.float32); F=np.zeros((N,N,3),np.float32); x0=int(x-w/2); y0=foot-h; X0,Y0=max(0,x0),max(0,y0); X1,Y1=min(N,x0+w),min(N,foot); M[Y0:Y1,X0:X1]=mm[Y0-y0:Y1-y0,X0-x0:X1-x0]; F[Y0:Y1,X0:X1]=f[Y0-y0:Y1-y0,X0-x0:X1-x0]
    L=cv2.GaussianBlur(M,(0,0),1.6); gx=cv2.Sobel(L,cv2.CV_32F,1,0); gy=cv2.Sobel(L,cv2.CV_32F,0,1)
    if lamp: dx,dy=lamp[0]-xx,lamp[1]-yy; r=np.hypot(dx,dy)+1; rim=np.clip(-(gx*dx+gy*dy)/r,0,1)*np.exp(-(r/150)**2)*M; F+=rim[...,None]*np.float32([255,150,64])*.9
    if moon: rim2=np.clip(gy*.9,0,1)*M; F+=rim2[...,None]*np.float32([50,74,130])
    sh=np.exp(-(((xx-x)/(w*.62))**2+((yy-foot+2)/11)**2))*.7; n*=(1-sh)[...,None]
    o=n*(1-M[...,None])+F*M[...,None]
    v=np.clip((np.hypot((xx-N/2)/(N*.62),(yy-N*.52)/(N*.62))-.55)/.6,0,1); o*=(1-.55*v)[...,None]
    y=min(max(0,int(foot-330)),N-352); o=o[y:y+352]; return Image.fromarray(np.clip(o,0,255).astype(np.uint8))
SC=[('study',dict(k=0,who='coat',dark=.45,x=322,foot=404,h=244,lamp=(178,236,120,1.0),moon=(240,130,90))),
    ('garden',dict(k=1,who='coat',x=128,foot=446,h=262,lamp=None,moon=(240,90,220),keep=((250,300,70,.18),))),
    ('dining',dict(k=2,who='coat',dark=.45,flip=1,x=92,foot=434,h=268,lamp=(180,226,130,1.0),moon=None,keep=((308,226,90,.6),))),
    ('music',dict(k=3,who='coat',x=372,foot=440,h=262,flip=1,lamp=(432,150,110,1.0),moon=(208,110,110))),
    ('parlor',dict(k=4,who='coat',dark=.25,x=236,foot=408,h=244,lamp=(236,226,130,1.15),moon=None)),
    ('gallery',dict(k=5,who='coat',x=330,foot=430,h=256,lamp=(456,212,110,.9),moon=(150,60,170)))]
if __name__=='__main__':
    os.makedirs(P+'sights',exist_ok=True); T=Image.new('RGB',(3*480,2*360)); z=0
    for i,(n,a) in enumerate(SC):
        im=scene(**a); im.resize((im.width*2,im.height*2),0).save(P+f'sights/{n}.webp',quality=84,method=6); z+=os.path.getsize(P+f'sights/{n}.webp'); T.paste(im,((i%3)*480,(i//3)*360))
    T.save('sights-check.png'); print(z//1024,'KB')
