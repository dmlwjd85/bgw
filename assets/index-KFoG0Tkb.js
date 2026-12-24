import"./modulepreload-polyfill-B5Qt9EMX.js";const h=10,Ge=6,Ae=6,ie=3,de=[[1],[2],[2],[1,3],[2,3]],me=de.length,je=de.flat().length*5,We=[0,.3,.55,.8,1];function Le(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let a=Math.imul(t^t>>>15,1|t);return a=a+Math.imul(a^a>>>7,61|a)^a,((a^a>>>14)>>>0)/4294967296}}const Ve=(e,t)=>Math.hypot((e.x-t.x)/(e.rx+t.rx),(e.y-t.y)/(e.ry+t.ry))>1;function Ye(e,t,a=[]){const n=Le(t),o=new Set(a),p=e.map((c,i)=>({o:c,i,key:n()+(o.has(c.id)?1:0)})).sort((c,i)=>c.key-i.key);return de.map(c=>{const i=[];for(const r of c){const x=p.findIndex(({o:g})=>g.level===r&&i.every(M=>Ve(g,e[M])));i.push(p.splice(x,1)[0].i)}return i})}function Ke(e,t,a,n){return Se({room:e.id,oddities:e.oddities,players:t,solo:t===1,nights:Ye(e.oddities,a,n),seed:a,night:0,results:[],scores:Array(t).fill(0),lives:ie,found:0})}function Se(e){const t=Le(e.seed+e.night*977)()*h;return{...e,results:[...e.results,e.nights[e.night].map(()=>null)],phase:"watch",clock:0,since:0,offset:t,locked:Array(e.players).fill(0),by:-1,left:0,miss:null,gain:0,target:-1}}const te=e=>e.results[e.night],z=e=>te(e).flatMap((t,a)=>t===null?[a]:[]),Z=(e,t)=>e.oddities[e.nights[e.night][t]],Re=e=>Math.floor((e.clock-e.since)/h)+1,Je=e=>(e.clock+e.offset)%h,ve=e=>Math.max(1,6-Re(e)),xe=(e,t)=>e.locked[t]>e.clock;function oe(e,t,a,n){const o=[...e.results];return o[e.night]=te(e).map((p,c)=>c===t?a:p),{...e,results:o,target:t,by:a,gain:n,miss:null,phase:"reveal"}}function Ze(e,t){if(e.phase==="watch"){const a={...e,clock:e.clock+t};return a.clock-e.since>=Ge*h?oe(a,z(e)[0],-1,0):a}if(e.phase==="answer"){const a=e.left-t;return a<=0?Pe(e,null):{...e,left:a}}return e}function _e(e,t){return e.phase!=="watch"||e.solo||t<0||t>=e.players||xe(e,t)?e:{...e,phase:"answer",by:t,left:Ae,miss:null}}function Pe(e,t){if(e.solo){const n=e.lives-1,o={...e,lives:n,miss:t,by:-1,gain:0};return n>0?o:{...oe(o,z(e)[0],-1,0),miss:t}}const a=e.locked.map((n,o)=>o===e.by?e.clock+h:n);return{...e,locked:a,miss:t,phase:"watch",by:-1}}const Qe=(e,t,a)=>Math.hypot((t-e.x)/e.rx,(a-e.y)/e.ry);function et(e,t,a){if(e.phase!=="answer"&&!(e.solo&&e.phase==="watch"))return e;const n=z(e).map(i=>({i,d:Qe(Z(e,i),t,a)})).sort((i,r)=>i.d-r.d)[0];if(n.d>1)return Pe(e,{x:t,y:a});const o=e.solo?0:e.by,p=ve(e);return{...oe(e,n.i,o,p),found:e.found+1,scores:e.scores.map((i,r)=>r===o?i+p:i)}}function tt(e){if(e.phase!=="reveal")return e;if(e.solo&&e.lives<=0)return{...e,phase:"end"};const t=z(e);return t.length&&e.by<0?oe(e,t[0],-1,0):t.length?{...e,phase:"watch",since:e.clock,target:-1,by:-1,gain:0}:e.night+1>=me?{...e,phase:"end"}:Se({...e,night:e.night+1})}const ce=e=>Array.from({length:me},(t,a)=>{var n;return!!((n=e.results[a])!=null&&n.every(o=>o!==null&&o>=0))}),ot=e=>z(e).length===0,at=e=>e.nights.slice(0,e.night+1).flat().map(t=>e.oddities[t].id);function nt(e){const t=Math.max(...e.scores);return t?e.scores.flatMap((a,n)=>a===t?[n]:[]):[]}const st="attribute vec2 a; varying vec2 v; void main(){ v = a*.5+.5; gl_Position = vec4(a,0.,1.); }",it=`precision highp float;
varying vec2 v;
uniform sampler2D room, alt, alt2, mask, cut, lamp, night, bugs; // lamp: 번개 빛, night: 깊은 밤 빛
uniform float t, sway, flash, dark;
uniform vec4 beatNow; // 화면 어디서나 같은 일렁임은 미리 셈해서 받는다(방마다 뜻이 다르다)
uniform vec2 k;       // 두 이상한 점이 지금 이상한 정도 0~1
uniform ivec2 odd;    // 두 이상한 점의 번호
uniform vec3 view;    // 보는 가운데(px), 배율
const vec2 size = vec2(1280., 720.);
const float TAU = 6.2831853;
float hash(float n){ return fract(sin(n*91.345)*47453.5453); }
bool on(int n){ return odd.x == n || odd.y == n; }
float is(int n){ return odd.x == n ? k.x : odd.y == n ? k.y : 0.; }
vec3 tex(sampler2D s, vec2 p){ return texture2D(s, p/size).rgb; }
// 가운데는 통째로, 가장자리로 갈수록 덜 움직이게
float soft(vec2 p, vec2 c, vec2 r){ return smoothstep(1.35, .85, length((p-c)/r)); }
float box(vec2 p, vec4 b){ vec2 q = smoothstep(b.xy-1.5, b.xy+1.5, p)*smoothstep(b.zw+1.5, b.zw-1.5, p); return q.x*q.y; }
bool within(vec2 p, vec4 b){ return p.x > b.x && p.y > b.y && p.x < b.z && p.y < b.w; }
vec2 turn(vec2 p, vec2 c, float a){ vec2 d = p-c; return c+vec2(d.x*cos(a)-d.y*sin(a), d.x*sin(a)+d.y*cos(a)); }
float beat(float n){ return t/${h}.*TAU*n; }
float drift(float n){ return sin(beat(n)); }
float pulse(float c, float w){ return max(0., 1.-abs(t-c)/w); }
// 두 그림이 다른 만큼만 겹친다: 유령의 모양
float differ(vec3 a, vec3 b){ vec3 d = abs(a-b); return smoothstep(.02, .09, max(d.r, max(d.g, d.b))); }
vec4 bug(vec2 d, float cell){ return within(d, vec4(.01,.01,.99,.99)) ? texture2D(bugs, vec2((cell+d.x)/8., d.y)) : vec4(0.); }
// 어두운 밤과 번개. free: 스스로 빛나서 어두워지지 않는 정도, cap: 번개에 밝아지는 한도
vec3 relight(vec2 p, vec3 col, float free, float f, float cap){
  vec3 l = vec3(1.);
  if (dark > .004) { vec3 d = tex(night, p); l = mix(l, d*d*4., dark*(1.-free)); }
  if (f > .004) {
    vec3 b = tex(lamp, p); b *= b*4.;
    b = mix(vec3(dot(b, vec3(.2,.4,.4))), b, smoothstep(1.9, 4., cap)); // 가린 물건에는 뒤 창의 빛깔이 물들지 않게
    l = mix(l, min(b, vec3(cap)), f*(1.-free*.7));
  }
  return col*l;
}
// 창밖 빗줄기
vec3 rain(vec2 p, float near, float dir){
  vec3 c = vec3(0.);
  for (int i = 0; i < 3; i++) {
    float n = float(i), w = mix(5., 11., near)-n*1.6, span = mix(70., 150., near)-n*18.;
    float x = (p.x+p.y*.17+n*37.)/w, h = hash(floor(x)+n*17.);
    float line = smoothstep(.13, .05, abs(fract(x)-.5)), y = fract(p.y/span-dir*t/${h}.*(26.-n*4.)+h);
    c += line*smoothstep(0.,.05,y)*smoothstep(.24,.12,y)*(.8-n*.2);
  }
  return c*vec3(.40,.50,.58);
}
// 빛 속을 떠다니는 먼지
float dust(vec2 p){
  vec2 c = floor(p/70.), m = p-(c+.5)*70.;
  if (dot(m, m) > 570.) return 0.; // 먼지가 다니는 자리 밖은 셈하지 않는다
  float h = hash(c.x*7.+c.y*131.);
  if (h < .2) return 0.;
  float g = hash(h*57.+c.x), d = distance(m, 22.*vec2(sin(beat(1.)+h*TAU), cos(beat(1.+floor(g*2.))+g*TAU)));
  return d > 1.9 ? 0. : smoothstep(1.9, .5, d)*(.5+.5*sin(beat(2.+floor(g*3.))+h*30.));
}
`,ct=`
void main(){
  vec2 p = view.xy + (vec2(v.x,1.-v.y)-.5)*size/view.z;
  vec3 col = scene(p);
  vec2 e = p/size-.5;
  col *= 1.-dark*.55*smoothstep(.16, .62, dot(e,e)*1.6);
  col += (hash(dot(gl_FragCoord.xy, vec2(.0129,.0782)))-.5)/255.;
  gl_FragColor = vec4(col, 1.);
}`,lt=3,ye=["room","alt","alt2","mask","cut","lamp","night","bugs"],rt=["room.webp","alt.webp","alt2.webp","mask.png","cut.png","flash.webp","dark.webp","../critters.png"],ft=e=>new Promise((t,a)=>{const n=new Image;n.onload=()=>t(n),n.onerror=()=>a(Error("그림을 불러오지 못했어요. 인터넷을 확인하고 새로 고침해 주세요.")),n.src=e}),pt=e=>e*e*(3-2*e);function be(e,t){if(!e)return 0;if(!e.at)return 1;const[a,n]=e.at,o=Math.min(.5,(n-a)/3);return pt(Math.max(0,Math.min(1,(t-a)/o,(n-t)/o)))}const ge=(e,t)=>Math.sin(e/h*Math.PI*2*t),we=(e,t,a)=>Math.max(0,1-Math.abs(e-t)/a),dt=e=>ge(e,3)*.7+ge(e+1.3,7)*.3,ke=6.55,mt=e=>Math.min(1,we(e,ke,.24)+.75*we(e,ke+.45,.4));function vt(e,t,{calm:a=!1,steady:n=!1}={}){const o=e.getContext("webgl",{alpha:!1,antialias:!1,preserveDrawingBuffer:!1});if(!o)throw Error("이 기기에서는 움직이는 그림을 보여 줄 수 없어요.");const p=(navigator.deviceMemory||8)<=3||o.getParameter(o.MAX_TEXTURE_SIZE)<4096,c={};let i=null,r=null,x={},g=!1;const M=l=>{if(!p||l.naturalWidth<=1600)return l;const d=document.createElement("canvas");return d.width=1600,d.height=900,d.getContext("2d").drawImage(l,0,0,1600,900),d};function E(){r&&o.deleteProgram(r),r=o.createProgram();for(const[l,d]of[[o.VERTEX_SHADER,st],[o.FRAGMENT_SHADER,it+i.shader+ct]]){const m=o.createShader(l);if(o.shaderSource(m,d),o.compileShader(m),!o.getShaderParameter(m,o.COMPILE_STATUS)&&!o.isContextLost())throw Error(o.getShaderInfoLog(m));o.attachShader(r,m),o.deleteShader(m)}o.bindAttribLocation(r,0,"a"),o.linkProgram(r),o.useProgram(r),o.bindBuffer(o.ARRAY_BUFFER,o.createBuffer()),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),o.STATIC_DRAW),o.enableVertexAttribArray(0),o.vertexAttribPointer(0,2,o.FLOAT,!1,0,0),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,o.NONE),c[i.id].forEach((l,d)=>{o.activeTexture(o.TEXTURE0+d),o.deleteTexture(o.getParameter(o.TEXTURE_BINDING_2D)),o.bindTexture(o.TEXTURE_2D,o.createTexture());const m=ye[d]==="bugs"?o.RGBA:o.RGB;o.texImage2D(o.TEXTURE_2D,0,m,m,o.UNSIGNED_BYTE,M(l));for(const[A,U]of[[o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE],[o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE],[o.TEXTURE_MIN_FILTER,o.LINEAR],[o.TEXTURE_MAG_FILTER,o.LINEAR]])o.texParameteri(o.TEXTURE_2D,A,U);o.uniform1i(o.getUniformLocation(r,ye[d]),d)}),x=Object.fromEntries(["t","sway","flash","dark","k","odd","view","beatNow"].map(l=>[l,o.getUniformLocation(r,l)]))}e.addEventListener("webglcontextlost",l=>{l.preventDefault(),g=!0}),e.addEventListener("webglcontextrestored",()=>{r=null,g=!1,i&&E()});let s=1,f=0,u=0,b=0,k=0,T=n;function he(){const l=performance.now(),d=l-f;if(f=l,T||d>200||(b+=d,++u<50))return;const m=b/u;if(u=b=0,k&&m>k*.9){s/=.8,T=!0;return}k=0,m>25&&e.width>900&&(k=m,s*=.8)}return{async load(l){var d;c[d=l.id]??(c[d]=await Promise.all(rt.map(m=>ft(new URL(`${l.id}/${m}?v=${lt}`,new URL(t,location.href)).href)))),i=l,E()},get room(){return i},draw(l,d=[],m=0,A=[640,360,1]){if(g||!i)return;he();const U=Math.round(Math.min(2560,Math.max(960,e.clientWidth*Math.min(devicePixelRatio||1,2.5)))*s);e.width!==U&&(e.width=U,e.height=Math.round(U*9/16),o.viewport(0,0,e.width,e.height));const[j,W]=d;o.uniform1f(x.t,l),o.uniform1f(x.sway,dt(l)),o.uniform1f(x.flash,mt(l)*(a?.35:.95)),o.uniform1f(x.dark,m),o.uniform4f(x.beatNow,...i.beats((Xe,Fe=0)=>Math.sin(l/h*Math.PI*2*Xe+Fe))),o.uniform2f(x.k,be(j,l),be(W,l)),o.uniform2i(x.odd,(j==null?void 0:j.slot)??0,(W==null?void 0:W.slot)??0),o.uniform3f(x.view,...A),o.drawArrays(o.TRIANGLES,0,3)}}}const xt={fire:14.36,rain:14.36,wind:2.58,waltz:8.3},se=.2;function ut(e){let t=null,a=null,n=!0,o=null,p=0;const c={},i={};async function r(s){if(!(!t||s in c)){c[s]=null;try{c[s]=await t.decodeAudioData(await(await fetch(`${e}${s}.mp3`)).arrayBuffer())}catch{delete c[s]}}}function x(s){const f=t.createGain();if(t.createStereoPanner&&s){const u=t.createStereoPanner();u.pan.value=s,f.connect(u).connect(a)}else f.connect(a);return f}function g(){if(o)for(const{clip:s}of[...o.loops,...o.cues])r(s)}function M(s,f=.6,u=0,b=1){if(!n||!t||!c[s])return;const k=t.createBufferSource();k.buffer=c[s],k.playbackRate.value=b;const T=x(u);T.gain.value=f,k.connect(T),k.start()}const E=(s,f)=>(!s.not||!f.includes(s.not))&&(!s.only||f.includes(s.only));return{play:M,unlock(){if(!t){const s=window.AudioContext||window.webkitAudioContext;if(!s)return;t=new s,a=t.createGain(),a.gain.value=n?1:0,a.connect(t.destination);for(const f of["start","slam","solved","door"])r(f);g()}t.state!=="running"&&!document.hidden&&t.resume()},enter(s){o=s,g()},toggle(s){n=s,t&&a.gain.setTargetAtTime(n?1:0,t.currentTime,.05)},hide(s){t&&(s?t.suspend():t.resume())},follow(s,f,u){const b=p;if(p=s,!t||!o)return;const k=t.currentTime;for(const l of o.loops){const d=`${o.id}/${l.clip}`;if(!i[d]&&c[l.clip]){const m=t.createBufferSource();m.buffer=c[l.clip],m.loop=!0,m.loopStart=se,m.loopEnd=se+xt[l.clip];const A=x(l.pan);A.gain.value=0,m.connect(A),m.start(0,se),i[d]=A}}for(const[l,d]of Object.entries(i)){const m=o.loops.find(A=>l===`${o.id}/${A.clip}`);d.gain.setTargetAtTime(m&&E(m,f)?m.volume*u:0,k,.18)}const T=s-b;if(!(!(T>0&&T<.3||T<-9.6)||u<.3)){for(const l of o.cues)if(E(l,f))for(const d of l.at)(T>0?d>b&&d<=s:d>b||d<=s)&&M(l.clip,l.volume*u,l.pan,l.clip==="thunder"?.82+Math.random()*.3:l.clip==="creak"?.94+Math.random()*.12:1)}}}}const qe={id:"dining",name:"식당",diary:"저택 주인의 일기",story:["밤마다 식탁을 차린다. 두 자리는 늘 비어 있다.","폭풍이 치던 그날, 아이들은 숨바꼭질을 하러 나갔다.","시계는 10시 10분에 맞춰 두었다. 아이들이 나간 시각이다.","아내와 나는 그림이 되어, 벽에서 문만 바라보며 기다린다.","고양이가 현관 쪽을 보고 운다. 아이들이 이 집에 와 있다."],oddities:[{slot:1,id:"rain",level:1,kind:"방향",name:"거꾸로 내리는 비",text:"가운데 창에서만 비가 하늘로 올라가요.",x:1068,y:270,rx:52,ry:150},{slot:2,id:"fire",level:1,kind:"이치",name:"얼어붙은 불",text:"왼쪽 벽난로 불이 그림처럼 멈추고 장작 소리도 사라졌어요.",x:236,y:520,rx:62,ry:76},{slot:3,id:"arch",level:1,kind:"순간",name:"문 너머의 손님",text:"어두운 문 안에서 누가 떠올랐다 사라져요.",x:817,y:395,rx:66,ry:125,at:[1.4,4]},{slot:4,id:"mirror",level:1,kind:"순간",name:"거울 속 여인",text:"방에는 아무도 없는데 거울 속에서 누가 다가와요.",x:640,y:306,rx:58,ry:80,at:[4,6.2]},{slot:5,id:"chandelier",level:1,kind:"이치",name:"흔들리는 샹들리에",text:"아무도 건드리지 않았는데 샹들리에가 크게 흔들려요.",x:640,y:118,rx:118,ry:98},{slot:15,id:"chair",level:1,kind:"순간",name:"사라지는 의자",text:"맨 앞 오른쪽 의자가 통째로 없어졌다 돌아와요.",x:938,y:612,rx:82,ry:118,at:[2.4,4.4]},{slot:18,id:"feet",level:1,kind:"순간",name:"커튼 뒤의 맨발",text:"빨간 커튼 뒤에 누가 숨어 있어요. 발이 다 보여요.",x:1170,y:545,rx:74,ry:162,at:[.6,3]},{slot:6,id:"portrait",level:2,kind:"순간",name:"빈 초상화",text:"그림 속 신사가 의자만 남기고 자리를 비워요.",x:460,y:330,rx:72,ry:90,at:[7.4,9.2]},{slot:7,id:"glass",level:2,kind:"이치",name:"걸어가는 유리잔",text:"식탁 위 유리잔이 혼자 미끄러져요.",x:672,y:594,rx:54,ry:52,at:[4.6,7.4]},{slot:8,id:"candle",level:2,kind:"순간",name:"꺼졌다 켜지는 촛불",text:"샹들리에 오른쪽 끝 촛불 두 개가 저 혼자 꺼져요.",x:720,y:116,rx:44,ry:48,at:[3,4.8]},{slot:9,id:"flash",level:2,kind:"짝",name:"번개가 없는 창",text:"번개가 칠 때 맨 앞 창만 어두워요.",x:1238,y:270,rx:72,ry:240,at:[6.2,7.6]},{slot:13,id:"pendulum",level:2,kind:"이치",name:"멈춘 시계추",text:"큰 시계의 추가 멈췄어요. 똑딱 소리도 들리지 않아요.",x:106,y:460,rx:52,ry:108},{slot:14,id:"helmet",level:2,kind:"순간",name:"돌아보는 갑옷",text:"갑옷이 고개를 돌려 붉은 눈으로 우리를 봐요.",x:1084,y:320,rx:54,ry:58,at:[2,3.6]},{slot:17,id:"cat",level:2,kind:"순간",name:"눈을 뜬 고양이",text:"자던 고양이가 노란 눈을 번쩍 뜨고 우리를 봐요.",x:212,y:655,rx:84,ry:52,at:[3.6,5.6]},{slot:19,id:"mouse",level:2,kind:"방향",name:"뒤로 달리는 생쥐",text:"생쥐가 꼬리부터 거꾸로 달려가요.",x:1140,y:686,rx:150,ry:36,at:[4.1,5.5]},{slot:11,id:"lady",level:3,kind:"순간",name:"웃는 여인",text:"왼쪽 초상화의 여인이 우리를 보고 씩 웃어요.",x:236,y:240,rx:62,ry:116,at:[5.2,6.6]},{slot:10,id:"clock",level:3,kind:"순간",name:"건너뛰는 시계",text:"10시 10분이던 시계가 잠깐 12시를 가리켜요.",x:110,y:320,rx:50,ry:56,at:[3.4,5]},{slot:16,id:"cup",level:3,kind:"순간",name:"사라지는 유리잔",text:"왼쪽 앞 유리잔이 잠깐 없어졌다 돌아와요.",x:548,y:605,rx:44,ry:52,at:[8,9.4]},{slot:12,id:"sway",level:3,kind:"방향",name:"바람을 거스르는 촛불",text:"모든 촛불이 한쪽으로 쏠릴 때 하나만 반대로 누워요.",x:668,y:466,rx:34,ry:42},{slot:20,id:"gaze",level:3,kind:"순간",name:"고개 돌린 신사",text:"초상화 속 신사가 옆을 봐요. 무슨 소리를 들었을까요?",x:460,y:330,rx:72,ry:90,at:[1.8,4]},{slot:21,id:"face",level:3,kind:"순간",name:"창밖의 얼굴",text:"번개가 치는 순간, 창밖에서 하얀 얼굴이 들여다봐요.",x:1232,y:400,rx:48,ry:92,at:[5.8,7.8]}],loops:[{clip:"fire",pan:-.6,volume:.34,not:"fire"},{clip:"rain",pan:.65,volume:.2},{clip:"wind",pan:0,volume:.14}],cues:[{clip:"tick",pan:-.85,volume:.3,not:"pendulum",at:[.5,2.5,4.5,6.5,8.5]},{clip:"tock",pan:-.85,volume:.3,not:"pendulum",at:[1.5,3.5,5.5,7.5,9.5]},{clip:"mouse",pan:.6,volume:.22,at:[4.15]},{clip:"thunder",pan:.4,volume:.42,at:[7.05]}],beats:e=>[.5*e(13)+.3*e(21,1)+.2*e(34,2),.6*e(7)+.4*e(17,2),0,0],shader:`
vec3 scene(vec2 p){
  // 샹들리에: 평소에는 아주 조금만 흔들린다. 불꽃까지 함께 흔들려야 해서 맨 먼저 기울인다
  if (p.y < 260. && abs(p.x-640.) < 156.) p = turn(p, vec2(640.,-60.), (on(5) ? .055*drift(4.) : .004*drift(3.))*soft(p, vec2(640.,120.), vec2(112.,100.)));
  vec3 m = tex(mask, p);
  vec2 q = p;
  // 촛불: 모두 같은 바람에 눕는다
  float s = on(12) && distance(p, vec2(668.,460.)) < 17. ? -1.25*sway : sway;
  if (m.r > 0.) q += m.r*vec2(-6.*s, 2.*sin(beat(13.)+p.x*.05));
  // 벽난로 불
  float heat = on(2) ? 0. : beatNow.x;
  if (!on(2) && m.g > 0.) q += m.g*vec2(sin(p.y*.17+beat(11.))*1.7+sin(p.y*.33+beat(19.))*.9, sin(p.x*.22+p.y*.12+beat(17.))*4.2+sin(p.x*.42+beat(9.))*1.8);
  vec3 col = tex(room, q);
  float free = max(m.g, step(.05,m.r)*smoothstep(.5,.8,col.r)), cloak = 0.; // free: 스스로 빛나는 정도, cloak: 창을 가린 커튼

  // 시계추: 무게추 뒤에서 흔들린다
  if (abs(p.x-107.) < 16. && abs(p.y-468.) < 82.) {
    vec2 g = turn(p, vec2(102.7,386.), on(13) ? 0. : .034+.034*drift(5.));
    col = mix(col, tex(alt, g), tex(cut, g).g*(1.-tex(cut, p).b));
  }
  // 유령: 다른 그림과 달라진 곳만 떠다니며 겹친다
  if (on(3) && within(p, vec4(766.,264.,872.,518.))) {
    vec2 g = vec2(818.,510.)+(p-vec2(818.,510.)-vec2(3.5*drift(2.), 3.*drift(3.)-4.))/(.94+.08*is(3));
    g = clamp(g, vec2(766.,264.), vec2(872.,518.));
    vec3 c = tex(alt, g);
    float a = is(3)*box(p, vec4(768.,266.,870.,516.))*differ(c, tex(room, g))*(.86+.14*drift(9.));
    col = mix(col, c, a); free = max(free, a*.8);
  }
  if (on(4) && within(p, vec4(600.,248.,680.,372.))) {
    vec2 g = vec2(640.,372.)+(p-vec2(640.,372.)-vec2(1.5*drift(3.),0.))/(1.+.2*smoothstep(4.2,5.9,t));
    vec3 r = tex(room, p);
    float a = is(4)*box(p, vec4(602.,250.,678.,370.))*smoothstep(.17, .06, r.r-r.b);
    col = mix(col, tex(alt, g), a); free = max(free, a*.35);
  }
  // 다른 모습으로 바뀌는 것들
  float a = 0.;
  if (on(6)) a = is(6)*box(p, vec4(411.,261.,508.,398.));
  if (on(8)) a = max(a, is(8)*box(p, vec4(705.,90.,742.,137.)));
  if (on(10)) a = max(a, is(10)*box(p, vec4(87.,288.,131.,356.)));
  if (on(11)) a = max(a, is(11)*box(p, vec4(200.,139.,272.,346.)));
  if (on(14)) a = max(a, is(14)*box(p, vec4(1053.,287.,1113.,349.)));
  if (on(15)) a = max(a, is(15)*box(p, vec4(784.,503.,1006.,730.)));
  if (on(16)) a = max(a, is(16)*box(p, vec4(514.,568.,573.,658.)));
  if (a > 0.) {
    vec3 c = tex(alt, p);
    col = mix(col, c, a);
    if (on(14)) free = max(free, a*smoothstep(.18,.4,c.r-c.g)); // 붉은 눈
  }
  if (on(20)) col = mix(col, tex(alt2, p), is(20)*box(p, vec4(411.,261.,508.,398.)));
  if (on(21)) {
    float b = is(21)*box(p, vec4(1206.,314.,1278.,486.))*differ(tex(alt2, p), tex(room, p));
    col = mix(col, tex(alt2, p), b); free = max(free, b*.7);
  }
  if (on(7) && is(7) > 0. && within(p, vec4(630.,545.,720.,650.))) {
    float w = is(7);
    vec2 g = p-vec2(-34.*w, -9.*w+.7*sin(beat(40.))*w*(1.-w)*4.);
    col = mix(col, tex(alt, p), box(p, vec4(664.,560.,713.,642.)));
    if (g.x > 664.) col = mix(col, tex(room, g), tex(cut, g).r);
  }
  // 고양이: 숨 쉬고, 꼬리와 귀를 까딱인다
  if (within(p, vec4(116.,594.,298.,708.))) {
    vec2 g = p;
    g.y = 690.+(g.y-690.)*(1.-.03*drift(3.)*soft(p, vec2(186.,655.), vec2(48.,36.)));
    g += soft(p, vec2(214.,682.), vec2(17.,11.))*vec2(1.5*drift(3.), 3.4*max(0.,drift(4.)));
    g = mix(g, turn(g, vec2(262.,640.), .22), soft(p, vec2(268.,632.), vec2(9.,9.))*max(pulse(2.9,.14), pulse(3.25,.14)));
    float w = is(17), f = max(tex(cut, g).r, w*box(p, vec4(118.,596.,296.,706.)));
    vec3 c = tex(alt, g);
    if (w > 0.) { vec3 e = tex(alt2, g); c = mix(c, e, w); free = max(free, w*smoothstep(.12,.3,e.g-e.b)*smoothstep(.3,.5,e.g)*soft(p, vec2(252.,652.), vec2(24.,16.))); }
    col = mix(col, c, f);
  }
  // 커튼: 묶은 곳은 가만히, 나머지는 바람에 부푼다
  if (within(p, vec4(1100.,0.,1244.,704.))) {
    float hide = is(18)*smoothstep(330., 380., p.y);
    float w = smoothstep(4., 130., abs(p.y-450.))*smoothstep(30., 200., p.y)*(p.y > 450. ? .7 : 1.)*(1.-hide);
    float gust = sin(beat(2.)-p.y*.013)+.45*sin(beat(5.)-p.y*.03+p.x*.05);
    vec2 g = p+vec2(w*3.6*gust, 0.);
    float f = tex(cut, g).r*box(p, vec4(1104.,-9.,1240.,674.));
    col = mix(col, tex(alt, g)*(1.+.13*w*sin(beat(2.)-p.y*.013+p.x*.11)), f);
    cloak = f;
    if (hide > 0.) {
      vec2 e = p+vec2(1.6*drift(2.)*smoothstep(690.,560.,p.y)*smoothstep(380.,430.,p.y), 0.);
      float b = hide*box(p, vec4(1103.,340.,p.y < 494. ? 1206. : 1237.,698.));
      col = mix(col, tex(alt2, e), b); cloak = max(cloak, b);
    }
  }
  // 들보에서 줄을 타고 오르내리는 거미
  float drop = 208.+20.*drift(1.);
  if (abs(p.x-468.) < 14. && p.y > 170. && p.y < 250.) {
    col = mix(col, vec3(.62,.6,.56), .4*smoothstep(1.,.3,abs(p.x-468.))*step(p.y, drop));
    vec4 b = bug((turn(p, vec2(468.,drop), .12*drift(3.))-vec2(458.,drop-9.))/20., 4.);
    col = mix(col, b.rgb*.7, b.a);
  }
  // 바닥을 가로지르는 생쥐
  float run = (t-4.2)/1.2;
  if (run > 0. && run < 1. && p.y > 640. && p.x > 990.) {
    vec2 c = vec2(on(19) ? 950.+340.*run : 1290.-340.*run, 640.);
    col *= 1.-.5*smoothstep(1.,.2,length((p-c-vec2(25.,53.))/vec2(23.,4.)));
    vec4 b = bug((p-c-vec2(0.,1.2*sin(t*38.)))/56., floor(mod(t*13., 4.)));
    col = mix(col, b.rgb*.42, b.a);
  }

  // 빛: 깊어지는 밤, 번개, 그리고 불빛의 일렁임
  float f = flash;
  if (on(9) && p.x > 1150.) f *= 1.-m.b*(1.-cloak);
  col = relight(p, col, free, f, 4.);
  float hearth = smoothstep(380., 30., distance(p*vec2(1.,1.15), vec2(236.,644.)));
  float wick = beatNow.y;
  col *= 1.+heat*(1.-m.g*.6)*hearth*vec3(.24,.15,.06)*(1.+dark);
  col *= 1.+wick*vec3(.10,.07,.03)*(smoothstep(230.,20.,distance(p, vec2(640.,480.)))+.6*smoothstep(260.,40.,distance(p, vec2(640.,125.))))*(1.+dark);
  // 난로에서 튀는 불티
  if (!on(2) && within(p, vec4(200.,430.,262.,568.))) for (int i = 0; i < 6; i++) {
    float n = float(i), life = fract(t/10.*(3.+mod(n,2.))+hash(n));
    vec2 o = vec2(229.+(hash(n+9.)-.5)*30.+7.*sin(life*9.+n), 548.-104.*life);
    col += vec3(1.,.55,.16)*smoothstep(1.7,.3,distance(p,o))*(1.-life)*smoothstep(0.,.1,life);
  }
  // 문 너머로 흐르는 안개
  if (within(p, vec4(768.,262.,872.,520.))) {
    float mist = sin(p.x*.05+beat(1.)+sin(p.y*.045-beat(1.))*1.8)*sin(p.y*.038-beat(2.)+p.x*.021);
    float inside = smoothstep(.22,.08,max(col.r,col.b))*box(p, vec4(774.,280.,864.,514.));
    col += vec3(.05,.07,.10)*(.5+.5*mist)*inside*smoothstep(270.,480.,p.y);
  }
  // 창밖의 비
  if (m.b > .3) {
    float dir = on(1) && p.x > 1020. && p.x < 1120. ? -1. : 1.;
    col += rain(p, smoothstep(930.,1230.,p.x), dir)*m.b*(1.-cloak)*(1.-dark*.3);
  }
  col += dust(p)*vec3(.30,.27,.2)*(.35+col)*smoothstep(90.,200.,p.y)*(1.-smoothstep(560.,640.,p.y));
  return col;
}`},ht={id:"hall",name:"현관 홀",diary:"계단 밑에서 찾은 쪽지",story:["하나, 둘, 셋… 열까지 세고 찾으러 와.","비를 맞고 돌아왔는데 아무도 우리를 못 봤어. 그래서 계속 숨어 있었어.","동생은 계단 위에, 나는 커튼 뒤에. 인형이 망을 봐 줘.","외투 아저씨가 그랬어. 손님이 우리를 찾아내면 숨바꼭질이 끝난대.","찾았다! 이제 저녁 먹으러 식당에 갈게."],oddities:[{slot:1,id:"deer",level:1,kind:"순간",name:"돌아보는 사슴",text:"벽에 걸린 사슴이 고개를 돌려 우리를 똑바로 봐요.",x:124,y:150,rx:96,ry:122,at:[1.2,3.6]},{slot:2,id:"doll",level:1,kind:"순간",name:"사라진 인형",text:"흔들의자에 앉아 있던 인형이 없어졌다 돌아와요.",x:238,y:545,rx:84,ry:72,at:[3.4,5.6]},{slot:3,id:"girl",level:1,kind:"순간",name:"소녀가 나간 그림",text:"왼쪽 그림에서 소녀가 빠져나가 의자만 남아요.",x:464,y:316,rx:64,ry:78,at:[6.9,9.3]},{slot:4,id:"landing",level:1,kind:"순간",name:"계단 위의 아이",text:"계단 위 어두운 문에 하얀 아이가 떠올라요.",x:626,y:305,rx:52,ry:86,at:[4.2,6.8]},{slot:5,id:"sheet",level:1,kind:"순간",name:"천 아래 앉은 손님",text:"빈 의자를 덮은 천이 사람 모양으로 부풀어요.",x:968,y:545,rx:108,ry:132,at:[.8,3.2]},{slot:6,id:"rocking",level:1,kind:"이치",name:"혼자 흔들리는 의자",text:"아무도 밀지 않았는데 흔들의자가 삐걱거려요.",x:238,y:570,rx:104,ry:126},{slot:14,id:"lantern",level:1,kind:"이치",name:"기울어진 채 멈춘 등불",text:"바람에 흔들려야 할 등불이 비스듬히 멈춰 있어요.",x:616,y:128,rx:64,ry:90},{slot:7,id:"neck",level:2,kind:"순간",name:"뒤를 보는 인형",text:"인형의 머리만 뒤로 돌아가 뒤통수가 보여요.",x:216,y:508,rx:56,ry:56,at:[2.2,4.4]},{slot:8,id:"coat",level:2,kind:"순간",name:"모자를 쓴 외투",text:"걸려 있던 모자가 외투 위로 옮겨 가고 눈이 빛나요.",x:92,y:345,rx:88,ry:76,at:[7,9.4]},{slot:9,id:"boy",level:2,kind:"순간",name:"돌아앉은 소년",text:"오른쪽 그림 속 소년이 등을 돌리고 앉아요.",x:822,y:316,rx:64,ry:78,at:[2,4.2]},{slot:10,id:"ball",level:2,kind:"순간",name:"계단의 빨간 공",text:"없던 공이 계단 위에 놓였다 사라져요.",x:709,y:492,rx:44,ry:44,at:[4.8,7]},{slot:11,id:"record",level:2,kind:"이치",name:"저절로 도는 음반",text:"아무도 틀지 않은 축음기에서 낡은 왈츠가 흘러요.",x:1144,y:480,rx:72,ry:96},{slot:12,id:"steps",level:2,kind:"순간",name:"젖은 발자국",text:"물웅덩이에서 작은 발자국이 하나씩 걸어 나와요.",x:572,y:646,rx:90,ry:72,at:[3,6.4]},{slot:13,id:"gate",level:2,kind:"순간",name:"대문 앞의 손님",text:"바깥 대문 앞에 누가 등불을 들고 서 있어요.",x:233,y:418,rx:44,ry:50,at:[5,7.6]},{slot:15,id:"shadow",level:2,kind:"순간",name:"주인 없는 그림자",text:"벽에 아이 그림자만 덩그러니 서 있어요.",x:844,y:482,rx:42,ry:58,at:[.8,3]},{slot:16,id:"fingers",level:3,kind:"순간",name:"문 뒤의 손가락",text:"열린 문 뒤에서 하얀 손가락이 슬그머니 나와요.",x:389,y:402,rx:36,ry:46,at:[2.8,5]},{slot:17,id:"puddle",level:3,kind:"짝",name:"물에 비친 여인",text:"아무도 없는데 물웅덩이에는 누가 거꾸로 서 있어요.",x:712,y:652,rx:88,ry:44,at:[.6,2.6]},{slot:18,id:"face",level:3,kind:"순간",name:"창밖의 얼굴",text:"번개가 치는 순간, 깨진 창 너머에서 누가 들여다봐요.",x:1140,y:346,rx:42,ry:62,at:[5.8,7.8]},{slot:19,id:"drop",level:3,kind:"방향",name:"거슬러 오르는 물방울",text:"물방울이 웅덩이에서 천장으로 올라가요.",x:716,y:440,rx:42,ry:260},{slot:20,id:"moth",level:3,kind:"방향",name:"거꾸로 도는 나방",text:"등불 주위를 돌던 나방이 뒤로 날아요.",x:640,y:148,rx:86,ry:72}],loops:[{clip:"rain",pan:-.6,volume:.36},{clip:"wind",pan:.2,volume:.24},{clip:"waltz",pan:.75,volume:.42,only:"record"}],cues:[{clip:"drip",pan:.15,volume:.4,not:"drop",at:[2.75,7.75]},{clip:"creak",pan:-.65,volume:.34,only:"rocking",at:[.6,3.1,5.6,8.1]},{clip:"thunder",pan:-.4,volume:.5,at:[7.05]}],beats:e=>[.6*e(2)+.4*e(3,1),.5*e(9)+.3*e(17,1)+.2*e(29),.032*e(2)+.012*e(3,1),0],shader:`
const vec2 hook = vec2(640.,-14.);
vec3 scene(vec2 p){
  vec3 m = tex(mask, p);
  vec2 q = p;
  float blow = beatNow.x; // 집 안을 지나는 바람
  // 문밖 나무와 거미줄이 바람에 흔들린다
  if (within(p, vec4(198.,236.,268.,420.))) q.x += m.b*smoothstep(400.,270.,p.y)*(2.2*blow+.8*sin(beat(9.)+p.y*.05));
  if (p.y < 230. && abs(p.x-640.) > 180.) q += vec2(1.3,.7)*sin(beat(3.)+p.x*.02)*(soft(p, vec2(285.,85.), vec2(48.,46.))+soft(p, vec2(985.,85.), vec2(44.,46.))+soft(p, vec2(400.,165.), vec2(44.,36.))+soft(p, vec2(905.,165.), vec2(48.,40.)));
  // 천장에서 물웅덩이로 떨어지는 물방울과 물결
  float wet = 0., fall = mod(t, 5.);
  if (within(p, vec4(610.,618.,822.,684.))) {
    vec2 d = (p-vec2(716.,653.))/vec2(1.,.27);
    float r = length(d), age = mod(t-2.8, 5.), way = on(19) ? -1. : 1.;
    if (on(19)) age = 5.-age;
    float w = sin(r*.42-age*15.)*exp(-age*1.15)*smoothstep(age*46.+16., age*46.-4., r)*exp(-r*.012);
    q += m.g*vec2(w*.9+.5*sin(p.y*.4+beat(5.)), w*1.7+.4*sin(p.x*.13+beat(4.)));
    wet = m.g*w;
  }
  vec3 col = tex(room, q);
  float free = 0., cloak = 0.;

  // 그 자리에서 바뀌는 것들
  float a = 0.;
  if (on(1)) a = is(1)*box(p, vec4(8.,18.,218.,280.));
  if (on(3)) a = max(a, is(3)*box(p, vec4(421.,257.,508.,373.)));
  if (on(5)) a = max(a, is(5)*box(p, vec4(860.,408.,1080.,672.)));
  if (on(8)) a = max(a, is(8)*box(p, vec4(8.,288.,180.,416.)));
  if (on(12)) { // 발자국은 웅덩이에서 가까운 것부터 하나씩
    float far = 1.-smoothstep(500., 650., p.x+(720.-p.y)*.25);
    a = max(a, box(p, vec4(490.,574.,660.,716.))*smoothstep(far*1.9, far*1.9+.35, t-3.)*smoothstep(6.4, 5.7, t));
  }
  if (a > 0.) {
    vec3 c = tex(alt, p);
    col = mix(col, on(12) && p.y > 560. && p.x < 670. ? col+(c-col)*1.7 : c, a);
    if (on(1)) free = max(free, a*smoothstep(.45,.7,c.r)*smoothstep(.2,.4,c.r-c.b)*soft(p, vec2(140.,152.), vec2(34.,16.)));
    if (on(8)) free = max(free, a*smoothstep(.35,.6,c.r)*soft(p, vec2(92.,318.), vec2(26.,12.)));
  }
  a = 0.;
  if (on(9)) a = is(9)*box(p, vec4(778.,256.,866.,373.));
  if (on(10)) a = max(a, is(10)*box(p, vec4(680.,462.,738.,522.)));
  if (on(15)) a = max(a, is(15)*box(p, vec4(820.,436.,868.,528.)));
  if (on(17)) a = max(a, is(17)*box(p, vec4(612.,620.,820.,684.)));
  if (a > 0.) {
    vec2 g = on(17) && p.y > 610. ? q+m.g*vec2(1.2*sin(p.y*.5+beat(6.)),0.) : p-vec2(on(15) ? 1.5*drift(3.)*smoothstep(520.,450.,p.y) : 0., 0.);
    col = mix(col, tex(alt2, g), a);
  }
  if (on(16)) { vec2 g = p+vec2(9.*(1.-is(16)), 1.2*drift(9.)); vec3 c = tex(alt2, g); col = mix(col, c, smoothstep(0.,.5,is(16))*box(p, vec4(372.,372.,409.,436.))*differ(c, tex(room, g))); }
  if (on(18)) { vec3 c = tex(alt2, p); float b = is(18)*box(p, vec4(1064.,294.,1168.,398.))*differ(c, tex(room, p)); col = mix(col, c, b); free = max(free, b*.6); }
  if (on(13)) { vec2 g = p-vec2(1.2*drift(2.),0.); vec3 c = tex(alt, g); float b = is(13)*box(p, vec4(206.,388.,262.,443.))*differ(c, tex(room, g)); col = mix(col, c, b); free = max(free, b*smoothstep(.45,.75,c.r)); }
  if (on(4) && within(p, vec4(592.,216.,658.,380.))) {
    vec2 c = vec2(626.,374.), g = c+(p-c-vec2(2.2*drift(2.), 2.*drift(3.)-3.))/(.92+.1*is(4));
    g = clamp(g, vec2(592.,216.), vec2(658.,380.));
    vec3 e = tex(alt, g);
    float b = is(4)*box(p, vec4(596.,222.,650.,374.))*differ(e, tex(room, g))*(.85+.15*drift(9.));
    col = mix(col, e, b); free = max(free, b*.8);
  }

  // 바람에 굴러 들어오는 낙엽 한 장
  float roll = (t-2.)/4.6;
  if (roll > 0. && roll < 1. && p.y > 520.) {
    vec2 c = vec2(296.+470.*roll+22.*sin(roll*15.), 566.+66.*roll-24.*abs(sin(roll*12.))*(1.-roll));
    float in1 = smoothstep(0.,.08,roll)*smoothstep(1.,.93,roll);
    col *= 1.-.3*in1*smoothstep(1.,.1,length((p-vec2(c.x,572.+66.*roll))/vec2(11.,3.)));
    vec2 d = turn(p, c, -roll*19.)-c; d.y /= .35+.65*abs(cos(roll*21.));
    vec4 b = bug(d/24.+.5, 6.); col = mix(col, b.rgb*.85, b.a*in1);
  }

  // 흔들의자
  if (within(p, vec4(128.,430.,360.,706.))) {
    float rock = on(6) ? .062*drift(4.) : 0.;
    col *= 1.-.42*smoothstep(1.,.25,length((p-vec2(238.+rock*90.,672.))/vec2(92.,17.)))*smoothstep(640.,660.,p.y);
    vec2 g = turn(p, vec2(246.+rock*150.,690.), -rock);
    float f = tex(cut, g).r*box(g, vec4(136.,440.,346.,700.));
    vec3 c = tex(alt, g);
    if (on(2)) c = mix(c, tex(alt2, g-vec2(126.,430.)), is(2)); // 빈 흔들의자 그림은 왼쪽 위에 옮겨 두었다
    if (on(7)) c = mix(c, tex(alt2, g), is(7));
    col = mix(col, c, f);
    cloak = f;
  }

  // 커튼: 봉과 묶은 끈 사이가 바람에 부푼다
  if (p.x > 990. && p.x < 1250. && p.y < 690.) {
    bool r = p.x > 1090.;
    float top = r ? 40. : 128., end = r ? 338. : 350.;
    float h = clamp((p.y-top)/(end-top), 0., 1.), w = sin(h*3.14159);
    w *= w;
    float puff = blow*.5+.5+.35*sin(beat(5.)-p.y*.02);
    vec2 g = p+vec2(w*(r ? 13. : -9.)*puff+w*2.*sin(beat(3.)-p.y*.045+p.x*.05), 0.);
    float f = tex(cut, g).r*(r ? box(g, vec4(1116.,20.,1240.,678.)) : box(g, vec4(1002.,92.,1068.,438.)));
    col = mix(col, tex(alt, g)*(1.+.16*w*sin(beat(3.)-p.y*.045+p.x*.13)), f);
    cloak = f;
  }

  // 저절로 도는 음반
  if (on(11) && within(p, vec4(1108.,494.,1188.,524.))) {
    vec2 d = (p-vec2(1148.,509.5))/vec2(33.,7.4);
    float r = length(d), g = atan(d.y, d.x)-beat(9.);
    float disc = smoothstep(1.,.93,r)*smoothstep(1168.,1163.,p.x);
    col += disc*step(.42,r)*vec3(.30,.33,.38)*pow(abs(cos(g)), 14.)*(1.-.4*r);
    col = mix(col, vec3(.85,.72,.42), smoothstep(.36,.3,r)*smoothstep(.55,.8,cos(g))*.8);
  }

  // 빛: 밤, 번개
  col = relight(p, col, free, flash, mix(4., p.x < 400. ? 1.25 : 1.9, cloak));
  // 등불과 등불이 던지는 빛
  float lean = on(14) ? .2 : beatNow.z;
  vec2 lamp0 = vec2(640.,142.), at = turn(lamp0, hook, lean);
  float wick = beatNow.y;
  float pool = smoothstep(430., 30., distance(p*vec2(1.,.9), at*vec2(1.,.9))), rest = smoothstep(430., 30., distance(p*vec2(1.,.9), lamp0*vec2(1.,.9)));
  col *= 1.+vec3(.34,.24,.10)*((pool-rest)*2.2+pool*wick*.22)*(1.+dark*.6);
  if (abs(p.x-640.) < 90. && p.y < 236.) {
    float near = distance(p, at);
    col += vec3(.36,.22,.07)*exp(-near*near/1500.)*(.55+.12*wick);
    vec2 g = turn(p, hook, -lean);
    float f = tex(cut, g).r*box(g, vec4(602.,-9.,678.,203.));
    vec2 e = g; float fm = tex(mask, g).r;
    e.x -= fm*(3.2*sin(beat(5.))+1.6*sin(beat(13.)+p.y*.2)); e.y += fm*1.6*sin(beat(11.));
    vec3 c = tex(alt, e);
    col = mix(col, c*(1.+.10*wick*smoothstep(.4,.8,c.r)), f);
    // 등불을 맴도는 나방
    float o = beat(2.)+.7*sin(beat(1.));
    vec2 b = at+vec2(50.*cos(o), 24.*sin(o)+5.*sin(beat(7.)));
    vec2 d = turn(p, b, -.5*cos(o)-(on(20) ? 3.14 : 0.))-b;
    d.x /= .35+.65*abs(sin(beat(37.)));
    vec4 s = bug(d/(17.+3.*sin(o))+.5, 5.);
    if (sin(o) > -.15 || f < .5) col = mix(col, s.rgb*1.05, s.a);
  }
  // 물방울
  float u = (mod(t-2.8, 5.)-4.35)/.65; // 떨어지는 동안 0~1
  if (on(19)) u = 1.-mod(t-2.8, 5.)/1.5;
  if (u > 0. && u < 1. && abs(p.x-716.) < 5.) {
    float y = 60.+590.*(on(19) ? u : u*u);
    vec2 d = (p-vec2(716.,y))/vec2(1.5, on(19) ? 5. : 3.+7.*u);
    col += vec3(.55,.68,.78)*smoothstep(1.,.2,length(d));
  }
  col += wet*vec3(.30,.36,.42);
  // 문밖과 창밖의 비, 달빛 속 먼지
  if (m.b > .2) col += rain(p, p.x < 400. ? .75 : .45, 1.)*m.b*(1.-cloak*(p.x < 400. ? 1. : .8))*(p.x < 400. ? .8 : 1.)*(1.-dark*.3);
  float beam = smoothstep(60., 10., abs((p.y-250.)-(1060.-p.x)*.62))*step(p.x, 1060.)*step(840., p.x);
  col += dust(p)*(vec3(.20,.25,.32)*(beam+.15)+vec3(.3,.22,.1)*pool*.6)*(.4+col);
  return col;
}`},Ne="/bgw/mansion/",X=[qe,ht],K=["#e5484d","#4f9cf0","#f2b134","#46b47a","#b07be8","#ef7fb0"],D=["빨강","파랑","노랑","초록","보라","분홍"],He=["첫째 밤","둘째 밤","셋째 밤","넷째 밤","마지막 밤"],G=document.getElementById("app");G.innerHTML=`<div class="stage"><div class="side left"></div>
<div class="frame"><canvas aria-label="움직이는 저택 그림"></canvas><i class="ring" hidden></i><i class="miss" hidden></i></div>
<div class="side right"></div><div class="hud"></div><div class="dusk" aria-live="polite"></div><div class="panel"></div></div>`;const _=e=>G.querySelector(e),[P,le,J,Q,N,V,re,L]=[".stage",".frame","canvas",".ring",".miss",".hud",".dusk",".panel"].map(_),$={get(e,t){try{return JSON.parse(localStorage.getItem("mansion-"+e))??t}catch{return t}},set(e,t){try{localStorage.setItem("mansion-"+e,JSON.stringify(t))}catch{}}};let y="title",w=null,v=X.find(e=>e.id===$.get("room",""))??qe,q=$.get("players",1),H=$.get("sound",!0),B=0,fe=0,Y=.45,I=[640,360,1],R=null,Ie=[];const S=ut(Ne+"sfx/");S.toggle(H);const C=(e,t=.7)=>S.play(e,t);addEventListener("pointerdown",S.unlock,!0);addEventListener("keydown",S.unlock,!0);document.addEventListener("visibilitychange",()=>S.hide(document.hidden));const ae=e=>$.get("pages-"+e.id,e.story.map(()=>!1)),$e=()=>X.every(e=>ae(e).every(Boolean));function ne(){const e=innerWidth,t=innerHeight,a=y==="calm"||y==="play",n=a&&t>e,[o,p]=n?[t,e]:[e,t];P.className=`stage ${y}${n?" turn":""}${q>1?" many":""}`,P.style.width=o+"px",P.style.height=p+"px";const c=a&&q>1?Math.max(84,Math.min(170,o*.115)):0;P.style.setProperty("--side",c+"px");const i=a?Math.min(o-c*2,p*16/9):Math.max(o,p*16/9);le.style.width=i+"px",le.style.height=i*9/16+"px"}addEventListener("resize",ne);function ee(e){y=e,ne(),F()}const yt=(e,t=[])=>{const a=ae(e);return`<section class="diary"><h3>${e.diary}</h3><ol>${e.story.map((n,o)=>a[o]?`<li${t.includes(o)?' class="new"':""}>${n}</li>`:`<li class="smudge" aria-label="번져서 읽을 수 없는 줄"><i style="width:${62+o*17%30}%"></i></li>`).join("")}</ol>${a.every(Boolean)?"":"<p>하룻밤의 이상한 일을 모두 찾으면 한 줄을 읽을 수 있어요.</p>"}</section>`};function F(){L.classList.remove("high");const e=`<button class="quiet" data-do="sound">소리 ${H?"켬":"끔"}</button>`,t=w;if(y==="title"&&(V.innerHTML=`<a class="quiet" href="../">게임 목록</a>${e}`,L.innerHTML=`<div class="fit"><h1>수상한 저택</h1><p class="lead">${$e()?"비어 있던 두 자리가 채워졌어요. 저택의 이야기를 모두 읽었어요.":"살아 움직이는 그림에서 이상한 일을 찾아요"}</p>
      <div class="rooms" role="group" aria-label="어느 방으로 갈까요?">${X.map(a=>`<button data-room="${a.id}" aria-pressed="${a===v}"><b>${a.name}</b><small>이야기 ${ae(a).filter(Boolean).length}/${a.story.length}</small></button>`).join("")}</div>
      <div class="count" role="group" aria-label="몇 명이서 할까요?">${[1,2,3,4,5,6].map(a=>`<button data-players="${a}" aria-pressed="${a===q}">${a===1?"혼자":a+"명"}</button>`).join("")}</div>
      <button class="main" data-do="calm">${v.name}에 들어가기</button>
      <p class="how">${q===1?`이상한 곳을 바로 누르세요. 틀리면 촛불이 하나 꺼져요. 촛불은 ${ie}개예요.`:`화면 하나를 둘러싸고 해요. 먼저 '찾았다!'를 누르고 ${Ae}초 안에 그곳을 짚으세요. 틀리면 한 바퀴를 쉬어요.`} 일찍 찾을수록 점수가 커요. 소리도 단서가 돼요.</p></div>`),y==="calm"&&(V.innerHTML=`<button class="quiet" data-do="quit">나가기</button><span class="track"><i></i></span>${e}`,L.innerHTML='<button class="main" data-do="begin">다 봤어요</button>'),y==="play"){const a=te(t);if(V.innerHTML=`<button class="quiet" data-do="quit">나가기</button><span class="round">${He[t.night]}</span>${a.length>1?`<span class="marks" aria-label="이상한 곳 ${a.length}군데 가운데 ${a.filter(n=>n!==null).length}군데 확인">${a.map(n=>`<i class="${n===null?"":n<0?"lost":"got"}"></i>`).join("")}</span>`:""}<span class="track"><i></i></span><span class="worth"></span>${t.solo?`<span class="lives" aria-label="남은 촛불 ${t.lives}개">${Array.from({length:ie},(n,o)=>`<i class="${o<t.lives?"":"out"}"></i>`).join("")}</span>`:""}${e}`,t.phase==="reveal"){const n=Z(t,t.target),o=t.solo&&t.lives<=0,p=!o&&!ot(t),c=o||!p&&t.night+1>=me?"결과 보기":p?t.by<0?"나머지 보기":"하나 더 찾기":"다음 밤으로",i=ce(t)[t.night]?v.story[t.night]:"";L.classList.toggle("high",Ue(n).high);const r=t.by<0?"아무도 못 찾았어요":t.solo?`${ve(t)===5?"첫 바퀴에":`${Re(t)}바퀴 만에`} 찾았어요 +${t.gain}점`:`${D[t.by]} +${t.gain}점`;L.innerHTML=`<div class="card" ${t.by>=0&&!t.solo?`style="--c:${K[t.by]}"`:""}><div><small>이상한 ${n.kind}</small><h2>${n.name}</h2><p>${n.text}</p>${i?`<q>${i}</q>`:""}</div><div class="after"><b>${r}</b><button class="main" data-do="next">${c}</button></div></div>`}else t.phase==="answer"?L.innerHTML=`<div class="note ask" style="--c:${K[t.by]}"><b>${D[t.by]}, 이상한 곳을 짚으세요</b><span class="left"></span></div>`:L.innerHTML="";ze()}else G.querySelectorAll(".side").forEach(a=>a.innerHTML="");if(y==="end"){V.innerHTML=`<button class="quiet" data-do="quit">처음으로</button>${e}`;const a=t.scores[0],n=nt(t),o=X.find(c=>c!==v),p=ce(t).every(Boolean);L.innerHTML=`<div class="fit final"><h2>${t.solo?p?`${v.name}의 이상한 일을 모두 찾았어요`:t.lives<=0?"촛불이 모두 꺼졌어요":`이상한 일 ${t.found}가지를 찾았어요`:n.length===0?"저택이 이겼어요":n.length===1?`${D[n[0]]} 승리`:`${n.map(c=>D[c]).join(", ")} 공동 승리`}</h2>${t.solo?`<p class="total">${a}<small>점 / ${je}점</small></p><p>가장 높은 점수 ${$.get("best-"+v.id,0)}점</p>`:`<ol class="scores">${t.scores.map((c,i)=>({v:c,i})).sort((c,i)=>i.v-c.v).map(({v:c,i})=>`<li style="--c:${K[i]}"><span>${D[i]}</span><b>${c}점</b></li>`).join("")}</ol>`}${yt(v,Ie)}${$e()?'<p class="secret">그날 밤, 식탁의 두 자리가 채워졌다. 저택의 이야기를 모두 읽었어요.</p>':""}
    <div class="ways"><button class="main" data-do="again">다시 하기</button><button class="plain" data-room="${o.id}">${o.name} 가기</button></div></div>`}}function ze(){const e=w;if(e.solo)return;const t=n=>{const o=xe(e,n);return`<button class="buzz" data-buzz="${n}" style="--c:${K[n]}" ${e.phase!=="watch"||o?"disabled":""} data-on="${e.by===n}">
      <span>${o?"쉬는 중":"찾았다!"}</span><b>${e.scores[n]}</b></button>`},a=[...Array(e.players).keys()];_(".side.left").innerHTML=a.filter(n=>n%2===0).map(t).join(""),_(".side.right").innerHTML=a.filter(n=>n%2===1).map(t).join("")}function Oe(e,t=""){re.innerHTML=`<b>${e}</b>${t&&`<span>${t}</span>`}`,ue(),re.animate([{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.7},{opacity:0}],t?2800:1900)}const ue=()=>re.getAnimations().forEach(e=>e.cancel());function Ue(e){const t=P.offsetHeight,a=le.offsetHeight,n=a/720,o=(t-a)/2,p=Math.max(0,(52-o)/n),c=Math.min(720,(t-164-o)/n),i=Math.max(0,(204-o)/n),r=Math.max(1,Math.min(2.4,(c-p)/2.1/e.ry,520/e.rx)),x=(E,s)=>{const f=Math.max(360/r,Math.min(720-360/r,e.y-((E+s)/2-360)/r)),u=(e.y-f)*r+360;return{goal:[Math.max(640/r,Math.min(1280-640/r,e.x)),f,r],hidden:Math.max(0,E-(u-e.ry*r))+Math.max(0,u+e.ry*r-s)}},g=x(p,c),M=x(i,720);return M.hidden<g.hidden-8?{...M,high:!0}:{...g,high:!1}}function O(e){const t=w;if(w=e,e===t)return;const a=e.miss&&e.miss!==(t==null?void 0:t.miss);a&&(N.hidden=!1,N.style.left=e.miss.x/1280*100+"%",N.style.top=e.miss.y/720*100+"%",N.getAnimations().forEach(o=>o.cancel()),N.animate([{opacity:1,scale:1.4},{opacity:1,scale:1,offset:.2},{opacity:0,scale:1}],900).onfinish=()=>N.hidden=!0,C("door",.6));const n=!t||e.phase!==t.phase||e.target!==t.target;t&&n&&(e.phase==="answer"&&C("slam",.5),e.phase==="reveal"&&(fe=0,ue(),e.by>=0&&C("solved")),t.phase==="answer"&&e.phase==="watch"&&!a&&C("door",.6)),(!t||e.night!==t.night)&&Oe(He[e.night],te(e).length>1?"오늘 밤은 두 곳이 이상해요":""),(n||e.night!==t.night||e.lives!==t.lives)&&F()}function pe(){const e=Ke(v,q,crypto.getRandomValues(new Uint32Array(1))[0],$.get("recent-"+v.id,[]));w=null,y="play",ne(),O(e)}function bt(e){w=e,I=[640,360,1],$.set("recent-"+v.id,at(e)),e.solo&&$.set("best-"+v.id,Math.max($.get("best-"+v.id,0),e.scores[0]));const t=ae(v),a=ce(e);Ie=a.flatMap((n,o)=>n&&!t[o]?[o]:[]),$.set("pages-"+v.id,t.map((n,o)=>n||a[o])),ee("end")}async function De(e){v=X.find(a=>a.id===e),$.set("room",e),S.enter(v);const t=v;P.dataset.busy="true";try{await R.load(t)}catch(a){Ce(a)}v===t&&delete P.dataset.busy}const Me={sound(){H=!H,$.set("sound",H),S.toggle(H),F()},calm(){(R==null?void 0:R.room)===v&&(B=0,C("start",.5),ee("calm"),Oe(`평소의 ${v.name}`,"무엇이 어떻게 움직이는지 봐 두세요"))},begin:pe,quit(){w=null,I=[640,360,1],Q.hidden=!0,ue(),ee("title")},again:pe,next(){const e=tt(w);Q.hidden=!0,e.phase==="end"?bt(e):O(e)}};G.addEventListener("click",e=>{const t=e.target.closest("button");t&&(t.dataset.players?(q=+t.dataset.players,$.set("players",q),ne(),F()):t.dataset.room?(t.dataset.room!==v.id&&De(t.dataset.room),y==="end"?Me.quit():F()):t.dataset.do&&Me[t.dataset.do]())});G.addEventListener("pointerdown",e=>{const t=e.target.closest("[data-buzz]");t&&w&&O(_e(w,+t.dataset.buzz))});addEventListener("keydown",e=>{y==="play"&&!e.repeat&&/^[1-6]$/.test(e.key)&&O(_e(w,+e.key-1))});J.addEventListener("pointerdown",e=>{y==="play"&&O(et(w,e.offsetX/J.clientWidth*1280,e.offsetY/J.clientHeight*720))});let Ee=0,Te="";function Be(e){requestAnimationFrame(Be);const t=Math.min(.1,(e-Ee)/1e3);if(Ee=e,document.hidden||!R)return;const a=y==="play"?We[w.night]:y==="calm"?0:.45;if(Y+=(a-Y)*(1-Math.exp(-t*1.8)),y!=="play"){if(B+=t,y==="calm"){const f=_(".track i");if(f&&(f.style.transform=`scaleX(${Math.min(1,B/h)})`),B>=h)return pe()}const s=B%h;return S.follow(s,[],y==="calm"?1:.5),R.draw(s,[],Y)}O(Ze(w,t));const n=w,o=n.phase==="reveal",p=o?[Z(n,n.target)]:z(n).map(s=>Z(n,s));let c=Je(n),i=[640,360,1];if(o){const s=p[0];fe+=t;const[f,u]=s.at||[0,h],b=s.at?f-.8:0,k=s.at?u-f+1.6:h;c=(b+fe%k+h)%h,i=Ue(s).goal}const r=1-Math.exp(-t*6);if(I=o?I.map((s,f)=>s+(i[f]-s)*r):i,R.draw(c,p,Y,I),S.follow(c,p.map(s=>s.id),n.phase==="answer"?.12:1),Q.hidden=!o,o){const s=p[0],[f,u,b]=I;Object.assign(Q.style,{left:((s.x-f)*b/1280+.5)*100+"%",top:((s.y-u)*b/720+.5)*100+"%",width:s.rx*2*b/1280*100+"%",height:s.ry*2*b/720*100+"%"})}const x=_(".track i");x&&(x.style.transform=`scaleX(${(n.clock-n.since)%h/h})`);const g=_(".worth");g&&(g.textContent=o?"":`지금 찾으면 ${ve(n)}점`);const M=_(".ask .left");M&&(M.textContent=Math.ceil(n.left));const E=n.locked.map((s,f)=>+xe(n,f)).join("")+n.phase;E!==Te&&(Te=E,ze())}function Ce(e){y="title",L.innerHTML=`<div class="fit final"><h2>저택 문이 열리지 않아요</h2><p>${e.message}</p></div>`}ee("title");try{R=vt(J,Ne,{calm:matchMedia("(prefers-reduced-motion: reduce)").matches}),De(v.id).then(()=>requestAnimationFrame(Be))}catch(e){Ce(e)}
