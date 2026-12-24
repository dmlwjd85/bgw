"""수상한 저택 그림 준비: 마피아 하우스 원화(night-hall)를 움직일 수 있게 나눈다. 새로 그리지 않고 원화만 손질한다.
저장소 맨 위에서: python3 boardgameworld-web/src/mansion/build_art.py
- room.webp : 창에 그려진 빗줄기를 걷어 낸 방 (비는 게임이 내린다)
- alt.webp  : 이상한 일이 벌어진 모습 (초상화 속 사람이 없음, 꺼진 촛불, 거울·문 너머의 유령)
- cut.png  : 혼자 걸어가는 유리잔의 모양
- mask.png  : R 촛불이 흔들리는 폭, G 벽난로 불, B 유리창
"""
import cv2, numpy as np
from PIL import Image
A='mafia/public/art/'; O='boardgameworld-web/public/mansion/'
img=np.array(Image.open(A+'night-hall.webp').convert('RGB')); H,W=img.shape[:2]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
# --- 유리창
glass=np.zeros((H,W),np.uint8)
def lancet(x0,x1,top,bot):
    c=(x0+x1)/2; w=(x1-x0)/2; s=top+w*1.6
    p=[(x0,bot),(x0,s)]+[(c-w*np.cos(a),s-(s-top)*np.sin(a)) for a in np.linspace(0,np.pi,24)]+[(x1,s),(x1,bot)]
    cv2.fillPoly(glass,[np.int32(p)],255)
for a in [(1141,1179,145,467),(1194,1239,130,480),(1000,1022,187,412),(1031,1054,181,422),(916,929,225,384),(937,946,215,389)]: lancet(*a)
for x,y,r in [(1189,100,19),(1027,160,11),(931,196,8)]: cv2.circle(glass,(x,y),r,255,-1)
i=img.astype(int); blue=((i[...,2]>i[...,0]*1.25)&(i[...,2]>34)).astype(np.uint8)*255
blue=cv2.morphologyEx(blue,cv2.MORPH_CLOSE,np.ones((25,25),np.uint8))
glass&=blue
# --- 빗줄기 걷기: 가늘고 밝은 줄만 가로 방향 여닫기로 지운다
op=cv2.morphologyEx(img,cv2.MORPH_OPEN,np.ones((1,9),np.uint8))
g=cv2.GaussianBlur(glass,(3,3),0)[...,None]/255.
room=(img*(1-g)+cv2.medianBlur(op,5)*g).astype(np.uint8)
# --- 촛불
fl=[(607,47,13),(641,54,12),(675,48,13),(578,64,11),(703,65,11),(594,85,14),(687,85,14),(538,104,13),(560,119,10),(722,118,10),(744,105,13),
 (641,396,15),(615,408,15),(666,408,15),(641,332,9),(629,343,7),(652,343,7),(658,361,7),
 (582,267,6),(588,264,7),(595,269,6),(687,268,6),(694,264,7),(700,268,6),(198,233,8),(211,229,9),(224,233,8),(312,253,7),(321,251,8),(329,253,7)]
R=np.zeros((H,W),np.float32)
for x,y,h in fl:
    up=np.clip((y+h*.75-yy)/(h*1.7),0,1)                 # 심지는 그대로, 위로 갈수록 크게
    side=np.clip(1.6-np.abs(xx-x)/(h*.42),0,1); cap=np.clip((yy-(y-h*1.5))/(h*.4),0,1)
    R=np.maximum(R,up*side*cap*min(1,h/15))
# --- 벽난로 불
br=(i[...,0]>215)&(i[...,1]>105); box=np.zeros((H,W),np.float32); box[380:482,212:288]=1
G=cv2.GaussianBlur(cv2.dilate((br*box).astype(np.float32),np.ones((5,5))),(0,0),2.5)*box
G*=np.clip((478-yy)/30,0,1)
mask=np.dstack([R*255,np.clip(G,0,1)*255,cv2.GaussianBlur(glass,(3,3),0)]).astype(np.uint8)
Image.fromarray(mask).save(O+'mask.png')
Image.fromarray(room).save(O+'room.webp',quality=92,method=6)
# --- 이상한 모습
alt=room.copy()
x0,y0,x1,y1=488,235,533,297                            # 뒷벽 초상화: 사람만 지우고 화폭 바탕을 남긴다
pat=alt[y0:y1,x0:x1].astype(np.float32); edge=np.concatenate([pat[:, :5].reshape(-1,3),pat[:8].reshape(-1,3)])
tone=np.median(edge,0); rng=np.random.default_rng(3); n=cv2.resize(rng.normal(0,2.2,((y1-y0)//2+1,(x1-x0)//2+1)).astype(np.float32),(x1-x0,y1-y0),interpolation=0)
m=np.zeros((y1-y0,x1-x0),np.float32); m[3:-2,3:-2]=1; m=cv2.GaussianBlur(m,(5,5),0)[...,None]
alt[y0:y1,x0:x1]=np.clip(pat*(1-m)+(tone+n[...,None])*m,0,255)
a,b=729,759                                            # 샹들리에 맨 오른쪽 촛불: 불꽃 자리를 양옆 벽으로 메운다
src=cv2.GaussianBlur(alt,(0,0),1.2).astype(np.float32); k=((xx[78:114,a:b]-a)/(b-a))[...,None]
alt[78:114,a:b]=(src[78:114,a:a+1]*(1-k)+src[78:114,b:b+1]*k)*.92
# 유리잔: 오려 낸 모양은 cut.png, 잔이 빠진 식탁보는 alt에 둔다
gx,gy,gw,gh_=667,518,52,82; c=cv2.cvtColor(room[gy:gy+gh_,gx:gx+gw],cv2.COLOR_RGB2BGR); m=np.full(c.shape[:2],2,np.uint8)
cv2.rectangle(m,(11,8),(41,74),3,-1); cv2.rectangle(m,(17,14),(34,34),1,-1); cv2.rectangle(m,(24,36),(27,66),1,-1); m[:7]=m[76:]=0; m[:,:11]=m[:,42:]=0
cv2.grabCut(c,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
cup=np.zeros((H,W),np.uint8); cup[gy:gy+gh_,gx:gx+gw]=((m==1)|(m==3))*255
for y in range(520,595):                                # 잔이 있던 자리는 같은 줄의 빈 식탁보 색으로
    k=np.clip(np.arange(41)/12,0,1)[:,None] if y<586 else 1; L,Rr=[np.median(room[y,a:a+6],axis=0) for a in (666,715)]
    alt[y,673:714]=L*(1-k)+Rr*k
Image.fromarray(np.dstack([cv2.GaussianBlur(cup,(3,3),0)]*3)).save(O+'cut.png')
gh=np.array(Image.open(A+'fx-ghost.webp').convert('RGBA')).astype(np.float32)
def ghost(cx,cy,h,al,clip,tint):
    w=int(gh.shape[1]*h/gh.shape[0]); s=cv2.resize(gh,(w,h),interpolation=cv2.INTER_AREA); X,Y=cx-w//2,cy-h//2
    lay=np.zeros((H,W,4),np.float32); lay[Y:Y+h,X:X+w]=s
    a=lay[...,3:]/255*al*clip[...,None]*np.clip(lay[...,:3].max(-1,keepdims=True)/110,0,1)
    alt[:]=np.clip(alt*(1-a)+lay[...,:3]*tint*a,0,255)
c=np.zeros((H,W),np.float32); c[203:281,620:664]=1; ghost(643,250,76,.75,c,np.array([.62,.72,.8]))
c=np.zeros((H,W),np.float32); c[232:372,736:801]=1; ghost(772,302,104,.6,c,np.array([.5,.62,.7]))
Image.fromarray(alt).save(O+'alt.webp',quality=92,method=6)
