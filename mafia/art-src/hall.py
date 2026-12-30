"""둥근 탁자가 놓일 방: 큰 원본에서 긴 식탁을 걷어 내고, 같은 소실점으로 마루를 잇고, 원본 양탄자 무늬를 둥글게 감는다."""
import os
HERE=os.path.dirname(os.path.abspath(__file__)); P=HERE+'/../public/art/'; U=os.environ.get('MAFIA_ORIG',HERE+'/orig')+'/'; SHEET=os.environ.get('MAFIA_SHEETS',HERE+'/sheets')+'/'
import numpy as np, cv2, sys
from PIL import Image
from redot import dots, big
W,TOP,H=2752,300,2110; VX,VY=1350.,735.
def g(a,s): return cv2.GaussianBlur(a,(0,0),s)
def sm(v,a,b): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
def load(n): return np.asarray(Image.open(U+f'final_{n}.png').convert('RGB')).astype(np.float32)
yy,xx=np.mgrid[TOP:TOP+H,0:W].astype(np.float32)
def noise(seed,shape,s):
    r=np.random.default_rng(seed).standard_normal(shape).astype(np.float32); r=cv2.GaussianBlur(r,(0,0),s) if np.isscalar(s) else cv2.GaussianBlur(r,(0,0),sigmaX=s[0],sigmaY=s[1]); return r/r.std()
def floor():
    d=np.maximum(yy-VY,8); u=(xx-VX)/d; z=900/d                       # u: 널빤지 가로 자리, z: 멀어지는 거리
    w=.17; k=np.floor(u/w); f=u/w-k; r=np.random.default_rng(7); n=4000; tone=r.normal(0,1,n); off=r.random(n)*2.2
    idx=(k.astype(int)+2000)%n; L=1.15; zz=(z*1.0+off[idx])/L; seg=np.floor(zz); fz=zz-seg; t2=np.random.default_rng(9).normal(0,1,(n,64)); shade=.13*t2[idx,(seg.astype(int)+20)%64]+.05*tone[idx]
    grain=noise(3,(512,2048),(9,1)); gu=((f*60+idx*37)%512).astype(np.float32); gz=((zz*620)%2047).astype(np.float32); gr=cv2.remap(grain,gz,gu,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    alb=1+shade+gr*.10; px=w*d; e=np.minimum(f,1-f)*px; seam=np.clip(1-(e-1.2)/2.6,0,1); hi=np.clip(1-np.abs(f*px-6.2)/2.4,0,1)*(np.sin(idx*1.7+seg*2.1)>-.35)
    ez=np.minimum(fz,1-fz)*L*d*d/900; s2=np.clip(1-(ez-1.2)/2.4,0,1); seam=np.maximum(seam,s2)
    return np.clip(alb,.4,1.7),seam,hi
def rug(cx,cy,rx,ratio):
    b=load('board'); X0=560; strip=b[372:1206,566:706]              # 왼쪽 띠: 세로로 길게, 가로 140
    lo=strip.mean((0,1)); gain=g(strip.mean(2),60)[...,None]; strip=strip/gain*62; sh,sw=strip.shape[:2]
    dx,dy=(xx-cx),(yy-cy)/ratio; r=np.hypot(dx,dy); th=np.arctan2(dy,dx); out=np.zeros(xx.shape+(3,),np.float32); per=2*np.pi*rx; reps=max(2,round(per/ (2*sh)))*2; along=((th/(2*np.pi)+.5)*reps); a=along-np.floor(along); a=np.where(np.floor(along)%2==0,a,1-a)*(sh-1)
    v=rx-r; bandw=sw*1.0
    def samp(vv): return cv2.remap(strip,np.clip(vv,0,sw-1).astype(np.float32),a.astype(np.float32),cv2.INTER_LINEAR)
    tex=noise(5,(H,W),1.4)[...,None]; field=np.float32([60,17,22])*(1+.07*tex); o=samp(v); inner=samp(np.clip((bandw*2.25-v),0,sw-1))*.92
    m1=(v<bandw)[...,None]; m2=((v>bandw*1.25)&(v<bandw*2.25))[...,None]; line=(np.abs(v-bandw*1.12)<4)[...,None]
    c=np.where(m1,o,np.where(m2,inner,field)); c=np.where(line,np.float32([128,86,48]),c)
    return c,sm(v,-1.5,1.5),v
def make(n,out,light=1.,warm=1.,cold=1.):
    s=load(n); base=np.zeros((H,W,3),np.float32); src=s[TOP:]; base[:src.shape[0]]=src
    # 식탁과 의자가 있던 자리: 가운데 창은 성한 왼쪽 반을 뒤집어 채우고, 벽은 위쪽 판자를 내려 어둡게 잇는다
    Y,X=np.mgrid[0:s.shape[0],0:W].astype(np.float32); fl=VY+.442*np.abs(X-VX); fl=np.maximum(fl,905); s2=s.copy()
    ax=1368; w=s[600:832,1255:ax]; s2[600:832,ax:ax+w.shape[1]]=w[:,::-1]
    def down(a0,b0,y0,y1,frm,k0,k1):                                     # 세로로 뻗은 판자와 기둥을 아래로 이어 내린다
        c=s2[frm[0]:frm[1],a0:b0].mean(0)[None]; n=y1-y0; gr=noise(a0,(n,b0-a0),(1,5))[...,None]*.05; s2[y0:y1,a0:b0]=c*np.linspace(k0,k1,n)[:,None,None]*(1+gr)
    down(964,1255,776,910,(590,640),.86,.55); down(1481,1790,776,910,(590,640),.86,.55)
    s2[826:910,1255:1481]=np.float32([15,12,20]); s2[830:838,1255:1481]=np.float32([44,34,38]); s2[838:842,1255:1481]=np.float32([8,6,11])
    for yl,c in ((872,(24,18,24)),(876,(7,5,9))): s2[yl:yl+4,964:1790]=np.float32(c)
    m=np.zeros(s.shape[:2],np.float32); cv2.fillPoly(m,[np.array([[1790,770],[2168,780],[2174,1120],[1790,1120]])],1.)
    sill=VY+.292*(X-VX); col=s[700:768].mean(0); gl=np.broadcast_to(col[None],s.shape)*(1-.12*np.clip((Y-770)/150,0,1))[...,None]*(1+.03*noise(8,s.shape[:2],(1,7))[...,None])
    post=(X>1905)&(X<1990); pane=(((X>1790)&(Y<sill))|post)[...,None]; pn=((X-VX)/(Y-VY+1e-3)); lit=np.exp(-((((X-1790)%95)-6)/3)**2)
    wall=np.float32([17,12,20])*(1+.5*lit[...,None]); rim=np.exp(-((Y-sill-5)/5)**2)[...,None]*col[None].mean((0,1))*.62+np.exp(-((Y-fl+20)/5)**2)[...,None]*np.float32([22,16,20])
    fillr=np.where(pane,gl,wall+rim); mr=g(m,1.5)[...,None]; s2=s2*(1-mr)+fillr*mr
    ml=np.zeros(s.shape[:2],np.float32); cv2.fillPoly(ml,[np.array([[806,800],[806,1100],[966,1100],[966,770],[905,775]])],1.); ml=g(ml,2)[...,None]; cl=s[730:780].mean(0)[None]*.8
    s2=s2*(1-ml)+(np.minimum(cl,30)*np.clip(1.1-(Y-780)/420,.4,1)[...,None]+np.exp(-((Y-fl+20)/5)**2)[...,None]*np.float32([22,15,16]))*ml
    base[:s.shape[0]-TOP]=s2[TOP:]
    alb,seam,hi=floor()
    # 빛: 왼쪽 벽난로, 오른쪽 창, 탁자 위 촛불
    fire=np.exp(-(((xx-700)/620)**2+((yy-1190)/300)**2)); win=np.exp(-(((xx-2350)/560)**2+((yy-1420)/420)**2)); can=np.exp(-(((xx-1376)/1150)**2+((yy-1390)/680)**2)); amb=.55*np.exp(-((yy-1200)/900)**2)+.18
    I=(amb[...,None]*np.float32([44,34,40])+fire[...,None]*np.float32([118,66,36])*warm+win[...,None]*np.float32([26,34,46])*cold+can[...,None]*np.float32([64,40,30])*warm)*light
    F=I*alb[...,None]; F=F*(1-.72*seam[...,None])+I*hi[...,None]*.42
    # 마루를 쓸 곳: 원본 바닥이 보이는 양옆은 남긴다
    fm=np.zeros((H,W),np.float32); far=900.
    side=lambda x:0
    Lp=np.array([[770,900-TOP],[2200,900-TOP],[2230,1100-TOP],[2290,1330-TOP],[2470,1430-TOP],[W,1440-TOP],[W,H],[0,H],[0,1440-TOP],[640,1400-TOP],[840,1210-TOP],[800,980-TOP]]); cv2.fillPoly(fm,[Lp.astype(np.int32)],1.); fm=g(fm,26); fy=np.maximum(VY+.442*np.abs(xx-VX),905); fm=fm*sm(yy-fy,-3,3); fm=np.maximum(fm,(yy>1500)*1.)[...,None]
    img=base*(1-fm)+F*fm
    # 뒷벽 아래 걸레받이 그림자
    sh=np.exp(-((yy-fy)/13)**2)*((xx>800)&(xx<2250)); img*=1-.6*g(sh.astype(np.float32),4)[...,None]
    cx,cy,rx,ra=1376.,1500.,960.,.54; c,m,v=rug(cx,cy,rx,ra); shad=np.exp(-np.clip(-v,0,None)/16)*(v<0)*.55; img*=1-g(shad.astype(np.float32),5)[...,None]
    RL=(.42+.95*can+.55*fire*warm+.22*win)*light; R=c*RL[...,None]*np.float32([.92,.94,.95])+win[...,None]*np.float32([4,7,12])*cold
    fr=np.clip(1-np.abs(v-1)/5,0,1)*(np.sin(np.arctan2((yy-cy)/ra,xx-cx)*520)>-.1); R=R+fr[...,None]*np.float32([96,70,42])*RL[...,None]*.7
    img=img*(1-m[...,None])+R*m[...,None]
    vig=1-.5*sm(yy,2020,2440)-.16*np.clip(np.abs(xx-1376)/1376-.75,0,1)*4*.4; img*=vig[...,None]
    im=Image.fromarray(np.clip(img,0,255).astype(np.uint8)); im.save(f'h_{out}_full.png'); d=dots(im,960,736,colors=0,crisp=.2); d.save(f'h_{out}.png'); return d
def ship(n,lift):
    """화면보다 넉넉한 1920폭 webp. 가벼운 화면(html.lite)은 밝기 보정을 끄므로 밝기는 그림에 넣어 둔다."""
    a=np.asarray(Image.open(f'h_{n}.png').convert('RGB')).astype(np.float32)/255; a=np.clip(a**(1/lift)*(1+(lift-1)*.6),0,1)*255
    Image.fromarray(a.astype(np.uint8)).resize((1920,1472),0).save(P+f'table-hall-{n}.webp',quality=84,method=6)
if __name__=='__main__':
    for n in ('day','night'): make(n,n)
    ship('day',1.18); ship('night',1.)
