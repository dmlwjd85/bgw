import{r as X,j as _}from"./index-nAIiqlDf.js";const rf=()=>{};var Cl={};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const hu=function(n){const e=[];let t=0;for(let r=0;r<n.length;r++){let s=n.charCodeAt(r);s<128?e[t++]=s:s<2048?(e[t++]=s>>6|192,e[t++]=s&63|128):(s&64512)===55296&&r+1<n.length&&(n.charCodeAt(r+1)&64512)===56320?(s=65536+((s&1023)<<10)+(n.charCodeAt(++r)&1023),e[t++]=s>>18|240,e[t++]=s>>12&63|128,e[t++]=s>>6&63|128,e[t++]=s&63|128):(e[t++]=s>>12|224,e[t++]=s>>6&63|128,e[t++]=s&63|128)}return e},sf=function(n){const e=[];let t=0,r=0;for(;t<n.length;){const s=n[t++];if(s<128)e[r++]=String.fromCharCode(s);else if(s>191&&s<224){const i=n[t++];e[r++]=String.fromCharCode((s&31)<<6|i&63)}else if(s>239&&s<365){const i=n[t++],a=n[t++],u=n[t++],l=((s&7)<<18|(i&63)<<12|(a&63)<<6|u&63)-65536;e[r++]=String.fromCharCode(55296+(l>>10)),e[r++]=String.fromCharCode(56320+(l&1023))}else{const i=n[t++],a=n[t++];e[r++]=String.fromCharCode((s&15)<<12|(i&63)<<6|a&63)}}return e.join("")},du={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(n,e){if(!Array.isArray(n))throw Error("encodeByteArray takes an array as a parameter");this.init_();const t=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,r=[];for(let s=0;s<n.length;s+=3){const i=n[s],a=s+1<n.length,u=a?n[s+1]:0,l=s+2<n.length,d=l?n[s+2]:0,m=i>>2,y=(i&3)<<4|u>>4;let T=(u&15)<<2|d>>6,S=d&63;l||(S=64,a||(T=64)),r.push(t[m],t[y],t[T],t[S])}return r.join("")},encodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(n):this.encodeByteArray(hu(n),e)},decodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(n):sf(this.decodeStringToByteArray(n,e))},decodeStringToByteArray(n,e){this.init_();const t=e?this.charToByteMapWebSafe_:this.charToByteMap_,r=[];for(let s=0;s<n.length;){const i=t[n.charAt(s++)],u=s<n.length?t[n.charAt(s)]:0;++s;const d=s<n.length?t[n.charAt(s)]:64;++s;const y=s<n.length?t[n.charAt(s)]:64;if(++s,i==null||u==null||d==null||y==null)throw new of;const T=i<<2|u>>4;if(r.push(T),d!==64){const S=u<<4&240|d>>2;if(r.push(S),y!==64){const M=d<<6&192|y;r.push(M)}}}return r},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let n=0;n<this.ENCODED_VALS.length;n++)this.byteToCharMap_[n]=this.ENCODED_VALS.charAt(n),this.charToByteMap_[this.byteToCharMap_[n]]=n,this.byteToCharMapWebSafe_[n]=this.ENCODED_VALS_WEBSAFE.charAt(n),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[n]]=n,n>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(n)]=n,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(n)]=n)}}};class of extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const af=function(n){const e=hu(n);return du.encodeByteArray(e,!0)},xi=function(n){return af(n).replace(/\./g,"")},fu=function(n){try{return du.decodeString(n,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function lf(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const cf=()=>lf().__FIREBASE_DEFAULTS__,uf=()=>{if(typeof process>"u"||typeof Cl>"u")return;const n=Cl.__FIREBASE_DEFAULTS__;if(n)return JSON.parse(n)},hf=()=>{if(typeof document>"u")return;let n;try{n=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=n&&fu(n[1]);return e&&JSON.parse(e)},Ki=()=>{try{return rf()||cf()||uf()||hf()}catch(n){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${n}`);return}},mu=n=>{var e,t;return(t=(e=Ki())===null||e===void 0?void 0:e.emulatorHosts)===null||t===void 0?void 0:t[n]},df=n=>{const e=mu(n);if(!e)return;const t=e.lastIndexOf(":");if(t<=0||t+1===e.length)throw new Error(`Invalid host ${e} with no separate hostname and port!`);const r=parseInt(e.substring(t+1),10);return e[0]==="["?[e.substring(1,t-1),r]:[e.substring(0,t),r]},pu=()=>{var n;return(n=Ki())===null||n===void 0?void 0:n.config},gu=n=>{var e;return(e=Ki())===null||e===void 0?void 0:e[`_${n}`]};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ff{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,t)=>{this.resolve=e,this.reject=t})}wrapCallback(e){return(t,r)=>{t?this.reject(t):this.resolve(r),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(t):e(t,r))}}}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Pr(n){try{return(n.startsWith("http://")||n.startsWith("https://")?new URL(n).hostname:n).endsWith(".cloudworkstations.dev")}catch{return!1}}async function _u(n){return(await fetch(n,{credentials:"include"})).ok}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function mf(n,e){if(n.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');const t={alg:"none",type:"JWT"},r=e||"demo-project",s=n.iat||0,i=n.sub||n.user_id;if(!i)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");const a=Object.assign({iss:`https://securetoken.google.com/${r}`,aud:r,iat:s,exp:s+3600,auth_time:s,sub:i,user_id:i,firebase:{sign_in_provider:"custom",identities:{}}},n);return[xi(JSON.stringify(t)),xi(JSON.stringify(a)),""].join(".")}const ls={};function pf(){const n={prod:[],emulator:[]};for(const e of Object.keys(ls))ls[e]?n.emulator.push(e):n.prod.push(e);return n}function gf(n){let e=document.getElementById(n),t=!1;return e||(e=document.createElement("div"),e.setAttribute("id",n),t=!0),{created:t,element:e}}let kl=!1;function yu(n,e){if(typeof window>"u"||typeof document>"u"||!Pr(window.location.host)||ls[n]===e||ls[n]||kl)return;ls[n]=e;function t(T){return`__firebase__banner__${T}`}const r="__firebase__banner",i=pf().prod.length>0;function a(){const T=document.getElementById(r);T&&T.remove()}function u(T){T.style.display="flex",T.style.background="#7faaf0",T.style.position="fixed",T.style.bottom="5px",T.style.left="5px",T.style.padding=".5em",T.style.borderRadius="5px",T.style.alignItems="center"}function l(T,S){T.setAttribute("width","24"),T.setAttribute("id",S),T.setAttribute("height","24"),T.setAttribute("viewBox","0 0 24 24"),T.setAttribute("fill","none"),T.style.marginLeft="-6px"}function d(){const T=document.createElement("span");return T.style.cursor="pointer",T.style.marginLeft="16px",T.style.fontSize="24px",T.innerHTML=" &times;",T.onclick=()=>{kl=!0,a()},T}function m(T,S){T.setAttribute("id",S),T.innerText="Learn more",T.href="https://firebase.google.com/docs/studio/preview-apps#preview-backend",T.setAttribute("target","__blank"),T.style.paddingLeft="5px",T.style.textDecoration="underline"}function y(){const T=gf(r),S=t("text"),M=document.getElementById(S)||document.createElement("span"),W=t("learnmore"),j=document.getElementById(W)||document.createElement("a"),ae=t("preprendIcon"),ee=document.getElementById(ae)||document.createElementNS("http://www.w3.org/2000/svg","svg");if(T.created){const le=T.element;u(le),m(j,W);const ve=d();l(ee,ae),le.append(ee,M,j,ve),document.body.appendChild(le)}i?(M.innerText="Preview backend disconnected.",ee.innerHTML=`<g clip-path="url(#clip0_6013_33858)">
<path d="M4.8 17.6L12 5.6L19.2 17.6H4.8ZM6.91667 16.4H17.0833L12 7.93333L6.91667 16.4ZM12 15.6C12.1667 15.6 12.3056 15.5444 12.4167 15.4333C12.5389 15.3111 12.6 15.1667 12.6 15C12.6 14.8333 12.5389 14.6944 12.4167 14.5833C12.3056 14.4611 12.1667 14.4 12 14.4C11.8333 14.4 11.6889 14.4611 11.5667 14.5833C11.4556 14.6944 11.4 14.8333 11.4 15C11.4 15.1667 11.4556 15.3111 11.5667 15.4333C11.6889 15.5444 11.8333 15.6 12 15.6ZM11.4 13.6H12.6V10.4H11.4V13.6Z" fill="#212121"/>
</g>
<defs>
<clipPath id="clip0_6013_33858">
<rect width="24" height="24" fill="white"/>
</clipPath>
</defs>`):(ee.innerHTML=`<g clip-path="url(#clip0_6083_34804)">
<path d="M11.4 15.2H12.6V11.2H11.4V15.2ZM12 10C12.1667 10 12.3056 9.94444 12.4167 9.83333C12.5389 9.71111 12.6 9.56667 12.6 9.4C12.6 9.23333 12.5389 9.09444 12.4167 8.98333C12.3056 8.86111 12.1667 8.8 12 8.8C11.8333 8.8 11.6889 8.86111 11.5667 8.98333C11.4556 9.09444 11.4 9.23333 11.4 9.4C11.4 9.56667 11.4556 9.71111 11.5667 9.83333C11.6889 9.94444 11.8333 10 12 10ZM12 18.4C11.1222 18.4 10.2944 18.2333 9.51667 17.9C8.73889 17.5667 8.05556 17.1111 7.46667 16.5333C6.88889 15.9444 6.43333 15.2611 6.1 14.4833C5.76667 13.7056 5.6 12.8778 5.6 12C5.6 11.1111 5.76667 10.2833 6.1 9.51667C6.43333 8.73889 6.88889 8.06111 7.46667 7.48333C8.05556 6.89444 8.73889 6.43333 9.51667 6.1C10.2944 5.76667 11.1222 5.6 12 5.6C12.8889 5.6 13.7167 5.76667 14.4833 6.1C15.2611 6.43333 15.9389 6.89444 16.5167 7.48333C17.1056 8.06111 17.5667 8.73889 17.9 9.51667C18.2333 10.2833 18.4 11.1111 18.4 12C18.4 12.8778 18.2333 13.7056 17.9 14.4833C17.5667 15.2611 17.1056 15.9444 16.5167 16.5333C15.9389 17.1111 15.2611 17.5667 14.4833 17.9C13.7167 18.2333 12.8889 18.4 12 18.4ZM12 17.2C13.4444 17.2 14.6722 16.6944 15.6833 15.6833C16.6944 14.6722 17.2 13.4444 17.2 12C17.2 10.5556 16.6944 9.32778 15.6833 8.31667C14.6722 7.30555 13.4444 6.8 12 6.8C10.5556 6.8 9.32778 7.30555 8.31667 8.31667C7.30556 9.32778 6.8 10.5556 6.8 12C6.8 13.4444 7.30556 14.6722 8.31667 15.6833C9.32778 16.6944 10.5556 17.2 12 17.2Z" fill="#212121"/>
</g>
<defs>
<clipPath id="clip0_6083_34804">
<rect width="24" height="24" fill="white"/>
</clipPath>
</defs>`,M.innerText="Preview backend running in this workspace."),M.setAttribute("id",S)}document.readyState==="loading"?window.addEventListener("DOMContentLoaded",y):y()}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function rt(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function _f(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(rt())}function yf(){var n;const e=(n=Ki())===null||n===void 0?void 0:n.forceEnvironment;if(e==="node")return!0;if(e==="browser")return!1;try{return Object.prototype.toString.call(global.process)==="[object process]"}catch{return!1}}function vf(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function wf(){const n=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof n=="object"&&n.id!==void 0}function Tf(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function Ef(){const n=rt();return n.indexOf("MSIE ")>=0||n.indexOf("Trident/")>=0}function If(){return!yf()&&!!navigator.userAgent&&navigator.userAgent.includes("Safari")&&!navigator.userAgent.includes("Chrome")}function bf(){try{return typeof indexedDB=="object"}catch{return!1}}function Af(){return new Promise((n,e)=>{try{let t=!0;const r="validate-browser-context-for-indexeddb-analytics-module",s=self.indexedDB.open(r);s.onsuccess=()=>{s.result.close(),t||self.indexedDB.deleteDatabase(r),n(!0)},s.onupgradeneeded=()=>{t=!1},s.onerror=()=>{var i;e(((i=s.error)===null||i===void 0?void 0:i.message)||"")}}catch(t){e(t)}})}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const xf="FirebaseError";class Jt extends Error{constructor(e,t,r){super(t),this.code=e,this.customData=r,this.name=xf,Object.setPrototypeOf(this,Jt.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,bs.prototype.create)}}class bs{constructor(e,t,r){this.service=e,this.serviceName=t,this.errors=r}create(e,...t){const r=t[0]||{},s=`${this.service}/${e}`,i=this.errors[e],a=i?Sf(i,r):"Error",u=`${this.serviceName}: ${a} (${s}).`;return new Jt(s,u,r)}}function Sf(n,e){return n.replace(Rf,(t,r)=>{const s=e[r];return s!=null?String(s):`<${r}?>`})}const Rf=/\{\$([^}]+)}/g;function Pf(n){for(const e in n)if(Object.prototype.hasOwnProperty.call(n,e))return!1;return!0}function Bn(n,e){if(n===e)return!0;const t=Object.keys(n),r=Object.keys(e);for(const s of t){if(!r.includes(s))return!1;const i=n[s],a=e[s];if(Nl(i)&&Nl(a)){if(!Bn(i,a))return!1}else if(i!==a)return!1}for(const s of r)if(!t.includes(s))return!1;return!0}function Nl(n){return n!==null&&typeof n=="object"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function As(n){const e=[];for(const[t,r]of Object.entries(n))Array.isArray(r)?r.forEach(s=>{e.push(encodeURIComponent(t)+"="+encodeURIComponent(s))}):e.push(encodeURIComponent(t)+"="+encodeURIComponent(r));return e.length?"&"+e.join("&"):""}function Cf(n,e){const t=new kf(n,e);return t.subscribe.bind(t)}class kf{constructor(e,t){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=t,this.task.then(()=>{e(this)}).catch(r=>{this.error(r)})}next(e){this.forEachObserver(t=>{t.next(e)})}error(e){this.forEachObserver(t=>{t.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,t,r){let s;if(e===void 0&&t===void 0&&r===void 0)throw new Error("Missing Observer.");Nf(e,["next","error","complete"])?s=e:s={next:e,error:t,complete:r},s.next===void 0&&(s.next=Eo),s.error===void 0&&(s.error=Eo),s.complete===void 0&&(s.complete=Eo);const i=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?s.error(this.finalError):s.complete()}catch{}}),this.observers.push(s),i}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let t=0;t<this.observers.length;t++)this.sendOne(t,e)}sendOne(e,t){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{t(this.observers[e])}catch(r){typeof console<"u"&&console.error&&console.error(r)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function Nf(n,e){if(typeof n!="object"||n===null)return!1;for(const t of e)if(t in n&&typeof n[t]=="function")return!0;return!1}function Eo(){}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ge(n){return n&&n._delegate?n._delegate:n}class $n{constructor(e,t,r){this.name=e,this.instanceFactory=t,this.type=r,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const jn="[DEFAULT]";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Vf{constructor(e,t){this.name=e,this.container=t,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const t=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(t)){const r=new ff;if(this.instancesDeferred.set(t,r),this.isInitialized(t)||this.shouldAutoInitialize())try{const s=this.getOrInitializeService({instanceIdentifier:t});s&&r.resolve(s)}catch{}}return this.instancesDeferred.get(t).promise}getImmediate(e){var t;const r=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),s=(t=e==null?void 0:e.optional)!==null&&t!==void 0?t:!1;if(this.isInitialized(r)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:r})}catch(i){if(s)return null;throw i}else{if(s)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(Of(e))try{this.getOrInitializeService({instanceIdentifier:jn})}catch{}for(const[t,r]of this.instancesDeferred.entries()){const s=this.normalizeInstanceIdentifier(t);try{const i=this.getOrInitializeService({instanceIdentifier:s});r.resolve(i)}catch{}}}}clearInstance(e=jn){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(t=>"INTERNAL"in t).map(t=>t.INTERNAL.delete()),...e.filter(t=>"_delete"in t).map(t=>t._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=jn){return this.instances.has(e)}getOptions(e=jn){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:t={}}=e,r=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(r))throw Error(`${this.name}(${r}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const s=this.getOrInitializeService({instanceIdentifier:r,options:t});for(const[i,a]of this.instancesDeferred.entries()){const u=this.normalizeInstanceIdentifier(i);r===u&&a.resolve(s)}return s}onInit(e,t){var r;const s=this.normalizeInstanceIdentifier(t),i=(r=this.onInitCallbacks.get(s))!==null&&r!==void 0?r:new Set;i.add(e),this.onInitCallbacks.set(s,i);const a=this.instances.get(s);return a&&e(a,s),()=>{i.delete(e)}}invokeOnInitCallbacks(e,t){const r=this.onInitCallbacks.get(t);if(r)for(const s of r)try{s(e,t)}catch{}}getOrInitializeService({instanceIdentifier:e,options:t={}}){let r=this.instances.get(e);if(!r&&this.component&&(r=this.component.instanceFactory(this.container,{instanceIdentifier:Df(e),options:t}),this.instances.set(e,r),this.instancesOptions.set(e,t),this.invokeOnInitCallbacks(r,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,r)}catch{}return r||null}normalizeInstanceIdentifier(e=jn){return this.component?this.component.multipleInstances?e:jn:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function Df(n){return n===jn?void 0:n}function Of(n){return n.instantiationMode==="EAGER"}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Mf{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const t=this.getProvider(e.name);if(t.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);t.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const t=new Vf(e,this);return this.providers.set(e,t),t}getProviders(){return Array.from(this.providers.values())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var fe;(function(n){n[n.DEBUG=0]="DEBUG",n[n.VERBOSE=1]="VERBOSE",n[n.INFO=2]="INFO",n[n.WARN=3]="WARN",n[n.ERROR=4]="ERROR",n[n.SILENT=5]="SILENT"})(fe||(fe={}));const Lf={debug:fe.DEBUG,verbose:fe.VERBOSE,info:fe.INFO,warn:fe.WARN,error:fe.ERROR,silent:fe.SILENT},jf=fe.INFO,Ff={[fe.DEBUG]:"log",[fe.VERBOSE]:"log",[fe.INFO]:"info",[fe.WARN]:"warn",[fe.ERROR]:"error"},Uf=(n,e,...t)=>{if(e<n.logLevel)return;const r=new Date().toISOString(),s=Ff[e];if(s)console[s](`[${r}]  ${n.name}:`,...t);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class ca{constructor(e){this.name=e,this._logLevel=jf,this._logHandler=Uf,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in fe))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?Lf[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,fe.DEBUG,...e),this._logHandler(this,fe.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,fe.VERBOSE,...e),this._logHandler(this,fe.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,fe.INFO,...e),this._logHandler(this,fe.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,fe.WARN,...e),this._logHandler(this,fe.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,fe.ERROR,...e),this._logHandler(this,fe.ERROR,...e)}}const Bf=(n,e)=>e.some(t=>n instanceof t);let Vl,Dl;function $f(){return Vl||(Vl=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function qf(){return Dl||(Dl=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const vu=new WeakMap,jo=new WeakMap,wu=new WeakMap,Io=new WeakMap,ua=new WeakMap;function zf(n){const e=new Promise((t,r)=>{const s=()=>{n.removeEventListener("success",i),n.removeEventListener("error",a)},i=()=>{t(fn(n.result)),s()},a=()=>{r(n.error),s()};n.addEventListener("success",i),n.addEventListener("error",a)});return e.then(t=>{t instanceof IDBCursor&&vu.set(t,n)}).catch(()=>{}),ua.set(e,n),e}function Wf(n){if(jo.has(n))return;const e=new Promise((t,r)=>{const s=()=>{n.removeEventListener("complete",i),n.removeEventListener("error",a),n.removeEventListener("abort",a)},i=()=>{t(),s()},a=()=>{r(n.error||new DOMException("AbortError","AbortError")),s()};n.addEventListener("complete",i),n.addEventListener("error",a),n.addEventListener("abort",a)});jo.set(n,e)}let Fo={get(n,e,t){if(n instanceof IDBTransaction){if(e==="done")return jo.get(n);if(e==="objectStoreNames")return n.objectStoreNames||wu.get(n);if(e==="store")return t.objectStoreNames[1]?void 0:t.objectStore(t.objectStoreNames[0])}return fn(n[e])},set(n,e,t){return n[e]=t,!0},has(n,e){return n instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in n}};function Hf(n){Fo=n(Fo)}function Gf(n){return n===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...t){const r=n.call(bo(this),e,...t);return wu.set(r,e.sort?e.sort():[e]),fn(r)}:qf().includes(n)?function(...e){return n.apply(bo(this),e),fn(vu.get(this))}:function(...e){return fn(n.apply(bo(this),e))}}function Kf(n){return typeof n=="function"?Gf(n):(n instanceof IDBTransaction&&Wf(n),Bf(n,$f())?new Proxy(n,Fo):n)}function fn(n){if(n instanceof IDBRequest)return zf(n);if(Io.has(n))return Io.get(n);const e=Kf(n);return e!==n&&(Io.set(n,e),ua.set(e,n)),e}const bo=n=>ua.get(n);function Qf(n,e,{blocked:t,upgrade:r,blocking:s,terminated:i}={}){const a=indexedDB.open(n,e),u=fn(a);return r&&a.addEventListener("upgradeneeded",l=>{r(fn(a.result),l.oldVersion,l.newVersion,fn(a.transaction),l)}),t&&a.addEventListener("blocked",l=>t(l.oldVersion,l.newVersion,l)),u.then(l=>{i&&l.addEventListener("close",()=>i()),s&&l.addEventListener("versionchange",d=>s(d.oldVersion,d.newVersion,d))}).catch(()=>{}),u}const Jf=["get","getKey","getAll","getAllKeys","count"],Xf=["put","add","delete","clear"],Ao=new Map;function Ol(n,e){if(!(n instanceof IDBDatabase&&!(e in n)&&typeof e=="string"))return;if(Ao.get(e))return Ao.get(e);const t=e.replace(/FromIndex$/,""),r=e!==t,s=Xf.includes(t);if(!(t in(r?IDBIndex:IDBObjectStore).prototype)||!(s||Jf.includes(t)))return;const i=async function(a,...u){const l=this.transaction(a,s?"readwrite":"readonly");let d=l.store;return r&&(d=d.index(u.shift())),(await Promise.all([d[t](...u),s&&l.done]))[0]};return Ao.set(e,i),i}Hf(n=>({...n,get:(e,t,r)=>Ol(e,t)||n.get(e,t,r),has:(e,t)=>!!Ol(e,t)||n.has(e,t)}));/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Yf{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(t=>{if(Zf(t)){const r=t.getImmediate();return`${r.library}/${r.version}`}else return null}).filter(t=>t).join(" ")}}function Zf(n){const e=n.getComponent();return(e==null?void 0:e.type)==="VERSION"}const Uo="@firebase/app",Ml="0.13.2";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const zt=new ca("@firebase/app"),em="@firebase/app-compat",tm="@firebase/analytics-compat",nm="@firebase/analytics",rm="@firebase/app-check-compat",sm="@firebase/app-check",im="@firebase/auth",om="@firebase/auth-compat",am="@firebase/database",lm="@firebase/data-connect",cm="@firebase/database-compat",um="@firebase/functions",hm="@firebase/functions-compat",dm="@firebase/installations",fm="@firebase/installations-compat",mm="@firebase/messaging",pm="@firebase/messaging-compat",gm="@firebase/performance",_m="@firebase/performance-compat",ym="@firebase/remote-config",vm="@firebase/remote-config-compat",wm="@firebase/storage",Tm="@firebase/storage-compat",Em="@firebase/firestore",Im="@firebase/ai",bm="@firebase/firestore-compat",Am="firebase",xm="11.10.0";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Bo="[DEFAULT]",Sm={[Uo]:"fire-core",[em]:"fire-core-compat",[nm]:"fire-analytics",[tm]:"fire-analytics-compat",[sm]:"fire-app-check",[rm]:"fire-app-check-compat",[im]:"fire-auth",[om]:"fire-auth-compat",[am]:"fire-rtdb",[lm]:"fire-data-connect",[cm]:"fire-rtdb-compat",[um]:"fire-fn",[hm]:"fire-fn-compat",[dm]:"fire-iid",[fm]:"fire-iid-compat",[mm]:"fire-fcm",[pm]:"fire-fcm-compat",[gm]:"fire-perf",[_m]:"fire-perf-compat",[ym]:"fire-rc",[vm]:"fire-rc-compat",[wm]:"fire-gcs",[Tm]:"fire-gcs-compat",[Em]:"fire-fst",[bm]:"fire-fst-compat",[Im]:"fire-vertex","fire-js":"fire-js",[Am]:"fire-js-all"};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Si=new Map,Rm=new Map,$o=new Map;function Ll(n,e){try{n.container.addComponent(e)}catch(t){zt.debug(`Component ${e.name} failed to register with FirebaseApp ${n.name}`,t)}}function Ir(n){const e=n.name;if($o.has(e))return zt.debug(`There were multiple attempts to register component ${e}.`),!1;$o.set(e,n);for(const t of Si.values())Ll(t,n);for(const t of Rm.values())Ll(t,n);return!0}function ha(n,e){const t=n.container.getProvider("heartbeat").getImmediate({optional:!0});return t&&t.triggerHeartbeat(),n.container.getProvider(e)}function gt(n){return n==null?!1:n.settings!==void 0}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Pm={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different options or config","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},mn=new bs("app","Firebase",Pm);/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Cm{constructor(e,t,r){this._isDeleted=!1,this._options=Object.assign({},e),this._config=Object.assign({},t),this._name=t.name,this._automaticDataCollectionEnabled=t.automaticDataCollectionEnabled,this._container=r,this.container.addComponent(new $n("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw mn.create("app-deleted",{appName:this._name})}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Cr=xm;function Tu(n,e={}){let t=n;typeof e!="object"&&(e={name:e});const r=Object.assign({name:Bo,automaticDataCollectionEnabled:!0},e),s=r.name;if(typeof s!="string"||!s)throw mn.create("bad-app-name",{appName:String(s)});if(t||(t=pu()),!t)throw mn.create("no-options");const i=Si.get(s);if(i){if(Bn(t,i.options)&&Bn(r,i.config))return i;throw mn.create("duplicate-app",{appName:s})}const a=new Mf(s);for(const l of $o.values())a.addComponent(l);const u=new Cm(t,r,a);return Si.set(s,u),u}function Eu(n=Bo){const e=Si.get(n);if(!e&&n===Bo&&pu())return Tu();if(!e)throw mn.create("no-app",{appName:n});return e}function pn(n,e,t){var r;let s=(r=Sm[n])!==null&&r!==void 0?r:n;t&&(s+=`-${t}`);const i=s.match(/\s|\//),a=e.match(/\s|\//);if(i||a){const u=[`Unable to register library "${s}" with version "${e}":`];i&&u.push(`library name "${s}" contains illegal characters (whitespace or "/")`),i&&a&&u.push("and"),a&&u.push(`version name "${e}" contains illegal characters (whitespace or "/")`),zt.warn(u.join(" "));return}Ir(new $n(`${s}-version`,()=>({library:s,version:e}),"VERSION"))}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const km="firebase-heartbeat-database",Nm=1,ps="firebase-heartbeat-store";let xo=null;function Iu(){return xo||(xo=Qf(km,Nm,{upgrade:(n,e)=>{switch(e){case 0:try{n.createObjectStore(ps)}catch(t){console.warn(t)}}}}).catch(n=>{throw mn.create("idb-open",{originalErrorMessage:n.message})})),xo}async function Vm(n){try{const t=(await Iu()).transaction(ps),r=await t.objectStore(ps).get(bu(n));return await t.done,r}catch(e){if(e instanceof Jt)zt.warn(e.message);else{const t=mn.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});zt.warn(t.message)}}}async function jl(n,e){try{const r=(await Iu()).transaction(ps,"readwrite");await r.objectStore(ps).put(e,bu(n)),await r.done}catch(t){if(t instanceof Jt)zt.warn(t.message);else{const r=mn.create("idb-set",{originalErrorMessage:t==null?void 0:t.message});zt.warn(r.message)}}}function bu(n){return`${n.name}!${n.options.appId}`}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Dm=1024,Om=30;class Mm{constructor(e){this.container=e,this._heartbeatsCache=null;const t=this.container.getProvider("app").getImmediate();this._storage=new jm(t),this._heartbeatsCachePromise=this._storage.read().then(r=>(this._heartbeatsCache=r,r))}async triggerHeartbeat(){var e,t;try{const s=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),i=Fl();if(((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((t=this._heartbeatsCache)===null||t===void 0?void 0:t.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===i||this._heartbeatsCache.heartbeats.some(a=>a.date===i))return;if(this._heartbeatsCache.heartbeats.push({date:i,agent:s}),this._heartbeatsCache.heartbeats.length>Om){const a=Fm(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(a,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(r){zt.warn(r)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const t=Fl(),{heartbeatsToSend:r,unsentEntries:s}=Lm(this._heartbeatsCache.heartbeats),i=xi(JSON.stringify({version:2,heartbeats:r}));return this._heartbeatsCache.lastSentHeartbeatDate=t,s.length>0?(this._heartbeatsCache.heartbeats=s,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),i}catch(t){return zt.warn(t),""}}}function Fl(){return new Date().toISOString().substring(0,10)}function Lm(n,e=Dm){const t=[];let r=n.slice();for(const s of n){const i=t.find(a=>a.agent===s.agent);if(i){if(i.dates.push(s.date),Ul(t)>e){i.dates.pop();break}}else if(t.push({agent:s.agent,dates:[s.date]}),Ul(t)>e){t.pop();break}r=r.slice(1)}return{heartbeatsToSend:t,unsentEntries:r}}class jm{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return bf()?Af().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const t=await Vm(this.app);return t!=null&&t.heartbeats?t:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){var t;if(await this._canUseIndexedDBPromise){const s=await this.read();return jl(this.app,{lastSentHeartbeatDate:(t=e.lastSentHeartbeatDate)!==null&&t!==void 0?t:s.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){var t;if(await this._canUseIndexedDBPromise){const s=await this.read();return jl(this.app,{lastSentHeartbeatDate:(t=e.lastSentHeartbeatDate)!==null&&t!==void 0?t:s.lastSentHeartbeatDate,heartbeats:[...s.heartbeats,...e.heartbeats]})}else return}}function Ul(n){return xi(JSON.stringify({version:2,heartbeats:n})).length}function Fm(n){if(n.length===0)return-1;let e=0,t=n[0].date;for(let r=1;r<n.length;r++)n[r].date<t&&(t=n[r].date,e=r);return e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Um(n){Ir(new $n("platform-logger",e=>new Yf(e),"PRIVATE")),Ir(new $n("heartbeat",e=>new Mm(e),"PRIVATE")),pn(Uo,Ml,n),pn(Uo,Ml,"esm2017"),pn("fire-js","")}Um("");var Bm="firebase",$m="11.10.0";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */pn(Bm,$m,"app");function da(n,e){var t={};for(var r in n)Object.prototype.hasOwnProperty.call(n,r)&&e.indexOf(r)<0&&(t[r]=n[r]);if(n!=null&&typeof Object.getOwnPropertySymbols=="function")for(var s=0,r=Object.getOwnPropertySymbols(n);s<r.length;s++)e.indexOf(r[s])<0&&Object.prototype.propertyIsEnumerable.call(n,r[s])&&(t[r[s]]=n[r[s]]);return t}function Au(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const qm=Au,xu=new bs("auth","Firebase",Au());/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ri=new ca("@firebase/auth");function zm(n,...e){Ri.logLevel<=fe.WARN&&Ri.warn(`Auth (${Cr}): ${n}`,...e)}function pi(n,...e){Ri.logLevel<=fe.ERROR&&Ri.error(`Auth (${Cr}): ${n}`,...e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Wt(n,...e){throw fa(n,...e)}function Pt(n,...e){return fa(n,...e)}function Su(n,e,t){const r=Object.assign(Object.assign({},qm()),{[e]:t});return new bs("auth","Firebase",r).create(e,{appName:n.name})}function $t(n){return Su(n,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function fa(n,...e){if(typeof n!="string"){const t=e[0],r=[...e.slice(1)];return r[0]&&(r[0].appName=n.name),n._errorFactory.create(t,...r)}return xu.create(n,...e)}function re(n,e,...t){if(!n)throw fa(e,...t)}function Ut(n){const e="INTERNAL ASSERTION FAILED: "+n;throw pi(e),new Error(e)}function Ht(n,e){n||Ut(e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function qo(){var n;return typeof self<"u"&&((n=self.location)===null||n===void 0?void 0:n.href)||""}function Wm(){return Bl()==="http:"||Bl()==="https:"}function Bl(){var n;return typeof self<"u"&&((n=self.location)===null||n===void 0?void 0:n.protocol)||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Hm(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(Wm()||wf()||"connection"in navigator)?navigator.onLine:!0}function Gm(){if(typeof navigator>"u")return null;const n=navigator;return n.languages&&n.languages[0]||n.language||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class xs{constructor(e,t){this.shortDelay=e,this.longDelay=t,Ht(t>e,"Short delay should be less than long delay!"),this.isMobile=_f()||Tf()}get(){return Hm()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ma(n,e){Ht(n.emulator,"Emulator should always be set here");const{url:t}=n.emulator;return e?`${t}${e.startsWith("/")?e.slice(1):e}`:t}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ru{static initialize(e,t,r){this.fetchImpl=e,t&&(this.headersImpl=t),r&&(this.responseImpl=r)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;Ut("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;Ut("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;Ut("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Km={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Qm=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],Jm=new xs(3e4,6e4);function Ss(n,e){return n.tenantId&&!e.tenantId?Object.assign(Object.assign({},e),{tenantId:n.tenantId}):e}async function kr(n,e,t,r,s={}){return Pu(n,s,async()=>{let i={},a={};r&&(e==="GET"?a=r:i={body:JSON.stringify(r)});const u=As(Object.assign({key:n.config.apiKey},a)).slice(1),l=await n._getAdditionalHeaders();l["Content-Type"]="application/json",n.languageCode&&(l["X-Firebase-Locale"]=n.languageCode);const d=Object.assign({method:e,headers:l},i);return vf()||(d.referrerPolicy="no-referrer"),n.emulatorConfig&&Pr(n.emulatorConfig.host)&&(d.credentials="include"),Ru.fetch()(await Cu(n,n.config.apiHost,t,u),d)})}async function Pu(n,e,t){n._canInitEmulator=!1;const r=Object.assign(Object.assign({},Km),e);try{const s=new Xm(n),i=await Promise.race([t(),s.promise]);s.clearNetworkTimeout();const a=await i.json();if("needConfirmation"in a)throw ai(n,"account-exists-with-different-credential",a);if(i.ok&&!("errorMessage"in a))return a;{const u=i.ok?a.errorMessage:a.error.message,[l,d]=u.split(" : ");if(l==="FEDERATED_USER_ID_ALREADY_LINKED")throw ai(n,"credential-already-in-use",a);if(l==="EMAIL_EXISTS")throw ai(n,"email-already-in-use",a);if(l==="USER_DISABLED")throw ai(n,"user-disabled",a);const m=r[l]||l.toLowerCase().replace(/[_\s]+/g,"-");if(d)throw Su(n,m,d);Wt(n,m)}}catch(s){if(s instanceof Jt)throw s;Wt(n,"network-request-failed",{message:String(s)})}}async function pa(n,e,t,r,s={}){const i=await kr(n,e,t,r,s);return"mfaPendingCredential"in i&&Wt(n,"multi-factor-auth-required",{_serverResponse:i}),i}async function Cu(n,e,t,r){const s=`${e}${t}?${r}`,i=n,a=i.config.emulator?ma(n.config,s):`${n.config.apiScheme}://${s}`;return Qm.includes(t)&&(await i._persistenceManagerAvailable,i._getPersistenceType()==="COOKIE")?i._getPersistence()._getFinalTarget(a).toString():a}class Xm{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((t,r)=>{this.timer=setTimeout(()=>r(Pt(this.auth,"network-request-failed")),Jm.get())})}}function ai(n,e,t){const r={appName:n.name};t.email&&(r.email=t.email),t.phoneNumber&&(r.phoneNumber=t.phoneNumber);const s=Pt(n,e,r);return s.customData._tokenResponse=t,s}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ym(n,e){return kr(n,"POST","/v1/accounts:delete",e)}async function Pi(n,e){return kr(n,"POST","/v1/accounts:lookup",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function cs(n){if(n)try{const e=new Date(Number(n));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function Zm(n,e=!1){const t=Ge(n),r=await t.getIdToken(e),s=ga(r);re(s&&s.exp&&s.auth_time&&s.iat,t.auth,"internal-error");const i=typeof s.firebase=="object"?s.firebase:void 0,a=i==null?void 0:i.sign_in_provider;return{claims:s,token:r,authTime:cs(So(s.auth_time)),issuedAtTime:cs(So(s.iat)),expirationTime:cs(So(s.exp)),signInProvider:a||null,signInSecondFactor:(i==null?void 0:i.sign_in_second_factor)||null}}function So(n){return Number(n)*1e3}function ga(n){const[e,t,r]=n.split(".");if(e===void 0||t===void 0||r===void 0)return pi("JWT malformed, contained fewer than 3 sections"),null;try{const s=fu(t);return s?JSON.parse(s):(pi("Failed to decode base64 JWT payload"),null)}catch(s){return pi("Caught error parsing JWT payload as JSON",s==null?void 0:s.toString()),null}}function $l(n){const e=ga(n);return re(e,"internal-error"),re(typeof e.exp<"u","internal-error"),re(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function gs(n,e,t=!1){if(t)return e;try{return await e}catch(r){throw r instanceof Jt&&ep(r)&&n.auth.currentUser===n&&await n.auth.signOut(),r}}function ep({code:n}){return n==="auth/user-disabled"||n==="auth/user-token-expired"}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class tp{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){var t;if(e){const r=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),r}else{this.errorBackoff=3e4;const s=((t=this.user.stsTokenManager.expirationTime)!==null&&t!==void 0?t:0)-Date.now()-3e5;return Math.max(0,s)}}schedule(e=!1){if(!this.isRunning)return;const t=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},t)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){(e==null?void 0:e.code)==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class zo{constructor(e,t){this.createdAt=e,this.lastLoginAt=t,this._initializeTime()}_initializeTime(){this.lastSignInTime=cs(this.lastLoginAt),this.creationTime=cs(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ci(n){var e;const t=n.auth,r=await n.getIdToken(),s=await gs(n,Pi(t,{idToken:r}));re(s==null?void 0:s.users.length,t,"internal-error");const i=s.users[0];n._notifyReloadListener(i);const a=!((e=i.providerUserInfo)===null||e===void 0)&&e.length?ku(i.providerUserInfo):[],u=rp(n.providerData,a),l=n.isAnonymous,d=!(n.email&&i.passwordHash)&&!(u!=null&&u.length),m=l?d:!1,y={uid:i.localId,displayName:i.displayName||null,photoURL:i.photoUrl||null,email:i.email||null,emailVerified:i.emailVerified||!1,phoneNumber:i.phoneNumber||null,tenantId:i.tenantId||null,providerData:u,metadata:new zo(i.createdAt,i.lastLoginAt),isAnonymous:m};Object.assign(n,y)}async function np(n){const e=Ge(n);await Ci(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function rp(n,e){return[...n.filter(r=>!e.some(s=>s.providerId===r.providerId)),...e]}function ku(n){return n.map(e=>{var{providerId:t}=e,r=da(e,["providerId"]);return{providerId:t,uid:r.rawId||"",displayName:r.displayName||null,email:r.email||null,phoneNumber:r.phoneNumber||null,photoURL:r.photoUrl||null}})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function sp(n,e){const t=await Pu(n,{},async()=>{const r=As({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:s,apiKey:i}=n.config,a=await Cu(n,s,"/v1/token",`key=${i}`),u=await n._getAdditionalHeaders();u["Content-Type"]="application/x-www-form-urlencoded";const l={method:"POST",headers:u,body:r};return n.emulatorConfig&&Pr(n.emulatorConfig.host)&&(l.credentials="include"),Ru.fetch()(a,l)});return{accessToken:t.access_token,expiresIn:t.expires_in,refreshToken:t.refresh_token}}async function ip(n,e){return kr(n,"POST","/v2/accounts:revokeToken",Ss(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class _r{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e4}updateFromServerResponse(e){re(e.idToken,"internal-error"),re(typeof e.idToken<"u","internal-error"),re(typeof e.refreshToken<"u","internal-error");const t="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):$l(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,t)}updateFromIdToken(e){re(e.length!==0,"internal-error");const t=$l(e);this.updateTokensAndExpiration(e,null,t)}async getToken(e,t=!1){return!t&&this.accessToken&&!this.isExpired?this.accessToken:(re(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,t){const{accessToken:r,refreshToken:s,expiresIn:i}=await sp(e,t);this.updateTokensAndExpiration(r,s,Number(i))}updateTokensAndExpiration(e,t,r){this.refreshToken=t||null,this.accessToken=e||null,this.expirationTime=Date.now()+r*1e3}static fromJSON(e,t){const{refreshToken:r,accessToken:s,expirationTime:i}=t,a=new _r;return r&&(re(typeof r=="string","internal-error",{appName:e}),a.refreshToken=r),s&&(re(typeof s=="string","internal-error",{appName:e}),a.accessToken=s),i&&(re(typeof i=="number","internal-error",{appName:e}),a.expirationTime=i),a}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new _r,this.toJSON())}_performRefresh(){return Ut("not implemented")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function an(n,e){re(typeof n=="string"||typeof n>"u","internal-error",{appName:e})}class Tt{constructor(e){var{uid:t,auth:r,stsTokenManager:s}=e,i=da(e,["uid","auth","stsTokenManager"]);this.providerId="firebase",this.proactiveRefresh=new tp(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=t,this.auth=r,this.stsTokenManager=s,this.accessToken=s.accessToken,this.displayName=i.displayName||null,this.email=i.email||null,this.emailVerified=i.emailVerified||!1,this.phoneNumber=i.phoneNumber||null,this.photoURL=i.photoURL||null,this.isAnonymous=i.isAnonymous||!1,this.tenantId=i.tenantId||null,this.providerData=i.providerData?[...i.providerData]:[],this.metadata=new zo(i.createdAt||void 0,i.lastLoginAt||void 0)}async getIdToken(e){const t=await gs(this,this.stsTokenManager.getToken(this.auth,e));return re(t,this.auth,"internal-error"),this.accessToken!==t&&(this.accessToken=t,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),t}getIdTokenResult(e){return Zm(this,e)}reload(){return np(this)}_assign(e){this!==e&&(re(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(t=>Object.assign({},t)),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const t=new Tt(Object.assign(Object.assign({},this),{auth:e,stsTokenManager:this.stsTokenManager._clone()}));return t.metadata._copy(this.metadata),t}_onReload(e){re(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,t=!1){let r=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),r=!0),t&&await Ci(this),await this.auth._persistUserIfCurrent(this),r&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(gt(this.auth.app))return Promise.reject($t(this.auth));const e=await this.getIdToken();return await gs(this,Ym(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return Object.assign(Object.assign({uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>Object.assign({},e)),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId},this.metadata.toJSON()),{apiKey:this.auth.config.apiKey,appName:this.auth.name})}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,t){var r,s,i,a,u,l,d,m;const y=(r=t.displayName)!==null&&r!==void 0?r:void 0,T=(s=t.email)!==null&&s!==void 0?s:void 0,S=(i=t.phoneNumber)!==null&&i!==void 0?i:void 0,M=(a=t.photoURL)!==null&&a!==void 0?a:void 0,W=(u=t.tenantId)!==null&&u!==void 0?u:void 0,j=(l=t._redirectEventId)!==null&&l!==void 0?l:void 0,ae=(d=t.createdAt)!==null&&d!==void 0?d:void 0,ee=(m=t.lastLoginAt)!==null&&m!==void 0?m:void 0,{uid:le,emailVerified:ve,isAnonymous:Ue,providerData:Ee,stsTokenManager:I}=t;re(le&&I,e,"internal-error");const p=_r.fromJSON(this.name,I);re(typeof le=="string",e,"internal-error"),an(y,e.name),an(T,e.name),re(typeof ve=="boolean",e,"internal-error"),re(typeof Ue=="boolean",e,"internal-error"),an(S,e.name),an(M,e.name),an(W,e.name),an(j,e.name),an(ae,e.name),an(ee,e.name);const w=new Tt({uid:le,auth:e,email:T,emailVerified:ve,displayName:y,isAnonymous:Ue,photoURL:M,phoneNumber:S,tenantId:W,stsTokenManager:p,createdAt:ae,lastLoginAt:ee});return Ee&&Array.isArray(Ee)&&(w.providerData=Ee.map(E=>Object.assign({},E))),j&&(w._redirectEventId=j),w}static async _fromIdTokenResponse(e,t,r=!1){const s=new _r;s.updateFromServerResponse(t);const i=new Tt({uid:t.localId,auth:e,stsTokenManager:s,isAnonymous:r});return await Ci(i),i}static async _fromGetAccountInfoResponse(e,t,r){const s=t.users[0];re(s.localId!==void 0,"internal-error");const i=s.providerUserInfo!==void 0?ku(s.providerUserInfo):[],a=!(s.email&&s.passwordHash)&&!(i!=null&&i.length),u=new _r;u.updateFromIdToken(r);const l=new Tt({uid:s.localId,auth:e,stsTokenManager:u,isAnonymous:a}),d={uid:s.localId,displayName:s.displayName||null,photoURL:s.photoUrl||null,email:s.email||null,emailVerified:s.emailVerified||!1,phoneNumber:s.phoneNumber||null,tenantId:s.tenantId||null,providerData:i,metadata:new zo(s.createdAt,s.lastLoginAt),isAnonymous:!(s.email&&s.passwordHash)&&!(i!=null&&i.length)};return Object.assign(l,d),l}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ql=new Map;function Bt(n){Ht(n instanceof Function,"Expected a class definition");let e=ql.get(n);return e?(Ht(e instanceof n,"Instance stored in cache mismatched with class"),e):(e=new n,ql.set(n,e),e)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Nu{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,t){this.storage[e]=t}async _get(e){const t=this.storage[e];return t===void 0?null:t}async _remove(e){delete this.storage[e]}_addListener(e,t){}_removeListener(e,t){}}Nu.type="NONE";const zl=Nu;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function gi(n,e,t){return`firebase:${n}:${e}:${t}`}class yr{constructor(e,t,r){this.persistence=e,this.auth=t,this.userKey=r;const{config:s,name:i}=this.auth;this.fullUserKey=gi(this.userKey,s.apiKey,i),this.fullPersistenceKey=gi("persistence",s.apiKey,i),this.boundEventHandler=t._onStorageEvent.bind(t),this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const t=await Pi(this.auth,{idToken:e}).catch(()=>{});return t?Tt._fromGetAccountInfoResponse(this.auth,t,e):null}return Tt._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const t=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,t)return this.setCurrentUser(t)}delete(){this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}static async create(e,t,r="authUser"){if(!t.length)return new yr(Bt(zl),e,r);const s=(await Promise.all(t.map(async d=>{if(await d._isAvailable())return d}))).filter(d=>d);let i=s[0]||Bt(zl);const a=gi(r,e.config.apiKey,e.name);let u=null;for(const d of t)try{const m=await d._get(a);if(m){let y;if(typeof m=="string"){const T=await Pi(e,{idToken:m}).catch(()=>{});if(!T)break;y=await Tt._fromGetAccountInfoResponse(e,T,m)}else y=Tt._fromJSON(e,m);d!==i&&(u=y),i=d;break}}catch{}const l=s.filter(d=>d._shouldAllowMigration);return!i._shouldAllowMigration||!l.length?new yr(i,e,r):(i=l[0],u&&await i._set(a,u.toJSON()),await Promise.all(t.map(async d=>{if(d!==i)try{await d._remove(a)}catch{}})),new yr(i,e,r))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Wl(n){const e=n.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(Mu(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(Vu(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(ju(e))return"Blackberry";if(Fu(e))return"Webos";if(Du(e))return"Safari";if((e.includes("chrome/")||Ou(e))&&!e.includes("edge/"))return"Chrome";if(Lu(e))return"Android";{const t=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,r=n.match(t);if((r==null?void 0:r.length)===2)return r[1]}return"Other"}function Vu(n=rt()){return/firefox\//i.test(n)}function Du(n=rt()){const e=n.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function Ou(n=rt()){return/crios\//i.test(n)}function Mu(n=rt()){return/iemobile/i.test(n)}function Lu(n=rt()){return/android/i.test(n)}function ju(n=rt()){return/blackberry/i.test(n)}function Fu(n=rt()){return/webos/i.test(n)}function _a(n=rt()){return/iphone|ipad|ipod/i.test(n)||/macintosh/i.test(n)&&/mobile/i.test(n)}function op(n=rt()){var e;return _a(n)&&!!(!((e=window.navigator)===null||e===void 0)&&e.standalone)}function ap(){return Ef()&&document.documentMode===10}function Uu(n=rt()){return _a(n)||Lu(n)||Fu(n)||ju(n)||/windows phone/i.test(n)||Mu(n)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Bu(n,e=[]){let t;switch(n){case"Browser":t=Wl(rt());break;case"Worker":t=`${Wl(rt())}-${n}`;break;default:t=n}const r=e.length?e.join(","):"FirebaseCore-web";return`${t}/JsCore/${Cr}/${r}`}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class lp{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,t){const r=i=>new Promise((a,u)=>{try{const l=e(i);a(l)}catch(l){u(l)}});r.onAbort=t,this.queue.push(r);const s=this.queue.length-1;return()=>{this.queue[s]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const t=[];try{for(const r of this.queue)await r(e),r.onAbort&&t.push(r.onAbort)}catch(r){t.reverse();for(const s of t)try{s()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:r==null?void 0:r.message})}}}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function cp(n,e={}){return kr(n,"GET","/v2/passwordPolicy",Ss(n,e))}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const up=6;class hp{constructor(e){var t,r,s,i;const a=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=(t=a.minPasswordLength)!==null&&t!==void 0?t:up,a.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=a.maxPasswordLength),a.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=a.containsLowercaseCharacter),a.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=a.containsUppercaseCharacter),a.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=a.containsNumericCharacter),a.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=a.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=(s=(r=e.allowedNonAlphanumericCharacters)===null||r===void 0?void 0:r.join(""))!==null&&s!==void 0?s:"",this.forceUpgradeOnSignin=(i=e.forceUpgradeOnSignin)!==null&&i!==void 0?i:!1,this.schemaVersion=e.schemaVersion}validatePassword(e){var t,r,s,i,a,u;const l={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,l),this.validatePasswordCharacterOptions(e,l),l.isValid&&(l.isValid=(t=l.meetsMinPasswordLength)!==null&&t!==void 0?t:!0),l.isValid&&(l.isValid=(r=l.meetsMaxPasswordLength)!==null&&r!==void 0?r:!0),l.isValid&&(l.isValid=(s=l.containsLowercaseLetter)!==null&&s!==void 0?s:!0),l.isValid&&(l.isValid=(i=l.containsUppercaseLetter)!==null&&i!==void 0?i:!0),l.isValid&&(l.isValid=(a=l.containsNumericCharacter)!==null&&a!==void 0?a:!0),l.isValid&&(l.isValid=(u=l.containsNonAlphanumericCharacter)!==null&&u!==void 0?u:!0),l}validatePasswordLengthOptions(e,t){const r=this.customStrengthOptions.minPasswordLength,s=this.customStrengthOptions.maxPasswordLength;r&&(t.meetsMinPasswordLength=e.length>=r),s&&(t.meetsMaxPasswordLength=e.length<=s)}validatePasswordCharacterOptions(e,t){this.updatePasswordCharacterOptionsStatuses(t,!1,!1,!1,!1);let r;for(let s=0;s<e.length;s++)r=e.charAt(s),this.updatePasswordCharacterOptionsStatuses(t,r>="a"&&r<="z",r>="A"&&r<="Z",r>="0"&&r<="9",this.allowedNonAlphanumericCharacters.includes(r))}updatePasswordCharacterOptionsStatuses(e,t,r,s,i){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=t)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=r)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=s)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=i))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class dp{constructor(e,t,r,s){this.app=e,this.heartbeatServiceProvider=t,this.appCheckServiceProvider=r,this.config=s,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new Hl(this),this.idTokenSubscription=new Hl(this),this.beforeStateQueue=new lp(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=xu,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=s.sdkClientVersion,this._persistenceManagerAvailable=new Promise(i=>this._resolvePersistenceManagerAvailable=i)}_initializeWithPersistence(e,t){return t&&(this._popupRedirectResolver=Bt(t)),this._initializationPromise=this.queue(async()=>{var r,s,i;if(!this._deleted&&(this.persistenceManager=await yr.create(this,e),(r=this._resolvePersistenceManagerAvailable)===null||r===void 0||r.call(this),!this._deleted)){if(!((s=this._popupRedirectResolver)===null||s===void 0)&&s._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}await this.initializeCurrentUser(t),this.lastNotifiedUid=((i=this.currentUser)===null||i===void 0?void 0:i.uid)||null,!this._deleted&&(this._isInitialized=!0)}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const t=await Pi(this,{idToken:e}),r=await Tt._fromGetAccountInfoResponse(this,t,e);await this.directlySetCurrentUser(r)}catch(t){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",t),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var t;if(gt(this.app)){const a=this.app.settings.authIdToken;return a?new Promise(u=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(a).then(u,u))}):this.directlySetCurrentUser(null)}const r=await this.assertedPersistence.getCurrentUser();let s=r,i=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const a=(t=this.redirectUser)===null||t===void 0?void 0:t._redirectEventId,u=s==null?void 0:s._redirectEventId,l=await this.tryRedirectSignIn(e);(!a||a===u)&&(l!=null&&l.user)&&(s=l.user,i=!0)}if(!s)return this.directlySetCurrentUser(null);if(!s._redirectEventId){if(i)try{await this.beforeStateQueue.runMiddleware(s)}catch(a){s=r,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(a))}return s?this.reloadAndSetCurrentUserOrClear(s):this.directlySetCurrentUser(null)}return re(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===s._redirectEventId?this.directlySetCurrentUser(s):this.reloadAndSetCurrentUserOrClear(s)}async tryRedirectSignIn(e){let t=null;try{t=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return t}async reloadAndSetCurrentUserOrClear(e){try{await Ci(e)}catch(t){if((t==null?void 0:t.code)!=="auth/network-request-failed")return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=Gm()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(gt(this.app))return Promise.reject($t(this));const t=e?Ge(e):null;return t&&re(t.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(t&&t._clone(this))}async _updateCurrentUser(e,t=!1){if(!this._deleted)return e&&re(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),t||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return gt(this.app)?Promise.reject($t(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return gt(this.app)?Promise.reject($t(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(Bt(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const t=this._getPasswordPolicyInternal();return t.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):t.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await cp(this),t=new hp(e);this.tenantId===null?this._projectPasswordPolicy=t:this._tenantPasswordPolicies[this.tenantId]=t}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new bs("auth","Firebase",e())}onAuthStateChanged(e,t,r){return this.registerStateListener(this.authStateSubscription,e,t,r)}beforeAuthStateChanged(e,t){return this.beforeStateQueue.pushCallback(e,t)}onIdTokenChanged(e,t,r){return this.registerStateListener(this.idTokenSubscription,e,t,r)}authStateReady(){return new Promise((e,t)=>{if(this.currentUser)e();else{const r=this.onAuthStateChanged(()=>{r(),e()},t)}})}async revokeAccessToken(e){if(this.currentUser){const t=await this.currentUser.getIdToken(),r={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:t};this.tenantId!=null&&(r.tenantId=this.tenantId),await ip(this,r)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)===null||e===void 0?void 0:e.toJSON()}}async _setRedirectUser(e,t){const r=await this.getOrInitRedirectPersistenceManager(t);return e===null?r.removeCurrentUser():r.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const t=e&&Bt(e)||this._popupRedirectResolver;re(t,this,"argument-error"),this.redirectPersistenceManager=await yr.create(this,[Bt(t._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var t,r;return this._isInitialized&&await this.queue(async()=>{}),((t=this._currentUser)===null||t===void 0?void 0:t._redirectEventId)===e?this._currentUser:((r=this.redirectUser)===null||r===void 0?void 0:r._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var e,t;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const r=(t=(e=this.currentUser)===null||e===void 0?void 0:e.uid)!==null&&t!==void 0?t:null;this.lastNotifiedUid!==r&&(this.lastNotifiedUid=r,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,t,r,s){if(this._deleted)return()=>{};const i=typeof t=="function"?t:t.next.bind(t);let a=!1;const u=this._isInitialized?Promise.resolve():this._initializationPromise;if(re(u,this,"internal-error"),u.then(()=>{a||i(this.currentUser)}),typeof t=="function"){const l=e.addObserver(t,r,s);return()=>{a=!0,l()}}else{const l=e.addObserver(t);return()=>{a=!0,l()}}}async directlySetCurrentUser(e){this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,e?await this.assertedPersistence.setCurrentUser(e):await this.assertedPersistence.removeCurrentUser()}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return re(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=Bu(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var e;const t={"X-Client-Version":this.clientVersion};this.app.options.appId&&(t["X-Firebase-gmpid"]=this.app.options.appId);const r=await((e=this.heartbeatServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getHeartbeatsHeader());r&&(t["X-Firebase-Client"]=r);const s=await this._getAppCheckToken();return s&&(t["X-Firebase-AppCheck"]=s),t}async _getAppCheckToken(){var e;if(gt(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const t=await((e=this.appCheckServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getToken());return t!=null&&t.error&&zm(`Error while retrieving App Check token: ${t.error}`),t==null?void 0:t.token}}function Rs(n){return Ge(n)}class Hl{constructor(e){this.auth=e,this.observer=null,this.addObserver=Cf(t=>this.observer=t)}get next(){return re(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let ya={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function fp(n){ya=n}function mp(n){return ya.loadJS(n)}function pp(){return ya.gapiScript}function gp(n){return`__${n}${Math.floor(Math.random()*1e6)}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function _p(n,e){const t=ha(n,"auth");if(t.isInitialized()){const s=t.getImmediate(),i=t.getOptions();if(Bn(i,e??{}))return s;Wt(s,"already-initialized")}return t.initialize({options:e})}function yp(n,e){const t=(e==null?void 0:e.persistence)||[],r=(Array.isArray(t)?t:[t]).map(Bt);e!=null&&e.errorMap&&n._updateErrorMap(e.errorMap),n._initializeWithPersistence(r,e==null?void 0:e.popupRedirectResolver)}function vp(n,e,t){const r=Rs(n);re(/^https?:\/\//.test(e),r,"invalid-emulator-scheme");const s=!1,i=$u(e),{host:a,port:u}=wp(e),l=u===null?"":`:${u}`,d={url:`${i}//${a}${l}/`},m=Object.freeze({host:a,port:u,protocol:i.replace(":",""),options:Object.freeze({disableWarnings:s})});if(!r._canInitEmulator){re(r.config.emulator&&r.emulatorConfig,r,"emulator-config-failed"),re(Bn(d,r.config.emulator)&&Bn(m,r.emulatorConfig),r,"emulator-config-failed");return}r.config.emulator=d,r.emulatorConfig=m,r.settings.appVerificationDisabledForTesting=!0,Pr(a)?(_u(`${i}//${a}${l}`),yu("Auth",!0)):Tp()}function $u(n){const e=n.indexOf(":");return e<0?"":n.substr(0,e+1)}function wp(n){const e=$u(n),t=/(\/\/)?([^?#/]+)/.exec(n.substr(e.length));if(!t)return{host:"",port:null};const r=t[2].split("@").pop()||"",s=/^(\[[^\]]+\])(:|$)/.exec(r);if(s){const i=s[1];return{host:i,port:Gl(r.substr(i.length+1))}}else{const[i,a]=r.split(":");return{host:i,port:Gl(a)}}}function Gl(n){if(!n)return null;const e=Number(n);return isNaN(e)?null:e}function Tp(){function n(){const e=document.createElement("p"),t=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",t.position="fixed",t.width="100%",t.backgroundColor="#ffffff",t.border=".1em solid #000000",t.color="#b50000",t.bottom="0px",t.left="0px",t.margin="0px",t.zIndex="10000",t.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",n):n())}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class qu{constructor(e,t){this.providerId=e,this.signInMethod=t}toJSON(){return Ut("not implemented")}_getIdTokenResponse(e){return Ut("not implemented")}_linkToIdToken(e,t){return Ut("not implemented")}_getReauthenticationResolver(e){return Ut("not implemented")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function vr(n,e){return pa(n,"POST","/v1/accounts:signInWithIdp",Ss(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ep="http://localhost";class qn extends qu{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){const t=new qn(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(t.idToken=e.idToken),e.accessToken&&(t.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(t.nonce=e.nonce),e.pendingToken&&(t.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(t.accessToken=e.oauthToken,t.secret=e.oauthTokenSecret):Wt("argument-error"),t}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e,{providerId:r,signInMethod:s}=t,i=da(t,["providerId","signInMethod"]);if(!r||!s)return null;const a=new qn(r,s);return a.idToken=i.idToken||void 0,a.accessToken=i.accessToken||void 0,a.secret=i.secret,a.nonce=i.nonce,a.pendingToken=i.pendingToken||null,a}_getIdTokenResponse(e){const t=this.buildRequest();return vr(e,t)}_linkToIdToken(e,t){const r=this.buildRequest();return r.idToken=t,vr(e,r)}_getReauthenticationResolver(e){const t=this.buildRequest();return t.autoCreate=!1,vr(e,t)}buildRequest(){const e={requestUri:Ep,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{const t={};this.idToken&&(t.id_token=this.idToken),this.accessToken&&(t.access_token=this.accessToken),this.secret&&(t.oauth_token_secret=this.secret),t.providerId=this.providerId,this.nonce&&!this.pendingToken&&(t.nonce=this.nonce),e.postBody=As(t)}return e}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class zu{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ps extends zu{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ln extends Ps{constructor(){super("facebook.com")}static credential(e){return qn._fromParams({providerId:ln.PROVIDER_ID,signInMethod:ln.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return ln.credentialFromTaggedObject(e)}static credentialFromError(e){return ln.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return ln.credential(e.oauthAccessToken)}catch{return null}}}ln.FACEBOOK_SIGN_IN_METHOD="facebook.com";ln.PROVIDER_ID="facebook.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class cn extends Ps{constructor(){super("google.com"),this.addScope("profile")}static credential(e,t){return qn._fromParams({providerId:cn.PROVIDER_ID,signInMethod:cn.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:t})}static credentialFromResult(e){return cn.credentialFromTaggedObject(e)}static credentialFromError(e){return cn.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthIdToken:t,oauthAccessToken:r}=e;if(!t&&!r)return null;try{return cn.credential(t,r)}catch{return null}}}cn.GOOGLE_SIGN_IN_METHOD="google.com";cn.PROVIDER_ID="google.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class un extends Ps{constructor(){super("github.com")}static credential(e){return qn._fromParams({providerId:un.PROVIDER_ID,signInMethod:un.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return un.credentialFromTaggedObject(e)}static credentialFromError(e){return un.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return un.credential(e.oauthAccessToken)}catch{return null}}}un.GITHUB_SIGN_IN_METHOD="github.com";un.PROVIDER_ID="github.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class hn extends Ps{constructor(){super("twitter.com")}static credential(e,t){return qn._fromParams({providerId:hn.PROVIDER_ID,signInMethod:hn.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:t})}static credentialFromResult(e){return hn.credentialFromTaggedObject(e)}static credentialFromError(e){return hn.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthAccessToken:t,oauthTokenSecret:r}=e;if(!t||!r)return null;try{return hn.credential(t,r)}catch{return null}}}hn.TWITTER_SIGN_IN_METHOD="twitter.com";hn.PROVIDER_ID="twitter.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ip(n,e){return pa(n,"POST","/v1/accounts:signUp",Ss(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Gt{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,t,r,s=!1){const i=await Tt._fromIdTokenResponse(e,r,s),a=Kl(r);return new Gt({user:i,providerId:a,_tokenResponse:r,operationType:t})}static async _forOperation(e,t,r){await e._updateTokensIfNecessary(r,!0);const s=Kl(r);return new Gt({user:e,providerId:s,_tokenResponse:r,operationType:t})}}function Kl(n){return n.providerId?n.providerId:"phoneNumber"in n?"phone":null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function bp(n){var e;if(gt(n.app))return Promise.reject($t(n));const t=Rs(n);if(await t._initializationPromise,!((e=t.currentUser)===null||e===void 0)&&e.isAnonymous)return new Gt({user:t.currentUser,providerId:null,operationType:"signIn"});const r=await Ip(t,{returnSecureToken:!0}),s=await Gt._fromIdTokenResponse(t,"signIn",r,!0);return await t._updateCurrentUser(s.user),s}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ki extends Jt{constructor(e,t,r,s){var i;super(t.code,t.message),this.operationType=r,this.user=s,Object.setPrototypeOf(this,ki.prototype),this.customData={appName:e.name,tenantId:(i=e.tenantId)!==null&&i!==void 0?i:void 0,_serverResponse:t.customData._serverResponse,operationType:r}}static _fromErrorAndOperation(e,t,r,s){return new ki(e,t,r,s)}}function Wu(n,e,t,r){return(e==="reauthenticate"?t._getReauthenticationResolver(n):t._getIdTokenResponse(n)).catch(i=>{throw i.code==="auth/multi-factor-auth-required"?ki._fromErrorAndOperation(n,i,e,r):i})}async function Ap(n,e,t=!1){const r=await gs(n,e._linkToIdToken(n.auth,await n.getIdToken()),t);return Gt._forOperation(n,"link",r)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function xp(n,e,t=!1){const{auth:r}=n;if(gt(r.app))return Promise.reject($t(r));const s="reauthenticate";try{const i=await gs(n,Wu(r,s,e,n),t);re(i.idToken,r,"internal-error");const a=ga(i.idToken);re(a,r,"internal-error");const{sub:u}=a;return re(n.uid===u,r,"user-mismatch"),Gt._forOperation(n,s,i)}catch(i){throw(i==null?void 0:i.code)==="auth/user-not-found"&&Wt(r,"user-mismatch"),i}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Sp(n,e,t=!1){if(gt(n.app))return Promise.reject($t(n));const r="signIn",s=await Wu(n,r,e),i=await Gt._fromIdTokenResponse(n,r,s);return t||await n._updateCurrentUser(i.user),i}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Rp(n,e){return pa(n,"POST","/v1/accounts:signInWithCustomToken",Ss(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Pp(n,e){if(gt(n.app))return Promise.reject($t(n));const t=Rs(n),r=await Rp(t,{token:e,returnSecureToken:!0}),s=await Gt._fromIdTokenResponse(t,"signIn",r);return await t._updateCurrentUser(s.user),s}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Cp(n,e){return Ge(n).setPersistence(e)}function kp(n,e,t,r){return Ge(n).onIdTokenChanged(e,t,r)}function Np(n,e,t){return Ge(n).beforeAuthStateChanged(e,t)}function Vp(n,e,t,r){return Ge(n).onAuthStateChanged(e,t,r)}const Ni="__sak";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Hu{constructor(e,t){this.storageRetriever=e,this.type=t}_isAvailable(){try{return this.storage?(this.storage.setItem(Ni,"1"),this.storage.removeItem(Ni),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,t){return this.storage.setItem(e,JSON.stringify(t)),Promise.resolve()}_get(e){const t=this.storage.getItem(e);return Promise.resolve(t?JSON.parse(t):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Dp=1e3,Op=10;class Gu extends Hu{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,t)=>this.onStorageEvent(e,t),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=Uu(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const t of Object.keys(this.listeners)){const r=this.storage.getItem(t),s=this.localCache[t];r!==s&&e(t,s,r)}}onStorageEvent(e,t=!1){if(!e.key){this.forAllChangedKeys((a,u,l)=>{this.notifyListeners(a,l)});return}const r=e.key;t?this.detachListener():this.stopPolling();const s=()=>{const a=this.storage.getItem(r);!t&&this.localCache[r]===a||this.notifyListeners(r,a)},i=this.storage.getItem(r);ap()&&i!==e.newValue&&e.newValue!==e.oldValue?setTimeout(s,Op):s()}notifyListeners(e,t){this.localCache[e]=t;const r=this.listeners[e];if(r)for(const s of Array.from(r))s(t&&JSON.parse(t))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,t,r)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:t,newValue:r}),!0)})},Dp)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,t){await super._set(e,t),this.localCache[e]=JSON.stringify(t)}async _get(e){const t=await super._get(e);return this.localCache[e]=JSON.stringify(t),t}async _remove(e){await super._remove(e),delete this.localCache[e]}}Gu.type="LOCAL";const Ku=Gu;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Qu extends Hu{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,t){}_removeListener(e,t){}}Qu.type="SESSION";const Ju=Qu;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Mp(n){return Promise.all(n.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(t){return{fulfilled:!1,reason:t}}}))}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Qi{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const t=this.receivers.find(s=>s.isListeningto(e));if(t)return t;const r=new Qi(e);return this.receivers.push(r),r}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const t=e,{eventId:r,eventType:s,data:i}=t.data,a=this.handlersMap[s];if(!(a!=null&&a.size))return;t.ports[0].postMessage({status:"ack",eventId:r,eventType:s});const u=Array.from(a).map(async d=>d(t.origin,i)),l=await Mp(u);t.ports[0].postMessage({status:"done",eventId:r,eventType:s,response:l})}_subscribe(e,t){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(t)}_unsubscribe(e,t){this.handlersMap[e]&&t&&this.handlersMap[e].delete(t),(!t||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}Qi.receivers=[];/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function va(n="",e=10){let t="";for(let r=0;r<e;r++)t+=Math.floor(Math.random()*10);return n+t}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Lp{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,t,r=50){const s=typeof MessageChannel<"u"?new MessageChannel:null;if(!s)throw new Error("connection_unavailable");let i,a;return new Promise((u,l)=>{const d=va("",20);s.port1.start();const m=setTimeout(()=>{l(new Error("unsupported_event"))},r);a={messageChannel:s,onMessage(y){const T=y;if(T.data.eventId===d)switch(T.data.status){case"ack":clearTimeout(m),i=setTimeout(()=>{l(new Error("timeout"))},3e3);break;case"done":clearTimeout(i),u(T.data.response);break;default:clearTimeout(m),clearTimeout(i),l(new Error("invalid_response"));break}}},this.handlers.add(a),s.port1.addEventListener("message",a.onMessage),this.target.postMessage({eventType:e,eventId:d,data:t},[s.port2])}).finally(()=>{a&&this.removeMessageHandler(a)})}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ct(){return window}function jp(n){Ct().location.href=n}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Xu(){return typeof Ct().WorkerGlobalScope<"u"&&typeof Ct().importScripts=="function"}async function Fp(){if(!(navigator!=null&&navigator.serviceWorker))return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function Up(){var n;return((n=navigator==null?void 0:navigator.serviceWorker)===null||n===void 0?void 0:n.controller)||null}function Bp(){return Xu()?self:null}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Yu="firebaseLocalStorageDb",$p=1,Vi="firebaseLocalStorage",Zu="fbase_key";class Cs{constructor(e){this.request=e}toPromise(){return new Promise((e,t)=>{this.request.addEventListener("success",()=>{e(this.request.result)}),this.request.addEventListener("error",()=>{t(this.request.error)})})}}function Ji(n,e){return n.transaction([Vi],e?"readwrite":"readonly").objectStore(Vi)}function qp(){const n=indexedDB.deleteDatabase(Yu);return new Cs(n).toPromise()}function Wo(){const n=indexedDB.open(Yu,$p);return new Promise((e,t)=>{n.addEventListener("error",()=>{t(n.error)}),n.addEventListener("upgradeneeded",()=>{const r=n.result;try{r.createObjectStore(Vi,{keyPath:Zu})}catch(s){t(s)}}),n.addEventListener("success",async()=>{const r=n.result;r.objectStoreNames.contains(Vi)?e(r):(r.close(),await qp(),e(await Wo()))})})}async function Ql(n,e,t){const r=Ji(n,!0).put({[Zu]:e,value:t});return new Cs(r).toPromise()}async function zp(n,e){const t=Ji(n,!1).get(e),r=await new Cs(t).toPromise();return r===void 0?null:r.value}function Jl(n,e){const t=Ji(n,!0).delete(e);return new Cs(t).toPromise()}const Wp=800,Hp=3;class eh{constructor(){this.type="LOCAL",this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.pendingWrites=0,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){return this.db?this.db:(this.db=await Wo(),this.db)}async _withRetries(e){let t=0;for(;;)try{const r=await this._openDb();return await e(r)}catch(r){if(t++>Hp)throw r;this.db&&(this.db.close(),this.db=void 0)}}async initializeServiceWorkerMessaging(){return Xu()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=Qi._getInstance(Bp()),this.receiver._subscribe("keyChanged",async(e,t)=>({keyProcessed:(await this._poll()).includes(t.key)})),this.receiver._subscribe("ping",async(e,t)=>["keyChanged"])}async initializeSender(){var e,t;if(this.activeServiceWorker=await Fp(),!this.activeServiceWorker)return;this.sender=new Lp(this.activeServiceWorker);const r=await this.sender._send("ping",{},800);r&&!((e=r[0])===null||e===void 0)&&e.fulfilled&&!((t=r[0])===null||t===void 0)&&t.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||Up()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){try{if(!indexedDB)return!1;const e=await Wo();return await Ql(e,Ni,"1"),await Jl(e,Ni),!0}catch{}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,t){return this._withPendingWrite(async()=>(await this._withRetries(r=>Ql(r,e,t)),this.localCache[e]=t,this.notifyServiceWorker(e)))}async _get(e){const t=await this._withRetries(r=>zp(r,e));return this.localCache[e]=t,t}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(t=>Jl(t,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){const e=await this._withRetries(s=>{const i=Ji(s,!1).getAll();return new Cs(i).toPromise()});if(!e)return[];if(this.pendingWrites!==0)return[];const t=[],r=new Set;if(e.length!==0)for(const{fbase_key:s,value:i}of e)r.add(s),JSON.stringify(this.localCache[s])!==JSON.stringify(i)&&(this.notifyListeners(s,i),t.push(s));for(const s of Object.keys(this.localCache))this.localCache[s]&&!r.has(s)&&(this.notifyListeners(s,null),t.push(s));return t}notifyListeners(e,t){this.localCache[e]=t;const r=this.listeners[e];if(r)for(const s of Array.from(r))s(t)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),Wp)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,t){Object.keys(this.listeners).length===0&&this.startPolling(),this.listeners[e]||(this.listeners[e]=new Set,this._get(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&this.stopPolling()}}eh.type="LOCAL";const Gp=eh;new xs(3e4,6e4);/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Kp(n,e){return e?Bt(e):(re(n._popupRedirectResolver,n,"argument-error"),n._popupRedirectResolver)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class wa extends qu{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return vr(e,this._buildIdpRequest())}_linkToIdToken(e,t){return vr(e,this._buildIdpRequest(t))}_getReauthenticationResolver(e){return vr(e,this._buildIdpRequest())}_buildIdpRequest(e){const t={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(t.idToken=e),t}}function Qp(n){return Sp(n.auth,new wa(n),n.bypassAuthState)}function Jp(n){const{auth:e,user:t}=n;return re(t,e,"internal-error"),xp(t,new wa(n),n.bypassAuthState)}async function Xp(n){const{auth:e,user:t}=n;return re(t,e,"internal-error"),Ap(t,new wa(n),n.bypassAuthState)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class th{constructor(e,t,r,s,i=!1){this.auth=e,this.resolver=r,this.user=s,this.bypassAuthState=i,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(t)?t:[t]}execute(){return new Promise(async(e,t)=>{this.pendingPromise={resolve:e,reject:t};try{this.eventManager=await this.resolver._initialize(this.auth),await this.onExecution(),this.eventManager.registerConsumer(this)}catch(r){this.reject(r)}})}async onAuthEvent(e){const{urlResponse:t,sessionId:r,postBody:s,tenantId:i,error:a,type:u}=e;if(a){this.reject(a);return}const l={auth:this.auth,requestUri:t,sessionId:r,tenantId:i||void 0,postBody:s||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(u)(l))}catch(d){this.reject(d)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return Qp;case"linkViaPopup":case"linkViaRedirect":return Xp;case"reauthViaPopup":case"reauthViaRedirect":return Jp;default:Wt(this.auth,"internal-error")}}resolve(e){Ht(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){Ht(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Yp=new xs(2e3,1e4);class mr extends th{constructor(e,t,r,s,i){super(e,t,s,i),this.provider=r,this.authWindow=null,this.pollId=null,mr.currentPopupAction&&mr.currentPopupAction.cancel(),mr.currentPopupAction=this}async executeNotNull(){const e=await this.execute();return re(e,this.auth,"internal-error"),e}async onExecution(){Ht(this.filter.length===1,"Popup operations only handle one event");const e=va();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(t=>{this.reject(t)}),this.resolver._isIframeWebStorageSupported(this.auth,t=>{t||this.reject(Pt(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var e;return((e=this.authWindow)===null||e===void 0?void 0:e.associatedEvent)||null}cancel(){this.reject(Pt(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,mr.currentPopupAction=null}pollUserCancellation(){const e=()=>{var t,r;if(!((r=(t=this.authWindow)===null||t===void 0?void 0:t.window)===null||r===void 0)&&r.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(Pt(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,Yp.get())};e()}}mr.currentPopupAction=null;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Zp="pendingRedirect",_i=new Map;class eg extends th{constructor(e,t,r=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],t,void 0,r),this.eventId=null}async execute(){let e=_i.get(this.auth._key());if(!e){try{const r=await tg(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(r)}catch(t){e=()=>Promise.reject(t)}_i.set(this.auth._key(),e)}return this.bypassAuthState||_i.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){const t=await this.auth._redirectUserForId(e.eventId);if(t)return this.user=t,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function tg(n,e){const t=sg(e),r=rg(n);if(!await r._isAvailable())return!1;const s=await r._get(t)==="true";return await r._remove(t),s}function ng(n,e){_i.set(n._key(),e)}function rg(n){return Bt(n._redirectPersistence)}function sg(n){return gi(Zp,n.config.apiKey,n.name)}async function ig(n,e,t=!1){if(gt(n.app))return Promise.reject($t(n));const r=Rs(n),s=Kp(r,e),a=await new eg(r,s,t).execute();return a&&!t&&(delete a.user._redirectEventId,await r._persistUserIfCurrent(a.user),await r._setRedirectUser(null,e)),a}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const og=600*1e3;class ag{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let t=!1;return this.consumers.forEach(r=>{this.isEventForConsumer(e,r)&&(t=!0,this.sendToConsumer(e,r),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!lg(e)||(this.hasHandledPotentialRedirect=!0,t||(this.queuedRedirectEvent=e,t=!0)),t}sendToConsumer(e,t){var r;if(e.error&&!nh(e)){const s=((r=e.error.code)===null||r===void 0?void 0:r.split("auth/")[1])||"internal-error";t.onError(Pt(this.auth,s))}else t.onAuthEvent(e)}isEventForConsumer(e,t){const r=t.eventId===null||!!e.eventId&&e.eventId===t.eventId;return t.filter.includes(e.type)&&r}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=og&&this.cachedEventUids.clear(),this.cachedEventUids.has(Xl(e))}saveEventToCache(e){this.cachedEventUids.add(Xl(e)),this.lastProcessedEventTime=Date.now()}}function Xl(n){return[n.type,n.eventId,n.sessionId,n.tenantId].filter(e=>e).join("-")}function nh({type:n,error:e}){return n==="unknown"&&(e==null?void 0:e.code)==="auth/no-auth-event"}function lg(n){switch(n.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return nh(n);default:return!1}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function cg(n,e={}){return kr(n,"GET","/v1/projects",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ug=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,hg=/^https?/;async function dg(n){if(n.config.emulator)return;const{authorizedDomains:e}=await cg(n);for(const t of e)try{if(fg(t))return}catch{}Wt(n,"unauthorized-domain")}function fg(n){const e=qo(),{protocol:t,hostname:r}=new URL(e);if(n.startsWith("chrome-extension://")){const a=new URL(n);return a.hostname===""&&r===""?t==="chrome-extension:"&&n.replace("chrome-extension://","")===e.replace("chrome-extension://",""):t==="chrome-extension:"&&a.hostname===r}if(!hg.test(t))return!1;if(ug.test(n))return r===n;const s=n.replace(/\./g,"\\.");return new RegExp("^(.+\\."+s+"|"+s+")$","i").test(r)}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const mg=new xs(3e4,6e4);function Yl(){const n=Ct().___jsl;if(n!=null&&n.H){for(const e of Object.keys(n.H))if(n.H[e].r=n.H[e].r||[],n.H[e].L=n.H[e].L||[],n.H[e].r=[...n.H[e].L],n.CP)for(let t=0;t<n.CP.length;t++)n.CP[t]=null}}function pg(n){return new Promise((e,t)=>{var r,s,i;function a(){Yl(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{Yl(),t(Pt(n,"network-request-failed"))},timeout:mg.get()})}if(!((s=(r=Ct().gapi)===null||r===void 0?void 0:r.iframes)===null||s===void 0)&&s.Iframe)e(gapi.iframes.getContext());else if(!((i=Ct().gapi)===null||i===void 0)&&i.load)a();else{const u=gp("iframefcb");return Ct()[u]=()=>{gapi.load?a():t(Pt(n,"network-request-failed"))},mp(`${pp()}?onload=${u}`).catch(l=>t(l))}}).catch(e=>{throw yi=null,e})}let yi=null;function gg(n){return yi=yi||pg(n),yi}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const _g=new xs(5e3,15e3),yg="__/auth/iframe",vg="emulator/auth/iframe",wg={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},Tg=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function Eg(n){const e=n.config;re(e.authDomain,n,"auth-domain-config-required");const t=e.emulator?ma(e,vg):`https://${n.config.authDomain}/${yg}`,r={apiKey:e.apiKey,appName:n.name,v:Cr},s=Tg.get(n.config.apiHost);s&&(r.eid=s);const i=n._getFrameworks();return i.length&&(r.fw=i.join(",")),`${t}?${As(r).slice(1)}`}async function Ig(n){const e=await gg(n),t=Ct().gapi;return re(t,n,"internal-error"),e.open({where:document.body,url:Eg(n),messageHandlersFilter:t.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:wg,dontclear:!0},r=>new Promise(async(s,i)=>{await r.restyle({setHideOnLeave:!1});const a=Pt(n,"network-request-failed"),u=Ct().setTimeout(()=>{i(a)},_g.get());function l(){Ct().clearTimeout(u),s(r)}r.ping(l).then(l,()=>{i(a)})}))}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const bg={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},Ag=500,xg=600,Sg="_blank",Rg="http://localhost";class Zl{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function Pg(n,e,t,r=Ag,s=xg){const i=Math.max((window.screen.availHeight-s)/2,0).toString(),a=Math.max((window.screen.availWidth-r)/2,0).toString();let u="";const l=Object.assign(Object.assign({},bg),{width:r.toString(),height:s.toString(),top:i,left:a}),d=rt().toLowerCase();t&&(u=Ou(d)?Sg:t),Vu(d)&&(e=e||Rg,l.scrollbars="yes");const m=Object.entries(l).reduce((T,[S,M])=>`${T}${S}=${M},`,"");if(op(d)&&u!=="_self")return Cg(e||"",u),new Zl(null);const y=window.open(e||"",u,m);re(y,n,"popup-blocked");try{y.focus()}catch{}return new Zl(y)}function Cg(n,e){const t=document.createElement("a");t.href=n,t.target=e;const r=document.createEvent("MouseEvent");r.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),t.dispatchEvent(r)}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const kg="__/auth/handler",Ng="emulator/auth/handler",Vg=encodeURIComponent("fac");async function ec(n,e,t,r,s,i){re(n.config.authDomain,n,"auth-domain-config-required"),re(n.config.apiKey,n,"invalid-api-key");const a={apiKey:n.config.apiKey,appName:n.name,authType:t,redirectUrl:r,v:Cr,eventId:s};if(e instanceof zu){e.setDefaultLanguage(n.languageCode),a.providerId=e.providerId||"",Pf(e.getCustomParameters())||(a.customParameters=JSON.stringify(e.getCustomParameters()));for(const[m,y]of Object.entries({}))a[m]=y}if(e instanceof Ps){const m=e.getScopes().filter(y=>y!=="");m.length>0&&(a.scopes=m.join(","))}n.tenantId&&(a.tid=n.tenantId);const u=a;for(const m of Object.keys(u))u[m]===void 0&&delete u[m];const l=await n._getAppCheckToken(),d=l?`#${Vg}=${encodeURIComponent(l)}`:"";return`${Dg(n)}?${As(u).slice(1)}${d}`}function Dg({config:n}){return n.emulator?ma(n,Ng):`https://${n.authDomain}/${kg}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ro="webStorageSupport";class Og{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=Ju,this._completeRedirectFn=ig,this._overrideRedirectResult=ng}async _openPopup(e,t,r,s){var i;Ht((i=this.eventManagers[e._key()])===null||i===void 0?void 0:i.manager,"_initialize() not called before _openPopup()");const a=await ec(e,t,r,qo(),s);return Pg(e,a,va())}async _openRedirect(e,t,r,s){await this._originValidation(e);const i=await ec(e,t,r,qo(),s);return jp(i),new Promise(()=>{})}_initialize(e){const t=e._key();if(this.eventManagers[t]){const{manager:s,promise:i}=this.eventManagers[t];return s?Promise.resolve(s):(Ht(i,"If manager is not set, promise should be"),i)}const r=this.initAndGetManager(e);return this.eventManagers[t]={promise:r},r.catch(()=>{delete this.eventManagers[t]}),r}async initAndGetManager(e){const t=await Ig(e),r=new ag(e);return t.register("authEvent",s=>(re(s==null?void 0:s.authEvent,e,"invalid-auth-event"),{status:r.onEvent(s.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:r},this.iframes[e._key()]=t,r}_isIframeWebStorageSupported(e,t){this.iframes[e._key()].send(Ro,{type:Ro},s=>{var i;const a=(i=s==null?void 0:s[0])===null||i===void 0?void 0:i[Ro];a!==void 0&&t(!!a),Wt(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){const t=e._key();return this.originValidationPromises[t]||(this.originValidationPromises[t]=dg(e)),this.originValidationPromises[t]}get _shouldInitProactively(){return Uu()||Du()||_a()}}const Mg=Og;var tc="@firebase/auth",nc="1.10.8";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Lg{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){var e;return this.assertAuthConfigured(),((e=this.auth.currentUser)===null||e===void 0?void 0:e.uid)||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const t=this.auth.onIdTokenChanged(r=>{e((r==null?void 0:r.stsTokenManager.accessToken)||null)});this.internalListeners.set(e,t),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const t=this.internalListeners.get(e);t&&(this.internalListeners.delete(e),t(),this.updateProactiveRefresh())}assertAuthConfigured(){re(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function jg(n){switch(n){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function Fg(n){Ir(new $n("auth",(e,{options:t})=>{const r=e.getProvider("app").getImmediate(),s=e.getProvider("heartbeat"),i=e.getProvider("app-check-internal"),{apiKey:a,authDomain:u}=r.options;re(a&&!a.includes(":"),"invalid-api-key",{appName:r.name});const l={apiKey:a,authDomain:u,clientPlatform:n,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:Bu(n)},d=new dp(r,s,i,l);return yp(d,t),d},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,r)=>{e.getProvider("auth-internal").initialize()})),Ir(new $n("auth-internal",e=>{const t=Rs(e.getProvider("auth").getImmediate());return(r=>new Lg(r))(t)},"PRIVATE").setInstantiationMode("EXPLICIT")),pn(tc,nc,jg(n)),pn(tc,nc,"esm2017")}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ug=300,Bg=gu("authIdTokenMaxAge")||Ug;let rc=null;const $g=n=>async e=>{const t=e&&await e.getIdTokenResult(),r=t&&(new Date().getTime()-Date.parse(t.issuedAtTime))/1e3;if(r&&r>Bg)return;const s=t==null?void 0:t.token;rc!==s&&(rc=s,await fetch(n,{method:s?"POST":"DELETE",headers:s?{Authorization:`Bearer ${s}`}:{}}))};function qg(n=Eu()){const e=ha(n,"auth");if(e.isInitialized())return e.getImmediate();const t=_p(n,{popupRedirectResolver:Mg,persistence:[Gp,Ku,Ju]}),r=gu("authTokenSyncURL");if(r&&typeof isSecureContext=="boolean"&&isSecureContext){const i=new URL(r,location.origin);if(location.origin===i.origin){const a=$g(i.toString());Np(t,a,()=>a(t.currentUser)),kp(t,u=>a(u))}}const s=mu("auth");return s&&vp(t,`http://${s}`),t}function zg(){var n,e;return(e=(n=document.getElementsByTagName("head"))===null||n===void 0?void 0:n[0])!==null&&e!==void 0?e:document}fp({loadJS(n){return new Promise((e,t)=>{const r=document.createElement("script");r.setAttribute("src",n),r.onload=e,r.onerror=s=>{const i=Pt("internal-error");i.customData=s,t(i)},r.type="text/javascript",r.charset="UTF-8",zg().appendChild(r)})},gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});Fg("Browser");var sc=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};/** @license
Copyright The Closure Library Authors.
SPDX-License-Identifier: Apache-2.0
*/var gn,rh;(function(){var n;/** @license

 Copyright The Closure Library Authors.
 SPDX-License-Identifier: Apache-2.0
*/function e(I,p){function w(){}w.prototype=p.prototype,I.D=p.prototype,I.prototype=new w,I.prototype.constructor=I,I.C=function(E,b,x){for(var v=Array(arguments.length-2),st=2;st<arguments.length;st++)v[st-2]=arguments[st];return p.prototype[b].apply(E,v)}}function t(){this.blockSize=-1}function r(){this.blockSize=-1,this.blockSize=64,this.g=Array(4),this.B=Array(this.blockSize),this.o=this.h=0,this.s()}e(r,t),r.prototype.s=function(){this.g[0]=1732584193,this.g[1]=4023233417,this.g[2]=2562383102,this.g[3]=271733878,this.o=this.h=0};function s(I,p,w){w||(w=0);var E=Array(16);if(typeof p=="string")for(var b=0;16>b;++b)E[b]=p.charCodeAt(w++)|p.charCodeAt(w++)<<8|p.charCodeAt(w++)<<16|p.charCodeAt(w++)<<24;else for(b=0;16>b;++b)E[b]=p[w++]|p[w++]<<8|p[w++]<<16|p[w++]<<24;p=I.g[0],w=I.g[1],b=I.g[2];var x=I.g[3],v=p+(x^w&(b^x))+E[0]+3614090360&4294967295;p=w+(v<<7&4294967295|v>>>25),v=x+(b^p&(w^b))+E[1]+3905402710&4294967295,x=p+(v<<12&4294967295|v>>>20),v=b+(w^x&(p^w))+E[2]+606105819&4294967295,b=x+(v<<17&4294967295|v>>>15),v=w+(p^b&(x^p))+E[3]+3250441966&4294967295,w=b+(v<<22&4294967295|v>>>10),v=p+(x^w&(b^x))+E[4]+4118548399&4294967295,p=w+(v<<7&4294967295|v>>>25),v=x+(b^p&(w^b))+E[5]+1200080426&4294967295,x=p+(v<<12&4294967295|v>>>20),v=b+(w^x&(p^w))+E[6]+2821735955&4294967295,b=x+(v<<17&4294967295|v>>>15),v=w+(p^b&(x^p))+E[7]+4249261313&4294967295,w=b+(v<<22&4294967295|v>>>10),v=p+(x^w&(b^x))+E[8]+1770035416&4294967295,p=w+(v<<7&4294967295|v>>>25),v=x+(b^p&(w^b))+E[9]+2336552879&4294967295,x=p+(v<<12&4294967295|v>>>20),v=b+(w^x&(p^w))+E[10]+4294925233&4294967295,b=x+(v<<17&4294967295|v>>>15),v=w+(p^b&(x^p))+E[11]+2304563134&4294967295,w=b+(v<<22&4294967295|v>>>10),v=p+(x^w&(b^x))+E[12]+1804603682&4294967295,p=w+(v<<7&4294967295|v>>>25),v=x+(b^p&(w^b))+E[13]+4254626195&4294967295,x=p+(v<<12&4294967295|v>>>20),v=b+(w^x&(p^w))+E[14]+2792965006&4294967295,b=x+(v<<17&4294967295|v>>>15),v=w+(p^b&(x^p))+E[15]+1236535329&4294967295,w=b+(v<<22&4294967295|v>>>10),v=p+(b^x&(w^b))+E[1]+4129170786&4294967295,p=w+(v<<5&4294967295|v>>>27),v=x+(w^b&(p^w))+E[6]+3225465664&4294967295,x=p+(v<<9&4294967295|v>>>23),v=b+(p^w&(x^p))+E[11]+643717713&4294967295,b=x+(v<<14&4294967295|v>>>18),v=w+(x^p&(b^x))+E[0]+3921069994&4294967295,w=b+(v<<20&4294967295|v>>>12),v=p+(b^x&(w^b))+E[5]+3593408605&4294967295,p=w+(v<<5&4294967295|v>>>27),v=x+(w^b&(p^w))+E[10]+38016083&4294967295,x=p+(v<<9&4294967295|v>>>23),v=b+(p^w&(x^p))+E[15]+3634488961&4294967295,b=x+(v<<14&4294967295|v>>>18),v=w+(x^p&(b^x))+E[4]+3889429448&4294967295,w=b+(v<<20&4294967295|v>>>12),v=p+(b^x&(w^b))+E[9]+568446438&4294967295,p=w+(v<<5&4294967295|v>>>27),v=x+(w^b&(p^w))+E[14]+3275163606&4294967295,x=p+(v<<9&4294967295|v>>>23),v=b+(p^w&(x^p))+E[3]+4107603335&4294967295,b=x+(v<<14&4294967295|v>>>18),v=w+(x^p&(b^x))+E[8]+1163531501&4294967295,w=b+(v<<20&4294967295|v>>>12),v=p+(b^x&(w^b))+E[13]+2850285829&4294967295,p=w+(v<<5&4294967295|v>>>27),v=x+(w^b&(p^w))+E[2]+4243563512&4294967295,x=p+(v<<9&4294967295|v>>>23),v=b+(p^w&(x^p))+E[7]+1735328473&4294967295,b=x+(v<<14&4294967295|v>>>18),v=w+(x^p&(b^x))+E[12]+2368359562&4294967295,w=b+(v<<20&4294967295|v>>>12),v=p+(w^b^x)+E[5]+4294588738&4294967295,p=w+(v<<4&4294967295|v>>>28),v=x+(p^w^b)+E[8]+2272392833&4294967295,x=p+(v<<11&4294967295|v>>>21),v=b+(x^p^w)+E[11]+1839030562&4294967295,b=x+(v<<16&4294967295|v>>>16),v=w+(b^x^p)+E[14]+4259657740&4294967295,w=b+(v<<23&4294967295|v>>>9),v=p+(w^b^x)+E[1]+2763975236&4294967295,p=w+(v<<4&4294967295|v>>>28),v=x+(p^w^b)+E[4]+1272893353&4294967295,x=p+(v<<11&4294967295|v>>>21),v=b+(x^p^w)+E[7]+4139469664&4294967295,b=x+(v<<16&4294967295|v>>>16),v=w+(b^x^p)+E[10]+3200236656&4294967295,w=b+(v<<23&4294967295|v>>>9),v=p+(w^b^x)+E[13]+681279174&4294967295,p=w+(v<<4&4294967295|v>>>28),v=x+(p^w^b)+E[0]+3936430074&4294967295,x=p+(v<<11&4294967295|v>>>21),v=b+(x^p^w)+E[3]+3572445317&4294967295,b=x+(v<<16&4294967295|v>>>16),v=w+(b^x^p)+E[6]+76029189&4294967295,w=b+(v<<23&4294967295|v>>>9),v=p+(w^b^x)+E[9]+3654602809&4294967295,p=w+(v<<4&4294967295|v>>>28),v=x+(p^w^b)+E[12]+3873151461&4294967295,x=p+(v<<11&4294967295|v>>>21),v=b+(x^p^w)+E[15]+530742520&4294967295,b=x+(v<<16&4294967295|v>>>16),v=w+(b^x^p)+E[2]+3299628645&4294967295,w=b+(v<<23&4294967295|v>>>9),v=p+(b^(w|~x))+E[0]+4096336452&4294967295,p=w+(v<<6&4294967295|v>>>26),v=x+(w^(p|~b))+E[7]+1126891415&4294967295,x=p+(v<<10&4294967295|v>>>22),v=b+(p^(x|~w))+E[14]+2878612391&4294967295,b=x+(v<<15&4294967295|v>>>17),v=w+(x^(b|~p))+E[5]+4237533241&4294967295,w=b+(v<<21&4294967295|v>>>11),v=p+(b^(w|~x))+E[12]+1700485571&4294967295,p=w+(v<<6&4294967295|v>>>26),v=x+(w^(p|~b))+E[3]+2399980690&4294967295,x=p+(v<<10&4294967295|v>>>22),v=b+(p^(x|~w))+E[10]+4293915773&4294967295,b=x+(v<<15&4294967295|v>>>17),v=w+(x^(b|~p))+E[1]+2240044497&4294967295,w=b+(v<<21&4294967295|v>>>11),v=p+(b^(w|~x))+E[8]+1873313359&4294967295,p=w+(v<<6&4294967295|v>>>26),v=x+(w^(p|~b))+E[15]+4264355552&4294967295,x=p+(v<<10&4294967295|v>>>22),v=b+(p^(x|~w))+E[6]+2734768916&4294967295,b=x+(v<<15&4294967295|v>>>17),v=w+(x^(b|~p))+E[13]+1309151649&4294967295,w=b+(v<<21&4294967295|v>>>11),v=p+(b^(w|~x))+E[4]+4149444226&4294967295,p=w+(v<<6&4294967295|v>>>26),v=x+(w^(p|~b))+E[11]+3174756917&4294967295,x=p+(v<<10&4294967295|v>>>22),v=b+(p^(x|~w))+E[2]+718787259&4294967295,b=x+(v<<15&4294967295|v>>>17),v=w+(x^(b|~p))+E[9]+3951481745&4294967295,I.g[0]=I.g[0]+p&4294967295,I.g[1]=I.g[1]+(b+(v<<21&4294967295|v>>>11))&4294967295,I.g[2]=I.g[2]+b&4294967295,I.g[3]=I.g[3]+x&4294967295}r.prototype.u=function(I,p){p===void 0&&(p=I.length);for(var w=p-this.blockSize,E=this.B,b=this.h,x=0;x<p;){if(b==0)for(;x<=w;)s(this,I,x),x+=this.blockSize;if(typeof I=="string"){for(;x<p;)if(E[b++]=I.charCodeAt(x++),b==this.blockSize){s(this,E),b=0;break}}else for(;x<p;)if(E[b++]=I[x++],b==this.blockSize){s(this,E),b=0;break}}this.h=b,this.o+=p},r.prototype.v=function(){var I=Array((56>this.h?this.blockSize:2*this.blockSize)-this.h);I[0]=128;for(var p=1;p<I.length-8;++p)I[p]=0;var w=8*this.o;for(p=I.length-8;p<I.length;++p)I[p]=w&255,w/=256;for(this.u(I),I=Array(16),p=w=0;4>p;++p)for(var E=0;32>E;E+=8)I[w++]=this.g[p]>>>E&255;return I};function i(I,p){var w=u;return Object.prototype.hasOwnProperty.call(w,I)?w[I]:w[I]=p(I)}function a(I,p){this.h=p;for(var w=[],E=!0,b=I.length-1;0<=b;b--){var x=I[b]|0;E&&x==p||(w[b]=x,E=!1)}this.g=w}var u={};function l(I){return-128<=I&&128>I?i(I,function(p){return new a([p|0],0>p?-1:0)}):new a([I|0],0>I?-1:0)}function d(I){if(isNaN(I)||!isFinite(I))return y;if(0>I)return j(d(-I));for(var p=[],w=1,E=0;I>=w;E++)p[E]=I/w|0,w*=4294967296;return new a(p,0)}function m(I,p){if(I.length==0)throw Error("number format error: empty string");if(p=p||10,2>p||36<p)throw Error("radix out of range: "+p);if(I.charAt(0)=="-")return j(m(I.substring(1),p));if(0<=I.indexOf("-"))throw Error('number format error: interior "-" character');for(var w=d(Math.pow(p,8)),E=y,b=0;b<I.length;b+=8){var x=Math.min(8,I.length-b),v=parseInt(I.substring(b,b+x),p);8>x?(x=d(Math.pow(p,x)),E=E.j(x).add(d(v))):(E=E.j(w),E=E.add(d(v)))}return E}var y=l(0),T=l(1),S=l(16777216);n=a.prototype,n.m=function(){if(W(this))return-j(this).m();for(var I=0,p=1,w=0;w<this.g.length;w++){var E=this.i(w);I+=(0<=E?E:4294967296+E)*p,p*=4294967296}return I},n.toString=function(I){if(I=I||10,2>I||36<I)throw Error("radix out of range: "+I);if(M(this))return"0";if(W(this))return"-"+j(this).toString(I);for(var p=d(Math.pow(I,6)),w=this,E="";;){var b=ve(w,p).g;w=ae(w,b.j(p));var x=((0<w.g.length?w.g[0]:w.h)>>>0).toString(I);if(w=b,M(w))return x+E;for(;6>x.length;)x="0"+x;E=x+E}},n.i=function(I){return 0>I?0:I<this.g.length?this.g[I]:this.h};function M(I){if(I.h!=0)return!1;for(var p=0;p<I.g.length;p++)if(I.g[p]!=0)return!1;return!0}function W(I){return I.h==-1}n.l=function(I){return I=ae(this,I),W(I)?-1:M(I)?0:1};function j(I){for(var p=I.g.length,w=[],E=0;E<p;E++)w[E]=~I.g[E];return new a(w,~I.h).add(T)}n.abs=function(){return W(this)?j(this):this},n.add=function(I){for(var p=Math.max(this.g.length,I.g.length),w=[],E=0,b=0;b<=p;b++){var x=E+(this.i(b)&65535)+(I.i(b)&65535),v=(x>>>16)+(this.i(b)>>>16)+(I.i(b)>>>16);E=v>>>16,x&=65535,v&=65535,w[b]=v<<16|x}return new a(w,w[w.length-1]&-2147483648?-1:0)};function ae(I,p){return I.add(j(p))}n.j=function(I){if(M(this)||M(I))return y;if(W(this))return W(I)?j(this).j(j(I)):j(j(this).j(I));if(W(I))return j(this.j(j(I)));if(0>this.l(S)&&0>I.l(S))return d(this.m()*I.m());for(var p=this.g.length+I.g.length,w=[],E=0;E<2*p;E++)w[E]=0;for(E=0;E<this.g.length;E++)for(var b=0;b<I.g.length;b++){var x=this.i(E)>>>16,v=this.i(E)&65535,st=I.i(b)>>>16,It=I.i(b)&65535;w[2*E+2*b]+=v*It,ee(w,2*E+2*b),w[2*E+2*b+1]+=x*It,ee(w,2*E+2*b+1),w[2*E+2*b+1]+=v*st,ee(w,2*E+2*b+1),w[2*E+2*b+2]+=x*st,ee(w,2*E+2*b+2)}for(E=0;E<p;E++)w[E]=w[2*E+1]<<16|w[2*E];for(E=p;E<2*p;E++)w[E]=0;return new a(w,0)};function ee(I,p){for(;(I[p]&65535)!=I[p];)I[p+1]+=I[p]>>>16,I[p]&=65535,p++}function le(I,p){this.g=I,this.h=p}function ve(I,p){if(M(p))throw Error("division by zero");if(M(I))return new le(y,y);if(W(I))return p=ve(j(I),p),new le(j(p.g),j(p.h));if(W(p))return p=ve(I,j(p)),new le(j(p.g),p.h);if(30<I.g.length){if(W(I)||W(p))throw Error("slowDivide_ only works with positive integers.");for(var w=T,E=p;0>=E.l(I);)w=Ue(w),E=Ue(E);var b=Ee(w,1),x=Ee(E,1);for(E=Ee(E,2),w=Ee(w,2);!M(E);){var v=x.add(E);0>=v.l(I)&&(b=b.add(w),x=v),E=Ee(E,1),w=Ee(w,1)}return p=ae(I,b.j(p)),new le(b,p)}for(b=y;0<=I.l(p);){for(w=Math.max(1,Math.floor(I.m()/p.m())),E=Math.ceil(Math.log(w)/Math.LN2),E=48>=E?1:Math.pow(2,E-48),x=d(w),v=x.j(p);W(v)||0<v.l(I);)w-=E,x=d(w),v=x.j(p);M(x)&&(x=T),b=b.add(x),I=ae(I,v)}return new le(b,I)}n.A=function(I){return ve(this,I).h},n.and=function(I){for(var p=Math.max(this.g.length,I.g.length),w=[],E=0;E<p;E++)w[E]=this.i(E)&I.i(E);return new a(w,this.h&I.h)},n.or=function(I){for(var p=Math.max(this.g.length,I.g.length),w=[],E=0;E<p;E++)w[E]=this.i(E)|I.i(E);return new a(w,this.h|I.h)},n.xor=function(I){for(var p=Math.max(this.g.length,I.g.length),w=[],E=0;E<p;E++)w[E]=this.i(E)^I.i(E);return new a(w,this.h^I.h)};function Ue(I){for(var p=I.g.length+1,w=[],E=0;E<p;E++)w[E]=I.i(E)<<1|I.i(E-1)>>>31;return new a(w,I.h)}function Ee(I,p){var w=p>>5;p%=32;for(var E=I.g.length-w,b=[],x=0;x<E;x++)b[x]=0<p?I.i(x+w)>>>p|I.i(x+w+1)<<32-p:I.i(x+w);return new a(b,I.h)}r.prototype.digest=r.prototype.v,r.prototype.reset=r.prototype.s,r.prototype.update=r.prototype.u,rh=r,a.prototype.add=a.prototype.add,a.prototype.multiply=a.prototype.j,a.prototype.modulo=a.prototype.A,a.prototype.compare=a.prototype.l,a.prototype.toNumber=a.prototype.m,a.prototype.toString=a.prototype.toString,a.prototype.getBits=a.prototype.i,a.fromNumber=d,a.fromString=m,gn=a}).apply(typeof sc<"u"?sc:typeof self<"u"?self:typeof window<"u"?window:{});var li=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};/** @license
Copyright The Closure Library Authors.
SPDX-License-Identifier: Apache-2.0
*/var sh,ss,ih,vi,Ho,oh,ah,lh;(function(){var n,e=typeof Object.defineProperties=="function"?Object.defineProperty:function(o,c,h){return o==Array.prototype||o==Object.prototype||(o[c]=h.value),o};function t(o){o=[typeof globalThis=="object"&&globalThis,o,typeof window=="object"&&window,typeof self=="object"&&self,typeof li=="object"&&li];for(var c=0;c<o.length;++c){var h=o[c];if(h&&h.Math==Math)return h}throw Error("Cannot find global object")}var r=t(this);function s(o,c){if(c)e:{var h=r;o=o.split(".");for(var f=0;f<o.length-1;f++){var A=o[f];if(!(A in h))break e;h=h[A]}o=o[o.length-1],f=h[o],c=c(f),c!=f&&c!=null&&e(h,o,{configurable:!0,writable:!0,value:c})}}function i(o,c){o instanceof String&&(o+="");var h=0,f=!1,A={next:function(){if(!f&&h<o.length){var R=h++;return{value:c(R,o[R]),done:!1}}return f=!0,{done:!0,value:void 0}}};return A[Symbol.iterator]=function(){return A},A}s("Array.prototype.values",function(o){return o||function(){return i(this,function(c,h){return h})}});/** @license

 Copyright The Closure Library Authors.
 SPDX-License-Identifier: Apache-2.0
*/var a=a||{},u=this||self;function l(o){var c=typeof o;return c=c!="object"?c:o?Array.isArray(o)?"array":c:"null",c=="array"||c=="object"&&typeof o.length=="number"}function d(o){var c=typeof o;return c=="object"&&o!=null||c=="function"}function m(o,c,h){return o.call.apply(o.bind,arguments)}function y(o,c,h){if(!o)throw Error();if(2<arguments.length){var f=Array.prototype.slice.call(arguments,2);return function(){var A=Array.prototype.slice.call(arguments);return Array.prototype.unshift.apply(A,f),o.apply(c,A)}}return function(){return o.apply(c,arguments)}}function T(o,c,h){return T=Function.prototype.bind&&Function.prototype.bind.toString().indexOf("native code")!=-1?m:y,T.apply(null,arguments)}function S(o,c){var h=Array.prototype.slice.call(arguments,1);return function(){var f=h.slice();return f.push.apply(f,arguments),o.apply(this,f)}}function M(o,c){function h(){}h.prototype=c.prototype,o.aa=c.prototype,o.prototype=new h,o.prototype.constructor=o,o.Qb=function(f,A,R){for(var $=Array(arguments.length-2),Ie=2;Ie<arguments.length;Ie++)$[Ie-2]=arguments[Ie];return c.prototype[A].apply(f,$)}}function W(o){const c=o.length;if(0<c){const h=Array(c);for(let f=0;f<c;f++)h[f]=o[f];return h}return[]}function j(o,c){for(let h=1;h<arguments.length;h++){const f=arguments[h];if(l(f)){const A=o.length||0,R=f.length||0;o.length=A+R;for(let $=0;$<R;$++)o[A+$]=f[$]}else o.push(f)}}class ae{constructor(c,h){this.i=c,this.j=h,this.h=0,this.g=null}get(){let c;return 0<this.h?(this.h--,c=this.g,this.g=c.next,c.next=null):c=this.i(),c}}function ee(o){return/^[\s\xa0]*$/.test(o)}function le(){var o=u.navigator;return o&&(o=o.userAgent)?o:""}function ve(o){return ve[" "](o),o}ve[" "]=function(){};var Ue=le().indexOf("Gecko")!=-1&&!(le().toLowerCase().indexOf("webkit")!=-1&&le().indexOf("Edge")==-1)&&!(le().indexOf("Trident")!=-1||le().indexOf("MSIE")!=-1)&&le().indexOf("Edge")==-1;function Ee(o,c,h){for(const f in o)c.call(h,o[f],f,o)}function I(o,c){for(const h in o)c.call(void 0,o[h],h,o)}function p(o){const c={};for(const h in o)c[h]=o[h];return c}const w="constructor hasOwnProperty isPrototypeOf propertyIsEnumerable toLocaleString toString valueOf".split(" ");function E(o,c){let h,f;for(let A=1;A<arguments.length;A++){f=arguments[A];for(h in f)o[h]=f[h];for(let R=0;R<w.length;R++)h=w[R],Object.prototype.hasOwnProperty.call(f,h)&&(o[h]=f[h])}}function b(o){var c=1;o=o.split(":");const h=[];for(;0<c&&o.length;)h.push(o.shift()),c--;return o.length&&h.push(o.join(":")),h}function x(o){u.setTimeout(()=>{throw o},0)}function v(){var o=Lr;let c=null;return o.g&&(c=o.g,o.g=o.g.next,o.g||(o.h=null),c.next=null),c}class st{constructor(){this.h=this.g=null}add(c,h){const f=It.get();f.set(c,h),this.h?this.h.next=f:this.g=f,this.h=f}}var It=new ae(()=>new Mr,o=>o.reset());class Mr{constructor(){this.next=this.g=this.h=null}set(c,h){this.h=c,this.g=h,this.next=null}reset(){this.next=this.g=this.h=null}}let Sn,Xt=!1,Lr=new st,Qn=()=>{const o=u.Promise.resolve(void 0);Sn=()=>{o.then(Rn)}};var Rn=()=>{for(var o;o=v();){try{o.h.call(o.g)}catch(h){x(h)}var c=It;c.j(o),100>c.h&&(c.h++,o.next=c.g,c.g=o)}Xt=!1};function ct(){this.s=this.s,this.C=this.C}ct.prototype.s=!1,ct.prototype.ma=function(){this.s||(this.s=!0,this.N())},ct.prototype.N=function(){if(this.C)for(;this.C.length;)this.C.shift()()};function Ne(o,c){this.type=o,this.g=this.target=c,this.defaultPrevented=!1}Ne.prototype.h=function(){this.defaultPrevented=!0};var Jn=(function(){if(!u.addEventListener||!Object.defineProperty)return!1;var o=!1,c=Object.defineProperty({},"passive",{get:function(){o=!0}});try{const h=()=>{};u.addEventListener("test",h,c),u.removeEventListener("test",h,c)}catch{}return o})();function bt(o,c){if(Ne.call(this,o?o.type:""),this.relatedTarget=this.g=this.target=null,this.button=this.screenY=this.screenX=this.clientY=this.clientX=0,this.key="",this.metaKey=this.shiftKey=this.altKey=this.ctrlKey=!1,this.state=null,this.pointerId=0,this.pointerType="",this.i=null,o){var h=this.type=o.type,f=o.changedTouches&&o.changedTouches.length?o.changedTouches[0]:null;if(this.target=o.target||o.srcElement,this.g=c,c=o.relatedTarget){if(Ue){e:{try{ve(c.nodeName);var A=!0;break e}catch{}A=!1}A||(c=null)}}else h=="mouseover"?c=o.fromElement:h=="mouseout"&&(c=o.toElement);this.relatedTarget=c,f?(this.clientX=f.clientX!==void 0?f.clientX:f.pageX,this.clientY=f.clientY!==void 0?f.clientY:f.pageY,this.screenX=f.screenX||0,this.screenY=f.screenY||0):(this.clientX=o.clientX!==void 0?o.clientX:o.pageX,this.clientY=o.clientY!==void 0?o.clientY:o.pageY,this.screenX=o.screenX||0,this.screenY=o.screenY||0),this.button=o.button,this.key=o.key||"",this.ctrlKey=o.ctrlKey,this.altKey=o.altKey,this.shiftKey=o.shiftKey,this.metaKey=o.metaKey,this.pointerId=o.pointerId||0,this.pointerType=typeof o.pointerType=="string"?o.pointerType:Xn[o.pointerType]||"",this.state=o.state,this.i=o,o.defaultPrevented&&bt.aa.h.call(this)}}M(bt,Ne);var Xn={2:"touch",3:"pen",4:"mouse"};bt.prototype.h=function(){bt.aa.h.call(this);var o=this.i;o.preventDefault?o.preventDefault():o.returnValue=!1};var Pn="closure_listenable_"+(1e6*Math.random()|0),js=0;function Fs(o,c,h,f,A){this.listener=o,this.proxy=null,this.src=c,this.type=h,this.capture=!!f,this.ha=A,this.key=++js,this.da=this.fa=!1}function Yn(o){o.da=!0,o.listener=null,o.proxy=null,o.src=null,o.ha=null}function Cn(o){this.src=o,this.g={},this.h=0}Cn.prototype.add=function(o,c,h,f,A){var R=o.toString();o=this.g[R],o||(o=this.g[R]=[],this.h++);var $=we(o,c,f,A);return-1<$?(c=o[$],h||(c.fa=!1)):(c=new Fs(c,this.src,R,!!f,A),c.fa=h,o.push(c)),c};function jr(o,c){var h=c.type;if(h in o.g){var f=o.g[h],A=Array.prototype.indexOf.call(f,c,void 0),R;(R=0<=A)&&Array.prototype.splice.call(f,A,1),R&&(Yn(c),o.g[h].length==0&&(delete o.g[h],o.h--))}}function we(o,c,h,f){for(var A=0;A<o.length;++A){var R=o[A];if(!R.da&&R.listener==c&&R.capture==!!h&&R.ha==f)return A}return-1}var Zn="closure_lm_"+(1e6*Math.random()|0),Fr={};function Us(o,c,h,f,A){if(Array.isArray(c)){for(var R=0;R<c.length;R++)Us(o,c[R],h,f,A);return null}return h=qs(h),o&&o[Pn]?o.K(c,h,d(f)?!!f.capture:!1,A):po(o,c,h,!1,f,A)}function po(o,c,h,f,A,R){if(!c)throw Error("Invalid event type");var $=d(A)?!!A.capture:!!A,Ie=tr(o);if(Ie||(o[Zn]=Ie=new Cn(o)),h=Ie.add(c,h,f,$,R),h.proxy)return h;if(f=go(),h.proxy=f,f.src=o,f.listener=h,o.addEventListener)Jn||(A=$),A===void 0&&(A=!1),o.addEventListener(c.toString(),f,A);else if(o.attachEvent)o.attachEvent(Ur(c.toString()),f);else if(o.addListener&&o.removeListener)o.addListener(f);else throw Error("addEventListener and attachEvent are unavailable.");return h}function go(){function o(h){return c.call(o.src,o.listener,h)}const c=$s;return o}function Bs(o,c,h,f,A){if(Array.isArray(c))for(var R=0;R<c.length;R++)Bs(o,c[R],h,f,A);else f=d(f)?!!f.capture:!!f,h=qs(h),o&&o[Pn]?(o=o.i,c=String(c).toString(),c in o.g&&(R=o.g[c],h=we(R,h,f,A),-1<h&&(Yn(R[h]),Array.prototype.splice.call(R,h,1),R.length==0&&(delete o.g[c],o.h--)))):o&&(o=tr(o))&&(c=o.g[c.toString()],o=-1,c&&(o=we(c,h,f,A)),(h=-1<o?c[o]:null)&&er(h))}function er(o){if(typeof o!="number"&&o&&!o.da){var c=o.src;if(c&&c[Pn])jr(c.i,o);else{var h=o.type,f=o.proxy;c.removeEventListener?c.removeEventListener(h,f,o.capture):c.detachEvent?c.detachEvent(Ur(h),f):c.addListener&&c.removeListener&&c.removeListener(f),(h=tr(c))?(jr(h,o),h.h==0&&(h.src=null,c[Zn]=null)):Yn(o)}}}function Ur(o){return o in Fr?Fr[o]:Fr[o]="on"+o}function $s(o,c){if(o.da)o=!0;else{c=new bt(c,this);var h=o.listener,f=o.ha||o.src;o.fa&&er(o),o=h.call(f,c)}return o}function tr(o){return o=o[Zn],o instanceof Cn?o:null}var Br="__closure_events_fn_"+(1e9*Math.random()>>>0);function qs(o){return typeof o=="function"?o:(o[Br]||(o[Br]=function(c){return o.handleEvent(c)}),o[Br])}function Be(){ct.call(this),this.i=new Cn(this),this.M=this,this.F=null}M(Be,ct),Be.prototype[Pn]=!0,Be.prototype.removeEventListener=function(o,c,h,f){Bs(this,o,c,h,f)};function $e(o,c){var h,f=o.F;if(f)for(h=[];f;f=f.F)h.push(f);if(o=o.M,f=c.type||c,typeof c=="string")c=new Ne(c,o);else if(c instanceof Ne)c.target=c.target||o;else{var A=c;c=new Ne(f,o),E(c,A)}if(A=!0,h)for(var R=h.length-1;0<=R;R--){var $=c.g=h[R];A=kn($,f,!0,c)&&A}if($=c.g=o,A=kn($,f,!0,c)&&A,A=kn($,f,!1,c)&&A,h)for(R=0;R<h.length;R++)$=c.g=h[R],A=kn($,f,!1,c)&&A}Be.prototype.N=function(){if(Be.aa.N.call(this),this.i){var o=this.i,c;for(c in o.g){for(var h=o.g[c],f=0;f<h.length;f++)Yn(h[f]);delete o.g[c],o.h--}}this.F=null},Be.prototype.K=function(o,c,h,f){return this.i.add(String(o),c,!1,h,f)},Be.prototype.L=function(o,c,h,f){return this.i.add(String(o),c,!0,h,f)};function kn(o,c,h,f){if(c=o.i.g[String(c)],!c)return!0;c=c.concat();for(var A=!0,R=0;R<c.length;++R){var $=c[R];if($&&!$.da&&$.capture==h){var Ie=$.listener,Qe=$.ha||$.src;$.fa&&jr(o.i,$),A=Ie.call(Qe,f)!==!1&&A}}return A&&!f.defaultPrevented}function zs(o,c,h){if(typeof o=="function")h&&(o=T(o,h));else if(o&&typeof o.handleEvent=="function")o=T(o.handleEvent,o);else throw Error("Invalid listener argument");return 2147483647<Number(c)?-1:u.setTimeout(o,c||0)}function Yt(o){o.g=zs(()=>{o.g=null,o.i&&(o.i=!1,Yt(o))},o.l);const c=o.h;o.h=null,o.m.apply(null,c)}class Ws extends ct{constructor(c,h){super(),this.m=c,this.l=h,this.h=null,this.i=!1,this.g=null}j(c){this.h=arguments,this.g?this.i=!0:Yt(this)}N(){super.N(),this.g&&(u.clearTimeout(this.g),this.g=null,this.i=!1,this.h=null)}}function Zt(o){ct.call(this),this.h=o,this.g={}}M(Zt,ct);var $r=[];function Hs(o){Ee(o.g,function(c,h){this.g.hasOwnProperty(h)&&er(c)},o),o.g={}}Zt.prototype.N=function(){Zt.aa.N.call(this),Hs(this)},Zt.prototype.handleEvent=function(){throw Error("EventHandler.handleEvent not implemented")};var Nn=u.JSON.stringify,At=u.JSON.parse,Gs=class{stringify(o){return u.JSON.stringify(o,void 0)}parse(o){return u.JSON.parse(o,void 0)}};function nr(){}nr.prototype.h=null;function qr(o){return o.h||(o.h=o.i())}function zr(){}var en={OPEN:"a",kb:"b",Ja:"c",wb:"d"};function rr(){Ne.call(this,"d")}M(rr,Ne);function sr(){Ne.call(this,"c")}M(sr,Ne);var xt={},Wr=null;function Vn(){return Wr=Wr||new Be}xt.La="serverreachability";function Hr(o){Ne.call(this,xt.La,o)}M(Hr,Ne);function tn(o){const c=Vn();$e(c,new Hr(c))}xt.STAT_EVENT="statevent";function Gr(o,c){Ne.call(this,xt.STAT_EVENT,o),this.stat=c}M(Gr,Ne);function qe(o){const c=Vn();$e(c,new Gr(c,o))}xt.Ma="timingevent";function Kr(o,c){Ne.call(this,xt.Ma,o),this.size=c}M(Kr,Ne);function nn(o,c){if(typeof o!="function")throw Error("Fn must not be null and must be a function");return u.setTimeout(function(){o()},c)}function rn(){this.g=!0}rn.prototype.xa=function(){this.g=!1};function Ks(o,c,h,f,A,R){o.info(function(){if(o.g)if(R)for(var $="",Ie=R.split("&"),Qe=0;Qe<Ie.length;Qe++){var _e=Ie[Qe].split("=");if(1<_e.length){var Ze=_e[0];_e=_e[1];var et=Ze.split("_");$=2<=et.length&&et[1]=="type"?$+(Ze+"="+_e+"&"):$+(Ze+"=redacted&")}}else $=null;else $=R;return"XMLHTTP REQ ("+f+") [attempt "+A+"]: "+c+`
`+h+`
`+$})}function Qs(o,c,h,f,A,R,$){o.info(function(){return"XMLHTTP RESP ("+f+") [ attempt "+A+"]: "+c+`
`+h+`
`+R+" "+$})}function g(o,c,h,f){o.info(function(){return"XMLHTTP TEXT ("+c+"): "+C(o,h)+(f?" "+f:"")})}function P(o,c){o.info(function(){return"TIMEOUT: "+c})}rn.prototype.info=function(){};function C(o,c){if(!o.g)return c;if(!c)return null;try{var h=JSON.parse(c);if(h){for(o=0;o<h.length;o++)if(Array.isArray(h[o])){var f=h[o];if(!(2>f.length)){var A=f[1];if(Array.isArray(A)&&!(1>A.length)){var R=A[0];if(R!="noop"&&R!="stop"&&R!="close")for(var $=1;$<A.length;$++)A[$]=""}}}}return Nn(h)}catch{return c}}var V={NO_ERROR:0,gb:1,tb:2,sb:3,nb:4,rb:5,ub:6,Ia:7,TIMEOUT:8,xb:9},O={lb:"complete",Hb:"success",Ja:"error",Ia:"abort",zb:"ready",Ab:"readystatechange",TIMEOUT:"timeout",vb:"incrementaldata",yb:"progress",ob:"downloadprogress",Pb:"uploadprogress"},F;function D(){}M(D,nr),D.prototype.g=function(){return new XMLHttpRequest},D.prototype.i=function(){return{}},F=new D;function B(o,c,h,f){this.j=o,this.i=c,this.l=h,this.R=f||1,this.U=new Zt(this),this.I=45e3,this.H=null,this.o=!1,this.m=this.A=this.v=this.L=this.F=this.S=this.B=null,this.D=[],this.g=null,this.C=0,this.s=this.u=null,this.X=-1,this.J=!1,this.O=0,this.M=null,this.W=this.K=this.T=this.P=!1,this.h=new L}function L(){this.i=null,this.g="",this.h=!1}var q={},Q={};function z(o,c,h){o.L=1,o.v=Ys(vt(c)),o.m=h,o.P=!0,ie(o,null)}function ie(o,c){o.F=Date.now(),J(o),o.A=vt(o.v);var h=o.A,f=o.R;Array.isArray(f)||(f=[String(f)]),ll(h.i,"t",f),o.C=0,h=o.j.J,o.h=new L,o.g=xl(o.j,h?c:null,!o.m),0<o.O&&(o.M=new Ws(T(o.Y,o,o.g),o.O)),c=o.U,h=o.g,f=o.ca;var A="readystatechange";Array.isArray(A)||(A&&($r[0]=A.toString()),A=$r);for(var R=0;R<A.length;R++){var $=Us(h,A[R],f||c.handleEvent,!1,c.h||c);if(!$)break;c.g[$.key]=$}c=o.H?p(o.H):{},o.m?(o.u||(o.u="POST"),c["Content-Type"]="application/x-www-form-urlencoded",o.g.ea(o.A,o.u,o.m,c)):(o.u="GET",o.g.ea(o.A,o.u,null,c)),tn(),Ks(o.i,o.u,o.A,o.l,o.R,o.m)}B.prototype.ca=function(o){o=o.target;const c=this.M;c&&Lt(o)==3?c.j():this.Y(o)},B.prototype.Y=function(o){try{if(o==this.g)e:{const et=Lt(this.g);var c=this.g.Ba();const lr=this.g.Z();if(!(3>et)&&(et!=3||this.g&&(this.h.h||this.g.oa()||pl(this.g)))){this.J||et!=4||c==7||(c==8||0>=lr?tn(3):tn(2)),oe(this);var h=this.g.Z();this.X=h;t:if(U(this)){var f=pl(this.g);o="";var A=f.length,R=Lt(this.g)==4;if(!this.h.i){if(typeof TextDecoder>"u"){de(this),ue(this);var $="";break t}this.h.i=new u.TextDecoder}for(c=0;c<A;c++)this.h.h=!0,o+=this.h.i.decode(f[c],{stream:!(R&&c==A-1)});f.length=0,this.h.g+=o,this.C=0,$=this.h.g}else $=this.g.oa();if(this.o=h==200,Qs(this.i,this.u,this.A,this.l,this.R,et,h),this.o){if(this.T&&!this.K){t:{if(this.g){var Ie,Qe=this.g;if((Ie=Qe.g?Qe.g.getResponseHeader("X-HTTP-Initial-Response"):null)&&!ee(Ie)){var _e=Ie;break t}}_e=null}if(h=_e)g(this.i,this.l,h,"Initial handshake response via X-HTTP-Initial-Response"),this.K=!0,ce(this,h);else{this.o=!1,this.s=3,qe(12),de(this),ue(this);break e}}if(this.P){h=!0;let wt;for(;!this.J&&this.C<$.length;)if(wt=H(this,$),wt==Q){et==4&&(this.s=4,qe(14),h=!1),g(this.i,this.l,null,"[Incomplete Response]");break}else if(wt==q){this.s=4,qe(15),g(this.i,this.l,$,"[Invalid Chunk]"),h=!1;break}else g(this.i,this.l,wt,null),ce(this,wt);if(U(this)&&this.C!=0&&(this.h.g=this.h.g.slice(this.C),this.C=0),et!=4||$.length!=0||this.h.h||(this.s=1,qe(16),h=!1),this.o=this.o&&h,!h)g(this.i,this.l,$,"[Invalid Chunked Response]"),de(this),ue(this);else if(0<$.length&&!this.W){this.W=!0;var Ze=this.j;Ze.g==this&&Ze.ba&&!Ze.M&&(Ze.j.info("Great, no buffering proxy detected. Bytes received: "+$.length),wo(Ze),Ze.M=!0,qe(11))}}else g(this.i,this.l,$,null),ce(this,$);et==4&&de(this),this.o&&!this.J&&(et==4?El(this.j,this):(this.o=!1,J(this)))}else tf(this.g),h==400&&0<$.indexOf("Unknown SID")?(this.s=3,qe(12)):(this.s=0,qe(13)),de(this),ue(this)}}}catch{}finally{}};function U(o){return o.g?o.u=="GET"&&o.L!=2&&o.j.Ca:!1}function H(o,c){var h=o.C,f=c.indexOf(`
`,h);return f==-1?Q:(h=Number(c.substring(h,f)),isNaN(h)?q:(f+=1,f+h>c.length?Q:(c=c.slice(f,f+h),o.C=f+h,c)))}B.prototype.cancel=function(){this.J=!0,de(this)};function J(o){o.S=Date.now()+o.I,te(o,o.I)}function te(o,c){if(o.B!=null)throw Error("WatchDog timer not null");o.B=nn(T(o.ba,o),c)}function oe(o){o.B&&(u.clearTimeout(o.B),o.B=null)}B.prototype.ba=function(){this.B=null;const o=Date.now();0<=o-this.S?(P(this.i,this.A),this.L!=2&&(tn(),qe(17)),de(this),this.s=2,ue(this)):te(this,this.S-o)};function ue(o){o.j.G==0||o.J||El(o.j,o)}function de(o){oe(o);var c=o.M;c&&typeof c.ma=="function"&&c.ma(),o.M=null,Hs(o.U),o.g&&(c=o.g,o.g=null,c.abort(),c.ma())}function ce(o,c){try{var h=o.j;if(h.G!=0&&(h.g==o||at(h.h,o))){if(!o.K&&at(h.h,o)&&h.G==3){try{var f=h.Da.g.parse(c)}catch{f=null}if(Array.isArray(f)&&f.length==3){var A=f;if(A[0]==0){e:if(!h.u){if(h.g)if(h.g.F+3e3<o.F)si(h),ni(h);else break e;vo(h),qe(18)}}else h.za=A[1],0<h.za-h.T&&37500>A[2]&&h.F&&h.v==0&&!h.C&&(h.C=nn(T(h.Za,h),6e3));if(1>=Ve(h.h)&&h.ca){try{h.ca()}catch{}h.ca=void 0}}else Mn(h,11)}else if((o.K||h.g==o)&&si(h),!ee(c))for(A=h.Da.g.parse(c),c=0;c<A.length;c++){let _e=A[c];if(h.T=_e[0],_e=_e[1],h.G==2)if(_e[0]=="c"){h.K=_e[1],h.ia=_e[2];const Ze=_e[3];Ze!=null&&(h.la=Ze,h.j.info("VER="+h.la));const et=_e[4];et!=null&&(h.Aa=et,h.j.info("SVER="+h.Aa));const lr=_e[5];lr!=null&&typeof lr=="number"&&0<lr&&(f=1.5*lr,h.L=f,h.j.info("backChannelRequestTimeoutMs_="+f)),f=h;const wt=o.g;if(wt){const oi=wt.g?wt.g.getResponseHeader("X-Client-Wire-Protocol"):null;if(oi){var R=f.h;R.g||oi.indexOf("spdy")==-1&&oi.indexOf("quic")==-1&&oi.indexOf("h2")==-1||(R.j=R.l,R.g=new Set,R.h&&(yt(R,R.h),R.h=null))}if(f.D){const To=wt.g?wt.g.getResponseHeader("X-HTTP-Session-Id"):null;To&&(f.ya=To,be(f.I,f.D,To))}}h.G=3,h.l&&h.l.ua(),h.ba&&(h.R=Date.now()-o.F,h.j.info("Handshake RTT: "+h.R+"ms")),f=h;var $=o;if(f.qa=Al(f,f.J?f.ia:null,f.W),$.K){ir(f.h,$);var Ie=$,Qe=f.L;Qe&&(Ie.I=Qe),Ie.B&&(oe(Ie),J(Ie)),f.g=$}else wl(f);0<h.i.length&&ri(h)}else _e[0]!="stop"&&_e[0]!="close"||Mn(h,7);else h.G==3&&(_e[0]=="stop"||_e[0]=="close"?_e[0]=="stop"?Mn(h,7):yo(h):_e[0]!="noop"&&h.l&&h.l.ta(_e),h.v=0)}}tn(4)}catch{}}var Ke=class{constructor(o,c){this.g=o,this.map=c}};function _t(o){this.l=o||10,u.PerformanceNavigationTiming?(o=u.performance.getEntriesByType("navigation"),o=0<o.length&&(o[0].nextHopProtocol=="hq"||o[0].nextHopProtocol=="h2")):o=!!(u.chrome&&u.chrome.loadTimes&&u.chrome.loadTimes()&&u.chrome.loadTimes().wasFetchedViaSpdy),this.j=o?this.l:1,this.g=null,1<this.j&&(this.g=new Set),this.h=null,this.i=[]}function ye(o){return o.h?!0:o.g?o.g.size>=o.j:!1}function Ve(o){return o.h?1:o.g?o.g.size:0}function at(o,c){return o.h?o.h==c:o.g?o.g.has(c):!1}function yt(o,c){o.g?o.g.add(c):o.h=c}function ir(o,c){o.h&&o.h==c?o.h=null:o.g&&o.g.has(c)&&o.g.delete(c)}_t.prototype.cancel=function(){if(this.i=Qr(this),this.h)this.h.cancel(),this.h=null;else if(this.g&&this.g.size!==0){for(const o of this.g.values())o.cancel();this.g.clear()}};function Qr(o){if(o.h!=null)return o.i.concat(o.h.D);if(o.g!=null&&o.g.size!==0){let c=o.i;for(const h of o.g.values())c=c.concat(h.D);return c}return W(o.i)}function Js(o){if(o.V&&typeof o.V=="function")return o.V();if(typeof Map<"u"&&o instanceof Map||typeof Set<"u"&&o instanceof Set)return Array.from(o.values());if(typeof o=="string")return o.split("");if(l(o)){for(var c=[],h=o.length,f=0;f<h;f++)c.push(o[f]);return c}c=[],h=0;for(f in o)c[h++]=o[f];return c}function ut(o){if(o.na&&typeof o.na=="function")return o.na();if(!o.V||typeof o.V!="function"){if(typeof Map<"u"&&o instanceof Map)return Array.from(o.keys());if(!(typeof Set<"u"&&o instanceof Set)){if(l(o)||typeof o=="string"){var c=[];o=o.length;for(var h=0;h<o;h++)c.push(h);return c}c=[],h=0;for(const f in o)c[h++]=f;return c}}}function pt(o,c){if(o.forEach&&typeof o.forEach=="function")o.forEach(c,void 0);else if(l(o)||typeof o=="string")Array.prototype.forEach.call(o,c,void 0);else for(var h=ut(o),f=Js(o),A=f.length,R=0;R<A;R++)c.call(void 0,f[R],h&&h[R],o)}var Dn=RegExp("^(?:([^:/?#.]+):)?(?://(?:([^\\\\/?#]*)@)?([^\\\\/?#]*?)(?::([0-9]+))?(?=[\\\\/?#]|$))?([^?#]+)?(?:\\?([^#]*))?(?:#([\\s\\S]*))?$");function Jr(o,c){if(o){o=o.split("&");for(var h=0;h<o.length;h++){var f=o[h].indexOf("="),A=null;if(0<=f){var R=o[h].substring(0,f);A=o[h].substring(f+1)}else R=o[h];c(R,A?decodeURIComponent(A.replace(/\+/g," ")):"")}}}function Mt(o){if(this.g=this.o=this.j="",this.s=null,this.m=this.l="",this.h=!1,o instanceof Mt){this.h=o.h,On(this,o.j),this.o=o.o,this.g=o.g,Xs(this,o.s),this.l=o.l;var c=o.i,h=new Zr;h.i=c.i,c.g&&(h.g=new Map(c.g),h.h=c.h),sl(this,h),this.m=o.m}else o&&(c=String(o).match(Dn))?(this.h=!1,On(this,c[1]||"",!0),this.o=Xr(c[2]||""),this.g=Xr(c[3]||"",!0),Xs(this,c[4]),this.l=Xr(c[5]||"",!0),sl(this,c[6]||"",!0),this.m=Xr(c[7]||"")):(this.h=!1,this.i=new Zr(null,this.h))}Mt.prototype.toString=function(){var o=[],c=this.j;c&&o.push(Yr(c,il,!0),":");var h=this.g;return(h||c=="file")&&(o.push("//"),(c=this.o)&&o.push(Yr(c,il,!0),"@"),o.push(encodeURIComponent(String(h)).replace(/%25([0-9a-fA-F]{2})/g,"%$1")),h=this.s,h!=null&&o.push(":",String(h))),(h=this.l)&&(this.g&&h.charAt(0)!="/"&&o.push("/"),o.push(Yr(h,h.charAt(0)=="/"?Wd:zd,!0))),(h=this.i.toString())&&o.push("?",h),(h=this.m)&&o.push("#",Yr(h,Gd)),o.join("")};function vt(o){return new Mt(o)}function On(o,c,h){o.j=h?Xr(c,!0):c,o.j&&(o.j=o.j.replace(/:$/,""))}function Xs(o,c){if(c){if(c=Number(c),isNaN(c)||0>c)throw Error("Bad port number "+c);o.s=c}else o.s=null}function sl(o,c,h){c instanceof Zr?(o.i=c,Kd(o.i,o.h)):(h||(c=Yr(c,Hd)),o.i=new Zr(c,o.h))}function be(o,c,h){o.i.set(c,h)}function Ys(o){return be(o,"zx",Math.floor(2147483648*Math.random()).toString(36)+Math.abs(Math.floor(2147483648*Math.random())^Date.now()).toString(36)),o}function Xr(o,c){return o?c?decodeURI(o.replace(/%25/g,"%2525")):decodeURIComponent(o):""}function Yr(o,c,h){return typeof o=="string"?(o=encodeURI(o).replace(c,qd),h&&(o=o.replace(/%25([0-9a-fA-F]{2})/g,"%$1")),o):null}function qd(o){return o=o.charCodeAt(0),"%"+(o>>4&15).toString(16)+(o&15).toString(16)}var il=/[#\/\?@]/g,zd=/[#\?:]/g,Wd=/[#\?]/g,Hd=/[#\?@]/g,Gd=/#/g;function Zr(o,c){this.h=this.g=null,this.i=o||null,this.j=!!c}function sn(o){o.g||(o.g=new Map,o.h=0,o.i&&Jr(o.i,function(c,h){o.add(decodeURIComponent(c.replace(/\+/g," ")),h)}))}n=Zr.prototype,n.add=function(o,c){sn(this),this.i=null,o=or(this,o);var h=this.g.get(o);return h||this.g.set(o,h=[]),h.push(c),this.h+=1,this};function ol(o,c){sn(o),c=or(o,c),o.g.has(c)&&(o.i=null,o.h-=o.g.get(c).length,o.g.delete(c))}function al(o,c){return sn(o),c=or(o,c),o.g.has(c)}n.forEach=function(o,c){sn(this),this.g.forEach(function(h,f){h.forEach(function(A){o.call(c,A,f,this)},this)},this)},n.na=function(){sn(this);const o=Array.from(this.g.values()),c=Array.from(this.g.keys()),h=[];for(let f=0;f<c.length;f++){const A=o[f];for(let R=0;R<A.length;R++)h.push(c[f])}return h},n.V=function(o){sn(this);let c=[];if(typeof o=="string")al(this,o)&&(c=c.concat(this.g.get(or(this,o))));else{o=Array.from(this.g.values());for(let h=0;h<o.length;h++)c=c.concat(o[h])}return c},n.set=function(o,c){return sn(this),this.i=null,o=or(this,o),al(this,o)&&(this.h-=this.g.get(o).length),this.g.set(o,[c]),this.h+=1,this},n.get=function(o,c){return o?(o=this.V(o),0<o.length?String(o[0]):c):c};function ll(o,c,h){ol(o,c),0<h.length&&(o.i=null,o.g.set(or(o,c),W(h)),o.h+=h.length)}n.toString=function(){if(this.i)return this.i;if(!this.g)return"";const o=[],c=Array.from(this.g.keys());for(var h=0;h<c.length;h++){var f=c[h];const R=encodeURIComponent(String(f)),$=this.V(f);for(f=0;f<$.length;f++){var A=R;$[f]!==""&&(A+="="+encodeURIComponent(String($[f]))),o.push(A)}}return this.i=o.join("&")};function or(o,c){return c=String(c),o.j&&(c=c.toLowerCase()),c}function Kd(o,c){c&&!o.j&&(sn(o),o.i=null,o.g.forEach(function(h,f){var A=f.toLowerCase();f!=A&&(ol(this,f),ll(this,A,h))},o)),o.j=c}function Qd(o,c){const h=new rn;if(u.Image){const f=new Image;f.onload=S(on,h,"TestLoadImage: loaded",!0,c,f),f.onerror=S(on,h,"TestLoadImage: error",!1,c,f),f.onabort=S(on,h,"TestLoadImage: abort",!1,c,f),f.ontimeout=S(on,h,"TestLoadImage: timeout",!1,c,f),u.setTimeout(function(){f.ontimeout&&f.ontimeout()},1e4),f.src=o}else c(!1)}function Jd(o,c){const h=new rn,f=new AbortController,A=setTimeout(()=>{f.abort(),on(h,"TestPingServer: timeout",!1,c)},1e4);fetch(o,{signal:f.signal}).then(R=>{clearTimeout(A),R.ok?on(h,"TestPingServer: ok",!0,c):on(h,"TestPingServer: server error",!1,c)}).catch(()=>{clearTimeout(A),on(h,"TestPingServer: error",!1,c)})}function on(o,c,h,f,A){try{A&&(A.onload=null,A.onerror=null,A.onabort=null,A.ontimeout=null),f(h)}catch{}}function Xd(){this.g=new Gs}function Yd(o,c,h){const f=h||"";try{pt(o,function(A,R){let $=A;d(A)&&($=Nn(A)),c.push(f+R+"="+encodeURIComponent($))})}catch(A){throw c.push(f+"type="+encodeURIComponent("_badmap")),A}}function Zs(o){this.l=o.Ub||null,this.j=o.eb||!1}M(Zs,nr),Zs.prototype.g=function(){return new ei(this.l,this.j)},Zs.prototype.i=(function(o){return function(){return o}})({});function ei(o,c){Be.call(this),this.D=o,this.o=c,this.m=void 0,this.status=this.readyState=0,this.responseType=this.responseText=this.response=this.statusText="",this.onreadystatechange=null,this.u=new Headers,this.h=null,this.B="GET",this.A="",this.g=!1,this.v=this.j=this.l=null}M(ei,Be),n=ei.prototype,n.open=function(o,c){if(this.readyState!=0)throw this.abort(),Error("Error reopening a connection");this.B=o,this.A=c,this.readyState=1,ts(this)},n.send=function(o){if(this.readyState!=1)throw this.abort(),Error("need to call open() first. ");this.g=!0;const c={headers:this.u,method:this.B,credentials:this.m,cache:void 0};o&&(c.body=o),(this.D||u).fetch(new Request(this.A,c)).then(this.Sa.bind(this),this.ga.bind(this))},n.abort=function(){this.response=this.responseText="",this.u=new Headers,this.status=0,this.j&&this.j.cancel("Request was aborted.").catch(()=>{}),1<=this.readyState&&this.g&&this.readyState!=4&&(this.g=!1,es(this)),this.readyState=0},n.Sa=function(o){if(this.g&&(this.l=o,this.h||(this.status=this.l.status,this.statusText=this.l.statusText,this.h=o.headers,this.readyState=2,ts(this)),this.g&&(this.readyState=3,ts(this),this.g)))if(this.responseType==="arraybuffer")o.arrayBuffer().then(this.Qa.bind(this),this.ga.bind(this));else if(typeof u.ReadableStream<"u"&&"body"in o){if(this.j=o.body.getReader(),this.o){if(this.responseType)throw Error('responseType must be empty for "streamBinaryChunks" mode responses.');this.response=[]}else this.response=this.responseText="",this.v=new TextDecoder;cl(this)}else o.text().then(this.Ra.bind(this),this.ga.bind(this))};function cl(o){o.j.read().then(o.Pa.bind(o)).catch(o.ga.bind(o))}n.Pa=function(o){if(this.g){if(this.o&&o.value)this.response.push(o.value);else if(!this.o){var c=o.value?o.value:new Uint8Array(0);(c=this.v.decode(c,{stream:!o.done}))&&(this.response=this.responseText+=c)}o.done?es(this):ts(this),this.readyState==3&&cl(this)}},n.Ra=function(o){this.g&&(this.response=this.responseText=o,es(this))},n.Qa=function(o){this.g&&(this.response=o,es(this))},n.ga=function(){this.g&&es(this)};function es(o){o.readyState=4,o.l=null,o.j=null,o.v=null,ts(o)}n.setRequestHeader=function(o,c){this.u.append(o,c)},n.getResponseHeader=function(o){return this.h&&this.h.get(o.toLowerCase())||""},n.getAllResponseHeaders=function(){if(!this.h)return"";const o=[],c=this.h.entries();for(var h=c.next();!h.done;)h=h.value,o.push(h[0]+": "+h[1]),h=c.next();return o.join(`\r
`)};function ts(o){o.onreadystatechange&&o.onreadystatechange.call(o)}Object.defineProperty(ei.prototype,"withCredentials",{get:function(){return this.m==="include"},set:function(o){this.m=o?"include":"same-origin"}});function ul(o){let c="";return Ee(o,function(h,f){c+=f,c+=":",c+=h,c+=`\r
`}),c}function _o(o,c,h){e:{for(f in h){var f=!1;break e}f=!0}f||(h=ul(h),typeof o=="string"?h!=null&&encodeURIComponent(String(h)):be(o,c,h))}function Ce(o){Be.call(this),this.headers=new Map,this.o=o||null,this.h=!1,this.v=this.g=null,this.D="",this.m=0,this.l="",this.j=this.B=this.u=this.A=!1,this.I=null,this.H="",this.J=!1}M(Ce,Be);var Zd=/^https?$/i,ef=["POST","PUT"];n=Ce.prototype,n.Ha=function(o){this.J=o},n.ea=function(o,c,h,f){if(this.g)throw Error("[goog.net.XhrIo] Object is active with another request="+this.D+"; newUri="+o);c=c?c.toUpperCase():"GET",this.D=o,this.l="",this.m=0,this.A=!1,this.h=!0,this.g=this.o?this.o.g():F.g(),this.v=this.o?qr(this.o):qr(F),this.g.onreadystatechange=T(this.Ea,this);try{this.B=!0,this.g.open(c,String(o),!0),this.B=!1}catch(R){hl(this,R);return}if(o=h||"",h=new Map(this.headers),f)if(Object.getPrototypeOf(f)===Object.prototype)for(var A in f)h.set(A,f[A]);else if(typeof f.keys=="function"&&typeof f.get=="function")for(const R of f.keys())h.set(R,f.get(R));else throw Error("Unknown input type for opt_headers: "+String(f));f=Array.from(h.keys()).find(R=>R.toLowerCase()=="content-type"),A=u.FormData&&o instanceof u.FormData,!(0<=Array.prototype.indexOf.call(ef,c,void 0))||f||A||h.set("Content-Type","application/x-www-form-urlencoded;charset=utf-8");for(const[R,$]of h)this.g.setRequestHeader(R,$);this.H&&(this.g.responseType=this.H),"withCredentials"in this.g&&this.g.withCredentials!==this.J&&(this.g.withCredentials=this.J);try{ml(this),this.u=!0,this.g.send(o),this.u=!1}catch(R){hl(this,R)}};function hl(o,c){o.h=!1,o.g&&(o.j=!0,o.g.abort(),o.j=!1),o.l=c,o.m=5,dl(o),ti(o)}function dl(o){o.A||(o.A=!0,$e(o,"complete"),$e(o,"error"))}n.abort=function(o){this.g&&this.h&&(this.h=!1,this.j=!0,this.g.abort(),this.j=!1,this.m=o||7,$e(this,"complete"),$e(this,"abort"),ti(this))},n.N=function(){this.g&&(this.h&&(this.h=!1,this.j=!0,this.g.abort(),this.j=!1),ti(this,!0)),Ce.aa.N.call(this)},n.Ea=function(){this.s||(this.B||this.u||this.j?fl(this):this.bb())},n.bb=function(){fl(this)};function fl(o){if(o.h&&typeof a<"u"&&(!o.v[1]||Lt(o)!=4||o.Z()!=2)){if(o.u&&Lt(o)==4)zs(o.Ea,0,o);else if($e(o,"readystatechange"),Lt(o)==4){o.h=!1;try{const $=o.Z();e:switch($){case 200:case 201:case 202:case 204:case 206:case 304:case 1223:var c=!0;break e;default:c=!1}var h;if(!(h=c)){var f;if(f=$===0){var A=String(o.D).match(Dn)[1]||null;!A&&u.self&&u.self.location&&(A=u.self.location.protocol.slice(0,-1)),f=!Zd.test(A?A.toLowerCase():"")}h=f}if(h)$e(o,"complete"),$e(o,"success");else{o.m=6;try{var R=2<Lt(o)?o.g.statusText:""}catch{R=""}o.l=R+" ["+o.Z()+"]",dl(o)}}finally{ti(o)}}}}function ti(o,c){if(o.g){ml(o);const h=o.g,f=o.v[0]?()=>{}:null;o.g=null,o.v=null,c||$e(o,"ready");try{h.onreadystatechange=f}catch{}}}function ml(o){o.I&&(u.clearTimeout(o.I),o.I=null)}n.isActive=function(){return!!this.g};function Lt(o){return o.g?o.g.readyState:0}n.Z=function(){try{return 2<Lt(this)?this.g.status:-1}catch{return-1}},n.oa=function(){try{return this.g?this.g.responseText:""}catch{return""}},n.Oa=function(o){if(this.g){var c=this.g.responseText;return o&&c.indexOf(o)==0&&(c=c.substring(o.length)),At(c)}};function pl(o){try{if(!o.g)return null;if("response"in o.g)return o.g.response;switch(o.H){case"":case"text":return o.g.responseText;case"arraybuffer":if("mozResponseArrayBuffer"in o.g)return o.g.mozResponseArrayBuffer}return null}catch{return null}}function tf(o){const c={};o=(o.g&&2<=Lt(o)&&o.g.getAllResponseHeaders()||"").split(`\r
`);for(let f=0;f<o.length;f++){if(ee(o[f]))continue;var h=b(o[f]);const A=h[0];if(h=h[1],typeof h!="string")continue;h=h.trim();const R=c[A]||[];c[A]=R,R.push(h)}I(c,function(f){return f.join(", ")})}n.Ba=function(){return this.m},n.Ka=function(){return typeof this.l=="string"?this.l:String(this.l)};function ns(o,c,h){return h&&h.internalChannelParams&&h.internalChannelParams[o]||c}function gl(o){this.Aa=0,this.i=[],this.j=new rn,this.ia=this.qa=this.I=this.W=this.g=this.ya=this.D=this.H=this.m=this.S=this.o=null,this.Ya=this.U=0,this.Va=ns("failFast",!1,o),this.F=this.C=this.u=this.s=this.l=null,this.X=!0,this.za=this.T=-1,this.Y=this.v=this.B=0,this.Ta=ns("baseRetryDelayMs",5e3,o),this.cb=ns("retryDelaySeedMs",1e4,o),this.Wa=ns("forwardChannelMaxRetries",2,o),this.wa=ns("forwardChannelRequestTimeoutMs",2e4,o),this.pa=o&&o.xmlHttpFactory||void 0,this.Xa=o&&o.Tb||void 0,this.Ca=o&&o.useFetchStreams||!1,this.L=void 0,this.J=o&&o.supportsCrossDomainXhr||!1,this.K="",this.h=new _t(o&&o.concurrentRequestLimit),this.Da=new Xd,this.P=o&&o.fastHandshake||!1,this.O=o&&o.encodeInitMessageHeaders||!1,this.P&&this.O&&(this.O=!1),this.Ua=o&&o.Rb||!1,o&&o.xa&&this.j.xa(),o&&o.forceLongPolling&&(this.X=!1),this.ba=!this.P&&this.X&&o&&o.detectBufferingProxy||!1,this.ja=void 0,o&&o.longPollingTimeout&&0<o.longPollingTimeout&&(this.ja=o.longPollingTimeout),this.ca=void 0,this.R=0,this.M=!1,this.ka=this.A=null}n=gl.prototype,n.la=8,n.G=1,n.connect=function(o,c,h,f){qe(0),this.W=o,this.H=c||{},h&&f!==void 0&&(this.H.OSID=h,this.H.OAID=f),this.F=this.X,this.I=Al(this,null,this.W),ri(this)};function yo(o){if(_l(o),o.G==3){var c=o.U++,h=vt(o.I);if(be(h,"SID",o.K),be(h,"RID",c),be(h,"TYPE","terminate"),rs(o,h),c=new B(o,o.j,c),c.L=2,c.v=Ys(vt(h)),h=!1,u.navigator&&u.navigator.sendBeacon)try{h=u.navigator.sendBeacon(c.v.toString(),"")}catch{}!h&&u.Image&&(new Image().src=c.v,h=!0),h||(c.g=xl(c.j,null),c.g.ea(c.v)),c.F=Date.now(),J(c)}bl(o)}function ni(o){o.g&&(wo(o),o.g.cancel(),o.g=null)}function _l(o){ni(o),o.u&&(u.clearTimeout(o.u),o.u=null),si(o),o.h.cancel(),o.s&&(typeof o.s=="number"&&u.clearTimeout(o.s),o.s=null)}function ri(o){if(!ye(o.h)&&!o.s){o.s=!0;var c=o.Ga;Sn||Qn(),Xt||(Sn(),Xt=!0),Lr.add(c,o),o.B=0}}function nf(o,c){return Ve(o.h)>=o.h.j-(o.s?1:0)?!1:o.s?(o.i=c.D.concat(o.i),!0):o.G==1||o.G==2||o.B>=(o.Va?0:o.Wa)?!1:(o.s=nn(T(o.Ga,o,c),Il(o,o.B)),o.B++,!0)}n.Ga=function(o){if(this.s)if(this.s=null,this.G==1){if(!o){this.U=Math.floor(1e5*Math.random()),o=this.U++;const A=new B(this,this.j,o);let R=this.o;if(this.S&&(R?(R=p(R),E(R,this.S)):R=this.S),this.m!==null||this.O||(A.H=R,R=null),this.P)e:{for(var c=0,h=0;h<this.i.length;h++){t:{var f=this.i[h];if("__data__"in f.map&&(f=f.map.__data__,typeof f=="string")){f=f.length;break t}f=void 0}if(f===void 0)break;if(c+=f,4096<c){c=h;break e}if(c===4096||h===this.i.length-1){c=h+1;break e}}c=1e3}else c=1e3;c=vl(this,A,c),h=vt(this.I),be(h,"RID",o),be(h,"CVER",22),this.D&&be(h,"X-HTTP-Session-Id",this.D),rs(this,h),R&&(this.O?c="headers="+encodeURIComponent(String(ul(R)))+"&"+c:this.m&&_o(h,this.m,R)),yt(this.h,A),this.Ua&&be(h,"TYPE","init"),this.P?(be(h,"$req",c),be(h,"SID","null"),A.T=!0,z(A,h,null)):z(A,h,c),this.G=2}}else this.G==3&&(o?yl(this,o):this.i.length==0||ye(this.h)||yl(this))};function yl(o,c){var h;c?h=c.l:h=o.U++;const f=vt(o.I);be(f,"SID",o.K),be(f,"RID",h),be(f,"AID",o.T),rs(o,f),o.m&&o.o&&_o(f,o.m,o.o),h=new B(o,o.j,h,o.B+1),o.m===null&&(h.H=o.o),c&&(o.i=c.D.concat(o.i)),c=vl(o,h,1e3),h.I=Math.round(.5*o.wa)+Math.round(.5*o.wa*Math.random()),yt(o.h,h),z(h,f,c)}function rs(o,c){o.H&&Ee(o.H,function(h,f){be(c,f,h)}),o.l&&pt({},function(h,f){be(c,f,h)})}function vl(o,c,h){h=Math.min(o.i.length,h);var f=o.l?T(o.l.Na,o.l,o):null;e:{var A=o.i;let R=-1;for(;;){const $=["count="+h];R==-1?0<h?(R=A[0].g,$.push("ofs="+R)):R=0:$.push("ofs="+R);let Ie=!0;for(let Qe=0;Qe<h;Qe++){let _e=A[Qe].g;const Ze=A[Qe].map;if(_e-=R,0>_e)R=Math.max(0,A[Qe].g-100),Ie=!1;else try{Yd(Ze,$,"req"+_e+"_")}catch{f&&f(Ze)}}if(Ie){f=$.join("&");break e}}}return o=o.i.splice(0,h),c.D=o,f}function wl(o){if(!o.g&&!o.u){o.Y=1;var c=o.Fa;Sn||Qn(),Xt||(Sn(),Xt=!0),Lr.add(c,o),o.v=0}}function vo(o){return o.g||o.u||3<=o.v?!1:(o.Y++,o.u=nn(T(o.Fa,o),Il(o,o.v)),o.v++,!0)}n.Fa=function(){if(this.u=null,Tl(this),this.ba&&!(this.M||this.g==null||0>=this.R)){var o=2*this.R;this.j.info("BP detection timer enabled: "+o),this.A=nn(T(this.ab,this),o)}},n.ab=function(){this.A&&(this.A=null,this.j.info("BP detection timeout reached."),this.j.info("Buffering proxy detected and switch to long-polling!"),this.F=!1,this.M=!0,qe(10),ni(this),Tl(this))};function wo(o){o.A!=null&&(u.clearTimeout(o.A),o.A=null)}function Tl(o){o.g=new B(o,o.j,"rpc",o.Y),o.m===null&&(o.g.H=o.o),o.g.O=0;var c=vt(o.qa);be(c,"RID","rpc"),be(c,"SID",o.K),be(c,"AID",o.T),be(c,"CI",o.F?"0":"1"),!o.F&&o.ja&&be(c,"TO",o.ja),be(c,"TYPE","xmlhttp"),rs(o,c),o.m&&o.o&&_o(c,o.m,o.o),o.L&&(o.g.I=o.L);var h=o.g;o=o.ia,h.L=1,h.v=Ys(vt(c)),h.m=null,h.P=!0,ie(h,o)}n.Za=function(){this.C!=null&&(this.C=null,ni(this),vo(this),qe(19))};function si(o){o.C!=null&&(u.clearTimeout(o.C),o.C=null)}function El(o,c){var h=null;if(o.g==c){si(o),wo(o),o.g=null;var f=2}else if(at(o.h,c))h=c.D,ir(o.h,c),f=1;else return;if(o.G!=0){if(c.o)if(f==1){h=c.m?c.m.length:0,c=Date.now()-c.F;var A=o.B;f=Vn(),$e(f,new Kr(f,h)),ri(o)}else wl(o);else if(A=c.s,A==3||A==0&&0<c.X||!(f==1&&nf(o,c)||f==2&&vo(o)))switch(h&&0<h.length&&(c=o.h,c.i=c.i.concat(h)),A){case 1:Mn(o,5);break;case 4:Mn(o,10);break;case 3:Mn(o,6);break;default:Mn(o,2)}}}function Il(o,c){let h=o.Ta+Math.floor(Math.random()*o.cb);return o.isActive()||(h*=2),h*c}function Mn(o,c){if(o.j.info("Error code "+c),c==2){var h=T(o.fb,o),f=o.Xa;const A=!f;f=new Mt(f||"//www.google.com/images/cleardot.gif"),u.location&&u.location.protocol=="http"||On(f,"https"),Ys(f),A?Qd(f.toString(),h):Jd(f.toString(),h)}else qe(2);o.G=0,o.l&&o.l.sa(c),bl(o),_l(o)}n.fb=function(o){o?(this.j.info("Successfully pinged google.com"),qe(2)):(this.j.info("Failed to ping google.com"),qe(1))};function bl(o){if(o.G=0,o.ka=[],o.l){const c=Qr(o.h);(c.length!=0||o.i.length!=0)&&(j(o.ka,c),j(o.ka,o.i),o.h.i.length=0,W(o.i),o.i.length=0),o.l.ra()}}function Al(o,c,h){var f=h instanceof Mt?vt(h):new Mt(h);if(f.g!="")c&&(f.g=c+"."+f.g),Xs(f,f.s);else{var A=u.location;f=A.protocol,c=c?c+"."+A.hostname:A.hostname,A=+A.port;var R=new Mt(null);f&&On(R,f),c&&(R.g=c),A&&Xs(R,A),h&&(R.l=h),f=R}return h=o.D,c=o.ya,h&&c&&be(f,h,c),be(f,"VER",o.la),rs(o,f),f}function xl(o,c,h){if(c&&!o.J)throw Error("Can't create secondary domain capable XhrIo object.");return c=o.Ca&&!o.pa?new Ce(new Zs({eb:h})):new Ce(o.pa),c.Ha(o.J),c}n.isActive=function(){return!!this.l&&this.l.isActive(this)};function Sl(){}n=Sl.prototype,n.ua=function(){},n.ta=function(){},n.sa=function(){},n.ra=function(){},n.isActive=function(){return!0},n.Na=function(){};function ii(){}ii.prototype.g=function(o,c){return new ht(o,c)};function ht(o,c){Be.call(this),this.g=new gl(c),this.l=o,this.h=c&&c.messageUrlParams||null,o=c&&c.messageHeaders||null,c&&c.clientProtocolHeaderRequired&&(o?o["X-Client-Protocol"]="webchannel":o={"X-Client-Protocol":"webchannel"}),this.g.o=o,o=c&&c.initMessageHeaders||null,c&&c.messageContentType&&(o?o["X-WebChannel-Content-Type"]=c.messageContentType:o={"X-WebChannel-Content-Type":c.messageContentType}),c&&c.va&&(o?o["X-WebChannel-Client-Profile"]=c.va:o={"X-WebChannel-Client-Profile":c.va}),this.g.S=o,(o=c&&c.Sb)&&!ee(o)&&(this.g.m=o),this.v=c&&c.supportsCrossDomainXhr||!1,this.u=c&&c.sendRawJson||!1,(c=c&&c.httpSessionIdParam)&&!ee(c)&&(this.g.D=c,o=this.h,o!==null&&c in o&&(o=this.h,c in o&&delete o[c])),this.j=new ar(this)}M(ht,Be),ht.prototype.m=function(){this.g.l=this.j,this.v&&(this.g.J=!0),this.g.connect(this.l,this.h||void 0)},ht.prototype.close=function(){yo(this.g)},ht.prototype.o=function(o){var c=this.g;if(typeof o=="string"){var h={};h.__data__=o,o=h}else this.u&&(h={},h.__data__=Nn(o),o=h);c.i.push(new Ke(c.Ya++,o)),c.G==3&&ri(c)},ht.prototype.N=function(){this.g.l=null,delete this.j,yo(this.g),delete this.g,ht.aa.N.call(this)};function Rl(o){rr.call(this),o.__headers__&&(this.headers=o.__headers__,this.statusCode=o.__status__,delete o.__headers__,delete o.__status__);var c=o.__sm__;if(c){e:{for(const h in c){o=h;break e}o=void 0}(this.i=o)&&(o=this.i,c=c!==null&&o in c?c[o]:void 0),this.data=c}else this.data=o}M(Rl,rr);function Pl(){sr.call(this),this.status=1}M(Pl,sr);function ar(o){this.g=o}M(ar,Sl),ar.prototype.ua=function(){$e(this.g,"a")},ar.prototype.ta=function(o){$e(this.g,new Rl(o))},ar.prototype.sa=function(o){$e(this.g,new Pl)},ar.prototype.ra=function(){$e(this.g,"b")},ii.prototype.createWebChannel=ii.prototype.g,ht.prototype.send=ht.prototype.o,ht.prototype.open=ht.prototype.m,ht.prototype.close=ht.prototype.close,lh=function(){return new ii},ah=function(){return Vn()},oh=xt,Ho={mb:0,pb:1,qb:2,Jb:3,Ob:4,Lb:5,Mb:6,Kb:7,Ib:8,Nb:9,PROXY:10,NOPROXY:11,Gb:12,Cb:13,Db:14,Bb:15,Eb:16,Fb:17,ib:18,hb:19,jb:20},V.NO_ERROR=0,V.TIMEOUT=8,V.HTTP_ERROR=6,vi=V,O.COMPLETE="complete",ih=O,zr.EventType=en,en.OPEN="a",en.CLOSE="b",en.ERROR="c",en.MESSAGE="d",Be.prototype.listen=Be.prototype.K,ss=zr,Ce.prototype.listenOnce=Ce.prototype.L,Ce.prototype.getLastError=Ce.prototype.Ka,Ce.prototype.getLastErrorCode=Ce.prototype.Ba,Ce.prototype.getStatus=Ce.prototype.Z,Ce.prototype.getResponseJson=Ce.prototype.Oa,Ce.prototype.getResponseText=Ce.prototype.oa,Ce.prototype.send=Ce.prototype.ea,Ce.prototype.setWithCredentials=Ce.prototype.Ha,sh=Ce}).apply(typeof li<"u"?li:typeof self<"u"?self:typeof window<"u"?window:{});const ic="@firebase/firestore",oc="4.8.0";/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class nt{constructor(e){this.uid=e}isAuthenticated(){return this.uid!=null}toKey(){return this.isAuthenticated()?"uid:"+this.uid:"anonymous-user"}isEqual(e){return e.uid===this.uid}}nt.UNAUTHENTICATED=new nt(null),nt.GOOGLE_CREDENTIALS=new nt("google-credentials-uid"),nt.FIRST_PARTY=new nt("first-party-uid"),nt.MOCK_USER=new nt("mock-user");/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Nr="11.10.0";/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const zn=new ca("@firebase/firestore");function ur(){return zn.logLevel}function G(n,...e){if(zn.logLevel<=fe.DEBUG){const t=e.map(Ta);zn.debug(`Firestore (${Nr}): ${n}`,...t)}}function Kt(n,...e){if(zn.logLevel<=fe.ERROR){const t=e.map(Ta);zn.error(`Firestore (${Nr}): ${n}`,...t)}}function yn(n,...e){if(zn.logLevel<=fe.WARN){const t=e.map(Ta);zn.warn(`Firestore (${Nr}): ${n}`,...t)}}function Ta(n){if(typeof n=="string")return n;try{/**
* @license
* Copyright 2020 Google LLC
*
* Licensed under the Apache License, Version 2.0 (the "License");
* you may not use this file except in compliance with the License.
* You may obtain a copy of the License at
*
*   http://www.apache.org/licenses/LICENSE-2.0
*
* Unless required by applicable law or agreed to in writing, software
* distributed under the License is distributed on an "AS IS" BASIS,
* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
* See the License for the specific language governing permissions and
* limitations under the License.
*/return(function(t){return JSON.stringify(t)})(n)}catch{return n}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Y(n,e,t){let r="Unexpected state";typeof e=="string"?r=e:t=e,ch(n,r,t)}function ch(n,e,t){let r=`FIRESTORE (${Nr}) INTERNAL ASSERTION FAILED: ${e} (ID: ${n.toString(16)})`;if(t!==void 0)try{r+=" CONTEXT: "+JSON.stringify(t)}catch{r+=" CONTEXT: "+t}throw Kt(r),new Error(r)}function ge(n,e,t,r){let s="Unexpected state";typeof t=="string"?s=t:r=t,n||ch(e,s,r)}function se(n,e){return n}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const N={OK:"ok",CANCELLED:"cancelled",UNKNOWN:"unknown",INVALID_ARGUMENT:"invalid-argument",DEADLINE_EXCEEDED:"deadline-exceeded",NOT_FOUND:"not-found",ALREADY_EXISTS:"already-exists",PERMISSION_DENIED:"permission-denied",UNAUTHENTICATED:"unauthenticated",RESOURCE_EXHAUSTED:"resource-exhausted",FAILED_PRECONDITION:"failed-precondition",ABORTED:"aborted",OUT_OF_RANGE:"out-of-range",UNIMPLEMENTED:"unimplemented",INTERNAL:"internal",UNAVAILABLE:"unavailable",DATA_LOSS:"data-loss"};class K extends Jt{constructor(e,t){super(e,t),this.code=e,this.message=t,this.toString=()=>`${this.name}: [code=${this.code}]: ${this.message}`}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class qt{constructor(){this.promise=new Promise(((e,t)=>{this.resolve=e,this.reject=t}))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class uh{constructor(e,t){this.user=t,this.type="OAuth",this.headers=new Map,this.headers.set("Authorization",`Bearer ${e}`)}}class Wg{getToken(){return Promise.resolve(null)}invalidateToken(){}start(e,t){e.enqueueRetryable((()=>t(nt.UNAUTHENTICATED)))}shutdown(){}}class Hg{constructor(e){this.token=e,this.changeListener=null}getToken(){return Promise.resolve(this.token)}invalidateToken(){}start(e,t){this.changeListener=t,e.enqueueRetryable((()=>t(this.token.user)))}shutdown(){this.changeListener=null}}class Gg{constructor(e){this.t=e,this.currentUser=nt.UNAUTHENTICATED,this.i=0,this.forceRefresh=!1,this.auth=null}start(e,t){ge(this.o===void 0,42304);let r=this.i;const s=l=>this.i!==r?(r=this.i,t(l)):Promise.resolve();let i=new qt;this.o=()=>{this.i++,this.currentUser=this.u(),i.resolve(),i=new qt,e.enqueueRetryable((()=>s(this.currentUser)))};const a=()=>{const l=i;e.enqueueRetryable((async()=>{await l.promise,await s(this.currentUser)}))},u=l=>{G("FirebaseAuthCredentialsProvider","Auth detected"),this.auth=l,this.o&&(this.auth.addAuthTokenListener(this.o),a())};this.t.onInit((l=>u(l))),setTimeout((()=>{if(!this.auth){const l=this.t.getImmediate({optional:!0});l?u(l):(G("FirebaseAuthCredentialsProvider","Auth not yet detected"),i.resolve(),i=new qt)}}),0),a()}getToken(){const e=this.i,t=this.forceRefresh;return this.forceRefresh=!1,this.auth?this.auth.getToken(t).then((r=>this.i!==e?(G("FirebaseAuthCredentialsProvider","getToken aborted due to token change."),this.getToken()):r?(ge(typeof r.accessToken=="string",31837,{l:r}),new uh(r.accessToken,this.currentUser)):null)):Promise.resolve(null)}invalidateToken(){this.forceRefresh=!0}shutdown(){this.auth&&this.o&&this.auth.removeAuthTokenListener(this.o),this.o=void 0}u(){const e=this.auth&&this.auth.getUid();return ge(e===null||typeof e=="string",2055,{h:e}),new nt(e)}}class Kg{constructor(e,t,r){this.P=e,this.T=t,this.I=r,this.type="FirstParty",this.user=nt.FIRST_PARTY,this.A=new Map}R(){return this.I?this.I():null}get headers(){this.A.set("X-Goog-AuthUser",this.P);const e=this.R();return e&&this.A.set("Authorization",e),this.T&&this.A.set("X-Goog-Iam-Authorization-Token",this.T),this.A}}class Qg{constructor(e,t,r){this.P=e,this.T=t,this.I=r}getToken(){return Promise.resolve(new Kg(this.P,this.T,this.I))}start(e,t){e.enqueueRetryable((()=>t(nt.FIRST_PARTY)))}shutdown(){}invalidateToken(){}}class ac{constructor(e){this.value=e,this.type="AppCheck",this.headers=new Map,e&&e.length>0&&this.headers.set("x-firebase-appcheck",this.value)}}class Jg{constructor(e,t){this.V=t,this.forceRefresh=!1,this.appCheck=null,this.m=null,this.p=null,gt(e)&&e.settings.appCheckToken&&(this.p=e.settings.appCheckToken)}start(e,t){ge(this.o===void 0,3512);const r=i=>{i.error!=null&&G("FirebaseAppCheckTokenProvider",`Error getting App Check token; using placeholder token instead. Error: ${i.error.message}`);const a=i.token!==this.m;return this.m=i.token,G("FirebaseAppCheckTokenProvider",`Received ${a?"new":"existing"} token.`),a?t(i.token):Promise.resolve()};this.o=i=>{e.enqueueRetryable((()=>r(i)))};const s=i=>{G("FirebaseAppCheckTokenProvider","AppCheck detected"),this.appCheck=i,this.o&&this.appCheck.addTokenListener(this.o)};this.V.onInit((i=>s(i))),setTimeout((()=>{if(!this.appCheck){const i=this.V.getImmediate({optional:!0});i?s(i):G("FirebaseAppCheckTokenProvider","AppCheck not yet detected")}}),0)}getToken(){if(this.p)return Promise.resolve(new ac(this.p));const e=this.forceRefresh;return this.forceRefresh=!1,this.appCheck?this.appCheck.getToken(e).then((t=>t?(ge(typeof t.token=="string",44558,{tokenResult:t}),this.m=t.token,new ac(t.token)):null)):Promise.resolve(null)}invalidateToken(){this.forceRefresh=!0}shutdown(){this.appCheck&&this.o&&this.appCheck.removeTokenListener(this.o),this.o=void 0}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Xg(n){const e=typeof self<"u"&&(self.crypto||self.msCrypto),t=new Uint8Array(n);if(e&&typeof e.getRandomValues=="function")e.getRandomValues(t);else for(let r=0;r<n;r++)t[r]=Math.floor(256*Math.random());return t}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function hh(){return new TextEncoder}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ea{static newId(){const e="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",t=62*Math.floor(4.129032258064516);let r="";for(;r.length<20;){const s=Xg(40);for(let i=0;i<s.length;++i)r.length<20&&s[i]<t&&(r+=e.charAt(s[i]%62))}return r}}function he(n,e){return n<e?-1:n>e?1:0}function Go(n,e){let t=0;for(;t<n.length&&t<e.length;){const r=n.codePointAt(t),s=e.codePointAt(t);if(r!==s){if(r<128&&s<128)return he(r,s);{const i=hh(),a=Yg(i.encode(lc(n,t)),i.encode(lc(e,t)));return a!==0?a:he(r,s)}}t+=r>65535?2:1}return he(n.length,e.length)}function lc(n,e){return n.codePointAt(e)>65535?n.substring(e,e+2):n.substring(e,e+1)}function Yg(n,e){for(let t=0;t<n.length&&t<e.length;++t)if(n[t]!==e[t])return he(n[t],e[t]);return he(n.length,e.length)}function br(n,e,t){return n.length===e.length&&n.every(((r,s)=>t(r,e[s])))}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const cc="__name__";class Rt{constructor(e,t,r){t===void 0?t=0:t>e.length&&Y(637,{offset:t,range:e.length}),r===void 0?r=e.length-t:r>e.length-t&&Y(1746,{length:r,range:e.length-t}),this.segments=e,this.offset=t,this.len=r}get length(){return this.len}isEqual(e){return Rt.comparator(this,e)===0}child(e){const t=this.segments.slice(this.offset,this.limit());return e instanceof Rt?e.forEach((r=>{t.push(r)})):t.push(e),this.construct(t)}limit(){return this.offset+this.length}popFirst(e){return e=e===void 0?1:e,this.construct(this.segments,this.offset+e,this.length-e)}popLast(){return this.construct(this.segments,this.offset,this.length-1)}firstSegment(){return this.segments[this.offset]}lastSegment(){return this.get(this.length-1)}get(e){return this.segments[this.offset+e]}isEmpty(){return this.length===0}isPrefixOf(e){if(e.length<this.length)return!1;for(let t=0;t<this.length;t++)if(this.get(t)!==e.get(t))return!1;return!0}isImmediateParentOf(e){if(this.length+1!==e.length)return!1;for(let t=0;t<this.length;t++)if(this.get(t)!==e.get(t))return!1;return!0}forEach(e){for(let t=this.offset,r=this.limit();t<r;t++)e(this.segments[t])}toArray(){return this.segments.slice(this.offset,this.limit())}static comparator(e,t){const r=Math.min(e.length,t.length);for(let s=0;s<r;s++){const i=Rt.compareSegments(e.get(s),t.get(s));if(i!==0)return i}return he(e.length,t.length)}static compareSegments(e,t){const r=Rt.isNumericId(e),s=Rt.isNumericId(t);return r&&!s?-1:!r&&s?1:r&&s?Rt.extractNumericId(e).compare(Rt.extractNumericId(t)):Go(e,t)}static isNumericId(e){return e.startsWith("__id")&&e.endsWith("__")}static extractNumericId(e){return gn.fromString(e.substring(4,e.length-2))}}class Se extends Rt{construct(e,t,r){return new Se(e,t,r)}canonicalString(){return this.toArray().join("/")}toString(){return this.canonicalString()}toUriEncodedString(){return this.toArray().map(encodeURIComponent).join("/")}static fromString(...e){const t=[];for(const r of e){if(r.indexOf("//")>=0)throw new K(N.INVALID_ARGUMENT,`Invalid segment (${r}). Paths must not contain // in them.`);t.push(...r.split("/").filter((s=>s.length>0)))}return new Se(t)}static emptyPath(){return new Se([])}}const Zg=/^[_a-zA-Z][_a-zA-Z0-9]*$/;class Xe extends Rt{construct(e,t,r){return new Xe(e,t,r)}static isValidIdentifier(e){return Zg.test(e)}canonicalString(){return this.toArray().map((e=>(e=e.replace(/\\/g,"\\\\").replace(/`/g,"\\`"),Xe.isValidIdentifier(e)||(e="`"+e+"`"),e))).join(".")}toString(){return this.canonicalString()}isKeyField(){return this.length===1&&this.get(0)===cc}static keyField(){return new Xe([cc])}static fromServerFormat(e){const t=[];let r="",s=0;const i=()=>{if(r.length===0)throw new K(N.INVALID_ARGUMENT,`Invalid field path (${e}). Paths must not be empty, begin with '.', end with '.', or contain '..'`);t.push(r),r=""};let a=!1;for(;s<e.length;){const u=e[s];if(u==="\\"){if(s+1===e.length)throw new K(N.INVALID_ARGUMENT,"Path has trailing escape character: "+e);const l=e[s+1];if(l!=="\\"&&l!=="."&&l!=="`")throw new K(N.INVALID_ARGUMENT,"Path has invalid escape sequence: "+e);r+=l,s+=2}else u==="`"?(a=!a,s++):u!=="."||a?(r+=u,s++):(i(),s++)}if(i(),a)throw new K(N.INVALID_ARGUMENT,"Unterminated ` in path: "+e);return new Xe(t)}static emptyPath(){return new Xe([])}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Z{constructor(e){this.path=e}static fromPath(e){return new Z(Se.fromString(e))}static fromName(e){return new Z(Se.fromString(e).popFirst(5))}static empty(){return new Z(Se.emptyPath())}get collectionGroup(){return this.path.popLast().lastSegment()}hasCollectionId(e){return this.path.length>=2&&this.path.get(this.path.length-2)===e}getCollectionGroup(){return this.path.get(this.path.length-2)}getCollectionPath(){return this.path.popLast()}isEqual(e){return e!==null&&Se.comparator(this.path,e.path)===0}toString(){return this.path.toString()}static comparator(e,t){return Se.comparator(e.path,t.path)}static isDocumentKey(e){return e.length%2==0}static fromSegments(e){return new Z(new Se(e.slice()))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function e_(n,e,t){if(!t)throw new K(N.INVALID_ARGUMENT,`Function ${n}() cannot be called with an empty ${e}.`)}function t_(n,e,t,r){if(e===!0&&r===!0)throw new K(N.INVALID_ARGUMENT,`${n} and ${t} cannot be used together.`)}function uc(n){if(!Z.isDocumentKey(n))throw new K(N.INVALID_ARGUMENT,`Invalid document reference. Document references must have an even number of segments, but ${n} has ${n.length}.`)}function dh(n){return typeof n=="object"&&n!==null&&(Object.getPrototypeOf(n)===Object.prototype||Object.getPrototypeOf(n)===null)}function Ia(n){if(n===void 0)return"undefined";if(n===null)return"null";if(typeof n=="string")return n.length>20&&(n=`${n.substring(0,20)}...`),JSON.stringify(n);if(typeof n=="number"||typeof n=="boolean")return""+n;if(typeof n=="object"){if(n instanceof Array)return"an array";{const e=(function(r){return r.constructor?r.constructor.name:null})(n);return e?`a custom ${e} object`:"an object"}}return typeof n=="function"?"a function":Y(12329,{type:typeof n})}function Et(n,e){if("_delegate"in n&&(n=n._delegate),!(n instanceof e)){if(e.name===n.constructor.name)throw new K(N.INVALID_ARGUMENT,"Type does not match the expected instance. Did you pass a reference from a different Firestore SDK?");{const t=Ia(n);throw new K(N.INVALID_ARGUMENT,`Expected type '${e.name}', but it was: ${t}`)}}return n}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Le(n,e){const t={typeString:n};return e&&(t.value=e),t}function ks(n,e){if(!dh(n))throw new K(N.INVALID_ARGUMENT,"JSON must be an object");let t;for(const r in e)if(e[r]){const s=e[r].typeString,i="value"in e[r]?{value:e[r].value}:void 0;if(!(r in n)){t=`JSON missing required field: '${r}'`;break}const a=n[r];if(s&&typeof a!==s){t=`JSON field '${r}' must be a ${s}.`;break}if(i!==void 0&&a!==i.value){t=`Expected '${r}' field to equal '${i.value}'`;break}}if(t)throw new K(N.INVALID_ARGUMENT,t);return!0}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const hc=-62135596800,dc=1e6;class Re{static now(){return Re.fromMillis(Date.now())}static fromDate(e){return Re.fromMillis(e.getTime())}static fromMillis(e){const t=Math.floor(e/1e3),r=Math.floor((e-1e3*t)*dc);return new Re(t,r)}constructor(e,t){if(this.seconds=e,this.nanoseconds=t,t<0)throw new K(N.INVALID_ARGUMENT,"Timestamp nanoseconds out of range: "+t);if(t>=1e9)throw new K(N.INVALID_ARGUMENT,"Timestamp nanoseconds out of range: "+t);if(e<hc)throw new K(N.INVALID_ARGUMENT,"Timestamp seconds out of range: "+e);if(e>=253402300800)throw new K(N.INVALID_ARGUMENT,"Timestamp seconds out of range: "+e)}toDate(){return new Date(this.toMillis())}toMillis(){return 1e3*this.seconds+this.nanoseconds/dc}_compareTo(e){return this.seconds===e.seconds?he(this.nanoseconds,e.nanoseconds):he(this.seconds,e.seconds)}isEqual(e){return e.seconds===this.seconds&&e.nanoseconds===this.nanoseconds}toString(){return"Timestamp(seconds="+this.seconds+", nanoseconds="+this.nanoseconds+")"}toJSON(){return{type:Re._jsonSchemaVersion,seconds:this.seconds,nanoseconds:this.nanoseconds}}static fromJSON(e){if(ks(e,Re._jsonSchema))return new Re(e.seconds,e.nanoseconds)}valueOf(){const e=this.seconds-hc;return String(e).padStart(12,"0")+"."+String(this.nanoseconds).padStart(9,"0")}}Re._jsonSchemaVersion="firestore/timestamp/1.0",Re._jsonSchema={type:Le("string",Re._jsonSchemaVersion),seconds:Le("number"),nanoseconds:Le("number")};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ne{static fromTimestamp(e){return new ne(e)}static min(){return new ne(new Re(0,0))}static max(){return new ne(new Re(253402300799,999999999))}constructor(e){this.timestamp=e}compareTo(e){return this.timestamp._compareTo(e.timestamp)}isEqual(e){return this.timestamp.isEqual(e.timestamp)}toMicroseconds(){return 1e6*this.timestamp.seconds+this.timestamp.nanoseconds/1e3}toString(){return"SnapshotVersion("+this.timestamp.toString()+")"}toTimestamp(){return this.timestamp}}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const _s=-1;function n_(n,e){const t=n.toTimestamp().seconds,r=n.toTimestamp().nanoseconds+1,s=ne.fromTimestamp(r===1e9?new Re(t+1,0):new Re(t,r));return new vn(s,Z.empty(),e)}function r_(n){return new vn(n.readTime,n.key,_s)}class vn{constructor(e,t,r){this.readTime=e,this.documentKey=t,this.largestBatchId=r}static min(){return new vn(ne.min(),Z.empty(),_s)}static max(){return new vn(ne.max(),Z.empty(),_s)}}function s_(n,e){let t=n.readTime.compareTo(e.readTime);return t!==0?t:(t=Z.comparator(n.documentKey,e.documentKey),t!==0?t:he(n.largestBatchId,e.largestBatchId))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const i_="The current tab is not in the required state to perform this operation. It might be necessary to refresh the browser tab.";class o_{constructor(){this.onCommittedListeners=[]}addOnCommittedListener(e){this.onCommittedListeners.push(e)}raiseOnCommittedEvent(){this.onCommittedListeners.forEach((e=>e()))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Vr(n){if(n.code!==N.FAILED_PRECONDITION||n.message!==i_)throw n;G("LocalStore","Unexpectedly lost primary lease")}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class k{constructor(e){this.nextCallback=null,this.catchCallback=null,this.result=void 0,this.error=void 0,this.isDone=!1,this.callbackAttached=!1,e((t=>{this.isDone=!0,this.result=t,this.nextCallback&&this.nextCallback(t)}),(t=>{this.isDone=!0,this.error=t,this.catchCallback&&this.catchCallback(t)}))}catch(e){return this.next(void 0,e)}next(e,t){return this.callbackAttached&&Y(59440),this.callbackAttached=!0,this.isDone?this.error?this.wrapFailure(t,this.error):this.wrapSuccess(e,this.result):new k(((r,s)=>{this.nextCallback=i=>{this.wrapSuccess(e,i).next(r,s)},this.catchCallback=i=>{this.wrapFailure(t,i).next(r,s)}}))}toPromise(){return new Promise(((e,t)=>{this.next(e,t)}))}wrapUserFunction(e){try{const t=e();return t instanceof k?t:k.resolve(t)}catch(t){return k.reject(t)}}wrapSuccess(e,t){return e?this.wrapUserFunction((()=>e(t))):k.resolve(t)}wrapFailure(e,t){return e?this.wrapUserFunction((()=>e(t))):k.reject(t)}static resolve(e){return new k(((t,r)=>{t(e)}))}static reject(e){return new k(((t,r)=>{r(e)}))}static waitFor(e){return new k(((t,r)=>{let s=0,i=0,a=!1;e.forEach((u=>{++s,u.next((()=>{++i,a&&i===s&&t()}),(l=>r(l)))})),a=!0,i===s&&t()}))}static or(e){let t=k.resolve(!1);for(const r of e)t=t.next((s=>s?k.resolve(s):r()));return t}static forEach(e,t){const r=[];return e.forEach(((s,i)=>{r.push(t.call(this,s,i))})),this.waitFor(r)}static mapArray(e,t){return new k(((r,s)=>{const i=e.length,a=new Array(i);let u=0;for(let l=0;l<i;l++){const d=l;t(e[d]).next((m=>{a[d]=m,++u,u===i&&r(a)}),(m=>s(m)))}}))}static doWhile(e,t){return new k(((r,s)=>{const i=()=>{e()===!0?t().next((()=>{i()}),s):r()};i()}))}}function a_(n){const e=n.match(/Android ([\d.]+)/i),t=e?e[1].split(".").slice(0,2).join("."):"-1";return Number(t)}function Dr(n){return n.name==="IndexedDbTransactionError"}/**
 * @license
 * Copyright 2018 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Xi{constructor(e,t){this.previousValue=e,t&&(t.sequenceNumberHandler=r=>this._e(r),this.ae=r=>t.writeSequenceNumber(r))}_e(e){return this.previousValue=Math.max(e,this.previousValue),this.previousValue}next(){const e=++this.previousValue;return this.ae&&this.ae(e),e}}Xi.ue=-1;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ba=-1;function Ns(n){return n==null}function Di(n){return n===0&&1/n==-1/0}function l_(n){return typeof n=="number"&&Number.isInteger(n)&&!Di(n)&&n<=Number.MAX_SAFE_INTEGER&&n>=Number.MIN_SAFE_INTEGER}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const fh="";function c_(n){let e="";for(let t=0;t<n.length;t++)e.length>0&&(e=fc(e)),e=u_(n.get(t),e);return fc(e)}function u_(n,e){let t=e;const r=n.length;for(let s=0;s<r;s++){const i=n.charAt(s);switch(i){case"\0":t+="";break;case fh:t+="";break;default:t+=i}}return t}function fc(n){return n+fh+""}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function mc(n){let e=0;for(const t in n)Object.prototype.hasOwnProperty.call(n,t)&&e++;return e}function An(n,e){for(const t in n)Object.prototype.hasOwnProperty.call(n,t)&&e(t,n[t])}function mh(n){for(const e in n)if(Object.prototype.hasOwnProperty.call(n,e))return!1;return!0}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Pe{constructor(e,t){this.comparator=e,this.root=t||Je.EMPTY}insert(e,t){return new Pe(this.comparator,this.root.insert(e,t,this.comparator).copy(null,null,Je.BLACK,null,null))}remove(e){return new Pe(this.comparator,this.root.remove(e,this.comparator).copy(null,null,Je.BLACK,null,null))}get(e){let t=this.root;for(;!t.isEmpty();){const r=this.comparator(e,t.key);if(r===0)return t.value;r<0?t=t.left:r>0&&(t=t.right)}return null}indexOf(e){let t=0,r=this.root;for(;!r.isEmpty();){const s=this.comparator(e,r.key);if(s===0)return t+r.left.size;s<0?r=r.left:(t+=r.left.size+1,r=r.right)}return-1}isEmpty(){return this.root.isEmpty()}get size(){return this.root.size}minKey(){return this.root.minKey()}maxKey(){return this.root.maxKey()}inorderTraversal(e){return this.root.inorderTraversal(e)}forEach(e){this.inorderTraversal(((t,r)=>(e(t,r),!1)))}toString(){const e=[];return this.inorderTraversal(((t,r)=>(e.push(`${t}:${r}`),!1))),`{${e.join(", ")}}`}reverseTraversal(e){return this.root.reverseTraversal(e)}getIterator(){return new ci(this.root,null,this.comparator,!1)}getIteratorFrom(e){return new ci(this.root,e,this.comparator,!1)}getReverseIterator(){return new ci(this.root,null,this.comparator,!0)}getReverseIteratorFrom(e){return new ci(this.root,e,this.comparator,!0)}}class ci{constructor(e,t,r,s){this.isReverse=s,this.nodeStack=[];let i=1;for(;!e.isEmpty();)if(i=t?r(e.key,t):1,t&&s&&(i*=-1),i<0)e=this.isReverse?e.left:e.right;else{if(i===0){this.nodeStack.push(e);break}this.nodeStack.push(e),e=this.isReverse?e.right:e.left}}getNext(){let e=this.nodeStack.pop();const t={key:e.key,value:e.value};if(this.isReverse)for(e=e.left;!e.isEmpty();)this.nodeStack.push(e),e=e.right;else for(e=e.right;!e.isEmpty();)this.nodeStack.push(e),e=e.left;return t}hasNext(){return this.nodeStack.length>0}peek(){if(this.nodeStack.length===0)return null;const e=this.nodeStack[this.nodeStack.length-1];return{key:e.key,value:e.value}}}class Je{constructor(e,t,r,s,i){this.key=e,this.value=t,this.color=r??Je.RED,this.left=s??Je.EMPTY,this.right=i??Je.EMPTY,this.size=this.left.size+1+this.right.size}copy(e,t,r,s,i){return new Je(e??this.key,t??this.value,r??this.color,s??this.left,i??this.right)}isEmpty(){return!1}inorderTraversal(e){return this.left.inorderTraversal(e)||e(this.key,this.value)||this.right.inorderTraversal(e)}reverseTraversal(e){return this.right.reverseTraversal(e)||e(this.key,this.value)||this.left.reverseTraversal(e)}min(){return this.left.isEmpty()?this:this.left.min()}minKey(){return this.min().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(e,t,r){let s=this;const i=r(e,s.key);return s=i<0?s.copy(null,null,null,s.left.insert(e,t,r),null):i===0?s.copy(null,t,null,null,null):s.copy(null,null,null,null,s.right.insert(e,t,r)),s.fixUp()}removeMin(){if(this.left.isEmpty())return Je.EMPTY;let e=this;return e.left.isRed()||e.left.left.isRed()||(e=e.moveRedLeft()),e=e.copy(null,null,null,e.left.removeMin(),null),e.fixUp()}remove(e,t){let r,s=this;if(t(e,s.key)<0)s.left.isEmpty()||s.left.isRed()||s.left.left.isRed()||(s=s.moveRedLeft()),s=s.copy(null,null,null,s.left.remove(e,t),null);else{if(s.left.isRed()&&(s=s.rotateRight()),s.right.isEmpty()||s.right.isRed()||s.right.left.isRed()||(s=s.moveRedRight()),t(e,s.key)===0){if(s.right.isEmpty())return Je.EMPTY;r=s.right.min(),s=s.copy(r.key,r.value,null,null,s.right.removeMin())}s=s.copy(null,null,null,null,s.right.remove(e,t))}return s.fixUp()}isRed(){return this.color}fixUp(){let e=this;return e.right.isRed()&&!e.left.isRed()&&(e=e.rotateLeft()),e.left.isRed()&&e.left.left.isRed()&&(e=e.rotateRight()),e.left.isRed()&&e.right.isRed()&&(e=e.colorFlip()),e}moveRedLeft(){let e=this.colorFlip();return e.right.left.isRed()&&(e=e.copy(null,null,null,null,e.right.rotateRight()),e=e.rotateLeft(),e=e.colorFlip()),e}moveRedRight(){let e=this.colorFlip();return e.left.left.isRed()&&(e=e.rotateRight(),e=e.colorFlip()),e}rotateLeft(){const e=this.copy(null,null,Je.RED,null,this.right.left);return this.right.copy(null,null,this.color,e,null)}rotateRight(){const e=this.copy(null,null,Je.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,e)}colorFlip(){const e=this.left.copy(null,null,!this.left.color,null,null),t=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,e,t)}checkMaxDepth(){const e=this.check();return Math.pow(2,e)<=this.size+1}check(){if(this.isRed()&&this.left.isRed())throw Y(43730,{key:this.key,value:this.value});if(this.right.isRed())throw Y(14113,{key:this.key,value:this.value});const e=this.left.check();if(e!==this.right.check())throw Y(27949);return e+(this.isRed()?0:1)}}Je.EMPTY=null,Je.RED=!0,Je.BLACK=!1;Je.EMPTY=new class{constructor(){this.size=0}get key(){throw Y(57766)}get value(){throw Y(16141)}get color(){throw Y(16727)}get left(){throw Y(29726)}get right(){throw Y(36894)}copy(e,t,r,s,i){return this}insert(e,t,r){return new Je(e,t)}remove(e,t){return this}isEmpty(){return!0}inorderTraversal(e){return!1}reverseTraversal(e){return!1}minKey(){return null}maxKey(){return null}isRed(){return!1}checkMaxDepth(){return!0}check(){return 0}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Fe{constructor(e){this.comparator=e,this.data=new Pe(this.comparator)}has(e){return this.data.get(e)!==null}first(){return this.data.minKey()}last(){return this.data.maxKey()}get size(){return this.data.size}indexOf(e){return this.data.indexOf(e)}forEach(e){this.data.inorderTraversal(((t,r)=>(e(t),!1)))}forEachInRange(e,t){const r=this.data.getIteratorFrom(e[0]);for(;r.hasNext();){const s=r.getNext();if(this.comparator(s.key,e[1])>=0)return;t(s.key)}}forEachWhile(e,t){let r;for(r=t!==void 0?this.data.getIteratorFrom(t):this.data.getIterator();r.hasNext();)if(!e(r.getNext().key))return}firstAfterOrEqual(e){const t=this.data.getIteratorFrom(e);return t.hasNext()?t.getNext().key:null}getIterator(){return new pc(this.data.getIterator())}getIteratorFrom(e){return new pc(this.data.getIteratorFrom(e))}add(e){return this.copy(this.data.remove(e).insert(e,!0))}delete(e){return this.has(e)?this.copy(this.data.remove(e)):this}isEmpty(){return this.data.isEmpty()}unionWith(e){let t=this;return t.size<e.size&&(t=e,e=this),e.forEach((r=>{t=t.add(r)})),t}isEqual(e){if(!(e instanceof Fe)||this.size!==e.size)return!1;const t=this.data.getIterator(),r=e.data.getIterator();for(;t.hasNext();){const s=t.getNext().key,i=r.getNext().key;if(this.comparator(s,i)!==0)return!1}return!0}toArray(){const e=[];return this.forEach((t=>{e.push(t)})),e}toString(){const e=[];return this.forEach((t=>e.push(t))),"SortedSet("+e.toString()+")"}copy(e){const t=new Fe(this.comparator);return t.data=e,t}}class pc{constructor(e){this.iter=e}getNext(){return this.iter.getNext().key}hasNext(){return this.iter.hasNext()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ft{constructor(e){this.fields=e,e.sort(Xe.comparator)}static empty(){return new ft([])}unionWith(e){let t=new Fe(Xe.comparator);for(const r of this.fields)t=t.add(r);for(const r of e)t=t.add(r);return new ft(t.toArray())}covers(e){for(const t of this.fields)if(t.isPrefixOf(e))return!0;return!1}isEqual(e){return br(this.fields,e.fields,((t,r)=>t.isEqual(r)))}}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ph extends Error{constructor(){super(...arguments),this.name="Base64DecodeError"}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ye{constructor(e){this.binaryString=e}static fromBase64String(e){const t=(function(s){try{return atob(s)}catch(i){throw typeof DOMException<"u"&&i instanceof DOMException?new ph("Invalid base64 string: "+i):i}})(e);return new Ye(t)}static fromUint8Array(e){const t=(function(s){let i="";for(let a=0;a<s.length;++a)i+=String.fromCharCode(s[a]);return i})(e);return new Ye(t)}[Symbol.iterator](){let e=0;return{next:()=>e<this.binaryString.length?{value:this.binaryString.charCodeAt(e++),done:!1}:{value:void 0,done:!0}}}toBase64(){return(function(t){return btoa(t)})(this.binaryString)}toUint8Array(){return(function(t){const r=new Uint8Array(t.length);for(let s=0;s<t.length;s++)r[s]=t.charCodeAt(s);return r})(this.binaryString)}approximateByteSize(){return 2*this.binaryString.length}compareTo(e){return he(this.binaryString,e.binaryString)}isEqual(e){return this.binaryString===e.binaryString}}Ye.EMPTY_BYTE_STRING=new Ye("");const h_=new RegExp(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.(\d+))?Z$/);function wn(n){if(ge(!!n,39018),typeof n=="string"){let e=0;const t=h_.exec(n);if(ge(!!t,46558,{timestamp:n}),t[1]){let s=t[1];s=(s+"000000000").substr(0,9),e=Number(s)}const r=new Date(n);return{seconds:Math.floor(r.getTime()/1e3),nanos:e}}return{seconds:De(n.seconds),nanos:De(n.nanos)}}function De(n){return typeof n=="number"?n:typeof n=="string"?Number(n):0}function Tn(n){return typeof n=="string"?Ye.fromBase64String(n):Ye.fromUint8Array(n)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const gh="server_timestamp",_h="__type__",yh="__previous_value__",vh="__local_write_time__";function Aa(n){var e,t;return((t=(((e=n==null?void 0:n.mapValue)===null||e===void 0?void 0:e.fields)||{})[_h])===null||t===void 0?void 0:t.stringValue)===gh}function Yi(n){const e=n.mapValue.fields[yh];return Aa(e)?Yi(e):e}function ys(n){const e=wn(n.mapValue.fields[vh].timestampValue);return new Re(e.seconds,e.nanos)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class d_{constructor(e,t,r,s,i,a,u,l,d,m){this.databaseId=e,this.appId=t,this.persistenceKey=r,this.host=s,this.ssl=i,this.forceLongPolling=a,this.autoDetectLongPolling=u,this.longPollingOptions=l,this.useFetchStreams=d,this.isUsingEmulator=m}}const Oi="(default)";class vs{constructor(e,t){this.projectId=e,this.database=t||Oi}static empty(){return new vs("","")}get isDefaultDatabase(){return this.database===Oi}isEqual(e){return e instanceof vs&&e.projectId===this.projectId&&e.database===this.database}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const wh="__type__",f_="__max__",ui={mapValue:{}},Th="__vector__",Mi="value";function En(n){return"nullValue"in n?0:"booleanValue"in n?1:"integerValue"in n||"doubleValue"in n?2:"timestampValue"in n?3:"stringValue"in n?5:"bytesValue"in n?6:"referenceValue"in n?7:"geoPointValue"in n?8:"arrayValue"in n?9:"mapValue"in n?Aa(n)?4:p_(n)?9007199254740991:m_(n)?10:11:Y(28295,{value:n})}function Dt(n,e){if(n===e)return!0;const t=En(n);if(t!==En(e))return!1;switch(t){case 0:case 9007199254740991:return!0;case 1:return n.booleanValue===e.booleanValue;case 4:return ys(n).isEqual(ys(e));case 3:return(function(s,i){if(typeof s.timestampValue=="string"&&typeof i.timestampValue=="string"&&s.timestampValue.length===i.timestampValue.length)return s.timestampValue===i.timestampValue;const a=wn(s.timestampValue),u=wn(i.timestampValue);return a.seconds===u.seconds&&a.nanos===u.nanos})(n,e);case 5:return n.stringValue===e.stringValue;case 6:return(function(s,i){return Tn(s.bytesValue).isEqual(Tn(i.bytesValue))})(n,e);case 7:return n.referenceValue===e.referenceValue;case 8:return(function(s,i){return De(s.geoPointValue.latitude)===De(i.geoPointValue.latitude)&&De(s.geoPointValue.longitude)===De(i.geoPointValue.longitude)})(n,e);case 2:return(function(s,i){if("integerValue"in s&&"integerValue"in i)return De(s.integerValue)===De(i.integerValue);if("doubleValue"in s&&"doubleValue"in i){const a=De(s.doubleValue),u=De(i.doubleValue);return a===u?Di(a)===Di(u):isNaN(a)&&isNaN(u)}return!1})(n,e);case 9:return br(n.arrayValue.values||[],e.arrayValue.values||[],Dt);case 10:case 11:return(function(s,i){const a=s.mapValue.fields||{},u=i.mapValue.fields||{};if(mc(a)!==mc(u))return!1;for(const l in a)if(a.hasOwnProperty(l)&&(u[l]===void 0||!Dt(a[l],u[l])))return!1;return!0})(n,e);default:return Y(52216,{left:n})}}function ws(n,e){return(n.values||[]).find((t=>Dt(t,e)))!==void 0}function Ar(n,e){if(n===e)return 0;const t=En(n),r=En(e);if(t!==r)return he(t,r);switch(t){case 0:case 9007199254740991:return 0;case 1:return he(n.booleanValue,e.booleanValue);case 2:return(function(i,a){const u=De(i.integerValue||i.doubleValue),l=De(a.integerValue||a.doubleValue);return u<l?-1:u>l?1:u===l?0:isNaN(u)?isNaN(l)?0:-1:1})(n,e);case 3:return gc(n.timestampValue,e.timestampValue);case 4:return gc(ys(n),ys(e));case 5:return Go(n.stringValue,e.stringValue);case 6:return(function(i,a){const u=Tn(i),l=Tn(a);return u.compareTo(l)})(n.bytesValue,e.bytesValue);case 7:return(function(i,a){const u=i.split("/"),l=a.split("/");for(let d=0;d<u.length&&d<l.length;d++){const m=he(u[d],l[d]);if(m!==0)return m}return he(u.length,l.length)})(n.referenceValue,e.referenceValue);case 8:return(function(i,a){const u=he(De(i.latitude),De(a.latitude));return u!==0?u:he(De(i.longitude),De(a.longitude))})(n.geoPointValue,e.geoPointValue);case 9:return _c(n.arrayValue,e.arrayValue);case 10:return(function(i,a){var u,l,d,m;const y=i.fields||{},T=a.fields||{},S=(u=y[Mi])===null||u===void 0?void 0:u.arrayValue,M=(l=T[Mi])===null||l===void 0?void 0:l.arrayValue,W=he(((d=S==null?void 0:S.values)===null||d===void 0?void 0:d.length)||0,((m=M==null?void 0:M.values)===null||m===void 0?void 0:m.length)||0);return W!==0?W:_c(S,M)})(n.mapValue,e.mapValue);case 11:return(function(i,a){if(i===ui.mapValue&&a===ui.mapValue)return 0;if(i===ui.mapValue)return 1;if(a===ui.mapValue)return-1;const u=i.fields||{},l=Object.keys(u),d=a.fields||{},m=Object.keys(d);l.sort(),m.sort();for(let y=0;y<l.length&&y<m.length;++y){const T=Go(l[y],m[y]);if(T!==0)return T;const S=Ar(u[l[y]],d[m[y]]);if(S!==0)return S}return he(l.length,m.length)})(n.mapValue,e.mapValue);default:throw Y(23264,{le:t})}}function gc(n,e){if(typeof n=="string"&&typeof e=="string"&&n.length===e.length)return he(n,e);const t=wn(n),r=wn(e),s=he(t.seconds,r.seconds);return s!==0?s:he(t.nanos,r.nanos)}function _c(n,e){const t=n.values||[],r=e.values||[];for(let s=0;s<t.length&&s<r.length;++s){const i=Ar(t[s],r[s]);if(i)return i}return he(t.length,r.length)}function xr(n){return Ko(n)}function Ko(n){return"nullValue"in n?"null":"booleanValue"in n?""+n.booleanValue:"integerValue"in n?""+n.integerValue:"doubleValue"in n?""+n.doubleValue:"timestampValue"in n?(function(t){const r=wn(t);return`time(${r.seconds},${r.nanos})`})(n.timestampValue):"stringValue"in n?n.stringValue:"bytesValue"in n?(function(t){return Tn(t).toBase64()})(n.bytesValue):"referenceValue"in n?(function(t){return Z.fromName(t).toString()})(n.referenceValue):"geoPointValue"in n?(function(t){return`geo(${t.latitude},${t.longitude})`})(n.geoPointValue):"arrayValue"in n?(function(t){let r="[",s=!0;for(const i of t.values||[])s?s=!1:r+=",",r+=Ko(i);return r+"]"})(n.arrayValue):"mapValue"in n?(function(t){const r=Object.keys(t.fields||{}).sort();let s="{",i=!0;for(const a of r)i?i=!1:s+=",",s+=`${a}:${Ko(t.fields[a])}`;return s+"}"})(n.mapValue):Y(61005,{value:n})}function wi(n){switch(En(n)){case 0:case 1:return 4;case 2:return 8;case 3:case 8:return 16;case 4:const e=Yi(n);return e?16+wi(e):16;case 5:return 2*n.stringValue.length;case 6:return Tn(n.bytesValue).approximateByteSize();case 7:return n.referenceValue.length;case 9:return(function(r){return(r.values||[]).reduce(((s,i)=>s+wi(i)),0)})(n.arrayValue);case 10:case 11:return(function(r){let s=0;return An(r.fields,((i,a)=>{s+=i.length+wi(a)})),s})(n.mapValue);default:throw Y(13486,{value:n})}}function Qo(n){return!!n&&"integerValue"in n}function xa(n){return!!n&&"arrayValue"in n}function yc(n){return!!n&&"nullValue"in n}function vc(n){return!!n&&"doubleValue"in n&&isNaN(Number(n.doubleValue))}function Ti(n){return!!n&&"mapValue"in n}function m_(n){var e,t;return((t=(((e=n==null?void 0:n.mapValue)===null||e===void 0?void 0:e.fields)||{})[wh])===null||t===void 0?void 0:t.stringValue)===Th}function us(n){if(n.geoPointValue)return{geoPointValue:Object.assign({},n.geoPointValue)};if(n.timestampValue&&typeof n.timestampValue=="object")return{timestampValue:Object.assign({},n.timestampValue)};if(n.mapValue){const e={mapValue:{fields:{}}};return An(n.mapValue.fields,((t,r)=>e.mapValue.fields[t]=us(r))),e}if(n.arrayValue){const e={arrayValue:{values:[]}};for(let t=0;t<(n.arrayValue.values||[]).length;++t)e.arrayValue.values[t]=us(n.arrayValue.values[t]);return e}return Object.assign({},n)}function p_(n){return(((n.mapValue||{}).fields||{}).__type__||{}).stringValue===f_}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class it{constructor(e){this.value=e}static empty(){return new it({mapValue:{}})}field(e){if(e.isEmpty())return this.value;{let t=this.value;for(let r=0;r<e.length-1;++r)if(t=(t.mapValue.fields||{})[e.get(r)],!Ti(t))return null;return t=(t.mapValue.fields||{})[e.lastSegment()],t||null}}set(e,t){this.getFieldsMap(e.popLast())[e.lastSegment()]=us(t)}setAll(e){let t=Xe.emptyPath(),r={},s=[];e.forEach(((a,u)=>{if(!t.isImmediateParentOf(u)){const l=this.getFieldsMap(t);this.applyChanges(l,r,s),r={},s=[],t=u.popLast()}a?r[u.lastSegment()]=us(a):s.push(u.lastSegment())}));const i=this.getFieldsMap(t);this.applyChanges(i,r,s)}delete(e){const t=this.field(e.popLast());Ti(t)&&t.mapValue.fields&&delete t.mapValue.fields[e.lastSegment()]}isEqual(e){return Dt(this.value,e.value)}getFieldsMap(e){let t=this.value;t.mapValue.fields||(t.mapValue={fields:{}});for(let r=0;r<e.length;++r){let s=t.mapValue.fields[e.get(r)];Ti(s)&&s.mapValue.fields||(s={mapValue:{fields:{}}},t.mapValue.fields[e.get(r)]=s),t=s}return t.mapValue.fields}applyChanges(e,t,r){An(t,((s,i)=>e[s]=i));for(const s of r)delete e[s]}clone(){return new it(us(this.value))}}function Eh(n){const e=[];return An(n.fields,((t,r)=>{const s=new Xe([t]);if(Ti(r)){const i=Eh(r.mapValue).fields;if(i.length===0)e.push(s);else for(const a of i)e.push(s.child(a))}else e.push(s)})),new ft(e)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class He{constructor(e,t,r,s,i,a,u){this.key=e,this.documentType=t,this.version=r,this.readTime=s,this.createTime=i,this.data=a,this.documentState=u}static newInvalidDocument(e){return new He(e,0,ne.min(),ne.min(),ne.min(),it.empty(),0)}static newFoundDocument(e,t,r,s){return new He(e,1,t,ne.min(),r,s,0)}static newNoDocument(e,t){return new He(e,2,t,ne.min(),ne.min(),it.empty(),0)}static newUnknownDocument(e,t){return new He(e,3,t,ne.min(),ne.min(),it.empty(),2)}convertToFoundDocument(e,t){return!this.createTime.isEqual(ne.min())||this.documentType!==2&&this.documentType!==0||(this.createTime=e),this.version=e,this.documentType=1,this.data=t,this.documentState=0,this}convertToNoDocument(e){return this.version=e,this.documentType=2,this.data=it.empty(),this.documentState=0,this}convertToUnknownDocument(e){return this.version=e,this.documentType=3,this.data=it.empty(),this.documentState=2,this}setHasCommittedMutations(){return this.documentState=2,this}setHasLocalMutations(){return this.documentState=1,this.version=ne.min(),this}setReadTime(e){return this.readTime=e,this}get hasLocalMutations(){return this.documentState===1}get hasCommittedMutations(){return this.documentState===2}get hasPendingWrites(){return this.hasLocalMutations||this.hasCommittedMutations}isValidDocument(){return this.documentType!==0}isFoundDocument(){return this.documentType===1}isNoDocument(){return this.documentType===2}isUnknownDocument(){return this.documentType===3}isEqual(e){return e instanceof He&&this.key.isEqual(e.key)&&this.version.isEqual(e.version)&&this.documentType===e.documentType&&this.documentState===e.documentState&&this.data.isEqual(e.data)}mutableCopy(){return new He(this.key,this.documentType,this.version,this.readTime,this.createTime,this.data.clone(),this.documentState)}toString(){return`Document(${this.key}, ${this.version}, ${JSON.stringify(this.data.value)}, {createTime: ${this.createTime}}), {documentType: ${this.documentType}}), {documentState: ${this.documentState}})`}}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Li{constructor(e,t){this.position=e,this.inclusive=t}}function wc(n,e,t){let r=0;for(let s=0;s<n.position.length;s++){const i=e[s],a=n.position[s];if(i.field.isKeyField()?r=Z.comparator(Z.fromName(a.referenceValue),t.key):r=Ar(a,t.data.field(i.field)),i.dir==="desc"&&(r*=-1),r!==0)break}return r}function Tc(n,e){if(n===null)return e===null;if(e===null||n.inclusive!==e.inclusive||n.position.length!==e.position.length)return!1;for(let t=0;t<n.position.length;t++)if(!Dt(n.position[t],e.position[t]))return!1;return!0}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ji{constructor(e,t="asc"){this.field=e,this.dir=t}}function g_(n,e){return n.dir===e.dir&&n.field.isEqual(e.field)}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ih{}class je extends Ih{constructor(e,t,r){super(),this.field=e,this.op=t,this.value=r}static create(e,t,r){return e.isKeyField()?t==="in"||t==="not-in"?this.createKeyFieldInFilter(e,t,r):new y_(e,t,r):t==="array-contains"?new T_(e,r):t==="in"?new E_(e,r):t==="not-in"?new I_(e,r):t==="array-contains-any"?new b_(e,r):new je(e,t,r)}static createKeyFieldInFilter(e,t,r){return t==="in"?new v_(e,r):new w_(e,r)}matches(e){const t=e.data.field(this.field);return this.op==="!="?t!==null&&t.nullValue===void 0&&this.matchesComparison(Ar(t,this.value)):t!==null&&En(this.value)===En(t)&&this.matchesComparison(Ar(t,this.value))}matchesComparison(e){switch(this.op){case"<":return e<0;case"<=":return e<=0;case"==":return e===0;case"!=":return e!==0;case">":return e>0;case">=":return e>=0;default:return Y(47266,{operator:this.op})}}isInequality(){return["<","<=",">",">=","!=","not-in"].indexOf(this.op)>=0}getFlattenedFilters(){return[this]}getFilters(){return[this]}}class Ot extends Ih{constructor(e,t){super(),this.filters=e,this.op=t,this.he=null}static create(e,t){return new Ot(e,t)}matches(e){return bh(this)?this.filters.find((t=>!t.matches(e)))===void 0:this.filters.find((t=>t.matches(e)))!==void 0}getFlattenedFilters(){return this.he!==null||(this.he=this.filters.reduce(((e,t)=>e.concat(t.getFlattenedFilters())),[])),this.he}getFilters(){return Object.assign([],this.filters)}}function bh(n){return n.op==="and"}function Ah(n){return __(n)&&bh(n)}function __(n){for(const e of n.filters)if(e instanceof Ot)return!1;return!0}function Jo(n){if(n instanceof je)return n.field.canonicalString()+n.op.toString()+xr(n.value);if(Ah(n))return n.filters.map((e=>Jo(e))).join(",");{const e=n.filters.map((t=>Jo(t))).join(",");return`${n.op}(${e})`}}function xh(n,e){return n instanceof je?(function(r,s){return s instanceof je&&r.op===s.op&&r.field.isEqual(s.field)&&Dt(r.value,s.value)})(n,e):n instanceof Ot?(function(r,s){return s instanceof Ot&&r.op===s.op&&r.filters.length===s.filters.length?r.filters.reduce(((i,a,u)=>i&&xh(a,s.filters[u])),!0):!1})(n,e):void Y(19439)}function Sh(n){return n instanceof je?(function(t){return`${t.field.canonicalString()} ${t.op} ${xr(t.value)}`})(n):n instanceof Ot?(function(t){return t.op.toString()+" {"+t.getFilters().map(Sh).join(" ,")+"}"})(n):"Filter"}class y_ extends je{constructor(e,t,r){super(e,t,r),this.key=Z.fromName(r.referenceValue)}matches(e){const t=Z.comparator(e.key,this.key);return this.matchesComparison(t)}}class v_ extends je{constructor(e,t){super(e,"in",t),this.keys=Rh("in",t)}matches(e){return this.keys.some((t=>t.isEqual(e.key)))}}class w_ extends je{constructor(e,t){super(e,"not-in",t),this.keys=Rh("not-in",t)}matches(e){return!this.keys.some((t=>t.isEqual(e.key)))}}function Rh(n,e){var t;return(((t=e.arrayValue)===null||t===void 0?void 0:t.values)||[]).map((r=>Z.fromName(r.referenceValue)))}class T_ extends je{constructor(e,t){super(e,"array-contains",t)}matches(e){const t=e.data.field(this.field);return xa(t)&&ws(t.arrayValue,this.value)}}class E_ extends je{constructor(e,t){super(e,"in",t)}matches(e){const t=e.data.field(this.field);return t!==null&&ws(this.value.arrayValue,t)}}class I_ extends je{constructor(e,t){super(e,"not-in",t)}matches(e){if(ws(this.value.arrayValue,{nullValue:"NULL_VALUE"}))return!1;const t=e.data.field(this.field);return t!==null&&t.nullValue===void 0&&!ws(this.value.arrayValue,t)}}class b_ extends je{constructor(e,t){super(e,"array-contains-any",t)}matches(e){const t=e.data.field(this.field);return!(!xa(t)||!t.arrayValue.values)&&t.arrayValue.values.some((r=>ws(this.value.arrayValue,r)))}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class A_{constructor(e,t=null,r=[],s=[],i=null,a=null,u=null){this.path=e,this.collectionGroup=t,this.orderBy=r,this.filters=s,this.limit=i,this.startAt=a,this.endAt=u,this.Pe=null}}function Ec(n,e=null,t=[],r=[],s=null,i=null,a=null){return new A_(n,e,t,r,s,i,a)}function Sa(n){const e=se(n);if(e.Pe===null){let t=e.path.canonicalString();e.collectionGroup!==null&&(t+="|cg:"+e.collectionGroup),t+="|f:",t+=e.filters.map((r=>Jo(r))).join(","),t+="|ob:",t+=e.orderBy.map((r=>(function(i){return i.field.canonicalString()+i.dir})(r))).join(","),Ns(e.limit)||(t+="|l:",t+=e.limit),e.startAt&&(t+="|lb:",t+=e.startAt.inclusive?"b:":"a:",t+=e.startAt.position.map((r=>xr(r))).join(",")),e.endAt&&(t+="|ub:",t+=e.endAt.inclusive?"a:":"b:",t+=e.endAt.position.map((r=>xr(r))).join(",")),e.Pe=t}return e.Pe}function Ra(n,e){if(n.limit!==e.limit||n.orderBy.length!==e.orderBy.length)return!1;for(let t=0;t<n.orderBy.length;t++)if(!g_(n.orderBy[t],e.orderBy[t]))return!1;if(n.filters.length!==e.filters.length)return!1;for(let t=0;t<n.filters.length;t++)if(!xh(n.filters[t],e.filters[t]))return!1;return n.collectionGroup===e.collectionGroup&&!!n.path.isEqual(e.path)&&!!Tc(n.startAt,e.startAt)&&Tc(n.endAt,e.endAt)}function Xo(n){return Z.isDocumentKey(n.path)&&n.collectionGroup===null&&n.filters.length===0}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Zi{constructor(e,t=null,r=[],s=[],i=null,a="F",u=null,l=null){this.path=e,this.collectionGroup=t,this.explicitOrderBy=r,this.filters=s,this.limit=i,this.limitType=a,this.startAt=u,this.endAt=l,this.Te=null,this.Ie=null,this.de=null,this.startAt,this.endAt}}function x_(n,e,t,r,s,i,a,u){return new Zi(n,e,t,r,s,i,a,u)}function eo(n){return new Zi(n)}function Ic(n){return n.filters.length===0&&n.limit===null&&n.startAt==null&&n.endAt==null&&(n.explicitOrderBy.length===0||n.explicitOrderBy.length===1&&n.explicitOrderBy[0].field.isKeyField())}function S_(n){return n.collectionGroup!==null}function hs(n){const e=se(n);if(e.Te===null){e.Te=[];const t=new Set;for(const i of e.explicitOrderBy)e.Te.push(i),t.add(i.field.canonicalString());const r=e.explicitOrderBy.length>0?e.explicitOrderBy[e.explicitOrderBy.length-1].dir:"asc";(function(a){let u=new Fe(Xe.comparator);return a.filters.forEach((l=>{l.getFlattenedFilters().forEach((d=>{d.isInequality()&&(u=u.add(d.field))}))})),u})(e).forEach((i=>{t.has(i.canonicalString())||i.isKeyField()||e.Te.push(new ji(i,r))})),t.has(Xe.keyField().canonicalString())||e.Te.push(new ji(Xe.keyField(),r))}return e.Te}function kt(n){const e=se(n);return e.Ie||(e.Ie=R_(e,hs(n))),e.Ie}function R_(n,e){if(n.limitType==="F")return Ec(n.path,n.collectionGroup,e,n.filters,n.limit,n.startAt,n.endAt);{e=e.map((s=>{const i=s.dir==="desc"?"asc":"desc";return new ji(s.field,i)}));const t=n.endAt?new Li(n.endAt.position,n.endAt.inclusive):null,r=n.startAt?new Li(n.startAt.position,n.startAt.inclusive):null;return Ec(n.path,n.collectionGroup,e,n.filters,n.limit,t,r)}}function Yo(n,e,t){return new Zi(n.path,n.collectionGroup,n.explicitOrderBy.slice(),n.filters.slice(),e,t,n.startAt,n.endAt)}function to(n,e){return Ra(kt(n),kt(e))&&n.limitType===e.limitType}function Ph(n){return`${Sa(kt(n))}|lt:${n.limitType}`}function hr(n){return`Query(target=${(function(t){let r=t.path.canonicalString();return t.collectionGroup!==null&&(r+=" collectionGroup="+t.collectionGroup),t.filters.length>0&&(r+=`, filters: [${t.filters.map((s=>Sh(s))).join(", ")}]`),Ns(t.limit)||(r+=", limit: "+t.limit),t.orderBy.length>0&&(r+=`, orderBy: [${t.orderBy.map((s=>(function(a){return`${a.field.canonicalString()} (${a.dir})`})(s))).join(", ")}]`),t.startAt&&(r+=", startAt: ",r+=t.startAt.inclusive?"b:":"a:",r+=t.startAt.position.map((s=>xr(s))).join(",")),t.endAt&&(r+=", endAt: ",r+=t.endAt.inclusive?"a:":"b:",r+=t.endAt.position.map((s=>xr(s))).join(",")),`Target(${r})`})(kt(n))}; limitType=${n.limitType})`}function no(n,e){return e.isFoundDocument()&&(function(r,s){const i=s.key.path;return r.collectionGroup!==null?s.key.hasCollectionId(r.collectionGroup)&&r.path.isPrefixOf(i):Z.isDocumentKey(r.path)?r.path.isEqual(i):r.path.isImmediateParentOf(i)})(n,e)&&(function(r,s){for(const i of hs(r))if(!i.field.isKeyField()&&s.data.field(i.field)===null)return!1;return!0})(n,e)&&(function(r,s){for(const i of r.filters)if(!i.matches(s))return!1;return!0})(n,e)&&(function(r,s){return!(r.startAt&&!(function(a,u,l){const d=wc(a,u,l);return a.inclusive?d<=0:d<0})(r.startAt,hs(r),s)||r.endAt&&!(function(a,u,l){const d=wc(a,u,l);return a.inclusive?d>=0:d>0})(r.endAt,hs(r),s))})(n,e)}function P_(n){return n.collectionGroup||(n.path.length%2==1?n.path.lastSegment():n.path.get(n.path.length-2))}function Ch(n){return(e,t)=>{let r=!1;for(const s of hs(n)){const i=C_(s,e,t);if(i!==0)return i;r=r||s.field.isKeyField()}return 0}}function C_(n,e,t){const r=n.field.isKeyField()?Z.comparator(e.key,t.key):(function(i,a,u){const l=a.data.field(i),d=u.data.field(i);return l!==null&&d!==null?Ar(l,d):Y(42886)})(n.field,e,t);switch(n.dir){case"asc":return r;case"desc":return-1*r;default:return Y(19790,{direction:n.dir})}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Gn{constructor(e,t){this.mapKeyFn=e,this.equalsFn=t,this.inner={},this.innerSize=0}get(e){const t=this.mapKeyFn(e),r=this.inner[t];if(r!==void 0){for(const[s,i]of r)if(this.equalsFn(s,e))return i}}has(e){return this.get(e)!==void 0}set(e,t){const r=this.mapKeyFn(e),s=this.inner[r];if(s===void 0)return this.inner[r]=[[e,t]],void this.innerSize++;for(let i=0;i<s.length;i++)if(this.equalsFn(s[i][0],e))return void(s[i]=[e,t]);s.push([e,t]),this.innerSize++}delete(e){const t=this.mapKeyFn(e),r=this.inner[t];if(r===void 0)return!1;for(let s=0;s<r.length;s++)if(this.equalsFn(r[s][0],e))return r.length===1?delete this.inner[t]:r.splice(s,1),this.innerSize--,!0;return!1}forEach(e){An(this.inner,((t,r)=>{for(const[s,i]of r)e(s,i)}))}isEmpty(){return mh(this.inner)}size(){return this.innerSize}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const k_=new Pe(Z.comparator);function Qt(){return k_}const kh=new Pe(Z.comparator);function is(...n){let e=kh;for(const t of n)e=e.insert(t.key,t);return e}function Nh(n){let e=kh;return n.forEach(((t,r)=>e=e.insert(t,r.overlayedDocument))),e}function Un(){return ds()}function Vh(){return ds()}function ds(){return new Gn((n=>n.toString()),((n,e)=>n.isEqual(e)))}const N_=new Pe(Z.comparator),V_=new Fe(Z.comparator);function me(...n){let e=V_;for(const t of n)e=e.add(t);return e}const D_=new Fe(he);function O_(){return D_}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Pa(n,e){if(n.useProto3Json){if(isNaN(e))return{doubleValue:"NaN"};if(e===1/0)return{doubleValue:"Infinity"};if(e===-1/0)return{doubleValue:"-Infinity"}}return{doubleValue:Di(e)?"-0":e}}function Dh(n){return{integerValue:""+n}}function M_(n,e){return l_(e)?Dh(e):Pa(n,e)}/**
 * @license
 * Copyright 2018 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ro{constructor(){this._=void 0}}function L_(n,e,t){return n instanceof Fi?(function(s,i){const a={fields:{[_h]:{stringValue:gh},[vh]:{timestampValue:{seconds:s.seconds,nanos:s.nanoseconds}}}};return i&&Aa(i)&&(i=Yi(i)),i&&(a.fields[yh]=i),{mapValue:a}})(t,e):n instanceof Ts?Mh(n,e):n instanceof Es?Lh(n,e):(function(s,i){const a=Oh(s,i),u=bc(a)+bc(s.Ee);return Qo(a)&&Qo(s.Ee)?Dh(u):Pa(s.serializer,u)})(n,e)}function j_(n,e,t){return n instanceof Ts?Mh(n,e):n instanceof Es?Lh(n,e):t}function Oh(n,e){return n instanceof Ui?(function(r){return Qo(r)||(function(i){return!!i&&"doubleValue"in i})(r)})(e)?e:{integerValue:0}:null}class Fi extends ro{}class Ts extends ro{constructor(e){super(),this.elements=e}}function Mh(n,e){const t=jh(e);for(const r of n.elements)t.some((s=>Dt(s,r)))||t.push(r);return{arrayValue:{values:t}}}class Es extends ro{constructor(e){super(),this.elements=e}}function Lh(n,e){let t=jh(e);for(const r of n.elements)t=t.filter((s=>!Dt(s,r)));return{arrayValue:{values:t}}}class Ui extends ro{constructor(e,t){super(),this.serializer=e,this.Ee=t}}function bc(n){return De(n.integerValue||n.doubleValue)}function jh(n){return xa(n)&&n.arrayValue.values?n.arrayValue.values.slice():[]}function F_(n,e){return n.field.isEqual(e.field)&&(function(r,s){return r instanceof Ts&&s instanceof Ts||r instanceof Es&&s instanceof Es?br(r.elements,s.elements,Dt):r instanceof Ui&&s instanceof Ui?Dt(r.Ee,s.Ee):r instanceof Fi&&s instanceof Fi})(n.transform,e.transform)}class U_{constructor(e,t){this.version=e,this.transformResults=t}}class ot{constructor(e,t){this.updateTime=e,this.exists=t}static none(){return new ot}static exists(e){return new ot(void 0,e)}static updateTime(e){return new ot(e)}get isNone(){return this.updateTime===void 0&&this.exists===void 0}isEqual(e){return this.exists===e.exists&&(this.updateTime?!!e.updateTime&&this.updateTime.isEqual(e.updateTime):!e.updateTime)}}function Ei(n,e){return n.updateTime!==void 0?e.isFoundDocument()&&e.version.isEqual(n.updateTime):n.exists===void 0||n.exists===e.isFoundDocument()}class so{}function Fh(n,e){if(!n.hasLocalMutations||e&&e.fields.length===0)return null;if(e===null)return n.isNoDocument()?new Ca(n.key,ot.none()):new Vs(n.key,n.data,ot.none());{const t=n.data,r=it.empty();let s=new Fe(Xe.comparator);for(let i of e.fields)if(!s.has(i)){let a=t.field(i);a===null&&i.length>1&&(i=i.popLast(),a=t.field(i)),a===null?r.delete(i):r.set(i,a),s=s.add(i)}return new xn(n.key,r,new ft(s.toArray()),ot.none())}}function B_(n,e,t){n instanceof Vs?(function(s,i,a){const u=s.value.clone(),l=xc(s.fieldTransforms,i,a.transformResults);u.setAll(l),i.convertToFoundDocument(a.version,u).setHasCommittedMutations()})(n,e,t):n instanceof xn?(function(s,i,a){if(!Ei(s.precondition,i))return void i.convertToUnknownDocument(a.version);const u=xc(s.fieldTransforms,i,a.transformResults),l=i.data;l.setAll(Uh(s)),l.setAll(u),i.convertToFoundDocument(a.version,l).setHasCommittedMutations()})(n,e,t):(function(s,i,a){i.convertToNoDocument(a.version).setHasCommittedMutations()})(0,e,t)}function fs(n,e,t,r){return n instanceof Vs?(function(i,a,u,l){if(!Ei(i.precondition,a))return u;const d=i.value.clone(),m=Sc(i.fieldTransforms,l,a);return d.setAll(m),a.convertToFoundDocument(a.version,d).setHasLocalMutations(),null})(n,e,t,r):n instanceof xn?(function(i,a,u,l){if(!Ei(i.precondition,a))return u;const d=Sc(i.fieldTransforms,l,a),m=a.data;return m.setAll(Uh(i)),m.setAll(d),a.convertToFoundDocument(a.version,m).setHasLocalMutations(),u===null?null:u.unionWith(i.fieldMask.fields).unionWith(i.fieldTransforms.map((y=>y.field)))})(n,e,t,r):(function(i,a,u){return Ei(i.precondition,a)?(a.convertToNoDocument(a.version).setHasLocalMutations(),null):u})(n,e,t)}function $_(n,e){let t=null;for(const r of n.fieldTransforms){const s=e.data.field(r.field),i=Oh(r.transform,s||null);i!=null&&(t===null&&(t=it.empty()),t.set(r.field,i))}return t||null}function Ac(n,e){return n.type===e.type&&!!n.key.isEqual(e.key)&&!!n.precondition.isEqual(e.precondition)&&!!(function(r,s){return r===void 0&&s===void 0||!(!r||!s)&&br(r,s,((i,a)=>F_(i,a)))})(n.fieldTransforms,e.fieldTransforms)&&(n.type===0?n.value.isEqual(e.value):n.type!==1||n.data.isEqual(e.data)&&n.fieldMask.isEqual(e.fieldMask))}class Vs extends so{constructor(e,t,r,s=[]){super(),this.key=e,this.value=t,this.precondition=r,this.fieldTransforms=s,this.type=0}getFieldMask(){return null}}class xn extends so{constructor(e,t,r,s,i=[]){super(),this.key=e,this.data=t,this.fieldMask=r,this.precondition=s,this.fieldTransforms=i,this.type=1}getFieldMask(){return this.fieldMask}}function Uh(n){const e=new Map;return n.fieldMask.fields.forEach((t=>{if(!t.isEmpty()){const r=n.data.field(t);e.set(t,r)}})),e}function xc(n,e,t){const r=new Map;ge(n.length===t.length,32656,{Ae:t.length,Re:n.length});for(let s=0;s<t.length;s++){const i=n[s],a=i.transform,u=e.data.field(i.field);r.set(i.field,j_(a,u,t[s]))}return r}function Sc(n,e,t){const r=new Map;for(const s of n){const i=s.transform,a=t.data.field(s.field);r.set(s.field,L_(i,a,e))}return r}class Ca extends so{constructor(e,t){super(),this.key=e,this.precondition=t,this.type=2,this.fieldTransforms=[]}getFieldMask(){return null}}class Bh extends so{constructor(e,t){super(),this.key=e,this.precondition=t,this.type=3,this.fieldTransforms=[]}getFieldMask(){return null}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class q_{constructor(e,t,r,s){this.batchId=e,this.localWriteTime=t,this.baseMutations=r,this.mutations=s}applyToRemoteDocument(e,t){const r=t.mutationResults;for(let s=0;s<this.mutations.length;s++){const i=this.mutations[s];i.key.isEqual(e.key)&&B_(i,e,r[s])}}applyToLocalView(e,t){for(const r of this.baseMutations)r.key.isEqual(e.key)&&(t=fs(r,e,t,this.localWriteTime));for(const r of this.mutations)r.key.isEqual(e.key)&&(t=fs(r,e,t,this.localWriteTime));return t}applyToLocalDocumentSet(e,t){const r=Vh();return this.mutations.forEach((s=>{const i=e.get(s.key),a=i.overlayedDocument;let u=this.applyToLocalView(a,i.mutatedFields);u=t.has(s.key)?null:u;const l=Fh(a,u);l!==null&&r.set(s.key,l),a.isValidDocument()||a.convertToNoDocument(ne.min())})),r}keys(){return this.mutations.reduce(((e,t)=>e.add(t.key)),me())}isEqual(e){return this.batchId===e.batchId&&br(this.mutations,e.mutations,((t,r)=>Ac(t,r)))&&br(this.baseMutations,e.baseMutations,((t,r)=>Ac(t,r)))}}class ka{constructor(e,t,r,s){this.batch=e,this.commitVersion=t,this.mutationResults=r,this.docVersions=s}static from(e,t,r){ge(e.mutations.length===r.length,58842,{Ve:e.mutations.length,me:r.length});let s=(function(){return N_})();const i=e.mutations;for(let a=0;a<i.length;a++)s=s.insert(i[a].key,r[a].version);return new ka(e,t,r,s)}}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class z_{constructor(e,t){this.largestBatchId=e,this.mutation=t}getKey(){return this.mutation.key}isEqual(e){return e!==null&&this.mutation===e.mutation}toString(){return`Overlay{
      largestBatchId: ${this.largestBatchId},
      mutation: ${this.mutation.toString()}
    }`}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class W_{constructor(e,t){this.count=e,this.unchangedNames=t}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Me,pe;function $h(n){switch(n){case N.OK:return Y(64938);case N.CANCELLED:case N.UNKNOWN:case N.DEADLINE_EXCEEDED:case N.RESOURCE_EXHAUSTED:case N.INTERNAL:case N.UNAVAILABLE:case N.UNAUTHENTICATED:return!1;case N.INVALID_ARGUMENT:case N.NOT_FOUND:case N.ALREADY_EXISTS:case N.PERMISSION_DENIED:case N.FAILED_PRECONDITION:case N.ABORTED:case N.OUT_OF_RANGE:case N.UNIMPLEMENTED:case N.DATA_LOSS:return!0;default:return Y(15467,{code:n})}}function qh(n){if(n===void 0)return Kt("GRPC error has no .code"),N.UNKNOWN;switch(n){case Me.OK:return N.OK;case Me.CANCELLED:return N.CANCELLED;case Me.UNKNOWN:return N.UNKNOWN;case Me.DEADLINE_EXCEEDED:return N.DEADLINE_EXCEEDED;case Me.RESOURCE_EXHAUSTED:return N.RESOURCE_EXHAUSTED;case Me.INTERNAL:return N.INTERNAL;case Me.UNAVAILABLE:return N.UNAVAILABLE;case Me.UNAUTHENTICATED:return N.UNAUTHENTICATED;case Me.INVALID_ARGUMENT:return N.INVALID_ARGUMENT;case Me.NOT_FOUND:return N.NOT_FOUND;case Me.ALREADY_EXISTS:return N.ALREADY_EXISTS;case Me.PERMISSION_DENIED:return N.PERMISSION_DENIED;case Me.FAILED_PRECONDITION:return N.FAILED_PRECONDITION;case Me.ABORTED:return N.ABORTED;case Me.OUT_OF_RANGE:return N.OUT_OF_RANGE;case Me.UNIMPLEMENTED:return N.UNIMPLEMENTED;case Me.DATA_LOSS:return N.DATA_LOSS;default:return Y(39323,{code:n})}}(pe=Me||(Me={}))[pe.OK=0]="OK",pe[pe.CANCELLED=1]="CANCELLED",pe[pe.UNKNOWN=2]="UNKNOWN",pe[pe.INVALID_ARGUMENT=3]="INVALID_ARGUMENT",pe[pe.DEADLINE_EXCEEDED=4]="DEADLINE_EXCEEDED",pe[pe.NOT_FOUND=5]="NOT_FOUND",pe[pe.ALREADY_EXISTS=6]="ALREADY_EXISTS",pe[pe.PERMISSION_DENIED=7]="PERMISSION_DENIED",pe[pe.UNAUTHENTICATED=16]="UNAUTHENTICATED",pe[pe.RESOURCE_EXHAUSTED=8]="RESOURCE_EXHAUSTED",pe[pe.FAILED_PRECONDITION=9]="FAILED_PRECONDITION",pe[pe.ABORTED=10]="ABORTED",pe[pe.OUT_OF_RANGE=11]="OUT_OF_RANGE",pe[pe.UNIMPLEMENTED=12]="UNIMPLEMENTED",pe[pe.INTERNAL=13]="INTERNAL",pe[pe.UNAVAILABLE=14]="UNAVAILABLE",pe[pe.DATA_LOSS=15]="DATA_LOSS";/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const H_=new gn([4294967295,4294967295],0);function Rc(n){const e=hh().encode(n),t=new rh;return t.update(e),new Uint8Array(t.digest())}function Pc(n){const e=new DataView(n.buffer),t=e.getUint32(0,!0),r=e.getUint32(4,!0),s=e.getUint32(8,!0),i=e.getUint32(12,!0);return[new gn([t,r],0),new gn([s,i],0)]}class Na{constructor(e,t,r){if(this.bitmap=e,this.padding=t,this.hashCount=r,t<0||t>=8)throw new os(`Invalid padding: ${t}`);if(r<0)throw new os(`Invalid hash count: ${r}`);if(e.length>0&&this.hashCount===0)throw new os(`Invalid hash count: ${r}`);if(e.length===0&&t!==0)throw new os(`Invalid padding when bitmap length is 0: ${t}`);this.fe=8*e.length-t,this.ge=gn.fromNumber(this.fe)}pe(e,t,r){let s=e.add(t.multiply(gn.fromNumber(r)));return s.compare(H_)===1&&(s=new gn([s.getBits(0),s.getBits(1)],0)),s.modulo(this.ge).toNumber()}ye(e){return!!(this.bitmap[Math.floor(e/8)]&1<<e%8)}mightContain(e){if(this.fe===0)return!1;const t=Rc(e),[r,s]=Pc(t);for(let i=0;i<this.hashCount;i++){const a=this.pe(r,s,i);if(!this.ye(a))return!1}return!0}static create(e,t,r){const s=e%8==0?0:8-e%8,i=new Uint8Array(Math.ceil(e/8)),a=new Na(i,s,t);return r.forEach((u=>a.insert(u))),a}insert(e){if(this.fe===0)return;const t=Rc(e),[r,s]=Pc(t);for(let i=0;i<this.hashCount;i++){const a=this.pe(r,s,i);this.we(a)}}we(e){const t=Math.floor(e/8),r=e%8;this.bitmap[t]|=1<<r}}class os extends Error{constructor(){super(...arguments),this.name="BloomFilterError"}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class io{constructor(e,t,r,s,i){this.snapshotVersion=e,this.targetChanges=t,this.targetMismatches=r,this.documentUpdates=s,this.resolvedLimboDocuments=i}static createSynthesizedRemoteEventForCurrentChange(e,t,r){const s=new Map;return s.set(e,Ds.createSynthesizedTargetChangeForCurrentChange(e,t,r)),new io(ne.min(),s,new Pe(he),Qt(),me())}}class Ds{constructor(e,t,r,s,i){this.resumeToken=e,this.current=t,this.addedDocuments=r,this.modifiedDocuments=s,this.removedDocuments=i}static createSynthesizedTargetChangeForCurrentChange(e,t,r){return new Ds(r,t,me(),me(),me())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ii{constructor(e,t,r,s){this.Se=e,this.removedTargetIds=t,this.key=r,this.be=s}}class zh{constructor(e,t){this.targetId=e,this.De=t}}class Wh{constructor(e,t,r=Ye.EMPTY_BYTE_STRING,s=null){this.state=e,this.targetIds=t,this.resumeToken=r,this.cause=s}}class Cc{constructor(){this.ve=0,this.Ce=kc(),this.Fe=Ye.EMPTY_BYTE_STRING,this.Me=!1,this.xe=!0}get current(){return this.Me}get resumeToken(){return this.Fe}get Oe(){return this.ve!==0}get Ne(){return this.xe}Be(e){e.approximateByteSize()>0&&(this.xe=!0,this.Fe=e)}Le(){let e=me(),t=me(),r=me();return this.Ce.forEach(((s,i)=>{switch(i){case 0:e=e.add(s);break;case 2:t=t.add(s);break;case 1:r=r.add(s);break;default:Y(38017,{changeType:i})}})),new Ds(this.Fe,this.Me,e,t,r)}ke(){this.xe=!1,this.Ce=kc()}qe(e,t){this.xe=!0,this.Ce=this.Ce.insert(e,t)}Qe(e){this.xe=!0,this.Ce=this.Ce.remove(e)}$e(){this.ve+=1}Ue(){this.ve-=1,ge(this.ve>=0,3241,{ve:this.ve})}Ke(){this.xe=!0,this.Me=!0}}class G_{constructor(e){this.We=e,this.Ge=new Map,this.ze=Qt(),this.je=hi(),this.Je=hi(),this.He=new Pe(he)}Ye(e){for(const t of e.Se)e.be&&e.be.isFoundDocument()?this.Ze(t,e.be):this.Xe(t,e.key,e.be);for(const t of e.removedTargetIds)this.Xe(t,e.key,e.be)}et(e){this.forEachTarget(e,(t=>{const r=this.tt(t);switch(e.state){case 0:this.nt(t)&&r.Be(e.resumeToken);break;case 1:r.Ue(),r.Oe||r.ke(),r.Be(e.resumeToken);break;case 2:r.Ue(),r.Oe||this.removeTarget(t);break;case 3:this.nt(t)&&(r.Ke(),r.Be(e.resumeToken));break;case 4:this.nt(t)&&(this.rt(t),r.Be(e.resumeToken));break;default:Y(56790,{state:e.state})}}))}forEachTarget(e,t){e.targetIds.length>0?e.targetIds.forEach(t):this.Ge.forEach(((r,s)=>{this.nt(s)&&t(s)}))}it(e){const t=e.targetId,r=e.De.count,s=this.st(t);if(s){const i=s.target;if(Xo(i))if(r===0){const a=new Z(i.path);this.Xe(t,a,He.newNoDocument(a,ne.min()))}else ge(r===1,20013,{expectedCount:r});else{const a=this.ot(t);if(a!==r){const u=this._t(e),l=u?this.ut(u,e,a):1;if(l!==0){this.rt(t);const d=l===2?"TargetPurposeExistenceFilterMismatchBloom":"TargetPurposeExistenceFilterMismatch";this.He=this.He.insert(t,d)}}}}}_t(e){const t=e.De.unchangedNames;if(!t||!t.bits)return null;const{bits:{bitmap:r="",padding:s=0},hashCount:i=0}=t;let a,u;try{a=Tn(r).toUint8Array()}catch(l){if(l instanceof ph)return yn("Decoding the base64 bloom filter in existence filter failed ("+l.message+"); ignoring the bloom filter and falling back to full re-query."),null;throw l}try{u=new Na(a,s,i)}catch(l){return yn(l instanceof os?"BloomFilter error: ":"Applying bloom filter failed: ",l),null}return u.fe===0?null:u}ut(e,t,r){return t.De.count===r-this.ht(e,t.targetId)?0:2}ht(e,t){const r=this.We.getRemoteKeysForTarget(t);let s=0;return r.forEach((i=>{const a=this.We.lt(),u=`projects/${a.projectId}/databases/${a.database}/documents/${i.path.canonicalString()}`;e.mightContain(u)||(this.Xe(t,i,null),s++)})),s}Pt(e){const t=new Map;this.Ge.forEach(((i,a)=>{const u=this.st(a);if(u){if(i.current&&Xo(u.target)){const l=new Z(u.target.path);this.Tt(l).has(a)||this.It(a,l)||this.Xe(a,l,He.newNoDocument(l,e))}i.Ne&&(t.set(a,i.Le()),i.ke())}}));let r=me();this.Je.forEach(((i,a)=>{let u=!0;a.forEachWhile((l=>{const d=this.st(l);return!d||d.purpose==="TargetPurposeLimboResolution"||(u=!1,!1)})),u&&(r=r.add(i))})),this.ze.forEach(((i,a)=>a.setReadTime(e)));const s=new io(e,t,this.He,this.ze,r);return this.ze=Qt(),this.je=hi(),this.Je=hi(),this.He=new Pe(he),s}Ze(e,t){if(!this.nt(e))return;const r=this.It(e,t.key)?2:0;this.tt(e).qe(t.key,r),this.ze=this.ze.insert(t.key,t),this.je=this.je.insert(t.key,this.Tt(t.key).add(e)),this.Je=this.Je.insert(t.key,this.dt(t.key).add(e))}Xe(e,t,r){if(!this.nt(e))return;const s=this.tt(e);this.It(e,t)?s.qe(t,1):s.Qe(t),this.Je=this.Je.insert(t,this.dt(t).delete(e)),this.Je=this.Je.insert(t,this.dt(t).add(e)),r&&(this.ze=this.ze.insert(t,r))}removeTarget(e){this.Ge.delete(e)}ot(e){const t=this.tt(e).Le();return this.We.getRemoteKeysForTarget(e).size+t.addedDocuments.size-t.removedDocuments.size}$e(e){this.tt(e).$e()}tt(e){let t=this.Ge.get(e);return t||(t=new Cc,this.Ge.set(e,t)),t}dt(e){let t=this.Je.get(e);return t||(t=new Fe(he),this.Je=this.Je.insert(e,t)),t}Tt(e){let t=this.je.get(e);return t||(t=new Fe(he),this.je=this.je.insert(e,t)),t}nt(e){const t=this.st(e)!==null;return t||G("WatchChangeAggregator","Detected inactive target",e),t}st(e){const t=this.Ge.get(e);return t&&t.Oe?null:this.We.Et(e)}rt(e){this.Ge.set(e,new Cc),this.We.getRemoteKeysForTarget(e).forEach((t=>{this.Xe(e,t,null)}))}It(e,t){return this.We.getRemoteKeysForTarget(e).has(t)}}function hi(){return new Pe(Z.comparator)}function kc(){return new Pe(Z.comparator)}const K_={asc:"ASCENDING",desc:"DESCENDING"},Q_={"<":"LESS_THAN","<=":"LESS_THAN_OR_EQUAL",">":"GREATER_THAN",">=":"GREATER_THAN_OR_EQUAL","==":"EQUAL","!=":"NOT_EQUAL","array-contains":"ARRAY_CONTAINS",in:"IN","not-in":"NOT_IN","array-contains-any":"ARRAY_CONTAINS_ANY"},J_={and:"AND",or:"OR"};class X_{constructor(e,t){this.databaseId=e,this.useProto3Json=t}}function Zo(n,e){return n.useProto3Json||Ns(e)?e:{value:e}}function Bi(n,e){return n.useProto3Json?`${new Date(1e3*e.seconds).toISOString().replace(/\.\d*/,"").replace("Z","")}.${("000000000"+e.nanoseconds).slice(-9)}Z`:{seconds:""+e.seconds,nanos:e.nanoseconds}}function Hh(n,e){return n.useProto3Json?e.toBase64():e.toUint8Array()}function Y_(n,e){return Bi(n,e.toTimestamp())}function mt(n){return ge(!!n,49232),ne.fromTimestamp((function(t){const r=wn(t);return new Re(r.seconds,r.nanos)})(n))}function Va(n,e){return ea(n,e).canonicalString()}function ea(n,e){const t=(function(s){return new Se(["projects",s.projectId,"databases",s.database])})(n).child("documents");return e===void 0?t:t.child(e)}function Gh(n){const e=Se.fromString(n);return ge(Zh(e),10190,{key:e.toString()}),e}function $i(n,e){return Va(n.databaseId,e.path)}function ms(n,e){const t=Gh(e);if(t.get(1)!==n.databaseId.projectId)throw new K(N.INVALID_ARGUMENT,"Tried to deserialize key from different project: "+t.get(1)+" vs "+n.databaseId.projectId);if(t.get(3)!==n.databaseId.database)throw new K(N.INVALID_ARGUMENT,"Tried to deserialize key from different database: "+t.get(3)+" vs "+n.databaseId.database);return new Z(Qh(t))}function Kh(n,e){return Va(n.databaseId,e)}function Z_(n){const e=Gh(n);return e.length===4?Se.emptyPath():Qh(e)}function ta(n){return new Se(["projects",n.databaseId.projectId,"databases",n.databaseId.database]).canonicalString()}function Qh(n){return ge(n.length>4&&n.get(4)==="documents",29091,{key:n.toString()}),n.popFirst(5)}function Nc(n,e,t){return{name:$i(n,e),fields:t.value.mapValue.fields}}function ey(n,e){return"found"in e?(function(r,s){ge(!!s.found,43571),s.found.name,s.found.updateTime;const i=ms(r,s.found.name),a=mt(s.found.updateTime),u=s.found.createTime?mt(s.found.createTime):ne.min(),l=new it({mapValue:{fields:s.found.fields}});return He.newFoundDocument(i,a,u,l)})(n,e):"missing"in e?(function(r,s){ge(!!s.missing,3894),ge(!!s.readTime,22933);const i=ms(r,s.missing),a=mt(s.readTime);return He.newNoDocument(i,a)})(n,e):Y(7234,{result:e})}function ty(n,e){let t;if("targetChange"in e){e.targetChange;const r=(function(d){return d==="NO_CHANGE"?0:d==="ADD"?1:d==="REMOVE"?2:d==="CURRENT"?3:d==="RESET"?4:Y(39313,{state:d})})(e.targetChange.targetChangeType||"NO_CHANGE"),s=e.targetChange.targetIds||[],i=(function(d,m){return d.useProto3Json?(ge(m===void 0||typeof m=="string",58123),Ye.fromBase64String(m||"")):(ge(m===void 0||m instanceof Buffer||m instanceof Uint8Array,16193),Ye.fromUint8Array(m||new Uint8Array))})(n,e.targetChange.resumeToken),a=e.targetChange.cause,u=a&&(function(d){const m=d.code===void 0?N.UNKNOWN:qh(d.code);return new K(m,d.message||"")})(a);t=new Wh(r,s,i,u||null)}else if("documentChange"in e){e.documentChange;const r=e.documentChange;r.document,r.document.name,r.document.updateTime;const s=ms(n,r.document.name),i=mt(r.document.updateTime),a=r.document.createTime?mt(r.document.createTime):ne.min(),u=new it({mapValue:{fields:r.document.fields}}),l=He.newFoundDocument(s,i,a,u),d=r.targetIds||[],m=r.removedTargetIds||[];t=new Ii(d,m,l.key,l)}else if("documentDelete"in e){e.documentDelete;const r=e.documentDelete;r.document;const s=ms(n,r.document),i=r.readTime?mt(r.readTime):ne.min(),a=He.newNoDocument(s,i),u=r.removedTargetIds||[];t=new Ii([],u,a.key,a)}else if("documentRemove"in e){e.documentRemove;const r=e.documentRemove;r.document;const s=ms(n,r.document),i=r.removedTargetIds||[];t=new Ii([],i,s,null)}else{if(!("filter"in e))return Y(11601,{At:e});{e.filter;const r=e.filter;r.targetId;const{count:s=0,unchangedNames:i}=r,a=new W_(s,i),u=r.targetId;t=new zh(u,a)}}return t}function Jh(n,e){let t;if(e instanceof Vs)t={update:Nc(n,e.key,e.value)};else if(e instanceof Ca)t={delete:$i(n,e.key)};else if(e instanceof xn)t={update:Nc(n,e.key,e.data),updateMask:uy(e.fieldMask)};else{if(!(e instanceof Bh))return Y(16599,{Rt:e.type});t={verify:$i(n,e.key)}}return e.fieldTransforms.length>0&&(t.updateTransforms=e.fieldTransforms.map((r=>(function(i,a){const u=a.transform;if(u instanceof Fi)return{fieldPath:a.field.canonicalString(),setToServerValue:"REQUEST_TIME"};if(u instanceof Ts)return{fieldPath:a.field.canonicalString(),appendMissingElements:{values:u.elements}};if(u instanceof Es)return{fieldPath:a.field.canonicalString(),removeAllFromArray:{values:u.elements}};if(u instanceof Ui)return{fieldPath:a.field.canonicalString(),increment:u.Ee};throw Y(20930,{transform:a.transform})})(0,r)))),e.precondition.isNone||(t.currentDocument=(function(s,i){return i.updateTime!==void 0?{updateTime:Y_(s,i.updateTime)}:i.exists!==void 0?{exists:i.exists}:Y(27497)})(n,e.precondition)),t}function ny(n,e){return n&&n.length>0?(ge(e!==void 0,14353),n.map((t=>(function(s,i){let a=s.updateTime?mt(s.updateTime):mt(i);return a.isEqual(ne.min())&&(a=mt(i)),new U_(a,s.transformResults||[])})(t,e)))):[]}function ry(n,e){return{documents:[Kh(n,e.path)]}}function sy(n,e){const t={structuredQuery:{}},r=e.path;let s;e.collectionGroup!==null?(s=r,t.structuredQuery.from=[{collectionId:e.collectionGroup,allDescendants:!0}]):(s=r.popLast(),t.structuredQuery.from=[{collectionId:r.lastSegment()}]),t.parent=Kh(n,s);const i=(function(d){if(d.length!==0)return Yh(Ot.create(d,"and"))})(e.filters);i&&(t.structuredQuery.where=i);const a=(function(d){if(d.length!==0)return d.map((m=>(function(T){return{field:dr(T.field),direction:ay(T.dir)}})(m)))})(e.orderBy);a&&(t.structuredQuery.orderBy=a);const u=Zo(n,e.limit);return u!==null&&(t.structuredQuery.limit=u),e.startAt&&(t.structuredQuery.startAt=(function(d){return{before:d.inclusive,values:d.position}})(e.startAt)),e.endAt&&(t.structuredQuery.endAt=(function(d){return{before:!d.inclusive,values:d.position}})(e.endAt)),{Vt:t,parent:s}}function iy(n){let e=Z_(n.parent);const t=n.structuredQuery,r=t.from?t.from.length:0;let s=null;if(r>0){ge(r===1,65062);const m=t.from[0];m.allDescendants?s=m.collectionId:e=e.child(m.collectionId)}let i=[];t.where&&(i=(function(y){const T=Xh(y);return T instanceof Ot&&Ah(T)?T.getFilters():[T]})(t.where));let a=[];t.orderBy&&(a=(function(y){return y.map((T=>(function(M){return new ji(fr(M.field),(function(j){switch(j){case"ASCENDING":return"asc";case"DESCENDING":return"desc";default:return}})(M.direction))})(T)))})(t.orderBy));let u=null;t.limit&&(u=(function(y){let T;return T=typeof y=="object"?y.value:y,Ns(T)?null:T})(t.limit));let l=null;t.startAt&&(l=(function(y){const T=!!y.before,S=y.values||[];return new Li(S,T)})(t.startAt));let d=null;return t.endAt&&(d=(function(y){const T=!y.before,S=y.values||[];return new Li(S,T)})(t.endAt)),x_(e,s,a,i,u,"F",l,d)}function oy(n,e){const t=(function(s){switch(s){case"TargetPurposeListen":return null;case"TargetPurposeExistenceFilterMismatch":return"existence-filter-mismatch";case"TargetPurposeExistenceFilterMismatchBloom":return"existence-filter-mismatch-bloom";case"TargetPurposeLimboResolution":return"limbo-document";default:return Y(28987,{purpose:s})}})(e.purpose);return t==null?null:{"goog-listen-tags":t}}function Xh(n){return n.unaryFilter!==void 0?(function(t){switch(t.unaryFilter.op){case"IS_NAN":const r=fr(t.unaryFilter.field);return je.create(r,"==",{doubleValue:NaN});case"IS_NULL":const s=fr(t.unaryFilter.field);return je.create(s,"==",{nullValue:"NULL_VALUE"});case"IS_NOT_NAN":const i=fr(t.unaryFilter.field);return je.create(i,"!=",{doubleValue:NaN});case"IS_NOT_NULL":const a=fr(t.unaryFilter.field);return je.create(a,"!=",{nullValue:"NULL_VALUE"});case"OPERATOR_UNSPECIFIED":return Y(61313);default:return Y(60726)}})(n):n.fieldFilter!==void 0?(function(t){return je.create(fr(t.fieldFilter.field),(function(s){switch(s){case"EQUAL":return"==";case"NOT_EQUAL":return"!=";case"GREATER_THAN":return">";case"GREATER_THAN_OR_EQUAL":return">=";case"LESS_THAN":return"<";case"LESS_THAN_OR_EQUAL":return"<=";case"ARRAY_CONTAINS":return"array-contains";case"IN":return"in";case"NOT_IN":return"not-in";case"ARRAY_CONTAINS_ANY":return"array-contains-any";case"OPERATOR_UNSPECIFIED":return Y(58110);default:return Y(50506)}})(t.fieldFilter.op),t.fieldFilter.value)})(n):n.compositeFilter!==void 0?(function(t){return Ot.create(t.compositeFilter.filters.map((r=>Xh(r))),(function(s){switch(s){case"AND":return"and";case"OR":return"or";default:return Y(1026)}})(t.compositeFilter.op))})(n):Y(30097,{filter:n})}function ay(n){return K_[n]}function ly(n){return Q_[n]}function cy(n){return J_[n]}function dr(n){return{fieldPath:n.canonicalString()}}function fr(n){return Xe.fromServerFormat(n.fieldPath)}function Yh(n){return n instanceof je?(function(t){if(t.op==="=="){if(vc(t.value))return{unaryFilter:{field:dr(t.field),op:"IS_NAN"}};if(yc(t.value))return{unaryFilter:{field:dr(t.field),op:"IS_NULL"}}}else if(t.op==="!="){if(vc(t.value))return{unaryFilter:{field:dr(t.field),op:"IS_NOT_NAN"}};if(yc(t.value))return{unaryFilter:{field:dr(t.field),op:"IS_NOT_NULL"}}}return{fieldFilter:{field:dr(t.field),op:ly(t.op),value:t.value}}})(n):n instanceof Ot?(function(t){const r=t.getFilters().map((s=>Yh(s)));return r.length===1?r[0]:{compositeFilter:{op:cy(t.op),filters:r}}})(n):Y(54877,{filter:n})}function uy(n){const e=[];return n.fields.forEach((t=>e.push(t.canonicalString()))),{fieldPaths:e}}function Zh(n){return n.length>=4&&n.get(0)==="projects"&&n.get(2)==="databases"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class dn{constructor(e,t,r,s,i=ne.min(),a=ne.min(),u=Ye.EMPTY_BYTE_STRING,l=null){this.target=e,this.targetId=t,this.purpose=r,this.sequenceNumber=s,this.snapshotVersion=i,this.lastLimboFreeSnapshotVersion=a,this.resumeToken=u,this.expectedCount=l}withSequenceNumber(e){return new dn(this.target,this.targetId,this.purpose,e,this.snapshotVersion,this.lastLimboFreeSnapshotVersion,this.resumeToken,this.expectedCount)}withResumeToken(e,t){return new dn(this.target,this.targetId,this.purpose,this.sequenceNumber,t,this.lastLimboFreeSnapshotVersion,e,null)}withExpectedCount(e){return new dn(this.target,this.targetId,this.purpose,this.sequenceNumber,this.snapshotVersion,this.lastLimboFreeSnapshotVersion,this.resumeToken,e)}withLastLimboFreeSnapshotVersion(e){return new dn(this.target,this.targetId,this.purpose,this.sequenceNumber,this.snapshotVersion,e,this.resumeToken,this.expectedCount)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class hy{constructor(e){this.gt=e}}function dy(n){const e=iy({parent:n.parent,structuredQuery:n.structuredQuery});return n.limitType==="LAST"?Yo(e,e.limit,"L"):e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class fy{constructor(){this.Dn=new my}addToCollectionParentIndex(e,t){return this.Dn.add(t),k.resolve()}getCollectionParents(e,t){return k.resolve(this.Dn.getEntries(t))}addFieldIndex(e,t){return k.resolve()}deleteFieldIndex(e,t){return k.resolve()}deleteAllFieldIndexes(e){return k.resolve()}createTargetIndexes(e,t){return k.resolve()}getDocumentsMatchingTarget(e,t){return k.resolve(null)}getIndexType(e,t){return k.resolve(0)}getFieldIndexes(e,t){return k.resolve([])}getNextCollectionGroupToUpdate(e){return k.resolve(null)}getMinOffset(e,t){return k.resolve(vn.min())}getMinOffsetFromCollectionGroup(e,t){return k.resolve(vn.min())}updateCollectionGroup(e,t,r){return k.resolve()}updateIndexEntries(e,t){return k.resolve()}}class my{constructor(){this.index={}}add(e){const t=e.lastSegment(),r=e.popLast(),s=this.index[t]||new Fe(Se.comparator),i=!s.has(r);return this.index[t]=s.add(r),i}has(e){const t=e.lastSegment(),r=e.popLast(),s=this.index[t];return s&&s.has(r)}getEntries(e){return(this.index[e]||new Fe(Se.comparator)).toArray()}}/**
 * @license
 * Copyright 2018 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Vc={didRun:!1,sequenceNumbersCollected:0,targetsRemoved:0,documentsRemoved:0},ed=41943040;class lt{static withCacheSize(e){return new lt(e,lt.DEFAULT_COLLECTION_PERCENTILE,lt.DEFAULT_MAX_SEQUENCE_NUMBERS_TO_COLLECT)}constructor(e,t,r){this.cacheSizeCollectionThreshold=e,this.percentileToCollect=t,this.maximumSequenceNumbersToCollect=r}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */lt.DEFAULT_COLLECTION_PERCENTILE=10,lt.DEFAULT_MAX_SEQUENCE_NUMBERS_TO_COLLECT=1e3,lt.DEFAULT=new lt(ed,lt.DEFAULT_COLLECTION_PERCENTILE,lt.DEFAULT_MAX_SEQUENCE_NUMBERS_TO_COLLECT),lt.DISABLED=new lt(-1,0,0);/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Sr{constructor(e){this._r=e}next(){return this._r+=2,this._r}static ar(){return new Sr(0)}static ur(){return new Sr(-1)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Dc="LruGarbageCollector",py=1048576;function Oc([n,e],[t,r]){const s=he(n,t);return s===0?he(e,r):s}class gy{constructor(e){this.Tr=e,this.buffer=new Fe(Oc),this.Ir=0}dr(){return++this.Ir}Er(e){const t=[e,this.dr()];if(this.buffer.size<this.Tr)this.buffer=this.buffer.add(t);else{const r=this.buffer.last();Oc(t,r)<0&&(this.buffer=this.buffer.delete(r).add(t))}}get maxValue(){return this.buffer.last()[0]}}class _y{constructor(e,t,r){this.garbageCollector=e,this.asyncQueue=t,this.localStore=r,this.Ar=null}start(){this.garbageCollector.params.cacheSizeCollectionThreshold!==-1&&this.Rr(6e4)}stop(){this.Ar&&(this.Ar.cancel(),this.Ar=null)}get started(){return this.Ar!==null}Rr(e){G(Dc,`Garbage collection scheduled in ${e}ms`),this.Ar=this.asyncQueue.enqueueAfterDelay("lru_garbage_collection",e,(async()=>{this.Ar=null;try{await this.localStore.collectGarbage(this.garbageCollector)}catch(t){Dr(t)?G(Dc,"Ignoring IndexedDB error during garbage collection: ",t):await Vr(t)}await this.Rr(3e5)}))}}class yy{constructor(e,t){this.Vr=e,this.params=t}calculateTargetCount(e,t){return this.Vr.mr(e).next((r=>Math.floor(t/100*r)))}nthSequenceNumber(e,t){if(t===0)return k.resolve(Xi.ue);const r=new gy(t);return this.Vr.forEachTarget(e,(s=>r.Er(s.sequenceNumber))).next((()=>this.Vr.gr(e,(s=>r.Er(s))))).next((()=>r.maxValue))}removeTargets(e,t,r){return this.Vr.removeTargets(e,t,r)}removeOrphanedDocuments(e,t){return this.Vr.removeOrphanedDocuments(e,t)}collect(e,t){return this.params.cacheSizeCollectionThreshold===-1?(G("LruGarbageCollector","Garbage collection skipped; disabled"),k.resolve(Vc)):this.getCacheSize(e).next((r=>r<this.params.cacheSizeCollectionThreshold?(G("LruGarbageCollector",`Garbage collection skipped; Cache size ${r} is lower than threshold ${this.params.cacheSizeCollectionThreshold}`),Vc):this.pr(e,t)))}getCacheSize(e){return this.Vr.getCacheSize(e)}pr(e,t){let r,s,i,a,u,l,d;const m=Date.now();return this.calculateTargetCount(e,this.params.percentileToCollect).next((y=>(y>this.params.maximumSequenceNumbersToCollect?(G("LruGarbageCollector",`Capping sequence numbers to collect down to the maximum of ${this.params.maximumSequenceNumbersToCollect} from ${y}`),s=this.params.maximumSequenceNumbersToCollect):s=y,a=Date.now(),this.nthSequenceNumber(e,s)))).next((y=>(r=y,u=Date.now(),this.removeTargets(e,r,t)))).next((y=>(i=y,l=Date.now(),this.removeOrphanedDocuments(e,r)))).next((y=>(d=Date.now(),ur()<=fe.DEBUG&&G("LruGarbageCollector",`LRU Garbage Collection
	Counted targets in ${a-m}ms
	Determined least recently used ${s} in `+(u-a)+`ms
	Removed ${i} targets in `+(l-u)+`ms
	Removed ${y} documents in `+(d-l)+`ms
Total Duration: ${d-m}ms`),k.resolve({didRun:!0,sequenceNumbersCollected:s,targetsRemoved:i,documentsRemoved:y}))))}}function vy(n,e){return new yy(n,e)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class wy{constructor(){this.changes=new Gn((e=>e.toString()),((e,t)=>e.isEqual(t))),this.changesApplied=!1}addEntry(e){this.assertNotApplied(),this.changes.set(e.key,e)}removeEntry(e,t){this.assertNotApplied(),this.changes.set(e,He.newInvalidDocument(e).setReadTime(t))}getEntry(e,t){this.assertNotApplied();const r=this.changes.get(t);return r!==void 0?k.resolve(r):this.getFromCache(e,t)}getEntries(e,t){return this.getAllFromCache(e,t)}apply(e){return this.assertNotApplied(),this.changesApplied=!0,this.applyChanges(e)}assertNotApplied(){}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ty{constructor(e,t){this.overlayedDocument=e,this.mutatedFields=t}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ey{constructor(e,t,r,s){this.remoteDocumentCache=e,this.mutationQueue=t,this.documentOverlayCache=r,this.indexManager=s}getDocument(e,t){let r=null;return this.documentOverlayCache.getOverlay(e,t).next((s=>(r=s,this.remoteDocumentCache.getEntry(e,t)))).next((s=>(r!==null&&fs(r.mutation,s,ft.empty(),Re.now()),s)))}getDocuments(e,t){return this.remoteDocumentCache.getEntries(e,t).next((r=>this.getLocalViewOfDocuments(e,r,me()).next((()=>r))))}getLocalViewOfDocuments(e,t,r=me()){const s=Un();return this.populateOverlays(e,s,t).next((()=>this.computeViews(e,t,s,r).next((i=>{let a=is();return i.forEach(((u,l)=>{a=a.insert(u,l.overlayedDocument)})),a}))))}getOverlayedDocuments(e,t){const r=Un();return this.populateOverlays(e,r,t).next((()=>this.computeViews(e,t,r,me())))}populateOverlays(e,t,r){const s=[];return r.forEach((i=>{t.has(i)||s.push(i)})),this.documentOverlayCache.getOverlays(e,s).next((i=>{i.forEach(((a,u)=>{t.set(a,u)}))}))}computeViews(e,t,r,s){let i=Qt();const a=ds(),u=(function(){return ds()})();return t.forEach(((l,d)=>{const m=r.get(d.key);s.has(d.key)&&(m===void 0||m.mutation instanceof xn)?i=i.insert(d.key,d):m!==void 0?(a.set(d.key,m.mutation.getFieldMask()),fs(m.mutation,d,m.mutation.getFieldMask(),Re.now())):a.set(d.key,ft.empty())})),this.recalculateAndSaveOverlays(e,i).next((l=>(l.forEach(((d,m)=>a.set(d,m))),t.forEach(((d,m)=>{var y;return u.set(d,new Ty(m,(y=a.get(d))!==null&&y!==void 0?y:null))})),u)))}recalculateAndSaveOverlays(e,t){const r=ds();let s=new Pe(((a,u)=>a-u)),i=me();return this.mutationQueue.getAllMutationBatchesAffectingDocumentKeys(e,t).next((a=>{for(const u of a)u.keys().forEach((l=>{const d=t.get(l);if(d===null)return;let m=r.get(l)||ft.empty();m=u.applyToLocalView(d,m),r.set(l,m);const y=(s.get(u.batchId)||me()).add(l);s=s.insert(u.batchId,y)}))})).next((()=>{const a=[],u=s.getReverseIterator();for(;u.hasNext();){const l=u.getNext(),d=l.key,m=l.value,y=Vh();m.forEach((T=>{if(!i.has(T)){const S=Fh(t.get(T),r.get(T));S!==null&&y.set(T,S),i=i.add(T)}})),a.push(this.documentOverlayCache.saveOverlays(e,d,y))}return k.waitFor(a)})).next((()=>r))}recalculateAndSaveOverlaysForDocumentKeys(e,t){return this.remoteDocumentCache.getEntries(e,t).next((r=>this.recalculateAndSaveOverlays(e,r)))}getDocumentsMatchingQuery(e,t,r,s){return(function(a){return Z.isDocumentKey(a.path)&&a.collectionGroup===null&&a.filters.length===0})(t)?this.getDocumentsMatchingDocumentQuery(e,t.path):S_(t)?this.getDocumentsMatchingCollectionGroupQuery(e,t,r,s):this.getDocumentsMatchingCollectionQuery(e,t,r,s)}getNextDocuments(e,t,r,s){return this.remoteDocumentCache.getAllFromCollectionGroup(e,t,r,s).next((i=>{const a=s-i.size>0?this.documentOverlayCache.getOverlaysForCollectionGroup(e,t,r.largestBatchId,s-i.size):k.resolve(Un());let u=_s,l=i;return a.next((d=>k.forEach(d,((m,y)=>(u<y.largestBatchId&&(u=y.largestBatchId),i.get(m)?k.resolve():this.remoteDocumentCache.getEntry(e,m).next((T=>{l=l.insert(m,T)}))))).next((()=>this.populateOverlays(e,d,i))).next((()=>this.computeViews(e,l,d,me()))).next((m=>({batchId:u,changes:Nh(m)})))))}))}getDocumentsMatchingDocumentQuery(e,t){return this.getDocument(e,new Z(t)).next((r=>{let s=is();return r.isFoundDocument()&&(s=s.insert(r.key,r)),s}))}getDocumentsMatchingCollectionGroupQuery(e,t,r,s){const i=t.collectionGroup;let a=is();return this.indexManager.getCollectionParents(e,i).next((u=>k.forEach(u,(l=>{const d=(function(y,T){return new Zi(T,null,y.explicitOrderBy.slice(),y.filters.slice(),y.limit,y.limitType,y.startAt,y.endAt)})(t,l.child(i));return this.getDocumentsMatchingCollectionQuery(e,d,r,s).next((m=>{m.forEach(((y,T)=>{a=a.insert(y,T)}))}))})).next((()=>a))))}getDocumentsMatchingCollectionQuery(e,t,r,s){let i;return this.documentOverlayCache.getOverlaysForCollection(e,t.path,r.largestBatchId).next((a=>(i=a,this.remoteDocumentCache.getDocumentsMatchingQuery(e,t,r,i,s)))).next((a=>{i.forEach(((l,d)=>{const m=d.getKey();a.get(m)===null&&(a=a.insert(m,He.newInvalidDocument(m)))}));let u=is();return a.forEach(((l,d)=>{const m=i.get(l);m!==void 0&&fs(m.mutation,d,ft.empty(),Re.now()),no(t,d)&&(u=u.insert(l,d))})),u}))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Iy{constructor(e){this.serializer=e,this.Br=new Map,this.Lr=new Map}getBundleMetadata(e,t){return k.resolve(this.Br.get(t))}saveBundleMetadata(e,t){return this.Br.set(t.id,(function(s){return{id:s.id,version:s.version,createTime:mt(s.createTime)}})(t)),k.resolve()}getNamedQuery(e,t){return k.resolve(this.Lr.get(t))}saveNamedQuery(e,t){return this.Lr.set(t.name,(function(s){return{name:s.name,query:dy(s.bundledQuery),readTime:mt(s.readTime)}})(t)),k.resolve()}}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class by{constructor(){this.overlays=new Pe(Z.comparator),this.kr=new Map}getOverlay(e,t){return k.resolve(this.overlays.get(t))}getOverlays(e,t){const r=Un();return k.forEach(t,(s=>this.getOverlay(e,s).next((i=>{i!==null&&r.set(s,i)})))).next((()=>r))}saveOverlays(e,t,r){return r.forEach(((s,i)=>{this.wt(e,t,i)})),k.resolve()}removeOverlaysForBatchId(e,t,r){const s=this.kr.get(r);return s!==void 0&&(s.forEach((i=>this.overlays=this.overlays.remove(i))),this.kr.delete(r)),k.resolve()}getOverlaysForCollection(e,t,r){const s=Un(),i=t.length+1,a=new Z(t.child("")),u=this.overlays.getIteratorFrom(a);for(;u.hasNext();){const l=u.getNext().value,d=l.getKey();if(!t.isPrefixOf(d.path))break;d.path.length===i&&l.largestBatchId>r&&s.set(l.getKey(),l)}return k.resolve(s)}getOverlaysForCollectionGroup(e,t,r,s){let i=new Pe(((d,m)=>d-m));const a=this.overlays.getIterator();for(;a.hasNext();){const d=a.getNext().value;if(d.getKey().getCollectionGroup()===t&&d.largestBatchId>r){let m=i.get(d.largestBatchId);m===null&&(m=Un(),i=i.insert(d.largestBatchId,m)),m.set(d.getKey(),d)}}const u=Un(),l=i.getIterator();for(;l.hasNext()&&(l.getNext().value.forEach(((d,m)=>u.set(d,m))),!(u.size()>=s)););return k.resolve(u)}wt(e,t,r){const s=this.overlays.get(r.key);if(s!==null){const a=this.kr.get(s.largestBatchId).delete(r.key);this.kr.set(s.largestBatchId,a)}this.overlays=this.overlays.insert(r.key,new z_(t,r));let i=this.kr.get(t);i===void 0&&(i=me(),this.kr.set(t,i)),this.kr.set(t,i.add(r.key))}}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ay{constructor(){this.sessionToken=Ye.EMPTY_BYTE_STRING}getSessionToken(e){return k.resolve(this.sessionToken)}setSessionToken(e,t){return this.sessionToken=t,k.resolve()}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Da{constructor(){this.qr=new Fe(We.Qr),this.$r=new Fe(We.Ur)}isEmpty(){return this.qr.isEmpty()}addReference(e,t){const r=new We(e,t);this.qr=this.qr.add(r),this.$r=this.$r.add(r)}Kr(e,t){e.forEach((r=>this.addReference(r,t)))}removeReference(e,t){this.Wr(new We(e,t))}Gr(e,t){e.forEach((r=>this.removeReference(r,t)))}zr(e){const t=new Z(new Se([])),r=new We(t,e),s=new We(t,e+1),i=[];return this.$r.forEachInRange([r,s],(a=>{this.Wr(a),i.push(a.key)})),i}jr(){this.qr.forEach((e=>this.Wr(e)))}Wr(e){this.qr=this.qr.delete(e),this.$r=this.$r.delete(e)}Jr(e){const t=new Z(new Se([])),r=new We(t,e),s=new We(t,e+1);let i=me();return this.$r.forEachInRange([r,s],(a=>{i=i.add(a.key)})),i}containsKey(e){const t=new We(e,0),r=this.qr.firstAfterOrEqual(t);return r!==null&&e.isEqual(r.key)}}class We{constructor(e,t){this.key=e,this.Hr=t}static Qr(e,t){return Z.comparator(e.key,t.key)||he(e.Hr,t.Hr)}static Ur(e,t){return he(e.Hr,t.Hr)||Z.comparator(e.key,t.key)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class xy{constructor(e,t){this.indexManager=e,this.referenceDelegate=t,this.mutationQueue=[],this.er=1,this.Yr=new Fe(We.Qr)}checkEmpty(e){return k.resolve(this.mutationQueue.length===0)}addMutationBatch(e,t,r,s){const i=this.er;this.er++,this.mutationQueue.length>0&&this.mutationQueue[this.mutationQueue.length-1];const a=new q_(i,t,r,s);this.mutationQueue.push(a);for(const u of s)this.Yr=this.Yr.add(new We(u.key,i)),this.indexManager.addToCollectionParentIndex(e,u.key.path.popLast());return k.resolve(a)}lookupMutationBatch(e,t){return k.resolve(this.Zr(t))}getNextMutationBatchAfterBatchId(e,t){const r=t+1,s=this.Xr(r),i=s<0?0:s;return k.resolve(this.mutationQueue.length>i?this.mutationQueue[i]:null)}getHighestUnacknowledgedBatchId(){return k.resolve(this.mutationQueue.length===0?ba:this.er-1)}getAllMutationBatches(e){return k.resolve(this.mutationQueue.slice())}getAllMutationBatchesAffectingDocumentKey(e,t){const r=new We(t,0),s=new We(t,Number.POSITIVE_INFINITY),i=[];return this.Yr.forEachInRange([r,s],(a=>{const u=this.Zr(a.Hr);i.push(u)})),k.resolve(i)}getAllMutationBatchesAffectingDocumentKeys(e,t){let r=new Fe(he);return t.forEach((s=>{const i=new We(s,0),a=new We(s,Number.POSITIVE_INFINITY);this.Yr.forEachInRange([i,a],(u=>{r=r.add(u.Hr)}))})),k.resolve(this.ei(r))}getAllMutationBatchesAffectingQuery(e,t){const r=t.path,s=r.length+1;let i=r;Z.isDocumentKey(i)||(i=i.child(""));const a=new We(new Z(i),0);let u=new Fe(he);return this.Yr.forEachWhile((l=>{const d=l.key.path;return!!r.isPrefixOf(d)&&(d.length===s&&(u=u.add(l.Hr)),!0)}),a),k.resolve(this.ei(u))}ei(e){const t=[];return e.forEach((r=>{const s=this.Zr(r);s!==null&&t.push(s)})),t}removeMutationBatch(e,t){ge(this.ti(t.batchId,"removed")===0,55003),this.mutationQueue.shift();let r=this.Yr;return k.forEach(t.mutations,(s=>{const i=new We(s.key,t.batchId);return r=r.delete(i),this.referenceDelegate.markPotentiallyOrphaned(e,s.key)})).next((()=>{this.Yr=r}))}rr(e){}containsKey(e,t){const r=new We(t,0),s=this.Yr.firstAfterOrEqual(r);return k.resolve(t.isEqual(s&&s.key))}performConsistencyCheck(e){return this.mutationQueue.length,k.resolve()}ti(e,t){return this.Xr(e)}Xr(e){return this.mutationQueue.length===0?0:e-this.mutationQueue[0].batchId}Zr(e){const t=this.Xr(e);return t<0||t>=this.mutationQueue.length?null:this.mutationQueue[t]}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Sy{constructor(e){this.ni=e,this.docs=(function(){return new Pe(Z.comparator)})(),this.size=0}setIndexManager(e){this.indexManager=e}addEntry(e,t){const r=t.key,s=this.docs.get(r),i=s?s.size:0,a=this.ni(t);return this.docs=this.docs.insert(r,{document:t.mutableCopy(),size:a}),this.size+=a-i,this.indexManager.addToCollectionParentIndex(e,r.path.popLast())}removeEntry(e){const t=this.docs.get(e);t&&(this.docs=this.docs.remove(e),this.size-=t.size)}getEntry(e,t){const r=this.docs.get(t);return k.resolve(r?r.document.mutableCopy():He.newInvalidDocument(t))}getEntries(e,t){let r=Qt();return t.forEach((s=>{const i=this.docs.get(s);r=r.insert(s,i?i.document.mutableCopy():He.newInvalidDocument(s))})),k.resolve(r)}getDocumentsMatchingQuery(e,t,r,s){let i=Qt();const a=t.path,u=new Z(a.child("__id-9223372036854775808__")),l=this.docs.getIteratorFrom(u);for(;l.hasNext();){const{key:d,value:{document:m}}=l.getNext();if(!a.isPrefixOf(d.path))break;d.path.length>a.length+1||s_(r_(m),r)<=0||(s.has(m.key)||no(t,m))&&(i=i.insert(m.key,m.mutableCopy()))}return k.resolve(i)}getAllFromCollectionGroup(e,t,r,s){Y(9500)}ri(e,t){return k.forEach(this.docs,(r=>t(r)))}newChangeBuffer(e){return new Ry(this)}getSize(e){return k.resolve(this.size)}}class Ry extends wy{constructor(e){super(),this.Or=e}applyChanges(e){const t=[];return this.changes.forEach(((r,s)=>{s.isValidDocument()?t.push(this.Or.addEntry(e,s)):this.Or.removeEntry(r)})),k.waitFor(t)}getFromCache(e,t){return this.Or.getEntry(e,t)}getAllFromCache(e,t){return this.Or.getEntries(e,t)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Py{constructor(e){this.persistence=e,this.ii=new Gn((t=>Sa(t)),Ra),this.lastRemoteSnapshotVersion=ne.min(),this.highestTargetId=0,this.si=0,this.oi=new Da,this.targetCount=0,this._i=Sr.ar()}forEachTarget(e,t){return this.ii.forEach(((r,s)=>t(s))),k.resolve()}getLastRemoteSnapshotVersion(e){return k.resolve(this.lastRemoteSnapshotVersion)}getHighestSequenceNumber(e){return k.resolve(this.si)}allocateTargetId(e){return this.highestTargetId=this._i.next(),k.resolve(this.highestTargetId)}setTargetsMetadata(e,t,r){return r&&(this.lastRemoteSnapshotVersion=r),t>this.si&&(this.si=t),k.resolve()}hr(e){this.ii.set(e.target,e);const t=e.targetId;t>this.highestTargetId&&(this._i=new Sr(t),this.highestTargetId=t),e.sequenceNumber>this.si&&(this.si=e.sequenceNumber)}addTargetData(e,t){return this.hr(t),this.targetCount+=1,k.resolve()}updateTargetData(e,t){return this.hr(t),k.resolve()}removeTargetData(e,t){return this.ii.delete(t.target),this.oi.zr(t.targetId),this.targetCount-=1,k.resolve()}removeTargets(e,t,r){let s=0;const i=[];return this.ii.forEach(((a,u)=>{u.sequenceNumber<=t&&r.get(u.targetId)===null&&(this.ii.delete(a),i.push(this.removeMatchingKeysForTargetId(e,u.targetId)),s++)})),k.waitFor(i).next((()=>s))}getTargetCount(e){return k.resolve(this.targetCount)}getTargetData(e,t){const r=this.ii.get(t)||null;return k.resolve(r)}addMatchingKeys(e,t,r){return this.oi.Kr(t,r),k.resolve()}removeMatchingKeys(e,t,r){this.oi.Gr(t,r);const s=this.persistence.referenceDelegate,i=[];return s&&t.forEach((a=>{i.push(s.markPotentiallyOrphaned(e,a))})),k.waitFor(i)}removeMatchingKeysForTargetId(e,t){return this.oi.zr(t),k.resolve()}getMatchingKeysForTargetId(e,t){const r=this.oi.Jr(t);return k.resolve(r)}containsKey(e,t){return k.resolve(this.oi.containsKey(t))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class td{constructor(e,t){this.ai={},this.overlays={},this.ui=new Xi(0),this.ci=!1,this.ci=!0,this.li=new Ay,this.referenceDelegate=e(this),this.hi=new Py(this),this.indexManager=new fy,this.remoteDocumentCache=(function(s){return new Sy(s)})((r=>this.referenceDelegate.Pi(r))),this.serializer=new hy(t),this.Ti=new Iy(this.serializer)}start(){return Promise.resolve()}shutdown(){return this.ci=!1,Promise.resolve()}get started(){return this.ci}setDatabaseDeletedListener(){}setNetworkEnabled(){}getIndexManager(e){return this.indexManager}getDocumentOverlayCache(e){let t=this.overlays[e.toKey()];return t||(t=new by,this.overlays[e.toKey()]=t),t}getMutationQueue(e,t){let r=this.ai[e.toKey()];return r||(r=new xy(t,this.referenceDelegate),this.ai[e.toKey()]=r),r}getGlobalsCache(){return this.li}getTargetCache(){return this.hi}getRemoteDocumentCache(){return this.remoteDocumentCache}getBundleCache(){return this.Ti}runTransaction(e,t,r){G("MemoryPersistence","Starting transaction:",e);const s=new Cy(this.ui.next());return this.referenceDelegate.Ii(),r(s).next((i=>this.referenceDelegate.di(s).next((()=>i)))).toPromise().then((i=>(s.raiseOnCommittedEvent(),i)))}Ei(e,t){return k.or(Object.values(this.ai).map((r=>()=>r.containsKey(e,t))))}}class Cy extends o_{constructor(e){super(),this.currentSequenceNumber=e}}class Oa{constructor(e){this.persistence=e,this.Ai=new Da,this.Ri=null}static Vi(e){return new Oa(e)}get mi(){if(this.Ri)return this.Ri;throw Y(60996)}addReference(e,t,r){return this.Ai.addReference(r,t),this.mi.delete(r.toString()),k.resolve()}removeReference(e,t,r){return this.Ai.removeReference(r,t),this.mi.add(r.toString()),k.resolve()}markPotentiallyOrphaned(e,t){return this.mi.add(t.toString()),k.resolve()}removeTarget(e,t){this.Ai.zr(t.targetId).forEach((s=>this.mi.add(s.toString())));const r=this.persistence.getTargetCache();return r.getMatchingKeysForTargetId(e,t.targetId).next((s=>{s.forEach((i=>this.mi.add(i.toString())))})).next((()=>r.removeTargetData(e,t)))}Ii(){this.Ri=new Set}di(e){const t=this.persistence.getRemoteDocumentCache().newChangeBuffer();return k.forEach(this.mi,(r=>{const s=Z.fromPath(r);return this.fi(e,s).next((i=>{i||t.removeEntry(s,ne.min())}))})).next((()=>(this.Ri=null,t.apply(e))))}updateLimboDocument(e,t){return this.fi(e,t).next((r=>{r?this.mi.delete(t.toString()):this.mi.add(t.toString())}))}Pi(e){return 0}fi(e,t){return k.or([()=>k.resolve(this.Ai.containsKey(t)),()=>this.persistence.getTargetCache().containsKey(e,t),()=>this.persistence.Ei(e,t)])}}class qi{constructor(e,t){this.persistence=e,this.gi=new Gn((r=>c_(r.path)),((r,s)=>r.isEqual(s))),this.garbageCollector=vy(this,t)}static Vi(e,t){return new qi(e,t)}Ii(){}di(e){return k.resolve()}forEachTarget(e,t){return this.persistence.getTargetCache().forEachTarget(e,t)}mr(e){const t=this.yr(e);return this.persistence.getTargetCache().getTargetCount(e).next((r=>t.next((s=>r+s))))}yr(e){let t=0;return this.gr(e,(r=>{t++})).next((()=>t))}gr(e,t){return k.forEach(this.gi,((r,s)=>this.Sr(e,r,s).next((i=>i?k.resolve():t(s)))))}removeTargets(e,t,r){return this.persistence.getTargetCache().removeTargets(e,t,r)}removeOrphanedDocuments(e,t){let r=0;const s=this.persistence.getRemoteDocumentCache(),i=s.newChangeBuffer();return s.ri(e,(a=>this.Sr(e,a,t).next((u=>{u||(r++,i.removeEntry(a,ne.min()))})))).next((()=>i.apply(e))).next((()=>r))}markPotentiallyOrphaned(e,t){return this.gi.set(t,e.currentSequenceNumber),k.resolve()}removeTarget(e,t){const r=t.withSequenceNumber(e.currentSequenceNumber);return this.persistence.getTargetCache().updateTargetData(e,r)}addReference(e,t,r){return this.gi.set(r,e.currentSequenceNumber),k.resolve()}removeReference(e,t,r){return this.gi.set(r,e.currentSequenceNumber),k.resolve()}updateLimboDocument(e,t){return this.gi.set(t,e.currentSequenceNumber),k.resolve()}Pi(e){let t=e.key.toString().length;return e.isFoundDocument()&&(t+=wi(e.data.value)),t}Sr(e,t,r){return k.or([()=>this.persistence.Ei(e,t),()=>this.persistence.getTargetCache().containsKey(e,t),()=>{const s=this.gi.get(t);return k.resolve(s!==void 0&&s>r)}])}getCacheSize(e){return this.persistence.getRemoteDocumentCache().getSize(e)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ma{constructor(e,t,r,s){this.targetId=e,this.fromCache=t,this.Is=r,this.ds=s}static Es(e,t){let r=me(),s=me();for(const i of t.docChanges)switch(i.type){case 0:r=r.add(i.doc.key);break;case 1:s=s.add(i.doc.key)}return new Ma(e,t.fromCache,r,s)}}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ky{constructor(){this._documentReadCount=0}get documentReadCount(){return this._documentReadCount}incrementDocumentReadCount(e){this._documentReadCount+=e}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ny{constructor(){this.As=!1,this.Rs=!1,this.Vs=100,this.fs=(function(){return If()?8:a_(rt())>0?6:4})()}initialize(e,t){this.gs=e,this.indexManager=t,this.As=!0}getDocumentsMatchingQuery(e,t,r,s){const i={result:null};return this.ps(e,t).next((a=>{i.result=a})).next((()=>{if(!i.result)return this.ys(e,t,s,r).next((a=>{i.result=a}))})).next((()=>{if(i.result)return;const a=new ky;return this.ws(e,t,a).next((u=>{if(i.result=u,this.Rs)return this.Ss(e,t,a,u.size)}))})).next((()=>i.result))}Ss(e,t,r,s){return r.documentReadCount<this.Vs?(ur()<=fe.DEBUG&&G("QueryEngine","SDK will not create cache indexes for query:",hr(t),"since it only creates cache indexes for collection contains","more than or equal to",this.Vs,"documents"),k.resolve()):(ur()<=fe.DEBUG&&G("QueryEngine","Query:",hr(t),"scans",r.documentReadCount,"local documents and returns",s,"documents as results."),r.documentReadCount>this.fs*s?(ur()<=fe.DEBUG&&G("QueryEngine","The SDK decides to create cache indexes for query:",hr(t),"as using cache indexes may help improve performance."),this.indexManager.createTargetIndexes(e,kt(t))):k.resolve())}ps(e,t){if(Ic(t))return k.resolve(null);let r=kt(t);return this.indexManager.getIndexType(e,r).next((s=>s===0?null:(t.limit!==null&&s===1&&(t=Yo(t,null,"F"),r=kt(t)),this.indexManager.getDocumentsMatchingTarget(e,r).next((i=>{const a=me(...i);return this.gs.getDocuments(e,a).next((u=>this.indexManager.getMinOffset(e,r).next((l=>{const d=this.bs(t,u);return this.Ds(t,d,a,l.readTime)?this.ps(e,Yo(t,null,"F")):this.vs(e,d,t,l)}))))})))))}ys(e,t,r,s){return Ic(t)||s.isEqual(ne.min())?k.resolve(null):this.gs.getDocuments(e,r).next((i=>{const a=this.bs(t,i);return this.Ds(t,a,r,s)?k.resolve(null):(ur()<=fe.DEBUG&&G("QueryEngine","Re-using previous result from %s to execute query: %s",s.toString(),hr(t)),this.vs(e,a,t,n_(s,_s)).next((u=>u)))}))}bs(e,t){let r=new Fe(Ch(e));return t.forEach(((s,i)=>{no(e,i)&&(r=r.add(i))})),r}Ds(e,t,r,s){if(e.limit===null)return!1;if(r.size!==t.size)return!0;const i=e.limitType==="F"?t.last():t.first();return!!i&&(i.hasPendingWrites||i.version.compareTo(s)>0)}ws(e,t,r){return ur()<=fe.DEBUG&&G("QueryEngine","Using full collection scan to execute query:",hr(t)),this.gs.getDocumentsMatchingQuery(e,t,vn.min(),r)}vs(e,t,r,s){return this.gs.getDocumentsMatchingQuery(e,r,s).next((i=>(t.forEach((a=>{i=i.insert(a.key,a)})),i)))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const La="LocalStore",Vy=3e8;class Dy{constructor(e,t,r,s){this.persistence=e,this.Cs=t,this.serializer=s,this.Fs=new Pe(he),this.Ms=new Gn((i=>Sa(i)),Ra),this.xs=new Map,this.Os=e.getRemoteDocumentCache(),this.hi=e.getTargetCache(),this.Ti=e.getBundleCache(),this.Ns(r)}Ns(e){this.documentOverlayCache=this.persistence.getDocumentOverlayCache(e),this.indexManager=this.persistence.getIndexManager(e),this.mutationQueue=this.persistence.getMutationQueue(e,this.indexManager),this.localDocuments=new Ey(this.Os,this.mutationQueue,this.documentOverlayCache,this.indexManager),this.Os.setIndexManager(this.indexManager),this.Cs.initialize(this.localDocuments,this.indexManager)}collectGarbage(e){return this.persistence.runTransaction("Collect garbage","readwrite-primary",(t=>e.collect(t,this.Fs)))}}function Oy(n,e,t,r){return new Dy(n,e,t,r)}async function nd(n,e){const t=se(n);return await t.persistence.runTransaction("Handle user change","readonly",(r=>{let s;return t.mutationQueue.getAllMutationBatches(r).next((i=>(s=i,t.Ns(e),t.mutationQueue.getAllMutationBatches(r)))).next((i=>{const a=[],u=[];let l=me();for(const d of s){a.push(d.batchId);for(const m of d.mutations)l=l.add(m.key)}for(const d of i){u.push(d.batchId);for(const m of d.mutations)l=l.add(m.key)}return t.localDocuments.getDocuments(r,l).next((d=>({Bs:d,removedBatchIds:a,addedBatchIds:u})))}))}))}function My(n,e){const t=se(n);return t.persistence.runTransaction("Acknowledge batch","readwrite-primary",(r=>{const s=e.batch.keys(),i=t.Os.newChangeBuffer({trackRemovals:!0});return(function(u,l,d,m){const y=d.batch,T=y.keys();let S=k.resolve();return T.forEach((M=>{S=S.next((()=>m.getEntry(l,M))).next((W=>{const j=d.docVersions.get(M);ge(j!==null,48541),W.version.compareTo(j)<0&&(y.applyToRemoteDocument(W,d),W.isValidDocument()&&(W.setReadTime(d.commitVersion),m.addEntry(W)))}))})),S.next((()=>u.mutationQueue.removeMutationBatch(l,y)))})(t,r,e,i).next((()=>i.apply(r))).next((()=>t.mutationQueue.performConsistencyCheck(r))).next((()=>t.documentOverlayCache.removeOverlaysForBatchId(r,s,e.batch.batchId))).next((()=>t.localDocuments.recalculateAndSaveOverlaysForDocumentKeys(r,(function(u){let l=me();for(let d=0;d<u.mutationResults.length;++d)u.mutationResults[d].transformResults.length>0&&(l=l.add(u.batch.mutations[d].key));return l})(e)))).next((()=>t.localDocuments.getDocuments(r,s)))}))}function rd(n){const e=se(n);return e.persistence.runTransaction("Get last remote snapshot version","readonly",(t=>e.hi.getLastRemoteSnapshotVersion(t)))}function Ly(n,e){const t=se(n),r=e.snapshotVersion;let s=t.Fs;return t.persistence.runTransaction("Apply remote event","readwrite-primary",(i=>{const a=t.Os.newChangeBuffer({trackRemovals:!0});s=t.Fs;const u=[];e.targetChanges.forEach(((m,y)=>{const T=s.get(y);if(!T)return;u.push(t.hi.removeMatchingKeys(i,m.removedDocuments,y).next((()=>t.hi.addMatchingKeys(i,m.addedDocuments,y))));let S=T.withSequenceNumber(i.currentSequenceNumber);e.targetMismatches.get(y)!==null?S=S.withResumeToken(Ye.EMPTY_BYTE_STRING,ne.min()).withLastLimboFreeSnapshotVersion(ne.min()):m.resumeToken.approximateByteSize()>0&&(S=S.withResumeToken(m.resumeToken,r)),s=s.insert(y,S),(function(W,j,ae){return W.resumeToken.approximateByteSize()===0||j.snapshotVersion.toMicroseconds()-W.snapshotVersion.toMicroseconds()>=Vy?!0:ae.addedDocuments.size+ae.modifiedDocuments.size+ae.removedDocuments.size>0})(T,S,m)&&u.push(t.hi.updateTargetData(i,S))}));let l=Qt(),d=me();if(e.documentUpdates.forEach((m=>{e.resolvedLimboDocuments.has(m)&&u.push(t.persistence.referenceDelegate.updateLimboDocument(i,m))})),u.push(jy(i,a,e.documentUpdates).next((m=>{l=m.Ls,d=m.ks}))),!r.isEqual(ne.min())){const m=t.hi.getLastRemoteSnapshotVersion(i).next((y=>t.hi.setTargetsMetadata(i,i.currentSequenceNumber,r)));u.push(m)}return k.waitFor(u).next((()=>a.apply(i))).next((()=>t.localDocuments.getLocalViewOfDocuments(i,l,d))).next((()=>l))})).then((i=>(t.Fs=s,i)))}function jy(n,e,t){let r=me(),s=me();return t.forEach((i=>r=r.add(i))),e.getEntries(n,r).next((i=>{let a=Qt();return t.forEach(((u,l)=>{const d=i.get(u);l.isFoundDocument()!==d.isFoundDocument()&&(s=s.add(u)),l.isNoDocument()&&l.version.isEqual(ne.min())?(e.removeEntry(u,l.readTime),a=a.insert(u,l)):!d.isValidDocument()||l.version.compareTo(d.version)>0||l.version.compareTo(d.version)===0&&d.hasPendingWrites?(e.addEntry(l),a=a.insert(u,l)):G(La,"Ignoring outdated watch update for ",u,". Current version:",d.version," Watch version:",l.version)})),{Ls:a,ks:s}}))}function Fy(n,e){const t=se(n);return t.persistence.runTransaction("Get next mutation batch","readonly",(r=>(e===void 0&&(e=ba),t.mutationQueue.getNextMutationBatchAfterBatchId(r,e))))}function Uy(n,e){const t=se(n);return t.persistence.runTransaction("Allocate target","readwrite",(r=>{let s;return t.hi.getTargetData(r,e).next((i=>i?(s=i,k.resolve(s)):t.hi.allocateTargetId(r).next((a=>(s=new dn(e,a,"TargetPurposeListen",r.currentSequenceNumber),t.hi.addTargetData(r,s).next((()=>s)))))))})).then((r=>{const s=t.Fs.get(r.targetId);return(s===null||r.snapshotVersion.compareTo(s.snapshotVersion)>0)&&(t.Fs=t.Fs.insert(r.targetId,r),t.Ms.set(e,r.targetId)),r}))}async function na(n,e,t){const r=se(n),s=r.Fs.get(e),i=t?"readwrite":"readwrite-primary";try{t||await r.persistence.runTransaction("Release target",i,(a=>r.persistence.referenceDelegate.removeTarget(a,s)))}catch(a){if(!Dr(a))throw a;G(La,`Failed to update sequence numbers for target ${e}: ${a}`)}r.Fs=r.Fs.remove(e),r.Ms.delete(s.target)}function Mc(n,e,t){const r=se(n);let s=ne.min(),i=me();return r.persistence.runTransaction("Execute query","readwrite",(a=>(function(l,d,m){const y=se(l),T=y.Ms.get(m);return T!==void 0?k.resolve(y.Fs.get(T)):y.hi.getTargetData(d,m)})(r,a,kt(e)).next((u=>{if(u)return s=u.lastLimboFreeSnapshotVersion,r.hi.getMatchingKeysForTargetId(a,u.targetId).next((l=>{i=l}))})).next((()=>r.Cs.getDocumentsMatchingQuery(a,e,t?s:ne.min(),t?i:me()))).next((u=>(By(r,P_(e),u),{documents:u,qs:i})))))}function By(n,e,t){let r=n.xs.get(e)||ne.min();t.forEach(((s,i)=>{i.readTime.compareTo(r)>0&&(r=i.readTime)})),n.xs.set(e,r)}class Lc{constructor(){this.activeTargetIds=O_()}Gs(e){this.activeTargetIds=this.activeTargetIds.add(e)}zs(e){this.activeTargetIds=this.activeTargetIds.delete(e)}Ws(){const e={activeTargetIds:this.activeTargetIds.toArray(),updateTimeMs:Date.now()};return JSON.stringify(e)}}class $y{constructor(){this.Fo=new Lc,this.Mo={},this.onlineStateHandler=null,this.sequenceNumberHandler=null}addPendingMutation(e){}updateMutationState(e,t,r){}addLocalQueryTarget(e,t=!0){return t&&this.Fo.Gs(e),this.Mo[e]||"not-current"}updateQueryState(e,t,r){this.Mo[e]=t}removeLocalQueryTarget(e){this.Fo.zs(e)}isLocalQueryTarget(e){return this.Fo.activeTargetIds.has(e)}clearQueryState(e){delete this.Mo[e]}getAllActiveQueryTargets(){return this.Fo.activeTargetIds}isActiveQueryTarget(e){return this.Fo.activeTargetIds.has(e)}start(){return this.Fo=new Lc,Promise.resolve()}handleUserChange(e,t,r){}setOnlineState(e){}shutdown(){}writeSequenceNumber(e){}notifyBundleLoaded(e){}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class qy{xo(e){}shutdown(){}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const jc="ConnectivityMonitor";class Fc{constructor(){this.Oo=()=>this.No(),this.Bo=()=>this.Lo(),this.ko=[],this.qo()}xo(e){this.ko.push(e)}shutdown(){window.removeEventListener("online",this.Oo),window.removeEventListener("offline",this.Bo)}qo(){window.addEventListener("online",this.Oo),window.addEventListener("offline",this.Bo)}No(){G(jc,"Network connectivity changed: AVAILABLE");for(const e of this.ko)e(0)}Lo(){G(jc,"Network connectivity changed: UNAVAILABLE");for(const e of this.ko)e(1)}static C(){return typeof window<"u"&&window.addEventListener!==void 0&&window.removeEventListener!==void 0}}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let di=null;function ra(){return di===null?di=(function(){return 268435456+Math.round(2147483648*Math.random())})():di++,"0x"+di.toString(16)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Po="RestConnection",zy={BatchGetDocuments:"batchGet",Commit:"commit",RunQuery:"runQuery",RunAggregationQuery:"runAggregationQuery"};class Wy{get Qo(){return!1}constructor(e){this.databaseInfo=e,this.databaseId=e.databaseId;const t=e.ssl?"https":"http",r=encodeURIComponent(this.databaseId.projectId),s=encodeURIComponent(this.databaseId.database);this.$o=t+"://"+e.host,this.Uo=`projects/${r}/databases/${s}`,this.Ko=this.databaseId.database===Oi?`project_id=${r}`:`project_id=${r}&database_id=${s}`}Wo(e,t,r,s,i){const a=ra(),u=this.Go(e,t.toUriEncodedString());G(Po,`Sending RPC '${e}' ${a}:`,u,r);const l={"google-cloud-resource-prefix":this.Uo,"x-goog-request-params":this.Ko};this.zo(l,s,i);const{host:d}=new URL(u),m=Pr(d);return this.jo(e,u,l,r,m).then((y=>(G(Po,`Received RPC '${e}' ${a}: `,y),y)),(y=>{throw yn(Po,`RPC '${e}' ${a} failed with error: `,y,"url: ",u,"request:",r),y}))}Jo(e,t,r,s,i,a){return this.Wo(e,t,r,s,i)}zo(e,t,r){e["X-Goog-Api-Client"]=(function(){return"gl-js/ fire/"+Nr})(),e["Content-Type"]="text/plain",this.databaseInfo.appId&&(e["X-Firebase-GMPID"]=this.databaseInfo.appId),t&&t.headers.forEach(((s,i)=>e[i]=s)),r&&r.headers.forEach(((s,i)=>e[i]=s))}Go(e,t){const r=zy[e];return`${this.$o}/v1/${t}:${r}`}terminate(){}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Hy{constructor(e){this.Ho=e.Ho,this.Yo=e.Yo}Zo(e){this.Xo=e}e_(e){this.t_=e}n_(e){this.r_=e}onMessage(e){this.i_=e}close(){this.Yo()}send(e){this.Ho(e)}s_(){this.Xo()}o_(){this.t_()}__(e){this.r_(e)}a_(e){this.i_(e)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const tt="WebChannelConnection";class Gy extends Wy{constructor(e){super(e),this.u_=[],this.forceLongPolling=e.forceLongPolling,this.autoDetectLongPolling=e.autoDetectLongPolling,this.useFetchStreams=e.useFetchStreams,this.longPollingOptions=e.longPollingOptions}jo(e,t,r,s,i){const a=ra();return new Promise(((u,l)=>{const d=new sh;d.setWithCredentials(!0),d.listenOnce(ih.COMPLETE,(()=>{try{switch(d.getLastErrorCode()){case vi.NO_ERROR:const y=d.getResponseJson();G(tt,`XHR for RPC '${e}' ${a} received:`,JSON.stringify(y)),u(y);break;case vi.TIMEOUT:G(tt,`RPC '${e}' ${a} timed out`),l(new K(N.DEADLINE_EXCEEDED,"Request time out"));break;case vi.HTTP_ERROR:const T=d.getStatus();if(G(tt,`RPC '${e}' ${a} failed with status:`,T,"response text:",d.getResponseText()),T>0){let S=d.getResponseJson();Array.isArray(S)&&(S=S[0]);const M=S==null?void 0:S.error;if(M&&M.status&&M.message){const W=(function(ae){const ee=ae.toLowerCase().replace(/_/g,"-");return Object.values(N).indexOf(ee)>=0?ee:N.UNKNOWN})(M.status);l(new K(W,M.message))}else l(new K(N.UNKNOWN,"Server responded with status "+d.getStatus()))}else l(new K(N.UNAVAILABLE,"Connection failed."));break;default:Y(9055,{c_:e,streamId:a,l_:d.getLastErrorCode(),h_:d.getLastError()})}}finally{G(tt,`RPC '${e}' ${a} completed.`)}}));const m=JSON.stringify(s);G(tt,`RPC '${e}' ${a} sending request:`,s),d.send(t,"POST",m,r,15)}))}P_(e,t,r){const s=ra(),i=[this.$o,"/","google.firestore.v1.Firestore","/",e,"/channel"],a=lh(),u=ah(),l={httpSessionIdParam:"gsessionid",initMessageHeaders:{},messageUrlParams:{database:`projects/${this.databaseId.projectId}/databases/${this.databaseId.database}`},sendRawJson:!0,supportsCrossDomainXhr:!0,internalChannelParams:{forwardChannelRequestTimeoutMs:6e5},forceLongPolling:this.forceLongPolling,detectBufferingProxy:this.autoDetectLongPolling},d=this.longPollingOptions.timeoutSeconds;d!==void 0&&(l.longPollingTimeout=Math.round(1e3*d)),this.useFetchStreams&&(l.useFetchStreams=!0),this.zo(l.initMessageHeaders,t,r),l.encodeInitMessageHeaders=!0;const m=i.join("");G(tt,`Creating RPC '${e}' stream ${s}: ${m}`,l);const y=a.createWebChannel(m,l);this.T_(y);let T=!1,S=!1;const M=new Hy({Ho:j=>{S?G(tt,`Not sending because RPC '${e}' stream ${s} is closed:`,j):(T||(G(tt,`Opening RPC '${e}' stream ${s} transport.`),y.open(),T=!0),G(tt,`RPC '${e}' stream ${s} sending:`,j),y.send(j))},Yo:()=>y.close()}),W=(j,ae,ee)=>{j.listen(ae,(le=>{try{ee(le)}catch(ve){setTimeout((()=>{throw ve}),0)}}))};return W(y,ss.EventType.OPEN,(()=>{S||(G(tt,`RPC '${e}' stream ${s} transport opened.`),M.s_())})),W(y,ss.EventType.CLOSE,(()=>{S||(S=!0,G(tt,`RPC '${e}' stream ${s} transport closed`),M.__(),this.I_(y))})),W(y,ss.EventType.ERROR,(j=>{S||(S=!0,yn(tt,`RPC '${e}' stream ${s} transport errored. Name:`,j.name,"Message:",j.message),M.__(new K(N.UNAVAILABLE,"The operation could not be completed")))})),W(y,ss.EventType.MESSAGE,(j=>{var ae;if(!S){const ee=j.data[0];ge(!!ee,16349);const le=ee,ve=(le==null?void 0:le.error)||((ae=le[0])===null||ae===void 0?void 0:ae.error);if(ve){G(tt,`RPC '${e}' stream ${s} received error:`,ve);const Ue=ve.status;let Ee=(function(w){const E=Me[w];if(E!==void 0)return qh(E)})(Ue),I=ve.message;Ee===void 0&&(Ee=N.INTERNAL,I="Unknown error status: "+Ue+" with message "+ve.message),S=!0,M.__(new K(Ee,I)),y.close()}else G(tt,`RPC '${e}' stream ${s} received:`,ee),M.a_(ee)}})),W(u,oh.STAT_EVENT,(j=>{j.stat===Ho.PROXY?G(tt,`RPC '${e}' stream ${s} detected buffering proxy`):j.stat===Ho.NOPROXY&&G(tt,`RPC '${e}' stream ${s} detected no buffering proxy`)})),setTimeout((()=>{M.o_()}),0),M}terminate(){this.u_.forEach((e=>e.close())),this.u_=[]}T_(e){this.u_.push(e)}I_(e){this.u_=this.u_.filter((t=>t===e))}}function Co(){return typeof document<"u"?document:null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function oo(n){return new X_(n,!0)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ja{constructor(e,t,r=1e3,s=1.5,i=6e4){this.Fi=e,this.timerId=t,this.d_=r,this.E_=s,this.A_=i,this.R_=0,this.V_=null,this.m_=Date.now(),this.reset()}reset(){this.R_=0}f_(){this.R_=this.A_}g_(e){this.cancel();const t=Math.floor(this.R_+this.p_()),r=Math.max(0,Date.now()-this.m_),s=Math.max(0,t-r);s>0&&G("ExponentialBackoff",`Backing off for ${s} ms (base delay: ${this.R_} ms, delay with jitter: ${t} ms, last attempt: ${r} ms ago)`),this.V_=this.Fi.enqueueAfterDelay(this.timerId,s,(()=>(this.m_=Date.now(),e()))),this.R_*=this.E_,this.R_<this.d_&&(this.R_=this.d_),this.R_>this.A_&&(this.R_=this.A_)}y_(){this.V_!==null&&(this.V_.skipDelay(),this.V_=null)}cancel(){this.V_!==null&&(this.V_.cancel(),this.V_=null)}p_(){return(Math.random()-.5)*this.R_}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Uc="PersistentStream";class sd{constructor(e,t,r,s,i,a,u,l){this.Fi=e,this.w_=r,this.S_=s,this.connection=i,this.authCredentialsProvider=a,this.appCheckCredentialsProvider=u,this.listener=l,this.state=0,this.b_=0,this.D_=null,this.v_=null,this.stream=null,this.C_=0,this.F_=new ja(e,t)}M_(){return this.state===1||this.state===5||this.x_()}x_(){return this.state===2||this.state===3}start(){this.C_=0,this.state!==4?this.auth():this.O_()}async stop(){this.M_()&&await this.close(0)}N_(){this.state=0,this.F_.reset()}B_(){this.x_()&&this.D_===null&&(this.D_=this.Fi.enqueueAfterDelay(this.w_,6e4,(()=>this.L_())))}k_(e){this.q_(),this.stream.send(e)}async L_(){if(this.x_())return this.close(0)}q_(){this.D_&&(this.D_.cancel(),this.D_=null)}Q_(){this.v_&&(this.v_.cancel(),this.v_=null)}async close(e,t){this.q_(),this.Q_(),this.F_.cancel(),this.b_++,e!==4?this.F_.reset():t&&t.code===N.RESOURCE_EXHAUSTED?(Kt(t.toString()),Kt("Using maximum backoff delay to prevent overloading the backend."),this.F_.f_()):t&&t.code===N.UNAUTHENTICATED&&this.state!==3&&(this.authCredentialsProvider.invalidateToken(),this.appCheckCredentialsProvider.invalidateToken()),this.stream!==null&&(this.U_(),this.stream.close(),this.stream=null),this.state=e,await this.listener.n_(t)}U_(){}auth(){this.state=1;const e=this.K_(this.b_),t=this.b_;Promise.all([this.authCredentialsProvider.getToken(),this.appCheckCredentialsProvider.getToken()]).then((([r,s])=>{this.b_===t&&this.W_(r,s)}),(r=>{e((()=>{const s=new K(N.UNKNOWN,"Fetching auth token failed: "+r.message);return this.G_(s)}))}))}W_(e,t){const r=this.K_(this.b_);this.stream=this.z_(e,t),this.stream.Zo((()=>{r((()=>this.listener.Zo()))})),this.stream.e_((()=>{r((()=>(this.state=2,this.v_=this.Fi.enqueueAfterDelay(this.S_,1e4,(()=>(this.x_()&&(this.state=3),Promise.resolve()))),this.listener.e_())))})),this.stream.n_((s=>{r((()=>this.G_(s)))})),this.stream.onMessage((s=>{r((()=>++this.C_==1?this.j_(s):this.onNext(s)))}))}O_(){this.state=5,this.F_.g_((async()=>{this.state=0,this.start()}))}G_(e){return G(Uc,`close with error: ${e}`),this.stream=null,this.close(4,e)}K_(e){return t=>{this.Fi.enqueueAndForget((()=>this.b_===e?t():(G(Uc,"stream callback skipped by getCloseGuardedDispatcher."),Promise.resolve())))}}}class Ky extends sd{constructor(e,t,r,s,i,a){super(e,"listen_stream_connection_backoff","listen_stream_idle","health_check_timeout",t,r,s,a),this.serializer=i}z_(e,t){return this.connection.P_("Listen",e,t)}j_(e){return this.onNext(e)}onNext(e){this.F_.reset();const t=ty(this.serializer,e),r=(function(i){if(!("targetChange"in i))return ne.min();const a=i.targetChange;return a.targetIds&&a.targetIds.length?ne.min():a.readTime?mt(a.readTime):ne.min()})(e);return this.listener.J_(t,r)}H_(e){const t={};t.database=ta(this.serializer),t.addTarget=(function(i,a){let u;const l=a.target;if(u=Xo(l)?{documents:ry(i,l)}:{query:sy(i,l).Vt},u.targetId=a.targetId,a.resumeToken.approximateByteSize()>0){u.resumeToken=Hh(i,a.resumeToken);const d=Zo(i,a.expectedCount);d!==null&&(u.expectedCount=d)}else if(a.snapshotVersion.compareTo(ne.min())>0){u.readTime=Bi(i,a.snapshotVersion.toTimestamp());const d=Zo(i,a.expectedCount);d!==null&&(u.expectedCount=d)}return u})(this.serializer,e);const r=oy(this.serializer,e);r&&(t.labels=r),this.k_(t)}Y_(e){const t={};t.database=ta(this.serializer),t.removeTarget=e,this.k_(t)}}class Qy extends sd{constructor(e,t,r,s,i,a){super(e,"write_stream_connection_backoff","write_stream_idle","health_check_timeout",t,r,s,a),this.serializer=i}get Z_(){return this.C_>0}start(){this.lastStreamToken=void 0,super.start()}U_(){this.Z_&&this.X_([])}z_(e,t){return this.connection.P_("Write",e,t)}j_(e){return ge(!!e.streamToken,31322),this.lastStreamToken=e.streamToken,ge(!e.writeResults||e.writeResults.length===0,55816),this.listener.ea()}onNext(e){ge(!!e.streamToken,12678),this.lastStreamToken=e.streamToken,this.F_.reset();const t=ny(e.writeResults,e.commitTime),r=mt(e.commitTime);return this.listener.ta(r,t)}na(){const e={};e.database=ta(this.serializer),this.k_(e)}X_(e){const t={streamToken:this.lastStreamToken,writes:e.map((r=>Jh(this.serializer,r)))};this.k_(t)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Jy{}class Xy extends Jy{constructor(e,t,r,s){super(),this.authCredentials=e,this.appCheckCredentials=t,this.connection=r,this.serializer=s,this.ra=!1}ia(){if(this.ra)throw new K(N.FAILED_PRECONDITION,"The client has already been terminated.")}Wo(e,t,r,s){return this.ia(),Promise.all([this.authCredentials.getToken(),this.appCheckCredentials.getToken()]).then((([i,a])=>this.connection.Wo(e,ea(t,r),s,i,a))).catch((i=>{throw i.name==="FirebaseError"?(i.code===N.UNAUTHENTICATED&&(this.authCredentials.invalidateToken(),this.appCheckCredentials.invalidateToken()),i):new K(N.UNKNOWN,i.toString())}))}Jo(e,t,r,s,i){return this.ia(),Promise.all([this.authCredentials.getToken(),this.appCheckCredentials.getToken()]).then((([a,u])=>this.connection.Jo(e,ea(t,r),s,a,u,i))).catch((a=>{throw a.name==="FirebaseError"?(a.code===N.UNAUTHENTICATED&&(this.authCredentials.invalidateToken(),this.appCheckCredentials.invalidateToken()),a):new K(N.UNKNOWN,a.toString())}))}terminate(){this.ra=!0,this.connection.terminate()}}class Yy{constructor(e,t){this.asyncQueue=e,this.onlineStateHandler=t,this.state="Unknown",this.sa=0,this.oa=null,this._a=!0}aa(){this.sa===0&&(this.ua("Unknown"),this.oa=this.asyncQueue.enqueueAfterDelay("online_state_timeout",1e4,(()=>(this.oa=null,this.ca("Backend didn't respond within 10 seconds."),this.ua("Offline"),Promise.resolve()))))}la(e){this.state==="Online"?this.ua("Unknown"):(this.sa++,this.sa>=1&&(this.ha(),this.ca(`Connection failed 1 times. Most recent error: ${e.toString()}`),this.ua("Offline")))}set(e){this.ha(),this.sa=0,e==="Online"&&(this._a=!1),this.ua(e)}ua(e){e!==this.state&&(this.state=e,this.onlineStateHandler(e))}ca(e){const t=`Could not reach Cloud Firestore backend. ${e}
This typically indicates that your device does not have a healthy Internet connection at the moment. The client will operate in offline mode until it is able to successfully connect to the backend.`;this._a?(Kt(t),this._a=!1):G("OnlineStateTracker",t)}ha(){this.oa!==null&&(this.oa.cancel(),this.oa=null)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Wn="RemoteStore";class Zy{constructor(e,t,r,s,i){this.localStore=e,this.datastore=t,this.asyncQueue=r,this.remoteSyncer={},this.Pa=[],this.Ta=new Map,this.Ia=new Set,this.da=[],this.Ea=i,this.Ea.xo((a=>{r.enqueueAndForget((async()=>{Kn(this)&&(G(Wn,"Restarting streams for network reachability change."),await(async function(l){const d=se(l);d.Ia.add(4),await Os(d),d.Aa.set("Unknown"),d.Ia.delete(4),await ao(d)})(this))}))})),this.Aa=new Yy(r,s)}}async function ao(n){if(Kn(n))for(const e of n.da)await e(!0)}async function Os(n){for(const e of n.da)await e(!1)}function id(n,e){const t=se(n);t.Ta.has(e.targetId)||(t.Ta.set(e.targetId,e),$a(t)?Ba(t):Or(t).x_()&&Ua(t,e))}function Fa(n,e){const t=se(n),r=Or(t);t.Ta.delete(e),r.x_()&&od(t,e),t.Ta.size===0&&(r.x_()?r.B_():Kn(t)&&t.Aa.set("Unknown"))}function Ua(n,e){if(n.Ra.$e(e.targetId),e.resumeToken.approximateByteSize()>0||e.snapshotVersion.compareTo(ne.min())>0){const t=n.remoteSyncer.getRemoteKeysForTarget(e.targetId).size;e=e.withExpectedCount(t)}Or(n).H_(e)}function od(n,e){n.Ra.$e(e),Or(n).Y_(e)}function Ba(n){n.Ra=new G_({getRemoteKeysForTarget:e=>n.remoteSyncer.getRemoteKeysForTarget(e),Et:e=>n.Ta.get(e)||null,lt:()=>n.datastore.serializer.databaseId}),Or(n).start(),n.Aa.aa()}function $a(n){return Kn(n)&&!Or(n).M_()&&n.Ta.size>0}function Kn(n){return se(n).Ia.size===0}function ad(n){n.Ra=void 0}async function ev(n){n.Aa.set("Online")}async function tv(n){n.Ta.forEach(((e,t)=>{Ua(n,e)}))}async function nv(n,e){ad(n),$a(n)?(n.Aa.la(e),Ba(n)):n.Aa.set("Unknown")}async function rv(n,e,t){if(n.Aa.set("Online"),e instanceof Wh&&e.state===2&&e.cause)try{await(async function(s,i){const a=i.cause;for(const u of i.targetIds)s.Ta.has(u)&&(await s.remoteSyncer.rejectListen(u,a),s.Ta.delete(u),s.Ra.removeTarget(u))})(n,e)}catch(r){G(Wn,"Failed to remove targets %s: %s ",e.targetIds.join(","),r),await zi(n,r)}else if(e instanceof Ii?n.Ra.Ye(e):e instanceof zh?n.Ra.it(e):n.Ra.et(e),!t.isEqual(ne.min()))try{const r=await rd(n.localStore);t.compareTo(r)>=0&&await(function(i,a){const u=i.Ra.Pt(a);return u.targetChanges.forEach(((l,d)=>{if(l.resumeToken.approximateByteSize()>0){const m=i.Ta.get(d);m&&i.Ta.set(d,m.withResumeToken(l.resumeToken,a))}})),u.targetMismatches.forEach(((l,d)=>{const m=i.Ta.get(l);if(!m)return;i.Ta.set(l,m.withResumeToken(Ye.EMPTY_BYTE_STRING,m.snapshotVersion)),od(i,l);const y=new dn(m.target,l,d,m.sequenceNumber);Ua(i,y)})),i.remoteSyncer.applyRemoteEvent(u)})(n,t)}catch(r){G(Wn,"Failed to raise snapshot:",r),await zi(n,r)}}async function zi(n,e,t){if(!Dr(e))throw e;n.Ia.add(1),await Os(n),n.Aa.set("Offline"),t||(t=()=>rd(n.localStore)),n.asyncQueue.enqueueRetryable((async()=>{G(Wn,"Retrying IndexedDB access"),await t(),n.Ia.delete(1),await ao(n)}))}function ld(n,e){return e().catch((t=>zi(n,t,e)))}async function lo(n){const e=se(n),t=In(e);let r=e.Pa.length>0?e.Pa[e.Pa.length-1].batchId:ba;for(;sv(e);)try{const s=await Fy(e.localStore,r);if(s===null){e.Pa.length===0&&t.B_();break}r=s.batchId,iv(e,s)}catch(s){await zi(e,s)}cd(e)&&ud(e)}function sv(n){return Kn(n)&&n.Pa.length<10}function iv(n,e){n.Pa.push(e);const t=In(n);t.x_()&&t.Z_&&t.X_(e.mutations)}function cd(n){return Kn(n)&&!In(n).M_()&&n.Pa.length>0}function ud(n){In(n).start()}async function ov(n){In(n).na()}async function av(n){const e=In(n);for(const t of n.Pa)e.X_(t.mutations)}async function lv(n,e,t){const r=n.Pa.shift(),s=ka.from(r,e,t);await ld(n,(()=>n.remoteSyncer.applySuccessfulWrite(s))),await lo(n)}async function cv(n,e){e&&In(n).Z_&&await(async function(r,s){if((function(a){return $h(a)&&a!==N.ABORTED})(s.code)){const i=r.Pa.shift();In(r).N_(),await ld(r,(()=>r.remoteSyncer.rejectFailedWrite(i.batchId,s))),await lo(r)}})(n,e),cd(n)&&ud(n)}async function Bc(n,e){const t=se(n);t.asyncQueue.verifyOperationInProgress(),G(Wn,"RemoteStore received new credentials");const r=Kn(t);t.Ia.add(3),await Os(t),r&&t.Aa.set("Unknown"),await t.remoteSyncer.handleCredentialChange(e),t.Ia.delete(3),await ao(t)}async function uv(n,e){const t=se(n);e?(t.Ia.delete(2),await ao(t)):e||(t.Ia.add(2),await Os(t),t.Aa.set("Unknown"))}function Or(n){return n.Va||(n.Va=(function(t,r,s){const i=se(t);return i.ia(),new Ky(r,i.connection,i.authCredentials,i.appCheckCredentials,i.serializer,s)})(n.datastore,n.asyncQueue,{Zo:ev.bind(null,n),e_:tv.bind(null,n),n_:nv.bind(null,n),J_:rv.bind(null,n)}),n.da.push((async e=>{e?(n.Va.N_(),$a(n)?Ba(n):n.Aa.set("Unknown")):(await n.Va.stop(),ad(n))}))),n.Va}function In(n){return n.ma||(n.ma=(function(t,r,s){const i=se(t);return i.ia(),new Qy(r,i.connection,i.authCredentials,i.appCheckCredentials,i.serializer,s)})(n.datastore,n.asyncQueue,{Zo:()=>Promise.resolve(),e_:ov.bind(null,n),n_:cv.bind(null,n),ea:av.bind(null,n),ta:lv.bind(null,n)}),n.da.push((async e=>{e?(n.ma.N_(),await lo(n)):(await n.ma.stop(),n.Pa.length>0&&(G(Wn,`Stopping write stream with ${n.Pa.length} pending writes`),n.Pa=[]))}))),n.ma}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class qa{constructor(e,t,r,s,i){this.asyncQueue=e,this.timerId=t,this.targetTimeMs=r,this.op=s,this.removalCallback=i,this.deferred=new qt,this.then=this.deferred.promise.then.bind(this.deferred.promise),this.deferred.promise.catch((a=>{}))}get promise(){return this.deferred.promise}static createAndSchedule(e,t,r,s,i){const a=Date.now()+r,u=new qa(e,t,a,s,i);return u.start(r),u}start(e){this.timerHandle=setTimeout((()=>this.handleDelayElapsed()),e)}skipDelay(){return this.handleDelayElapsed()}cancel(e){this.timerHandle!==null&&(this.clearTimeout(),this.deferred.reject(new K(N.CANCELLED,"Operation cancelled"+(e?": "+e:""))))}handleDelayElapsed(){this.asyncQueue.enqueueAndForget((()=>this.timerHandle!==null?(this.clearTimeout(),this.op().then((e=>this.deferred.resolve(e)))):Promise.resolve()))}clearTimeout(){this.timerHandle!==null&&(this.removalCallback(this),clearTimeout(this.timerHandle),this.timerHandle=null)}}function za(n,e){if(Kt("AsyncQueue",`${e}: ${n}`),Dr(n))return new K(N.UNAVAILABLE,`${e}: ${n}`);throw n}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class wr{static emptySet(e){return new wr(e.comparator)}constructor(e){this.comparator=e?(t,r)=>e(t,r)||Z.comparator(t.key,r.key):(t,r)=>Z.comparator(t.key,r.key),this.keyedMap=is(),this.sortedSet=new Pe(this.comparator)}has(e){return this.keyedMap.get(e)!=null}get(e){return this.keyedMap.get(e)}first(){return this.sortedSet.minKey()}last(){return this.sortedSet.maxKey()}isEmpty(){return this.sortedSet.isEmpty()}indexOf(e){const t=this.keyedMap.get(e);return t?this.sortedSet.indexOf(t):-1}get size(){return this.sortedSet.size}forEach(e){this.sortedSet.inorderTraversal(((t,r)=>(e(t),!1)))}add(e){const t=this.delete(e.key);return t.copy(t.keyedMap.insert(e.key,e),t.sortedSet.insert(e,null))}delete(e){const t=this.get(e);return t?this.copy(this.keyedMap.remove(e),this.sortedSet.remove(t)):this}isEqual(e){if(!(e instanceof wr)||this.size!==e.size)return!1;const t=this.sortedSet.getIterator(),r=e.sortedSet.getIterator();for(;t.hasNext();){const s=t.getNext().key,i=r.getNext().key;if(!s.isEqual(i))return!1}return!0}toString(){const e=[];return this.forEach((t=>{e.push(t.toString())})),e.length===0?"DocumentSet ()":`DocumentSet (
  `+e.join(`  
`)+`
)`}copy(e,t){const r=new wr;return r.comparator=this.comparator,r.keyedMap=e,r.sortedSet=t,r}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class $c{constructor(){this.fa=new Pe(Z.comparator)}track(e){const t=e.doc.key,r=this.fa.get(t);r?e.type!==0&&r.type===3?this.fa=this.fa.insert(t,e):e.type===3&&r.type!==1?this.fa=this.fa.insert(t,{type:r.type,doc:e.doc}):e.type===2&&r.type===2?this.fa=this.fa.insert(t,{type:2,doc:e.doc}):e.type===2&&r.type===0?this.fa=this.fa.insert(t,{type:0,doc:e.doc}):e.type===1&&r.type===0?this.fa=this.fa.remove(t):e.type===1&&r.type===2?this.fa=this.fa.insert(t,{type:1,doc:r.doc}):e.type===0&&r.type===1?this.fa=this.fa.insert(t,{type:2,doc:e.doc}):Y(63341,{At:e,ga:r}):this.fa=this.fa.insert(t,e)}pa(){const e=[];return this.fa.inorderTraversal(((t,r)=>{e.push(r)})),e}}class Rr{constructor(e,t,r,s,i,a,u,l,d){this.query=e,this.docs=t,this.oldDocs=r,this.docChanges=s,this.mutatedKeys=i,this.fromCache=a,this.syncStateChanged=u,this.excludesMetadataChanges=l,this.hasCachedResults=d}static fromInitialDocuments(e,t,r,s,i){const a=[];return t.forEach((u=>{a.push({type:0,doc:u})})),new Rr(e,t,wr.emptySet(t),a,r,s,!0,!1,i)}get hasPendingWrites(){return!this.mutatedKeys.isEmpty()}isEqual(e){if(!(this.fromCache===e.fromCache&&this.hasCachedResults===e.hasCachedResults&&this.syncStateChanged===e.syncStateChanged&&this.mutatedKeys.isEqual(e.mutatedKeys)&&to(this.query,e.query)&&this.docs.isEqual(e.docs)&&this.oldDocs.isEqual(e.oldDocs)))return!1;const t=this.docChanges,r=e.docChanges;if(t.length!==r.length)return!1;for(let s=0;s<t.length;s++)if(t[s].type!==r[s].type||!t[s].doc.isEqual(r[s].doc))return!1;return!0}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class hv{constructor(){this.ya=void 0,this.wa=[]}Sa(){return this.wa.some((e=>e.ba()))}}class dv{constructor(){this.queries=qc(),this.onlineState="Unknown",this.Da=new Set}terminate(){(function(t,r){const s=se(t),i=s.queries;s.queries=qc(),i.forEach(((a,u)=>{for(const l of u.wa)l.onError(r)}))})(this,new K(N.ABORTED,"Firestore shutting down"))}}function qc(){return new Gn((n=>Ph(n)),to)}async function hd(n,e){const t=se(n);let r=3;const s=e.query;let i=t.queries.get(s);i?!i.Sa()&&e.ba()&&(r=2):(i=new hv,r=e.ba()?0:1);try{switch(r){case 0:i.ya=await t.onListen(s,!0);break;case 1:i.ya=await t.onListen(s,!1);break;case 2:await t.onFirstRemoteStoreListen(s)}}catch(a){const u=za(a,`Initialization of query '${hr(e.query)}' failed`);return void e.onError(u)}t.queries.set(s,i),i.wa.push(e),e.va(t.onlineState),i.ya&&e.Ca(i.ya)&&Wa(t)}async function dd(n,e){const t=se(n),r=e.query;let s=3;const i=t.queries.get(r);if(i){const a=i.wa.indexOf(e);a>=0&&(i.wa.splice(a,1),i.wa.length===0?s=e.ba()?0:1:!i.Sa()&&e.ba()&&(s=2))}switch(s){case 0:return t.queries.delete(r),t.onUnlisten(r,!0);case 1:return t.queries.delete(r),t.onUnlisten(r,!1);case 2:return t.onLastRemoteStoreUnlisten(r);default:return}}function fv(n,e){const t=se(n);let r=!1;for(const s of e){const i=s.query,a=t.queries.get(i);if(a){for(const u of a.wa)u.Ca(s)&&(r=!0);a.ya=s}}r&&Wa(t)}function mv(n,e,t){const r=se(n),s=r.queries.get(e);if(s)for(const i of s.wa)i.onError(t);r.queries.delete(e)}function Wa(n){n.Da.forEach((e=>{e.next()}))}var sa,zc;(zc=sa||(sa={})).Fa="default",zc.Cache="cache";class fd{constructor(e,t,r){this.query=e,this.Ma=t,this.xa=!1,this.Oa=null,this.onlineState="Unknown",this.options=r||{}}Ca(e){if(!this.options.includeMetadataChanges){const r=[];for(const s of e.docChanges)s.type!==3&&r.push(s);e=new Rr(e.query,e.docs,e.oldDocs,r,e.mutatedKeys,e.fromCache,e.syncStateChanged,!0,e.hasCachedResults)}let t=!1;return this.xa?this.Na(e)&&(this.Ma.next(e),t=!0):this.Ba(e,this.onlineState)&&(this.La(e),t=!0),this.Oa=e,t}onError(e){this.Ma.error(e)}va(e){this.onlineState=e;let t=!1;return this.Oa&&!this.xa&&this.Ba(this.Oa,e)&&(this.La(this.Oa),t=!0),t}Ba(e,t){if(!e.fromCache||!this.ba())return!0;const r=t!=="Offline";return(!this.options.ka||!r)&&(!e.docs.isEmpty()||e.hasCachedResults||t==="Offline")}Na(e){if(e.docChanges.length>0)return!0;const t=this.Oa&&this.Oa.hasPendingWrites!==e.hasPendingWrites;return!(!e.syncStateChanged&&!t)&&this.options.includeMetadataChanges===!0}La(e){e=Rr.fromInitialDocuments(e.query,e.docs,e.mutatedKeys,e.fromCache,e.hasCachedResults),this.xa=!0,this.Ma.next(e)}ba(){return this.options.source!==sa.Cache}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class md{constructor(e){this.key=e}}class pd{constructor(e){this.key=e}}class pv{constructor(e,t){this.query=e,this.Ha=t,this.Ya=null,this.hasCachedResults=!1,this.current=!1,this.Za=me(),this.mutatedKeys=me(),this.Xa=Ch(e),this.eu=new wr(this.Xa)}get tu(){return this.Ha}nu(e,t){const r=t?t.ru:new $c,s=t?t.eu:this.eu;let i=t?t.mutatedKeys:this.mutatedKeys,a=s,u=!1;const l=this.query.limitType==="F"&&s.size===this.query.limit?s.last():null,d=this.query.limitType==="L"&&s.size===this.query.limit?s.first():null;if(e.inorderTraversal(((m,y)=>{const T=s.get(m),S=no(this.query,y)?y:null,M=!!T&&this.mutatedKeys.has(T.key),W=!!S&&(S.hasLocalMutations||this.mutatedKeys.has(S.key)&&S.hasCommittedMutations);let j=!1;T&&S?T.data.isEqual(S.data)?M!==W&&(r.track({type:3,doc:S}),j=!0):this.iu(T,S)||(r.track({type:2,doc:S}),j=!0,(l&&this.Xa(S,l)>0||d&&this.Xa(S,d)<0)&&(u=!0)):!T&&S?(r.track({type:0,doc:S}),j=!0):T&&!S&&(r.track({type:1,doc:T}),j=!0,(l||d)&&(u=!0)),j&&(S?(a=a.add(S),i=W?i.add(m):i.delete(m)):(a=a.delete(m),i=i.delete(m)))})),this.query.limit!==null)for(;a.size>this.query.limit;){const m=this.query.limitType==="F"?a.last():a.first();a=a.delete(m.key),i=i.delete(m.key),r.track({type:1,doc:m})}return{eu:a,ru:r,Ds:u,mutatedKeys:i}}iu(e,t){return e.hasLocalMutations&&t.hasCommittedMutations&&!t.hasLocalMutations}applyChanges(e,t,r,s){const i=this.eu;this.eu=e.eu,this.mutatedKeys=e.mutatedKeys;const a=e.ru.pa();a.sort(((m,y)=>(function(S,M){const W=j=>{switch(j){case 0:return 1;case 2:case 3:return 2;case 1:return 0;default:return Y(20277,{At:j})}};return W(S)-W(M)})(m.type,y.type)||this.Xa(m.doc,y.doc))),this.su(r),s=s!=null&&s;const u=t&&!s?this.ou():[],l=this.Za.size===0&&this.current&&!s?1:0,d=l!==this.Ya;return this.Ya=l,a.length!==0||d?{snapshot:new Rr(this.query,e.eu,i,a,e.mutatedKeys,l===0,d,!1,!!r&&r.resumeToken.approximateByteSize()>0),_u:u}:{_u:u}}va(e){return this.current&&e==="Offline"?(this.current=!1,this.applyChanges({eu:this.eu,ru:new $c,mutatedKeys:this.mutatedKeys,Ds:!1},!1)):{_u:[]}}au(e){return!this.Ha.has(e)&&!!this.eu.has(e)&&!this.eu.get(e).hasLocalMutations}su(e){e&&(e.addedDocuments.forEach((t=>this.Ha=this.Ha.add(t))),e.modifiedDocuments.forEach((t=>{})),e.removedDocuments.forEach((t=>this.Ha=this.Ha.delete(t))),this.current=e.current)}ou(){if(!this.current)return[];const e=this.Za;this.Za=me(),this.eu.forEach((r=>{this.au(r.key)&&(this.Za=this.Za.add(r.key))}));const t=[];return e.forEach((r=>{this.Za.has(r)||t.push(new pd(r))})),this.Za.forEach((r=>{e.has(r)||t.push(new md(r))})),t}uu(e){this.Ha=e.qs,this.Za=me();const t=this.nu(e.documents);return this.applyChanges(t,!0)}cu(){return Rr.fromInitialDocuments(this.query,this.eu,this.mutatedKeys,this.Ya===0,this.hasCachedResults)}}const Ha="SyncEngine";class gv{constructor(e,t,r){this.query=e,this.targetId=t,this.view=r}}class _v{constructor(e){this.key=e,this.lu=!1}}class yv{constructor(e,t,r,s,i,a){this.localStore=e,this.remoteStore=t,this.eventManager=r,this.sharedClientState=s,this.currentUser=i,this.maxConcurrentLimboResolutions=a,this.hu={},this.Pu=new Gn((u=>Ph(u)),to),this.Tu=new Map,this.Iu=new Set,this.du=new Pe(Z.comparator),this.Eu=new Map,this.Au=new Da,this.Ru={},this.Vu=new Map,this.mu=Sr.ur(),this.onlineState="Unknown",this.fu=void 0}get isPrimaryClient(){return this.fu===!0}}async function vv(n,e,t=!0){const r=Td(n);let s;const i=r.Pu.get(e);return i?(r.sharedClientState.addLocalQueryTarget(i.targetId),s=i.view.cu()):s=await gd(r,e,t,!0),s}async function wv(n,e){const t=Td(n);await gd(t,e,!0,!1)}async function gd(n,e,t,r){const s=await Uy(n.localStore,kt(e)),i=s.targetId,a=n.sharedClientState.addLocalQueryTarget(i,t);let u;return r&&(u=await Tv(n,e,i,a==="current",s.resumeToken)),n.isPrimaryClient&&t&&id(n.remoteStore,s),u}async function Tv(n,e,t,r,s){n.gu=(y,T,S)=>(async function(W,j,ae,ee){let le=j.view.nu(ae);le.Ds&&(le=await Mc(W.localStore,j.query,!1).then((({documents:I})=>j.view.nu(I,le))));const ve=ee&&ee.targetChanges.get(j.targetId),Ue=ee&&ee.targetMismatches.get(j.targetId)!=null,Ee=j.view.applyChanges(le,W.isPrimaryClient,ve,Ue);return Hc(W,j.targetId,Ee._u),Ee.snapshot})(n,y,T,S);const i=await Mc(n.localStore,e,!0),a=new pv(e,i.qs),u=a.nu(i.documents),l=Ds.createSynthesizedTargetChangeForCurrentChange(t,r&&n.onlineState!=="Offline",s),d=a.applyChanges(u,n.isPrimaryClient,l);Hc(n,t,d._u);const m=new gv(e,t,a);return n.Pu.set(e,m),n.Tu.has(t)?n.Tu.get(t).push(e):n.Tu.set(t,[e]),d.snapshot}async function Ev(n,e,t){const r=se(n),s=r.Pu.get(e),i=r.Tu.get(s.targetId);if(i.length>1)return r.Tu.set(s.targetId,i.filter((a=>!to(a,e)))),void r.Pu.delete(e);r.isPrimaryClient?(r.sharedClientState.removeLocalQueryTarget(s.targetId),r.sharedClientState.isActiveQueryTarget(s.targetId)||await na(r.localStore,s.targetId,!1).then((()=>{r.sharedClientState.clearQueryState(s.targetId),t&&Fa(r.remoteStore,s.targetId),ia(r,s.targetId)})).catch(Vr)):(ia(r,s.targetId),await na(r.localStore,s.targetId,!0))}async function Iv(n,e){const t=se(n),r=t.Pu.get(e),s=t.Tu.get(r.targetId);t.isPrimaryClient&&s.length===1&&(t.sharedClientState.removeLocalQueryTarget(r.targetId),Fa(t.remoteStore,r.targetId))}async function bv(n,e,t){const r=kv(n);try{const s=await(function(a,u){const l=se(a),d=Re.now(),m=u.reduce(((S,M)=>S.add(M.key)),me());let y,T;return l.persistence.runTransaction("Locally write mutations","readwrite",(S=>{let M=Qt(),W=me();return l.Os.getEntries(S,m).next((j=>{M=j,M.forEach(((ae,ee)=>{ee.isValidDocument()||(W=W.add(ae))}))})).next((()=>l.localDocuments.getOverlayedDocuments(S,M))).next((j=>{y=j;const ae=[];for(const ee of u){const le=$_(ee,y.get(ee.key).overlayedDocument);le!=null&&ae.push(new xn(ee.key,le,Eh(le.value.mapValue),ot.exists(!0)))}return l.mutationQueue.addMutationBatch(S,d,ae,u)})).next((j=>{T=j;const ae=j.applyToLocalDocumentSet(y,W);return l.documentOverlayCache.saveOverlays(S,j.batchId,ae)}))})).then((()=>({batchId:T.batchId,changes:Nh(y)})))})(r.localStore,e);r.sharedClientState.addPendingMutation(s.batchId),(function(a,u,l){let d=a.Ru[a.currentUser.toKey()];d||(d=new Pe(he)),d=d.insert(u,l),a.Ru[a.currentUser.toKey()]=d})(r,s.batchId,t),await Ms(r,s.changes),await lo(r.remoteStore)}catch(s){const i=za(s,"Failed to persist write");t.reject(i)}}async function _d(n,e){const t=se(n);try{const r=await Ly(t.localStore,e);e.targetChanges.forEach(((s,i)=>{const a=t.Eu.get(i);a&&(ge(s.addedDocuments.size+s.modifiedDocuments.size+s.removedDocuments.size<=1,22616),s.addedDocuments.size>0?a.lu=!0:s.modifiedDocuments.size>0?ge(a.lu,14607):s.removedDocuments.size>0&&(ge(a.lu,42227),a.lu=!1))})),await Ms(t,r,e)}catch(r){await Vr(r)}}function Wc(n,e,t){const r=se(n);if(r.isPrimaryClient&&t===0||!r.isPrimaryClient&&t===1){const s=[];r.Pu.forEach(((i,a)=>{const u=a.view.va(e);u.snapshot&&s.push(u.snapshot)})),(function(a,u){const l=se(a);l.onlineState=u;let d=!1;l.queries.forEach(((m,y)=>{for(const T of y.wa)T.va(u)&&(d=!0)})),d&&Wa(l)})(r.eventManager,e),s.length&&r.hu.J_(s),r.onlineState=e,r.isPrimaryClient&&r.sharedClientState.setOnlineState(e)}}async function Av(n,e,t){const r=se(n);r.sharedClientState.updateQueryState(e,"rejected",t);const s=r.Eu.get(e),i=s&&s.key;if(i){let a=new Pe(Z.comparator);a=a.insert(i,He.newNoDocument(i,ne.min()));const u=me().add(i),l=new io(ne.min(),new Map,new Pe(he),a,u);await _d(r,l),r.du=r.du.remove(i),r.Eu.delete(e),Ga(r)}else await na(r.localStore,e,!1).then((()=>ia(r,e,t))).catch(Vr)}async function xv(n,e){const t=se(n),r=e.batch.batchId;try{const s=await My(t.localStore,e);vd(t,r,null),yd(t,r),t.sharedClientState.updateMutationState(r,"acknowledged"),await Ms(t,s)}catch(s){await Vr(s)}}async function Sv(n,e,t){const r=se(n);try{const s=await(function(a,u){const l=se(a);return l.persistence.runTransaction("Reject batch","readwrite-primary",(d=>{let m;return l.mutationQueue.lookupMutationBatch(d,u).next((y=>(ge(y!==null,37113),m=y.keys(),l.mutationQueue.removeMutationBatch(d,y)))).next((()=>l.mutationQueue.performConsistencyCheck(d))).next((()=>l.documentOverlayCache.removeOverlaysForBatchId(d,m,u))).next((()=>l.localDocuments.recalculateAndSaveOverlaysForDocumentKeys(d,m))).next((()=>l.localDocuments.getDocuments(d,m)))}))})(r.localStore,e);vd(r,e,t),yd(r,e),r.sharedClientState.updateMutationState(e,"rejected",t),await Ms(r,s)}catch(s){await Vr(s)}}function yd(n,e){(n.Vu.get(e)||[]).forEach((t=>{t.resolve()})),n.Vu.delete(e)}function vd(n,e,t){const r=se(n);let s=r.Ru[r.currentUser.toKey()];if(s){const i=s.get(e);i&&(t?i.reject(t):i.resolve(),s=s.remove(e)),r.Ru[r.currentUser.toKey()]=s}}function ia(n,e,t=null){n.sharedClientState.removeLocalQueryTarget(e);for(const r of n.Tu.get(e))n.Pu.delete(r),t&&n.hu.pu(r,t);n.Tu.delete(e),n.isPrimaryClient&&n.Au.zr(e).forEach((r=>{n.Au.containsKey(r)||wd(n,r)}))}function wd(n,e){n.Iu.delete(e.path.canonicalString());const t=n.du.get(e);t!==null&&(Fa(n.remoteStore,t),n.du=n.du.remove(e),n.Eu.delete(t),Ga(n))}function Hc(n,e,t){for(const r of t)r instanceof md?(n.Au.addReference(r.key,e),Rv(n,r)):r instanceof pd?(G(Ha,"Document no longer in limbo: "+r.key),n.Au.removeReference(r.key,e),n.Au.containsKey(r.key)||wd(n,r.key)):Y(19791,{yu:r})}function Rv(n,e){const t=e.key,r=t.path.canonicalString();n.du.get(t)||n.Iu.has(r)||(G(Ha,"New document in limbo: "+t),n.Iu.add(r),Ga(n))}function Ga(n){for(;n.Iu.size>0&&n.du.size<n.maxConcurrentLimboResolutions;){const e=n.Iu.values().next().value;n.Iu.delete(e);const t=new Z(Se.fromString(e)),r=n.mu.next();n.Eu.set(r,new _v(t)),n.du=n.du.insert(t,r),id(n.remoteStore,new dn(kt(eo(t.path)),r,"TargetPurposeLimboResolution",Xi.ue))}}async function Ms(n,e,t){const r=se(n),s=[],i=[],a=[];r.Pu.isEmpty()||(r.Pu.forEach(((u,l)=>{a.push(r.gu(l,e,t).then((d=>{var m;if((d||t)&&r.isPrimaryClient){const y=d?!d.fromCache:(m=t==null?void 0:t.targetChanges.get(l.targetId))===null||m===void 0?void 0:m.current;r.sharedClientState.updateQueryState(l.targetId,y?"current":"not-current")}if(d){s.push(d);const y=Ma.Es(l.targetId,d);i.push(y)}})))})),await Promise.all(a),r.hu.J_(s),await(async function(l,d){const m=se(l);try{await m.persistence.runTransaction("notifyLocalViewChanges","readwrite",(y=>k.forEach(d,(T=>k.forEach(T.Is,(S=>m.persistence.referenceDelegate.addReference(y,T.targetId,S))).next((()=>k.forEach(T.ds,(S=>m.persistence.referenceDelegate.removeReference(y,T.targetId,S)))))))))}catch(y){if(!Dr(y))throw y;G(La,"Failed to update sequence numbers: "+y)}for(const y of d){const T=y.targetId;if(!y.fromCache){const S=m.Fs.get(T),M=S.snapshotVersion,W=S.withLastLimboFreeSnapshotVersion(M);m.Fs=m.Fs.insert(T,W)}}})(r.localStore,i))}async function Pv(n,e){const t=se(n);if(!t.currentUser.isEqual(e)){G(Ha,"User change. New user:",e.toKey());const r=await nd(t.localStore,e);t.currentUser=e,(function(i,a){i.Vu.forEach((u=>{u.forEach((l=>{l.reject(new K(N.CANCELLED,a))}))})),i.Vu.clear()})(t,"'waitForPendingWrites' promise is rejected due to a user change."),t.sharedClientState.handleUserChange(e,r.removedBatchIds,r.addedBatchIds),await Ms(t,r.Bs)}}function Cv(n,e){const t=se(n),r=t.Eu.get(e);if(r&&r.lu)return me().add(r.key);{let s=me();const i=t.Tu.get(e);if(!i)return s;for(const a of i){const u=t.Pu.get(a);s=s.unionWith(u.view.tu)}return s}}function Td(n){const e=se(n);return e.remoteStore.remoteSyncer.applyRemoteEvent=_d.bind(null,e),e.remoteStore.remoteSyncer.getRemoteKeysForTarget=Cv.bind(null,e),e.remoteStore.remoteSyncer.rejectListen=Av.bind(null,e),e.hu.J_=fv.bind(null,e.eventManager),e.hu.pu=mv.bind(null,e.eventManager),e}function kv(n){const e=se(n);return e.remoteStore.remoteSyncer.applySuccessfulWrite=xv.bind(null,e),e.remoteStore.remoteSyncer.rejectFailedWrite=Sv.bind(null,e),e}class Wi{constructor(){this.kind="memory",this.synchronizeTabs=!1}async initialize(e){this.serializer=oo(e.databaseInfo.databaseId),this.sharedClientState=this.bu(e),this.persistence=this.Du(e),await this.persistence.start(),this.localStore=this.vu(e),this.gcScheduler=this.Cu(e,this.localStore),this.indexBackfillerScheduler=this.Fu(e,this.localStore)}Cu(e,t){return null}Fu(e,t){return null}vu(e){return Oy(this.persistence,new Ny,e.initialUser,this.serializer)}Du(e){return new td(Oa.Vi,this.serializer)}bu(e){return new $y}async terminate(){var e,t;(e=this.gcScheduler)===null||e===void 0||e.stop(),(t=this.indexBackfillerScheduler)===null||t===void 0||t.stop(),this.sharedClientState.shutdown(),await this.persistence.shutdown()}}Wi.provider={build:()=>new Wi};class Nv extends Wi{constructor(e){super(),this.cacheSizeBytes=e}Cu(e,t){ge(this.persistence.referenceDelegate instanceof qi,46915);const r=this.persistence.referenceDelegate.garbageCollector;return new _y(r,e.asyncQueue,t)}Du(e){const t=this.cacheSizeBytes!==void 0?lt.withCacheSize(this.cacheSizeBytes):lt.DEFAULT;return new td((r=>qi.Vi(r,t)),this.serializer)}}class oa{async initialize(e,t){this.localStore||(this.localStore=e.localStore,this.sharedClientState=e.sharedClientState,this.datastore=this.createDatastore(t),this.remoteStore=this.createRemoteStore(t),this.eventManager=this.createEventManager(t),this.syncEngine=this.createSyncEngine(t,!e.synchronizeTabs),this.sharedClientState.onlineStateHandler=r=>Wc(this.syncEngine,r,1),this.remoteStore.remoteSyncer.handleCredentialChange=Pv.bind(null,this.syncEngine),await uv(this.remoteStore,this.syncEngine.isPrimaryClient))}createEventManager(e){return(function(){return new dv})()}createDatastore(e){const t=oo(e.databaseInfo.databaseId),r=(function(i){return new Gy(i)})(e.databaseInfo);return(function(i,a,u,l){return new Xy(i,a,u,l)})(e.authCredentials,e.appCheckCredentials,r,t)}createRemoteStore(e){return(function(r,s,i,a,u){return new Zy(r,s,i,a,u)})(this.localStore,this.datastore,e.asyncQueue,(t=>Wc(this.syncEngine,t,0)),(function(){return Fc.C()?new Fc:new qy})())}createSyncEngine(e,t){return(function(s,i,a,u,l,d,m){const y=new yv(s,i,a,u,l,d);return m&&(y.fu=!0),y})(this.localStore,this.remoteStore,this.eventManager,this.sharedClientState,e.initialUser,e.maxConcurrentLimboResolutions,t)}async terminate(){var e,t;await(async function(s){const i=se(s);G(Wn,"RemoteStore shutting down."),i.Ia.add(5),await Os(i),i.Ea.shutdown(),i.Aa.set("Unknown")})(this.remoteStore),(e=this.datastore)===null||e===void 0||e.terminate(),(t=this.eventManager)===null||t===void 0||t.terminate()}}oa.provider={build:()=>new oa};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ed{constructor(e){this.observer=e,this.muted=!1}next(e){this.muted||this.observer.next&&this.xu(this.observer.next,e)}error(e){this.muted||(this.observer.error?this.xu(this.observer.error,e):Kt("Uncaught Error in snapshot listener:",e.toString()))}Ou(){this.muted=!0}xu(e,t){setTimeout((()=>{this.muted||e(t)}),0)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Vv{constructor(e){this.datastore=e,this.readVersions=new Map,this.mutations=[],this.committed=!1,this.lastTransactionError=null,this.writtenDocs=new Set}async lookup(e){if(this.ensureCommitNotCalled(),this.mutations.length>0)throw this.lastTransactionError=new K(N.INVALID_ARGUMENT,"Firestore transactions require all reads to be executed before all writes."),this.lastTransactionError;const t=await(async function(s,i){const a=se(s),u={documents:i.map((y=>$i(a.serializer,y)))},l=await a.Jo("BatchGetDocuments",a.serializer.databaseId,Se.emptyPath(),u,i.length),d=new Map;l.forEach((y=>{const T=ey(a.serializer,y);d.set(T.key.toString(),T)}));const m=[];return i.forEach((y=>{const T=d.get(y.toString());ge(!!T,55234,{key:y}),m.push(T)})),m})(this.datastore,e);return t.forEach((r=>this.recordVersion(r))),t}set(e,t){this.write(t.toMutation(e,this.precondition(e))),this.writtenDocs.add(e.toString())}update(e,t){try{this.write(t.toMutation(e,this.preconditionForUpdate(e)))}catch(r){this.lastTransactionError=r}this.writtenDocs.add(e.toString())}delete(e){this.write(new Ca(e,this.precondition(e))),this.writtenDocs.add(e.toString())}async commit(){if(this.ensureCommitNotCalled(),this.lastTransactionError)throw this.lastTransactionError;const e=this.readVersions;this.mutations.forEach((t=>{e.delete(t.key.toString())})),e.forEach(((t,r)=>{const s=Z.fromPath(r);this.mutations.push(new Bh(s,this.precondition(s)))})),await(async function(r,s){const i=se(r),a={writes:s.map((u=>Jh(i.serializer,u)))};await i.Wo("Commit",i.serializer.databaseId,Se.emptyPath(),a)})(this.datastore,this.mutations),this.committed=!0}recordVersion(e){let t;if(e.isFoundDocument())t=e.version;else{if(!e.isNoDocument())throw Y(50498,{Wu:e.constructor.name});t=ne.min()}const r=this.readVersions.get(e.key.toString());if(r){if(!t.isEqual(r))throw new K(N.ABORTED,"Document version changed between two reads.")}else this.readVersions.set(e.key.toString(),t)}precondition(e){const t=this.readVersions.get(e.toString());return!this.writtenDocs.has(e.toString())&&t?t.isEqual(ne.min())?ot.exists(!1):ot.updateTime(t):ot.none()}preconditionForUpdate(e){const t=this.readVersions.get(e.toString());if(!this.writtenDocs.has(e.toString())&&t){if(t.isEqual(ne.min()))throw new K(N.INVALID_ARGUMENT,"Can't update a document that doesn't exist.");return ot.updateTime(t)}return ot.exists(!0)}write(e){this.ensureCommitNotCalled(),this.mutations.push(e)}ensureCommitNotCalled(){}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Dv{constructor(e,t,r,s,i){this.asyncQueue=e,this.datastore=t,this.options=r,this.updateFunction=s,this.deferred=i,this.Gu=r.maxAttempts,this.F_=new ja(this.asyncQueue,"transaction_retry")}zu(){this.Gu-=1,this.ju()}ju(){this.F_.g_((async()=>{const e=new Vv(this.datastore),t=this.Ju(e);t&&t.then((r=>{this.asyncQueue.enqueueAndForget((()=>e.commit().then((()=>{this.deferred.resolve(r)})).catch((s=>{this.Hu(s)}))))})).catch((r=>{this.Hu(r)}))}))}Ju(e){try{const t=this.updateFunction(e);return!Ns(t)&&t.catch&&t.then?t:(this.deferred.reject(Error("Transaction callback must return a Promise")),null)}catch(t){return this.deferred.reject(t),null}}Hu(e){this.Gu>0&&this.Yu(e)?(this.Gu-=1,this.asyncQueue.enqueueAndForget((()=>(this.ju(),Promise.resolve())))):this.deferred.reject(e)}Yu(e){if(e.name==="FirebaseError"){const t=e.code;return t==="aborted"||t==="failed-precondition"||t==="already-exists"||!$h(t)}return!1}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const bn="FirestoreClient";class Ov{constructor(e,t,r,s,i){this.authCredentials=e,this.appCheckCredentials=t,this.asyncQueue=r,this.databaseInfo=s,this.user=nt.UNAUTHENTICATED,this.clientId=Ea.newId(),this.authCredentialListener=()=>Promise.resolve(),this.appCheckCredentialListener=()=>Promise.resolve(),this._uninitializedComponentsProvider=i,this.authCredentials.start(r,(async a=>{G(bn,"Received user=",a.uid),await this.authCredentialListener(a),this.user=a})),this.appCheckCredentials.start(r,(a=>(G(bn,"Received new app check token=",a),this.appCheckCredentialListener(a,this.user))))}get configuration(){return{asyncQueue:this.asyncQueue,databaseInfo:this.databaseInfo,clientId:this.clientId,authCredentials:this.authCredentials,appCheckCredentials:this.appCheckCredentials,initialUser:this.user,maxConcurrentLimboResolutions:100}}setCredentialChangeListener(e){this.authCredentialListener=e}setAppCheckTokenChangeListener(e){this.appCheckCredentialListener=e}terminate(){this.asyncQueue.enterRestrictedMode();const e=new qt;return this.asyncQueue.enqueueAndForgetEvenWhileRestricted((async()=>{try{this._onlineComponents&&await this._onlineComponents.terminate(),this._offlineComponents&&await this._offlineComponents.terminate(),this.authCredentials.shutdown(),this.appCheckCredentials.shutdown(),e.resolve()}catch(t){const r=za(t,"Failed to shutdown persistence");e.reject(r)}})),e.promise}}async function ko(n,e){n.asyncQueue.verifyOperationInProgress(),G(bn,"Initializing OfflineComponentProvider");const t=n.configuration;await e.initialize(t);let r=t.initialUser;n.setCredentialChangeListener((async s=>{r.isEqual(s)||(await nd(e.localStore,s),r=s)})),e.persistence.setDatabaseDeletedListener((()=>{yn("Terminating Firestore due to IndexedDb database deletion"),n.terminate().then((()=>{G("Terminating Firestore due to IndexedDb database deletion completed successfully")})).catch((s=>{yn("Terminating Firestore due to IndexedDb database deletion failed",s)}))})),n._offlineComponents=e}async function Gc(n,e){n.asyncQueue.verifyOperationInProgress();const t=await Mv(n);G(bn,"Initializing OnlineComponentProvider"),await e.initialize(t,n.configuration),n.setCredentialChangeListener((r=>Bc(e.remoteStore,r))),n.setAppCheckTokenChangeListener(((r,s)=>Bc(e.remoteStore,s))),n._onlineComponents=e}async function Mv(n){if(!n._offlineComponents)if(n._uninitializedComponentsProvider){G(bn,"Using user provided OfflineComponentProvider");try{await ko(n,n._uninitializedComponentsProvider._offline)}catch(e){const t=e;if(!(function(s){return s.name==="FirebaseError"?s.code===N.FAILED_PRECONDITION||s.code===N.UNIMPLEMENTED:!(typeof DOMException<"u"&&s instanceof DOMException)||s.code===22||s.code===20||s.code===11})(t))throw t;yn("Error using user provided cache. Falling back to memory cache: "+t),await ko(n,new Wi)}}else G(bn,"Using default OfflineComponentProvider"),await ko(n,new Nv(void 0));return n._offlineComponents}async function Ka(n){return n._onlineComponents||(n._uninitializedComponentsProvider?(G(bn,"Using user provided OnlineComponentProvider"),await Gc(n,n._uninitializedComponentsProvider._online)):(G(bn,"Using default OnlineComponentProvider"),await Gc(n,new oa))),n._onlineComponents}function Lv(n){return Ka(n).then((e=>e.syncEngine))}function jv(n){return Ka(n).then((e=>e.datastore))}async function aa(n){const e=await Ka(n),t=e.eventManager;return t.onListen=vv.bind(null,e.syncEngine),t.onUnlisten=Ev.bind(null,e.syncEngine),t.onFirstRemoteStoreListen=wv.bind(null,e.syncEngine),t.onLastRemoteStoreUnlisten=Iv.bind(null,e.syncEngine),t}function Fv(n,e,t={}){const r=new qt;return n.asyncQueue.enqueueAndForget((async()=>(function(i,a,u,l,d){const m=new Ed({next:T=>{m.Ou(),a.enqueueAndForget((()=>dd(i,y)));const S=T.docs.has(u);!S&&T.fromCache?d.reject(new K(N.UNAVAILABLE,"Failed to get document because the client is offline.")):S&&T.fromCache&&l&&l.source==="server"?d.reject(new K(N.UNAVAILABLE,'Failed to get document from server. (However, this document does exist in the local cache. Run again without setting source to "server" to retrieve the cached document.)')):d.resolve(T)},error:T=>d.reject(T)}),y=new fd(eo(u.path),m,{includeMetadataChanges:!0,ka:!0});return hd(i,y)})(await aa(n),n.asyncQueue,e,t,r))),r.promise}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Id(n){const e={};return n.timeoutSeconds!==void 0&&(e.timeoutSeconds=n.timeoutSeconds),e}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Kc=new Map;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const bd="firestore.googleapis.com",Qc=!0;class Jc{constructor(e){var t,r;if(e.host===void 0){if(e.ssl!==void 0)throw new K(N.INVALID_ARGUMENT,"Can't provide ssl option if host option is not set");this.host=bd,this.ssl=Qc}else this.host=e.host,this.ssl=(t=e.ssl)!==null&&t!==void 0?t:Qc;if(this.isUsingEmulator=e.emulatorOptions!==void 0,this.credentials=e.credentials,this.ignoreUndefinedProperties=!!e.ignoreUndefinedProperties,this.localCache=e.localCache,e.cacheSizeBytes===void 0)this.cacheSizeBytes=ed;else{if(e.cacheSizeBytes!==-1&&e.cacheSizeBytes<py)throw new K(N.INVALID_ARGUMENT,"cacheSizeBytes must be at least 1048576");this.cacheSizeBytes=e.cacheSizeBytes}t_("experimentalForceLongPolling",e.experimentalForceLongPolling,"experimentalAutoDetectLongPolling",e.experimentalAutoDetectLongPolling),this.experimentalForceLongPolling=!!e.experimentalForceLongPolling,this.experimentalForceLongPolling?this.experimentalAutoDetectLongPolling=!1:e.experimentalAutoDetectLongPolling===void 0?this.experimentalAutoDetectLongPolling=!0:this.experimentalAutoDetectLongPolling=!!e.experimentalAutoDetectLongPolling,this.experimentalLongPollingOptions=Id((r=e.experimentalLongPollingOptions)!==null&&r!==void 0?r:{}),(function(i){if(i.timeoutSeconds!==void 0){if(isNaN(i.timeoutSeconds))throw new K(N.INVALID_ARGUMENT,`invalid long polling timeout: ${i.timeoutSeconds} (must not be NaN)`);if(i.timeoutSeconds<5)throw new K(N.INVALID_ARGUMENT,`invalid long polling timeout: ${i.timeoutSeconds} (minimum allowed value is 5)`);if(i.timeoutSeconds>30)throw new K(N.INVALID_ARGUMENT,`invalid long polling timeout: ${i.timeoutSeconds} (maximum allowed value is 30)`)}})(this.experimentalLongPollingOptions),this.useFetchStreams=!!e.useFetchStreams}isEqual(e){return this.host===e.host&&this.ssl===e.ssl&&this.credentials===e.credentials&&this.cacheSizeBytes===e.cacheSizeBytes&&this.experimentalForceLongPolling===e.experimentalForceLongPolling&&this.experimentalAutoDetectLongPolling===e.experimentalAutoDetectLongPolling&&(function(r,s){return r.timeoutSeconds===s.timeoutSeconds})(this.experimentalLongPollingOptions,e.experimentalLongPollingOptions)&&this.ignoreUndefinedProperties===e.ignoreUndefinedProperties&&this.useFetchStreams===e.useFetchStreams}}class Qa{constructor(e,t,r,s){this._authCredentials=e,this._appCheckCredentials=t,this._databaseId=r,this._app=s,this.type="firestore-lite",this._persistenceKey="(lite)",this._settings=new Jc({}),this._settingsFrozen=!1,this._emulatorOptions={},this._terminateTask="notTerminated"}get app(){if(!this._app)throw new K(N.FAILED_PRECONDITION,"Firestore was not initialized using the Firebase SDK. 'app' is not available");return this._app}get _initialized(){return this._settingsFrozen}get _terminated(){return this._terminateTask!=="notTerminated"}_setSettings(e){if(this._settingsFrozen)throw new K(N.FAILED_PRECONDITION,"Firestore has already been started and its settings can no longer be changed. You can only modify settings before calling any other methods on a Firestore object.");this._settings=new Jc(e),this._emulatorOptions=e.emulatorOptions||{},e.credentials!==void 0&&(this._authCredentials=(function(r){if(!r)return new Wg;switch(r.type){case"firstParty":return new Qg(r.sessionIndex||"0",r.iamToken||null,r.authTokenFactory||null);case"provider":return r.client;default:throw new K(N.INVALID_ARGUMENT,"makeAuthCredentialsProvider failed due to invalid credential type")}})(e.credentials))}_getSettings(){return this._settings}_getEmulatorOptions(){return this._emulatorOptions}_freezeSettings(){return this._settingsFrozen=!0,this._settings}_delete(){return this._terminateTask==="notTerminated"&&(this._terminateTask=this._terminate()),this._terminateTask}async _restart(){this._terminateTask==="notTerminated"?await this._terminate():this._terminateTask="notTerminated"}toJSON(){return{app:this._app,databaseId:this._databaseId,settings:this._settings}}_terminate(){return(function(t){const r=Kc.get(t);r&&(G("ComponentProvider","Removing Datastore"),Kc.delete(t),r.terminate())})(this),Promise.resolve()}}function Uv(n,e,t,r={}){var s;n=Et(n,Qa);const i=Pr(e),a=n._getSettings(),u=Object.assign(Object.assign({},a),{emulatorOptions:n._getEmulatorOptions()}),l=`${e}:${t}`;i&&(_u(`https://${l}`),yu("Firestore",!0)),a.host!==bd&&a.host!==l&&yn("Host has been set in both settings() and connectFirestoreEmulator(), emulator host will be used.");const d=Object.assign(Object.assign({},a),{host:l,ssl:i,emulatorOptions:r});if(!Bn(d,u)&&(n._setSettings(d),r.mockUserToken)){let m,y;if(typeof r.mockUserToken=="string")m=r.mockUserToken,y=nt.MOCK_USER;else{m=mf(r.mockUserToken,(s=n._app)===null||s===void 0?void 0:s.options.projectId);const T=r.mockUserToken.sub||r.mockUserToken.user_id;if(!T)throw new K(N.INVALID_ARGUMENT,"mockUserToken must contain 'sub' or 'user_id' field!");y=new nt(T)}n._authCredentials=new Hg(new uh(m,y))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class co{constructor(e,t,r){this.converter=t,this._query=r,this.type="query",this.firestore=e}withConverter(e){return new co(this.firestore,e,this._query)}}class Oe{constructor(e,t,r){this.converter=t,this._key=r,this.type="document",this.firestore=e}get _path(){return this._key.path}get id(){return this._key.path.lastSegment()}get path(){return this._key.path.canonicalString()}get parent(){return new Is(this.firestore,this.converter,this._key.path.popLast())}withConverter(e){return new Oe(this.firestore,e,this._key)}toJSON(){return{type:Oe._jsonSchemaVersion,referencePath:this._key.toString()}}static fromJSON(e,t,r){if(ks(t,Oe._jsonSchema))return new Oe(e,r||null,new Z(Se.fromString(t.referencePath)))}}Oe._jsonSchemaVersion="firestore/documentReference/1.0",Oe._jsonSchema={type:Le("string",Oe._jsonSchemaVersion),referencePath:Le("string")};class Is extends co{constructor(e,t,r){super(e,t,eo(r)),this._path=r,this.type="collection"}get id(){return this._query.path.lastSegment()}get path(){return this._query.path.canonicalString()}get parent(){const e=this._path.popLast();return e.isEmpty()?null:new Oe(this.firestore,null,new Z(e))}withConverter(e){return new Is(this.firestore,e,this._path)}}function Ae(n,e,...t){if(n=Ge(n),arguments.length===1&&(e=Ea.newId()),e_("doc","path",e),n instanceof Qa){const r=Se.fromString(e,...t);return uc(r),new Oe(n,null,new Z(r))}{if(!(n instanceof Oe||n instanceof Is))throw new K(N.INVALID_ARGUMENT,"Expected first argument to collection() to be a CollectionReference, a DocumentReference or FirebaseFirestore");const r=n._path.child(Se.fromString(e,...t));return uc(r),new Oe(n.firestore,n instanceof Is?n.converter:null,new Z(r))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Xc="AsyncQueue";class Yc{constructor(e=Promise.resolve()){this.Zu=[],this.Xu=!1,this.ec=[],this.tc=null,this.nc=!1,this.rc=!1,this.sc=[],this.F_=new ja(this,"async_queue_retry"),this.oc=()=>{const r=Co();r&&G(Xc,"Visibility state changed to "+r.visibilityState),this.F_.y_()},this._c=e;const t=Co();t&&typeof t.addEventListener=="function"&&t.addEventListener("visibilitychange",this.oc)}get isShuttingDown(){return this.Xu}enqueueAndForget(e){this.enqueue(e)}enqueueAndForgetEvenWhileRestricted(e){this.ac(),this.uc(e)}enterRestrictedMode(e){if(!this.Xu){this.Xu=!0,this.rc=e||!1;const t=Co();t&&typeof t.removeEventListener=="function"&&t.removeEventListener("visibilitychange",this.oc)}}enqueue(e){if(this.ac(),this.Xu)return new Promise((()=>{}));const t=new qt;return this.uc((()=>this.Xu&&this.rc?Promise.resolve():(e().then(t.resolve,t.reject),t.promise))).then((()=>t.promise))}enqueueRetryable(e){this.enqueueAndForget((()=>(this.Zu.push(e),this.cc())))}async cc(){if(this.Zu.length!==0){try{await this.Zu[0](),this.Zu.shift(),this.F_.reset()}catch(e){if(!Dr(e))throw e;G(Xc,"Operation failed with retryable error: "+e)}this.Zu.length>0&&this.F_.g_((()=>this.cc()))}}uc(e){const t=this._c.then((()=>(this.nc=!0,e().catch((r=>{throw this.tc=r,this.nc=!1,Kt("INTERNAL UNHANDLED ERROR: ",Zc(r)),r})).then((r=>(this.nc=!1,r))))));return this._c=t,t}enqueueAfterDelay(e,t,r){this.ac(),this.sc.indexOf(e)>-1&&(t=0);const s=qa.createAndSchedule(this,e,t,r,(i=>this.lc(i)));return this.ec.push(s),s}ac(){this.tc&&Y(47125,{hc:Zc(this.tc)})}verifyOperationInProgress(){}async Pc(){let e;do e=this._c,await e;while(e!==this._c)}Tc(e){for(const t of this.ec)if(t.timerId===e)return!0;return!1}Ic(e){return this.Pc().then((()=>{this.ec.sort(((t,r)=>t.targetTimeMs-r.targetTimeMs));for(const t of this.ec)if(t.skipDelay(),e!=="all"&&t.timerId===e)break;return this.Pc()}))}dc(e){this.sc.push(e)}lc(e){const t=this.ec.indexOf(e);this.ec.splice(t,1)}}function Zc(n){let e=n.message||"";return n.stack&&(e=n.stack.includes(n.message)?n.stack:n.message+`
`+n.stack),e}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function eu(n){return(function(t,r){if(typeof t!="object"||t===null)return!1;const s=t;for(const i of r)if(i in s&&typeof s[i]=="function")return!0;return!1})(n,["next","error","complete"])}class Hn extends Qa{constructor(e,t,r,s){super(e,t,r,s),this.type="firestore",this._queue=new Yc,this._persistenceKey=(s==null?void 0:s.name)||"[DEFAULT]"}async _terminate(){if(this._firestoreClient){const e=this._firestoreClient.terminate();this._queue=new Yc(e),this._firestoreClient=void 0,await e}}}function Bv(n,e){const t=typeof n=="object"?n:Eu(),r=typeof n=="string"?n:Oi,s=ha(t,"firestore").getImmediate({identifier:r});if(!s._initialized){const i=df("firestore");i&&Uv(s,...i)}return s}function uo(n){if(n._terminated)throw new K(N.FAILED_PRECONDITION,"The client has already been terminated.");return n._firestoreClient||$v(n),n._firestoreClient}function $v(n){var e,t,r;const s=n._freezeSettings(),i=(function(u,l,d,m){return new d_(u,l,d,m.host,m.ssl,m.experimentalForceLongPolling,m.experimentalAutoDetectLongPolling,Id(m.experimentalLongPollingOptions),m.useFetchStreams,m.isUsingEmulator)})(n._databaseId,((e=n._app)===null||e===void 0?void 0:e.options.appId)||"",n._persistenceKey,s);n._componentsProvider||!((t=s.localCache)===null||t===void 0)&&t._offlineComponentProvider&&(!((r=s.localCache)===null||r===void 0)&&r._onlineComponentProvider)&&(n._componentsProvider={_offline:s.localCache._offlineComponentProvider,_online:s.localCache._onlineComponentProvider}),n._firestoreClient=new Ov(n._authCredentials,n._appCheckCredentials,n._queue,i,n._componentsProvider&&(function(u){const l=u==null?void 0:u._online.build();return{_offline:u==null?void 0:u._offline.build(l),_online:l}})(n._componentsProvider))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class dt{constructor(e){this._byteString=e}static fromBase64String(e){try{return new dt(Ye.fromBase64String(e))}catch(t){throw new K(N.INVALID_ARGUMENT,"Failed to construct data from Base64 string: "+t)}}static fromUint8Array(e){return new dt(Ye.fromUint8Array(e))}toBase64(){return this._byteString.toBase64()}toUint8Array(){return this._byteString.toUint8Array()}toString(){return"Bytes(base64: "+this.toBase64()+")"}isEqual(e){return this._byteString.isEqual(e._byteString)}toJSON(){return{type:dt._jsonSchemaVersion,bytes:this.toBase64()}}static fromJSON(e){if(ks(e,dt._jsonSchema))return dt.fromBase64String(e.bytes)}}dt._jsonSchemaVersion="firestore/bytes/1.0",dt._jsonSchema={type:Le("string",dt._jsonSchemaVersion),bytes:Le("string")};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ls{constructor(...e){for(let t=0;t<e.length;++t)if(e[t].length===0)throw new K(N.INVALID_ARGUMENT,"Invalid field name at argument $(i + 1). Field names must not be empty.");this._internalPath=new Xe(e)}isEqual(e){return this._internalPath.isEqual(e._internalPath)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ja{constructor(e){this._methodName=e}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Nt{constructor(e,t){if(!isFinite(e)||e<-90||e>90)throw new K(N.INVALID_ARGUMENT,"Latitude must be a number between -90 and 90, but was: "+e);if(!isFinite(t)||t<-180||t>180)throw new K(N.INVALID_ARGUMENT,"Longitude must be a number between -180 and 180, but was: "+t);this._lat=e,this._long=t}get latitude(){return this._lat}get longitude(){return this._long}isEqual(e){return this._lat===e._lat&&this._long===e._long}_compareTo(e){return he(this._lat,e._lat)||he(this._long,e._long)}toJSON(){return{latitude:this._lat,longitude:this._long,type:Nt._jsonSchemaVersion}}static fromJSON(e){if(ks(e,Nt._jsonSchema))return new Nt(e.latitude,e.longitude)}}Nt._jsonSchemaVersion="firestore/geoPoint/1.0",Nt._jsonSchema={type:Le("string",Nt._jsonSchemaVersion),latitude:Le("number"),longitude:Le("number")};/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Vt{constructor(e){this._values=(e||[]).map((t=>t))}toArray(){return this._values.map((e=>e))}isEqual(e){return(function(r,s){if(r.length!==s.length)return!1;for(let i=0;i<r.length;++i)if(r[i]!==s[i])return!1;return!0})(this._values,e._values)}toJSON(){return{type:Vt._jsonSchemaVersion,vectorValues:this._values}}static fromJSON(e){if(ks(e,Vt._jsonSchema)){if(Array.isArray(e.vectorValues)&&e.vectorValues.every((t=>typeof t=="number")))return new Vt(e.vectorValues);throw new K(N.INVALID_ARGUMENT,"Expected 'vectorValues' field to be a number array")}}}Vt._jsonSchemaVersion="firestore/vectorValue/1.0",Vt._jsonSchema={type:Le("string",Vt._jsonSchemaVersion),vectorValues:Le("object")};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const qv=/^__.*__$/;class zv{constructor(e,t,r){this.data=e,this.fieldMask=t,this.fieldTransforms=r}toMutation(e,t){return this.fieldMask!==null?new xn(e,this.data,this.fieldMask,t,this.fieldTransforms):new Vs(e,this.data,t,this.fieldTransforms)}}class Ad{constructor(e,t,r){this.data=e,this.fieldMask=t,this.fieldTransforms=r}toMutation(e,t){return new xn(e,this.data,this.fieldMask,t,this.fieldTransforms)}}function xd(n){switch(n){case 0:case 2:case 1:return!0;case 3:case 4:return!1;default:throw Y(40011,{Ec:n})}}class Xa{constructor(e,t,r,s,i,a){this.settings=e,this.databaseId=t,this.serializer=r,this.ignoreUndefinedProperties=s,i===void 0&&this.Ac(),this.fieldTransforms=i||[],this.fieldMask=a||[]}get path(){return this.settings.path}get Ec(){return this.settings.Ec}Rc(e){return new Xa(Object.assign(Object.assign({},this.settings),e),this.databaseId,this.serializer,this.ignoreUndefinedProperties,this.fieldTransforms,this.fieldMask)}Vc(e){var t;const r=(t=this.path)===null||t===void 0?void 0:t.child(e),s=this.Rc({path:r,mc:!1});return s.fc(e),s}gc(e){var t;const r=(t=this.path)===null||t===void 0?void 0:t.child(e),s=this.Rc({path:r,mc:!1});return s.Ac(),s}yc(e){return this.Rc({path:void 0,mc:!0})}wc(e){return Hi(e,this.settings.methodName,this.settings.Sc||!1,this.path,this.settings.bc)}contains(e){return this.fieldMask.find((t=>e.isPrefixOf(t)))!==void 0||this.fieldTransforms.find((t=>e.isPrefixOf(t.field)))!==void 0}Ac(){if(this.path)for(let e=0;e<this.path.length;e++)this.fc(this.path.get(e))}fc(e){if(e.length===0)throw this.wc("Document fields must not be empty");if(xd(this.Ec)&&qv.test(e))throw this.wc('Document fields cannot begin and end with "__"')}}class Wv{constructor(e,t,r){this.databaseId=e,this.ignoreUndefinedProperties=t,this.serializer=r||oo(e)}Dc(e,t,r,s=!1){return new Xa({Ec:e,methodName:t,bc:r,path:Xe.emptyPath(),mc:!1,Sc:s},this.databaseId,this.serializer,this.ignoreUndefinedProperties)}}function Ya(n){const e=n._freezeSettings(),t=oo(n._databaseId);return new Wv(n._databaseId,!!e.ignoreUndefinedProperties,t)}function Sd(n,e,t,r,s,i={}){const a=n.Dc(i.merge||i.mergeFields?2:0,e,t,s);Za("Data must be an object, but it was:",a,r);const u=Cd(r,a);let l,d;if(i.merge)l=new ft(a.fieldMask),d=a.fieldTransforms;else if(i.mergeFields){const m=[];for(const y of i.mergeFields){const T=la(e,y,t);if(!a.contains(T))throw new K(N.INVALID_ARGUMENT,`Field '${T}' is specified in your field mask but missing from your input data.`);Nd(m,T)||m.push(T)}l=new ft(m),d=a.fieldTransforms.filter((y=>l.covers(y.field)))}else l=null,d=a.fieldTransforms;return new zv(new it(u),l,d)}class ho extends Ja{_toFieldTransform(e){if(e.Ec!==2)throw e.Ec===1?e.wc(`${this._methodName}() can only appear at the top level of your update data`):e.wc(`${this._methodName}() cannot be used with set() unless you pass {merge:true}`);return e.fieldMask.push(e.path),null}isEqual(e){return e instanceof ho}}function Rd(n,e,t,r){const s=n.Dc(1,e,t);Za("Data must be an object, but it was:",s,r);const i=[],a=it.empty();An(r,((l,d)=>{const m=el(e,l,t);d=Ge(d);const y=s.gc(m);if(d instanceof ho)i.push(m);else{const T=fo(d,y);T!=null&&(i.push(m),a.set(m,T))}}));const u=new ft(i);return new Ad(a,u,s.fieldTransforms)}function Pd(n,e,t,r,s,i){const a=n.Dc(1,e,t),u=[la(e,r,t)],l=[s];if(i.length%2!=0)throw new K(N.INVALID_ARGUMENT,`Function ${e}() needs to be called with an even number of arguments that alternate between field names and values.`);for(let T=0;T<i.length;T+=2)u.push(la(e,i[T])),l.push(i[T+1]);const d=[],m=it.empty();for(let T=u.length-1;T>=0;--T)if(!Nd(d,u[T])){const S=u[T];let M=l[T];M=Ge(M);const W=a.gc(S);if(M instanceof ho)d.push(S);else{const j=fo(M,W);j!=null&&(d.push(S),m.set(S,j))}}const y=new ft(d);return new Ad(m,y,a.fieldTransforms)}function fo(n,e){if(kd(n=Ge(n)))return Za("Unsupported field value:",e,n),Cd(n,e);if(n instanceof Ja)return(function(r,s){if(!xd(s.Ec))throw s.wc(`${r._methodName}() can only be used with update() and set()`);if(!s.path)throw s.wc(`${r._methodName}() is not currently supported inside arrays`);const i=r._toFieldTransform(s);i&&s.fieldTransforms.push(i)})(n,e),null;if(n===void 0&&e.ignoreUndefinedProperties)return null;if(e.path&&e.fieldMask.push(e.path),n instanceof Array){if(e.settings.mc&&e.Ec!==4)throw e.wc("Nested arrays are not supported");return(function(r,s){const i=[];let a=0;for(const u of r){let l=fo(u,s.yc(a));l==null&&(l={nullValue:"NULL_VALUE"}),i.push(l),a++}return{arrayValue:{values:i}}})(n,e)}return(function(r,s){if((r=Ge(r))===null)return{nullValue:"NULL_VALUE"};if(typeof r=="number")return M_(s.serializer,r);if(typeof r=="boolean")return{booleanValue:r};if(typeof r=="string")return{stringValue:r};if(r instanceof Date){const i=Re.fromDate(r);return{timestampValue:Bi(s.serializer,i)}}if(r instanceof Re){const i=new Re(r.seconds,1e3*Math.floor(r.nanoseconds/1e3));return{timestampValue:Bi(s.serializer,i)}}if(r instanceof Nt)return{geoPointValue:{latitude:r.latitude,longitude:r.longitude}};if(r instanceof dt)return{bytesValue:Hh(s.serializer,r._byteString)};if(r instanceof Oe){const i=s.databaseId,a=r.firestore._databaseId;if(!a.isEqual(i))throw s.wc(`Document reference is for database ${a.projectId}/${a.database} but should be for database ${i.projectId}/${i.database}`);return{referenceValue:Va(r.firestore._databaseId||s.databaseId,r._key.path)}}if(r instanceof Vt)return(function(a,u){return{mapValue:{fields:{[wh]:{stringValue:Th},[Mi]:{arrayValue:{values:a.toArray().map((d=>{if(typeof d!="number")throw u.wc("VectorValues must only contain numeric values.");return Pa(u.serializer,d)}))}}}}}})(r,s);throw s.wc(`Unsupported field value: ${Ia(r)}`)})(n,e)}function Cd(n,e){const t={};return mh(n)?e.path&&e.path.length>0&&e.fieldMask.push(e.path):An(n,((r,s)=>{const i=fo(s,e.Vc(r));i!=null&&(t[r]=i)})),{mapValue:{fields:t}}}function kd(n){return!(typeof n!="object"||n===null||n instanceof Array||n instanceof Date||n instanceof Re||n instanceof Nt||n instanceof dt||n instanceof Oe||n instanceof Ja||n instanceof Vt)}function Za(n,e,t){if(!kd(t)||!dh(t)){const r=Ia(t);throw r==="an object"?e.wc(n+" a custom object"):e.wc(n+" "+r)}}function la(n,e,t){if((e=Ge(e))instanceof Ls)return e._internalPath;if(typeof e=="string")return el(n,e);throw Hi("Field path arguments must be of type string or ",n,!1,void 0,t)}const Hv=new RegExp("[~\\*/\\[\\]]");function el(n,e,t){if(e.search(Hv)>=0)throw Hi(`Invalid field path (${e}). Paths must not contain '~', '*', '/', '[', or ']'`,n,!1,void 0,t);try{return new Ls(...e.split("."))._internalPath}catch{throw Hi(`Invalid field path (${e}). Paths must not be empty, begin with '.', end with '.', or contain '..'`,n,!1,void 0,t)}}function Hi(n,e,t,r,s){const i=r&&!r.isEmpty(),a=s!==void 0;let u=`Function ${e}() called with invalid data`;t&&(u+=" (via `toFirestore()`)"),u+=". ";let l="";return(i||a)&&(l+=" (found",i&&(l+=` in field ${r}`),a&&(l+=` in document ${s}`),l+=")"),new K(N.INVALID_ARGUMENT,u+n+l)}function Nd(n,e){return n.some((t=>t.isEqual(e)))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Gi{constructor(e,t,r,s,i){this._firestore=e,this._userDataWriter=t,this._key=r,this._document=s,this._converter=i}get id(){return this._key.path.lastSegment()}get ref(){return new Oe(this._firestore,this._converter,this._key)}exists(){return this._document!==null}data(){if(this._document){if(this._converter){const e=new Gv(this._firestore,this._userDataWriter,this._key,this._document,null);return this._converter.fromFirestore(e)}return this._userDataWriter.convertValue(this._document.data.value)}}get(e){if(this._document){const t=this._document.data.field(Vd("DocumentSnapshot.get",e));if(t!==null)return this._userDataWriter.convertValue(t)}}}class Gv extends Gi{data(){return super.data()}}function Vd(n,e){return typeof e=="string"?el(n,e):e instanceof Ls?e._internalPath:e._delegate._internalPath}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Kv(n){if(n.limitType==="L"&&n.explicitOrderBy.length===0)throw new K(N.UNIMPLEMENTED,"limitToLast() queries require specifying at least one orderBy() clause")}class Dd{convertValue(e,t="none"){switch(En(e)){case 0:return null;case 1:return e.booleanValue;case 2:return De(e.integerValue||e.doubleValue);case 3:return this.convertTimestamp(e.timestampValue);case 4:return this.convertServerTimestamp(e,t);case 5:return e.stringValue;case 6:return this.convertBytes(Tn(e.bytesValue));case 7:return this.convertReference(e.referenceValue);case 8:return this.convertGeoPoint(e.geoPointValue);case 9:return this.convertArray(e.arrayValue,t);case 11:return this.convertObject(e.mapValue,t);case 10:return this.convertVectorValue(e.mapValue);default:throw Y(62114,{value:e})}}convertObject(e,t){return this.convertObjectMap(e.fields,t)}convertObjectMap(e,t="none"){const r={};return An(e,((s,i)=>{r[s]=this.convertValue(i,t)})),r}convertVectorValue(e){var t,r,s;const i=(s=(r=(t=e.fields)===null||t===void 0?void 0:t[Mi].arrayValue)===null||r===void 0?void 0:r.values)===null||s===void 0?void 0:s.map((a=>De(a.doubleValue)));return new Vt(i)}convertGeoPoint(e){return new Nt(De(e.latitude),De(e.longitude))}convertArray(e,t){return(e.values||[]).map((r=>this.convertValue(r,t)))}convertServerTimestamp(e,t){switch(t){case"previous":const r=Yi(e);return r==null?null:this.convertValue(r,t);case"estimate":return this.convertTimestamp(ys(e));default:return null}}convertTimestamp(e){const t=wn(e);return new Re(t.seconds,t.nanos)}convertDocumentKey(e,t){const r=Se.fromString(e);ge(Zh(r),9688,{name:e});const s=new vs(r.get(1),r.get(3)),i=new Z(r.popFirst(5));return s.isEqual(t)||Kt(`Document ${i} contains a document reference within a different database (${s.projectId}/${s.database}) which is not supported. It will be treated as a reference in the current database (${t.projectId}/${t.database}) instead.`),i}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Od(n,e,t){let r;return r=n?t&&(t.merge||t.mergeFields)?n.toFirestore(e,t):n.toFirestore(e):e,r}class Qv extends Dd{constructor(e){super(),this.firestore=e}convertBytes(e){return new dt(e)}convertReference(e){const t=this.convertDocumentKey(e,this.firestore._databaseId);return new Oe(this.firestore,null,t)}}class pr{constructor(e,t){this.hasPendingWrites=e,this.fromCache=t}isEqual(e){return this.hasPendingWrites===e.hasPendingWrites&&this.fromCache===e.fromCache}}class _n extends Gi{constructor(e,t,r,s,i,a){super(e,t,r,s,a),this._firestore=e,this._firestoreImpl=e,this.metadata=i}exists(){return super.exists()}data(e={}){if(this._document){if(this._converter){const t=new bi(this._firestore,this._userDataWriter,this._key,this._document,this.metadata,null);return this._converter.fromFirestore(t,e)}return this._userDataWriter.convertValue(this._document.data.value,e.serverTimestamps)}}get(e,t={}){if(this._document){const r=this._document.data.field(Vd("DocumentSnapshot.get",e));if(r!==null)return this._userDataWriter.convertValue(r,t.serverTimestamps)}}toJSON(){if(this.metadata.hasPendingWrites)throw new K(N.FAILED_PRECONDITION,"DocumentSnapshot.toJSON() attempted to serialize a document with pending writes. Await waitForPendingWrites() before invoking toJSON().");const e=this._document,t={};return t.type=_n._jsonSchemaVersion,t.bundle="",t.bundleSource="DocumentSnapshot",t.bundleName=this._key.toString(),!e||!e.isValidDocument()||!e.isFoundDocument()?t:(this._userDataWriter.convertObjectMap(e.data.value.mapValue.fields,"previous"),t.bundle=(this._firestore,this.ref.path,"NOT SUPPORTED"),t)}}_n._jsonSchemaVersion="firestore/documentSnapshot/1.0",_n._jsonSchema={type:Le("string",_n._jsonSchemaVersion),bundleSource:Le("string","DocumentSnapshot"),bundleName:Le("string"),bundle:Le("string")};class bi extends _n{data(e={}){return super.data(e)}}class Tr{constructor(e,t,r,s){this._firestore=e,this._userDataWriter=t,this._snapshot=s,this.metadata=new pr(s.hasPendingWrites,s.fromCache),this.query=r}get docs(){const e=[];return this.forEach((t=>e.push(t))),e}get size(){return this._snapshot.docs.size}get empty(){return this.size===0}forEach(e,t){this._snapshot.docs.forEach((r=>{e.call(t,new bi(this._firestore,this._userDataWriter,r.key,r,new pr(this._snapshot.mutatedKeys.has(r.key),this._snapshot.fromCache),this.query.converter))}))}docChanges(e={}){const t=!!e.includeMetadataChanges;if(t&&this._snapshot.excludesMetadataChanges)throw new K(N.INVALID_ARGUMENT,"To include metadata changes with your document changes, you must also pass { includeMetadataChanges:true } to onSnapshot().");return this._cachedChanges&&this._cachedChangesIncludeMetadataChanges===t||(this._cachedChanges=(function(s,i){if(s._snapshot.oldDocs.isEmpty()){let a=0;return s._snapshot.docChanges.map((u=>{const l=new bi(s._firestore,s._userDataWriter,u.doc.key,u.doc,new pr(s._snapshot.mutatedKeys.has(u.doc.key),s._snapshot.fromCache),s.query.converter);return u.doc,{type:"added",doc:l,oldIndex:-1,newIndex:a++}}))}{let a=s._snapshot.oldDocs;return s._snapshot.docChanges.filter((u=>i||u.type!==3)).map((u=>{const l=new bi(s._firestore,s._userDataWriter,u.doc.key,u.doc,new pr(s._snapshot.mutatedKeys.has(u.doc.key),s._snapshot.fromCache),s.query.converter);let d=-1,m=-1;return u.type!==0&&(d=a.indexOf(u.doc.key),a=a.delete(u.doc.key)),u.type!==1&&(a=a.add(u.doc),m=a.indexOf(u.doc.key)),{type:Jv(u.type),doc:l,oldIndex:d,newIndex:m}}))}})(this,t),this._cachedChangesIncludeMetadataChanges=t),this._cachedChanges}toJSON(){if(this.metadata.hasPendingWrites)throw new K(N.FAILED_PRECONDITION,"QuerySnapshot.toJSON() attempted to serialize a document with pending writes. Await waitForPendingWrites() before invoking toJSON().");const e={};e.type=Tr._jsonSchemaVersion,e.bundleSource="QuerySnapshot",e.bundleName=Ea.newId(),this._firestore._databaseId.database,this._firestore._databaseId.projectId;const t=[],r=[],s=[];return this.docs.forEach((i=>{i._document!==null&&(t.push(i._document),r.push(this._userDataWriter.convertObjectMap(i._document.data.value.mapValue.fields,"previous")),s.push(i.ref.path))})),e.bundle=(this._firestore,this.query._query,e.bundleName,"NOT SUPPORTED"),e}}function Jv(n){switch(n){case 0:return"added";case 2:case 3:return"modified";case 1:return"removed";default:return Y(61501,{type:n})}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ze(n){n=Et(n,Oe);const e=Et(n.firestore,Hn);return Fv(uo(e),n._key).then((t=>Ld(e,n,t)))}Tr._jsonSchemaVersion="firestore/querySnapshot/1.0",Tr._jsonSchema={type:Le("string",Tr._jsonSchemaVersion),bundleSource:Le("string","QuerySnapshot"),bundleName:Le("string"),bundle:Le("string")};class tl extends Dd{constructor(e){super(),this.firestore=e}convertBytes(e){return new dt(e)}convertReference(e){const t=this.convertDocumentKey(e,this.firestore._databaseId);return new Oe(this.firestore,null,t)}}function Xv(n,e,t){n=Et(n,Oe);const r=Et(n.firestore,Hn),s=Od(n.converter,e,t);return Md(r,[Sd(Ya(r),"setDoc",n._key,s,n.converter!==null,t).toMutation(n._key,ot.none())])}function ke(n,e,t,...r){n=Et(n,Oe);const s=Et(n.firestore,Hn),i=Ya(s);let a;return a=typeof(e=Ge(e))=="string"||e instanceof Ls?Pd(i,"updateDoc",n._key,e,t,r):Rd(i,"updateDoc",n._key,e),Md(s,[a.toMutation(n._key,ot.exists(!0))])}function Yv(n,...e){var t,r,s;n=Ge(n);let i={includeMetadataChanges:!1,source:"default"},a=0;typeof e[a]!="object"||eu(e[a])||(i=e[a++]);const u={includeMetadataChanges:i.includeMetadataChanges,source:i.source};if(eu(e[a])){const y=e[a];e[a]=(t=y.next)===null||t===void 0?void 0:t.bind(y),e[a+1]=(r=y.error)===null||r===void 0?void 0:r.bind(y),e[a+2]=(s=y.complete)===null||s===void 0?void 0:s.bind(y)}let l,d,m;if(n instanceof Oe)d=Et(n.firestore,Hn),m=eo(n._key.path),l={next:y=>{e[a]&&e[a](Ld(d,n,y))},error:e[a+1],complete:e[a+2]};else{const y=Et(n,co);d=Et(y.firestore,Hn),m=y._query;const T=new tl(d);l={next:S=>{e[a]&&e[a](new Tr(d,T,y,S))},error:e[a+1],complete:e[a+2]},Kv(n._query)}return(function(T,S,M,W){const j=new Ed(W),ae=new fd(S,j,M);return T.asyncQueue.enqueueAndForget((async()=>hd(await aa(T),ae))),()=>{j.Ou(),T.asyncQueue.enqueueAndForget((async()=>dd(await aa(T),ae)))}})(uo(d),m,u,l)}function Md(n,e){return(function(r,s){const i=new qt;return r.asyncQueue.enqueueAndForget((async()=>bv(await Lv(r),s,i))),i.promise})(uo(n),e)}function Ld(n,e,t){const r=t.docs.get(e._key),s=new tl(n);return new _n(n,s,e._key,r,new pr(t.hasPendingWrites,t.fromCache),e.converter)}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Zv={maxAttempts:5};function as(n,e){if((n=Ge(n)).firestore!==e)throw new K(N.INVALID_ARGUMENT,"Provided document reference is from a different Firestore instance.");return n}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class e0{constructor(e,t){this._firestore=e,this._transaction=t,this._dataReader=Ya(e)}get(e){const t=as(e,this._firestore),r=new Qv(this._firestore);return this._transaction.lookup([t._key]).then((s=>{if(!s||s.length!==1)return Y(24041);const i=s[0];if(i.isFoundDocument())return new Gi(this._firestore,r,i.key,i,t.converter);if(i.isNoDocument())return new Gi(this._firestore,r,t._key,null,t.converter);throw Y(18433,{doc:i})}))}set(e,t,r){const s=as(e,this._firestore),i=Od(s.converter,t,r),a=Sd(this._dataReader,"Transaction.set",s._key,i,s.converter!==null,r);return this._transaction.set(s._key,a),this}update(e,t,r,...s){const i=as(e,this._firestore);let a;return a=typeof(t=Ge(t))=="string"||t instanceof Ls?Pd(this._dataReader,"Transaction.update",i._key,t,r,s):Rd(this._dataReader,"Transaction.update",i._key,t),this._transaction.update(i._key,a),this}delete(e){const t=as(e,this._firestore);return this._transaction.delete(t._key),this}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class t0 extends e0{constructor(e,t){super(e,t),this._firestore=e}get(e){const t=as(e,this._firestore),r=new tl(this._firestore);return super.get(e).then((s=>new _n(this._firestore,r,t._key,s._document,new pr(!1,!1),t.converter)))}}function No(n,e,t){n=Et(n,Hn);const r=Object.assign(Object.assign({},Zv),t);return(function(i){if(i.maxAttempts<1)throw new K(N.INVALID_ARGUMENT,"Max attempts must be at least 1")})(r),(function(i,a,u){const l=new qt;return i.asyncQueue.enqueueAndForget((async()=>{const d=await jv(i);new Dv(i.asyncQueue,d,u,a,l).zu()})),l.promise})(uo(n),(s=>e(new t0(n,s))),r)}(function(e,t=!0){(function(s){Nr=s})(Cr),Ir(new $n("firestore",((r,{instanceIdentifier:s,options:i})=>{const a=r.getProvider("app").getImmediate(),u=new Hn(new Gg(r.getProvider("auth-internal")),new Jg(a,r.getProvider("app-check-internal")),(function(d,m){if(!Object.prototype.hasOwnProperty.apply(d.options,["projectId"]))throw new K(N.INVALID_ARGUMENT,'"projectId" not provided in firebase.initializeApp.');return new vs(d.options.projectId,m)})(a,s),a);return i=Object.assign({useFetchStreams:t},i),u._setSettings(i),u}),"PUBLIC").setMultipleInstances(!0)),pn(ic,oc,e),pn(ic,oc,"esm2017")})();const jd="bgw-audio-muted";let Vo=null,nl=!1;function Fd(){return Vo||(Vo=new(window.AudioContext||window.webkitAudioContext)),Vo}function Ud(){try{return localStorage.getItem(jd)==="1"}catch{return!1}}function n0(){nl=Ud()}function tu(){const n=Fd();return n.state==="suspended"?n.resume():Promise.resolve()}function r0(n){nl=n;try{localStorage.setItem(jd,n?"1":"0")}catch{}}const s0=(n,e,t)=>{const r=n.createGain(),s=n.currentTime;return r.gain.setValueAtTime(e,s),r.gain.exponentialRampToValueAtTime(.001,s+t),r};function cr(n){if(nl)return;const e=Fd();e.state==="suspended"&&e.resume();const t=e.currentTime;if(n==="win"){[523.25,659.25,783.99,987.77].forEach((a,u)=>{const l=e.createOscillator(),d=s0(e,.09,.45);l.type="sine",l.frequency.value=a,l.connect(d),d.connect(e.destination),l.start(t+u*.06),l.stop(t+u*.06+.5)});return}const r=e.createOscillator(),s=e.createGain();r.connect(s),s.connect(e.destination),n==="draw"?(r.type="triangle",r.frequency.setValueAtTime(420,t),r.frequency.exponentialRampToValueAtTime(140,t+.14),s.gain.setValueAtTime(.11,t),s.gain.exponentialRampToValueAtTime(.001,t+.16),r.start(t),r.stop(t+.18)):n==="play"?(r.type="sine",r.frequency.setValueAtTime(480,t),r.frequency.exponentialRampToValueAtTime(920,t+.09),s.gain.setValueAtTime(.1,t),s.gain.exponentialRampToValueAtTime(.001,t+.11),r.start(t),r.stop(t+.12)):n==="uno"?(r.type="square",r.frequency.setValueAtTime(740,t),r.frequency.linearRampToValueAtTime(990,t+.04),s.gain.setValueAtTime(.045,t),s.gain.exponentialRampToValueAtTime(.001,t+.18),r.start(t),r.stop(t+.2)):n==="turn"?(r.type="sine",r.frequency.setValueAtTime(660,t),s.gain.setValueAtTime(.085,t),s.gain.exponentialRampToValueAtTime(.001,t+.14),r.start(t),r.stop(t+.15)):(r.frequency.value=440,s.gain.setValueAtTime(.06,t),s.gain.exponentialRampToValueAtTime(.001,t+.08),r.start(t),r.stop(t+.09))}const rl="bgw.resume.v1",i0=10800*1e3,o0={themind:"침묵의 1to100",uno:"남은 카드 한 장!"},a0={missing:"방을 찾을 수 없어요.",closed:"이미 끝난 게임이에요.",finished:"이미 끝난 게임이에요.","seat-gone":"내 자리가 없어요. 새로 들어가면 돼요.",duplicate:"자리가 이상해서 들어가지 않았어요.",stale:"너무 오래되어 이어할 수 없어요.","uid-mismatch":"이 기기의 자리가 아니에요.",none:""};function Ft(n){return a0[n]||"이어할 수 없어요."}function Bd(n){if(!n)return!1;if(n.status==="closed")return!0;const e=n.gameState;return!!(n.status==="playing"&&e&&(e.status==="gameover"||e.status==="won"))}function l0({roomCode:n,uid:e,name:t,now:r=Date.now()}){const s=String(n||"").trim().toUpperCase(),i=String(e||"").trim(),a=String(t||"").trim();return!s||!i||!a||!Number.isFinite(r)?null:{v:1,roomCode:s,uid:i,name:a,savedAt:r}}function c0(n,e){return!n||!e?!1:(n.setItem(rl,JSON.stringify(e)),!0)}function St(n){if(n)try{n.removeItem(rl)}catch{}}function u0(n){if(!n)return null;let e;try{e=n.getItem(rl)}catch{return null}if(!e)return null;try{const t=JSON.parse(e);return!t||t.v!==1||typeof t.roomCode!="string"||!t.roomCode.trim()||typeof t.uid!="string"||!t.uid.trim()||typeof t.name!="string"||!t.name.trim()||typeof t.savedAt!="number"||!Number.isFinite(t.savedAt)?null:{v:1,roomCode:t.roomCode.trim().toUpperCase(),uid:t.uid,name:t.name.trim(),savedAt:t.savedAt}}catch{return null}}function nu(n,e,t=Date.now()){const r=u0(n);return r?!e||r.uid!==e?{record:null,clear:!0,reason:"uid-mismatch"}:!Number.isFinite(t)||t-r.savedAt>=i0||r.savedAt-t>6e4?{record:null,clear:!0,reason:"stale"}:{record:r,clear:!1,reason:"ok"}:{record:null,clear:!1,reason:"none"}}function ru(n,e,t){var m;const r=Array.isArray(e==null?void 0:e.players)?e.players:[],s={ok:!1,clear:!1,reason:"none",message:"",seatIndex:-1,name:(n==null?void 0:n.name)||"",gameLabel:"",myTurn:!1,playerCount:r.length};if(!n||!t||n.uid!==t)return{...s,clear:!0,reason:"uid-mismatch",message:Ft("uid-mismatch")};if(!e)return{...s,clear:!0,reason:"missing",message:Ft("missing")};if(e.status!=="lobby"&&e.status!=="playing")return{...s,clear:!0,reason:"closed",message:Ft("closed")};if(Bd(e))return{...s,clear:!0,reason:"finished",message:Ft("finished")};const i=r.filter(y=>y&&y.uid===t);if(i.length>1)return{...s,clear:!0,reason:"duplicate",message:Ft("duplicate")};if(i.length!==1||i[0].isAi)return{...s,clear:!0,reason:"seat-gone",message:Ft("seat-gone")};const a=r.findIndex(y=>y&&y.uid===t),u=e.gameState||{},l=e.status==="playing"&&u.status==="playing"&&((m=r[u.turnIndex])==null?void 0:m.uid)===t,d=e.status==="lobby"?"기다리던 테이블":o0[e.game]||"하던 게임";return{ok:!0,clear:!1,reason:"ok",message:"",seatIndex:a,name:i[0].name||n.name,gameLabel:d,myTurn:l,playerCount:r.length}}function h0(n,{room:e,uid:t,now:r=Date.now()}={}){if(!n||!e||!t)return{saved:!1,cleared:!1};if(Bd(e)||e.status!=="lobby"&&e.status!=="playing")return St(n),{saved:!1,cleared:!0};const i=(Array.isArray(e.players)?e.players:[]).filter(l=>l&&l.uid===t),a=i.length===1&&!i[0].isAi?i[0]:null;if(!a)return{saved:!1,cleared:!1};const u=l0({roomCode:e.code,uid:t,name:a.name,now:r});return u?(c0(n,u),{saved:!0,cleared:!1}):{saved:!1,cleared:!1}}function d0(n){return n==="hidden"}function f0(){try{const n='{"apiKey":"AIzaSyAsih-sfnIZ_gX_1l7SAVZHCAhk3KzmiP8","authDomain":"sambong-world-2026.firebaseapp.com","projectId":"sambong-world-2026","storageBucket":"sambong-world-2026.firebasestorage.app","messagingSenderId":"","appId":"1:728320769100:web:7510c9a77cca6b87a788e9","measurementId":"G-H1RGMJHGTV"}';if(n)return JSON.parse(n)}catch(n){console.error("Firebase 설정 파싱 오류:",n)}return typeof __firebase_config<"u"&&__firebase_config?typeof __firebase_config=="string"?JSON.parse(__firebase_config):__firebase_config:{}}const m0=f0(),$d=Tu(m0),Fn=qg($d),Te=Bv($d);let fi;function p0(){return fi||(fi=(async()=>{try{await Cp(Fn,Ku),typeof Fn.authStateReady=="function"&&await Fn.authStateReady();const n=typeof __initial_auth_token<"u"?__initial_auth_token:"";n?await Pp(Fn,n):Fn.currentUser||await bp(Fn)}catch(n){throw fi=null,n}})()),fi}const xe="board-game-app",Do=n=>{const e=Math.max(2,Number(n)||2);return e===2?12:e===3?10:8},g0=n=>{const e=Math.min(Math.max(2,Number(n)||2),6);return e===2?2:e===3?3:4},su=5,iu=3,_0=n=>{switch(n){case 2:return{lives:0,shurikens:1};case 3:return{lives:1,shurikens:0};case 5:return{lives:0,shurikens:1};case 6:return{lives:1,shurikens:0};case 8:return{lives:0,shurikens:1};case 9:return{lives:1,shurikens:0};default:return{lives:0,shurikens:0}}},ou=2e4,y0=1e3,v0=220,w0=4500,T0=n=>{const e=Math.max(1,Math.min(100,Number(n)||1));return Math.min(ou,Math.max(250,e/100*ou))},mi=1050,E0=750,Ln=n=>new Promise(e=>setTimeout(e,n)),au=["#f472b6","#fbbf24","#34d399","#60a5fa","#a78bfa","#fb7185","#fde047","#4ade80","#f97316"];function I0(n){if(!n||typeof document>"u")return;n.innerHTML="";const e=100;for(let t=0;t<e;t++){const r=document.createElement("div"),s=Math.random()*100,i=Math.random()*.55,a=2.2+Math.random()*2.2,u=(Math.random()-.5)*160,l=Math.random()*1080-540,d=5+Math.random()*9,m=7+Math.random()*14;r.className="mind-confetti-piece",r.style.left=`${s}%`,r.style.width=`${d}px`,r.style.height=`${m}px`,r.style.background=au[t%au.length],r.style.animationDuration=`${a}s`,r.style.animationDelay=`${i}s`,r.style.setProperty("--mind-drift",`${u}px`),r.style.setProperty("--mind-rot",`${l}deg`),n.appendChild(r)}window.setTimeout(()=>{n&&(n.innerHTML="")},5200)}const b0=()=>Math.random().toString(36).substring(2,6).toUpperCase(),mo=n=>{const e=[...n];for(let t=e.length-1;t>0;t--){const r=Math.floor(Math.random()*(t+1));[e[t],e[r]]=[e[r],e[t]]}return e},Oo=6,lu=()=>`ai-${Date.now()}-${Math.random().toString(36).slice(2,9)}`,A0=(n,e,t,r)=>{var i;if(!t)return t;const s={...t,hands:{...t.hands}};return s.hands[n]!==void 0&&(s.hands[e]=s.hands[n],delete s.hands[n]),r==="themind"&&(s.shurikenVotes=(t.shurikenVotes||[]).map(a=>a===n?e:a),s.mindWaitSignals=(t.mindWaitSignals||[]).map(a=>a.uid===n?{...a,uid:e}:a)),r==="uno"&&(s.unoDeclared=t.unoDeclared?{...t.unoDeclared}:{},s.unoDeclared[n]!==void 0&&(s.unoDeclared[e]=s.unoDeclared[n],delete s.unoDeclared[n]),((i=s.drawPhase)==null?void 0:i.uid)===n&&(s.drawPhase={...s.drawPhase,uid:e}),s.pendingWild4&&(s.pendingWild4={...s.pendingWild4},s.pendingWild4.victimUid===n&&(s.pendingWild4.victimUid=e),s.pendingWild4.targetUid===n&&(s.pendingWild4.targetUid=e))),s},Mo=(n,e=1,t=null,r=null)=>{let s=Array.from({length:100},(a,u)=>u+1);s=mo(s);const i={};return n.forEach(a=>{i[a.uid]=s.splice(0,e).sort((u,l)=>u-l)}),{game:"themind",status:"playing",level:e,lives:t!==null?t:g0(n.length),shurikens:r!==null?r:1,shurikenVotes:[],mindWaitSignals:[],failureReveal:null,mindLevelPlayedLog:null,playedCards:[],hands:i,message:`${e}레벨 시작 — 아무 말 없이 가장 작은 수부터 놓으세요.`}},gr=["red","blue","green","yellow"],Ai=(n,e,t,r)=>{if(!(n!=null&&n.length))return-1;if(r){const s=n[r.cardIndex];return s&&Er(s,e,t)?r.cardIndex:-1}for(let s=0;s<n.length;s++)if(Er(n[s],e,t))return s;return-1},Lo=(n,e)=>{const t={red:0,blue:0,green:0,yellow:0};n.forEach((i,a)=>{a===e||i.color==="black"||t[i.color]!==void 0&&t[i.color]++});let r="red",s=-1;return gr.forEach(i=>{t[i]>s&&(s=t[i],r=i)}),r},cu=()=>{const n=[];gr.forEach(e=>{n.push({color:e,value:"0",id:`${e}-0`});for(let t=1;t<=9;t++)n.push({color:e,value:String(t),id:`${e}-${t}-a`}),n.push({color:e,value:String(t),id:`${e}-${t}-b`});["skip","reverse","draw2"].forEach(t=>{n.push({color:e,value:t,id:`${e}-${t}-a`}),n.push({color:e,value:t,id:`${e}-${t}-b`})})});for(let e=0;e<4;e++)n.push({color:"black",value:"wild",id:`wild-${e}`}),n.push({color:"black",value:"wild4",id:`wild4-${e}`});return mo(n)},Er=(n,e,t)=>n.color==="black"?!0:e.color==="black"?n.color===t:n.color===t||n.value===e.value;function x0(n,e,t,r){var l,d,m,y,T;if(!n||n.status!=="playing")return null;if(r)return{message:"이어질 색을 하나 선택하세요.",highlight:"wildModal",cardIndices:[]};const s=((l=e.players[n.turnIndex])==null?void 0:l.uid)===t,i=n.hands[t]||[],a=n.discardPile[n.discardPile.length-1];if(!s)return{message:"상대 플레이어 차례입니다. 잠시만 기다려 주세요.",highlight:null,cardIndices:[]};if(((d=n.pendingWild4)==null?void 0:d.targetUid)===t)return{message:"Wild +4 — 「4장 받기」 또는 「도전」을 눌러 주세요.",highlight:"wild4",cardIndices:[]};if(n.needsInitialWildColor)return{message:"첫 카드가 와일드입니다. 아래 색 버튼으로 시작 색을 고르세요.",highlight:"colors",cardIndices:[]};if(((m=n.drawPhase)==null?void 0:m.uid)===t){const S=Ai(i,a,n.currentColor,n.drawPhase);return S>=0?{message:"방금 뽑은 카드를 내려면 그 카드를 누르세요.",highlight:"hand",cardIndices:[S]}:{message:"낼 수 없으면 「턴 넘기기」를 눌러 주세요.",highlight:"pass",cardIndices:[]}}if(i.length===1&&!((y=n.unoDeclared)!=null&&y[t]))return{message:"카드 한 장만 남았습니다! 먼저 노란 「한 장!」 선언 버튼을 누르세요.",highlight:"uno",cardIndices:[]};const u=[];for(let S=0;S<i.length;S++)Er(i[S],a,n.currentColor)&&(!n.drawPhase||n.drawPhase.uid===t&&S===n.drawPhase.cardIndex)&&u.push(S);return u.length>0?{message:i.length===1&&((T=n.unoDeclared)==null?void 0:T[t])?"이 카드를 내고 승리해 보세요!":"규칙에 맞는 카드를 한 장 눌러 내세요.",highlight:"hand",cardIndices:u}:{message:"낼 카드가 없습니다. 왼쪽 빨간 덱을 눌러 카드를 가져가세요.",highlight:"deck",cardIndices:[]}}const jt=(n,e)=>{let t=[...n],r=[...e];if(t.length===0&&r.length>1){const s=r[r.length-1],i=r.slice(0,-1);t=mo(i),r=[s]}return{deck:t,discardPile:r}},S0=n=>{let e=cu();const t={};n.forEach(S=>{t[S.uid]=e.splice(0,7)});let r;for(;;){if(e.length===0&&(e=cu(),n.forEach(S=>{t[S.uid]=e.splice(0,7)})),r=e.pop(),r.value==="wild4"){e.push(r),e=mo(e);continue}break}const s=[r];let i=0,a=1,u=r.color==="black"?"red":r.color,l=r.color==="black",d="「남은 카드 한 장!」을 시작합니다. 같은 숫자·같은 색 또는 검은 카드를 내세요.";const m=n.length,y=(S,M=1)=>(S+M*a+m*16)%m;if(r.value==="skip")i=y(i,1),d="첫 카드 스킵! 첫 플레이어가 한 턴 건너뜁니다.";else if(r.value==="reverse")a=-1,m===2?i=y(i,1):i=y(i,-1),d="첫 카드 리버스! 진행 방향이 바뀝니다.";else if(r.value==="draw2"){const S=n[0].uid;let M=[...e];M=jt(M,s).deck;const j=M.splice(0,2);t[S]=[...t[S],...j],i=y(i,1),d="첫 카드 +2! 첫 플레이어가 2장 먹고 턴이 넘어갑니다.",e=M}else r.value==="wild"&&(l=!0,d="첫 카드 와일드! 차례인 플레이어가 색을 고릅니다.");const T={};return n.forEach(S=>{T[S.uid]=!1}),{game:"uno",status:"playing",hands:t,deck:e,discardPile:s,currentColor:u,turnIndex:i,direction:a,needsInitialWildColor:l,drawPhase:null,unoDeclared:T,pendingWild4:null,message:d}};function uu({offer:n,note:e,busy:t,onResume:r}){return!n&&!e?null:_.jsx("div",{className:"mb-6",children:n?_.jsxs(_.Fragment,{children:[_.jsx("p",{className:"kid-resume-kicker",children:"진행 중인 게임이 있어요"}),_.jsx("button",{type:"button",className:"kid-resume-btn",disabled:t,onPointerDown:s=>{s.pointerType==="mouse"&&s.preventDefault()},onClick:r,children:"이어하기"}),_.jsx("p",{className:"kid-resume-caption",children:n.myTurn?"내 차례인 게임으로 돌아가요":"같은 방, 같은 자리로 돌아가요"}),_.jsx("p",{className:"kid-resume-game",children:n.gameLabel})]}):_.jsx("p",{className:"kid-resume-caption",role:"status",children:e})})}function C0(){var Gs,nr,qr,zr,en,rr,sr,xt,Wr,Vn,Hr,tn,Gr,qe,Kr,nn,rn,Ks,Qs;const[n,e]=X.useState(null),[t,r]=X.useState(""),[s,i]=X.useState(""),[a,u]=X.useState(""),[l,d]=X.useState(null),[m,y]=X.useState(!0),[T,S]=X.useState(null),[M,W]=X.useState(""),[j,ae]=X.useState(!1),ee=X.useRef(!1),[le,ve]=X.useState(null),Ue=X.useRef(null),Ee=X.useRef(null),I=X.useRef(null),p=X.useRef(null),[w,E]=X.useState(()=>Ud()),[b,x]=X.useState(null),[v,st]=X.useState(null),[It,Mr]=X.useState(null),[Sn,Xt]=X.useState(0),[Lr,Qn]=X.useState(null),Rn=X.useRef(null),ct=X.useRef(0),Ne=X.useRef(null),Jn=X.useRef(0),bt=X.useRef(null),Xn=X.useRef(!1),Pn=X.useRef(async()=>{}),js=X.useRef(async()=>{}),[Fs,Yn]=X.useState(0),Cn=X.useMemo(()=>(l==null?void 0:l.game)==="uno"?{background:"radial-gradient(ellipse 100% 70% at 50% 0%, rgba(229, 9, 20, 0.14), transparent 55%), linear-gradient(180deg, #0a0a0a 0%, #141414 45%, #050505 100%)",boxShadow:"inset 0 0 100px rgba(0,0,0,0.5)"}:(l==null?void 0:l.game)==="themind"?{backgroundColor:"#06040a",backgroundImage:"linear-gradient(180deg, rgba(6,4,12,0.88) 0%, rgba(10,4,8,0.82) 45%, rgba(0,0,0,0.92) 100%), url(/bgw/mind-titan-hq.svg)",backgroundSize:"cover",backgroundPosition:"center bottom",backgroundAttachment:"fixed",boxShadow:"inset 0 0 120px rgba(0,0,0,0.65)"}:{background:"linear-gradient(180deg, #0d0d0d 0%, #141414 100%)",boxShadow:"inset 0 0 80px rgba(0,0,0,0.45)"},[l==null?void 0:l.game]),jr=X.useCallback(()=>{const g=!w;E(g),r0(g)},[w]);X.useEffect(()=>{n0()},[]),X.useEffect(()=>{const g=()=>tu();return window.addEventListener("pointerdown",g,{once:!0}),()=>window.removeEventListener("pointerdown",g)},[]),X.useEffect(()=>{var P,C,V;if((l==null?void 0:l.game)!=="uno"||((P=l==null?void 0:l.gameState)==null?void 0:P.status)!=="playing")return;const g=((V=(C=l.gameState)==null?void 0:C.discardPile)==null?void 0:V.length)??0;g>ct.current&&ct.current>0&&cr("play"),ct.current=g},[l==null?void 0:l.game,(nr=(Gs=l==null?void 0:l.gameState)==null?void 0:Gs.discardPile)==null?void 0:nr.length,(qr=l==null?void 0:l.gameState)==null?void 0:qr.status]),X.useEffect(()=>{var C,V;if((l==null?void 0:l.game)!=="uno"||!(n!=null&&n.uid)||((C=l==null?void 0:l.gameState)==null?void 0:C.status)!=="playing")return;const g=(V=l.players[l.gameState.turnIndex])==null?void 0:V.uid,P=l.gameState.turnIndex;g===n.uid&&Ne.current!==null&&Ne.current!==P&&cr("turn"),Ne.current=P},[l==null?void 0:l.game,(zr=l==null?void 0:l.gameState)==null?void 0:zr.turnIndex,l==null?void 0:l.players,n==null?void 0:n.uid,(en=l==null?void 0:l.gameState)==null?void 0:en.status]),X.useEffect(()=>{var P,C,V;if((l==null?void 0:l.game)!=="uno"||!(n!=null&&n.uid))return;const g=(V=(C=(P=l.gameState)==null?void 0:P.hands)==null?void 0:C[n.uid])==null?void 0:V.length;g!==void 0&&(bt.current!==null&&g>bt.current&&cr("draw"),bt.current=g)},[l==null?void 0:l.game,(rr=l==null?void 0:l.gameState)==null?void 0:rr.hands,n==null?void 0:n.uid]),X.useEffect(()=>{var P,C;if((l==null?void 0:l.game)!=="themind")return;const g=((C=(P=l==null?void 0:l.gameState)==null?void 0:P.playedCards)==null?void 0:C.length)??0;g>Jn.current&&Jn.current>0&&cr("play"),Jn.current=g},[l==null?void 0:l.game,(xt=(sr=l==null?void 0:l.gameState)==null?void 0:sr.playedCards)==null?void 0:xt.length]),X.useEffect(()=>{var g,P;((g=l==null?void 0:l.gameState)==null?void 0:g.status)==="gameover"&&!Xn.current&&(Xn.current=!0,cr("win")),((P=l==null?void 0:l.gameState)==null?void 0:P.status)==="playing"&&(Xn.current=!1)},[(Wr=l==null?void 0:l.gameState)==null?void 0:Wr.status]),X.useEffect(()=>{ct.current=0,Ne.current=null,Jn.current=0,bt.current=null,Xn.current=!1,Rn.current=null,x(null),st(null),Mr(null),Qn(null),Xt(0)},[s]),X.useEffect(()=>{if((l==null?void 0:l.game)!=="themind")return;const g=window.setInterval(()=>Yn(P=>P+1),350);return()=>window.clearInterval(g)},[l==null?void 0:l.game]),X.useEffect(()=>{var D,B,L,q,Q;if((l==null?void 0:l.game)!=="uno"||!l.gameState||l.gameState.status!=="playing"){Rn.current=null;return}const g=l.gameState,P=l.players,C=P.length;if(!C||!((D=g.discardPile)!=null&&D.length))return;const V={discardLen:g.discardPile.length,turnIndex:g.turnIndex,direction:g.direction},O=Rn.current;if(!O){Rn.current=V;return}const F=(z,ie,U=1)=>(z+U*ie+C*32)%C;if(V.discardLen>O.discardLen){const z=g.discardPile[g.discardPile.length-1],ie=O.turnIndex,U=((B=P[ie])==null?void 0:B.name)??"?";let H="light",J=ie,te=null,oe=`${U}님이 카드를 냈습니다`;if(z.value==="draw2")H="heavy",te=F(ie,O.direction,1),oe=`⚔ ${U} → ${((L=P[te])==null?void 0:L.name)??"?"} : 드로우 2!`;else if(z.value==="wild4"){H="heavy";const ue=P.findIndex(de=>{var ce;return de.uid===((ce=g.pendingWild4)==null?void 0:ce.targetUid)});ue>=0?(te=ue,oe=`💥 ${U} → ${((q=P[te])==null?void 0:q.name)??"?"} : Wild +4!`):oe=`💥 ${U}님 Wild +4!`}else z.value==="skip"?(H="medium",te=F(ie,O.direction,1),oe=`⏭ ${((Q=P[te])==null?void 0:Q.name)??"?"} 스킵!`):z.value==="reverse"?(H="medium",oe=`🔄 방향 반전! (${C===2?"턴 교환":"순서 뒤집힘"})`,J=ie,te=null):z.color==="black"&&z.value==="wild"&&(H="medium",oe=`✦ ${U}님 와일드!`);x(H),window.setTimeout(()=>x(null),720),Xt(ue=>ue+1),te!=null&&te!==J?(st({from:J,to:te}),window.setTimeout(()=>st(null),1150)):(st({from:J,to:null}),window.setTimeout(()=>st(null),750)),Mr(oe),typeof navigator<"u"&&navigator.vibrate&&(H==="heavy"?navigator.vibrate([38,28,48]):H==="medium"?navigator.vibrate([24,18]):navigator.vibrate(14))}else V.turnIndex!==O.turnIndex&&V.discardLen===O.discardLen&&(Qn(V.turnIndex),window.setTimeout(()=>Qn(null),620),x("light"),window.setTimeout(()=>x(null),420));Rn.current=V},[l,l==null?void 0:l.game,l==null?void 0:l.gameState,l==null?void 0:l.players]),X.useEffect(()=>{if(!It)return;const g=window.setTimeout(()=>Mr(null),2800);return()=>window.clearTimeout(g)},[It]);const we=X.useMemo(()=>{if(!l||l.status!=="playing"||l.game!=="uno"||!(n!=null&&n.uid))return null;const g=l.gameState;return g?x0(g,l,n.uid,!!le):null},[l,n==null?void 0:n.uid,le]);X.useEffect(()=>{let g=!0;const P=Vp(Fn,C=>{g&&(e(C),C&&y(!1))});return p0().catch(C=>{console.error("인증 오류:",C)}).finally(()=>{g&&y(!1)}),()=>{g=!1,P()}},[]),X.useEffect(()=>{if(!n||!s)return;const g=Ae(Te,"artifacts",xe,"public","data","rooms",s),P=Yv(g,C=>{C.exists()?d(C.data()):(St(localStorage),S(null),ae(!1),d(null),i(""),alert("방이 존재하지 않거나 종료되었습니다."))},C=>{console.error("방 데이터 읽기 오류:",C)});return()=>P()},[n,s]),X.useEffect(()=>{if(!(n!=null&&n.uid)||!s||!l||l.code&&l.code!==s)return;const g=(l.players||[]).filter(P=>P&&P.uid===n.uid&&!P.isAi);if(g.length===1){ee.current=!1;return}ee.current||(St(localStorage),S(null),ae(!1),i(""),d(null),W(g.length>1?Ft("duplicate"):Ft("seat-gone")))},[n==null?void 0:n.uid,s,l]),X.useEffect(()=>{if(!(n!=null&&n.uid)||!s||!l||l.code&&l.code!==s)return;const g=()=>{h0(localStorage,{room:{...l,code:s},uid:n.uid})};g();const P=()=>{d0(document.visibilityState)&&g()},C=()=>g();return document.addEventListener("visibilitychange",P),window.addEventListener("pagehide",C),window.addEventListener("beforeunload",C),()=>{document.removeEventListener("visibilitychange",P),window.removeEventListener("pagehide",C),window.removeEventListener("beforeunload",C)}},[n==null?void 0:n.uid,s,l]),X.useEffect(()=>{if(m||!(n!=null&&n.uid)||s)return;let g=!1;return(async()=>{const P=nu(localStorage,n.uid);if(!P.record){P.clear&&St(localStorage),g||S(null);return}try{const C=Ae(Te,"artifacts",xe,"public","data","rooms",P.record.roomCode),V=await ze(C),O=V.exists()?V.data():null,F=ru(P.record,O,n.uid);if(g)return;if(!F.ok){F.clear&&St(localStorage),S(null);return}W(""),S({roomCode:P.record.roomCode,name:F.name,gameLabel:F.gameLabel,myTurn:F.myTurn})}catch(C){console.error("이어하기 확인 오류:",C),g||S(null)}})(),()=>{g=!0}},[m,n==null?void 0:n.uid,s]),X.useEffect(()=>{j&&l&&s&&(!l.code||l.code===s)&&ae(!1)},[j,l,s]);const Zn=async()=>{if(!(n!=null&&n.uid)||j)return;const g=nu(localStorage,n.uid);if(!g.record){g.clear&&St(localStorage),S(null),W(Ft(g.reason));return}ae(!0);try{const P=Ae(Te,"artifacts",xe,"public","data","rooms",g.record.roomCode),C=await ze(P),V=C.exists()?C.data():null,O=ru(g.record,V,n.uid);if(!O.ok){O.clear&&St(localStorage),S(null),W(O.message),ae(!1);return}ee.current=!1,W(""),r(O.name),i(g.record.roomCode)}catch(P){console.error("이어하기 오류:",P),W("인터넷을 확인한 뒤 다시 눌러 주세요."),ae(!1)}},Fr=async()=>{if(ee.current=!1,!t.trim())return alert("이름을 입력해주세요.");const g=b0(),P=Ae(Te,"artifacts",xe,"public","data","rooms",g);await Xv(P,{code:g,status:"lobby",game:"none",players:[{uid:n.uid,name:t,isHost:!0}],gameState:{}}),i(g)},Us=async()=>{if(ee.current=!1,!t.trim())return alert("이름을 입력해주세요.");if(!a.trim())return alert("방 코드를 입력해주세요.");const g=a.trim().toUpperCase(),P=Ae(Te,"artifacts",xe,"public","data","rooms",g),C=await ze(P);if(C.exists()){const V=C.data();if(V.status!=="lobby")return alert("이미 게임이 진행 중인 방입니다.");if(V.players.some(O=>O.uid===n.uid)){i(g);return}await ke(P,{players:[...V.players,{uid:n.uid,name:t,isHost:!1}]}),i(g)}else alert("방을 찾을 수 없습니다.")},po=async()=>{var C;if(!l)return;ee.current=!0;const g=Ae(Te,"artifacts",xe,"public","data","rooms",s),P=l.players.filter(V=>V.uid!==n.uid);P.length===0?await ke(g,{status:"closed"}):((C=l.players.find(V=>V.uid===n.uid))!=null&&C.isHost&&(P[0].isHost=!0),await ke(g,{players:P})),St(localStorage),S(null),i(""),d(null)},go=async()=>{var V;if(!l||!((V=l.players.find(O=>O.uid===n.uid))!=null&&V.isHost)||l.status!=="lobby")return;if(l.players.length>=Oo)return alert(`최대 ${Oo}명까지입니다.`);const g=l.players.filter(O=>O.isAi).length,P={uid:lu(),name:`초보 AI ${g+1}`,isHost:!1,isAi:!0},C=Ae(Te,"artifacts",xe,"public","data","rooms",s);await ke(C,{players:[...l.players,P]})},Bs=async()=>{var O;if(!l||!((O=l.players.find(F=>F.uid===n.uid))!=null&&O.isHost)||l.status!=="lobby")return;const g=[...l.players],P=[...g].reverse().findIndex(F=>F.isAi);if(P===-1)return alert("제거할 AI가 없습니다.");const C=g.length-1-P;g.splice(C,1);const V=Ae(Te,"artifacts",xe,"public","data","rooms",s);await ke(V,{players:g})},er=async()=>{if(!s||!(n!=null&&n.uid)||!window.confirm("게임에서 나갑니다. 이 자리는 AI가 이어갑니다. 계속할까요?"))return;ee.current=!0;const g=Ae(Te,"artifacts",xe,"public","data","rooms",s),P=await ze(g);if(!P.exists()){ee.current=!1;return}const C=P.data();if(C.status!=="playing"){ee.current=!1;return}const V=C.players.findIndex(z=>z.uid===n.uid);if(V===-1){ee.current=!1;return}const O=C.players[V],F=lu(),D=O.name.replace(/\s*\(AI\)\s*$/,"").trim(),B={uid:F,name:`${D||"플레이어"} (AI)`,isAi:!0,isHost:!1};let L=[...C.players];if(L[V]=B,O.isHost){const z=L.findIndex(ie=>!ie.isAi);L=L.map((ie,U)=>({...ie,isHost:z>=0?U===z:U===0}))}const q=A0(n.uid,F,C.gameState,C.game);if(L.filter(z=>!z.isAi).length===0){await ke(g,{players:L,status:"lobby",game:"none",gameState:{}}),St(localStorage),S(null),i(""),d(null),alert("남은 플레이어가 모두 AI입니다. 테이블을 로비로 되돌렸습니다.");return}await ke(g,{players:L,gameState:q}),St(localStorage),S(null),i(""),d(null)},Ur=async g=>{var O;if(!l||!((O=l.players.find(F=>F.uid===n.uid))!=null&&O.isHost))return;const P=l.players.length;if(g==="uno"&&P<2)return alert("「남은 카드 한 장!」은 최소 2명(인간 또는 AI)이 필요합니다.");if(g==="themind"&&P<2)return alert("「침묵의 1to100」은 최소 2명(인간 또는 AI)이 필요합니다.");const C=Ae(Te,"artifacts",xe,"public","data","rooms",s);let V={};g==="themind"&&(V=Mo(l.players)),g==="uno"&&(V=S0(l.players)),await ke(C,{status:"playing",game:g,gameState:V})},$s=async(g,P=n.uid,C=null)=>{const V=Ae(Te,"artifacts",xe,"public","data","rooms",s);try{await No(Te,async O=>{var Ke,_t;const F=await O.get(V);if(!F.exists())return;const D=F.data();if(!(D!=null&&D.gameState)||D.gameState.status!=="playing")return;const B=D.gameState,L=Do(D.players.length);if(!((Ke=B.hands[P])!=null&&Ke.includes(g)))return;let q=[];if(Object.values(B.hands).forEach(ye=>{q=q.concat(ye)}),q.length===0)return;const Q=Math.min(...q),z={...B.hands};z[P]=z[P].filter(ye=>ye!==g);const ie=((_t=D.players.find(ye=>ye.uid===P))==null?void 0:_t.name)??"플레이어";if(g===Q){const ye=[...B.playedCards||[],g],Ve={"gameState.hands":z,"gameState.playedCards":ye,"gameState.shurikenVotes":[],"gameState.mindWaitSignals":[],"gameState.failureReveal":null,"gameState.message":`${ie}님이 ${g}를 냈습니다.`};Object.values(z).reduce((yt,ir)=>yt+ir.length,0)===0&&(Ve["gameState.mindLevelPlayedLog"]=ye,B.level>=L?(Ve["gameState.status"]="won",Ve["gameState.message"]=`전체 클리어! 레벨 ${L}까지 모두 성공했습니다!`):(Ve["gameState.status"]="level_cleared",Ve["gameState.message"]=`레벨 ${B.level} 클리어! 방장이 다음 레벨을 눌러 주세요.`)),O.update(V,Ve);return}const H=Number(B.lives??0)-1,J={};Object.keys(z).forEach(ye=>{J[ye]=z[ye].filter(Ve=>Ve>g)});const te=Object.values(J).reduce((ye,Ve)=>ye+Ve.length,0),oe={};D.players.forEach(ye=>{const Ve=B.hands[ye.uid]||[];oe[ye.uid]=[...Ve].filter(at=>at<=g).sort((at,yt)=>at-yt)});const ue={wrongCard:g,lowestCard:Q,actorUid:P,byUid:oe},de=[...B.playedCards||[],g],ce={"gameState.hands":J,"gameState.playedCards":[],"gameState.shurikenVotes":[],"gameState.mindWaitSignals":[],"gameState.failureReveal":ue,"gameState.lives":H,"gameState.message":H<=0?"게임 오버 — 생명이 모두 소진되었습니다.":"타이밍 실패! 더 작은 수가 있었습니다. (낮은 카드 제거, 생명 -1) 같은 레벨을 이어서 진행하세요."};H<=0?(ce["gameState.status"]="gameover",ce["gameState.mindLevelPlayedLog"]=de):te===0?(ce["gameState.mindLevelPlayedLog"]=de,B.level>=L?(ce["gameState.status"]="won",ce["gameState.message"]="전체 클리어! 실패 처리 후 패가 모두 비었습니다."):(ce["gameState.status"]="level_cleared",ce["gameState.message"]=`레벨 ${B.level} 클리어! (실패 처리 후 패 소진) 방장이 다음 레벨을 눌러 주세요.`)):ce["gameState.status"]="playing",O.update(V,ce)})}catch(O){console.error("playTheMindCard",O)}},tr=async(g=n.uid,P=null)=>{const C=Ae(Te,"artifacts",xe,"public","data","rooms",s);try{await No(Te,async V=>{const O=await V.get(C);if(!O.exists())return;const F=O.data();if(!(F!=null&&F.gameState)||F.gameState.status!=="playing")return;const D=F.gameState,B=Do(F.players.length),L=new Set(D.shurikenVotes||[]);L.add(g),F.players.forEach(J=>{J.isAi&&L.add(J.uid)});const q=F.players.map(J=>J.uid);if(L.size<q.length||(D.shurikens||0)<1){V.update(C,{"gameState.shurikenVotes":[...L]});return}const Q={...D.hands};q.forEach(J=>{const te=Q[J];if(!te||te.length===0)return;const oe=Math.min(...te),ue=te.indexOf(oe);Q[J]=[...te.slice(0,ue),...te.slice(ue+1)]});const z=Object.values(Q).reduce((J,te)=>J+te.length,0),ie=[],U=(D.shurikens||1)-1,H={"gameState.hands":Q,"gameState.shurikenVotes":ie,"gameState.shurikens":U,"gameState.mindWaitSignals":[],"gameState.failureReveal":null,"gameState.message":"수리검! 모두가 가장 낮은 카드를 한 장씩 버렸습니다."};z===0?(H["gameState.mindLevelPlayedLog"]=[...D.playedCards||[]],D.level>=B?(H["gameState.status"]="won",H["gameState.message"]=`수리검으로 레벨을 마쳤습니다! 레벨 ${B} 전체 클리어!`):(H["gameState.status"]="level_cleared",H["gameState.message"]=`수리검 후 레벨 ${D.level} 클리어!`)):H["gameState.status"]="playing",V.update(C,H)})}catch(V){console.error("voteShuriken",V)}};Pn.current=$s,js.current=tr;const Br=X.useCallback(async()=>{var P;if(!s||!(n!=null&&n.uid)||(l==null?void 0:l.game)!=="themind"||((P=l==null?void 0:l.gameState)==null?void 0:P.status)!=="playing")return;const g=Ae(Te,"artifacts",xe,"public","data","rooms",s);try{await No(Te,async C=>{var Q;const V=await C.get(g);if(!V.exists())return;const O=V.data();if(O.game!=="themind"||((Q=O.gameState)==null?void 0:Q.status)!=="playing")return;const F=O.gameState.mindWaitSignals||[],D=Date.now(),B=F.filter(z=>D-(z.at||0)<9e4),L=`${n.uid}-${D}-${Math.random().toString(36).slice(2,8)}`,q=[...B,{id:L,uid:n.uid,at:D}].slice(-40);C.update(g,{"gameState.mindWaitSignals":q})})}catch(C){console.error("sendMindWaitSignal",C)}},[s,n==null?void 0:n.uid,l==null?void 0:l.game,(Vn=l==null?void 0:l.gameState)==null?void 0:Vn.status]),qs=async()=>{const g=Ae(Te,"artifacts",xe,"public","data","rooms",s),P=await ze(g);if(!P.exists())return;const C=P.data(),V=C.gameState;if(V.status!=="level_cleared")return;const O=_0(V.level),F=Number(V.lives??0),D=Number(V.shurikens??1),B=Math.min(su,F+O.lives),L=Math.min(iu,D+O.shurikens),q=V.level+1,Q=Mo(C.players,q,B,L),z=[];O.lives>0&&z.push(`생명 +${O.lives}`),O.shurikens>0&&z.push(`수리검 +${O.shurikens}`),z.length&&(Q.message=`${q}레벨 시작 — 클리어 보상: ${z.join(", ")} (생명·수리검은 각 최대 ${su}/${iu}). 가장 작은 수부터 놓으세요.`),await ke(g,{gameState:Q})},Be=async()=>{var F;if(!window.confirm("1레벨부터 새로 시작합니다. 생명과 수리검이 초기화되고 패가 다시 나뉩니다. 계속할까요?"))return;const g=Ae(Te,"artifacts",xe,"public","data","rooms",s),P=await ze(g);if(!P.exists())return;const C=P.data();if(C.status!=="playing"||C.game!=="themind"||((F=C.players.find(D=>D.isHost))==null?void 0:F.uid)!==n.uid)return;const O=Mo(C.players);await ke(g,{gameState:O})},$e=async(g,P=n.uid,C=null)=>{const V=Ae(Te,"artifacts",xe,"public","data","rooms",s),O=await ze(V);if(!O.exists())return;const F=O.data(),D=F.gameState;!D.needsInitialWildColor||F.players[D.turnIndex].uid!==P||await ke(V,{"gameState.currentColor":g,"gameState.needsInitialWildColor":!1,"gameState.message":`시작 색이 ${g}로 정해졌습니다.`})},kn=async(g=n.uid,P=l)=>{var L;const C=Ae(Te,"artifacts",xe,"public","data","rooms",s),V=await ze(C);if(!V.exists())return;const O=V.data(),D={...O.gameState.unoDeclared||{},[g]:!0},B=((L=O.players.find(q=>q.uid===g))==null?void 0:L.name)??"플레이어";await ke(C,{"gameState.unoDeclared":D,"gameState.message":`${B}님이 「한 장!」을 외쳤습니다.`}),cr("uno")},zs=async g=>{var q;const P=l.gameState;if(g===n.uid)return;const C=P.hands[g];if(!C||C.length!==1)return;if((q=P.unoDeclared)!=null&&q[g])return alert("이미 선언한 플레이어입니다.");const V=Ae(Te,"artifacts",xe,"public","data","rooms",s);let O=[...P.deck],F=[...P.discardPile];const D=jt(O,F);O=D.deck,F=D.discardPile;const B=O.splice(0,2),L={...P.hands,[g]:[...P.hands[g],...B]};await ke(V,{"gameState.hands":L,"gameState.deck":O,"gameState.discardPile":F,"gameState.message":`${l.players.find(Q=>Q.uid===n.uid).name}님이 도전 성공! ${l.players.find(Q=>Q.uid===g).name}님이 2장 추가로 뽑습니다.`})},Yt=async(g,P=null,C=n.uid,V=null)=>{var Js;const O=Ae(Te,"artifacts",xe,"public","data","rooms",s),F=await ze(O);if(!F.exists())return;const D=F.data(),B=D.gameState,L=D.players[B.turnIndex],q=C===n.uid;if(B.pendingWild4){q&&alert("Wild +4를 받거나 도전을 먼저 해결해 주세요.");return}if(B.needsInitialWildColor){q&&alert("먼저 시작 색을 정해 주세요.");return}if(L.uid!==C){q&&alert("지금은 당신의 차례가 아닙니다.");return}const Q=B.hands[C],z=Q[g],ie=B.discardPile[B.discardPile.length-1];if(B.drawPhase&&B.drawPhase.uid===C&&g!==B.drawPhase.cardIndex){q&&alert("방금 뽑은 카드만 낼 수 있습니다.");return}const U=z.color==="black";if(!Er(z,ie,B.currentColor)){q&&alert("규칙상 낼 수 없는 카드입니다.");return}if(U&&!P){q&&ve({cardIndex:g});return}if(Q.length===1&&!((Js=B.unoDeclared)!=null&&Js[C])){q&&alert("마지막 한 장을 내기 전에 「한 장!」 선언 버튼을 눌러 주세요.");return}const H=Q.filter((ut,pt)=>pt!==g),J=z.value==="wild4"?H.some(ut=>ut.color!=="black"&&ut.color===B.currentColor):!1,te=[...Q];te.splice(g,1);let oe=[...B.deck],ue={...B.hands,[C]:te},de=[...B.discardPile,z],ce=B.direction,Ke=1;const _t=U?P:z.color;let ye=`${L.name}님이 카드를 냈습니다.`;const Ve={...B.unoDeclared||{}};te.length,Ve[C]=!1;const at=D.players.length,yt=(ut,pt=1)=>(ut+pt*ce+at*16)%at;if(te.length===0){await ke(O,{"gameState.status":"gameover","gameState.hands":ue,"gameState.discardPile":de,"gameState.drawPhase":null,"gameState.message":`${L.name}님이 우승했습니다!`});return}if(z.value==="reverse")ce*=-1,at===2&&(Ke=2),ye="진행 방향이 반대로 바뀝니다.";else if(z.value==="skip")Ke=2,ye="다음 플레이어 턴을 건너뜁니다.";else if(z.value==="draw2"){Ke=2;const ut=yt(B.turnIndex,1),pt=D.players[ut].uid,Dn=jt(oe,de);oe=Dn.deck,de=Dn.discardPile;const Jr=oe.splice(0,2);ue[pt]=[...ue[pt],...Jr],ye="다음 플레이어가 2장 먹고 턴을 건너뜁니다."}else if(z.value==="wild4"){const ut=yt(B.turnIndex,1),pt=jt(oe,de);oe=pt.deck,de=pt.discardPile;const Dn=oe.splice(0,4),Jr=D.players[ut].uid,Mt={victimUid:C,targetUid:Jr,hadPlayableColor:J,fourCards:Dn,chosenColor:_t};ye=`Wild +4 — ${D.players[ut].name}님이 받기 또는 도전을 선택하세요.`;const vt=ut,On=jt(oe,de);oe=On.deck,de=On.discardPile,ve(null),await ke(O,{"gameState.hands":ue,"gameState.deck":oe,"gameState.discardPile":de,"gameState.turnIndex":vt,"gameState.direction":ce,"gameState.currentColor":_t,"gameState.drawPhase":null,"gameState.unoDeclared":Ve,"gameState.pendingWild4":Mt,"gameState.message":ye});return}let ir=yt(B.turnIndex,Ke);const Qr=jt(oe,de);oe=Qr.deck,de=Qr.discardPile,ve(null),await ke(O,{"gameState.hands":ue,"gameState.deck":oe,"gameState.discardPile":de,"gameState.turnIndex":ir,"gameState.direction":ce,"gameState.currentColor":_t,"gameState.drawPhase":null,"gameState.unoDeclared":Ve,"gameState.pendingWild4":null,"gameState.message":ye})},Ws=async(g=n.uid,P=null)=>{var te;const C=Ae(Te,"artifacts",xe,"public","data","rooms",s),V=await ze(C);if(!V.exists())return;const O=V.data(),F=O.gameState,D=O.players[F.turnIndex],B=g===n.uid;if(F.pendingWild4){B&&alert("Wild +4 처리를 먼저 해 주세요.");return}if(F.needsInitialWildColor)return;if(D.uid!==g){B&&alert("지금은 당신의 차례가 아닙니다.");return}if(((te=F.drawPhase)==null?void 0:te.uid)===g){B&&alert("이미 카드를 뽑았습니다. 같은 카드를 내거나 턴을 넘기세요.");return}let L=[...F.deck],q=[...F.discardPile],Q=jt(L,q);if(L=Q.deck,q=Q.discardPile,L.length===0){B&&alert("낼 카드가 더 없습니다.");return}const z=L.shift(),ie={...F.hands};ie[g]=[...ie[g],z];const U=q[q.length-1],H=ie[g].length-1;if(Er(z,U,F.currentColor))await ke(C,{"gameState.hands":ie,"gameState.deck":L,"gameState.discardPile":q,"gameState.drawPhase":{uid:g,cardIndex:H},"gameState.message":"뽑은 카드를 낼 수 있습니다. 내려면 해당 카드를 누르고, 아니면 턴 넘기기를 누르세요."});else{const oe=(F.turnIndex+F.direction+O.players.length)%O.players.length;await ke(C,{"gameState.hands":ie,"gameState.deck":L,"gameState.discardPile":q,"gameState.turnIndex":oe,"gameState.drawPhase":null,"gameState.message":`${D.name}님이 한 장 뽑고 턴을 넘깁니다.`})}},Zt=async(g=n.uid,P=null)=>{var B;const C=Ae(Te,"artifacts",xe,"public","data","rooms",s),V=await ze(C);if(!V.exists())return;const O=V.data(),F=O.gameState;if(F.pendingWild4||((B=F.drawPhase)==null?void 0:B.uid)!==g)return;const D=(F.turnIndex+F.direction+O.players.length)%O.players.length;await ke(C,{"gameState.turnIndex":D,"gameState.drawPhase":null,"gameState.message":"턴을 넘겼습니다."})},$r=async(g=n.uid,P=null)=>{const C=Ae(Te,"artifacts",xe,"public","data","rooms",s),V=await ze(C);if(!V.exists())return;const O=V.data(),F=O.gameState,D=F.pendingWild4;if(!D||D.targetUid!==g)return;const B=O.players.length,L=O.players.findIndex(z=>z.uid===D.targetUid),q={...F.hands};q[D.targetUid]=[...q[D.targetUid],...D.fourCards];const Q=(L+F.direction+B*8)%B;await ke(C,{"gameState.hands":q,"gameState.pendingWild4":null,"gameState.turnIndex":Q,"gameState.message":"4장을 받았습니다. 턴이 넘어갑니다."})},Hs=async(g=n.uid,P=null)=>{const C=Ae(Te,"artifacts",xe,"public","data","rooms",s),V=await ze(C);if(!V.exists())return;const O=V.data(),F=O.gameState,D=F.pendingWild4;if(!D||D.targetUid!==g)return;const B=O.players.length,L=O.players.findIndex(J=>J.uid===D.targetUid);let q=[...F.deck],Q=[...F.discardPile],z={...F.hands},ie="";if(D.hadPlayableColor)z[D.victimUid]=[...z[D.victimUid],...D.fourCards],ie="도전 성공! Wild +4를 낸 플레이어가 4장을 가져갑니다.";else{z[D.targetUid]=[...z[D.targetUid],...D.fourCards];const J=jt(q,Q);q=J.deck,Q=J.discardPile;const te=q.splice(0,2);z[D.targetUid]=[...z[D.targetUid],...te],ie="도전 실패! 도전자가 추가 2장을 더 뽑습니다."}const U=(L+F.direction+B*8)%B,H=jt(q,Q);q=H.deck,Q=H.discardPile,await ke(C,{"gameState.hands":z,"gameState.deck":q,"gameState.discardPile":Q,"gameState.pendingWild4":null,"gameState.turnIndex":U,"gameState.message":ie})},Nn=async()=>{const g=Ae(Te,"artifacts",xe,"public","data","rooms",s);await ke(g,{status:"lobby",game:"none",gameState:{}})};X.useEffect(()=>{p.current=null},[s]),X.useEffect(()=>{if(!l||l.game!=="themind")return;const g=l.gameState;if(!g||g.status!=="level_cleared"&&g.status!=="won")return;const P=`${s}-${g.status}-${g.level??0}`;if(p.current===P)return;p.current=P;const C=window.setTimeout(()=>{I0(I.current)},60);return()=>window.clearTimeout(C)},[s,l==null?void 0:l.game,(Hr=l==null?void 0:l.gameState)==null?void 0:Hr.status,(tn=l==null?void 0:l.gameState)==null?void 0:tn.level]),X.useEffect(()=>{var O;if(!s||!(n!=null&&n.uid)||!l||l.status!=="playing")return;const g=(O=l.players)==null?void 0:O.find(F=>!F.isAi);if(!g||g.uid!==n.uid)return;const P=Ae(Te,"artifacts",xe,"public","data","rooms",s),C=()=>{Ue.current&&(clearTimeout(Ue.current),Ue.current=null),Ee.current&&(clearTimeout(Ee.current),Ee.current=null)};C();const V=(l==null?void 0:l.game)==="uno"?420:100;return Ue.current=setTimeout(async()=>{var L,q,Q,z;Ue.current=null;const F=await ze(P);if(!F.exists())return;let D=F.data();if(D.status!=="playing")return;const B=D.gameState;if(!(!B||B.status!=="playing")){if(D.game==="themind"){const ie=D.players.filter(U=>{var H;return U.isAi&&(((H=B.hands[U.uid])==null?void 0:H.length)??0)>0});if(ie.length>0){const U=ie[Math.floor(Math.random()*ie.length)],H=B.hands[U.uid],J=Math.min(...H),oe=!D.players.some(de=>{var ce;return!de.isAi&&(((ce=B.hands[de.uid])==null?void 0:ce.length)??0)>0})&&ie.length>0;let ue=T0(J);(((L=B.playedCards)==null?void 0:L.length)??0)===0&&(ue+=y0),oe&&(ue=Math.min(v0,70+Math.round(J/100*150))),Ee.current=setTimeout(async()=>{Ee.current=null;const de=await ze(P);if(!de.exists())return;const ce=de.data();if(ce.status!=="playing"||ce.game!=="themind")return;const Ke=ce.gameState;!Ke||Ke.status!=="playing"||await Pn.current(J,U.uid,ce)},ue);return}if((B.shurikens||0)>0)for(let U=0;U<8;U++){if(D=(await ze(P)).data(),!D||D.status!=="playing"||D.game!=="themind")return;const J=D.gameState,te=new Set(J.shurikenVotes||[]),oe=D.players.find(ue=>ue.isAi&&!te.has(ue.uid));if(!oe)break;await js.current(oe.uid,D)}return}if(D.game==="uno"){await Ln(mi);const ie=await ze(P);if(!ie.exists()||(D=ie.data(),D.status!=="playing"||D.game!=="uno"))return;let U=D.gameState;if(!U||U.status!=="playing")return;const H=D.players[U.turnIndex];if(!(H!=null&&H.isAi))return;if(U.needsInitialWildColor){await Ln(400);const ue=gr[Math.floor(Math.random()*gr.length)];await $e(ue,H.uid);return}if(((q=U.pendingWild4)==null?void 0:q.targetUid)===H.uid){await Ln(500),await $r(H.uid);return}let J=U.hands[H.uid];const te=U.discardPile[U.discardPile.length-1];if(((Q=U.drawPhase)==null?void 0:Q.uid)===H.uid){await Ln(mi);const ue=Ai(J,te,U.currentColor,U.drawPhase);if(ue>=0){const ce=J[ue].color==="black"?Lo(J,ue):null;await Yt(ue,ce,H.uid)}else await Zt(H.uid);return}if((J==null?void 0:J.length)===1&&!((z=U.unoDeclared)!=null&&z[H.uid])){await kn(H.uid),await Ln(E0);const ue=await ze(P);if(!ue.exists())return;const de=ue.data();if(de.status!=="playing"||de.game!=="uno")return;const ce=de.gameState;if(!ce||ce.status!=="playing")return;const Ke=de.players[ce.turnIndex];if(!(Ke!=null&&Ke.isAi)||Ke.uid!==H.uid)return;J=ce.hands[H.uid];const _t=ce.discardPile[ce.discardPile.length-1],ye=Ai(J,_t,ce.currentColor,ce.drawPhase);if(ye>=0){const at=J[ye].color==="black"?Lo(J,ye):null;await Yt(ye,at,H.uid)}return}const oe=Ai(J,te,U.currentColor,null);if(oe>=0){await Ln(mi);const de=J[oe].color==="black"?Lo(J,oe):null;await Yt(oe,de,H.uid);return}await Ln(mi),await Ws(H.uid)}}},V),()=>{C()}},[l,s,n==null?void 0:n.uid]);const At=_.jsx("button",{type:"button",className:"fixed bottom-4 right-4 z-[200] flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/75 text-xl shadow-lg backdrop-blur-sm transition hover:bg-zinc-900/95",onClick:()=>{tu(),jr()},"aria-label":w?"효과음 켜기":"효과음 끄기",title:w?"효과음 켜기":"효과음 끄기",children:w?"🔇":"🔊"});if(m)return _.jsxs("div",{className:"nf-root nf-page-bg min-h-screen flex items-center justify-center text-stone-200",children:[At,_.jsxs("div",{className:"text-center px-4",children:[_.jsx("div",{className:"nf-red-bar mx-auto mb-6 w-24"}),_.jsx("div",{className:"nf-title text-4xl sm:text-5xl text-white mb-2",children:"BOARD GAME WORLD"}),_.jsx("div",{className:"text-sm text-stone-400",children:"불러오는 중…"})]})]});if(!t&&!l)return _.jsxs("div",{className:"nf-root nf-page-bg min-h-screen flex flex-col items-center justify-center p-4 text-stone-100",children:[At,_.jsxs("div",{className:"nf-panel w-full max-w-md rounded-xl p-5 sm:p-8",children:[_.jsx("div",{className:"nf-red-bar mb-6"}),_.jsx(uu,{offer:T,note:M,busy:j,onResume:()=>void Zn()}),_.jsxs("div",{className:"text-center mb-6",children:[_.jsx("p",{className:"text-xs uppercase tracking-[0.4em] text-red-500/90 mb-2",children:"TABLETOP"}),_.jsx("h1",{className:"nf-title text-4xl text-white",children:"보드게임 월드"}),_.jsx("p",{className:"kid-or mt-2",children:"침묵의 1to100 · 남은 카드 한 장!을 같은 테이블에서 즐기세요."}),_.jsx("a",{href:"/bgw/siha/",className:"kid-text inline-block mt-3 text-amber-200 underline",children:"시하 스티커북"}),_.jsx("a",{href:"/bgw/rr/",className:"kid-text block mt-2 text-amber-200 underline",children:"우리 반 러시안 룰렛"}),_.jsx("a",{href:"/bgw/",className:"kid-text block mt-2 text-stone-300 underline",children:"게임 고르기"})]}),T&&_.jsxs("div",{className:"relative flex py-2 items-center mb-5",children:[_.jsx("div",{className:"flex-grow border-t border-white/10"}),_.jsx("span",{className:"kid-or flex-shrink-0 mx-3",children:"또는 새로 하기"}),_.jsx("div",{className:"flex-grow border-t border-white/10"})]}),_.jsx("p",{className:"kid-resume-caption mb-4",children:"다른 플레이어에게 보일 닉네임을 입력하세요."}),_.jsx("input",{type:"text",className:"kid-name-input w-full p-3 rounded-lg mb-4 text-center bg-zinc-900/90 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-red-600/70",placeholder:"이름 (예: 민수)",onKeyDown:g=>{g.key==="Enter"&&r(g.target.value)},onBlur:g=>{var P,C;(C=(P=g.relatedTarget)==null?void 0:P.closest)!=null&&C.call(P,".kid-resume-btn")||r(g.target.value)}}),_.jsx("p",{className:"kid-or text-center mt-1",children:"엔터 또는 입력란 밖을 누르면 저장됩니다."})]})]});if(j&&s&&(!l||l.code&&l.code!==s))return _.jsxs("div",{className:"nf-root nf-page-bg min-h-screen flex flex-col items-center justify-center p-4 text-stone-100",children:[At,_.jsx("p",{className:"kid-resume-kicker",children:"이어가는 중…"})]});if(!s||!l)return _.jsxs("div",{className:"nf-root nf-page-bg min-h-screen flex flex-col items-center justify-center p-4 text-stone-100",children:[At,_.jsxs("div",{className:"nf-panel w-full max-w-md rounded-xl p-5 sm:p-8",children:[_.jsx("div",{className:"nf-red-bar mb-6"}),_.jsx(uu,{offer:T,note:M,busy:j,onResume:()=>void Zn()}),_.jsxs("h2",{className:"nf-title text-3xl text-center text-white mb-6",children:["환영합니다, ",t,"님"]}),_.jsxs("div",{className:"space-y-6",children:[_.jsx("button",{onClick:Fr,className:"nf-btn-primary w-full py-4 rounded-lg font-semibold text-white",children:"새 테이블 열기"}),_.jsxs("div",{className:"relative flex py-2 items-center",children:[_.jsx("div",{className:"flex-grow border-t border-white/10"}),_.jsx("span",{className:"flex-shrink-0 mx-4 text-stone-500 text-sm",children:"또는 입장"}),_.jsx("div",{className:"flex-grow border-t border-white/10"})]}),_.jsxs("div",{className:"flex gap-2",children:[_.jsx("input",{type:"text",value:a,onChange:g=>u(g.target.value),className:"flex-1 p-3 rounded-lg text-center font-mono text-xl uppercase bg-zinc-900/90 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-red-600/60",placeholder:"코드 4자",maxLength:4}),_.jsx("button",{onClick:Us,className:"nf-btn-primary px-6 rounded-lg font-semibold text-white shrink-0",children:"입장"})]})]})]})]});if(l.status==="lobby"){const g=(Gr=l.players.find(P=>P.uid===n.uid))==null?void 0:Gr.isHost;return _.jsxs("div",{className:"nf-root nf-page-bg min-h-screen p-4 flex flex-col items-center text-stone-100",children:[At,_.jsxs("div",{className:"nf-panel w-full max-w-3xl mt-6 rounded-xl overflow-hidden",children:[_.jsx("div",{className:"nf-red-bar"}),_.jsxs("div",{className:"p-6 flex flex-wrap justify-between items-center gap-4 border-b border-white/5",children:[_.jsx("h2",{className:"nf-title text-3xl text-white tracking-wide",children:"로비"}),_.jsx("div",{className:"px-5 py-2 rounded-lg font-mono text-xl tracking-[0.2em] border border-red-600/40 bg-black/40 text-red-100",children:l.code})]}),_.jsxs("div",{className:"p-6",children:[_.jsxs("h3",{className:"font-semibold text-stone-300 mb-3",children:["착석한 플레이어 (",l.players.length,"명)"]}),_.jsx("ul",{className:"flex flex-wrap gap-2 mb-4",children:l.players.map(P=>_.jsxs("li",{className:"bg-stone-900/70 border border-amber-900/40 px-3 py-2 rounded-lg flex items-center gap-2 text-sm",children:[P.isHost&&_.jsx("span",{className:"text-amber-400",children:"★"}),P.isAi&&_.jsx("span",{className:"text-sky-300",title:"초보 AI",children:"🤖"}),P.name,P.uid===n.uid&&_.jsx("span",{className:"text-stone-500",children:"(나)"})]},P.uid))}),g&&_.jsxs("div",{className:"flex flex-wrap gap-2 mb-8 justify-center sm:justify-start",children:[_.jsx("button",{type:"button",onClick:go,disabled:l.players.length>=Oo,className:"px-4 py-2 rounded-lg text-sm font-medium bg-sky-900/40 border border-sky-500/40 text-sky-100 hover:bg-sky-800/50 disabled:opacity-40 disabled:cursor-not-allowed",children:"초보 AI 추가"}),_.jsx("button",{type:"button",onClick:Bs,className:"px-4 py-2 rounded-lg text-sm font-medium bg-stone-800/90 border border-stone-600 text-stone-300 hover:bg-stone-700",children:"AI 한 명 제거"})]}),!g&&_.jsx("div",{className:"mb-6"}),g?_.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[_.jsxs("button",{type:"button",onClick:()=>Ur("themind"),className:"text-left rounded-xl border border-red-600/40 transition hover:scale-[1.02] overflow-hidden flex flex-col sm:flex-row",style:{background:"linear-gradient(145deg, #1a0a0e 0%, #0a0608 100%)"},children:[_.jsxs("div",{className:"h-36 sm:w-44 sm:min-h-[140px] shrink-0 flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-red-900/40 px-2",style:{backgroundImage:"linear-gradient(180deg, rgba(229,9,20,0.12), transparent 60%), url(/bgw/mind-titan-hq.svg)",backgroundSize:"cover",backgroundPosition:"center bottom"},"aria-hidden":!0,children:[_.jsx("span",{className:"text-[9px] text-red-300/80 tracking-[0.2em] uppercase mb-2",children:"Titan HQ"}),_.jsxs("div",{className:"flex gap-1.5 items-end justify-center",children:[_.jsx("span",{className:"nf-title w-9 h-14 rounded-md shadow-lg text-2xl flex items-center justify-center -rotate-6 border-2 border-red-600/90 text-amber-200 bg-gradient-to-b from-zinc-900 to-black",children:"1"}),_.jsx("span",{className:"nf-title w-9 h-14 rounded-md shadow-lg text-2xl flex items-center justify-center translate-y-1 border-2 border-red-600/90 text-amber-200 bg-gradient-to-b from-zinc-900 to-black",children:"2"}),_.jsx("span",{className:"nf-title w-9 h-14 rounded-md shadow-lg text-2xl flex items-center justify-center rotate-6 border-2 border-red-600/90 text-amber-200 bg-gradient-to-b from-zinc-900 to-black",children:"3"})]})]}),_.jsxs("div",{className:"p-5 sm:p-6 flex flex-col justify-center",children:[_.jsx("h3",{className:"nf-title text-xl text-red-100 mb-2 tracking-wide",children:"침묵의 1to100"}),_.jsx("p",{className:"text-sm text-stone-300 leading-relaxed",children:"말 없이 1부터 순서대로. 2인은 레벨 12까지, 3인은 10, 4인 이상은 8까지. 레벨 클리어 시 생명·수리검이 보상으로 회복될 수 있습니다(상한 5/3)."})]})]}),_.jsxs("button",{type:"button",onClick:()=>Ur("uno"),className:"text-left rounded-xl border border-red-500/30 transition hover:scale-[1.02] overflow-hidden flex flex-col sm:flex-row",style:{background:"linear-gradient(145deg, #7f1d1d 0%, #450a0a 100%)"},children:[_.jsx("div",{className:"h-36 sm:w-44 sm:min-h-[140px] shrink-0 flex items-center justify-center border-b sm:border-b-0 sm:border-r border-red-500/25",style:{background:"radial-gradient(circle at 50% 30%, rgba(252,165,165,0.35), transparent 55%), linear-gradient(165deg, #991b1b 0%, #450a0a 100%)"},"aria-hidden":!0,children:_.jsxs("div",{className:"flex -space-x-3 rotate-[-8deg]",children:[_.jsx("span",{className:"w-10 h-14 rounded-md bg-red-600 shadow-lg border-2 border-white/30 flex items-center justify-center text-white font-black text-lg",children:"7"}),_.jsx("span",{className:"w-10 h-14 rounded-md bg-blue-600 shadow-lg border-2 border-white/30 flex items-center justify-center text-white font-black text-lg z-10",children:"4"}),_.jsx("span",{className:"w-10 h-14 rounded-md bg-emerald-600 shadow-lg border-2 border-white/30 flex items-center justify-center text-white font-black text-lg",children:"★"})]})}),_.jsxs("div",{className:"p-5 sm:p-6 flex flex-col justify-center",children:[_.jsx("h3",{className:"text-lg font-serif font-bold text-red-100 mb-2",children:"남은 카드 한 장!"}),_.jsx("p",{className:"text-sm text-red-200/90 leading-relaxed",children:"색·숫자 맞추기, 스킵·리버스·드로우, 와일드. 한 장 남으면 「한 장!」을 외치세요."})]})]})]}):_.jsx("div",{className:"text-center p-8 rounded-xl bg-stone-900/50 border border-stone-700 text-stone-400",children:"방장이 게임을 고르는 중입니다…"}),_.jsx("div",{className:"mt-8 text-center",children:_.jsx("button",{onClick:po,className:"text-stone-500 hover:text-red-400 text-sm underline",children:"테이블 나가기"})})]})]})]})}if(l.status==="playing"&&l.game==="themind"){const g=l.gameState,P=Do(l.players.length),C=l.players.filter(U=>U.uid!==n.uid),V=g.playedCards||[],O=g.mindLevelPlayedLog,F=g.failureReveal,D=Date.now(),B=(g.mindWaitSignals||[]).filter(U=>D-(U.at||0)<w0),L=g.hands[n.uid]||[],q=(qe=l.players.find(U=>U.uid===n.uid))==null?void 0:qe.isHost,Q=new Set(g.shurikenVotes||[]),z=Q.has(n.uid),ie=l.players.every(U=>Q.has(U.uid));return _.jsxs("div",{className:"game-viewport mind-game nf-root flex flex-col text-stone-100 px-2 sm:px-3 relative sm:pb-0",style:Cn,children:[At,_.jsx("div",{ref:I,className:"fixed inset-0 z-[85] pointer-events-none overflow-hidden","aria-hidden":!0}),(g.status==="level_cleared"||g.status==="won")&&_.jsx("div",{className:"fixed inset-0 z-[88] flex flex-col items-center justify-start landscape-short:justify-center pt-[6vh] landscape-short:pt-4 px-3 pointer-events-none",children:_.jsxs("div",{"data-mind-tick":Fs,className:"pointer-events-auto max-h-[min(78vh,640px)] w-full max-w-lg overflow-y-auto overscroll-contain rounded-2xl border border-amber-800/50 bg-black/80 backdrop-blur-md px-4 py-5 sm:px-6 shadow-[0_8px_48px_rgba(0,0,0,0.85)] text-center",children:[_.jsx("p",{className:"text-3xl sm:text-5xl font-black text-amber-200 font-serif tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]",children:g.status==="won"?"전체 클리어!":`레벨 ${g.level} 클리어!`}),_.jsx("p",{className:"mt-2 text-lg sm:text-2xl text-emerald-100 font-semibold",children:"축하합니다!"}),(O||V).length>0&&_.jsxs("div",{className:"mt-5 border-t border-amber-900/40 pt-4",children:[_.jsx("p",{className:"text-[10px] text-amber-200/90 uppercase tracking-widest mb-2",children:"이번 레벨에서 낸 카드 순서"}),_.jsx("div",{className:"flex flex-wrap justify-center gap-1.5 max-h-40 overflow-y-auto",children:(O||V).map((U,H)=>_.jsx("span",{className:"inline-flex items-center justify-center min-w-[2rem] px-1.5 py-1 rounded-lg border border-amber-700/50 bg-stone-900/80 text-amber-100 text-sm font-mono tabular-nums",children:U},`lvlog-${H}-${U}-${H}`))}),_.jsx("p",{className:"text-[9px] text-stone-500 mt-2",children:"다음 레벨을 누르기 전까지 이 목록을 유지합니다."})]})]})}),_.jsxs("div",{className:"mind-titan-header shrink-0 flex flex-col gap-2 landscape-short:gap-1.5 px-2 sm:px-3 py-2 landscape-short:py-1.5 rounded-xl backdrop-blur-sm",children:[_.jsxs("div",{className:"flex flex-wrap justify-between items-start gap-2",children:[_.jsxs("div",{className:"min-w-0 flex-1",children:[_.jsx("div",{className:"nf-title text-lg landscape-short:text-base sm:text-2xl text-red-100 tracking-wide drop-shadow-[0_0_12px_rgba(229,9,20,0.35)]",children:"침묵의 1to100"}),_.jsx("p",{className:"text-[9px] landscape-short:text-[8px] sm:text-xs text-red-300/70 tracking-widest mt-0.5 uppercase",children:"Titan HQ · 작전 테이블"})]}),_.jsxs("div",{className:"flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0 items-stretch sm:items-center max-sm:order-last z-10",children:[_.jsx("button",{type:"button",onClick:er,className:"min-h-[40px] landscape-short:min-h-[36px] landscape-short:py-1.5 landscape-short:text-xs px-3 sm:px-4 rounded-xl text-sm font-medium bg-stone-900/80 border border-red-800/50 text-red-200 hover:bg-red-950/50 active:scale-[0.99]",children:"게임 중 나가기 → AI가 이어감"}),_.jsx("button",{type:"button",onClick:()=>{if(!q){alert("방장만 테이블을 1레벨부터 다시 시작할 수 있습니다.");return}Be()},className:`min-h-[40px] landscape-short:min-h-[36px] landscape-short:py-1.5 landscape-short:text-xs px-3 sm:px-4 rounded-xl text-sm font-medium border active:scale-[0.99] whitespace-nowrap ${q?"border-amber-500/80 bg-amber-950/35 text-amber-100 hover:bg-amber-900/40":"border-stone-600 bg-stone-900/60 text-stone-400 cursor-pointer hover:bg-stone-800/80"}`,title:q?"1레벨부터 생명·수리검 초기화 후 재시작":"방장만 사용할 수 있습니다",children:"1레벨부터 다시하기"})]})]}),_.jsxs("div",{className:"flex flex-wrap gap-1.5 landscape-short:gap-1 sm:gap-3 text-[11px] landscape-short:text-[10px] sm:text-sm",children:[_.jsxs("span",{className:"px-2 landscape-short:px-1.5 py-1 landscape-short:py-0.5 rounded-lg bg-black/40 border border-red-900/50 text-stone-200",children:["레벨 ",_.jsx("strong",{className:"text-amber-300",children:g.level})," / ",P]}),_.jsxs("span",{className:"px-2 landscape-short:px-1.5 py-1 landscape-short:py-0.5 rounded-lg bg-black/40 border border-red-900/50 text-stone-200",children:["생명 ",g.lives>0?"❤️".repeat(g.lives):"—"]}),_.jsxs("span",{className:"px-2 landscape-short:px-1.5 py-1 landscape-short:py-0.5 rounded-lg bg-black/40 border border-red-900/50 text-stone-200",children:["수리검 ",g.shurikens??1]})]})]}),_.jsx("div",{className:"shrink-0 text-center my-2 landscape-short:my-1 px-1 text-sm landscape-short:text-xs text-amber-100/90 leading-snug drop-shadow-sm line-clamp-3 landscape-short:line-clamp-2",children:g.message}),F&&_.jsxs("div",{className:"shrink-0 mx-1 mb-2 rounded-xl border border-red-800/55 bg-red-950/25 px-2 py-2 sm:px-3 text-[11px] sm:text-xs text-stone-200",children:[_.jsxs("p",{className:"text-amber-300 font-semibold mb-1.5 text-center",children:["실패 원인 공개 — 낸 수 ",_.jsx("strong",{children:F.wrongCard})," 이하였던 카드(전원 패 기준)"]}),_.jsx("ul",{className:"space-y-1.5",children:l.players.map(U=>{const H=F.byUid[U.uid]||[];return _.jsxs("li",{className:"flex flex-wrap gap-1 items-baseline justify-center sm:justify-start",children:[_.jsx("span",{className:"text-stone-400 shrink-0 w-24 text-right sm:w-28",children:U.name}),_.jsx("span",{className:"text-stone-500",children:":"}),H.length>0?H.map((J,te)=>_.jsx("span",{className:"inline-flex font-mono tabular-nums px-1 py-0.5 rounded bg-black/50 border border-red-900/40 text-amber-100",children:J},`${U.uid}-fr-${J}-${te}`)):_.jsx("span",{className:"text-stone-500",children:"—"})]},U.uid)})})]}),_.jsxs("div",{className:"flex-1 min-h-0 flex flex-col landscape-short:flex-row landscape-short:gap-2 overflow-hidden",children:[_.jsxs("div",{className:"flex-1 min-h-0 flex flex-col items-center justify-center overflow-y-auto landscape-short:overflow-hidden py-1 landscape-short:py-0",children:[_.jsxs("div",{className:"mind-titan-play-zone relative w-full max-w-md landscape-short:max-w-sm sm:max-w-lg min-h-[12rem] landscape-short:min-h-[10rem] flex flex-col items-center justify-center px-2 landscape-short:mb-0 mb-2",children:[V.length>0?_.jsx("span",{className:"mind-titan-stack-num nf-title text-5xl landscape-short:text-4xl sm:text-7xl text-amber-100 relative z-[1]",children:V[V.length-1]}):_.jsxs("span",{className:"text-center text-xs landscape-short:text-[11px] sm:text-sm text-stone-400 px-2 leading-relaxed relative z-[1]",children:["본부 작전 구역",_.jsx("br",{}),_.jsx("span",{className:"text-[10px] text-red-400/60",children:"카드가 쌓이면 숫자가 표시됩니다"})]}),V.length>0&&_.jsxs("div",{className:"mt-3 w-full max-w-sm sm:max-w-md px-1 z-[1]",children:[_.jsx("p",{className:"text-[9px] text-stone-500 text-center mb-1",children:"낸 카드 순서 (앞에서부터)"}),_.jsx("div",{className:"flex flex-wrap justify-center gap-1 max-h-24 overflow-y-auto overscroll-contain py-0.5",children:V.map((U,H)=>_.jsx("span",{className:"inline-flex items-center justify-center min-w-[1.65rem] px-1 py-0.5 rounded border border-amber-800/45 bg-black/55 text-amber-100 text-[11px] sm:text-xs font-mono tabular-nums shadow-sm",children:U},`played-${H}-${U}`))})]}),_.jsxs("span",{className:"mt-2 text-amber-200/75 text-[10px] landscape-short:text-[9px] tracking-wide",children:["총 ",V.length,"장",V.length>0&&_.jsx("span",{className:"text-stone-500 ml-1",children:"· 맨 위 숫자가 마지막으로 낸 카드"})]})]}),g.status==="playing"&&(g.shurikens??1)>0&&_.jsxs("div",{className:"mt-4 landscape-short:mt-2 landscape-tight:mt-1 flex flex-col items-center gap-1 landscape-short:gap-0.5 shrink-0",children:[_.jsxs("p",{className:"text-[10px] landscape-short:text-[9px] text-stone-300 text-center max-w-sm landscape-short:max-w-[14rem] px-1",children:["수리검: 모두 동의하면 각자 패에서 ",_.jsx("strong",{className:"text-amber-300",children:"가장 낮은 숫자 1장"}),"을 버립니다."]}),_.jsx("button",{type:"button",onClick:()=>void tr(),disabled:z,className:`px-4 landscape-short:px-3 py-1.5 landscape-short:py-1 rounded-full text-xs landscape-short:text-[11px] font-semibold border ${z?"opacity-50 border-stone-600":"border-red-600/70 bg-red-950/50 hover:bg-red-900/55 text-amber-100"}`,children:z?"동의함":"수리검 사용에 동의"}),_.jsxs("span",{className:"text-[10px] text-stone-400",children:["동의 ",Q.size,"/",l.players.length,ie&&(g.shurikens??1)>0&&" → 자동 실행"]}),_.jsx("p",{className:"text-[9px] text-stone-500 text-center px-1",children:"✓ 동의 · ○ 미동의(아직 누르지 않음)"}),_.jsx("ul",{className:"mt-0.5 flex flex-wrap justify-center gap-x-2 gap-y-0.5 max-w-md text-[10px] text-stone-300 list-none p-0 m-0","aria-label":"수리검 동의 현황",children:l.players.map(U=>_.jsxs("li",{className:"whitespace-nowrap",children:[_.jsx("span",{className:Q.has(U.uid)?"text-emerald-400":"text-amber-600/80",title:Q.has(U.uid)?"동의":"미동의(대기)",children:Q.has(U.uid)?"✓":"○"})," ",_.jsx("span",{className:Q.has(U.uid)?"text-stone-200":"text-stone-500",children:U.name})]},U.uid))})]}),g.status==="level_cleared"&&q&&_.jsx("button",{type:"button",onClick:qs,className:"mt-4 landscape-short:mt-2 px-6 landscape-short:py-2 py-3 rounded-full text-sm font-bold text-stone-900 shrink-0",style:{background:"linear-gradient(180deg, #86efac 0%, #22c55e 100%)"},children:"다음 레벨"}),(g.status==="gameover"||g.status==="won")&&q&&_.jsx("button",{type:"button",onClick:Nn,className:"mt-4 landscape-short:mt-2 px-6 py-2 rounded-full text-sm font-bold bg-stone-200 text-stone-900 shrink-0",children:"로비로"})]}),_.jsxs("div",{className:"flex flex-col shrink-0 landscape-short:flex-1 landscape-short:min-h-0 landscape-short:min-w-0 landscape-short:max-w-[50%] w-full overflow-hidden gap-2 landscape-short:gap-1",children:[_.jsx("div",{"data-mind-tick":Fs,className:"flex justify-center gap-2 landscape-short:gap-1 mb-1 landscape-short:mb-0 flex-wrap landscape-short:flex-nowrap landscape-short:overflow-x-auto landscape-short:justify-start landscape-short:pb-1 shrink-0",children:C.map(U=>{var J;const H=B.filter(te=>te.uid===U.uid).sort((te,oe)=>te.at-oe.at);return _.jsxs("div",{className:"mind-titan-opponent text-[10px] landscape-short:text-[9px] text-center px-2 landscape-short:px-1.5 py-1 landscape-short:py-0.5 rounded-lg shrink-0 relative flex flex-col items-center gap-0.5 min-w-[4.5rem]",children:[_.jsx("div",{className:"absolute bottom-full left-1/2 z-30 mb-0.5 flex w-max max-w-[10rem] -translate-x-1/2 flex-col items-center gap-0.5 pointer-events-none",children:H.map((te,oe)=>_.jsx("div",{className:"mind-wait-bubble",style:{zIndex:20+oe},title:"잠깐 기다려 달라는 신호",children:"잠깐~"},te.id))}),_.jsxs("div",{className:"text-amber-100/90 flex items-center justify-center gap-1",children:[U.isAi&&_.jsx("span",{title:"AI",children:"🤖"}),_.jsx("span",{className:"max-w-[4.5rem] truncate",children:U.name})]}),_.jsxs("div",{children:["남은 ",((J=g.hands[U.uid])==null?void 0:J.length)??0]})]},U.uid)})}),_.jsxs("div",{className:"rounded-t-2xl landscape-short:rounded-lg border-t border-red-900/40 p-2 landscape-short:p-1.5 sm:p-4 bg-black/50 backdrop-blur-md flex-1 landscape-short:min-h-0 flex flex-col min-h-0",children:[_.jsx("p",{className:"text-center text-amber-200/75 text-[10px] landscape-short:text-[9px] sm:text-xs mb-2 landscape-short:mb-1 px-1 shrink-0 landscape-short:hidden sm:block",children:"내 패 — 전체 중 지금 낼 수 있는 건 가장 작은 수뿐입니다 (말·신호 금지)."}),_.jsx("p",{className:"text-center text-amber-200/70 text-[9px] mb-1 px-1 shrink-0 landscape-short:block hidden",children:"가장 작은 수만 낼 수 있음 · 말·신호 금지"}),_.jsxs("div",{className:"relative flex flex-wrap items-center justify-center gap-2 mb-2 shrink-0",children:[_.jsx("button",{type:"button",onClick:()=>void Br(),disabled:g.status!=="playing",className:"px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold border border-sky-600/70 bg-sky-950/50 text-sky-100 hover:bg-sky-900/50 disabled:opacity-40 disabled:cursor-not-allowed",title:"다른 사람에게 잠깐 기다려 달라고 말풍선을 띄웁니다(여러 명 동시 가능)",children:"잠깐~"}),_.jsx("div",{className:"absolute bottom-full left-1/2 z-30 mb-1 flex w-max max-w-[min(90vw,14rem)] -translate-x-1/2 flex-col items-center gap-0.5 pointer-events-none",children:B.filter(U=>U.uid===n.uid).sort((U,H)=>U.at-H.at).map((U,H)=>_.jsx("div",{className:"mind-wait-bubble mind-wait-bubble-self",style:{zIndex:20+H},children:"잠깐~"},U.id))})]}),_.jsxs("div",{className:"flex flex-wrap justify-center gap-1.5 landscape-short:gap-1 sm:gap-3 flex-1 min-h-0 overflow-y-auto overscroll-contain pb-1 content-start",children:[L.map((U,H)=>_.jsx("button",{type:"button",onClick:()=>$s(U),disabled:g.status!=="playing",className:"mind-titan-card min-w-[2.75rem] w-[18vw] landscape-short:w-[14vw] max-w-[3.75rem] landscape-short:max-w-[3.25rem] h-16 landscape-short:h-14 sm:w-[4.5rem] sm:h-32 rounded-lg landscape-short:rounded-md sm:rounded-xl flex items-center justify-center text-xl landscape-short:text-lg sm:text-4xl transition active:scale-95 sm:hover:-translate-y-1 disabled:opacity-40 disabled:hover:translate-y-0 touch-manipulation z-0",children:U},`${U}-${H}`)),L.length===0&&_.jsx("span",{className:"text-amber-200/50 h-16 landscape-short:h-14 flex items-center text-xs",children:"이 레벨에서 패가 없습니다."})]})]})]})]})]})}if(l.status==="playing"&&l.game==="uno"){const g=l.gameState,P=g.hands[n.uid]||[],C=(Kr=l.players.find(L=>L.uid===n.uid))==null?void 0:Kr.isHost,V=((nn=l.players[g.turnIndex])==null?void 0:nn.uid)===n.uid,O=g.discardPile[g.discardPile.length-1],F={red:"빨강",blue:"파랑",green:"초록",yellow:"노랑"},D=L=>{let q=L.value;return L.value==="skip"&&(q="✕"),L.value==="reverse"&&(q="⇄"),L.value==="draw2"&&(q="+2"),L.value==="wild"&&(q="★"),L.value==="wild4"&&(q="+4"),q},B=L=>{const q="rounded-xl flex flex-col items-center justify-center text-white font-black shadow-lg border-2 border-white/25 transition-transform ",Q="w-14 h-20 sm:w-[4.75rem] sm:h-[7rem] text-lg sm:text-2xl ",z={red:"bg-red-600 ",blue:"bg-blue-600 ",green:"bg-emerald-600 ",yellow:"bg-yellow-400 text-stone-900 border-stone-800/20 ",black:"bg-gradient-to-br from-gray-800 to-gray-950 "};return q+Q+(z[L.color]||z.black)};return _.jsxs("div",{className:`game-viewport uno-game nf-root flex flex-col px-2 pt-1 landscape-short:pt-0.5 sm:px-4 sm:pt-2 text-stone-100 ${b?`uno-screen-shake-${b}`:""}`,style:Cn,children:[At,It&&_.jsx("div",{className:"uno-battle-banner pointer-events-none fixed top-10 landscape-short:top-8 sm:top-14 left-1/2 z-[90] max-w-[min(94vw,26rem)] -translate-x-1/2 rounded-xl border border-amber-400/45 bg-gradient-to-b from-zinc-900/98 to-black/92 px-3 landscape-short:px-2 py-2 landscape-short:py-1.5 text-center text-xs landscape-short:text-[11px] sm:text-sm font-bold leading-snug text-amber-100 shadow-[0_8px_40px_rgba(0,0,0,0.85),0_0_24px_rgba(251,191,36,0.15)]",role:"status",children:It}),_.jsx("div",{className:"shrink-0 nf-red-bar mb-2 landscape-short:mb-1 max-w-xs opacity-80"}),_.jsxs("div",{className:"shrink-0 flex flex-col landscape-short:flex-row landscape-short:items-center landscape-short:justify-between gap-1 landscape-short:gap-2 mb-2 landscape-short:mb-1",children:[_.jsxs("div",{className:"flex flex-wrap items-center gap-1 landscape-short:gap-2",children:[_.jsx("div",{className:"nf-title text-[11px] landscape-short:text-[10px] sm:text-lg text-white tracking-wide pr-1 leading-tight max-w-[min(52vw,11rem)] sm:max-w-none",children:"남은 카드 한 장!"}),_.jsxs("div",{className:"text-[10px] landscape-short:text-[10px] sm:text-sm px-2 landscape-short:py-1 py-1.5 rounded-lg bg-black/45 border border-white/10",children:["방향: ",g.direction===1?"시계 →":"반시계 ←"]}),C&&_.jsx("button",{type:"button",onClick:Nn,className:"text-[10px] landscape-short:text-[10px] px-2 py-1.5 rounded-lg border border-stone-600 text-stone-400 hover:text-amber-200 min-h-0 min-w-0",children:"방장: 로비로"})]}),_.jsx("button",{type:"button",onClick:er,className:"min-h-[38px] landscape-short:min-h-[32px] landscape-short:text-xs landscape-short:py-1.5 px-3 rounded-xl text-sm font-medium bg-stone-900/80 border border-red-800/50 text-red-200 hover:bg-red-950/50 active:scale-[0.99] w-full landscape-short:w-auto sm:max-w-xs",children:"게임 중 나가기 → AI가 이어감"})]}),_.jsx("div",{className:`shrink-0 mb-1.5 landscape-short:mb-1 h-1 landscape-short:h-0.5 rounded-full overflow-hidden mx-1 ${g.direction===1?"uno-dir-flow":"uno-dir-flow uno-dir-flow-ccw"}`,title:g.direction===1?"턴 진행: 시계 방향":"턴 진행: 반시계 방향","aria-hidden":!0}),_.jsxs("div",{className:"flex-1 min-h-0 flex flex-col overflow-hidden",children:[_.jsxs("div",{className:"flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-2 landscape-short:space-y-1.5 px-0.5 pb-1",children:[_.jsx("div",{className:"flex justify-center gap-1.5 landscape-short:gap-1 mb-0 overflow-x-auto pb-1 -mx-0.5 px-0.5 shrink-0",children:l.players.map((L,q)=>{var Q,z,ie;return _.jsxs("div",{className:`relative flex-shrink-0 px-3 py-2 rounded-xl text-center min-w-[5.5rem] border transition-[transform,box-shadow] duration-200 ${q===g.turnIndex?"border-red-500 bg-red-600/25 text-red-100 scale-105 shadow-[0_0_20px_rgba(229,9,20,0.25)]":"border-white/10 bg-black/30 text-stone-300"} ${(v==null?void 0:v.from)===q?"uno-player-battle-from z-[2]":""} ${(v==null?void 0:v.to)===q?"uno-player-battle-to z-[2]":""} ${Lr===q?"uno-turn-whoosh z-[2]":""}`,children:[_.jsxs("div",{className:"text-xs font-semibold truncate max-w-[6rem] flex items-center justify-center gap-1",children:[L.isAi&&_.jsx("span",{title:"AI",children:"🤖"}),_.jsx("span",{children:L.name})]}),_.jsxs("div",{className:"text-[11px] opacity-90",children:[(Q=g.hands[L.uid])==null?void 0:Q.length,"장"]}),L.uid!==n.uid&&((z=g.hands[L.uid])==null?void 0:z.length)===1&&!((ie=g.unoDeclared)!=null&&ie[L.uid])&&_.jsx("button",{type:"button",className:"mt-1 text-[10px] text-red-300 underline",onClick:()=>zs(L.uid),children:"한 장 도전"})]},L.uid)})}),g.status==="playing"&&we&&_.jsx("div",{className:"uno-hint-pop mx-auto mb-2 landscape-short:mb-1 max-w-lg rounded-lg px-3 landscape-short:px-2 py-2 landscape-short:py-1.5 text-center shadow-lg",children:_.jsx("p",{className:"text-xs landscape-short:text-[11px] sm:text-sm font-semibold leading-snug text-white",children:we.message})}),g.needsInitialWildColor&&((rn=l.players[g.turnIndex])==null?void 0:rn.uid)===n.uid&&_.jsxs("div",{className:`mb-2 landscape-short:mb-1 p-3 landscape-short:p-2 rounded-xl bg-black/55 border text-center ${(we==null?void 0:we.highlight)==="colors"?"hint-ring border-red-500/60":"border-white/10"}`,children:[_.jsx("p",{className:"text-xs landscape-short:text-[11px] sm:text-sm text-stone-100 mb-2 landscape-short:mb-1",children:"첫 카드가 와일드입니다. 시작 색을 고르세요."}),_.jsx("div",{className:"flex flex-wrap justify-center gap-2 landscape-short:gap-1.5",children:gr.map(L=>_.jsx("button",{type:"button",onClick:()=>$e(L),className:`w-14 h-14 landscape-short:w-11 landscape-short:h-11 sm:w-16 sm:h-16 rounded-xl border-2 border-white/30 ${L==="red"?"bg-red-600":L==="blue"?"bg-blue-600":L==="green"?"bg-emerald-600":"bg-yellow-400"}`,"aria-label":F[L]},L))})]}),_.jsx("div",{className:"text-center text-[11px] landscape-short:text-[10px] sm:text-sm text-stone-300/95 mb-2 landscape-short:mb-1 px-1 line-clamp-2 shrink-0",children:g.message}),_.jsxs("div",{className:"flex flex-col landscape-short:flex-row items-center justify-center gap-4 landscape-short:gap-6 sm:gap-8 mb-2 landscape-short:mb-1 shrink-0",children:[_.jsxs("div",{className:`flex flex-col items-center ${(we==null?void 0:we.highlight)==="deck"?"hint-ring p-1.5 landscape-short:p-1 rounded-2xl":""}`,children:[_.jsx("button",{type:"button",onClick:()=>Ws(),disabled:!V||g.status!=="playing"||g.needsInitialWildColor||!!g.pendingWild4,className:"w-[5rem] h-[7.5rem] landscape-short:w-[4.25rem] landscape-short:h-28 sm:w-24 sm:h-36 rounded-xl border-4 border-white flex flex-col items-center justify-center shadow-xl transition active:scale-95 sm:hover:scale-105 disabled:opacity-40 touch-manipulation min-h-0",style:{background:"linear-gradient(145deg, #dc2626 0%, #991b1b 100%)"},children:_.jsx("span",{className:"text-amber-200 font-black text-sm landscape-short:text-xs sm:text-lg -rotate-12 leading-tight text-center px-0.5",style:{fontFamily:"Georgia, serif"},children:"덱"})}),_.jsx("span",{className:"text-[10px] landscape-short:text-[9px] text-stone-400 mt-1 landscape-short:mt-0.5",children:"덱에서 뽑기"})]}),_.jsxs("div",{className:"flex flex-col items-center relative pt-8 landscape-short:pt-6",children:[_.jsxs("div",{className:"absolute -top-1 landscape-short:-top-0 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] landscape-short:text-[9px] font-semibold bg-black/70 px-2 py-0.5 rounded-full border border-red-900/50 text-red-100/95",children:["현재 색: ",F[g.currentColor]||g.currentColor]}),_.jsx("div",{className:B(O)+" pointer-events-none uno-discard-slam landscape-short:scale-95",children:_.jsx("span",{children:D(O)})},Sn),_.jsx("span",{className:"mt-1 landscape-short:mt-0.5 text-[9px] landscape-short:text-[8px] uppercase tracking-[0.15em] text-amber-200/70",children:"플레이 존"})]})]}),g.pendingWild4&&g.pendingWild4.targetUid===n.uid&&_.jsxs("div",{className:`flex flex-col sm:flex-row justify-center items-center gap-2 landscape-short:gap-1.5 mb-1 p-3 landscape-short:p-2 rounded-xl bg-zinc-950/80 border ${(we==null?void 0:we.highlight)==="wild4"?"hint-ring border-red-500/70":"border-red-900/40"}`,children:[_.jsx("p",{className:"text-xs landscape-short:text-[10px] sm:text-sm text-amber-100 text-center",children:"Wild +4 — 4장을 받거나, 상대가 블러프였는지 도전하세요."}),_.jsxs("div",{className:"flex gap-2 landscape-short:gap-1",children:[_.jsx("button",{type:"button",onClick:()=>$r(),className:"px-3 landscape-short:px-2 py-1.5 landscape-short:text-xs rounded-lg bg-emerald-700 hover:bg-emerald-600 text-sm font-semibold",children:"4장 받기"}),_.jsx("button",{type:"button",onClick:()=>Hs(),className:"px-3 landscape-short:px-2 py-1.5 landscape-short:text-xs rounded-lg bg-red-800 hover:bg-red-700 text-sm font-semibold",children:"도전"})]})]})]}),_.jsxs("div",{className:"shrink-0 rounded-t-2xl border-t border-white/10 p-2 landscape-short:p-1.5 sm:p-4 bg-black/50 backdrop-blur-sm flex flex-col min-h-0 max-h-[min(46vh,320px)] landscape-short:max-h-[40vh]",children:[_.jsxs("div",{className:"flex justify-between items-center mb-3 flex-wrap gap-2",children:[_.jsxs("span",{className:"text-sm font-semibold text-stone-100",children:["내 패 (",P.length,"장)"]}),V&&_.jsx("span",{className:"text-red-400 text-sm font-semibold animate-pulse",children:"내 차례"})]}),P.length===1&&!((Ks=g.unoDeclared)!=null&&Ks[n.uid])&&_.jsx("div",{className:`mb-3 flex justify-center ${(we==null?void 0:we.highlight)==="uno"?"hint-ring rounded-full p-1":""}`,children:_.jsx("button",{type:"button",onClick:()=>kn(),className:"px-6 py-2 rounded-full font-bold text-stone-900 animate-pulse",style:{background:"linear-gradient(180deg, #fde047 0%, #eab308 100%)"},children:"한 장!"})}),((Qs=g.drawPhase)==null?void 0:Qs.uid)===n.uid&&_.jsx("div",{className:`mb-3 flex justify-center gap-3 ${(we==null?void 0:we.highlight)==="pass"?"hint-ring rounded-xl py-1 px-2":""}`,children:_.jsx("button",{type:"button",onClick:()=>Zt(),className:"px-4 py-2 rounded-lg bg-zinc-700 text-sm hover:bg-zinc-600 text-white",children:"턴 넘기기 (뽑은 카드 안 냄)"})}),_.jsx("div",{className:"flex flex-1 min-h-[3.5rem] landscape-short:min-h-[3rem] overflow-x-auto overflow-y-hidden pb-1 gap-1.5 landscape-short:gap-1 px-0.5 overscroll-x-contain touch-pan-x items-center",children:P.map((L,q)=>{const Q=V&&!g.pendingWild4&&!g.needsInitialWildColor&&Er(L,O,g.currentColor)&&(!g.drawPhase||g.drawPhase.uid===n.uid&&q===g.drawPhase.cardIndex),z=!Q&&V,ie=(we==null?void 0:we.highlight)==="hand"&&(we.cardIndices||[]).includes(q)&&Q;return _.jsx("button",{type:"button",onClick:()=>Yt(q),disabled:!Q||g.status!=="playing",className:`flex-shrink-0 touch-manipulation ${B(L)} ${z?"opacity-45":""} ${Q?"sm:hover:-translate-y-2 active:scale-95 cursor-pointer":"cursor-not-allowed"} ${ie?"hint-ring":""}`,children:D(L)},`${L.id}-${q}`)})})]})]}),le&&_.jsx("div",{className:"fixed inset-0 bg-black/85 flex items-center justify-center z-50 p-4",children:_.jsxs("div",{className:`nf-panel p-6 rounded-xl text-center max-w-sm w-full ${(we==null?void 0:we.highlight)==="wildModal"?"hint-ring border-red-600/50":""}`,children:[_.jsx("h3",{className:"nf-title text-xl text-white mb-4 tracking-wide",children:"와일드 색 선택"}),_.jsx("div",{className:"grid grid-cols-2 gap-3",children:gr.map(L=>_.jsx("button",{type:"button",onClick:()=>Yt(le.cardIndex,L),className:`h-24 rounded-xl border-2 border-white/20 ${L==="red"?"bg-red-600":L==="blue"?"bg-blue-600":L==="green"?"bg-emerald-600":"bg-yellow-400"}`},L))}),_.jsx("button",{type:"button",onClick:()=>ve(null),className:"mt-5 text-stone-500 text-sm underline",children:"취소"})]})}),g.status==="gameover"&&_.jsxs("div",{className:"fixed inset-0 bg-black/90 flex flex-col items-center justify-center z-50 text-center p-6",children:[_.jsx("h2",{className:"text-3xl font-serif text-amber-200 mb-3",children:"게임 종료"}),_.jsx("p",{className:"text-lg text-stone-300 mb-8",children:g.message}),C&&_.jsx("button",{type:"button",onClick:Nn,className:"px-8 py-3 rounded-full font-bold bg-amber-100 text-stone-900",children:"로비로 돌아가기"})]})]})}return _.jsxs("div",{className:"nf-root nf-page-bg min-h-screen flex flex-col items-center justify-center px-4 text-stone-400",children:[At,_.jsx("p",{className:"text-center text-stone-300",children:"오류가 났습니다. 새로고침 해 주세요."})]})}export{C0 as default};
