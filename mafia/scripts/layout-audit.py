# 화면 겹침·글자 삐져나옴 검사(폰·태블릿 15가지 크기 × 대기실·직업 카드·낮·투표·결과·밤).
# 쓰는 법: npx vite --port 5174 를 켠 뒤  python3 scripts/layout-audit.py  (글자 크게: python3 scripts/layout-audit.py 21px)
# 문제가 없으면 각 화면 이름만 찍힌다. 문제가 있으면 OVER(겹침)·SPILL(삐져나옴)·OUT-R(화면 밖)과 /tmp/A_*.png 캡처.
import asyncio, json, sys
from playwright.async_api import async_playwright
B='http://localhost:5174/bgw/mafia/'
SIZES=[(360,740),(390,844),(412,915),(740,360),(844,390),(915,412),(932,430),(768,1024),(800,1280),(1024,1366),(1024,768),(1280,800),(1366,1024),(1400,950),(1920,1080)]
AUDIT=r"""(()=>{
 const vw=innerWidth, vh=innerHeight;
 const skip=e=>e.closest('.round-table, .cutscene, .rain, .backdrop, .amb, .talk-bubble, [aria-hidden=true]');
 const LAYERS='.notice-veil, .night-veil, .role-modal, .blackout-card, .rg-veil, .claim-sheet, .modal-veil, .revenge-veil';
 const vis=e=>{let r=e.getBoundingClientRect(); let x0=r.left,y0=r.top,x1=r.right,y1=r.bottom; let p=e.parentElement; while(p&&p!==document.documentElement){const cs=getComputedStyle(p); if(cs.overflowX!=='visible'||cs.overflowY!=='visible'){const q=p.getBoundingClientRect(); x0=Math.max(x0,q.left);y0=Math.max(y0,q.top);x1=Math.min(x1,q.right);y1=Math.min(y1,q.bottom);} p=p.parentElement;} x0=Math.max(x0,0);y0=Math.max(y0,0);x1=Math.min(x1,vw);y1=Math.min(y1,vh); return {x0,y0,x1,y1,ok:x1-x0>3&&y1-y0>3, raw:r}};
 const sel='button, input, h1, h2, h3, .icon-choice, .say-opt, .me-name, .step-track, .log-feed, .trust, label, .chip';
 let els=[...document.querySelectorAll(sel)].filter(e=>{ if(skip(e)) return false; const cs=getComputedStyle(e); if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0) return false; return vis(e).ok;});
 // 맨 위 레이어만 본다
 const layers=[...document.querySelectorAll(LAYERS)].filter(l=>{const r=l.getBoundingClientRect(); return r.width>10&&r.height>10&&getComputedStyle(l).visibility!=='hidden'});
 let topLayer=null; for(const l of layers){const r=l.getBoundingClientRect(); const hit=document.elementFromPoint(Math.min(vw-2,Math.max(1,r.left+r.width/2)), Math.min(vh-2,Math.max(1,r.top+r.height/2))); if(hit&&l.contains(hit)) topLayer=l;}
 if(topLayer) els=els.filter(e=>topLayer.contains(e)); else if(layers.length) els=els.filter(e=>!e.closest(LAYERS));
 const out=[];
 const name=e=>(e.dataset.act||e.dataset.view||e.className||e.tagName).toString().slice(0,24)+(e.innerText? ':'+e.innerText.trim().replace(/\s+/g,' ').slice(0,10):'');
 for(const e of els){const r=e.getBoundingClientRect(); const cut=e.closest('[style*=overflow], .me-info, .log-feed, .split-me, .rm-side, .nv-main, .nv-side, .notice-card, .icon-grid'); if(r.right>vw+2 && !cut) out.push('OUT-R '+name(e)+' '+Math.round(r.right));}
 // 글자가 상자 밖으로 삐져나오는 것(한 줄 고정 등)
 for(const e of document.querySelectorAll('h1, h2, h3, p, button, label, .ask, .role-name, .me-name b')){ if(skip(e)) continue; if(topLayer&&!topLayer.contains(e)) continue; const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden') continue; if(cs.overflowX!=='visible'||cs.textOverflow==='ellipsis') continue; const v=vis(e); if(!v.ok) continue; if(e.scrollWidth>e.clientWidth+3 && e.clientWidth>0) out.push('SPILL '+name(e)+' '+e.scrollWidth+'>'+e.clientWidth);}
 for(let i=0;i<els.length;i++) for(let j=i+1;j<els.length;j++){const a=els[i],b=els[j]; if(a.contains(b)||b.contains(a)) continue;
   const A=vis(a),Bv=vis(b);
   const w=Math.min(A.x1,Bv.x1)-Math.max(A.x0,Bv.x0), h=Math.min(A.y1,Bv.y1)-Math.max(A.y0,Bv.y0);
   if(w>3&&h>3) out.push('OVER '+name(a)+' × '+name(b)+' '+Math.round(w)+'x'+Math.round(h));}
 return [...new Set(out)].slice(0,10);
})()"""
async def phone(ctx, code, w, h):
  p=await ctx.new_page(); await p.set_viewport_size({'width':w,'height':h})
  if len(sys.argv)>1: await p.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='html{font-size:"+sys.argv[1]+"!important}';document.head.appendChild(s)})")
  await p.add_init_script("const _si=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(this===localStorage&&k==='mafia-player-saved')return;return _si.call(this,k,v)}")
  await p.goto(B+f'?local=1&room={code}#play')
  await p.wait_for_selector('[data-act=ready-on]',timeout=20000)
  return p
async def audit(p, tag):
  bad={}
  for (w,h) in SIZES:
    await p.set_viewport_size({'width':w,'height':h}); await p.wait_for_timeout(350)
    r=await p.evaluate(AUDIT)
    if r:
      bad[f'{w}x{h}']=r; await p.screenshot(path=f'/tmp/A_{tag}_{w}x{h}.png')
  print('==',tag); 
  for k,v in bad.items(): print(' ',k, ' | '.join(v))
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':1280,'height':720}, has_touch=True)
    tv=await ctx.new_page()
    await tv.goto(B+'?local=1#host'); await tv.click('[data-act=create-room][data-mode=tv]'); await tv.wait_for_timeout(1500)
    code=await tv.evaluate("document.querySelector('.screen').dataset.roomCode")
    ps=[await phone(ctx, code, 412, 915) for s in range(3)]
    p=ps[0]
    await audit(p,'lobby')
    for q in ps: await q.click('[data-act=ready-on]')
    for i in range(3): await tv.click('[data-act=add-bot]'); await tv.wait_for_timeout(150)
    await tv.click('[data-act=start]'); await tv.wait_for_timeout(1500)
    await audit(p,'role-back')
    await p.click('[data-act=flip-role]'); await p.wait_for_timeout(3000)
    await audit(p,'role-front')
    for q in ps:
      try: await q.click('[data-act=flip-role]', timeout=1500); await q.wait_for_timeout(200)
      except: pass
      try: await q.click('[data-act=role-seen]', timeout=1500)
      except: pass
    await p.wait_for_timeout(800)
    await audit(p,'day')
    await p.set_viewport_size({'width':412,'height':915}); await p.click('.me-role'); await p.wait_for_timeout(300)
    await audit(p,'day-card')
    await p.click('.me-role')
    await tv.click('[data-act=skip]'); await tv.wait_for_timeout(3000)
    await audit(p,'vote')
    await tv.click('[data-act=skip]'); await tv.wait_for_timeout(9000)
    await audit(p,'result')
    await tv.wait_for_timeout(8000)
    await audit(p,'night')
    await b.close()
asyncio.run(main())
