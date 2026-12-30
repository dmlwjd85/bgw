"""흐려진 도트 그림에서 원래 도트를 한 칸씩 다시 뽑는다.
칸마다 섞인 색을 평균 내지 않고 더 많이 차지한 쪽 색을 고르므로 경계가 번지지 않는다."""
import numpy as np, cv2
from PIL import Image
def dots(img, w, h=None, phase=(0,0), colors=160, crisp=.35, votes=True):
    a=np.asarray(img.convert('RGB')).astype(np.float32); H,W=a.shape[:2]; h=h or round(H*w/W); K=6
    # 칸마다 K×K 점을 가운데 쪽에서 고르게 찍는다
    cx=(np.arange(w)[:,None]+.12+.76*(np.arange(K)+.5)/K).ravel()*W/w-.5+phase[0]; cy=(np.arange(h)[:,None]+.12+.76*(np.arange(K)+.5)/K).ravel()*H/h-.5+phase[1]
    mx,my=np.meshgrid(cx.astype(np.float32),cy.astype(np.float32)); s=cv2.remap(a,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    s=s.reshape(h,K,w,K,3).transpose(0,2,1,3,4).reshape(h,w,K*K,3); L=s@np.float32([.3,.59,.11]); mean=s.mean(2)
    if votes:
        lo=L.min(2,keepdims=True); hi=L.max(2,keepdims=True); c0=lo; c1=hi
        for _ in range(4):
            m=np.abs(L-c1)<np.abs(L-c0); n1=m.sum(2,keepdims=True); n0=K*K-n1; c1=(L*m).sum(2,keepdims=True)/np.maximum(n1,1); c0=(L*~m).sum(2,keepdims=True)/np.maximum(n0,1)
        big=n1>=n0; pick=np.where(big,m,~m)[...,None]; col=(s*pick).sum(2)/np.maximum(pick.sum(2),1); t=np.clip((c1-c0-10)/16,0,1); out=mean*(1-t)+col*t
    else: out=mean
    if crisp:
        b=cv2.GaussianBlur(out,(0,0),1.1); out=out+(out-b)*crisp
    out=np.clip(out,0,255)
    if colors:
        lab=cv2.cvtColor((out/255).astype(np.float32),cv2.COLOR_RGB2LAB).reshape(-1,3); r=np.random.default_rng(1); sub=lab[r.choice(len(lab),min(len(lab),40000),False)].astype(np.float32)
        cv2.setRNGSeed(3); _,_,C=cv2.kmeans(sub,colors,None,(3,24,.4),1,cv2.KMEANS_PP_CENTERS); _,i=cv2.batchDistance(lab.astype(np.float32),C,cv2.CV_32F,normType=cv2.NORM_L2,K=1); i=i[:,0]
        out=cv2.cvtColor(C[i].reshape(h,w,3).astype(np.float32),cv2.COLOR_LAB2RGB)*255
    return Image.fromarray(np.clip(out+.5,0,255).astype(np.uint8))
def big(im,k): return im.resize((im.width*k,im.height*k),0)
def save(im,path,k): big(im,k).save(path,lossless=True,quality=100,method=6)
