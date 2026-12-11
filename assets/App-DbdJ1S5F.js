import{r as X,f as Lt,k as To,i as Pl,a as Cl,j as _,s as tf,b as nf}from"./index-CtV1xQhF.js";const rf=()=>{};var kl={};/**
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
 */const uu=function(n){const e=[];let t=0;for(let r=0;r<n.length;r++){let s=n.charCodeAt(r);s<128?e[t++]=s:s<2048?(e[t++]=s>>6|192,e[t++]=s&63|128):(s&64512)===55296&&r+1<n.length&&(n.charCodeAt(r+1)&64512)===56320?(s=65536+((s&1023)<<10)+(n.charCodeAt(++r)&1023),e[t++]=s>>18|240,e[t++]=s>>12&63|128,e[t++]=s>>6&63|128,e[t++]=s&63|128):(e[t++]=s>>12|224,e[t++]=s>>6&63|128,e[t++]=s&63|128)}return e},sf=function(n){const e=[];let t=0,r=0;for(;t<n.length;){const s=n[t++];if(s<128)e[r++]=String.fromCharCode(s);else if(s>191&&s<224){const o=n[t++];e[r++]=String.fromCharCode((s&31)<<6|o&63)}else if(s>239&&s<365){const o=n[t++],a=n[t++],u=n[t++],l=((s&7)<<18|(o&63)<<12|(a&63)<<6|u&63)-65536;e[r++]=String.fromCharCode(55296+(l>>10)),e[r++]=String.fromCharCode(56320+(l&1023))}else{const o=n[t++],a=n[t++];e[r++]=String.fromCharCode((s&15)<<12|(o&63)<<6|a&63)}}return e.join("")},hu={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(n,e){if(!Array.isArray(n))throw Error("encodeByteArray takes an array as a parameter");this.init_();const t=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,r=[];for(let s=0;s<n.length;s+=3){const o=n[s],a=s+1<n.length,u=a?n[s+1]:0,l=s+2<n.length,d=l?n[s+2]:0,m=o>>2,w=(o&3)<<4|u>>4;let T=(u&15)<<2|d>>6,S=d&63;l||(S=64,a||(T=64)),r.push(t[m],t[w],t[T],t[S])}return r.join("")},encodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(n):this.encodeByteArray(uu(n),e)},decodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(n):sf(this.decodeStringToByteArray(n,e))},decodeStringToByteArray(n,e){this.init_();const t=e?this.charToByteMapWebSafe_:this.charToByteMap_,r=[];for(let s=0;s<n.length;){const o=t[n.charAt(s++)],u=s<n.length?t[n.charAt(s)]:0;++s;const d=s<n.length?t[n.charAt(s)]:64;++s;const w=s<n.length?t[n.charAt(s)]:64;if(++s,o==null||u==null||d==null||w==null)throw new of;const T=o<<2|u>>4;if(r.push(T),d!==64){const S=u<<4&240|d>>2;if(r.push(S),w!==64){const M=d<<6&192|w;r.push(M)}}}return r},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let n=0;n<this.ENCODED_VALS.length;n++)this.byteToCharMap_[n]=this.ENCODED_VALS.charAt(n),this.charToByteMap_[this.byteToCharMap_[n]]=n,this.byteToCharMapWebSafe_[n]=this.ENCODED_VALS_WEBSAFE.charAt(n),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[n]]=n,n>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(n)]=n,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(n)]=n)}}};class of extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const af=function(n){const e=uu(n);return hu.encodeByteArray(e,!0)},xi=function(n){return af(n).replace(/\./g,"")},du=function(n){try{return hu.decodeString(n,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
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
 */const cf=()=>lf().__FIREBASE_DEFAULTS__,uf=()=>{if(typeof process>"u"||typeof kl>"u")return;const n=kl.__FIREBASE_DEFAULTS__;if(n)return JSON.parse(n)},hf=()=>{if(typeof document>"u")return;let n;try{n=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=n&&du(n[1]);return e&&JSON.parse(e)},Gi=()=>{try{return rf()||cf()||uf()||hf()}catch(n){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${n}`);return}},fu=n=>{var e,t;return(t=(e=Gi())===null||e===void 0?void 0:e.emulatorHosts)===null||t===void 0?void 0:t[n]},df=n=>{const e=fu(n);if(!e)return;const t=e.lastIndexOf(":");if(t<=0||t+1===e.length)throw new Error(`Invalid host ${e} with no separate hostname and port!`);const r=parseInt(e.substring(t+1),10);return e[0]==="["?[e.substring(1,t-1),r]:[e.substring(0,t),r]},mu=()=>{var n;return(n=Gi())===null||n===void 0?void 0:n.config},pu=n=>{var e;return(e=Gi())===null||e===void 0?void 0:e[`_${n}`]};/**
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
 */function Rr(n){try{return(n.startsWith("http://")||n.startsWith("https://")?new URL(n).hostname:n).endsWith(".cloudworkstations.dev")}catch{return!1}}async function gu(n){return(await fetch(n,{credentials:"include"})).ok}/**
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
 */function mf(n,e){if(n.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');const t={alg:"none",type:"JWT"},r=e||"demo-project",s=n.iat||0,o=n.sub||n.user_id;if(!o)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");const a=Object.assign({iss:`https://securetoken.google.com/${r}`,aud:r,iat:s,exp:s+3600,auth_time:s,sub:o,user_id:o,firebase:{sign_in_provider:"custom",identities:{}}},n);return[xi(JSON.stringify(t)),xi(JSON.stringify(a)),""].join(".")}const as={};function pf(){const n={prod:[],emulator:[]};for(const e of Object.keys(as))as[e]?n.emulator.push(e):n.prod.push(e);return n}function gf(n){let e=document.getElementById(n),t=!1;return e||(e=document.createElement("div"),e.setAttribute("id",n),t=!0),{created:t,element:e}}let Nl=!1;function _u(n,e){if(typeof window>"u"||typeof document>"u"||!Rr(window.location.host)||as[n]===e||as[n]||Nl)return;as[n]=e;function t(T){return`__firebase__banner__${T}`}const r="__firebase__banner",o=pf().prod.length>0;function a(){const T=document.getElementById(r);T&&T.remove()}function u(T){T.style.display="flex",T.style.background="#7faaf0",T.style.position="fixed",T.style.bottom="5px",T.style.left="5px",T.style.padding=".5em",T.style.borderRadius="5px",T.style.alignItems="center"}function l(T,S){T.setAttribute("width","24"),T.setAttribute("id",S),T.setAttribute("height","24"),T.setAttribute("viewBox","0 0 24 24"),T.setAttribute("fill","none"),T.style.marginLeft="-6px"}function d(){const T=document.createElement("span");return T.style.cursor="pointer",T.style.marginLeft="16px",T.style.fontSize="24px",T.innerHTML=" &times;",T.onclick=()=>{Nl=!0,a()},T}function m(T,S){T.setAttribute("id",S),T.innerText="Learn more",T.href="https://firebase.google.com/docs/studio/preview-apps#preview-backend",T.setAttribute("target","__blank"),T.style.paddingLeft="5px",T.style.textDecoration="underline"}function w(){const T=gf(r),S=t("text"),M=document.getElementById(S)||document.createElement("span"),W=t("learnmore"),j=document.getElementById(W)||document.createElement("a"),ae=t("preprendIcon"),ee=document.getElementById(ae)||document.createElementNS("http://www.w3.org/2000/svg","svg");if(T.created){const le=T.element;u(le),m(j,W);const ve=d();l(ee,ae),le.append(ee,M,j,ve),document.body.appendChild(le)}o?(M.innerText="Preview backend disconnected.",ee.innerHTML=`<g clip-path="url(#clip0_6013_33858)">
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
</defs>`,M.innerText="Preview backend running in this workspace."),M.setAttribute("id",S)}document.readyState==="loading"?window.addEventListener("DOMContentLoaded",w):w()}/**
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
 */function rt(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function _f(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(rt())}function yf(){var n;const e=(n=Gi())===null||n===void 0?void 0:n.forceEnvironment;if(e==="node")return!0;if(e==="browser")return!1;try{return Object.prototype.toString.call(global.process)==="[object process]"}catch{return!1}}function vf(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function wf(){const n=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof n=="object"&&n.id!==void 0}function Tf(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function Ef(){const n=rt();return n.indexOf("MSIE ")>=0||n.indexOf("Trident/")>=0}function If(){return!yf()&&!!navigator.userAgent&&navigator.userAgent.includes("Safari")&&!navigator.userAgent.includes("Chrome")}function bf(){try{return typeof indexedDB=="object"}catch{return!1}}function xf(){return new Promise((n,e)=>{try{let t=!0;const r="validate-browser-context-for-indexeddb-analytics-module",s=self.indexedDB.open(r);s.onsuccess=()=>{s.result.close(),t||self.indexedDB.deleteDatabase(r),n(!0)},s.onupgradeneeded=()=>{t=!1},s.onerror=()=>{var o;e(((o=s.error)===null||o===void 0?void 0:o.message)||"")}}catch(t){e(t)}})}/**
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
 */const Af="FirebaseError";class Qt extends Error{constructor(e,t,r){super(t),this.code=e,this.customData=r,this.name=Af,Object.setPrototypeOf(this,Qt.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Is.prototype.create)}}class Is{constructor(e,t,r){this.service=e,this.serviceName=t,this.errors=r}create(e,...t){const r=t[0]||{},s=`${this.service}/${e}`,o=this.errors[e],a=o?Sf(o,r):"Error",u=`${this.serviceName}: ${a} (${s}).`;return new Qt(s,u,r)}}function Sf(n,e){return n.replace(Rf,(t,r)=>{const s=e[r];return s!=null?String(s):`<${r}?>`})}const Rf=/\{\$([^}]+)}/g;function Pf(n){for(const e in n)if(Object.prototype.hasOwnProperty.call(n,e))return!1;return!0}function Un(n,e){if(n===e)return!0;const t=Object.keys(n),r=Object.keys(e);for(const s of t){if(!r.includes(s))return!1;const o=n[s],a=e[s];if(Vl(o)&&Vl(a)){if(!Un(o,a))return!1}else if(o!==a)return!1}for(const s of r)if(!t.includes(s))return!1;return!0}function Vl(n){return n!==null&&typeof n=="object"}/**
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
 */function bs(n){const e=[];for(const[t,r]of Object.entries(n))Array.isArray(r)?r.forEach(s=>{e.push(encodeURIComponent(t)+"="+encodeURIComponent(s))}):e.push(encodeURIComponent(t)+"="+encodeURIComponent(r));return e.length?"&"+e.join("&"):""}function Cf(n,e){const t=new kf(n,e);return t.subscribe.bind(t)}class kf{constructor(e,t){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=t,this.task.then(()=>{e(this)}).catch(r=>{this.error(r)})}next(e){this.forEachObserver(t=>{t.next(e)})}error(e){this.forEachObserver(t=>{t.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,t,r){let s;if(e===void 0&&t===void 0&&r===void 0)throw new Error("Missing Observer.");Nf(e,["next","error","complete"])?s=e:s={next:e,error:t,complete:r},s.next===void 0&&(s.next=Eo),s.error===void 0&&(s.error=Eo),s.complete===void 0&&(s.complete=Eo);const o=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?s.error(this.finalError):s.complete()}catch{}}),this.observers.push(s),o}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let t=0;t<this.observers.length;t++)this.sendOne(t,e)}sendOne(e,t){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{t(this.observers[e])}catch(r){typeof console<"u"&&console.error&&console.error(r)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function Nf(n,e){if(typeof n!="object"||n===null)return!1;for(const t of e)if(t in n&&typeof n[t]=="function")return!0;return!1}function Eo(){}/**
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
 */function Ge(n){return n&&n._delegate?n._delegate:n}class Bn{constructor(e,t,r){this.name=e,this.instanceFactory=t,this.type=r,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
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
 */const Ln="[DEFAULT]";/**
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
 */class Vf{constructor(e,t){this.name=e,this.container=t,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const t=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(t)){const r=new ff;if(this.instancesDeferred.set(t,r),this.isInitialized(t)||this.shouldAutoInitialize())try{const s=this.getOrInitializeService({instanceIdentifier:t});s&&r.resolve(s)}catch{}}return this.instancesDeferred.get(t).promise}getImmediate(e){var t;const r=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),s=(t=e==null?void 0:e.optional)!==null&&t!==void 0?t:!1;if(this.isInitialized(r)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:r})}catch(o){if(s)return null;throw o}else{if(s)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(Of(e))try{this.getOrInitializeService({instanceIdentifier:Ln})}catch{}for(const[t,r]of this.instancesDeferred.entries()){const s=this.normalizeInstanceIdentifier(t);try{const o=this.getOrInitializeService({instanceIdentifier:s});r.resolve(o)}catch{}}}}clearInstance(e=Ln){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(t=>"INTERNAL"in t).map(t=>t.INTERNAL.delete()),...e.filter(t=>"_delete"in t).map(t=>t._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=Ln){return this.instances.has(e)}getOptions(e=Ln){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:t={}}=e,r=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(r))throw Error(`${this.name}(${r}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const s=this.getOrInitializeService({instanceIdentifier:r,options:t});for(const[o,a]of this.instancesDeferred.entries()){const u=this.normalizeInstanceIdentifier(o);r===u&&a.resolve(s)}return s}onInit(e,t){var r;const s=this.normalizeInstanceIdentifier(t),o=(r=this.onInitCallbacks.get(s))!==null&&r!==void 0?r:new Set;o.add(e),this.onInitCallbacks.set(s,o);const a=this.instances.get(s);return a&&e(a,s),()=>{o.delete(e)}}invokeOnInitCallbacks(e,t){const r=this.onInitCallbacks.get(t);if(r)for(const s of r)try{s(e,t)}catch{}}getOrInitializeService({instanceIdentifier:e,options:t={}}){let r=this.instances.get(e);if(!r&&this.component&&(r=this.component.instanceFactory(this.container,{instanceIdentifier:Df(e),options:t}),this.instances.set(e,r),this.instancesOptions.set(e,t),this.invokeOnInitCallbacks(r,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,r)}catch{}return r||null}normalizeInstanceIdentifier(e=Ln){return this.component?this.component.multipleInstances?e:Ln:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function Df(n){return n===Ln?void 0:n}function Of(n){return n.instantiationMode==="EAGER"}/**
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
 */var fe;(function(n){n[n.DEBUG=0]="DEBUG",n[n.VERBOSE=1]="VERBOSE",n[n.INFO=2]="INFO",n[n.WARN=3]="WARN",n[n.ERROR=4]="ERROR",n[n.SILENT=5]="SILENT"})(fe||(fe={}));const Lf={debug:fe.DEBUG,verbose:fe.VERBOSE,info:fe.INFO,warn:fe.WARN,error:fe.ERROR,silent:fe.SILENT},jf=fe.INFO,Ff={[fe.DEBUG]:"log",[fe.VERBOSE]:"log",[fe.INFO]:"info",[fe.WARN]:"warn",[fe.ERROR]:"error"},Uf=(n,e,...t)=>{if(e<n.logLevel)return;const r=new Date().toISOString(),s=Ff[e];if(s)console[s](`[${r}]  ${n.name}:`,...t);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class ca{constructor(e){this.name=e,this._logLevel=jf,this._logHandler=Uf,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in fe))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?Lf[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,fe.DEBUG,...e),this._logHandler(this,fe.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,fe.VERBOSE,...e),this._logHandler(this,fe.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,fe.INFO,...e),this._logHandler(this,fe.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,fe.WARN,...e),this._logHandler(this,fe.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,fe.ERROR,...e),this._logHandler(this,fe.ERROR,...e)}}const Bf=(n,e)=>e.some(t=>n instanceof t);let Dl,Ol;function $f(){return Dl||(Dl=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function qf(){return Ol||(Ol=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const yu=new WeakMap,jo=new WeakMap,vu=new WeakMap,Io=new WeakMap,ua=new WeakMap;function zf(n){const e=new Promise((t,r)=>{const s=()=>{n.removeEventListener("success",o),n.removeEventListener("error",a)},o=()=>{t(dn(n.result)),s()},a=()=>{r(n.error),s()};n.addEventListener("success",o),n.addEventListener("error",a)});return e.then(t=>{t instanceof IDBCursor&&yu.set(t,n)}).catch(()=>{}),ua.set(e,n),e}function Wf(n){if(jo.has(n))return;const e=new Promise((t,r)=>{const s=()=>{n.removeEventListener("complete",o),n.removeEventListener("error",a),n.removeEventListener("abort",a)},o=()=>{t(),s()},a=()=>{r(n.error||new DOMException("AbortError","AbortError")),s()};n.addEventListener("complete",o),n.addEventListener("error",a),n.addEventListener("abort",a)});jo.set(n,e)}let Fo={get(n,e,t){if(n instanceof IDBTransaction){if(e==="done")return jo.get(n);if(e==="objectStoreNames")return n.objectStoreNames||vu.get(n);if(e==="store")return t.objectStoreNames[1]?void 0:t.objectStore(t.objectStoreNames[0])}return dn(n[e])},set(n,e,t){return n[e]=t,!0},has(n,e){return n instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in n}};function Hf(n){Fo=n(Fo)}function Gf(n){return n===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...t){const r=n.call(bo(this),e,...t);return vu.set(r,e.sort?e.sort():[e]),dn(r)}:qf().includes(n)?function(...e){return n.apply(bo(this),e),dn(yu.get(this))}:function(...e){return dn(n.apply(bo(this),e))}}function Kf(n){return typeof n=="function"?Gf(n):(n instanceof IDBTransaction&&Wf(n),Bf(n,$f())?new Proxy(n,Fo):n)}function dn(n){if(n instanceof IDBRequest)return zf(n);if(Io.has(n))return Io.get(n);const e=Kf(n);return e!==n&&(Io.set(n,e),ua.set(e,n)),e}const bo=n=>ua.get(n);function Qf(n,e,{blocked:t,upgrade:r,blocking:s,terminated:o}={}){const a=indexedDB.open(n,e),u=dn(a);return r&&a.addEventListener("upgradeneeded",l=>{r(dn(a.result),l.oldVersion,l.newVersion,dn(a.transaction),l)}),t&&a.addEventListener("blocked",l=>t(l.oldVersion,l.newVersion,l)),u.then(l=>{o&&l.addEventListener("close",()=>o()),s&&l.addEventListener("versionchange",d=>s(d.oldVersion,d.newVersion,d))}).catch(()=>{}),u}const Jf=["get","getKey","getAll","getAllKeys","count"],Xf=["put","add","delete","clear"],xo=new Map;function Ml(n,e){if(!(n instanceof IDBDatabase&&!(e in n)&&typeof e=="string"))return;if(xo.get(e))return xo.get(e);const t=e.replace(/FromIndex$/,""),r=e!==t,s=Xf.includes(t);if(!(t in(r?IDBIndex:IDBObjectStore).prototype)||!(s||Jf.includes(t)))return;const o=async function(a,...u){const l=this.transaction(a,s?"readwrite":"readonly");let d=l.store;return r&&(d=d.index(u.shift())),(await Promise.all([d[t](...u),s&&l.done]))[0]};return xo.set(e,o),o}Hf(n=>({...n,get:(e,t,r)=>Ml(e,t)||n.get(e,t,r),has:(e,t)=>!!Ml(e,t)||n.has(e,t)}));/**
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
 */class Yf{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(t=>{if(Zf(t)){const r=t.getImmediate();return`${r.library}/${r.version}`}else return null}).filter(t=>t).join(" ")}}function Zf(n){const e=n.getComponent();return(e==null?void 0:e.type)==="VERSION"}const Uo="@firebase/app",Ll="0.13.2";/**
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
 */const qt=new ca("@firebase/app"),em="@firebase/app-compat",tm="@firebase/analytics-compat",nm="@firebase/analytics",rm="@firebase/app-check-compat",sm="@firebase/app-check",im="@firebase/auth",om="@firebase/auth-compat",am="@firebase/database",lm="@firebase/data-connect",cm="@firebase/database-compat",um="@firebase/functions",hm="@firebase/functions-compat",dm="@firebase/installations",fm="@firebase/installations-compat",mm="@firebase/messaging",pm="@firebase/messaging-compat",gm="@firebase/performance",_m="@firebase/performance-compat",ym="@firebase/remote-config",vm="@firebase/remote-config-compat",wm="@firebase/storage",Tm="@firebase/storage-compat",Em="@firebase/firestore",Im="@firebase/ai",bm="@firebase/firestore-compat",xm="firebase",Am="11.10.0";/**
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
 */const Bo="[DEFAULT]",Sm={[Uo]:"fire-core",[em]:"fire-core-compat",[nm]:"fire-analytics",[tm]:"fire-analytics-compat",[sm]:"fire-app-check",[rm]:"fire-app-check-compat",[im]:"fire-auth",[om]:"fire-auth-compat",[am]:"fire-rtdb",[lm]:"fire-data-connect",[cm]:"fire-rtdb-compat",[um]:"fire-fn",[hm]:"fire-fn-compat",[dm]:"fire-iid",[fm]:"fire-iid-compat",[mm]:"fire-fcm",[pm]:"fire-fcm-compat",[gm]:"fire-perf",[_m]:"fire-perf-compat",[ym]:"fire-rc",[vm]:"fire-rc-compat",[wm]:"fire-gcs",[Tm]:"fire-gcs-compat",[Em]:"fire-fst",[bm]:"fire-fst-compat",[Im]:"fire-vertex","fire-js":"fire-js",[xm]:"fire-js-all"};/**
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
 */const Ai=new Map,Rm=new Map,$o=new Map;function jl(n,e){try{n.container.addComponent(e)}catch(t){qt.debug(`Component ${e.name} failed to register with FirebaseApp ${n.name}`,t)}}function Er(n){const e=n.name;if($o.has(e))return qt.debug(`There were multiple attempts to register component ${e}.`),!1;$o.set(e,n);for(const t of Ai.values())jl(t,n);for(const t of Rm.values())jl(t,n);return!0}function ha(n,e){const t=n.container.getProvider("heartbeat").getImmediate({optional:!0});return t&&t.triggerHeartbeat(),n.container.getProvider(e)}function gt(n){return n==null?!1:n.settings!==void 0}/**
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
 */const Pm={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different options or config","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},fn=new Is("app","Firebase",Pm);/**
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
 */class Cm{constructor(e,t,r){this._isDeleted=!1,this._options=Object.assign({},e),this._config=Object.assign({},t),this._name=t.name,this._automaticDataCollectionEnabled=t.automaticDataCollectionEnabled,this._container=r,this.container.addComponent(new Bn("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw fn.create("app-deleted",{appName:this._name})}}/**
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
 */const Pr=Am;function wu(n,e={}){let t=n;typeof e!="object"&&(e={name:e});const r=Object.assign({name:Bo,automaticDataCollectionEnabled:!0},e),s=r.name;if(typeof s!="string"||!s)throw fn.create("bad-app-name",{appName:String(s)});if(t||(t=mu()),!t)throw fn.create("no-options");const o=Ai.get(s);if(o){if(Un(t,o.options)&&Un(r,o.config))return o;throw fn.create("duplicate-app",{appName:s})}const a=new Mf(s);for(const l of $o.values())a.addComponent(l);const u=new Cm(t,r,a);return Ai.set(s,u),u}function Tu(n=Bo){const e=Ai.get(n);if(!e&&n===Bo&&mu())return wu();if(!e)throw fn.create("no-app",{appName:n});return e}function mn(n,e,t){var r;let s=(r=Sm[n])!==null&&r!==void 0?r:n;t&&(s+=`-${t}`);const o=s.match(/\s|\//),a=e.match(/\s|\//);if(o||a){const u=[`Unable to register library "${s}" with version "${e}":`];o&&u.push(`library name "${s}" contains illegal characters (whitespace or "/")`),o&&a&&u.push("and"),a&&u.push(`version name "${e}" contains illegal characters (whitespace or "/")`),qt.warn(u.join(" "));return}Er(new Bn(`${s}-version`,()=>({library:s,version:e}),"VERSION"))}/**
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
 */const km="firebase-heartbeat-database",Nm=1,ms="firebase-heartbeat-store";let Ao=null;function Eu(){return Ao||(Ao=Qf(km,Nm,{upgrade:(n,e)=>{switch(e){case 0:try{n.createObjectStore(ms)}catch(t){console.warn(t)}}}}).catch(n=>{throw fn.create("idb-open",{originalErrorMessage:n.message})})),Ao}async function Vm(n){try{const t=(await Eu()).transaction(ms),r=await t.objectStore(ms).get(Iu(n));return await t.done,r}catch(e){if(e instanceof Qt)qt.warn(e.message);else{const t=fn.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});qt.warn(t.message)}}}async function Fl(n,e){try{const r=(await Eu()).transaction(ms,"readwrite");await r.objectStore(ms).put(e,Iu(n)),await r.done}catch(t){if(t instanceof Qt)qt.warn(t.message);else{const r=fn.create("idb-set",{originalErrorMessage:t==null?void 0:t.message});qt.warn(r.message)}}}function Iu(n){return`${n.name}!${n.options.appId}`}/**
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
 */const Dm=1024,Om=30;class Mm{constructor(e){this.container=e,this._heartbeatsCache=null;const t=this.container.getProvider("app").getImmediate();this._storage=new jm(t),this._heartbeatsCachePromise=this._storage.read().then(r=>(this._heartbeatsCache=r,r))}async triggerHeartbeat(){var e,t;try{const s=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),o=Ul();if(((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((t=this._heartbeatsCache)===null||t===void 0?void 0:t.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===o||this._heartbeatsCache.heartbeats.some(a=>a.date===o))return;if(this._heartbeatsCache.heartbeats.push({date:o,agent:s}),this._heartbeatsCache.heartbeats.length>Om){const a=Fm(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(a,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(r){qt.warn(r)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const t=Ul(),{heartbeatsToSend:r,unsentEntries:s}=Lm(this._heartbeatsCache.heartbeats),o=xi(JSON.stringify({version:2,heartbeats:r}));return this._heartbeatsCache.lastSentHeartbeatDate=t,s.length>0?(this._heartbeatsCache.heartbeats=s,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),o}catch(t){return qt.warn(t),""}}}function Ul(){return new Date().toISOString().substring(0,10)}function Lm(n,e=Dm){const t=[];let r=n.slice();for(const s of n){const o=t.find(a=>a.agent===s.agent);if(o){if(o.dates.push(s.date),Bl(t)>e){o.dates.pop();break}}else if(t.push({agent:s.agent,dates:[s.date]}),Bl(t)>e){t.pop();break}r=r.slice(1)}return{heartbeatsToSend:t,unsentEntries:r}}class jm{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return bf()?xf().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const t=await Vm(this.app);return t!=null&&t.heartbeats?t:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){var t;if(await this._canUseIndexedDBPromise){const s=await this.read();return Fl(this.app,{lastSentHeartbeatDate:(t=e.lastSentHeartbeatDate)!==null&&t!==void 0?t:s.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){var t;if(await this._canUseIndexedDBPromise){const s=await this.read();return Fl(this.app,{lastSentHeartbeatDate:(t=e.lastSentHeartbeatDate)!==null&&t!==void 0?t:s.lastSentHeartbeatDate,heartbeats:[...s.heartbeats,...e.heartbeats]})}else return}}function Bl(n){return xi(JSON.stringify({version:2,heartbeats:n})).length}function Fm(n){if(n.length===0)return-1;let e=0,t=n[0].date;for(let r=1;r<n.length;r++)n[r].date<t&&(t=n[r].date,e=r);return e}/**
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
 */function Um(n){Er(new Bn("platform-logger",e=>new Yf(e),"PRIVATE")),Er(new Bn("heartbeat",e=>new Mm(e),"PRIVATE")),mn(Uo,Ll,n),mn(Uo,Ll,"esm2017"),mn("fire-js","")}Um("");var Bm="firebase",$m="11.10.0";/**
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
 */mn(Bm,$m,"app");function da(n,e){var t={};for(var r in n)Object.prototype.hasOwnProperty.call(n,r)&&e.indexOf(r)<0&&(t[r]=n[r]);if(n!=null&&typeof Object.getOwnPropertySymbols=="function")for(var s=0,r=Object.getOwnPropertySymbols(n);s<r.length;s++)e.indexOf(r[s])<0&&Object.prototype.propertyIsEnumerable.call(n,r[s])&&(t[r[s]]=n[r[s]]);return t}function bu(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const qm=bu,xu=new Is("auth","Firebase",bu());/**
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
 */const Si=new ca("@firebase/auth");function zm(n,...e){Si.logLevel<=fe.WARN&&Si.warn(`Auth (${Pr}): ${n}`,...e)}function mi(n,...e){Si.logLevel<=fe.ERROR&&Si.error(`Auth (${Pr}): ${n}`,...e)}/**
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
 */function zt(n,...e){throw fa(n,...e)}function Rt(n,...e){return fa(n,...e)}function Au(n,e,t){const r=Object.assign(Object.assign({},qm()),{[e]:t});return new Is("auth","Firebase",r).create(e,{appName:n.name})}function Bt(n){return Au(n,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function fa(n,...e){if(typeof n!="string"){const t=e[0],r=[...e.slice(1)];return r[0]&&(r[0].appName=n.name),n._errorFactory.create(t,...r)}return xu.create(n,...e)}function re(n,e,...t){if(!n)throw fa(e,...t)}function Ft(n){const e="INTERNAL ASSERTION FAILED: "+n;throw mi(e),new Error(e)}function Wt(n,e){n||Ft(e)}/**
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
 */function qo(){var n;return typeof self<"u"&&((n=self.location)===null||n===void 0?void 0:n.href)||""}function Wm(){return $l()==="http:"||$l()==="https:"}function $l(){var n;return typeof self<"u"&&((n=self.location)===null||n===void 0?void 0:n.protocol)||null}/**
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
 */class xs{constructor(e,t){this.shortDelay=e,this.longDelay=t,Wt(t>e,"Short delay should be less than long delay!"),this.isMobile=_f()||Tf()}get(){return Hm()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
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
 */function ma(n,e){Wt(n.emulator,"Emulator should always be set here");const{url:t}=n.emulator;return e?`${t}${e.startsWith("/")?e.slice(1):e}`:t}/**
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
 */class Su{static initialize(e,t,r){this.fetchImpl=e,t&&(this.headersImpl=t),r&&(this.responseImpl=r)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;Ft("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;Ft("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;Ft("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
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
 */const Qm=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],Jm=new xs(3e4,6e4);function As(n,e){return n.tenantId&&!e.tenantId?Object.assign(Object.assign({},e),{tenantId:n.tenantId}):e}async function Cr(n,e,t,r,s={}){return Ru(n,s,async()=>{let o={},a={};r&&(e==="GET"?a=r:o={body:JSON.stringify(r)});const u=bs(Object.assign({key:n.config.apiKey},a)).slice(1),l=await n._getAdditionalHeaders();l["Content-Type"]="application/json",n.languageCode&&(l["X-Firebase-Locale"]=n.languageCode);const d=Object.assign({method:e,headers:l},o);return vf()||(d.referrerPolicy="no-referrer"),n.emulatorConfig&&Rr(n.emulatorConfig.host)&&(d.credentials="include"),Su.fetch()(await Pu(n,n.config.apiHost,t,u),d)})}async function Ru(n,e,t){n._canInitEmulator=!1;const r=Object.assign(Object.assign({},Km),e);try{const s=new Xm(n),o=await Promise.race([t(),s.promise]);s.clearNetworkTimeout();const a=await o.json();if("needConfirmation"in a)throw oi(n,"account-exists-with-different-credential",a);if(o.ok&&!("errorMessage"in a))return a;{const u=o.ok?a.errorMessage:a.error.message,[l,d]=u.split(" : ");if(l==="FEDERATED_USER_ID_ALREADY_LINKED")throw oi(n,"credential-already-in-use",a);if(l==="EMAIL_EXISTS")throw oi(n,"email-already-in-use",a);if(l==="USER_DISABLED")throw oi(n,"user-disabled",a);const m=r[l]||l.toLowerCase().replace(/[_\s]+/g,"-");if(d)throw Au(n,m,d);zt(n,m)}}catch(s){if(s instanceof Qt)throw s;zt(n,"network-request-failed",{message:String(s)})}}async function pa(n,e,t,r,s={}){const o=await Cr(n,e,t,r,s);return"mfaPendingCredential"in o&&zt(n,"multi-factor-auth-required",{_serverResponse:o}),o}async function Pu(n,e,t,r){const s=`${e}${t}?${r}`,o=n,a=o.config.emulator?ma(n.config,s):`${n.config.apiScheme}://${s}`;return Qm.includes(t)&&(await o._persistenceManagerAvailable,o._getPersistenceType()==="COOKIE")?o._getPersistence()._getFinalTarget(a).toString():a}class Xm{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((t,r)=>{this.timer=setTimeout(()=>r(Rt(this.auth,"network-request-failed")),Jm.get())})}}function oi(n,e,t){const r={appName:n.name};t.email&&(r.email=t.email),t.phoneNumber&&(r.phoneNumber=t.phoneNumber);const s=Rt(n,e,r);return s.customData._tokenResponse=t,s}/**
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
 */async function Ym(n,e){return Cr(n,"POST","/v1/accounts:delete",e)}async function Ri(n,e){return Cr(n,"POST","/v1/accounts:lookup",e)}/**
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
 */function ls(n){if(n)try{const e=new Date(Number(n));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function Zm(n,e=!1){const t=Ge(n),r=await t.getIdToken(e),s=ga(r);re(s&&s.exp&&s.auth_time&&s.iat,t.auth,"internal-error");const o=typeof s.firebase=="object"?s.firebase:void 0,a=o==null?void 0:o.sign_in_provider;return{claims:s,token:r,authTime:ls(So(s.auth_time)),issuedAtTime:ls(So(s.iat)),expirationTime:ls(So(s.exp)),signInProvider:a||null,signInSecondFactor:(o==null?void 0:o.sign_in_second_factor)||null}}function So(n){return Number(n)*1e3}function ga(n){const[e,t,r]=n.split(".");if(e===void 0||t===void 0||r===void 0)return mi("JWT malformed, contained fewer than 3 sections"),null;try{const s=du(t);return s?JSON.parse(s):(mi("Failed to decode base64 JWT payload"),null)}catch(s){return mi("Caught error parsing JWT payload as JSON",s==null?void 0:s.toString()),null}}function ql(n){const e=ga(n);return re(e,"internal-error"),re(typeof e.exp<"u","internal-error"),re(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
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
 */async function ps(n,e,t=!1){if(t)return e;try{return await e}catch(r){throw r instanceof Qt&&ep(r)&&n.auth.currentUser===n&&await n.auth.signOut(),r}}function ep({code:n}){return n==="auth/user-disabled"||n==="auth/user-token-expired"}/**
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
 */class zo{constructor(e,t){this.createdAt=e,this.lastLoginAt=t,this._initializeTime()}_initializeTime(){this.lastSignInTime=ls(this.lastLoginAt),this.creationTime=ls(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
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
 */async function Pi(n){var e;const t=n.auth,r=await n.getIdToken(),s=await ps(n,Ri(t,{idToken:r}));re(s==null?void 0:s.users.length,t,"internal-error");const o=s.users[0];n._notifyReloadListener(o);const a=!((e=o.providerUserInfo)===null||e===void 0)&&e.length?Cu(o.providerUserInfo):[],u=rp(n.providerData,a),l=n.isAnonymous,d=!(n.email&&o.passwordHash)&&!(u!=null&&u.length),m=l?d:!1,w={uid:o.localId,displayName:o.displayName||null,photoURL:o.photoUrl||null,email:o.email||null,emailVerified:o.emailVerified||!1,phoneNumber:o.phoneNumber||null,tenantId:o.tenantId||null,providerData:u,metadata:new zo(o.createdAt,o.lastLoginAt),isAnonymous:m};Object.assign(n,w)}async function np(n){const e=Ge(n);await Pi(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function rp(n,e){return[...n.filter(r=>!e.some(s=>s.providerId===r.providerId)),...e]}function Cu(n){return n.map(e=>{var{providerId:t}=e,r=da(e,["providerId"]);return{providerId:t,uid:r.rawId||"",displayName:r.displayName||null,email:r.email||null,phoneNumber:r.phoneNumber||null,photoURL:r.photoUrl||null}})}/**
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
 */async function sp(n,e){const t=await Ru(n,{},async()=>{const r=bs({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:s,apiKey:o}=n.config,a=await Pu(n,s,"/v1/token",`key=${o}`),u=await n._getAdditionalHeaders();u["Content-Type"]="application/x-www-form-urlencoded";const l={method:"POST",headers:u,body:r};return n.emulatorConfig&&Rr(n.emulatorConfig.host)&&(l.credentials="include"),Su.fetch()(a,l)});return{accessToken:t.access_token,expiresIn:t.expires_in,refreshToken:t.refresh_token}}async function ip(n,e){return Cr(n,"POST","/v2/accounts:revokeToken",As(n,e))}/**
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
 */class gr{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e4}updateFromServerResponse(e){re(e.idToken,"internal-error"),re(typeof e.idToken<"u","internal-error"),re(typeof e.refreshToken<"u","internal-error");const t="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):ql(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,t)}updateFromIdToken(e){re(e.length!==0,"internal-error");const t=ql(e);this.updateTokensAndExpiration(e,null,t)}async getToken(e,t=!1){return!t&&this.accessToken&&!this.isExpired?this.accessToken:(re(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,t){const{accessToken:r,refreshToken:s,expiresIn:o}=await sp(e,t);this.updateTokensAndExpiration(r,s,Number(o))}updateTokensAndExpiration(e,t,r){this.refreshToken=t||null,this.accessToken=e||null,this.expirationTime=Date.now()+r*1e3}static fromJSON(e,t){const{refreshToken:r,accessToken:s,expirationTime:o}=t,a=new gr;return r&&(re(typeof r=="string","internal-error",{appName:e}),a.refreshToken=r),s&&(re(typeof s=="string","internal-error",{appName:e}),a.accessToken=s),o&&(re(typeof o=="number","internal-error",{appName:e}),a.expirationTime=o),a}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new gr,this.toJSON())}_performRefresh(){return Ft("not implemented")}}/**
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
 */function on(n,e){re(typeof n=="string"||typeof n>"u","internal-error",{appName:e})}class Tt{constructor(e){var{uid:t,auth:r,stsTokenManager:s}=e,o=da(e,["uid","auth","stsTokenManager"]);this.providerId="firebase",this.proactiveRefresh=new tp(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=t,this.auth=r,this.stsTokenManager=s,this.accessToken=s.accessToken,this.displayName=o.displayName||null,this.email=o.email||null,this.emailVerified=o.emailVerified||!1,this.phoneNumber=o.phoneNumber||null,this.photoURL=o.photoURL||null,this.isAnonymous=o.isAnonymous||!1,this.tenantId=o.tenantId||null,this.providerData=o.providerData?[...o.providerData]:[],this.metadata=new zo(o.createdAt||void 0,o.lastLoginAt||void 0)}async getIdToken(e){const t=await ps(this,this.stsTokenManager.getToken(this.auth,e));return re(t,this.auth,"internal-error"),this.accessToken!==t&&(this.accessToken=t,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),t}getIdTokenResult(e){return Zm(this,e)}reload(){return np(this)}_assign(e){this!==e&&(re(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(t=>Object.assign({},t)),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const t=new Tt(Object.assign(Object.assign({},this),{auth:e,stsTokenManager:this.stsTokenManager._clone()}));return t.metadata._copy(this.metadata),t}_onReload(e){re(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,t=!1){let r=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),r=!0),t&&await Pi(this),await this.auth._persistUserIfCurrent(this),r&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(gt(this.auth.app))return Promise.reject(Bt(this.auth));const e=await this.getIdToken();return await ps(this,Ym(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return Object.assign(Object.assign({uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>Object.assign({},e)),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId},this.metadata.toJSON()),{apiKey:this.auth.config.apiKey,appName:this.auth.name})}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,t){var r,s,o,a,u,l,d,m;const w=(r=t.displayName)!==null&&r!==void 0?r:void 0,T=(s=t.email)!==null&&s!==void 0?s:void 0,S=(o=t.phoneNumber)!==null&&o!==void 0?o:void 0,M=(a=t.photoURL)!==null&&a!==void 0?a:void 0,W=(u=t.tenantId)!==null&&u!==void 0?u:void 0,j=(l=t._redirectEventId)!==null&&l!==void 0?l:void 0,ae=(d=t.createdAt)!==null&&d!==void 0?d:void 0,ee=(m=t.lastLoginAt)!==null&&m!==void 0?m:void 0,{uid:le,emailVerified:ve,isAnonymous:Ue,providerData:Ee,stsTokenManager:I}=t;re(le&&I,e,"internal-error");const p=gr.fromJSON(this.name,I);re(typeof le=="string",e,"internal-error"),on(w,e.name),on(T,e.name),re(typeof ve=="boolean",e,"internal-error"),re(typeof Ue=="boolean",e,"internal-error"),on(S,e.name),on(M,e.name),on(W,e.name),on(j,e.name),on(ae,e.name),on(ee,e.name);const v=new Tt({uid:le,auth:e,email:T,emailVerified:ve,displayName:w,isAnonymous:Ue,photoURL:M,phoneNumber:S,tenantId:W,stsTokenManager:p,createdAt:ae,lastLoginAt:ee});return Ee&&Array.isArray(Ee)&&(v.providerData=Ee.map(E=>Object.assign({},E))),j&&(v._redirectEventId=j),v}static async _fromIdTokenResponse(e,t,r=!1){const s=new gr;s.updateFromServerResponse(t);const o=new Tt({uid:t.localId,auth:e,stsTokenManager:s,isAnonymous:r});return await Pi(o),o}static async _fromGetAccountInfoResponse(e,t,r){const s=t.users[0];re(s.localId!==void 0,"internal-error");const o=s.providerUserInfo!==void 0?Cu(s.providerUserInfo):[],a=!(s.email&&s.passwordHash)&&!(o!=null&&o.length),u=new gr;u.updateFromIdToken(r);const l=new Tt({uid:s.localId,auth:e,stsTokenManager:u,isAnonymous:a}),d={uid:s.localId,displayName:s.displayName||null,photoURL:s.photoUrl||null,email:s.email||null,emailVerified:s.emailVerified||!1,phoneNumber:s.phoneNumber||null,tenantId:s.tenantId||null,providerData:o,metadata:new zo(s.createdAt,s.lastLoginAt),isAnonymous:!(s.email&&s.passwordHash)&&!(o!=null&&o.length)};return Object.assign(l,d),l}}/**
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
 */const zl=new Map;function Ut(n){Wt(n instanceof Function,"Expected a class definition");let e=zl.get(n);return e?(Wt(e instanceof n,"Instance stored in cache mismatched with class"),e):(e=new n,zl.set(n,e),e)}/**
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
 */class ku{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,t){this.storage[e]=t}async _get(e){const t=this.storage[e];return t===void 0?null:t}async _remove(e){delete this.storage[e]}_addListener(e,t){}_removeListener(e,t){}}ku.type="NONE";const Wl=ku;/**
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
 */function pi(n,e,t){return`firebase:${n}:${e}:${t}`}class _r{constructor(e,t,r){this.persistence=e,this.auth=t,this.userKey=r;const{config:s,name:o}=this.auth;this.fullUserKey=pi(this.userKey,s.apiKey,o),this.fullPersistenceKey=pi("persistence",s.apiKey,o),this.boundEventHandler=t._onStorageEvent.bind(t),this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const t=await Ri(this.auth,{idToken:e}).catch(()=>{});return t?Tt._fromGetAccountInfoResponse(this.auth,t,e):null}return Tt._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const t=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,t)return this.setCurrentUser(t)}delete(){this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}static async create(e,t,r="authUser"){if(!t.length)return new _r(Ut(Wl),e,r);const s=(await Promise.all(t.map(async d=>{if(await d._isAvailable())return d}))).filter(d=>d);let o=s[0]||Ut(Wl);const a=pi(r,e.config.apiKey,e.name);let u=null;for(const d of t)try{const m=await d._get(a);if(m){let w;if(typeof m=="string"){const T=await Ri(e,{idToken:m}).catch(()=>{});if(!T)break;w=await Tt._fromGetAccountInfoResponse(e,T,m)}else w=Tt._fromJSON(e,m);d!==o&&(u=w),o=d;break}}catch{}const l=s.filter(d=>d._shouldAllowMigration);return!o._shouldAllowMigration||!l.length?new _r(o,e,r):(o=l[0],u&&await o._set(a,u.toJSON()),await Promise.all(t.map(async d=>{if(d!==o)try{await d._remove(a)}catch{}})),new _r(o,e,r))}}/**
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
 */function Hl(n){const e=n.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(Ou(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(Nu(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(Lu(e))return"Blackberry";if(ju(e))return"Webos";if(Vu(e))return"Safari";if((e.includes("chrome/")||Du(e))&&!e.includes("edge/"))return"Chrome";if(Mu(e))return"Android";{const t=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,r=n.match(t);if((r==null?void 0:r.length)===2)return r[1]}return"Other"}function Nu(n=rt()){return/firefox\//i.test(n)}function Vu(n=rt()){const e=n.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function Du(n=rt()){return/crios\//i.test(n)}function Ou(n=rt()){return/iemobile/i.test(n)}function Mu(n=rt()){return/android/i.test(n)}function Lu(n=rt()){return/blackberry/i.test(n)}function ju(n=rt()){return/webos/i.test(n)}function _a(n=rt()){return/iphone|ipad|ipod/i.test(n)||/macintosh/i.test(n)&&/mobile/i.test(n)}function op(n=rt()){var e;return _a(n)&&!!(!((e=window.navigator)===null||e===void 0)&&e.standalone)}function ap(){return Ef()&&document.documentMode===10}function Fu(n=rt()){return _a(n)||Mu(n)||ju(n)||Lu(n)||/windows phone/i.test(n)||Ou(n)}/**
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
 */function Uu(n,e=[]){let t;switch(n){case"Browser":t=Hl(rt());break;case"Worker":t=`${Hl(rt())}-${n}`;break;default:t=n}const r=e.length?e.join(","):"FirebaseCore-web";return`${t}/JsCore/${Pr}/${r}`}/**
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
 */class lp{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,t){const r=o=>new Promise((a,u)=>{try{const l=e(o);a(l)}catch(l){u(l)}});r.onAbort=t,this.queue.push(r);const s=this.queue.length-1;return()=>{this.queue[s]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const t=[];try{for(const r of this.queue)await r(e),r.onAbort&&t.push(r.onAbort)}catch(r){t.reverse();for(const s of t)try{s()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:r==null?void 0:r.message})}}}/**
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
 */async function cp(n,e={}){return Cr(n,"GET","/v2/passwordPolicy",As(n,e))}/**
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
 */const up=6;class hp{constructor(e){var t,r,s,o;const a=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=(t=a.minPasswordLength)!==null&&t!==void 0?t:up,a.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=a.maxPasswordLength),a.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=a.containsLowercaseCharacter),a.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=a.containsUppercaseCharacter),a.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=a.containsNumericCharacter),a.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=a.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=(s=(r=e.allowedNonAlphanumericCharacters)===null||r===void 0?void 0:r.join(""))!==null&&s!==void 0?s:"",this.forceUpgradeOnSignin=(o=e.forceUpgradeOnSignin)!==null&&o!==void 0?o:!1,this.schemaVersion=e.schemaVersion}validatePassword(e){var t,r,s,o,a,u;const l={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,l),this.validatePasswordCharacterOptions(e,l),l.isValid&&(l.isValid=(t=l.meetsMinPasswordLength)!==null&&t!==void 0?t:!0),l.isValid&&(l.isValid=(r=l.meetsMaxPasswordLength)!==null&&r!==void 0?r:!0),l.isValid&&(l.isValid=(s=l.containsLowercaseLetter)!==null&&s!==void 0?s:!0),l.isValid&&(l.isValid=(o=l.containsUppercaseLetter)!==null&&o!==void 0?o:!0),l.isValid&&(l.isValid=(a=l.containsNumericCharacter)!==null&&a!==void 0?a:!0),l.isValid&&(l.isValid=(u=l.containsNonAlphanumericCharacter)!==null&&u!==void 0?u:!0),l}validatePasswordLengthOptions(e,t){const r=this.customStrengthOptions.minPasswordLength,s=this.customStrengthOptions.maxPasswordLength;r&&(t.meetsMinPasswordLength=e.length>=r),s&&(t.meetsMaxPasswordLength=e.length<=s)}validatePasswordCharacterOptions(e,t){this.updatePasswordCharacterOptionsStatuses(t,!1,!1,!1,!1);let r;for(let s=0;s<e.length;s++)r=e.charAt(s),this.updatePasswordCharacterOptionsStatuses(t,r>="a"&&r<="z",r>="A"&&r<="Z",r>="0"&&r<="9",this.allowedNonAlphanumericCharacters.includes(r))}updatePasswordCharacterOptionsStatuses(e,t,r,s,o){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=t)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=r)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=s)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=o))}}/**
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
 */class dp{constructor(e,t,r,s){this.app=e,this.heartbeatServiceProvider=t,this.appCheckServiceProvider=r,this.config=s,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new Gl(this),this.idTokenSubscription=new Gl(this),this.beforeStateQueue=new lp(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=xu,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=s.sdkClientVersion,this._persistenceManagerAvailable=new Promise(o=>this._resolvePersistenceManagerAvailable=o)}_initializeWithPersistence(e,t){return t&&(this._popupRedirectResolver=Ut(t)),this._initializationPromise=this.queue(async()=>{var r,s,o;if(!this._deleted&&(this.persistenceManager=await _r.create(this,e),(r=this._resolvePersistenceManagerAvailable)===null||r===void 0||r.call(this),!this._deleted)){if(!((s=this._popupRedirectResolver)===null||s===void 0)&&s._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}await this.initializeCurrentUser(t),this.lastNotifiedUid=((o=this.currentUser)===null||o===void 0?void 0:o.uid)||null,!this._deleted&&(this._isInitialized=!0)}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const t=await Ri(this,{idToken:e}),r=await Tt._fromGetAccountInfoResponse(this,t,e);await this.directlySetCurrentUser(r)}catch(t){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",t),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var t;if(gt(this.app)){const a=this.app.settings.authIdToken;return a?new Promise(u=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(a).then(u,u))}):this.directlySetCurrentUser(null)}const r=await this.assertedPersistence.getCurrentUser();let s=r,o=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const a=(t=this.redirectUser)===null||t===void 0?void 0:t._redirectEventId,u=s==null?void 0:s._redirectEventId,l=await this.tryRedirectSignIn(e);(!a||a===u)&&(l!=null&&l.user)&&(s=l.user,o=!0)}if(!s)return this.directlySetCurrentUser(null);if(!s._redirectEventId){if(o)try{await this.beforeStateQueue.runMiddleware(s)}catch(a){s=r,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(a))}return s?this.reloadAndSetCurrentUserOrClear(s):this.directlySetCurrentUser(null)}return re(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===s._redirectEventId?this.directlySetCurrentUser(s):this.reloadAndSetCurrentUserOrClear(s)}async tryRedirectSignIn(e){let t=null;try{t=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return t}async reloadAndSetCurrentUserOrClear(e){try{await Pi(e)}catch(t){if((t==null?void 0:t.code)!=="auth/network-request-failed")return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=Gm()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(gt(this.app))return Promise.reject(Bt(this));const t=e?Ge(e):null;return t&&re(t.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(t&&t._clone(this))}async _updateCurrentUser(e,t=!1){if(!this._deleted)return e&&re(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),t||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return gt(this.app)?Promise.reject(Bt(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return gt(this.app)?Promise.reject(Bt(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(Ut(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const t=this._getPasswordPolicyInternal();return t.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):t.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await cp(this),t=new hp(e);this.tenantId===null?this._projectPasswordPolicy=t:this._tenantPasswordPolicies[this.tenantId]=t}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new Is("auth","Firebase",e())}onAuthStateChanged(e,t,r){return this.registerStateListener(this.authStateSubscription,e,t,r)}beforeAuthStateChanged(e,t){return this.beforeStateQueue.pushCallback(e,t)}onIdTokenChanged(e,t,r){return this.registerStateListener(this.idTokenSubscription,e,t,r)}authStateReady(){return new Promise((e,t)=>{if(this.currentUser)e();else{const r=this.onAuthStateChanged(()=>{r(),e()},t)}})}async revokeAccessToken(e){if(this.currentUser){const t=await this.currentUser.getIdToken(),r={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:t};this.tenantId!=null&&(r.tenantId=this.tenantId),await ip(this,r)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)===null||e===void 0?void 0:e.toJSON()}}async _setRedirectUser(e,t){const r=await this.getOrInitRedirectPersistenceManager(t);return e===null?r.removeCurrentUser():r.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const t=e&&Ut(e)||this._popupRedirectResolver;re(t,this,"argument-error"),this.redirectPersistenceManager=await _r.create(this,[Ut(t._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var t,r;return this._isInitialized&&await this.queue(async()=>{}),((t=this._currentUser)===null||t===void 0?void 0:t._redirectEventId)===e?this._currentUser:((r=this.redirectUser)===null||r===void 0?void 0:r._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var e,t;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const r=(t=(e=this.currentUser)===null||e===void 0?void 0:e.uid)!==null&&t!==void 0?t:null;this.lastNotifiedUid!==r&&(this.lastNotifiedUid=r,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,t,r,s){if(this._deleted)return()=>{};const o=typeof t=="function"?t:t.next.bind(t);let a=!1;const u=this._isInitialized?Promise.resolve():this._initializationPromise;if(re(u,this,"internal-error"),u.then(()=>{a||o(this.currentUser)}),typeof t=="function"){const l=e.addObserver(t,r,s);return()=>{a=!0,l()}}else{const l=e.addObserver(t);return()=>{a=!0,l()}}}async directlySetCurrentUser(e){this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,e?await this.assertedPersistence.setCurrentUser(e):await this.assertedPersistence.removeCurrentUser()}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return re(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=Uu(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var e;const t={"X-Client-Version":this.clientVersion};this.app.options.appId&&(t["X-Firebase-gmpid"]=this.app.options.appId);const r=await((e=this.heartbeatServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getHeartbeatsHeader());r&&(t["X-Firebase-Client"]=r);const s=await this._getAppCheckToken();return s&&(t["X-Firebase-AppCheck"]=s),t}async _getAppCheckToken(){var e;if(gt(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const t=await((e=this.appCheckServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getToken());return t!=null&&t.error&&zm(`Error while retrieving App Check token: ${t.error}`),t==null?void 0:t.token}}function Ss(n){return Ge(n)}class Gl{constructor(e){this.auth=e,this.observer=null,this.addObserver=Cf(t=>this.observer=t)}get next(){return re(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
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
 */function _p(n,e){const t=ha(n,"auth");if(t.isInitialized()){const s=t.getImmediate(),o=t.getOptions();if(Un(o,e??{}))return s;zt(s,"already-initialized")}return t.initialize({options:e})}function yp(n,e){const t=(e==null?void 0:e.persistence)||[],r=(Array.isArray(t)?t:[t]).map(Ut);e!=null&&e.errorMap&&n._updateErrorMap(e.errorMap),n._initializeWithPersistence(r,e==null?void 0:e.popupRedirectResolver)}function vp(n,e,t){const r=Ss(n);re(/^https?:\/\//.test(e),r,"invalid-emulator-scheme");const s=!1,o=Bu(e),{host:a,port:u}=wp(e),l=u===null?"":`:${u}`,d={url:`${o}//${a}${l}/`},m=Object.freeze({host:a,port:u,protocol:o.replace(":",""),options:Object.freeze({disableWarnings:s})});if(!r._canInitEmulator){re(r.config.emulator&&r.emulatorConfig,r,"emulator-config-failed"),re(Un(d,r.config.emulator)&&Un(m,r.emulatorConfig),r,"emulator-config-failed");return}r.config.emulator=d,r.emulatorConfig=m,r.settings.appVerificationDisabledForTesting=!0,Rr(a)?(gu(`${o}//${a}${l}`),_u("Auth",!0)):Tp()}function Bu(n){const e=n.indexOf(":");return e<0?"":n.substr(0,e+1)}function wp(n){const e=Bu(n),t=/(\/\/)?([^?#/]+)/.exec(n.substr(e.length));if(!t)return{host:"",port:null};const r=t[2].split("@").pop()||"",s=/^(\[[^\]]+\])(:|$)/.exec(r);if(s){const o=s[1];return{host:o,port:Kl(r.substr(o.length+1))}}else{const[o,a]=r.split(":");return{host:o,port:Kl(a)}}}function Kl(n){if(!n)return null;const e=Number(n);return isNaN(e)?null:e}function Tp(){function n(){const e=document.createElement("p"),t=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",t.position="fixed",t.width="100%",t.backgroundColor="#ffffff",t.border=".1em solid #000000",t.color="#b50000",t.bottom="0px",t.left="0px",t.margin="0px",t.zIndex="10000",t.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",n):n())}/**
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
 */class $u{constructor(e,t){this.providerId=e,this.signInMethod=t}toJSON(){return Ft("not implemented")}_getIdTokenResponse(e){return Ft("not implemented")}_linkToIdToken(e,t){return Ft("not implemented")}_getReauthenticationResolver(e){return Ft("not implemented")}}/**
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
 */async function yr(n,e){return pa(n,"POST","/v1/accounts:signInWithIdp",As(n,e))}/**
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
 */const Ep="http://localhost";class $n extends $u{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){const t=new $n(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(t.idToken=e.idToken),e.accessToken&&(t.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(t.nonce=e.nonce),e.pendingToken&&(t.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(t.accessToken=e.oauthToken,t.secret=e.oauthTokenSecret):zt("argument-error"),t}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e,{providerId:r,signInMethod:s}=t,o=da(t,["providerId","signInMethod"]);if(!r||!s)return null;const a=new $n(r,s);return a.idToken=o.idToken||void 0,a.accessToken=o.accessToken||void 0,a.secret=o.secret,a.nonce=o.nonce,a.pendingToken=o.pendingToken||null,a}_getIdTokenResponse(e){const t=this.buildRequest();return yr(e,t)}_linkToIdToken(e,t){const r=this.buildRequest();return r.idToken=t,yr(e,r)}_getReauthenticationResolver(e){const t=this.buildRequest();return t.autoCreate=!1,yr(e,t)}buildRequest(){const e={requestUri:Ep,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{const t={};this.idToken&&(t.id_token=this.idToken),this.accessToken&&(t.access_token=this.accessToken),this.secret&&(t.oauth_token_secret=this.secret),t.providerId=this.providerId,this.nonce&&!this.pendingToken&&(t.nonce=this.nonce),e.postBody=bs(t)}return e}}/**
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
 */class qu{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}}/**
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
 */class Rs extends qu{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}}/**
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
 */class an extends Rs{constructor(){super("facebook.com")}static credential(e){return $n._fromParams({providerId:an.PROVIDER_ID,signInMethod:an.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return an.credentialFromTaggedObject(e)}static credentialFromError(e){return an.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return an.credential(e.oauthAccessToken)}catch{return null}}}an.FACEBOOK_SIGN_IN_METHOD="facebook.com";an.PROVIDER_ID="facebook.com";/**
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
 */class ln extends Rs{constructor(){super("google.com"),this.addScope("profile")}static credential(e,t){return $n._fromParams({providerId:ln.PROVIDER_ID,signInMethod:ln.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:t})}static credentialFromResult(e){return ln.credentialFromTaggedObject(e)}static credentialFromError(e){return ln.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthIdToken:t,oauthAccessToken:r}=e;if(!t&&!r)return null;try{return ln.credential(t,r)}catch{return null}}}ln.GOOGLE_SIGN_IN_METHOD="google.com";ln.PROVIDER_ID="google.com";/**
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
 */class cn extends Rs{constructor(){super("github.com")}static credential(e){return $n._fromParams({providerId:cn.PROVIDER_ID,signInMethod:cn.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return cn.credentialFromTaggedObject(e)}static credentialFromError(e){return cn.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return cn.credential(e.oauthAccessToken)}catch{return null}}}cn.GITHUB_SIGN_IN_METHOD="github.com";cn.PROVIDER_ID="github.com";/**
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
 */class un extends Rs{constructor(){super("twitter.com")}static credential(e,t){return $n._fromParams({providerId:un.PROVIDER_ID,signInMethod:un.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:t})}static credentialFromResult(e){return un.credentialFromTaggedObject(e)}static credentialFromError(e){return un.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthAccessToken:t,oauthTokenSecret:r}=e;if(!t||!r)return null;try{return un.credential(t,r)}catch{return null}}}un.TWITTER_SIGN_IN_METHOD="twitter.com";un.PROVIDER_ID="twitter.com";/**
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
 */async function Ip(n,e){return pa(n,"POST","/v1/accounts:signUp",As(n,e))}/**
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
 */class Ht{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,t,r,s=!1){const o=await Tt._fromIdTokenResponse(e,r,s),a=Ql(r);return new Ht({user:o,providerId:a,_tokenResponse:r,operationType:t})}static async _forOperation(e,t,r){await e._updateTokensIfNecessary(r,!0);const s=Ql(r);return new Ht({user:e,providerId:s,_tokenResponse:r,operationType:t})}}function Ql(n){return n.providerId?n.providerId:"phoneNumber"in n?"phone":null}/**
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
 */async function bp(n){var e;if(gt(n.app))return Promise.reject(Bt(n));const t=Ss(n);if(await t._initializationPromise,!((e=t.currentUser)===null||e===void 0)&&e.isAnonymous)return new Ht({user:t.currentUser,providerId:null,operationType:"signIn"});const r=await Ip(t,{returnSecureToken:!0}),s=await Ht._fromIdTokenResponse(t,"signIn",r,!0);return await t._updateCurrentUser(s.user),s}/**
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
 */class Ci extends Qt{constructor(e,t,r,s){var o;super(t.code,t.message),this.operationType=r,this.user=s,Object.setPrototypeOf(this,Ci.prototype),this.customData={appName:e.name,tenantId:(o=e.tenantId)!==null&&o!==void 0?o:void 0,_serverResponse:t.customData._serverResponse,operationType:r}}static _fromErrorAndOperation(e,t,r,s){return new Ci(e,t,r,s)}}function zu(n,e,t,r){return(e==="reauthenticate"?t._getReauthenticationResolver(n):t._getIdTokenResponse(n)).catch(o=>{throw o.code==="auth/multi-factor-auth-required"?Ci._fromErrorAndOperation(n,o,e,r):o})}async function xp(n,e,t=!1){const r=await ps(n,e._linkToIdToken(n.auth,await n.getIdToken()),t);return Ht._forOperation(n,"link",r)}/**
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
 */async function Ap(n,e,t=!1){const{auth:r}=n;if(gt(r.app))return Promise.reject(Bt(r));const s="reauthenticate";try{const o=await ps(n,zu(r,s,e,n),t);re(o.idToken,r,"internal-error");const a=ga(o.idToken);re(a,r,"internal-error");const{sub:u}=a;return re(n.uid===u,r,"user-mismatch"),Ht._forOperation(n,s,o)}catch(o){throw(o==null?void 0:o.code)==="auth/user-not-found"&&zt(r,"user-mismatch"),o}}/**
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
 */async function Sp(n,e,t=!1){if(gt(n.app))return Promise.reject(Bt(n));const r="signIn",s=await zu(n,r,e),o=await Ht._fromIdTokenResponse(n,r,s);return t||await n._updateCurrentUser(o.user),o}/**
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
 */async function Rp(n,e){return pa(n,"POST","/v1/accounts:signInWithCustomToken",As(n,e))}/**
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
 */async function Pp(n,e){if(gt(n.app))return Promise.reject(Bt(n));const t=Ss(n),r=await Rp(t,{token:e,returnSecureToken:!0}),s=await Ht._fromIdTokenResponse(t,"signIn",r);return await t._updateCurrentUser(s.user),s}/**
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
 */function Cp(n,e){return Ge(n).setPersistence(e)}function kp(n,e,t,r){return Ge(n).onIdTokenChanged(e,t,r)}function Np(n,e,t){return Ge(n).beforeAuthStateChanged(e,t)}function Vp(n,e,t,r){return Ge(n).onAuthStateChanged(e,t,r)}const ki="__sak";/**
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
 */class Wu{constructor(e,t){this.storageRetriever=e,this.type=t}_isAvailable(){try{return this.storage?(this.storage.setItem(ki,"1"),this.storage.removeItem(ki),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,t){return this.storage.setItem(e,JSON.stringify(t)),Promise.resolve()}_get(e){const t=this.storage.getItem(e);return Promise.resolve(t?JSON.parse(t):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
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
 */const Dp=1e3,Op=10;class Hu extends Wu{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,t)=>this.onStorageEvent(e,t),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=Fu(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const t of Object.keys(this.listeners)){const r=this.storage.getItem(t),s=this.localCache[t];r!==s&&e(t,s,r)}}onStorageEvent(e,t=!1){if(!e.key){this.forAllChangedKeys((a,u,l)=>{this.notifyListeners(a,l)});return}const r=e.key;t?this.detachListener():this.stopPolling();const s=()=>{const a=this.storage.getItem(r);!t&&this.localCache[r]===a||this.notifyListeners(r,a)},o=this.storage.getItem(r);ap()&&o!==e.newValue&&e.newValue!==e.oldValue?setTimeout(s,Op):s()}notifyListeners(e,t){this.localCache[e]=t;const r=this.listeners[e];if(r)for(const s of Array.from(r))s(t&&JSON.parse(t))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,t,r)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:t,newValue:r}),!0)})},Dp)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,t){await super._set(e,t),this.localCache[e]=JSON.stringify(t)}async _get(e){const t=await super._get(e);return this.localCache[e]=JSON.stringify(t),t}async _remove(e){await super._remove(e),delete this.localCache[e]}}Hu.type="LOCAL";const Gu=Hu;/**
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
 */class Ku extends Wu{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,t){}_removeListener(e,t){}}Ku.type="SESSION";const Qu=Ku;/**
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
 */class Ki{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const t=this.receivers.find(s=>s.isListeningto(e));if(t)return t;const r=new Ki(e);return this.receivers.push(r),r}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const t=e,{eventId:r,eventType:s,data:o}=t.data,a=this.handlersMap[s];if(!(a!=null&&a.size))return;t.ports[0].postMessage({status:"ack",eventId:r,eventType:s});const u=Array.from(a).map(async d=>d(t.origin,o)),l=await Mp(u);t.ports[0].postMessage({status:"done",eventId:r,eventType:s,response:l})}_subscribe(e,t){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(t)}_unsubscribe(e,t){this.handlersMap[e]&&t&&this.handlersMap[e].delete(t),(!t||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}Ki.receivers=[];/**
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
 */class Lp{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,t,r=50){const s=typeof MessageChannel<"u"?new MessageChannel:null;if(!s)throw new Error("connection_unavailable");let o,a;return new Promise((u,l)=>{const d=va("",20);s.port1.start();const m=setTimeout(()=>{l(new Error("unsupported_event"))},r);a={messageChannel:s,onMessage(w){const T=w;if(T.data.eventId===d)switch(T.data.status){case"ack":clearTimeout(m),o=setTimeout(()=>{l(new Error("timeout"))},3e3);break;case"done":clearTimeout(o),u(T.data.response);break;default:clearTimeout(m),clearTimeout(o),l(new Error("invalid_response"));break}}},this.handlers.add(a),s.port1.addEventListener("message",a.onMessage),this.target.postMessage({eventType:e,eventId:d,data:t},[s.port2])}).finally(()=>{a&&this.removeMessageHandler(a)})}}/**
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
 */function Pt(){return window}function jp(n){Pt().location.href=n}/**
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
 */function Ju(){return typeof Pt().WorkerGlobalScope<"u"&&typeof Pt().importScripts=="function"}async function Fp(){if(!(navigator!=null&&navigator.serviceWorker))return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function Up(){var n;return((n=navigator==null?void 0:navigator.serviceWorker)===null||n===void 0?void 0:n.controller)||null}function Bp(){return Ju()?self:null}/**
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
 */const Xu="firebaseLocalStorageDb",$p=1,Ni="firebaseLocalStorage",Yu="fbase_key";class Ps{constructor(e){this.request=e}toPromise(){return new Promise((e,t)=>{this.request.addEventListener("success",()=>{e(this.request.result)}),this.request.addEventListener("error",()=>{t(this.request.error)})})}}function Qi(n,e){return n.transaction([Ni],e?"readwrite":"readonly").objectStore(Ni)}function qp(){const n=indexedDB.deleteDatabase(Xu);return new Ps(n).toPromise()}function Wo(){const n=indexedDB.open(Xu,$p);return new Promise((e,t)=>{n.addEventListener("error",()=>{t(n.error)}),n.addEventListener("upgradeneeded",()=>{const r=n.result;try{r.createObjectStore(Ni,{keyPath:Yu})}catch(s){t(s)}}),n.addEventListener("success",async()=>{const r=n.result;r.objectStoreNames.contains(Ni)?e(r):(r.close(),await qp(),e(await Wo()))})})}async function Jl(n,e,t){const r=Qi(n,!0).put({[Yu]:e,value:t});return new Ps(r).toPromise()}async function zp(n,e){const t=Qi(n,!1).get(e),r=await new Ps(t).toPromise();return r===void 0?null:r.value}function Xl(n,e){const t=Qi(n,!0).delete(e);return new Ps(t).toPromise()}const Wp=800,Hp=3;class Zu{constructor(){this.type="LOCAL",this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.pendingWrites=0,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){return this.db?this.db:(this.db=await Wo(),this.db)}async _withRetries(e){let t=0;for(;;)try{const r=await this._openDb();return await e(r)}catch(r){if(t++>Hp)throw r;this.db&&(this.db.close(),this.db=void 0)}}async initializeServiceWorkerMessaging(){return Ju()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=Ki._getInstance(Bp()),this.receiver._subscribe("keyChanged",async(e,t)=>({keyProcessed:(await this._poll()).includes(t.key)})),this.receiver._subscribe("ping",async(e,t)=>["keyChanged"])}async initializeSender(){var e,t;if(this.activeServiceWorker=await Fp(),!this.activeServiceWorker)return;this.sender=new Lp(this.activeServiceWorker);const r=await this.sender._send("ping",{},800);r&&!((e=r[0])===null||e===void 0)&&e.fulfilled&&!((t=r[0])===null||t===void 0)&&t.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||Up()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){try{if(!indexedDB)return!1;const e=await Wo();return await Jl(e,ki,"1"),await Xl(e,ki),!0}catch{}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,t){return this._withPendingWrite(async()=>(await this._withRetries(r=>Jl(r,e,t)),this.localCache[e]=t,this.notifyServiceWorker(e)))}async _get(e){const t=await this._withRetries(r=>zp(r,e));return this.localCache[e]=t,t}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(t=>Xl(t,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){const e=await this._withRetries(s=>{const o=Qi(s,!1).getAll();return new Ps(o).toPromise()});if(!e)return[];if(this.pendingWrites!==0)return[];const t=[],r=new Set;if(e.length!==0)for(const{fbase_key:s,value:o}of e)r.add(s),JSON.stringify(this.localCache[s])!==JSON.stringify(o)&&(this.notifyListeners(s,o),t.push(s));for(const s of Object.keys(this.localCache))this.localCache[s]&&!r.has(s)&&(this.notifyListeners(s,null),t.push(s));return t}notifyListeners(e,t){this.localCache[e]=t;const r=this.listeners[e];if(r)for(const s of Array.from(r))s(t)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),Wp)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,t){Object.keys(this.listeners).length===0&&this.startPolling(),this.listeners[e]||(this.listeners[e]=new Set,this._get(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&this.stopPolling()}}Zu.type="LOCAL";const Gp=Zu;new xs(3e4,6e4);/**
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
 */function Kp(n,e){return e?Ut(e):(re(n._popupRedirectResolver,n,"argument-error"),n._popupRedirectResolver)}/**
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
 */class wa extends $u{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return yr(e,this._buildIdpRequest())}_linkToIdToken(e,t){return yr(e,this._buildIdpRequest(t))}_getReauthenticationResolver(e){return yr(e,this._buildIdpRequest())}_buildIdpRequest(e){const t={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(t.idToken=e),t}}function Qp(n){return Sp(n.auth,new wa(n),n.bypassAuthState)}function Jp(n){const{auth:e,user:t}=n;return re(t,e,"internal-error"),Ap(t,new wa(n),n.bypassAuthState)}async function Xp(n){const{auth:e,user:t}=n;return re(t,e,"internal-error"),xp(t,new wa(n),n.bypassAuthState)}/**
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
 */class eh{constructor(e,t,r,s,o=!1){this.auth=e,this.resolver=r,this.user=s,this.bypassAuthState=o,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(t)?t:[t]}execute(){return new Promise(async(e,t)=>{this.pendingPromise={resolve:e,reject:t};try{this.eventManager=await this.resolver._initialize(this.auth),await this.onExecution(),this.eventManager.registerConsumer(this)}catch(r){this.reject(r)}})}async onAuthEvent(e){const{urlResponse:t,sessionId:r,postBody:s,tenantId:o,error:a,type:u}=e;if(a){this.reject(a);return}const l={auth:this.auth,requestUri:t,sessionId:r,tenantId:o||void 0,postBody:s||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(u)(l))}catch(d){this.reject(d)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return Qp;case"linkViaPopup":case"linkViaRedirect":return Xp;case"reauthViaPopup":case"reauthViaRedirect":return Jp;default:zt(this.auth,"internal-error")}}resolve(e){Wt(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){Wt(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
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
 */const Yp=new xs(2e3,1e4);class fr extends eh{constructor(e,t,r,s,o){super(e,t,s,o),this.provider=r,this.authWindow=null,this.pollId=null,fr.currentPopupAction&&fr.currentPopupAction.cancel(),fr.currentPopupAction=this}async executeNotNull(){const e=await this.execute();return re(e,this.auth,"internal-error"),e}async onExecution(){Wt(this.filter.length===1,"Popup operations only handle one event");const e=va();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(t=>{this.reject(t)}),this.resolver._isIframeWebStorageSupported(this.auth,t=>{t||this.reject(Rt(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var e;return((e=this.authWindow)===null||e===void 0?void 0:e.associatedEvent)||null}cancel(){this.reject(Rt(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,fr.currentPopupAction=null}pollUserCancellation(){const e=()=>{var t,r;if(!((r=(t=this.authWindow)===null||t===void 0?void 0:t.window)===null||r===void 0)&&r.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(Rt(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,Yp.get())};e()}}fr.currentPopupAction=null;/**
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
 */const Zp="pendingRedirect",gi=new Map;class eg extends eh{constructor(e,t,r=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],t,void 0,r),this.eventId=null}async execute(){let e=gi.get(this.auth._key());if(!e){try{const r=await tg(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(r)}catch(t){e=()=>Promise.reject(t)}gi.set(this.auth._key(),e)}return this.bypassAuthState||gi.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){const t=await this.auth._redirectUserForId(e.eventId);if(t)return this.user=t,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function tg(n,e){const t=sg(e),r=rg(n);if(!await r._isAvailable())return!1;const s=await r._get(t)==="true";return await r._remove(t),s}function ng(n,e){gi.set(n._key(),e)}function rg(n){return Ut(n._redirectPersistence)}function sg(n){return pi(Zp,n.config.apiKey,n.name)}async function ig(n,e,t=!1){if(gt(n.app))return Promise.reject(Bt(n));const r=Ss(n),s=Kp(r,e),a=await new eg(r,s,t).execute();return a&&!t&&(delete a.user._redirectEventId,await r._persistUserIfCurrent(a.user),await r._setRedirectUser(null,e)),a}/**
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
 */const og=600*1e3;class ag{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let t=!1;return this.consumers.forEach(r=>{this.isEventForConsumer(e,r)&&(t=!0,this.sendToConsumer(e,r),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!lg(e)||(this.hasHandledPotentialRedirect=!0,t||(this.queuedRedirectEvent=e,t=!0)),t}sendToConsumer(e,t){var r;if(e.error&&!th(e)){const s=((r=e.error.code)===null||r===void 0?void 0:r.split("auth/")[1])||"internal-error";t.onError(Rt(this.auth,s))}else t.onAuthEvent(e)}isEventForConsumer(e,t){const r=t.eventId===null||!!e.eventId&&e.eventId===t.eventId;return t.filter.includes(e.type)&&r}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=og&&this.cachedEventUids.clear(),this.cachedEventUids.has(Yl(e))}saveEventToCache(e){this.cachedEventUids.add(Yl(e)),this.lastProcessedEventTime=Date.now()}}function Yl(n){return[n.type,n.eventId,n.sessionId,n.tenantId].filter(e=>e).join("-")}function th({type:n,error:e}){return n==="unknown"&&(e==null?void 0:e.code)==="auth/no-auth-event"}function lg(n){switch(n.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return th(n);default:return!1}}/**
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
 */async function cg(n,e={}){return Cr(n,"GET","/v1/projects",e)}/**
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
 */const ug=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,hg=/^https?/;async function dg(n){if(n.config.emulator)return;const{authorizedDomains:e}=await cg(n);for(const t of e)try{if(fg(t))return}catch{}zt(n,"unauthorized-domain")}function fg(n){const e=qo(),{protocol:t,hostname:r}=new URL(e);if(n.startsWith("chrome-extension://")){const a=new URL(n);return a.hostname===""&&r===""?t==="chrome-extension:"&&n.replace("chrome-extension://","")===e.replace("chrome-extension://",""):t==="chrome-extension:"&&a.hostname===r}if(!hg.test(t))return!1;if(ug.test(n))return r===n;const s=n.replace(/\./g,"\\.");return new RegExp("^(.+\\."+s+"|"+s+")$","i").test(r)}/**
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
 */const mg=new xs(3e4,6e4);function Zl(){const n=Pt().___jsl;if(n!=null&&n.H){for(const e of Object.keys(n.H))if(n.H[e].r=n.H[e].r||[],n.H[e].L=n.H[e].L||[],n.H[e].r=[...n.H[e].L],n.CP)for(let t=0;t<n.CP.length;t++)n.CP[t]=null}}function pg(n){return new Promise((e,t)=>{var r,s,o;function a(){Zl(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{Zl(),t(Rt(n,"network-request-failed"))},timeout:mg.get()})}if(!((s=(r=Pt().gapi)===null||r===void 0?void 0:r.iframes)===null||s===void 0)&&s.Iframe)e(gapi.iframes.getContext());else if(!((o=Pt().gapi)===null||o===void 0)&&o.load)a();else{const u=gp("iframefcb");return Pt()[u]=()=>{gapi.load?a():t(Rt(n,"network-request-failed"))},mp(`${pp()}?onload=${u}`).catch(l=>t(l))}}).catch(e=>{throw _i=null,e})}let _i=null;function gg(n){return _i=_i||pg(n),_i}/**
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
 */const _g=new xs(5e3,15e3),yg="__/auth/iframe",vg="emulator/auth/iframe",wg={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},Tg=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function Eg(n){const e=n.config;re(e.authDomain,n,"auth-domain-config-required");const t=e.emulator?ma(e,vg):`https://${n.config.authDomain}/${yg}`,r={apiKey:e.apiKey,appName:n.name,v:Pr},s=Tg.get(n.config.apiHost);s&&(r.eid=s);const o=n._getFrameworks();return o.length&&(r.fw=o.join(",")),`${t}?${bs(r).slice(1)}`}async function Ig(n){const e=await gg(n),t=Pt().gapi;return re(t,n,"internal-error"),e.open({where:document.body,url:Eg(n),messageHandlersFilter:t.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:wg,dontclear:!0},r=>new Promise(async(s,o)=>{await r.restyle({setHideOnLeave:!1});const a=Rt(n,"network-request-failed"),u=Pt().setTimeout(()=>{o(a)},_g.get());function l(){Pt().clearTimeout(u),s(r)}r.ping(l).then(l,()=>{o(a)})}))}/**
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
 */const bg={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},xg=500,Ag=600,Sg="_blank",Rg="http://localhost";class ec{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function Pg(n,e,t,r=xg,s=Ag){const o=Math.max((window.screen.availHeight-s)/2,0).toString(),a=Math.max((window.screen.availWidth-r)/2,0).toString();let u="";const l=Object.assign(Object.assign({},bg),{width:r.toString(),height:s.toString(),top:o,left:a}),d=rt().toLowerCase();t&&(u=Du(d)?Sg:t),Nu(d)&&(e=e||Rg,l.scrollbars="yes");const m=Object.entries(l).reduce((T,[S,M])=>`${T}${S}=${M},`,"");if(op(d)&&u!=="_self")return Cg(e||"",u),new ec(null);const w=window.open(e||"",u,m);re(w,n,"popup-blocked");try{w.focus()}catch{}return new ec(w)}function Cg(n,e){const t=document.createElement("a");t.href=n,t.target=e;const r=document.createEvent("MouseEvent");r.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),t.dispatchEvent(r)}/**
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
 */const kg="__/auth/handler",Ng="emulator/auth/handler",Vg=encodeURIComponent("fac");async function tc(n,e,t,r,s,o){re(n.config.authDomain,n,"auth-domain-config-required"),re(n.config.apiKey,n,"invalid-api-key");const a={apiKey:n.config.apiKey,appName:n.name,authType:t,redirectUrl:r,v:Pr,eventId:s};if(e instanceof qu){e.setDefaultLanguage(n.languageCode),a.providerId=e.providerId||"",Pf(e.getCustomParameters())||(a.customParameters=JSON.stringify(e.getCustomParameters()));for(const[m,w]of Object.entries({}))a[m]=w}if(e instanceof Rs){const m=e.getScopes().filter(w=>w!=="");m.length>0&&(a.scopes=m.join(","))}n.tenantId&&(a.tid=n.tenantId);const u=a;for(const m of Object.keys(u))u[m]===void 0&&delete u[m];const l=await n._getAppCheckToken(),d=l?`#${Vg}=${encodeURIComponent(l)}`:"";return`${Dg(n)}?${bs(u).slice(1)}${d}`}function Dg({config:n}){return n.emulator?ma(n,Ng):`https://${n.authDomain}/${kg}`}/**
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
 */const Ro="webStorageSupport";class Og{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=Qu,this._completeRedirectFn=ig,this._overrideRedirectResult=ng}async _openPopup(e,t,r,s){var o;Wt((o=this.eventManagers[e._key()])===null||o===void 0?void 0:o.manager,"_initialize() not called before _openPopup()");const a=await tc(e,t,r,qo(),s);return Pg(e,a,va())}async _openRedirect(e,t,r,s){await this._originValidation(e);const o=await tc(e,t,r,qo(),s);return jp(o),new Promise(()=>{})}_initialize(e){const t=e._key();if(this.eventManagers[t]){const{manager:s,promise:o}=this.eventManagers[t];return s?Promise.resolve(s):(Wt(o,"If manager is not set, promise should be"),o)}const r=this.initAndGetManager(e);return this.eventManagers[t]={promise:r},r.catch(()=>{delete this.eventManagers[t]}),r}async initAndGetManager(e){const t=await Ig(e),r=new ag(e);return t.register("authEvent",s=>(re(s==null?void 0:s.authEvent,e,"invalid-auth-event"),{status:r.onEvent(s.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:r},this.iframes[e._key()]=t,r}_isIframeWebStorageSupported(e,t){this.iframes[e._key()].send(Ro,{type:Ro},s=>{var o;const a=(o=s==null?void 0:s[0])===null||o===void 0?void 0:o[Ro];a!==void 0&&t(!!a),zt(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){const t=e._key();return this.originValidationPromises[t]||(this.originValidationPromises[t]=dg(e)),this.originValidationPromises[t]}get _shouldInitProactively(){return Fu()||Vu()||_a()}}const Mg=Og;var nc="@firebase/auth",rc="1.10.8";/**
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
 */function jg(n){switch(n){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function Fg(n){Er(new Bn("auth",(e,{options:t})=>{const r=e.getProvider("app").getImmediate(),s=e.getProvider("heartbeat"),o=e.getProvider("app-check-internal"),{apiKey:a,authDomain:u}=r.options;re(a&&!a.includes(":"),"invalid-api-key",{appName:r.name});const l={apiKey:a,authDomain:u,clientPlatform:n,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:Uu(n)},d=new dp(r,s,o,l);return yp(d,t),d},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,r)=>{e.getProvider("auth-internal").initialize()})),Er(new Bn("auth-internal",e=>{const t=Ss(e.getProvider("auth").getImmediate());return(r=>new Lg(r))(t)},"PRIVATE").setInstantiationMode("EXPLICIT")),mn(nc,rc,jg(n)),mn(nc,rc,"esm2017")}/**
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
 */const Ug=300,Bg=pu("authIdTokenMaxAge")||Ug;let sc=null;const $g=n=>async e=>{const t=e&&await e.getIdTokenResult(),r=t&&(new Date().getTime()-Date.parse(t.issuedAtTime))/1e3;if(r&&r>Bg)return;const s=t==null?void 0:t.token;sc!==s&&(sc=s,await fetch(n,{method:s?"POST":"DELETE",headers:s?{Authorization:`Bearer ${s}`}:{}}))};function qg(n=Tu()){const e=ha(n,"auth");if(e.isInitialized())return e.getImmediate();const t=_p(n,{popupRedirectResolver:Mg,persistence:[Gp,Gu,Qu]}),r=pu("authTokenSyncURL");if(r&&typeof isSecureContext=="boolean"&&isSecureContext){const o=new URL(r,location.origin);if(location.origin===o.origin){const a=$g(o.toString());Np(t,a,()=>a(t.currentUser)),kp(t,u=>a(u))}}const s=fu("auth");return s&&vp(t,`http://${s}`),t}function zg(){var n,e;return(e=(n=document.getElementsByTagName("head"))===null||n===void 0?void 0:n[0])!==null&&e!==void 0?e:document}fp({loadJS(n){return new Promise((e,t)=>{const r=document.createElement("script");r.setAttribute("src",n),r.onload=e,r.onerror=s=>{const o=Rt("internal-error");o.customData=s,t(o)},r.type="text/javascript",r.charset="UTF-8",zg().appendChild(r)})},gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});Fg("Browser");var ic=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};/** @license
Copyright The Closure Library Authors.
SPDX-License-Identifier: Apache-2.0
*/var pn,nh;(function(){var n;/** @license

 Copyright The Closure Library Authors.
 SPDX-License-Identifier: Apache-2.0
*/function e(I,p){function v(){}v.prototype=p.prototype,I.D=p.prototype,I.prototype=new v,I.prototype.constructor=I,I.C=function(E,b,A){for(var y=Array(arguments.length-2),st=2;st<arguments.length;st++)y[st-2]=arguments[st];return p.prototype[b].apply(E,y)}}function t(){this.blockSize=-1}function r(){this.blockSize=-1,this.blockSize=64,this.g=Array(4),this.B=Array(this.blockSize),this.o=this.h=0,this.s()}e(r,t),r.prototype.s=function(){this.g[0]=1732584193,this.g[1]=4023233417,this.g[2]=2562383102,this.g[3]=271733878,this.o=this.h=0};function s(I,p,v){v||(v=0);var E=Array(16);if(typeof p=="string")for(var b=0;16>b;++b)E[b]=p.charCodeAt(v++)|p.charCodeAt(v++)<<8|p.charCodeAt(v++)<<16|p.charCodeAt(v++)<<24;else for(b=0;16>b;++b)E[b]=p[v++]|p[v++]<<8|p[v++]<<16|p[v++]<<24;p=I.g[0],v=I.g[1],b=I.g[2];var A=I.g[3],y=p+(A^v&(b^A))+E[0]+3614090360&4294967295;p=v+(y<<7&4294967295|y>>>25),y=A+(b^p&(v^b))+E[1]+3905402710&4294967295,A=p+(y<<12&4294967295|y>>>20),y=b+(v^A&(p^v))+E[2]+606105819&4294967295,b=A+(y<<17&4294967295|y>>>15),y=v+(p^b&(A^p))+E[3]+3250441966&4294967295,v=b+(y<<22&4294967295|y>>>10),y=p+(A^v&(b^A))+E[4]+4118548399&4294967295,p=v+(y<<7&4294967295|y>>>25),y=A+(b^p&(v^b))+E[5]+1200080426&4294967295,A=p+(y<<12&4294967295|y>>>20),y=b+(v^A&(p^v))+E[6]+2821735955&4294967295,b=A+(y<<17&4294967295|y>>>15),y=v+(p^b&(A^p))+E[7]+4249261313&4294967295,v=b+(y<<22&4294967295|y>>>10),y=p+(A^v&(b^A))+E[8]+1770035416&4294967295,p=v+(y<<7&4294967295|y>>>25),y=A+(b^p&(v^b))+E[9]+2336552879&4294967295,A=p+(y<<12&4294967295|y>>>20),y=b+(v^A&(p^v))+E[10]+4294925233&4294967295,b=A+(y<<17&4294967295|y>>>15),y=v+(p^b&(A^p))+E[11]+2304563134&4294967295,v=b+(y<<22&4294967295|y>>>10),y=p+(A^v&(b^A))+E[12]+1804603682&4294967295,p=v+(y<<7&4294967295|y>>>25),y=A+(b^p&(v^b))+E[13]+4254626195&4294967295,A=p+(y<<12&4294967295|y>>>20),y=b+(v^A&(p^v))+E[14]+2792965006&4294967295,b=A+(y<<17&4294967295|y>>>15),y=v+(p^b&(A^p))+E[15]+1236535329&4294967295,v=b+(y<<22&4294967295|y>>>10),y=p+(b^A&(v^b))+E[1]+4129170786&4294967295,p=v+(y<<5&4294967295|y>>>27),y=A+(v^b&(p^v))+E[6]+3225465664&4294967295,A=p+(y<<9&4294967295|y>>>23),y=b+(p^v&(A^p))+E[11]+643717713&4294967295,b=A+(y<<14&4294967295|y>>>18),y=v+(A^p&(b^A))+E[0]+3921069994&4294967295,v=b+(y<<20&4294967295|y>>>12),y=p+(b^A&(v^b))+E[5]+3593408605&4294967295,p=v+(y<<5&4294967295|y>>>27),y=A+(v^b&(p^v))+E[10]+38016083&4294967295,A=p+(y<<9&4294967295|y>>>23),y=b+(p^v&(A^p))+E[15]+3634488961&4294967295,b=A+(y<<14&4294967295|y>>>18),y=v+(A^p&(b^A))+E[4]+3889429448&4294967295,v=b+(y<<20&4294967295|y>>>12),y=p+(b^A&(v^b))+E[9]+568446438&4294967295,p=v+(y<<5&4294967295|y>>>27),y=A+(v^b&(p^v))+E[14]+3275163606&4294967295,A=p+(y<<9&4294967295|y>>>23),y=b+(p^v&(A^p))+E[3]+4107603335&4294967295,b=A+(y<<14&4294967295|y>>>18),y=v+(A^p&(b^A))+E[8]+1163531501&4294967295,v=b+(y<<20&4294967295|y>>>12),y=p+(b^A&(v^b))+E[13]+2850285829&4294967295,p=v+(y<<5&4294967295|y>>>27),y=A+(v^b&(p^v))+E[2]+4243563512&4294967295,A=p+(y<<9&4294967295|y>>>23),y=b+(p^v&(A^p))+E[7]+1735328473&4294967295,b=A+(y<<14&4294967295|y>>>18),y=v+(A^p&(b^A))+E[12]+2368359562&4294967295,v=b+(y<<20&4294967295|y>>>12),y=p+(v^b^A)+E[5]+4294588738&4294967295,p=v+(y<<4&4294967295|y>>>28),y=A+(p^v^b)+E[8]+2272392833&4294967295,A=p+(y<<11&4294967295|y>>>21),y=b+(A^p^v)+E[11]+1839030562&4294967295,b=A+(y<<16&4294967295|y>>>16),y=v+(b^A^p)+E[14]+4259657740&4294967295,v=b+(y<<23&4294967295|y>>>9),y=p+(v^b^A)+E[1]+2763975236&4294967295,p=v+(y<<4&4294967295|y>>>28),y=A+(p^v^b)+E[4]+1272893353&4294967295,A=p+(y<<11&4294967295|y>>>21),y=b+(A^p^v)+E[7]+4139469664&4294967295,b=A+(y<<16&4294967295|y>>>16),y=v+(b^A^p)+E[10]+3200236656&4294967295,v=b+(y<<23&4294967295|y>>>9),y=p+(v^b^A)+E[13]+681279174&4294967295,p=v+(y<<4&4294967295|y>>>28),y=A+(p^v^b)+E[0]+3936430074&4294967295,A=p+(y<<11&4294967295|y>>>21),y=b+(A^p^v)+E[3]+3572445317&4294967295,b=A+(y<<16&4294967295|y>>>16),y=v+(b^A^p)+E[6]+76029189&4294967295,v=b+(y<<23&4294967295|y>>>9),y=p+(v^b^A)+E[9]+3654602809&4294967295,p=v+(y<<4&4294967295|y>>>28),y=A+(p^v^b)+E[12]+3873151461&4294967295,A=p+(y<<11&4294967295|y>>>21),y=b+(A^p^v)+E[15]+530742520&4294967295,b=A+(y<<16&4294967295|y>>>16),y=v+(b^A^p)+E[2]+3299628645&4294967295,v=b+(y<<23&4294967295|y>>>9),y=p+(b^(v|~A))+E[0]+4096336452&4294967295,p=v+(y<<6&4294967295|y>>>26),y=A+(v^(p|~b))+E[7]+1126891415&4294967295,A=p+(y<<10&4294967295|y>>>22),y=b+(p^(A|~v))+E[14]+2878612391&4294967295,b=A+(y<<15&4294967295|y>>>17),y=v+(A^(b|~p))+E[5]+4237533241&4294967295,v=b+(y<<21&4294967295|y>>>11),y=p+(b^(v|~A))+E[12]+1700485571&4294967295,p=v+(y<<6&4294967295|y>>>26),y=A+(v^(p|~b))+E[3]+2399980690&4294967295,A=p+(y<<10&4294967295|y>>>22),y=b+(p^(A|~v))+E[10]+4293915773&4294967295,b=A+(y<<15&4294967295|y>>>17),y=v+(A^(b|~p))+E[1]+2240044497&4294967295,v=b+(y<<21&4294967295|y>>>11),y=p+(b^(v|~A))+E[8]+1873313359&4294967295,p=v+(y<<6&4294967295|y>>>26),y=A+(v^(p|~b))+E[15]+4264355552&4294967295,A=p+(y<<10&4294967295|y>>>22),y=b+(p^(A|~v))+E[6]+2734768916&4294967295,b=A+(y<<15&4294967295|y>>>17),y=v+(A^(b|~p))+E[13]+1309151649&4294967295,v=b+(y<<21&4294967295|y>>>11),y=p+(b^(v|~A))+E[4]+4149444226&4294967295,p=v+(y<<6&4294967295|y>>>26),y=A+(v^(p|~b))+E[11]+3174756917&4294967295,A=p+(y<<10&4294967295|y>>>22),y=b+(p^(A|~v))+E[2]+718787259&4294967295,b=A+(y<<15&4294967295|y>>>17),y=v+(A^(b|~p))+E[9]+3951481745&4294967295,I.g[0]=I.g[0]+p&4294967295,I.g[1]=I.g[1]+(b+(y<<21&4294967295|y>>>11))&4294967295,I.g[2]=I.g[2]+b&4294967295,I.g[3]=I.g[3]+A&4294967295}r.prototype.u=function(I,p){p===void 0&&(p=I.length);for(var v=p-this.blockSize,E=this.B,b=this.h,A=0;A<p;){if(b==0)for(;A<=v;)s(this,I,A),A+=this.blockSize;if(typeof I=="string"){for(;A<p;)if(E[b++]=I.charCodeAt(A++),b==this.blockSize){s(this,E),b=0;break}}else for(;A<p;)if(E[b++]=I[A++],b==this.blockSize){s(this,E),b=0;break}}this.h=b,this.o+=p},r.prototype.v=function(){var I=Array((56>this.h?this.blockSize:2*this.blockSize)-this.h);I[0]=128;for(var p=1;p<I.length-8;++p)I[p]=0;var v=8*this.o;for(p=I.length-8;p<I.length;++p)I[p]=v&255,v/=256;for(this.u(I),I=Array(16),p=v=0;4>p;++p)for(var E=0;32>E;E+=8)I[v++]=this.g[p]>>>E&255;return I};function o(I,p){var v=u;return Object.prototype.hasOwnProperty.call(v,I)?v[I]:v[I]=p(I)}function a(I,p){this.h=p;for(var v=[],E=!0,b=I.length-1;0<=b;b--){var A=I[b]|0;E&&A==p||(v[b]=A,E=!1)}this.g=v}var u={};function l(I){return-128<=I&&128>I?o(I,function(p){return new a([p|0],0>p?-1:0)}):new a([I|0],0>I?-1:0)}function d(I){if(isNaN(I)||!isFinite(I))return w;if(0>I)return j(d(-I));for(var p=[],v=1,E=0;I>=v;E++)p[E]=I/v|0,v*=4294967296;return new a(p,0)}function m(I,p){if(I.length==0)throw Error("number format error: empty string");if(p=p||10,2>p||36<p)throw Error("radix out of range: "+p);if(I.charAt(0)=="-")return j(m(I.substring(1),p));if(0<=I.indexOf("-"))throw Error('number format error: interior "-" character');for(var v=d(Math.pow(p,8)),E=w,b=0;b<I.length;b+=8){var A=Math.min(8,I.length-b),y=parseInt(I.substring(b,b+A),p);8>A?(A=d(Math.pow(p,A)),E=E.j(A).add(d(y))):(E=E.j(v),E=E.add(d(y)))}return E}var w=l(0),T=l(1),S=l(16777216);n=a.prototype,n.m=function(){if(W(this))return-j(this).m();for(var I=0,p=1,v=0;v<this.g.length;v++){var E=this.i(v);I+=(0<=E?E:4294967296+E)*p,p*=4294967296}return I},n.toString=function(I){if(I=I||10,2>I||36<I)throw Error("radix out of range: "+I);if(M(this))return"0";if(W(this))return"-"+j(this).toString(I);for(var p=d(Math.pow(I,6)),v=this,E="";;){var b=ve(v,p).g;v=ae(v,b.j(p));var A=((0<v.g.length?v.g[0]:v.h)>>>0).toString(I);if(v=b,M(v))return A+E;for(;6>A.length;)A="0"+A;E=A+E}},n.i=function(I){return 0>I?0:I<this.g.length?this.g[I]:this.h};function M(I){if(I.h!=0)return!1;for(var p=0;p<I.g.length;p++)if(I.g[p]!=0)return!1;return!0}function W(I){return I.h==-1}n.l=function(I){return I=ae(this,I),W(I)?-1:M(I)?0:1};function j(I){for(var p=I.g.length,v=[],E=0;E<p;E++)v[E]=~I.g[E];return new a(v,~I.h).add(T)}n.abs=function(){return W(this)?j(this):this},n.add=function(I){for(var p=Math.max(this.g.length,I.g.length),v=[],E=0,b=0;b<=p;b++){var A=E+(this.i(b)&65535)+(I.i(b)&65535),y=(A>>>16)+(this.i(b)>>>16)+(I.i(b)>>>16);E=y>>>16,A&=65535,y&=65535,v[b]=y<<16|A}return new a(v,v[v.length-1]&-2147483648?-1:0)};function ae(I,p){return I.add(j(p))}n.j=function(I){if(M(this)||M(I))return w;if(W(this))return W(I)?j(this).j(j(I)):j(j(this).j(I));if(W(I))return j(this.j(j(I)));if(0>this.l(S)&&0>I.l(S))return d(this.m()*I.m());for(var p=this.g.length+I.g.length,v=[],E=0;E<2*p;E++)v[E]=0;for(E=0;E<this.g.length;E++)for(var b=0;b<I.g.length;b++){var A=this.i(E)>>>16,y=this.i(E)&65535,st=I.i(b)>>>16,It=I.i(b)&65535;v[2*E+2*b]+=y*It,ee(v,2*E+2*b),v[2*E+2*b+1]+=A*It,ee(v,2*E+2*b+1),v[2*E+2*b+1]+=y*st,ee(v,2*E+2*b+1),v[2*E+2*b+2]+=A*st,ee(v,2*E+2*b+2)}for(E=0;E<p;E++)v[E]=v[2*E+1]<<16|v[2*E];for(E=p;E<2*p;E++)v[E]=0;return new a(v,0)};function ee(I,p){for(;(I[p]&65535)!=I[p];)I[p+1]+=I[p]>>>16,I[p]&=65535,p++}function le(I,p){this.g=I,this.h=p}function ve(I,p){if(M(p))throw Error("division by zero");if(M(I))return new le(w,w);if(W(I))return p=ve(j(I),p),new le(j(p.g),j(p.h));if(W(p))return p=ve(I,j(p)),new le(j(p.g),p.h);if(30<I.g.length){if(W(I)||W(p))throw Error("slowDivide_ only works with positive integers.");for(var v=T,E=p;0>=E.l(I);)v=Ue(v),E=Ue(E);var b=Ee(v,1),A=Ee(E,1);for(E=Ee(E,2),v=Ee(v,2);!M(E);){var y=A.add(E);0>=y.l(I)&&(b=b.add(v),A=y),E=Ee(E,1),v=Ee(v,1)}return p=ae(I,b.j(p)),new le(b,p)}for(b=w;0<=I.l(p);){for(v=Math.max(1,Math.floor(I.m()/p.m())),E=Math.ceil(Math.log(v)/Math.LN2),E=48>=E?1:Math.pow(2,E-48),A=d(v),y=A.j(p);W(y)||0<y.l(I);)v-=E,A=d(v),y=A.j(p);M(A)&&(A=T),b=b.add(A),I=ae(I,y)}return new le(b,I)}n.A=function(I){return ve(this,I).h},n.and=function(I){for(var p=Math.max(this.g.length,I.g.length),v=[],E=0;E<p;E++)v[E]=this.i(E)&I.i(E);return new a(v,this.h&I.h)},n.or=function(I){for(var p=Math.max(this.g.length,I.g.length),v=[],E=0;E<p;E++)v[E]=this.i(E)|I.i(E);return new a(v,this.h|I.h)},n.xor=function(I){for(var p=Math.max(this.g.length,I.g.length),v=[],E=0;E<p;E++)v[E]=this.i(E)^I.i(E);return new a(v,this.h^I.h)};function Ue(I){for(var p=I.g.length+1,v=[],E=0;E<p;E++)v[E]=I.i(E)<<1|I.i(E-1)>>>31;return new a(v,I.h)}function Ee(I,p){var v=p>>5;p%=32;for(var E=I.g.length-v,b=[],A=0;A<E;A++)b[A]=0<p?I.i(A+v)>>>p|I.i(A+v+1)<<32-p:I.i(A+v);return new a(b,I.h)}r.prototype.digest=r.prototype.v,r.prototype.reset=r.prototype.s,r.prototype.update=r.prototype.u,nh=r,a.prototype.add=a.prototype.add,a.prototype.multiply=a.prototype.j,a.prototype.modulo=a.prototype.A,a.prototype.compare=a.prototype.l,a.prototype.toNumber=a.prototype.m,a.prototype.toString=a.prototype.toString,a.prototype.getBits=a.prototype.i,a.fromNumber=d,a.fromString=m,pn=a}).apply(typeof ic<"u"?ic:typeof self<"u"?self:typeof window<"u"?window:{});var ai=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};/** @license
Copyright The Closure Library Authors.
SPDX-License-Identifier: Apache-2.0
*/var rh,rs,sh,yi,Ho,ih,oh,ah;(function(){var n,e=typeof Object.defineProperties=="function"?Object.defineProperty:function(i,c,h){return i==Array.prototype||i==Object.prototype||(i[c]=h.value),i};function t(i){i=[typeof globalThis=="object"&&globalThis,i,typeof window=="object"&&window,typeof self=="object"&&self,typeof ai=="object"&&ai];for(var c=0;c<i.length;++c){var h=i[c];if(h&&h.Math==Math)return h}throw Error("Cannot find global object")}var r=t(this);function s(i,c){if(c)e:{var h=r;i=i.split(".");for(var f=0;f<i.length-1;f++){var x=i[f];if(!(x in h))break e;h=h[x]}i=i[i.length-1],f=h[i],c=c(f),c!=f&&c!=null&&e(h,i,{configurable:!0,writable:!0,value:c})}}function o(i,c){i instanceof String&&(i+="");var h=0,f=!1,x={next:function(){if(!f&&h<i.length){var R=h++;return{value:c(R,i[R]),done:!1}}return f=!0,{done:!0,value:void 0}}};return x[Symbol.iterator]=function(){return x},x}s("Array.prototype.values",function(i){return i||function(){return o(this,function(c,h){return h})}});/** @license

 Copyright The Closure Library Authors.
 SPDX-License-Identifier: Apache-2.0
*/var a=a||{},u=this||self;function l(i){var c=typeof i;return c=c!="object"?c:i?Array.isArray(i)?"array":c:"null",c=="array"||c=="object"&&typeof i.length=="number"}function d(i){var c=typeof i;return c=="object"&&i!=null||c=="function"}function m(i,c,h){return i.call.apply(i.bind,arguments)}function w(i,c,h){if(!i)throw Error();if(2<arguments.length){var f=Array.prototype.slice.call(arguments,2);return function(){var x=Array.prototype.slice.call(arguments);return Array.prototype.unshift.apply(x,f),i.apply(c,x)}}return function(){return i.apply(c,arguments)}}function T(i,c,h){return T=Function.prototype.bind&&Function.prototype.bind.toString().indexOf("native code")!=-1?m:w,T.apply(null,arguments)}function S(i,c){var h=Array.prototype.slice.call(arguments,1);return function(){var f=h.slice();return f.push.apply(f,arguments),i.apply(this,f)}}function M(i,c){function h(){}h.prototype=c.prototype,i.aa=c.prototype,i.prototype=new h,i.prototype.constructor=i,i.Qb=function(f,x,R){for(var $=Array(arguments.length-2),Ie=2;Ie<arguments.length;Ie++)$[Ie-2]=arguments[Ie];return c.prototype[x].apply(f,$)}}function W(i){const c=i.length;if(0<c){const h=Array(c);for(let f=0;f<c;f++)h[f]=i[f];return h}return[]}function j(i,c){for(let h=1;h<arguments.length;h++){const f=arguments[h];if(l(f)){const x=i.length||0,R=f.length||0;i.length=x+R;for(let $=0;$<R;$++)i[x+$]=f[$]}else i.push(f)}}class ae{constructor(c,h){this.i=c,this.j=h,this.h=0,this.g=null}get(){let c;return 0<this.h?(this.h--,c=this.g,this.g=c.next,c.next=null):c=this.i(),c}}function ee(i){return/^[\s\xa0]*$/.test(i)}function le(){var i=u.navigator;return i&&(i=i.userAgent)?i:""}function ve(i){return ve[" "](i),i}ve[" "]=function(){};var Ue=le().indexOf("Gecko")!=-1&&!(le().toLowerCase().indexOf("webkit")!=-1&&le().indexOf("Edge")==-1)&&!(le().indexOf("Trident")!=-1||le().indexOf("MSIE")!=-1)&&le().indexOf("Edge")==-1;function Ee(i,c,h){for(const f in i)c.call(h,i[f],f,i)}function I(i,c){for(const h in i)c.call(void 0,i[h],h,i)}function p(i){const c={};for(const h in i)c[h]=i[h];return c}const v="constructor hasOwnProperty isPrototypeOf propertyIsEnumerable toLocaleString toString valueOf".split(" ");function E(i,c){let h,f;for(let x=1;x<arguments.length;x++){f=arguments[x];for(h in f)i[h]=f[h];for(let R=0;R<v.length;R++)h=v[R],Object.prototype.hasOwnProperty.call(f,h)&&(i[h]=f[h])}}function b(i){var c=1;i=i.split(":");const h=[];for(;0<c&&i.length;)h.push(i.shift()),c--;return i.length&&h.push(i.join(":")),h}function A(i){u.setTimeout(()=>{throw i},0)}function y(){var i=Mr;let c=null;return i.g&&(c=i.g,i.g=i.g.next,i.g||(i.h=null),c.next=null),c}class st{constructor(){this.h=this.g=null}add(c,h){const f=It.get();f.set(c,h),this.h?this.h.next=f:this.g=f,this.h=f}}var It=new ae(()=>new Or,i=>i.reset());class Or{constructor(){this.next=this.g=this.h=null}set(c,h){this.h=c,this.g=h,this.next=null}reset(){this.next=this.g=this.h=null}}let An,Jt=!1,Mr=new st,Kn=()=>{const i=u.Promise.resolve(void 0);An=()=>{i.then(Sn)}};var Sn=()=>{for(var i;i=y();){try{i.h.call(i.g)}catch(h){A(h)}var c=It;c.j(i),100>c.h&&(c.h++,i.next=c.g,c.g=i)}Jt=!1};function ct(){this.s=this.s,this.C=this.C}ct.prototype.s=!1,ct.prototype.ma=function(){this.s||(this.s=!0,this.N())},ct.prototype.N=function(){if(this.C)for(;this.C.length;)this.C.shift()()};function Ne(i,c){this.type=i,this.g=this.target=c,this.defaultPrevented=!1}Ne.prototype.h=function(){this.defaultPrevented=!0};var Qn=(function(){if(!u.addEventListener||!Object.defineProperty)return!1;var i=!1,c=Object.defineProperty({},"passive",{get:function(){i=!0}});try{const h=()=>{};u.addEventListener("test",h,c),u.removeEventListener("test",h,c)}catch{}return i})();function bt(i,c){if(Ne.call(this,i?i.type:""),this.relatedTarget=this.g=this.target=null,this.button=this.screenY=this.screenX=this.clientY=this.clientX=0,this.key="",this.metaKey=this.shiftKey=this.altKey=this.ctrlKey=!1,this.state=null,this.pointerId=0,this.pointerType="",this.i=null,i){var h=this.type=i.type,f=i.changedTouches&&i.changedTouches.length?i.changedTouches[0]:null;if(this.target=i.target||i.srcElement,this.g=c,c=i.relatedTarget){if(Ue){e:{try{ve(c.nodeName);var x=!0;break e}catch{}x=!1}x||(c=null)}}else h=="mouseover"?c=i.fromElement:h=="mouseout"&&(c=i.toElement);this.relatedTarget=c,f?(this.clientX=f.clientX!==void 0?f.clientX:f.pageX,this.clientY=f.clientY!==void 0?f.clientY:f.pageY,this.screenX=f.screenX||0,this.screenY=f.screenY||0):(this.clientX=i.clientX!==void 0?i.clientX:i.pageX,this.clientY=i.clientY!==void 0?i.clientY:i.pageY,this.screenX=i.screenX||0,this.screenY=i.screenY||0),this.button=i.button,this.key=i.key||"",this.ctrlKey=i.ctrlKey,this.altKey=i.altKey,this.shiftKey=i.shiftKey,this.metaKey=i.metaKey,this.pointerId=i.pointerId||0,this.pointerType=typeof i.pointerType=="string"?i.pointerType:Jn[i.pointerType]||"",this.state=i.state,this.i=i,i.defaultPrevented&&bt.aa.h.call(this)}}M(bt,Ne);var Jn={2:"touch",3:"pen",4:"mouse"};bt.prototype.h=function(){bt.aa.h.call(this);var i=this.i;i.preventDefault?i.preventDefault():i.returnValue=!1};var Rn="closure_listenable_"+(1e6*Math.random()|0),Ls=0;function js(i,c,h,f,x){this.listener=i,this.proxy=null,this.src=c,this.type=h,this.capture=!!f,this.ha=x,this.key=++Ls,this.da=this.fa=!1}function Xn(i){i.da=!0,i.listener=null,i.proxy=null,i.src=null,i.ha=null}function Pn(i){this.src=i,this.g={},this.h=0}Pn.prototype.add=function(i,c,h,f,x){var R=i.toString();i=this.g[R],i||(i=this.g[R]=[],this.h++);var $=we(i,c,f,x);return-1<$?(c=i[$],h||(c.fa=!1)):(c=new js(c,this.src,R,!!f,x),c.fa=h,i.push(c)),c};function Lr(i,c){var h=c.type;if(h in i.g){var f=i.g[h],x=Array.prototype.indexOf.call(f,c,void 0),R;(R=0<=x)&&Array.prototype.splice.call(f,x,1),R&&(Xn(c),i.g[h].length==0&&(delete i.g[h],i.h--))}}function we(i,c,h,f){for(var x=0;x<i.length;++x){var R=i[x];if(!R.da&&R.listener==c&&R.capture==!!h&&R.ha==f)return x}return-1}var Yn="closure_lm_"+(1e6*Math.random()|0),jr={};function Fs(i,c,h,f,x){if(Array.isArray(c)){for(var R=0;R<c.length;R++)Fs(i,c[R],h,f,x);return null}return h=$s(h),i&&i[Rn]?i.K(c,h,d(f)?!!f.capture:!1,x):mo(i,c,h,!1,f,x)}function mo(i,c,h,f,x,R){if(!c)throw Error("Invalid event type");var $=d(x)?!!x.capture:!!x,Ie=er(i);if(Ie||(i[Yn]=Ie=new Pn(i)),h=Ie.add(c,h,f,$,R),h.proxy)return h;if(f=po(),h.proxy=f,f.src=i,f.listener=h,i.addEventListener)Qn||(x=$),x===void 0&&(x=!1),i.addEventListener(c.toString(),f,x);else if(i.attachEvent)i.attachEvent(Fr(c.toString()),f);else if(i.addListener&&i.removeListener)i.addListener(f);else throw Error("addEventListener and attachEvent are unavailable.");return h}function po(){function i(h){return c.call(i.src,i.listener,h)}const c=Bs;return i}function Us(i,c,h,f,x){if(Array.isArray(c))for(var R=0;R<c.length;R++)Us(i,c[R],h,f,x);else f=d(f)?!!f.capture:!!f,h=$s(h),i&&i[Rn]?(i=i.i,c=String(c).toString(),c in i.g&&(R=i.g[c],h=we(R,h,f,x),-1<h&&(Xn(R[h]),Array.prototype.splice.call(R,h,1),R.length==0&&(delete i.g[c],i.h--)))):i&&(i=er(i))&&(c=i.g[c.toString()],i=-1,c&&(i=we(c,h,f,x)),(h=-1<i?c[i]:null)&&Zn(h))}function Zn(i){if(typeof i!="number"&&i&&!i.da){var c=i.src;if(c&&c[Rn])Lr(c.i,i);else{var h=i.type,f=i.proxy;c.removeEventListener?c.removeEventListener(h,f,i.capture):c.detachEvent?c.detachEvent(Fr(h),f):c.addListener&&c.removeListener&&c.removeListener(f),(h=er(c))?(Lr(h,i),h.h==0&&(h.src=null,c[Yn]=null)):Xn(i)}}}function Fr(i){return i in jr?jr[i]:jr[i]="on"+i}function Bs(i,c){if(i.da)i=!0;else{c=new bt(c,this);var h=i.listener,f=i.ha||i.src;i.fa&&Zn(i),i=h.call(f,c)}return i}function er(i){return i=i[Yn],i instanceof Pn?i:null}var Ur="__closure_events_fn_"+(1e9*Math.random()>>>0);function $s(i){return typeof i=="function"?i:(i[Ur]||(i[Ur]=function(c){return i.handleEvent(c)}),i[Ur])}function Be(){ct.call(this),this.i=new Pn(this),this.M=this,this.F=null}M(Be,ct),Be.prototype[Rn]=!0,Be.prototype.removeEventListener=function(i,c,h,f){Us(this,i,c,h,f)};function $e(i,c){var h,f=i.F;if(f)for(h=[];f;f=f.F)h.push(f);if(i=i.M,f=c.type||c,typeof c=="string")c=new Ne(c,i);else if(c instanceof Ne)c.target=c.target||i;else{var x=c;c=new Ne(f,i),E(c,x)}if(x=!0,h)for(var R=h.length-1;0<=R;R--){var $=c.g=h[R];x=Cn($,f,!0,c)&&x}if($=c.g=i,x=Cn($,f,!0,c)&&x,x=Cn($,f,!1,c)&&x,h)for(R=0;R<h.length;R++)$=c.g=h[R],x=Cn($,f,!1,c)&&x}Be.prototype.N=function(){if(Be.aa.N.call(this),this.i){var i=this.i,c;for(c in i.g){for(var h=i.g[c],f=0;f<h.length;f++)Xn(h[f]);delete i.g[c],i.h--}}this.F=null},Be.prototype.K=function(i,c,h,f){return this.i.add(String(i),c,!1,h,f)},Be.prototype.L=function(i,c,h,f){return this.i.add(String(i),c,!0,h,f)};function Cn(i,c,h,f){if(c=i.i.g[String(c)],!c)return!0;c=c.concat();for(var x=!0,R=0;R<c.length;++R){var $=c[R];if($&&!$.da&&$.capture==h){var Ie=$.listener,Qe=$.ha||$.src;$.fa&&Lr(i.i,$),x=Ie.call(Qe,f)!==!1&&x}}return x&&!f.defaultPrevented}function qs(i,c,h){if(typeof i=="function")h&&(i=T(i,h));else if(i&&typeof i.handleEvent=="function")i=T(i.handleEvent,i);else throw Error("Invalid listener argument");return 2147483647<Number(c)?-1:u.setTimeout(i,c||0)}function Xt(i){i.g=qs(()=>{i.g=null,i.i&&(i.i=!1,Xt(i))},i.l);const c=i.h;i.h=null,i.m.apply(null,c)}class zs extends ct{constructor(c,h){super(),this.m=c,this.l=h,this.h=null,this.i=!1,this.g=null}j(c){this.h=arguments,this.g?this.i=!0:Xt(this)}N(){super.N(),this.g&&(u.clearTimeout(this.g),this.g=null,this.i=!1,this.h=null)}}function Yt(i){ct.call(this),this.h=i,this.g={}}M(Yt,ct);var Br=[];function Ws(i){Ee(i.g,function(c,h){this.g.hasOwnProperty(h)&&Zn(c)},i),i.g={}}Yt.prototype.N=function(){Yt.aa.N.call(this),Ws(this)},Yt.prototype.handleEvent=function(){throw Error("EventHandler.handleEvent not implemented")};var kn=u.JSON.stringify,xt=u.JSON.parse,Hs=class{stringify(i){return u.JSON.stringify(i,void 0)}parse(i){return u.JSON.parse(i,void 0)}};function tr(){}tr.prototype.h=null;function $r(i){return i.h||(i.h=i.i())}function qr(){}var Zt={OPEN:"a",kb:"b",Ja:"c",wb:"d"};function nr(){Ne.call(this,"d")}M(nr,Ne);function rr(){Ne.call(this,"c")}M(rr,Ne);var At={},zr=null;function Nn(){return zr=zr||new Be}At.La="serverreachability";function Wr(i){Ne.call(this,At.La,i)}M(Wr,Ne);function en(i){const c=Nn();$e(c,new Wr(c))}At.STAT_EVENT="statevent";function Hr(i,c){Ne.call(this,At.STAT_EVENT,i),this.stat=c}M(Hr,Ne);function qe(i){const c=Nn();$e(c,new Hr(c,i))}At.Ma="timingevent";function Gr(i,c){Ne.call(this,At.Ma,i),this.size=c}M(Gr,Ne);function tn(i,c){if(typeof i!="function")throw Error("Fn must not be null and must be a function");return u.setTimeout(function(){i()},c)}function nn(){this.g=!0}nn.prototype.xa=function(){this.g=!1};function Gs(i,c,h,f,x,R){i.info(function(){if(i.g)if(R)for(var $="",Ie=R.split("&"),Qe=0;Qe<Ie.length;Qe++){var _e=Ie[Qe].split("=");if(1<_e.length){var Ze=_e[0];_e=_e[1];var et=Ze.split("_");$=2<=et.length&&et[1]=="type"?$+(Ze+"="+_e+"&"):$+(Ze+"=redacted&")}}else $=null;else $=R;return"XMLHTTP REQ ("+f+") [attempt "+x+"]: "+c+`
`+h+`
`+$})}function Ks(i,c,h,f,x,R,$){i.info(function(){return"XMLHTTP RESP ("+f+") [ attempt "+x+"]: "+c+`
`+h+`
`+R+" "+$})}function g(i,c,h,f){i.info(function(){return"XMLHTTP TEXT ("+c+"): "+C(i,h)+(f?" "+f:"")})}function P(i,c){i.info(function(){return"TIMEOUT: "+c})}nn.prototype.info=function(){};function C(i,c){if(!i.g)return c;if(!c)return null;try{var h=JSON.parse(c);if(h){for(i=0;i<h.length;i++)if(Array.isArray(h[i])){var f=h[i];if(!(2>f.length)){var x=f[1];if(Array.isArray(x)&&!(1>x.length)){var R=x[0];if(R!="noop"&&R!="stop"&&R!="close")for(var $=1;$<x.length;$++)x[$]=""}}}}return kn(h)}catch{return c}}var V={NO_ERROR:0,gb:1,tb:2,sb:3,nb:4,rb:5,ub:6,Ia:7,TIMEOUT:8,xb:9},O={lb:"complete",Hb:"success",Ja:"error",Ia:"abort",zb:"ready",Ab:"readystatechange",TIMEOUT:"timeout",vb:"incrementaldata",yb:"progress",ob:"downloadprogress",Pb:"uploadprogress"},F;function D(){}M(D,tr),D.prototype.g=function(){return new XMLHttpRequest},D.prototype.i=function(){return{}},F=new D;function B(i,c,h,f){this.j=i,this.i=c,this.l=h,this.R=f||1,this.U=new Yt(this),this.I=45e3,this.H=null,this.o=!1,this.m=this.A=this.v=this.L=this.F=this.S=this.B=null,this.D=[],this.g=null,this.C=0,this.s=this.u=null,this.X=-1,this.J=!1,this.O=0,this.M=null,this.W=this.K=this.T=this.P=!1,this.h=new L}function L(){this.i=null,this.g="",this.h=!1}var q={},Q={};function z(i,c,h){i.L=1,i.v=Xs(vt(c)),i.m=h,i.P=!0,ie(i,null)}function ie(i,c){i.F=Date.now(),J(i),i.A=vt(i.v);var h=i.A,f=i.R;Array.isArray(f)||(f=[String(f)]),al(h.i,"t",f),i.C=0,h=i.j.J,i.h=new L,i.g=xl(i.j,h?c:null,!i.m),0<i.O&&(i.M=new zs(T(i.Y,i,i.g),i.O)),c=i.U,h=i.g,f=i.ca;var x="readystatechange";Array.isArray(x)||(x&&(Br[0]=x.toString()),x=Br);for(var R=0;R<x.length;R++){var $=Fs(h,x[R],f||c.handleEvent,!1,c.h||c);if(!$)break;c.g[$.key]=$}c=i.H?p(i.H):{},i.m?(i.u||(i.u="POST"),c["Content-Type"]="application/x-www-form-urlencoded",i.g.ea(i.A,i.u,i.m,c)):(i.u="GET",i.g.ea(i.A,i.u,null,c)),en(),Gs(i.i,i.u,i.A,i.l,i.R,i.m)}B.prototype.ca=function(i){i=i.target;const c=this.M;c&&Mt(i)==3?c.j():this.Y(i)},B.prototype.Y=function(i){try{if(i==this.g)e:{const et=Mt(this.g);var c=this.g.Ba();const ar=this.g.Z();if(!(3>et)&&(et!=3||this.g&&(this.h.h||this.g.oa()||ml(this.g)))){this.J||et!=4||c==7||(c==8||0>=ar?en(3):en(2)),oe(this);var h=this.g.Z();this.X=h;t:if(U(this)){var f=ml(this.g);i="";var x=f.length,R=Mt(this.g)==4;if(!this.h.i){if(typeof TextDecoder>"u"){de(this),ue(this);var $="";break t}this.h.i=new u.TextDecoder}for(c=0;c<x;c++)this.h.h=!0,i+=this.h.i.decode(f[c],{stream:!(R&&c==x-1)});f.length=0,this.h.g+=i,this.C=0,$=this.h.g}else $=this.g.oa();if(this.o=h==200,Ks(this.i,this.u,this.A,this.l,this.R,et,h),this.o){if(this.T&&!this.K){t:{if(this.g){var Ie,Qe=this.g;if((Ie=Qe.g?Qe.g.getResponseHeader("X-HTTP-Initial-Response"):null)&&!ee(Ie)){var _e=Ie;break t}}_e=null}if(h=_e)g(this.i,this.l,h,"Initial handshake response via X-HTTP-Initial-Response"),this.K=!0,ce(this,h);else{this.o=!1,this.s=3,qe(12),de(this),ue(this);break e}}if(this.P){h=!0;let wt;for(;!this.J&&this.C<$.length;)if(wt=H(this,$),wt==Q){et==4&&(this.s=4,qe(14),h=!1),g(this.i,this.l,null,"[Incomplete Response]");break}else if(wt==q){this.s=4,qe(15),g(this.i,this.l,$,"[Invalid Chunk]"),h=!1;break}else g(this.i,this.l,wt,null),ce(this,wt);if(U(this)&&this.C!=0&&(this.h.g=this.h.g.slice(this.C),this.C=0),et!=4||$.length!=0||this.h.h||(this.s=1,qe(16),h=!1),this.o=this.o&&h,!h)g(this.i,this.l,$,"[Invalid Chunked Response]"),de(this),ue(this);else if(0<$.length&&!this.W){this.W=!0;var Ze=this.j;Ze.g==this&&Ze.ba&&!Ze.M&&(Ze.j.info("Great, no buffering proxy detected. Bytes received: "+$.length),vo(Ze),Ze.M=!0,qe(11))}}else g(this.i,this.l,$,null),ce(this,$);et==4&&de(this),this.o&&!this.J&&(et==4?Tl(this.j,this):(this.o=!1,J(this)))}else Zd(this.g),h==400&&0<$.indexOf("Unknown SID")?(this.s=3,qe(12)):(this.s=0,qe(13)),de(this),ue(this)}}}catch{}finally{}};function U(i){return i.g?i.u=="GET"&&i.L!=2&&i.j.Ca:!1}function H(i,c){var h=i.C,f=c.indexOf(`
`,h);return f==-1?Q:(h=Number(c.substring(h,f)),isNaN(h)?q:(f+=1,f+h>c.length?Q:(c=c.slice(f,f+h),i.C=f+h,c)))}B.prototype.cancel=function(){this.J=!0,de(this)};function J(i){i.S=Date.now()+i.I,te(i,i.I)}function te(i,c){if(i.B!=null)throw Error("WatchDog timer not null");i.B=tn(T(i.ba,i),c)}function oe(i){i.B&&(u.clearTimeout(i.B),i.B=null)}B.prototype.ba=function(){this.B=null;const i=Date.now();0<=i-this.S?(P(this.i,this.A),this.L!=2&&(en(),qe(17)),de(this),this.s=2,ue(this)):te(this,this.S-i)};function ue(i){i.j.G==0||i.J||Tl(i.j,i)}function de(i){oe(i);var c=i.M;c&&typeof c.ma=="function"&&c.ma(),i.M=null,Ws(i.U),i.g&&(c=i.g,i.g=null,c.abort(),c.ma())}function ce(i,c){try{var h=i.j;if(h.G!=0&&(h.g==i||at(h.h,i))){if(!i.K&&at(h.h,i)&&h.G==3){try{var f=h.Da.g.parse(c)}catch{f=null}if(Array.isArray(f)&&f.length==3){var x=f;if(x[0]==0){e:if(!h.u){if(h.g)if(h.g.F+3e3<i.F)ri(h),ti(h);else break e;yo(h),qe(18)}}else h.za=x[1],0<h.za-h.T&&37500>x[2]&&h.F&&h.v==0&&!h.C&&(h.C=tn(T(h.Za,h),6e3));if(1>=Ve(h.h)&&h.ca){try{h.ca()}catch{}h.ca=void 0}}else On(h,11)}else if((i.K||h.g==i)&&ri(h),!ee(c))for(x=h.Da.g.parse(c),c=0;c<x.length;c++){let _e=x[c];if(h.T=_e[0],_e=_e[1],h.G==2)if(_e[0]=="c"){h.K=_e[1],h.ia=_e[2];const Ze=_e[3];Ze!=null&&(h.la=Ze,h.j.info("VER="+h.la));const et=_e[4];et!=null&&(h.Aa=et,h.j.info("SVER="+h.Aa));const ar=_e[5];ar!=null&&typeof ar=="number"&&0<ar&&(f=1.5*ar,h.L=f,h.j.info("backChannelRequestTimeoutMs_="+f)),f=h;const wt=i.g;if(wt){const ii=wt.g?wt.g.getResponseHeader("X-Client-Wire-Protocol"):null;if(ii){var R=f.h;R.g||ii.indexOf("spdy")==-1&&ii.indexOf("quic")==-1&&ii.indexOf("h2")==-1||(R.j=R.l,R.g=new Set,R.h&&(yt(R,R.h),R.h=null))}if(f.D){const wo=wt.g?wt.g.getResponseHeader("X-HTTP-Session-Id"):null;wo&&(f.ya=wo,be(f.I,f.D,wo))}}h.G=3,h.l&&h.l.ua(),h.ba&&(h.R=Date.now()-i.F,h.j.info("Handshake RTT: "+h.R+"ms")),f=h;var $=i;if(f.qa=bl(f,f.J?f.ia:null,f.W),$.K){sr(f.h,$);var Ie=$,Qe=f.L;Qe&&(Ie.I=Qe),Ie.B&&(oe(Ie),J(Ie)),f.g=$}else vl(f);0<h.i.length&&ni(h)}else _e[0]!="stop"&&_e[0]!="close"||On(h,7);else h.G==3&&(_e[0]=="stop"||_e[0]=="close"?_e[0]=="stop"?On(h,7):_o(h):_e[0]!="noop"&&h.l&&h.l.ta(_e),h.v=0)}}en(4)}catch{}}var Ke=class{constructor(i,c){this.g=i,this.map=c}};function _t(i){this.l=i||10,u.PerformanceNavigationTiming?(i=u.performance.getEntriesByType("navigation"),i=0<i.length&&(i[0].nextHopProtocol=="hq"||i[0].nextHopProtocol=="h2")):i=!!(u.chrome&&u.chrome.loadTimes&&u.chrome.loadTimes()&&u.chrome.loadTimes().wasFetchedViaSpdy),this.j=i?this.l:1,this.g=null,1<this.j&&(this.g=new Set),this.h=null,this.i=[]}function ye(i){return i.h?!0:i.g?i.g.size>=i.j:!1}function Ve(i){return i.h?1:i.g?i.g.size:0}function at(i,c){return i.h?i.h==c:i.g?i.g.has(c):!1}function yt(i,c){i.g?i.g.add(c):i.h=c}function sr(i,c){i.h&&i.h==c?i.h=null:i.g&&i.g.has(c)&&i.g.delete(c)}_t.prototype.cancel=function(){if(this.i=Kr(this),this.h)this.h.cancel(),this.h=null;else if(this.g&&this.g.size!==0){for(const i of this.g.values())i.cancel();this.g.clear()}};function Kr(i){if(i.h!=null)return i.i.concat(i.h.D);if(i.g!=null&&i.g.size!==0){let c=i.i;for(const h of i.g.values())c=c.concat(h.D);return c}return W(i.i)}function Qs(i){if(i.V&&typeof i.V=="function")return i.V();if(typeof Map<"u"&&i instanceof Map||typeof Set<"u"&&i instanceof Set)return Array.from(i.values());if(typeof i=="string")return i.split("");if(l(i)){for(var c=[],h=i.length,f=0;f<h;f++)c.push(i[f]);return c}c=[],h=0;for(f in i)c[h++]=i[f];return c}function ut(i){if(i.na&&typeof i.na=="function")return i.na();if(!i.V||typeof i.V!="function"){if(typeof Map<"u"&&i instanceof Map)return Array.from(i.keys());if(!(typeof Set<"u"&&i instanceof Set)){if(l(i)||typeof i=="string"){var c=[];i=i.length;for(var h=0;h<i;h++)c.push(h);return c}c=[],h=0;for(const f in i)c[h++]=f;return c}}}function pt(i,c){if(i.forEach&&typeof i.forEach=="function")i.forEach(c,void 0);else if(l(i)||typeof i=="string")Array.prototype.forEach.call(i,c,void 0);else for(var h=ut(i),f=Qs(i),x=f.length,R=0;R<x;R++)c.call(void 0,f[R],h&&h[R],i)}var Vn=RegExp("^(?:([^:/?#.]+):)?(?://(?:([^\\\\/?#]*)@)?([^\\\\/?#]*?)(?::([0-9]+))?(?=[\\\\/?#]|$))?([^?#]+)?(?:\\?([^#]*))?(?:#([\\s\\S]*))?$");function Qr(i,c){if(i){i=i.split("&");for(var h=0;h<i.length;h++){var f=i[h].indexOf("="),x=null;if(0<=f){var R=i[h].substring(0,f);x=i[h].substring(f+1)}else R=i[h];c(R,x?decodeURIComponent(x.replace(/\+/g," ")):"")}}}function Ot(i){if(this.g=this.o=this.j="",this.s=null,this.m=this.l="",this.h=!1,i instanceof Ot){this.h=i.h,Dn(this,i.j),this.o=i.o,this.g=i.g,Js(this,i.s),this.l=i.l;var c=i.i,h=new Yr;h.i=c.i,c.g&&(h.g=new Map(c.g),h.h=c.h),rl(this,h),this.m=i.m}else i&&(c=String(i).match(Vn))?(this.h=!1,Dn(this,c[1]||"",!0),this.o=Jr(c[2]||""),this.g=Jr(c[3]||"",!0),Js(this,c[4]),this.l=Jr(c[5]||"",!0),rl(this,c[6]||"",!0),this.m=Jr(c[7]||"")):(this.h=!1,this.i=new Yr(null,this.h))}Ot.prototype.toString=function(){var i=[],c=this.j;c&&i.push(Xr(c,sl,!0),":");var h=this.g;return(h||c=="file")&&(i.push("//"),(c=this.o)&&i.push(Xr(c,sl,!0),"@"),i.push(encodeURIComponent(String(h)).replace(/%25([0-9a-fA-F]{2})/g,"%$1")),h=this.s,h!=null&&i.push(":",String(h))),(h=this.l)&&(this.g&&h.charAt(0)!="/"&&i.push("/"),i.push(Xr(h,h.charAt(0)=="/"?qd:$d,!0))),(h=this.i.toString())&&i.push("?",h),(h=this.m)&&i.push("#",Xr(h,Wd)),i.join("")};function vt(i){return new Ot(i)}function Dn(i,c,h){i.j=h?Jr(c,!0):c,i.j&&(i.j=i.j.replace(/:$/,""))}function Js(i,c){if(c){if(c=Number(c),isNaN(c)||0>c)throw Error("Bad port number "+c);i.s=c}else i.s=null}function rl(i,c,h){c instanceof Yr?(i.i=c,Hd(i.i,i.h)):(h||(c=Xr(c,zd)),i.i=new Yr(c,i.h))}function be(i,c,h){i.i.set(c,h)}function Xs(i){return be(i,"zx",Math.floor(2147483648*Math.random()).toString(36)+Math.abs(Math.floor(2147483648*Math.random())^Date.now()).toString(36)),i}function Jr(i,c){return i?c?decodeURI(i.replace(/%25/g,"%2525")):decodeURIComponent(i):""}function Xr(i,c,h){return typeof i=="string"?(i=encodeURI(i).replace(c,Bd),h&&(i=i.replace(/%25([0-9a-fA-F]{2})/g,"%$1")),i):null}function Bd(i){return i=i.charCodeAt(0),"%"+(i>>4&15).toString(16)+(i&15).toString(16)}var sl=/[#\/\?@]/g,$d=/[#\?:]/g,qd=/[#\?]/g,zd=/[#\?@]/g,Wd=/#/g;function Yr(i,c){this.h=this.g=null,this.i=i||null,this.j=!!c}function rn(i){i.g||(i.g=new Map,i.h=0,i.i&&Qr(i.i,function(c,h){i.add(decodeURIComponent(c.replace(/\+/g," ")),h)}))}n=Yr.prototype,n.add=function(i,c){rn(this),this.i=null,i=ir(this,i);var h=this.g.get(i);return h||this.g.set(i,h=[]),h.push(c),this.h+=1,this};function il(i,c){rn(i),c=ir(i,c),i.g.has(c)&&(i.i=null,i.h-=i.g.get(c).length,i.g.delete(c))}function ol(i,c){return rn(i),c=ir(i,c),i.g.has(c)}n.forEach=function(i,c){rn(this),this.g.forEach(function(h,f){h.forEach(function(x){i.call(c,x,f,this)},this)},this)},n.na=function(){rn(this);const i=Array.from(this.g.values()),c=Array.from(this.g.keys()),h=[];for(let f=0;f<c.length;f++){const x=i[f];for(let R=0;R<x.length;R++)h.push(c[f])}return h},n.V=function(i){rn(this);let c=[];if(typeof i=="string")ol(this,i)&&(c=c.concat(this.g.get(ir(this,i))));else{i=Array.from(this.g.values());for(let h=0;h<i.length;h++)c=c.concat(i[h])}return c},n.set=function(i,c){return rn(this),this.i=null,i=ir(this,i),ol(this,i)&&(this.h-=this.g.get(i).length),this.g.set(i,[c]),this.h+=1,this},n.get=function(i,c){return i?(i=this.V(i),0<i.length?String(i[0]):c):c};function al(i,c,h){il(i,c),0<h.length&&(i.i=null,i.g.set(ir(i,c),W(h)),i.h+=h.length)}n.toString=function(){if(this.i)return this.i;if(!this.g)return"";const i=[],c=Array.from(this.g.keys());for(var h=0;h<c.length;h++){var f=c[h];const R=encodeURIComponent(String(f)),$=this.V(f);for(f=0;f<$.length;f++){var x=R;$[f]!==""&&(x+="="+encodeURIComponent(String($[f]))),i.push(x)}}return this.i=i.join("&")};function ir(i,c){return c=String(c),i.j&&(c=c.toLowerCase()),c}function Hd(i,c){c&&!i.j&&(rn(i),i.i=null,i.g.forEach(function(h,f){var x=f.toLowerCase();f!=x&&(il(this,f),al(this,x,h))},i)),i.j=c}function Gd(i,c){const h=new nn;if(u.Image){const f=new Image;f.onload=S(sn,h,"TestLoadImage: loaded",!0,c,f),f.onerror=S(sn,h,"TestLoadImage: error",!1,c,f),f.onabort=S(sn,h,"TestLoadImage: abort",!1,c,f),f.ontimeout=S(sn,h,"TestLoadImage: timeout",!1,c,f),u.setTimeout(function(){f.ontimeout&&f.ontimeout()},1e4),f.src=i}else c(!1)}function Kd(i,c){const h=new nn,f=new AbortController,x=setTimeout(()=>{f.abort(),sn(h,"TestPingServer: timeout",!1,c)},1e4);fetch(i,{signal:f.signal}).then(R=>{clearTimeout(x),R.ok?sn(h,"TestPingServer: ok",!0,c):sn(h,"TestPingServer: server error",!1,c)}).catch(()=>{clearTimeout(x),sn(h,"TestPingServer: error",!1,c)})}function sn(i,c,h,f,x){try{x&&(x.onload=null,x.onerror=null,x.onabort=null,x.ontimeout=null),f(h)}catch{}}function Qd(){this.g=new Hs}function Jd(i,c,h){const f=h||"";try{pt(i,function(x,R){let $=x;d(x)&&($=kn(x)),c.push(f+R+"="+encodeURIComponent($))})}catch(x){throw c.push(f+"type="+encodeURIComponent("_badmap")),x}}function Ys(i){this.l=i.Ub||null,this.j=i.eb||!1}M(Ys,tr),Ys.prototype.g=function(){return new Zs(this.l,this.j)},Ys.prototype.i=(function(i){return function(){return i}})({});function Zs(i,c){Be.call(this),this.D=i,this.o=c,this.m=void 0,this.status=this.readyState=0,this.responseType=this.responseText=this.response=this.statusText="",this.onreadystatechange=null,this.u=new Headers,this.h=null,this.B="GET",this.A="",this.g=!1,this.v=this.j=this.l=null}M(Zs,Be),n=Zs.prototype,n.open=function(i,c){if(this.readyState!=0)throw this.abort(),Error("Error reopening a connection");this.B=i,this.A=c,this.readyState=1,es(this)},n.send=function(i){if(this.readyState!=1)throw this.abort(),Error("need to call open() first. ");this.g=!0;const c={headers:this.u,method:this.B,credentials:this.m,cache:void 0};i&&(c.body=i),(this.D||u).fetch(new Request(this.A,c)).then(this.Sa.bind(this),this.ga.bind(this))},n.abort=function(){this.response=this.responseText="",this.u=new Headers,this.status=0,this.j&&this.j.cancel("Request was aborted.").catch(()=>{}),1<=this.readyState&&this.g&&this.readyState!=4&&(this.g=!1,Zr(this)),this.readyState=0},n.Sa=function(i){if(this.g&&(this.l=i,this.h||(this.status=this.l.status,this.statusText=this.l.statusText,this.h=i.headers,this.readyState=2,es(this)),this.g&&(this.readyState=3,es(this),this.g)))if(this.responseType==="arraybuffer")i.arrayBuffer().then(this.Qa.bind(this),this.ga.bind(this));else if(typeof u.ReadableStream<"u"&&"body"in i){if(this.j=i.body.getReader(),this.o){if(this.responseType)throw Error('responseType must be empty for "streamBinaryChunks" mode responses.');this.response=[]}else this.response=this.responseText="",this.v=new TextDecoder;ll(this)}else i.text().then(this.Ra.bind(this),this.ga.bind(this))};function ll(i){i.j.read().then(i.Pa.bind(i)).catch(i.ga.bind(i))}n.Pa=function(i){if(this.g){if(this.o&&i.value)this.response.push(i.value);else if(!this.o){var c=i.value?i.value:new Uint8Array(0);(c=this.v.decode(c,{stream:!i.done}))&&(this.response=this.responseText+=c)}i.done?Zr(this):es(this),this.readyState==3&&ll(this)}},n.Ra=function(i){this.g&&(this.response=this.responseText=i,Zr(this))},n.Qa=function(i){this.g&&(this.response=i,Zr(this))},n.ga=function(){this.g&&Zr(this)};function Zr(i){i.readyState=4,i.l=null,i.j=null,i.v=null,es(i)}n.setRequestHeader=function(i,c){this.u.append(i,c)},n.getResponseHeader=function(i){return this.h&&this.h.get(i.toLowerCase())||""},n.getAllResponseHeaders=function(){if(!this.h)return"";const i=[],c=this.h.entries();for(var h=c.next();!h.done;)h=h.value,i.push(h[0]+": "+h[1]),h=c.next();return i.join(`\r
`)};function es(i){i.onreadystatechange&&i.onreadystatechange.call(i)}Object.defineProperty(Zs.prototype,"withCredentials",{get:function(){return this.m==="include"},set:function(i){this.m=i?"include":"same-origin"}});function cl(i){let c="";return Ee(i,function(h,f){c+=f,c+=":",c+=h,c+=`\r
`}),c}function go(i,c,h){e:{for(f in h){var f=!1;break e}f=!0}f||(h=cl(h),typeof i=="string"?h!=null&&encodeURIComponent(String(h)):be(i,c,h))}function Ce(i){Be.call(this),this.headers=new Map,this.o=i||null,this.h=!1,this.v=this.g=null,this.D="",this.m=0,this.l="",this.j=this.B=this.u=this.A=!1,this.I=null,this.H="",this.J=!1}M(Ce,Be);var Xd=/^https?$/i,Yd=["POST","PUT"];n=Ce.prototype,n.Ha=function(i){this.J=i},n.ea=function(i,c,h,f){if(this.g)throw Error("[goog.net.XhrIo] Object is active with another request="+this.D+"; newUri="+i);c=c?c.toUpperCase():"GET",this.D=i,this.l="",this.m=0,this.A=!1,this.h=!0,this.g=this.o?this.o.g():F.g(),this.v=this.o?$r(this.o):$r(F),this.g.onreadystatechange=T(this.Ea,this);try{this.B=!0,this.g.open(c,String(i),!0),this.B=!1}catch(R){ul(this,R);return}if(i=h||"",h=new Map(this.headers),f)if(Object.getPrototypeOf(f)===Object.prototype)for(var x in f)h.set(x,f[x]);else if(typeof f.keys=="function"&&typeof f.get=="function")for(const R of f.keys())h.set(R,f.get(R));else throw Error("Unknown input type for opt_headers: "+String(f));f=Array.from(h.keys()).find(R=>R.toLowerCase()=="content-type"),x=u.FormData&&i instanceof u.FormData,!(0<=Array.prototype.indexOf.call(Yd,c,void 0))||f||x||h.set("Content-Type","application/x-www-form-urlencoded;charset=utf-8");for(const[R,$]of h)this.g.setRequestHeader(R,$);this.H&&(this.g.responseType=this.H),"withCredentials"in this.g&&this.g.withCredentials!==this.J&&(this.g.withCredentials=this.J);try{fl(this),this.u=!0,this.g.send(i),this.u=!1}catch(R){ul(this,R)}};function ul(i,c){i.h=!1,i.g&&(i.j=!0,i.g.abort(),i.j=!1),i.l=c,i.m=5,hl(i),ei(i)}function hl(i){i.A||(i.A=!0,$e(i,"complete"),$e(i,"error"))}n.abort=function(i){this.g&&this.h&&(this.h=!1,this.j=!0,this.g.abort(),this.j=!1,this.m=i||7,$e(this,"complete"),$e(this,"abort"),ei(this))},n.N=function(){this.g&&(this.h&&(this.h=!1,this.j=!0,this.g.abort(),this.j=!1),ei(this,!0)),Ce.aa.N.call(this)},n.Ea=function(){this.s||(this.B||this.u||this.j?dl(this):this.bb())},n.bb=function(){dl(this)};function dl(i){if(i.h&&typeof a<"u"&&(!i.v[1]||Mt(i)!=4||i.Z()!=2)){if(i.u&&Mt(i)==4)qs(i.Ea,0,i);else if($e(i,"readystatechange"),Mt(i)==4){i.h=!1;try{const $=i.Z();e:switch($){case 200:case 201:case 202:case 204:case 206:case 304:case 1223:var c=!0;break e;default:c=!1}var h;if(!(h=c)){var f;if(f=$===0){var x=String(i.D).match(Vn)[1]||null;!x&&u.self&&u.self.location&&(x=u.self.location.protocol.slice(0,-1)),f=!Xd.test(x?x.toLowerCase():"")}h=f}if(h)$e(i,"complete"),$e(i,"success");else{i.m=6;try{var R=2<Mt(i)?i.g.statusText:""}catch{R=""}i.l=R+" ["+i.Z()+"]",hl(i)}}finally{ei(i)}}}}function ei(i,c){if(i.g){fl(i);const h=i.g,f=i.v[0]?()=>{}:null;i.g=null,i.v=null,c||$e(i,"ready");try{h.onreadystatechange=f}catch{}}}function fl(i){i.I&&(u.clearTimeout(i.I),i.I=null)}n.isActive=function(){return!!this.g};function Mt(i){return i.g?i.g.readyState:0}n.Z=function(){try{return 2<Mt(this)?this.g.status:-1}catch{return-1}},n.oa=function(){try{return this.g?this.g.responseText:""}catch{return""}},n.Oa=function(i){if(this.g){var c=this.g.responseText;return i&&c.indexOf(i)==0&&(c=c.substring(i.length)),xt(c)}};function ml(i){try{if(!i.g)return null;if("response"in i.g)return i.g.response;switch(i.H){case"":case"text":return i.g.responseText;case"arraybuffer":if("mozResponseArrayBuffer"in i.g)return i.g.mozResponseArrayBuffer}return null}catch{return null}}function Zd(i){const c={};i=(i.g&&2<=Mt(i)&&i.g.getAllResponseHeaders()||"").split(`\r
`);for(let f=0;f<i.length;f++){if(ee(i[f]))continue;var h=b(i[f]);const x=h[0];if(h=h[1],typeof h!="string")continue;h=h.trim();const R=c[x]||[];c[x]=R,R.push(h)}I(c,function(f){return f.join(", ")})}n.Ba=function(){return this.m},n.Ka=function(){return typeof this.l=="string"?this.l:String(this.l)};function ts(i,c,h){return h&&h.internalChannelParams&&h.internalChannelParams[i]||c}function pl(i){this.Aa=0,this.i=[],this.j=new nn,this.ia=this.qa=this.I=this.W=this.g=this.ya=this.D=this.H=this.m=this.S=this.o=null,this.Ya=this.U=0,this.Va=ts("failFast",!1,i),this.F=this.C=this.u=this.s=this.l=null,this.X=!0,this.za=this.T=-1,this.Y=this.v=this.B=0,this.Ta=ts("baseRetryDelayMs",5e3,i),this.cb=ts("retryDelaySeedMs",1e4,i),this.Wa=ts("forwardChannelMaxRetries",2,i),this.wa=ts("forwardChannelRequestTimeoutMs",2e4,i),this.pa=i&&i.xmlHttpFactory||void 0,this.Xa=i&&i.Tb||void 0,this.Ca=i&&i.useFetchStreams||!1,this.L=void 0,this.J=i&&i.supportsCrossDomainXhr||!1,this.K="",this.h=new _t(i&&i.concurrentRequestLimit),this.Da=new Qd,this.P=i&&i.fastHandshake||!1,this.O=i&&i.encodeInitMessageHeaders||!1,this.P&&this.O&&(this.O=!1),this.Ua=i&&i.Rb||!1,i&&i.xa&&this.j.xa(),i&&i.forceLongPolling&&(this.X=!1),this.ba=!this.P&&this.X&&i&&i.detectBufferingProxy||!1,this.ja=void 0,i&&i.longPollingTimeout&&0<i.longPollingTimeout&&(this.ja=i.longPollingTimeout),this.ca=void 0,this.R=0,this.M=!1,this.ka=this.A=null}n=pl.prototype,n.la=8,n.G=1,n.connect=function(i,c,h,f){qe(0),this.W=i,this.H=c||{},h&&f!==void 0&&(this.H.OSID=h,this.H.OAID=f),this.F=this.X,this.I=bl(this,null,this.W),ni(this)};function _o(i){if(gl(i),i.G==3){var c=i.U++,h=vt(i.I);if(be(h,"SID",i.K),be(h,"RID",c),be(h,"TYPE","terminate"),ns(i,h),c=new B(i,i.j,c),c.L=2,c.v=Xs(vt(h)),h=!1,u.navigator&&u.navigator.sendBeacon)try{h=u.navigator.sendBeacon(c.v.toString(),"")}catch{}!h&&u.Image&&(new Image().src=c.v,h=!0),h||(c.g=xl(c.j,null),c.g.ea(c.v)),c.F=Date.now(),J(c)}Il(i)}function ti(i){i.g&&(vo(i),i.g.cancel(),i.g=null)}function gl(i){ti(i),i.u&&(u.clearTimeout(i.u),i.u=null),ri(i),i.h.cancel(),i.s&&(typeof i.s=="number"&&u.clearTimeout(i.s),i.s=null)}function ni(i){if(!ye(i.h)&&!i.s){i.s=!0;var c=i.Ga;An||Kn(),Jt||(An(),Jt=!0),Mr.add(c,i),i.B=0}}function ef(i,c){return Ve(i.h)>=i.h.j-(i.s?1:0)?!1:i.s?(i.i=c.D.concat(i.i),!0):i.G==1||i.G==2||i.B>=(i.Va?0:i.Wa)?!1:(i.s=tn(T(i.Ga,i,c),El(i,i.B)),i.B++,!0)}n.Ga=function(i){if(this.s)if(this.s=null,this.G==1){if(!i){this.U=Math.floor(1e5*Math.random()),i=this.U++;const x=new B(this,this.j,i);let R=this.o;if(this.S&&(R?(R=p(R),E(R,this.S)):R=this.S),this.m!==null||this.O||(x.H=R,R=null),this.P)e:{for(var c=0,h=0;h<this.i.length;h++){t:{var f=this.i[h];if("__data__"in f.map&&(f=f.map.__data__,typeof f=="string")){f=f.length;break t}f=void 0}if(f===void 0)break;if(c+=f,4096<c){c=h;break e}if(c===4096||h===this.i.length-1){c=h+1;break e}}c=1e3}else c=1e3;c=yl(this,x,c),h=vt(this.I),be(h,"RID",i),be(h,"CVER",22),this.D&&be(h,"X-HTTP-Session-Id",this.D),ns(this,h),R&&(this.O?c="headers="+encodeURIComponent(String(cl(R)))+"&"+c:this.m&&go(h,this.m,R)),yt(this.h,x),this.Ua&&be(h,"TYPE","init"),this.P?(be(h,"$req",c),be(h,"SID","null"),x.T=!0,z(x,h,null)):z(x,h,c),this.G=2}}else this.G==3&&(i?_l(this,i):this.i.length==0||ye(this.h)||_l(this))};function _l(i,c){var h;c?h=c.l:h=i.U++;const f=vt(i.I);be(f,"SID",i.K),be(f,"RID",h),be(f,"AID",i.T),ns(i,f),i.m&&i.o&&go(f,i.m,i.o),h=new B(i,i.j,h,i.B+1),i.m===null&&(h.H=i.o),c&&(i.i=c.D.concat(i.i)),c=yl(i,h,1e3),h.I=Math.round(.5*i.wa)+Math.round(.5*i.wa*Math.random()),yt(i.h,h),z(h,f,c)}function ns(i,c){i.H&&Ee(i.H,function(h,f){be(c,f,h)}),i.l&&pt({},function(h,f){be(c,f,h)})}function yl(i,c,h){h=Math.min(i.i.length,h);var f=i.l?T(i.l.Na,i.l,i):null;e:{var x=i.i;let R=-1;for(;;){const $=["count="+h];R==-1?0<h?(R=x[0].g,$.push("ofs="+R)):R=0:$.push("ofs="+R);let Ie=!0;for(let Qe=0;Qe<h;Qe++){let _e=x[Qe].g;const Ze=x[Qe].map;if(_e-=R,0>_e)R=Math.max(0,x[Qe].g-100),Ie=!1;else try{Jd(Ze,$,"req"+_e+"_")}catch{f&&f(Ze)}}if(Ie){f=$.join("&");break e}}}return i=i.i.splice(0,h),c.D=i,f}function vl(i){if(!i.g&&!i.u){i.Y=1;var c=i.Fa;An||Kn(),Jt||(An(),Jt=!0),Mr.add(c,i),i.v=0}}function yo(i){return i.g||i.u||3<=i.v?!1:(i.Y++,i.u=tn(T(i.Fa,i),El(i,i.v)),i.v++,!0)}n.Fa=function(){if(this.u=null,wl(this),this.ba&&!(this.M||this.g==null||0>=this.R)){var i=2*this.R;this.j.info("BP detection timer enabled: "+i),this.A=tn(T(this.ab,this),i)}},n.ab=function(){this.A&&(this.A=null,this.j.info("BP detection timeout reached."),this.j.info("Buffering proxy detected and switch to long-polling!"),this.F=!1,this.M=!0,qe(10),ti(this),wl(this))};function vo(i){i.A!=null&&(u.clearTimeout(i.A),i.A=null)}function wl(i){i.g=new B(i,i.j,"rpc",i.Y),i.m===null&&(i.g.H=i.o),i.g.O=0;var c=vt(i.qa);be(c,"RID","rpc"),be(c,"SID",i.K),be(c,"AID",i.T),be(c,"CI",i.F?"0":"1"),!i.F&&i.ja&&be(c,"TO",i.ja),be(c,"TYPE","xmlhttp"),ns(i,c),i.m&&i.o&&go(c,i.m,i.o),i.L&&(i.g.I=i.L);var h=i.g;i=i.ia,h.L=1,h.v=Xs(vt(c)),h.m=null,h.P=!0,ie(h,i)}n.Za=function(){this.C!=null&&(this.C=null,ti(this),yo(this),qe(19))};function ri(i){i.C!=null&&(u.clearTimeout(i.C),i.C=null)}function Tl(i,c){var h=null;if(i.g==c){ri(i),vo(i),i.g=null;var f=2}else if(at(i.h,c))h=c.D,sr(i.h,c),f=1;else return;if(i.G!=0){if(c.o)if(f==1){h=c.m?c.m.length:0,c=Date.now()-c.F;var x=i.B;f=Nn(),$e(f,new Gr(f,h)),ni(i)}else vl(i);else if(x=c.s,x==3||x==0&&0<c.X||!(f==1&&ef(i,c)||f==2&&yo(i)))switch(h&&0<h.length&&(c=i.h,c.i=c.i.concat(h)),x){case 1:On(i,5);break;case 4:On(i,10);break;case 3:On(i,6);break;default:On(i,2)}}}function El(i,c){let h=i.Ta+Math.floor(Math.random()*i.cb);return i.isActive()||(h*=2),h*c}function On(i,c){if(i.j.info("Error code "+c),c==2){var h=T(i.fb,i),f=i.Xa;const x=!f;f=new Ot(f||"//www.google.com/images/cleardot.gif"),u.location&&u.location.protocol=="http"||Dn(f,"https"),Xs(f),x?Gd(f.toString(),h):Kd(f.toString(),h)}else qe(2);i.G=0,i.l&&i.l.sa(c),Il(i),gl(i)}n.fb=function(i){i?(this.j.info("Successfully pinged google.com"),qe(2)):(this.j.info("Failed to ping google.com"),qe(1))};function Il(i){if(i.G=0,i.ka=[],i.l){const c=Kr(i.h);(c.length!=0||i.i.length!=0)&&(j(i.ka,c),j(i.ka,i.i),i.h.i.length=0,W(i.i),i.i.length=0),i.l.ra()}}function bl(i,c,h){var f=h instanceof Ot?vt(h):new Ot(h);if(f.g!="")c&&(f.g=c+"."+f.g),Js(f,f.s);else{var x=u.location;f=x.protocol,c=c?c+"."+x.hostname:x.hostname,x=+x.port;var R=new Ot(null);f&&Dn(R,f),c&&(R.g=c),x&&Js(R,x),h&&(R.l=h),f=R}return h=i.D,c=i.ya,h&&c&&be(f,h,c),be(f,"VER",i.la),ns(i,f),f}function xl(i,c,h){if(c&&!i.J)throw Error("Can't create secondary domain capable XhrIo object.");return c=i.Ca&&!i.pa?new Ce(new Ys({eb:h})):new Ce(i.pa),c.Ha(i.J),c}n.isActive=function(){return!!this.l&&this.l.isActive(this)};function Al(){}n=Al.prototype,n.ua=function(){},n.ta=function(){},n.sa=function(){},n.ra=function(){},n.isActive=function(){return!0},n.Na=function(){};function si(){}si.prototype.g=function(i,c){return new ht(i,c)};function ht(i,c){Be.call(this),this.g=new pl(c),this.l=i,this.h=c&&c.messageUrlParams||null,i=c&&c.messageHeaders||null,c&&c.clientProtocolHeaderRequired&&(i?i["X-Client-Protocol"]="webchannel":i={"X-Client-Protocol":"webchannel"}),this.g.o=i,i=c&&c.initMessageHeaders||null,c&&c.messageContentType&&(i?i["X-WebChannel-Content-Type"]=c.messageContentType:i={"X-WebChannel-Content-Type":c.messageContentType}),c&&c.va&&(i?i["X-WebChannel-Client-Profile"]=c.va:i={"X-WebChannel-Client-Profile":c.va}),this.g.S=i,(i=c&&c.Sb)&&!ee(i)&&(this.g.m=i),this.v=c&&c.supportsCrossDomainXhr||!1,this.u=c&&c.sendRawJson||!1,(c=c&&c.httpSessionIdParam)&&!ee(c)&&(this.g.D=c,i=this.h,i!==null&&c in i&&(i=this.h,c in i&&delete i[c])),this.j=new or(this)}M(ht,Be),ht.prototype.m=function(){this.g.l=this.j,this.v&&(this.g.J=!0),this.g.connect(this.l,this.h||void 0)},ht.prototype.close=function(){_o(this.g)},ht.prototype.o=function(i){var c=this.g;if(typeof i=="string"){var h={};h.__data__=i,i=h}else this.u&&(h={},h.__data__=kn(i),i=h);c.i.push(new Ke(c.Ya++,i)),c.G==3&&ni(c)},ht.prototype.N=function(){this.g.l=null,delete this.j,_o(this.g),delete this.g,ht.aa.N.call(this)};function Sl(i){nr.call(this),i.__headers__&&(this.headers=i.__headers__,this.statusCode=i.__status__,delete i.__headers__,delete i.__status__);var c=i.__sm__;if(c){e:{for(const h in c){i=h;break e}i=void 0}(this.i=i)&&(i=this.i,c=c!==null&&i in c?c[i]:void 0),this.data=c}else this.data=i}M(Sl,nr);function Rl(){rr.call(this),this.status=1}M(Rl,rr);function or(i){this.g=i}M(or,Al),or.prototype.ua=function(){$e(this.g,"a")},or.prototype.ta=function(i){$e(this.g,new Sl(i))},or.prototype.sa=function(i){$e(this.g,new Rl)},or.prototype.ra=function(){$e(this.g,"b")},si.prototype.createWebChannel=si.prototype.g,ht.prototype.send=ht.prototype.o,ht.prototype.open=ht.prototype.m,ht.prototype.close=ht.prototype.close,ah=function(){return new si},oh=function(){return Nn()},ih=At,Ho={mb:0,pb:1,qb:2,Jb:3,Ob:4,Lb:5,Mb:6,Kb:7,Ib:8,Nb:9,PROXY:10,NOPROXY:11,Gb:12,Cb:13,Db:14,Bb:15,Eb:16,Fb:17,ib:18,hb:19,jb:20},V.NO_ERROR=0,V.TIMEOUT=8,V.HTTP_ERROR=6,yi=V,O.COMPLETE="complete",sh=O,qr.EventType=Zt,Zt.OPEN="a",Zt.CLOSE="b",Zt.ERROR="c",Zt.MESSAGE="d",Be.prototype.listen=Be.prototype.K,rs=qr,Ce.prototype.listenOnce=Ce.prototype.L,Ce.prototype.getLastError=Ce.prototype.Ka,Ce.prototype.getLastErrorCode=Ce.prototype.Ba,Ce.prototype.getStatus=Ce.prototype.Z,Ce.prototype.getResponseJson=Ce.prototype.Oa,Ce.prototype.getResponseText=Ce.prototype.oa,Ce.prototype.send=Ce.prototype.ea,Ce.prototype.setWithCredentials=Ce.prototype.Ha,rh=Ce}).apply(typeof ai<"u"?ai:typeof self<"u"?self:typeof window<"u"?window:{});const oc="@firebase/firestore",ac="4.8.0";/**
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
 */let kr="11.10.0";/**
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
 */const qn=new ca("@firebase/firestore");function cr(){return qn.logLevel}function G(n,...e){if(qn.logLevel<=fe.DEBUG){const t=e.map(Ta);qn.debug(`Firestore (${kr}): ${n}`,...t)}}function Gt(n,...e){if(qn.logLevel<=fe.ERROR){const t=e.map(Ta);qn.error(`Firestore (${kr}): ${n}`,...t)}}function _n(n,...e){if(qn.logLevel<=fe.WARN){const t=e.map(Ta);qn.warn(`Firestore (${kr}): ${n}`,...t)}}function Ta(n){if(typeof n=="string")return n;try{/**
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
 */function Y(n,e,t){let r="Unexpected state";typeof e=="string"?r=e:t=e,lh(n,r,t)}function lh(n,e,t){let r=`FIRESTORE (${kr}) INTERNAL ASSERTION FAILED: ${e} (ID: ${n.toString(16)})`;if(t!==void 0)try{r+=" CONTEXT: "+JSON.stringify(t)}catch{r+=" CONTEXT: "+t}throw Gt(r),new Error(r)}function ge(n,e,t,r){let s="Unexpected state";typeof t=="string"?s=t:r=t,n||lh(e,s,r)}function se(n,e){return n}/**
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
 */const N={OK:"ok",CANCELLED:"cancelled",UNKNOWN:"unknown",INVALID_ARGUMENT:"invalid-argument",DEADLINE_EXCEEDED:"deadline-exceeded",NOT_FOUND:"not-found",ALREADY_EXISTS:"already-exists",PERMISSION_DENIED:"permission-denied",UNAUTHENTICATED:"unauthenticated",RESOURCE_EXHAUSTED:"resource-exhausted",FAILED_PRECONDITION:"failed-precondition",ABORTED:"aborted",OUT_OF_RANGE:"out-of-range",UNIMPLEMENTED:"unimplemented",INTERNAL:"internal",UNAVAILABLE:"unavailable",DATA_LOSS:"data-loss"};class K extends Qt{constructor(e,t){super(e,t),this.code=e,this.message=t,this.toString=()=>`${this.name}: [code=${this.code}]: ${this.message}`}}/**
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
 */class $t{constructor(){this.promise=new Promise(((e,t)=>{this.resolve=e,this.reject=t}))}}/**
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
 */class ch{constructor(e,t){this.user=t,this.type="OAuth",this.headers=new Map,this.headers.set("Authorization",`Bearer ${e}`)}}class Wg{getToken(){return Promise.resolve(null)}invalidateToken(){}start(e,t){e.enqueueRetryable((()=>t(nt.UNAUTHENTICATED)))}shutdown(){}}class Hg{constructor(e){this.token=e,this.changeListener=null}getToken(){return Promise.resolve(this.token)}invalidateToken(){}start(e,t){this.changeListener=t,e.enqueueRetryable((()=>t(this.token.user)))}shutdown(){this.changeListener=null}}class Gg{constructor(e){this.t=e,this.currentUser=nt.UNAUTHENTICATED,this.i=0,this.forceRefresh=!1,this.auth=null}start(e,t){ge(this.o===void 0,42304);let r=this.i;const s=l=>this.i!==r?(r=this.i,t(l)):Promise.resolve();let o=new $t;this.o=()=>{this.i++,this.currentUser=this.u(),o.resolve(),o=new $t,e.enqueueRetryable((()=>s(this.currentUser)))};const a=()=>{const l=o;e.enqueueRetryable((async()=>{await l.promise,await s(this.currentUser)}))},u=l=>{G("FirebaseAuthCredentialsProvider","Auth detected"),this.auth=l,this.o&&(this.auth.addAuthTokenListener(this.o),a())};this.t.onInit((l=>u(l))),setTimeout((()=>{if(!this.auth){const l=this.t.getImmediate({optional:!0});l?u(l):(G("FirebaseAuthCredentialsProvider","Auth not yet detected"),o.resolve(),o=new $t)}}),0),a()}getToken(){const e=this.i,t=this.forceRefresh;return this.forceRefresh=!1,this.auth?this.auth.getToken(t).then((r=>this.i!==e?(G("FirebaseAuthCredentialsProvider","getToken aborted due to token change."),this.getToken()):r?(ge(typeof r.accessToken=="string",31837,{l:r}),new ch(r.accessToken,this.currentUser)):null)):Promise.resolve(null)}invalidateToken(){this.forceRefresh=!0}shutdown(){this.auth&&this.o&&this.auth.removeAuthTokenListener(this.o),this.o=void 0}u(){const e=this.auth&&this.auth.getUid();return ge(e===null||typeof e=="string",2055,{h:e}),new nt(e)}}class Kg{constructor(e,t,r){this.P=e,this.T=t,this.I=r,this.type="FirstParty",this.user=nt.FIRST_PARTY,this.A=new Map}R(){return this.I?this.I():null}get headers(){this.A.set("X-Goog-AuthUser",this.P);const e=this.R();return e&&this.A.set("Authorization",e),this.T&&this.A.set("X-Goog-Iam-Authorization-Token",this.T),this.A}}class Qg{constructor(e,t,r){this.P=e,this.T=t,this.I=r}getToken(){return Promise.resolve(new Kg(this.P,this.T,this.I))}start(e,t){e.enqueueRetryable((()=>t(nt.FIRST_PARTY)))}shutdown(){}invalidateToken(){}}class lc{constructor(e){this.value=e,this.type="AppCheck",this.headers=new Map,e&&e.length>0&&this.headers.set("x-firebase-appcheck",this.value)}}class Jg{constructor(e,t){this.V=t,this.forceRefresh=!1,this.appCheck=null,this.m=null,this.p=null,gt(e)&&e.settings.appCheckToken&&(this.p=e.settings.appCheckToken)}start(e,t){ge(this.o===void 0,3512);const r=o=>{o.error!=null&&G("FirebaseAppCheckTokenProvider",`Error getting App Check token; using placeholder token instead. Error: ${o.error.message}`);const a=o.token!==this.m;return this.m=o.token,G("FirebaseAppCheckTokenProvider",`Received ${a?"new":"existing"} token.`),a?t(o.token):Promise.resolve()};this.o=o=>{e.enqueueRetryable((()=>r(o)))};const s=o=>{G("FirebaseAppCheckTokenProvider","AppCheck detected"),this.appCheck=o,this.o&&this.appCheck.addTokenListener(this.o)};this.V.onInit((o=>s(o))),setTimeout((()=>{if(!this.appCheck){const o=this.V.getImmediate({optional:!0});o?s(o):G("FirebaseAppCheckTokenProvider","AppCheck not yet detected")}}),0)}getToken(){if(this.p)return Promise.resolve(new lc(this.p));const e=this.forceRefresh;return this.forceRefresh=!1,this.appCheck?this.appCheck.getToken(e).then((t=>t?(ge(typeof t.token=="string",44558,{tokenResult:t}),this.m=t.token,new lc(t.token)):null)):Promise.resolve(null)}invalidateToken(){this.forceRefresh=!0}shutdown(){this.appCheck&&this.o&&this.appCheck.removeTokenListener(this.o),this.o=void 0}}/**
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
 */function uh(){return new TextEncoder}/**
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
 */class Ea{static newId(){const e="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",t=62*Math.floor(4.129032258064516);let r="";for(;r.length<20;){const s=Xg(40);for(let o=0;o<s.length;++o)r.length<20&&s[o]<t&&(r+=e.charAt(s[o]%62))}return r}}function he(n,e){return n<e?-1:n>e?1:0}function Go(n,e){let t=0;for(;t<n.length&&t<e.length;){const r=n.codePointAt(t),s=e.codePointAt(t);if(r!==s){if(r<128&&s<128)return he(r,s);{const o=uh(),a=Yg(o.encode(cc(n,t)),o.encode(cc(e,t)));return a!==0?a:he(r,s)}}t+=r>65535?2:1}return he(n.length,e.length)}function cc(n,e){return n.codePointAt(e)>65535?n.substring(e,e+2):n.substring(e,e+1)}function Yg(n,e){for(let t=0;t<n.length&&t<e.length;++t)if(n[t]!==e[t])return he(n[t],e[t]);return he(n.length,e.length)}function Ir(n,e,t){return n.length===e.length&&n.every(((r,s)=>t(r,e[s])))}/**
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
 */const uc="__name__";class St{constructor(e,t,r){t===void 0?t=0:t>e.length&&Y(637,{offset:t,range:e.length}),r===void 0?r=e.length-t:r>e.length-t&&Y(1746,{length:r,range:e.length-t}),this.segments=e,this.offset=t,this.len=r}get length(){return this.len}isEqual(e){return St.comparator(this,e)===0}child(e){const t=this.segments.slice(this.offset,this.limit());return e instanceof St?e.forEach((r=>{t.push(r)})):t.push(e),this.construct(t)}limit(){return this.offset+this.length}popFirst(e){return e=e===void 0?1:e,this.construct(this.segments,this.offset+e,this.length-e)}popLast(){return this.construct(this.segments,this.offset,this.length-1)}firstSegment(){return this.segments[this.offset]}lastSegment(){return this.get(this.length-1)}get(e){return this.segments[this.offset+e]}isEmpty(){return this.length===0}isPrefixOf(e){if(e.length<this.length)return!1;for(let t=0;t<this.length;t++)if(this.get(t)!==e.get(t))return!1;return!0}isImmediateParentOf(e){if(this.length+1!==e.length)return!1;for(let t=0;t<this.length;t++)if(this.get(t)!==e.get(t))return!1;return!0}forEach(e){for(let t=this.offset,r=this.limit();t<r;t++)e(this.segments[t])}toArray(){return this.segments.slice(this.offset,this.limit())}static comparator(e,t){const r=Math.min(e.length,t.length);for(let s=0;s<r;s++){const o=St.compareSegments(e.get(s),t.get(s));if(o!==0)return o}return he(e.length,t.length)}static compareSegments(e,t){const r=St.isNumericId(e),s=St.isNumericId(t);return r&&!s?-1:!r&&s?1:r&&s?St.extractNumericId(e).compare(St.extractNumericId(t)):Go(e,t)}static isNumericId(e){return e.startsWith("__id")&&e.endsWith("__")}static extractNumericId(e){return pn.fromString(e.substring(4,e.length-2))}}class Se extends St{construct(e,t,r){return new Se(e,t,r)}canonicalString(){return this.toArray().join("/")}toString(){return this.canonicalString()}toUriEncodedString(){return this.toArray().map(encodeURIComponent).join("/")}static fromString(...e){const t=[];for(const r of e){if(r.indexOf("//")>=0)throw new K(N.INVALID_ARGUMENT,`Invalid segment (${r}). Paths must not contain // in them.`);t.push(...r.split("/").filter((s=>s.length>0)))}return new Se(t)}static emptyPath(){return new Se([])}}const Zg=/^[_a-zA-Z][_a-zA-Z0-9]*$/;class Xe extends St{construct(e,t,r){return new Xe(e,t,r)}static isValidIdentifier(e){return Zg.test(e)}canonicalString(){return this.toArray().map((e=>(e=e.replace(/\\/g,"\\\\").replace(/`/g,"\\`"),Xe.isValidIdentifier(e)||(e="`"+e+"`"),e))).join(".")}toString(){return this.canonicalString()}isKeyField(){return this.length===1&&this.get(0)===uc}static keyField(){return new Xe([uc])}static fromServerFormat(e){const t=[];let r="",s=0;const o=()=>{if(r.length===0)throw new K(N.INVALID_ARGUMENT,`Invalid field path (${e}). Paths must not be empty, begin with '.', end with '.', or contain '..'`);t.push(r),r=""};let a=!1;for(;s<e.length;){const u=e[s];if(u==="\\"){if(s+1===e.length)throw new K(N.INVALID_ARGUMENT,"Path has trailing escape character: "+e);const l=e[s+1];if(l!=="\\"&&l!=="."&&l!=="`")throw new K(N.INVALID_ARGUMENT,"Path has invalid escape sequence: "+e);r+=l,s+=2}else u==="`"?(a=!a,s++):u!=="."||a?(r+=u,s++):(o(),s++)}if(o(),a)throw new K(N.INVALID_ARGUMENT,"Unterminated ` in path: "+e);return new Xe(t)}static emptyPath(){return new Xe([])}}/**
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
 */function e_(n,e,t){if(!t)throw new K(N.INVALID_ARGUMENT,`Function ${n}() cannot be called with an empty ${e}.`)}function t_(n,e,t,r){if(e===!0&&r===!0)throw new K(N.INVALID_ARGUMENT,`${n} and ${t} cannot be used together.`)}function hc(n){if(!Z.isDocumentKey(n))throw new K(N.INVALID_ARGUMENT,`Invalid document reference. Document references must have an even number of segments, but ${n} has ${n.length}.`)}function hh(n){return typeof n=="object"&&n!==null&&(Object.getPrototypeOf(n)===Object.prototype||Object.getPrototypeOf(n)===null)}function Ia(n){if(n===void 0)return"undefined";if(n===null)return"null";if(typeof n=="string")return n.length>20&&(n=`${n.substring(0,20)}...`),JSON.stringify(n);if(typeof n=="number"||typeof n=="boolean")return""+n;if(typeof n=="object"){if(n instanceof Array)return"an array";{const e=(function(r){return r.constructor?r.constructor.name:null})(n);return e?`a custom ${e} object`:"an object"}}return typeof n=="function"?"a function":Y(12329,{type:typeof n})}function Et(n,e){if("_delegate"in n&&(n=n._delegate),!(n instanceof e)){if(e.name===n.constructor.name)throw new K(N.INVALID_ARGUMENT,"Type does not match the expected instance. Did you pass a reference from a different Firestore SDK?");{const t=Ia(n);throw new K(N.INVALID_ARGUMENT,`Expected type '${e.name}', but it was: ${t}`)}}return n}/**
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
 */function Le(n,e){const t={typeString:n};return e&&(t.value=e),t}function Cs(n,e){if(!hh(n))throw new K(N.INVALID_ARGUMENT,"JSON must be an object");let t;for(const r in e)if(e[r]){const s=e[r].typeString,o="value"in e[r]?{value:e[r].value}:void 0;if(!(r in n)){t=`JSON missing required field: '${r}'`;break}const a=n[r];if(s&&typeof a!==s){t=`JSON field '${r}' must be a ${s}.`;break}if(o!==void 0&&a!==o.value){t=`Expected '${r}' field to equal '${o.value}'`;break}}if(t)throw new K(N.INVALID_ARGUMENT,t);return!0}/**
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
 */const dc=-62135596800,fc=1e6;class Re{static now(){return Re.fromMillis(Date.now())}static fromDate(e){return Re.fromMillis(e.getTime())}static fromMillis(e){const t=Math.floor(e/1e3),r=Math.floor((e-1e3*t)*fc);return new Re(t,r)}constructor(e,t){if(this.seconds=e,this.nanoseconds=t,t<0)throw new K(N.INVALID_ARGUMENT,"Timestamp nanoseconds out of range: "+t);if(t>=1e9)throw new K(N.INVALID_ARGUMENT,"Timestamp nanoseconds out of range: "+t);if(e<dc)throw new K(N.INVALID_ARGUMENT,"Timestamp seconds out of range: "+e);if(e>=253402300800)throw new K(N.INVALID_ARGUMENT,"Timestamp seconds out of range: "+e)}toDate(){return new Date(this.toMillis())}toMillis(){return 1e3*this.seconds+this.nanoseconds/fc}_compareTo(e){return this.seconds===e.seconds?he(this.nanoseconds,e.nanoseconds):he(this.seconds,e.seconds)}isEqual(e){return e.seconds===this.seconds&&e.nanoseconds===this.nanoseconds}toString(){return"Timestamp(seconds="+this.seconds+", nanoseconds="+this.nanoseconds+")"}toJSON(){return{type:Re._jsonSchemaVersion,seconds:this.seconds,nanoseconds:this.nanoseconds}}static fromJSON(e){if(Cs(e,Re._jsonSchema))return new Re(e.seconds,e.nanoseconds)}valueOf(){const e=this.seconds-dc;return String(e).padStart(12,"0")+"."+String(this.nanoseconds).padStart(9,"0")}}Re._jsonSchemaVersion="firestore/timestamp/1.0",Re._jsonSchema={type:Le("string",Re._jsonSchemaVersion),seconds:Le("number"),nanoseconds:Le("number")};/**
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
 */const gs=-1;function n_(n,e){const t=n.toTimestamp().seconds,r=n.toTimestamp().nanoseconds+1,s=ne.fromTimestamp(r===1e9?new Re(t+1,0):new Re(t,r));return new yn(s,Z.empty(),e)}function r_(n){return new yn(n.readTime,n.key,gs)}class yn{constructor(e,t,r){this.readTime=e,this.documentKey=t,this.largestBatchId=r}static min(){return new yn(ne.min(),Z.empty(),gs)}static max(){return new yn(ne.max(),Z.empty(),gs)}}function s_(n,e){let t=n.readTime.compareTo(e.readTime);return t!==0?t:(t=Z.comparator(n.documentKey,e.documentKey),t!==0?t:he(n.largestBatchId,e.largestBatchId))}/**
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
 */async function Nr(n){if(n.code!==N.FAILED_PRECONDITION||n.message!==i_)throw n;G("LocalStore","Unexpectedly lost primary lease")}/**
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
 */class k{constructor(e){this.nextCallback=null,this.catchCallback=null,this.result=void 0,this.error=void 0,this.isDone=!1,this.callbackAttached=!1,e((t=>{this.isDone=!0,this.result=t,this.nextCallback&&this.nextCallback(t)}),(t=>{this.isDone=!0,this.error=t,this.catchCallback&&this.catchCallback(t)}))}catch(e){return this.next(void 0,e)}next(e,t){return this.callbackAttached&&Y(59440),this.callbackAttached=!0,this.isDone?this.error?this.wrapFailure(t,this.error):this.wrapSuccess(e,this.result):new k(((r,s)=>{this.nextCallback=o=>{this.wrapSuccess(e,o).next(r,s)},this.catchCallback=o=>{this.wrapFailure(t,o).next(r,s)}}))}toPromise(){return new Promise(((e,t)=>{this.next(e,t)}))}wrapUserFunction(e){try{const t=e();return t instanceof k?t:k.resolve(t)}catch(t){return k.reject(t)}}wrapSuccess(e,t){return e?this.wrapUserFunction((()=>e(t))):k.resolve(t)}wrapFailure(e,t){return e?this.wrapUserFunction((()=>e(t))):k.reject(t)}static resolve(e){return new k(((t,r)=>{t(e)}))}static reject(e){return new k(((t,r)=>{r(e)}))}static waitFor(e){return new k(((t,r)=>{let s=0,o=0,a=!1;e.forEach((u=>{++s,u.next((()=>{++o,a&&o===s&&t()}),(l=>r(l)))})),a=!0,o===s&&t()}))}static or(e){let t=k.resolve(!1);for(const r of e)t=t.next((s=>s?k.resolve(s):r()));return t}static forEach(e,t){const r=[];return e.forEach(((s,o)=>{r.push(t.call(this,s,o))})),this.waitFor(r)}static mapArray(e,t){return new k(((r,s)=>{const o=e.length,a=new Array(o);let u=0;for(let l=0;l<o;l++){const d=l;t(e[d]).next((m=>{a[d]=m,++u,u===o&&r(a)}),(m=>s(m)))}}))}static doWhile(e,t){return new k(((r,s)=>{const o=()=>{e()===!0?t().next((()=>{o()}),s):r()};o()}))}}function a_(n){const e=n.match(/Android ([\d.]+)/i),t=e?e[1].split(".").slice(0,2).join("."):"-1";return Number(t)}function Vr(n){return n.name==="IndexedDbTransactionError"}/**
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
 */class Ji{constructor(e,t){this.previousValue=e,t&&(t.sequenceNumberHandler=r=>this._e(r),this.ae=r=>t.writeSequenceNumber(r))}_e(e){return this.previousValue=Math.max(e,this.previousValue),this.previousValue}next(){const e=++this.previousValue;return this.ae&&this.ae(e),e}}Ji.ue=-1;/**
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
 */const ba=-1;function ks(n){return n==null}function Vi(n){return n===0&&1/n==-1/0}function l_(n){return typeof n=="number"&&Number.isInteger(n)&&!Vi(n)&&n<=Number.MAX_SAFE_INTEGER&&n>=Number.MIN_SAFE_INTEGER}/**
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
 */const dh="";function c_(n){let e="";for(let t=0;t<n.length;t++)e.length>0&&(e=mc(e)),e=u_(n.get(t),e);return mc(e)}function u_(n,e){let t=e;const r=n.length;for(let s=0;s<r;s++){const o=n.charAt(s);switch(o){case"\0":t+="";break;case dh:t+="";break;default:t+=o}}return t}function mc(n){return n+dh+""}/**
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
 */function pc(n){let e=0;for(const t in n)Object.prototype.hasOwnProperty.call(n,t)&&e++;return e}function bn(n,e){for(const t in n)Object.prototype.hasOwnProperty.call(n,t)&&e(t,n[t])}function fh(n){for(const e in n)if(Object.prototype.hasOwnProperty.call(n,e))return!1;return!0}/**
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
 */class Pe{constructor(e,t){this.comparator=e,this.root=t||Je.EMPTY}insert(e,t){return new Pe(this.comparator,this.root.insert(e,t,this.comparator).copy(null,null,Je.BLACK,null,null))}remove(e){return new Pe(this.comparator,this.root.remove(e,this.comparator).copy(null,null,Je.BLACK,null,null))}get(e){let t=this.root;for(;!t.isEmpty();){const r=this.comparator(e,t.key);if(r===0)return t.value;r<0?t=t.left:r>0&&(t=t.right)}return null}indexOf(e){let t=0,r=this.root;for(;!r.isEmpty();){const s=this.comparator(e,r.key);if(s===0)return t+r.left.size;s<0?r=r.left:(t+=r.left.size+1,r=r.right)}return-1}isEmpty(){return this.root.isEmpty()}get size(){return this.root.size}minKey(){return this.root.minKey()}maxKey(){return this.root.maxKey()}inorderTraversal(e){return this.root.inorderTraversal(e)}forEach(e){this.inorderTraversal(((t,r)=>(e(t,r),!1)))}toString(){const e=[];return this.inorderTraversal(((t,r)=>(e.push(`${t}:${r}`),!1))),`{${e.join(", ")}}`}reverseTraversal(e){return this.root.reverseTraversal(e)}getIterator(){return new li(this.root,null,this.comparator,!1)}getIteratorFrom(e){return new li(this.root,e,this.comparator,!1)}getReverseIterator(){return new li(this.root,null,this.comparator,!0)}getReverseIteratorFrom(e){return new li(this.root,e,this.comparator,!0)}}class li{constructor(e,t,r,s){this.isReverse=s,this.nodeStack=[];let o=1;for(;!e.isEmpty();)if(o=t?r(e.key,t):1,t&&s&&(o*=-1),o<0)e=this.isReverse?e.left:e.right;else{if(o===0){this.nodeStack.push(e);break}this.nodeStack.push(e),e=this.isReverse?e.right:e.left}}getNext(){let e=this.nodeStack.pop();const t={key:e.key,value:e.value};if(this.isReverse)for(e=e.left;!e.isEmpty();)this.nodeStack.push(e),e=e.right;else for(e=e.right;!e.isEmpty();)this.nodeStack.push(e),e=e.left;return t}hasNext(){return this.nodeStack.length>0}peek(){if(this.nodeStack.length===0)return null;const e=this.nodeStack[this.nodeStack.length-1];return{key:e.key,value:e.value}}}class Je{constructor(e,t,r,s,o){this.key=e,this.value=t,this.color=r??Je.RED,this.left=s??Je.EMPTY,this.right=o??Je.EMPTY,this.size=this.left.size+1+this.right.size}copy(e,t,r,s,o){return new Je(e??this.key,t??this.value,r??this.color,s??this.left,o??this.right)}isEmpty(){return!1}inorderTraversal(e){return this.left.inorderTraversal(e)||e(this.key,this.value)||this.right.inorderTraversal(e)}reverseTraversal(e){return this.right.reverseTraversal(e)||e(this.key,this.value)||this.left.reverseTraversal(e)}min(){return this.left.isEmpty()?this:this.left.min()}minKey(){return this.min().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(e,t,r){let s=this;const o=r(e,s.key);return s=o<0?s.copy(null,null,null,s.left.insert(e,t,r),null):o===0?s.copy(null,t,null,null,null):s.copy(null,null,null,null,s.right.insert(e,t,r)),s.fixUp()}removeMin(){if(this.left.isEmpty())return Je.EMPTY;let e=this;return e.left.isRed()||e.left.left.isRed()||(e=e.moveRedLeft()),e=e.copy(null,null,null,e.left.removeMin(),null),e.fixUp()}remove(e,t){let r,s=this;if(t(e,s.key)<0)s.left.isEmpty()||s.left.isRed()||s.left.left.isRed()||(s=s.moveRedLeft()),s=s.copy(null,null,null,s.left.remove(e,t),null);else{if(s.left.isRed()&&(s=s.rotateRight()),s.right.isEmpty()||s.right.isRed()||s.right.left.isRed()||(s=s.moveRedRight()),t(e,s.key)===0){if(s.right.isEmpty())return Je.EMPTY;r=s.right.min(),s=s.copy(r.key,r.value,null,null,s.right.removeMin())}s=s.copy(null,null,null,null,s.right.remove(e,t))}return s.fixUp()}isRed(){return this.color}fixUp(){let e=this;return e.right.isRed()&&!e.left.isRed()&&(e=e.rotateLeft()),e.left.isRed()&&e.left.left.isRed()&&(e=e.rotateRight()),e.left.isRed()&&e.right.isRed()&&(e=e.colorFlip()),e}moveRedLeft(){let e=this.colorFlip();return e.right.left.isRed()&&(e=e.copy(null,null,null,null,e.right.rotateRight()),e=e.rotateLeft(),e=e.colorFlip()),e}moveRedRight(){let e=this.colorFlip();return e.left.left.isRed()&&(e=e.rotateRight(),e=e.colorFlip()),e}rotateLeft(){const e=this.copy(null,null,Je.RED,null,this.right.left);return this.right.copy(null,null,this.color,e,null)}rotateRight(){const e=this.copy(null,null,Je.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,e)}colorFlip(){const e=this.left.copy(null,null,!this.left.color,null,null),t=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,e,t)}checkMaxDepth(){const e=this.check();return Math.pow(2,e)<=this.size+1}check(){if(this.isRed()&&this.left.isRed())throw Y(43730,{key:this.key,value:this.value});if(this.right.isRed())throw Y(14113,{key:this.key,value:this.value});const e=this.left.check();if(e!==this.right.check())throw Y(27949);return e+(this.isRed()?0:1)}}Je.EMPTY=null,Je.RED=!0,Je.BLACK=!1;Je.EMPTY=new class{constructor(){this.size=0}get key(){throw Y(57766)}get value(){throw Y(16141)}get color(){throw Y(16727)}get left(){throw Y(29726)}get right(){throw Y(36894)}copy(e,t,r,s,o){return this}insert(e,t,r){return new Je(e,t)}remove(e,t){return this}isEmpty(){return!0}inorderTraversal(e){return!1}reverseTraversal(e){return!1}minKey(){return null}maxKey(){return null}isRed(){return!1}checkMaxDepth(){return!0}check(){return 0}};/**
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
 */class Fe{constructor(e){this.comparator=e,this.data=new Pe(this.comparator)}has(e){return this.data.get(e)!==null}first(){return this.data.minKey()}last(){return this.data.maxKey()}get size(){return this.data.size}indexOf(e){return this.data.indexOf(e)}forEach(e){this.data.inorderTraversal(((t,r)=>(e(t),!1)))}forEachInRange(e,t){const r=this.data.getIteratorFrom(e[0]);for(;r.hasNext();){const s=r.getNext();if(this.comparator(s.key,e[1])>=0)return;t(s.key)}}forEachWhile(e,t){let r;for(r=t!==void 0?this.data.getIteratorFrom(t):this.data.getIterator();r.hasNext();)if(!e(r.getNext().key))return}firstAfterOrEqual(e){const t=this.data.getIteratorFrom(e);return t.hasNext()?t.getNext().key:null}getIterator(){return new gc(this.data.getIterator())}getIteratorFrom(e){return new gc(this.data.getIteratorFrom(e))}add(e){return this.copy(this.data.remove(e).insert(e,!0))}delete(e){return this.has(e)?this.copy(this.data.remove(e)):this}isEmpty(){return this.data.isEmpty()}unionWith(e){let t=this;return t.size<e.size&&(t=e,e=this),e.forEach((r=>{t=t.add(r)})),t}isEqual(e){if(!(e instanceof Fe)||this.size!==e.size)return!1;const t=this.data.getIterator(),r=e.data.getIterator();for(;t.hasNext();){const s=t.getNext().key,o=r.getNext().key;if(this.comparator(s,o)!==0)return!1}return!0}toArray(){const e=[];return this.forEach((t=>{e.push(t)})),e}toString(){const e=[];return this.forEach((t=>e.push(t))),"SortedSet("+e.toString()+")"}copy(e){const t=new Fe(this.comparator);return t.data=e,t}}class gc{constructor(e){this.iter=e}getNext(){return this.iter.getNext().key}hasNext(){return this.iter.hasNext()}}/**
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
 */class ft{constructor(e){this.fields=e,e.sort(Xe.comparator)}static empty(){return new ft([])}unionWith(e){let t=new Fe(Xe.comparator);for(const r of this.fields)t=t.add(r);for(const r of e)t=t.add(r);return new ft(t.toArray())}covers(e){for(const t of this.fields)if(t.isPrefixOf(e))return!0;return!1}isEqual(e){return Ir(this.fields,e.fields,((t,r)=>t.isEqual(r)))}}/**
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
 */class mh extends Error{constructor(){super(...arguments),this.name="Base64DecodeError"}}/**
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
 */class Ye{constructor(e){this.binaryString=e}static fromBase64String(e){const t=(function(s){try{return atob(s)}catch(o){throw typeof DOMException<"u"&&o instanceof DOMException?new mh("Invalid base64 string: "+o):o}})(e);return new Ye(t)}static fromUint8Array(e){const t=(function(s){let o="";for(let a=0;a<s.length;++a)o+=String.fromCharCode(s[a]);return o})(e);return new Ye(t)}[Symbol.iterator](){let e=0;return{next:()=>e<this.binaryString.length?{value:this.binaryString.charCodeAt(e++),done:!1}:{value:void 0,done:!0}}}toBase64(){return(function(t){return btoa(t)})(this.binaryString)}toUint8Array(){return(function(t){const r=new Uint8Array(t.length);for(let s=0;s<t.length;s++)r[s]=t.charCodeAt(s);return r})(this.binaryString)}approximateByteSize(){return 2*this.binaryString.length}compareTo(e){return he(this.binaryString,e.binaryString)}isEqual(e){return this.binaryString===e.binaryString}}Ye.EMPTY_BYTE_STRING=new Ye("");const h_=new RegExp(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.(\d+))?Z$/);function vn(n){if(ge(!!n,39018),typeof n=="string"){let e=0;const t=h_.exec(n);if(ge(!!t,46558,{timestamp:n}),t[1]){let s=t[1];s=(s+"000000000").substr(0,9),e=Number(s)}const r=new Date(n);return{seconds:Math.floor(r.getTime()/1e3),nanos:e}}return{seconds:De(n.seconds),nanos:De(n.nanos)}}function De(n){return typeof n=="number"?n:typeof n=="string"?Number(n):0}function wn(n){return typeof n=="string"?Ye.fromBase64String(n):Ye.fromUint8Array(n)}/**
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
 */const ph="server_timestamp",gh="__type__",_h="__previous_value__",yh="__local_write_time__";function xa(n){var e,t;return((t=(((e=n==null?void 0:n.mapValue)===null||e===void 0?void 0:e.fields)||{})[gh])===null||t===void 0?void 0:t.stringValue)===ph}function Xi(n){const e=n.mapValue.fields[_h];return xa(e)?Xi(e):e}function _s(n){const e=vn(n.mapValue.fields[yh].timestampValue);return new Re(e.seconds,e.nanos)}/**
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
 */class d_{constructor(e,t,r,s,o,a,u,l,d,m){this.databaseId=e,this.appId=t,this.persistenceKey=r,this.host=s,this.ssl=o,this.forceLongPolling=a,this.autoDetectLongPolling=u,this.longPollingOptions=l,this.useFetchStreams=d,this.isUsingEmulator=m}}const Di="(default)";class ys{constructor(e,t){this.projectId=e,this.database=t||Di}static empty(){return new ys("","")}get isDefaultDatabase(){return this.database===Di}isEqual(e){return e instanceof ys&&e.projectId===this.projectId&&e.database===this.database}}/**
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
 */const vh="__type__",f_="__max__",ci={mapValue:{}},wh="__vector__",Oi="value";function Tn(n){return"nullValue"in n?0:"booleanValue"in n?1:"integerValue"in n||"doubleValue"in n?2:"timestampValue"in n?3:"stringValue"in n?5:"bytesValue"in n?6:"referenceValue"in n?7:"geoPointValue"in n?8:"arrayValue"in n?9:"mapValue"in n?xa(n)?4:p_(n)?9007199254740991:m_(n)?10:11:Y(28295,{value:n})}function Vt(n,e){if(n===e)return!0;const t=Tn(n);if(t!==Tn(e))return!1;switch(t){case 0:case 9007199254740991:return!0;case 1:return n.booleanValue===e.booleanValue;case 4:return _s(n).isEqual(_s(e));case 3:return(function(s,o){if(typeof s.timestampValue=="string"&&typeof o.timestampValue=="string"&&s.timestampValue.length===o.timestampValue.length)return s.timestampValue===o.timestampValue;const a=vn(s.timestampValue),u=vn(o.timestampValue);return a.seconds===u.seconds&&a.nanos===u.nanos})(n,e);case 5:return n.stringValue===e.stringValue;case 6:return(function(s,o){return wn(s.bytesValue).isEqual(wn(o.bytesValue))})(n,e);case 7:return n.referenceValue===e.referenceValue;case 8:return(function(s,o){return De(s.geoPointValue.latitude)===De(o.geoPointValue.latitude)&&De(s.geoPointValue.longitude)===De(o.geoPointValue.longitude)})(n,e);case 2:return(function(s,o){if("integerValue"in s&&"integerValue"in o)return De(s.integerValue)===De(o.integerValue);if("doubleValue"in s&&"doubleValue"in o){const a=De(s.doubleValue),u=De(o.doubleValue);return a===u?Vi(a)===Vi(u):isNaN(a)&&isNaN(u)}return!1})(n,e);case 9:return Ir(n.arrayValue.values||[],e.arrayValue.values||[],Vt);case 10:case 11:return(function(s,o){const a=s.mapValue.fields||{},u=o.mapValue.fields||{};if(pc(a)!==pc(u))return!1;for(const l in a)if(a.hasOwnProperty(l)&&(u[l]===void 0||!Vt(a[l],u[l])))return!1;return!0})(n,e);default:return Y(52216,{left:n})}}function vs(n,e){return(n.values||[]).find((t=>Vt(t,e)))!==void 0}function br(n,e){if(n===e)return 0;const t=Tn(n),r=Tn(e);if(t!==r)return he(t,r);switch(t){case 0:case 9007199254740991:return 0;case 1:return he(n.booleanValue,e.booleanValue);case 2:return(function(o,a){const u=De(o.integerValue||o.doubleValue),l=De(a.integerValue||a.doubleValue);return u<l?-1:u>l?1:u===l?0:isNaN(u)?isNaN(l)?0:-1:1})(n,e);case 3:return _c(n.timestampValue,e.timestampValue);case 4:return _c(_s(n),_s(e));case 5:return Go(n.stringValue,e.stringValue);case 6:return(function(o,a){const u=wn(o),l=wn(a);return u.compareTo(l)})(n.bytesValue,e.bytesValue);case 7:return(function(o,a){const u=o.split("/"),l=a.split("/");for(let d=0;d<u.length&&d<l.length;d++){const m=he(u[d],l[d]);if(m!==0)return m}return he(u.length,l.length)})(n.referenceValue,e.referenceValue);case 8:return(function(o,a){const u=he(De(o.latitude),De(a.latitude));return u!==0?u:he(De(o.longitude),De(a.longitude))})(n.geoPointValue,e.geoPointValue);case 9:return yc(n.arrayValue,e.arrayValue);case 10:return(function(o,a){var u,l,d,m;const w=o.fields||{},T=a.fields||{},S=(u=w[Oi])===null||u===void 0?void 0:u.arrayValue,M=(l=T[Oi])===null||l===void 0?void 0:l.arrayValue,W=he(((d=S==null?void 0:S.values)===null||d===void 0?void 0:d.length)||0,((m=M==null?void 0:M.values)===null||m===void 0?void 0:m.length)||0);return W!==0?W:yc(S,M)})(n.mapValue,e.mapValue);case 11:return(function(o,a){if(o===ci.mapValue&&a===ci.mapValue)return 0;if(o===ci.mapValue)return 1;if(a===ci.mapValue)return-1;const u=o.fields||{},l=Object.keys(u),d=a.fields||{},m=Object.keys(d);l.sort(),m.sort();for(let w=0;w<l.length&&w<m.length;++w){const T=Go(l[w],m[w]);if(T!==0)return T;const S=br(u[l[w]],d[m[w]]);if(S!==0)return S}return he(l.length,m.length)})(n.mapValue,e.mapValue);default:throw Y(23264,{le:t})}}function _c(n,e){if(typeof n=="string"&&typeof e=="string"&&n.length===e.length)return he(n,e);const t=vn(n),r=vn(e),s=he(t.seconds,r.seconds);return s!==0?s:he(t.nanos,r.nanos)}function yc(n,e){const t=n.values||[],r=e.values||[];for(let s=0;s<t.length&&s<r.length;++s){const o=br(t[s],r[s]);if(o)return o}return he(t.length,r.length)}function xr(n){return Ko(n)}function Ko(n){return"nullValue"in n?"null":"booleanValue"in n?""+n.booleanValue:"integerValue"in n?""+n.integerValue:"doubleValue"in n?""+n.doubleValue:"timestampValue"in n?(function(t){const r=vn(t);return`time(${r.seconds},${r.nanos})`})(n.timestampValue):"stringValue"in n?n.stringValue:"bytesValue"in n?(function(t){return wn(t).toBase64()})(n.bytesValue):"referenceValue"in n?(function(t){return Z.fromName(t).toString()})(n.referenceValue):"geoPointValue"in n?(function(t){return`geo(${t.latitude},${t.longitude})`})(n.geoPointValue):"arrayValue"in n?(function(t){let r="[",s=!0;for(const o of t.values||[])s?s=!1:r+=",",r+=Ko(o);return r+"]"})(n.arrayValue):"mapValue"in n?(function(t){const r=Object.keys(t.fields||{}).sort();let s="{",o=!0;for(const a of r)o?o=!1:s+=",",s+=`${a}:${Ko(t.fields[a])}`;return s+"}"})(n.mapValue):Y(61005,{value:n})}function vi(n){switch(Tn(n)){case 0:case 1:return 4;case 2:return 8;case 3:case 8:return 16;case 4:const e=Xi(n);return e?16+vi(e):16;case 5:return 2*n.stringValue.length;case 6:return wn(n.bytesValue).approximateByteSize();case 7:return n.referenceValue.length;case 9:return(function(r){return(r.values||[]).reduce(((s,o)=>s+vi(o)),0)})(n.arrayValue);case 10:case 11:return(function(r){let s=0;return bn(r.fields,((o,a)=>{s+=o.length+vi(a)})),s})(n.mapValue);default:throw Y(13486,{value:n})}}function Qo(n){return!!n&&"integerValue"in n}function Aa(n){return!!n&&"arrayValue"in n}function vc(n){return!!n&&"nullValue"in n}function wc(n){return!!n&&"doubleValue"in n&&isNaN(Number(n.doubleValue))}function wi(n){return!!n&&"mapValue"in n}function m_(n){var e,t;return((t=(((e=n==null?void 0:n.mapValue)===null||e===void 0?void 0:e.fields)||{})[vh])===null||t===void 0?void 0:t.stringValue)===wh}function cs(n){if(n.geoPointValue)return{geoPointValue:Object.assign({},n.geoPointValue)};if(n.timestampValue&&typeof n.timestampValue=="object")return{timestampValue:Object.assign({},n.timestampValue)};if(n.mapValue){const e={mapValue:{fields:{}}};return bn(n.mapValue.fields,((t,r)=>e.mapValue.fields[t]=cs(r))),e}if(n.arrayValue){const e={arrayValue:{values:[]}};for(let t=0;t<(n.arrayValue.values||[]).length;++t)e.arrayValue.values[t]=cs(n.arrayValue.values[t]);return e}return Object.assign({},n)}function p_(n){return(((n.mapValue||{}).fields||{}).__type__||{}).stringValue===f_}/**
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
 */class it{constructor(e){this.value=e}static empty(){return new it({mapValue:{}})}field(e){if(e.isEmpty())return this.value;{let t=this.value;for(let r=0;r<e.length-1;++r)if(t=(t.mapValue.fields||{})[e.get(r)],!wi(t))return null;return t=(t.mapValue.fields||{})[e.lastSegment()],t||null}}set(e,t){this.getFieldsMap(e.popLast())[e.lastSegment()]=cs(t)}setAll(e){let t=Xe.emptyPath(),r={},s=[];e.forEach(((a,u)=>{if(!t.isImmediateParentOf(u)){const l=this.getFieldsMap(t);this.applyChanges(l,r,s),r={},s=[],t=u.popLast()}a?r[u.lastSegment()]=cs(a):s.push(u.lastSegment())}));const o=this.getFieldsMap(t);this.applyChanges(o,r,s)}delete(e){const t=this.field(e.popLast());wi(t)&&t.mapValue.fields&&delete t.mapValue.fields[e.lastSegment()]}isEqual(e){return Vt(this.value,e.value)}getFieldsMap(e){let t=this.value;t.mapValue.fields||(t.mapValue={fields:{}});for(let r=0;r<e.length;++r){let s=t.mapValue.fields[e.get(r)];wi(s)&&s.mapValue.fields||(s={mapValue:{fields:{}}},t.mapValue.fields[e.get(r)]=s),t=s}return t.mapValue.fields}applyChanges(e,t,r){bn(t,((s,o)=>e[s]=o));for(const s of r)delete e[s]}clone(){return new it(cs(this.value))}}function Th(n){const e=[];return bn(n.fields,((t,r)=>{const s=new Xe([t]);if(wi(r)){const o=Th(r.mapValue).fields;if(o.length===0)e.push(s);else for(const a of o)e.push(s.child(a))}else e.push(s)})),new ft(e)}/**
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
 */class He{constructor(e,t,r,s,o,a,u){this.key=e,this.documentType=t,this.version=r,this.readTime=s,this.createTime=o,this.data=a,this.documentState=u}static newInvalidDocument(e){return new He(e,0,ne.min(),ne.min(),ne.min(),it.empty(),0)}static newFoundDocument(e,t,r,s){return new He(e,1,t,ne.min(),r,s,0)}static newNoDocument(e,t){return new He(e,2,t,ne.min(),ne.min(),it.empty(),0)}static newUnknownDocument(e,t){return new He(e,3,t,ne.min(),ne.min(),it.empty(),2)}convertToFoundDocument(e,t){return!this.createTime.isEqual(ne.min())||this.documentType!==2&&this.documentType!==0||(this.createTime=e),this.version=e,this.documentType=1,this.data=t,this.documentState=0,this}convertToNoDocument(e){return this.version=e,this.documentType=2,this.data=it.empty(),this.documentState=0,this}convertToUnknownDocument(e){return this.version=e,this.documentType=3,this.data=it.empty(),this.documentState=2,this}setHasCommittedMutations(){return this.documentState=2,this}setHasLocalMutations(){return this.documentState=1,this.version=ne.min(),this}setReadTime(e){return this.readTime=e,this}get hasLocalMutations(){return this.documentState===1}get hasCommittedMutations(){return this.documentState===2}get hasPendingWrites(){return this.hasLocalMutations||this.hasCommittedMutations}isValidDocument(){return this.documentType!==0}isFoundDocument(){return this.documentType===1}isNoDocument(){return this.documentType===2}isUnknownDocument(){return this.documentType===3}isEqual(e){return e instanceof He&&this.key.isEqual(e.key)&&this.version.isEqual(e.version)&&this.documentType===e.documentType&&this.documentState===e.documentState&&this.data.isEqual(e.data)}mutableCopy(){return new He(this.key,this.documentType,this.version,this.readTime,this.createTime,this.data.clone(),this.documentState)}toString(){return`Document(${this.key}, ${this.version}, ${JSON.stringify(this.data.value)}, {createTime: ${this.createTime}}), {documentType: ${this.documentType}}), {documentState: ${this.documentState}})`}}/**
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
 */class Mi{constructor(e,t){this.position=e,this.inclusive=t}}function Tc(n,e,t){let r=0;for(let s=0;s<n.position.length;s++){const o=e[s],a=n.position[s];if(o.field.isKeyField()?r=Z.comparator(Z.fromName(a.referenceValue),t.key):r=br(a,t.data.field(o.field)),o.dir==="desc"&&(r*=-1),r!==0)break}return r}function Ec(n,e){if(n===null)return e===null;if(e===null||n.inclusive!==e.inclusive||n.position.length!==e.position.length)return!1;for(let t=0;t<n.position.length;t++)if(!Vt(n.position[t],e.position[t]))return!1;return!0}/**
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
 */class Li{constructor(e,t="asc"){this.field=e,this.dir=t}}function g_(n,e){return n.dir===e.dir&&n.field.isEqual(e.field)}/**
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
 */class Eh{}class je extends Eh{constructor(e,t,r){super(),this.field=e,this.op=t,this.value=r}static create(e,t,r){return e.isKeyField()?t==="in"||t==="not-in"?this.createKeyFieldInFilter(e,t,r):new y_(e,t,r):t==="array-contains"?new T_(e,r):t==="in"?new E_(e,r):t==="not-in"?new I_(e,r):t==="array-contains-any"?new b_(e,r):new je(e,t,r)}static createKeyFieldInFilter(e,t,r){return t==="in"?new v_(e,r):new w_(e,r)}matches(e){const t=e.data.field(this.field);return this.op==="!="?t!==null&&t.nullValue===void 0&&this.matchesComparison(br(t,this.value)):t!==null&&Tn(this.value)===Tn(t)&&this.matchesComparison(br(t,this.value))}matchesComparison(e){switch(this.op){case"<":return e<0;case"<=":return e<=0;case"==":return e===0;case"!=":return e!==0;case">":return e>0;case">=":return e>=0;default:return Y(47266,{operator:this.op})}}isInequality(){return["<","<=",">",">=","!=","not-in"].indexOf(this.op)>=0}getFlattenedFilters(){return[this]}getFilters(){return[this]}}class Dt extends Eh{constructor(e,t){super(),this.filters=e,this.op=t,this.he=null}static create(e,t){return new Dt(e,t)}matches(e){return Ih(this)?this.filters.find((t=>!t.matches(e)))===void 0:this.filters.find((t=>t.matches(e)))!==void 0}getFlattenedFilters(){return this.he!==null||(this.he=this.filters.reduce(((e,t)=>e.concat(t.getFlattenedFilters())),[])),this.he}getFilters(){return Object.assign([],this.filters)}}function Ih(n){return n.op==="and"}function bh(n){return __(n)&&Ih(n)}function __(n){for(const e of n.filters)if(e instanceof Dt)return!1;return!0}function Jo(n){if(n instanceof je)return n.field.canonicalString()+n.op.toString()+xr(n.value);if(bh(n))return n.filters.map((e=>Jo(e))).join(",");{const e=n.filters.map((t=>Jo(t))).join(",");return`${n.op}(${e})`}}function xh(n,e){return n instanceof je?(function(r,s){return s instanceof je&&r.op===s.op&&r.field.isEqual(s.field)&&Vt(r.value,s.value)})(n,e):n instanceof Dt?(function(r,s){return s instanceof Dt&&r.op===s.op&&r.filters.length===s.filters.length?r.filters.reduce(((o,a,u)=>o&&xh(a,s.filters[u])),!0):!1})(n,e):void Y(19439)}function Ah(n){return n instanceof je?(function(t){return`${t.field.canonicalString()} ${t.op} ${xr(t.value)}`})(n):n instanceof Dt?(function(t){return t.op.toString()+" {"+t.getFilters().map(Ah).join(" ,")+"}"})(n):"Filter"}class y_ extends je{constructor(e,t,r){super(e,t,r),this.key=Z.fromName(r.referenceValue)}matches(e){const t=Z.comparator(e.key,this.key);return this.matchesComparison(t)}}class v_ extends je{constructor(e,t){super(e,"in",t),this.keys=Sh("in",t)}matches(e){return this.keys.some((t=>t.isEqual(e.key)))}}class w_ extends je{constructor(e,t){super(e,"not-in",t),this.keys=Sh("not-in",t)}matches(e){return!this.keys.some((t=>t.isEqual(e.key)))}}function Sh(n,e){var t;return(((t=e.arrayValue)===null||t===void 0?void 0:t.values)||[]).map((r=>Z.fromName(r.referenceValue)))}class T_ extends je{constructor(e,t){super(e,"array-contains",t)}matches(e){const t=e.data.field(this.field);return Aa(t)&&vs(t.arrayValue,this.value)}}class E_ extends je{constructor(e,t){super(e,"in",t)}matches(e){const t=e.data.field(this.field);return t!==null&&vs(this.value.arrayValue,t)}}class I_ extends je{constructor(e,t){super(e,"not-in",t)}matches(e){if(vs(this.value.arrayValue,{nullValue:"NULL_VALUE"}))return!1;const t=e.data.field(this.field);return t!==null&&t.nullValue===void 0&&!vs(this.value.arrayValue,t)}}class b_ extends je{constructor(e,t){super(e,"array-contains-any",t)}matches(e){const t=e.data.field(this.field);return!(!Aa(t)||!t.arrayValue.values)&&t.arrayValue.values.some((r=>vs(this.value.arrayValue,r)))}}/**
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
 */class x_{constructor(e,t=null,r=[],s=[],o=null,a=null,u=null){this.path=e,this.collectionGroup=t,this.orderBy=r,this.filters=s,this.limit=o,this.startAt=a,this.endAt=u,this.Pe=null}}function Ic(n,e=null,t=[],r=[],s=null,o=null,a=null){return new x_(n,e,t,r,s,o,a)}function Sa(n){const e=se(n);if(e.Pe===null){let t=e.path.canonicalString();e.collectionGroup!==null&&(t+="|cg:"+e.collectionGroup),t+="|f:",t+=e.filters.map((r=>Jo(r))).join(","),t+="|ob:",t+=e.orderBy.map((r=>(function(o){return o.field.canonicalString()+o.dir})(r))).join(","),ks(e.limit)||(t+="|l:",t+=e.limit),e.startAt&&(t+="|lb:",t+=e.startAt.inclusive?"b:":"a:",t+=e.startAt.position.map((r=>xr(r))).join(",")),e.endAt&&(t+="|ub:",t+=e.endAt.inclusive?"a:":"b:",t+=e.endAt.position.map((r=>xr(r))).join(",")),e.Pe=t}return e.Pe}function Ra(n,e){if(n.limit!==e.limit||n.orderBy.length!==e.orderBy.length)return!1;for(let t=0;t<n.orderBy.length;t++)if(!g_(n.orderBy[t],e.orderBy[t]))return!1;if(n.filters.length!==e.filters.length)return!1;for(let t=0;t<n.filters.length;t++)if(!xh(n.filters[t],e.filters[t]))return!1;return n.collectionGroup===e.collectionGroup&&!!n.path.isEqual(e.path)&&!!Ec(n.startAt,e.startAt)&&Ec(n.endAt,e.endAt)}function Xo(n){return Z.isDocumentKey(n.path)&&n.collectionGroup===null&&n.filters.length===0}/**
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
 */class Yi{constructor(e,t=null,r=[],s=[],o=null,a="F",u=null,l=null){this.path=e,this.collectionGroup=t,this.explicitOrderBy=r,this.filters=s,this.limit=o,this.limitType=a,this.startAt=u,this.endAt=l,this.Te=null,this.Ie=null,this.de=null,this.startAt,this.endAt}}function A_(n,e,t,r,s,o,a,u){return new Yi(n,e,t,r,s,o,a,u)}function Zi(n){return new Yi(n)}function bc(n){return n.filters.length===0&&n.limit===null&&n.startAt==null&&n.endAt==null&&(n.explicitOrderBy.length===0||n.explicitOrderBy.length===1&&n.explicitOrderBy[0].field.isKeyField())}function S_(n){return n.collectionGroup!==null}function us(n){const e=se(n);if(e.Te===null){e.Te=[];const t=new Set;for(const o of e.explicitOrderBy)e.Te.push(o),t.add(o.field.canonicalString());const r=e.explicitOrderBy.length>0?e.explicitOrderBy[e.explicitOrderBy.length-1].dir:"asc";(function(a){let u=new Fe(Xe.comparator);return a.filters.forEach((l=>{l.getFlattenedFilters().forEach((d=>{d.isInequality()&&(u=u.add(d.field))}))})),u})(e).forEach((o=>{t.has(o.canonicalString())||o.isKeyField()||e.Te.push(new Li(o,r))})),t.has(Xe.keyField().canonicalString())||e.Te.push(new Li(Xe.keyField(),r))}return e.Te}function Ct(n){const e=se(n);return e.Ie||(e.Ie=R_(e,us(n))),e.Ie}function R_(n,e){if(n.limitType==="F")return Ic(n.path,n.collectionGroup,e,n.filters,n.limit,n.startAt,n.endAt);{e=e.map((s=>{const o=s.dir==="desc"?"asc":"desc";return new Li(s.field,o)}));const t=n.endAt?new Mi(n.endAt.position,n.endAt.inclusive):null,r=n.startAt?new Mi(n.startAt.position,n.startAt.inclusive):null;return Ic(n.path,n.collectionGroup,e,n.filters,n.limit,t,r)}}function Yo(n,e,t){return new Yi(n.path,n.collectionGroup,n.explicitOrderBy.slice(),n.filters.slice(),e,t,n.startAt,n.endAt)}function eo(n,e){return Ra(Ct(n),Ct(e))&&n.limitType===e.limitType}function Rh(n){return`${Sa(Ct(n))}|lt:${n.limitType}`}function ur(n){return`Query(target=${(function(t){let r=t.path.canonicalString();return t.collectionGroup!==null&&(r+=" collectionGroup="+t.collectionGroup),t.filters.length>0&&(r+=`, filters: [${t.filters.map((s=>Ah(s))).join(", ")}]`),ks(t.limit)||(r+=", limit: "+t.limit),t.orderBy.length>0&&(r+=`, orderBy: [${t.orderBy.map((s=>(function(a){return`${a.field.canonicalString()} (${a.dir})`})(s))).join(", ")}]`),t.startAt&&(r+=", startAt: ",r+=t.startAt.inclusive?"b:":"a:",r+=t.startAt.position.map((s=>xr(s))).join(",")),t.endAt&&(r+=", endAt: ",r+=t.endAt.inclusive?"a:":"b:",r+=t.endAt.position.map((s=>xr(s))).join(",")),`Target(${r})`})(Ct(n))}; limitType=${n.limitType})`}function to(n,e){return e.isFoundDocument()&&(function(r,s){const o=s.key.path;return r.collectionGroup!==null?s.key.hasCollectionId(r.collectionGroup)&&r.path.isPrefixOf(o):Z.isDocumentKey(r.path)?r.path.isEqual(o):r.path.isImmediateParentOf(o)})(n,e)&&(function(r,s){for(const o of us(r))if(!o.field.isKeyField()&&s.data.field(o.field)===null)return!1;return!0})(n,e)&&(function(r,s){for(const o of r.filters)if(!o.matches(s))return!1;return!0})(n,e)&&(function(r,s){return!(r.startAt&&!(function(a,u,l){const d=Tc(a,u,l);return a.inclusive?d<=0:d<0})(r.startAt,us(r),s)||r.endAt&&!(function(a,u,l){const d=Tc(a,u,l);return a.inclusive?d>=0:d>0})(r.endAt,us(r),s))})(n,e)}function P_(n){return n.collectionGroup||(n.path.length%2==1?n.path.lastSegment():n.path.get(n.path.length-2))}function Ph(n){return(e,t)=>{let r=!1;for(const s of us(n)){const o=C_(s,e,t);if(o!==0)return o;r=r||s.field.isKeyField()}return 0}}function C_(n,e,t){const r=n.field.isKeyField()?Z.comparator(e.key,t.key):(function(o,a,u){const l=a.data.field(o),d=u.data.field(o);return l!==null&&d!==null?br(l,d):Y(42886)})(n.field,e,t);switch(n.dir){case"asc":return r;case"desc":return-1*r;default:return Y(19790,{direction:n.dir})}}/**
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
 */class Hn{constructor(e,t){this.mapKeyFn=e,this.equalsFn=t,this.inner={},this.innerSize=0}get(e){const t=this.mapKeyFn(e),r=this.inner[t];if(r!==void 0){for(const[s,o]of r)if(this.equalsFn(s,e))return o}}has(e){return this.get(e)!==void 0}set(e,t){const r=this.mapKeyFn(e),s=this.inner[r];if(s===void 0)return this.inner[r]=[[e,t]],void this.innerSize++;for(let o=0;o<s.length;o++)if(this.equalsFn(s[o][0],e))return void(s[o]=[e,t]);s.push([e,t]),this.innerSize++}delete(e){const t=this.mapKeyFn(e),r=this.inner[t];if(r===void 0)return!1;for(let s=0;s<r.length;s++)if(this.equalsFn(r[s][0],e))return r.length===1?delete this.inner[t]:r.splice(s,1),this.innerSize--,!0;return!1}forEach(e){bn(this.inner,((t,r)=>{for(const[s,o]of r)e(s,o)}))}isEmpty(){return fh(this.inner)}size(){return this.innerSize}}/**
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
 */const k_=new Pe(Z.comparator);function Kt(){return k_}const Ch=new Pe(Z.comparator);function ss(...n){let e=Ch;for(const t of n)e=e.insert(t.key,t);return e}function kh(n){let e=Ch;return n.forEach(((t,r)=>e=e.insert(t,r.overlayedDocument))),e}function Fn(){return hs()}function Nh(){return hs()}function hs(){return new Hn((n=>n.toString()),((n,e)=>n.isEqual(e)))}const N_=new Pe(Z.comparator),V_=new Fe(Z.comparator);function me(...n){let e=V_;for(const t of n)e=e.add(t);return e}const D_=new Fe(he);function O_(){return D_}/**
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
 */function Pa(n,e){if(n.useProto3Json){if(isNaN(e))return{doubleValue:"NaN"};if(e===1/0)return{doubleValue:"Infinity"};if(e===-1/0)return{doubleValue:"-Infinity"}}return{doubleValue:Vi(e)?"-0":e}}function Vh(n){return{integerValue:""+n}}function M_(n,e){return l_(e)?Vh(e):Pa(n,e)}/**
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
 */class no{constructor(){this._=void 0}}function L_(n,e,t){return n instanceof ji?(function(s,o){const a={fields:{[gh]:{stringValue:ph},[yh]:{timestampValue:{seconds:s.seconds,nanos:s.nanoseconds}}}};return o&&xa(o)&&(o=Xi(o)),o&&(a.fields[_h]=o),{mapValue:a}})(t,e):n instanceof ws?Oh(n,e):n instanceof Ts?Mh(n,e):(function(s,o){const a=Dh(s,o),u=xc(a)+xc(s.Ee);return Qo(a)&&Qo(s.Ee)?Vh(u):Pa(s.serializer,u)})(n,e)}function j_(n,e,t){return n instanceof ws?Oh(n,e):n instanceof Ts?Mh(n,e):t}function Dh(n,e){return n instanceof Fi?(function(r){return Qo(r)||(function(o){return!!o&&"doubleValue"in o})(r)})(e)?e:{integerValue:0}:null}class ji extends no{}class ws extends no{constructor(e){super(),this.elements=e}}function Oh(n,e){const t=Lh(e);for(const r of n.elements)t.some((s=>Vt(s,r)))||t.push(r);return{arrayValue:{values:t}}}class Ts extends no{constructor(e){super(),this.elements=e}}function Mh(n,e){let t=Lh(e);for(const r of n.elements)t=t.filter((s=>!Vt(s,r)));return{arrayValue:{values:t}}}class Fi extends no{constructor(e,t){super(),this.serializer=e,this.Ee=t}}function xc(n){return De(n.integerValue||n.doubleValue)}function Lh(n){return Aa(n)&&n.arrayValue.values?n.arrayValue.values.slice():[]}function F_(n,e){return n.field.isEqual(e.field)&&(function(r,s){return r instanceof ws&&s instanceof ws||r instanceof Ts&&s instanceof Ts?Ir(r.elements,s.elements,Vt):r instanceof Fi&&s instanceof Fi?Vt(r.Ee,s.Ee):r instanceof ji&&s instanceof ji})(n.transform,e.transform)}class U_{constructor(e,t){this.version=e,this.transformResults=t}}class ot{constructor(e,t){this.updateTime=e,this.exists=t}static none(){return new ot}static exists(e){return new ot(void 0,e)}static updateTime(e){return new ot(e)}get isNone(){return this.updateTime===void 0&&this.exists===void 0}isEqual(e){return this.exists===e.exists&&(this.updateTime?!!e.updateTime&&this.updateTime.isEqual(e.updateTime):!e.updateTime)}}function Ti(n,e){return n.updateTime!==void 0?e.isFoundDocument()&&e.version.isEqual(n.updateTime):n.exists===void 0||n.exists===e.isFoundDocument()}class ro{}function jh(n,e){if(!n.hasLocalMutations||e&&e.fields.length===0)return null;if(e===null)return n.isNoDocument()?new Ca(n.key,ot.none()):new Ns(n.key,n.data,ot.none());{const t=n.data,r=it.empty();let s=new Fe(Xe.comparator);for(let o of e.fields)if(!s.has(o)){let a=t.field(o);a===null&&o.length>1&&(o=o.popLast(),a=t.field(o)),a===null?r.delete(o):r.set(o,a),s=s.add(o)}return new xn(n.key,r,new ft(s.toArray()),ot.none())}}function B_(n,e,t){n instanceof Ns?(function(s,o,a){const u=s.value.clone(),l=Sc(s.fieldTransforms,o,a.transformResults);u.setAll(l),o.convertToFoundDocument(a.version,u).setHasCommittedMutations()})(n,e,t):n instanceof xn?(function(s,o,a){if(!Ti(s.precondition,o))return void o.convertToUnknownDocument(a.version);const u=Sc(s.fieldTransforms,o,a.transformResults),l=o.data;l.setAll(Fh(s)),l.setAll(u),o.convertToFoundDocument(a.version,l).setHasCommittedMutations()})(n,e,t):(function(s,o,a){o.convertToNoDocument(a.version).setHasCommittedMutations()})(0,e,t)}function ds(n,e,t,r){return n instanceof Ns?(function(o,a,u,l){if(!Ti(o.precondition,a))return u;const d=o.value.clone(),m=Rc(o.fieldTransforms,l,a);return d.setAll(m),a.convertToFoundDocument(a.version,d).setHasLocalMutations(),null})(n,e,t,r):n instanceof xn?(function(o,a,u,l){if(!Ti(o.precondition,a))return u;const d=Rc(o.fieldTransforms,l,a),m=a.data;return m.setAll(Fh(o)),m.setAll(d),a.convertToFoundDocument(a.version,m).setHasLocalMutations(),u===null?null:u.unionWith(o.fieldMask.fields).unionWith(o.fieldTransforms.map((w=>w.field)))})(n,e,t,r):(function(o,a,u){return Ti(o.precondition,a)?(a.convertToNoDocument(a.version).setHasLocalMutations(),null):u})(n,e,t)}function $_(n,e){let t=null;for(const r of n.fieldTransforms){const s=e.data.field(r.field),o=Dh(r.transform,s||null);o!=null&&(t===null&&(t=it.empty()),t.set(r.field,o))}return t||null}function Ac(n,e){return n.type===e.type&&!!n.key.isEqual(e.key)&&!!n.precondition.isEqual(e.precondition)&&!!(function(r,s){return r===void 0&&s===void 0||!(!r||!s)&&Ir(r,s,((o,a)=>F_(o,a)))})(n.fieldTransforms,e.fieldTransforms)&&(n.type===0?n.value.isEqual(e.value):n.type!==1||n.data.isEqual(e.data)&&n.fieldMask.isEqual(e.fieldMask))}class Ns extends ro{constructor(e,t,r,s=[]){super(),this.key=e,this.value=t,this.precondition=r,this.fieldTransforms=s,this.type=0}getFieldMask(){return null}}class xn extends ro{constructor(e,t,r,s,o=[]){super(),this.key=e,this.data=t,this.fieldMask=r,this.precondition=s,this.fieldTransforms=o,this.type=1}getFieldMask(){return this.fieldMask}}function Fh(n){const e=new Map;return n.fieldMask.fields.forEach((t=>{if(!t.isEmpty()){const r=n.data.field(t);e.set(t,r)}})),e}function Sc(n,e,t){const r=new Map;ge(n.length===t.length,32656,{Ae:t.length,Re:n.length});for(let s=0;s<t.length;s++){const o=n[s],a=o.transform,u=e.data.field(o.field);r.set(o.field,j_(a,u,t[s]))}return r}function Rc(n,e,t){const r=new Map;for(const s of n){const o=s.transform,a=t.data.field(s.field);r.set(s.field,L_(o,a,e))}return r}class Ca extends ro{constructor(e,t){super(),this.key=e,this.precondition=t,this.type=2,this.fieldTransforms=[]}getFieldMask(){return null}}class Uh extends ro{constructor(e,t){super(),this.key=e,this.precondition=t,this.type=3,this.fieldTransforms=[]}getFieldMask(){return null}}/**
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
 */class q_{constructor(e,t,r,s){this.batchId=e,this.localWriteTime=t,this.baseMutations=r,this.mutations=s}applyToRemoteDocument(e,t){const r=t.mutationResults;for(let s=0;s<this.mutations.length;s++){const o=this.mutations[s];o.key.isEqual(e.key)&&B_(o,e,r[s])}}applyToLocalView(e,t){for(const r of this.baseMutations)r.key.isEqual(e.key)&&(t=ds(r,e,t,this.localWriteTime));for(const r of this.mutations)r.key.isEqual(e.key)&&(t=ds(r,e,t,this.localWriteTime));return t}applyToLocalDocumentSet(e,t){const r=Nh();return this.mutations.forEach((s=>{const o=e.get(s.key),a=o.overlayedDocument;let u=this.applyToLocalView(a,o.mutatedFields);u=t.has(s.key)?null:u;const l=jh(a,u);l!==null&&r.set(s.key,l),a.isValidDocument()||a.convertToNoDocument(ne.min())})),r}keys(){return this.mutations.reduce(((e,t)=>e.add(t.key)),me())}isEqual(e){return this.batchId===e.batchId&&Ir(this.mutations,e.mutations,((t,r)=>Ac(t,r)))&&Ir(this.baseMutations,e.baseMutations,((t,r)=>Ac(t,r)))}}class ka{constructor(e,t,r,s){this.batch=e,this.commitVersion=t,this.mutationResults=r,this.docVersions=s}static from(e,t,r){ge(e.mutations.length===r.length,58842,{Ve:e.mutations.length,me:r.length});let s=(function(){return N_})();const o=e.mutations;for(let a=0;a<o.length;a++)s=s.insert(o[a].key,r[a].version);return new ka(e,t,r,s)}}/**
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
 */var Me,pe;function Bh(n){switch(n){case N.OK:return Y(64938);case N.CANCELLED:case N.UNKNOWN:case N.DEADLINE_EXCEEDED:case N.RESOURCE_EXHAUSTED:case N.INTERNAL:case N.UNAVAILABLE:case N.UNAUTHENTICATED:return!1;case N.INVALID_ARGUMENT:case N.NOT_FOUND:case N.ALREADY_EXISTS:case N.PERMISSION_DENIED:case N.FAILED_PRECONDITION:case N.ABORTED:case N.OUT_OF_RANGE:case N.UNIMPLEMENTED:case N.DATA_LOSS:return!0;default:return Y(15467,{code:n})}}function $h(n){if(n===void 0)return Gt("GRPC error has no .code"),N.UNKNOWN;switch(n){case Me.OK:return N.OK;case Me.CANCELLED:return N.CANCELLED;case Me.UNKNOWN:return N.UNKNOWN;case Me.DEADLINE_EXCEEDED:return N.DEADLINE_EXCEEDED;case Me.RESOURCE_EXHAUSTED:return N.RESOURCE_EXHAUSTED;case Me.INTERNAL:return N.INTERNAL;case Me.UNAVAILABLE:return N.UNAVAILABLE;case Me.UNAUTHENTICATED:return N.UNAUTHENTICATED;case Me.INVALID_ARGUMENT:return N.INVALID_ARGUMENT;case Me.NOT_FOUND:return N.NOT_FOUND;case Me.ALREADY_EXISTS:return N.ALREADY_EXISTS;case Me.PERMISSION_DENIED:return N.PERMISSION_DENIED;case Me.FAILED_PRECONDITION:return N.FAILED_PRECONDITION;case Me.ABORTED:return N.ABORTED;case Me.OUT_OF_RANGE:return N.OUT_OF_RANGE;case Me.UNIMPLEMENTED:return N.UNIMPLEMENTED;case Me.DATA_LOSS:return N.DATA_LOSS;default:return Y(39323,{code:n})}}(pe=Me||(Me={}))[pe.OK=0]="OK",pe[pe.CANCELLED=1]="CANCELLED",pe[pe.UNKNOWN=2]="UNKNOWN",pe[pe.INVALID_ARGUMENT=3]="INVALID_ARGUMENT",pe[pe.DEADLINE_EXCEEDED=4]="DEADLINE_EXCEEDED",pe[pe.NOT_FOUND=5]="NOT_FOUND",pe[pe.ALREADY_EXISTS=6]="ALREADY_EXISTS",pe[pe.PERMISSION_DENIED=7]="PERMISSION_DENIED",pe[pe.UNAUTHENTICATED=16]="UNAUTHENTICATED",pe[pe.RESOURCE_EXHAUSTED=8]="RESOURCE_EXHAUSTED",pe[pe.FAILED_PRECONDITION=9]="FAILED_PRECONDITION",pe[pe.ABORTED=10]="ABORTED",pe[pe.OUT_OF_RANGE=11]="OUT_OF_RANGE",pe[pe.UNIMPLEMENTED=12]="UNIMPLEMENTED",pe[pe.INTERNAL=13]="INTERNAL",pe[pe.UNAVAILABLE=14]="UNAVAILABLE",pe[pe.DATA_LOSS=15]="DATA_LOSS";/**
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
 */const H_=new pn([4294967295,4294967295],0);function Pc(n){const e=uh().encode(n),t=new nh;return t.update(e),new Uint8Array(t.digest())}function Cc(n){const e=new DataView(n.buffer),t=e.getUint32(0,!0),r=e.getUint32(4,!0),s=e.getUint32(8,!0),o=e.getUint32(12,!0);return[new pn([t,r],0),new pn([s,o],0)]}class Na{constructor(e,t,r){if(this.bitmap=e,this.padding=t,this.hashCount=r,t<0||t>=8)throw new is(`Invalid padding: ${t}`);if(r<0)throw new is(`Invalid hash count: ${r}`);if(e.length>0&&this.hashCount===0)throw new is(`Invalid hash count: ${r}`);if(e.length===0&&t!==0)throw new is(`Invalid padding when bitmap length is 0: ${t}`);this.fe=8*e.length-t,this.ge=pn.fromNumber(this.fe)}pe(e,t,r){let s=e.add(t.multiply(pn.fromNumber(r)));return s.compare(H_)===1&&(s=new pn([s.getBits(0),s.getBits(1)],0)),s.modulo(this.ge).toNumber()}ye(e){return!!(this.bitmap[Math.floor(e/8)]&1<<e%8)}mightContain(e){if(this.fe===0)return!1;const t=Pc(e),[r,s]=Cc(t);for(let o=0;o<this.hashCount;o++){const a=this.pe(r,s,o);if(!this.ye(a))return!1}return!0}static create(e,t,r){const s=e%8==0?0:8-e%8,o=new Uint8Array(Math.ceil(e/8)),a=new Na(o,s,t);return r.forEach((u=>a.insert(u))),a}insert(e){if(this.fe===0)return;const t=Pc(e),[r,s]=Cc(t);for(let o=0;o<this.hashCount;o++){const a=this.pe(r,s,o);this.we(a)}}we(e){const t=Math.floor(e/8),r=e%8;this.bitmap[t]|=1<<r}}class is extends Error{constructor(){super(...arguments),this.name="BloomFilterError"}}/**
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
 */class so{constructor(e,t,r,s,o){this.snapshotVersion=e,this.targetChanges=t,this.targetMismatches=r,this.documentUpdates=s,this.resolvedLimboDocuments=o}static createSynthesizedRemoteEventForCurrentChange(e,t,r){const s=new Map;return s.set(e,Vs.createSynthesizedTargetChangeForCurrentChange(e,t,r)),new so(ne.min(),s,new Pe(he),Kt(),me())}}class Vs{constructor(e,t,r,s,o){this.resumeToken=e,this.current=t,this.addedDocuments=r,this.modifiedDocuments=s,this.removedDocuments=o}static createSynthesizedTargetChangeForCurrentChange(e,t,r){return new Vs(r,t,me(),me(),me())}}/**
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
 */class Ei{constructor(e,t,r,s){this.Se=e,this.removedTargetIds=t,this.key=r,this.be=s}}class qh{constructor(e,t){this.targetId=e,this.De=t}}class zh{constructor(e,t,r=Ye.EMPTY_BYTE_STRING,s=null){this.state=e,this.targetIds=t,this.resumeToken=r,this.cause=s}}class kc{constructor(){this.ve=0,this.Ce=Nc(),this.Fe=Ye.EMPTY_BYTE_STRING,this.Me=!1,this.xe=!0}get current(){return this.Me}get resumeToken(){return this.Fe}get Oe(){return this.ve!==0}get Ne(){return this.xe}Be(e){e.approximateByteSize()>0&&(this.xe=!0,this.Fe=e)}Le(){let e=me(),t=me(),r=me();return this.Ce.forEach(((s,o)=>{switch(o){case 0:e=e.add(s);break;case 2:t=t.add(s);break;case 1:r=r.add(s);break;default:Y(38017,{changeType:o})}})),new Vs(this.Fe,this.Me,e,t,r)}ke(){this.xe=!1,this.Ce=Nc()}qe(e,t){this.xe=!0,this.Ce=this.Ce.insert(e,t)}Qe(e){this.xe=!0,this.Ce=this.Ce.remove(e)}$e(){this.ve+=1}Ue(){this.ve-=1,ge(this.ve>=0,3241,{ve:this.ve})}Ke(){this.xe=!0,this.Me=!0}}class G_{constructor(e){this.We=e,this.Ge=new Map,this.ze=Kt(),this.je=ui(),this.Je=ui(),this.He=new Pe(he)}Ye(e){for(const t of e.Se)e.be&&e.be.isFoundDocument()?this.Ze(t,e.be):this.Xe(t,e.key,e.be);for(const t of e.removedTargetIds)this.Xe(t,e.key,e.be)}et(e){this.forEachTarget(e,(t=>{const r=this.tt(t);switch(e.state){case 0:this.nt(t)&&r.Be(e.resumeToken);break;case 1:r.Ue(),r.Oe||r.ke(),r.Be(e.resumeToken);break;case 2:r.Ue(),r.Oe||this.removeTarget(t);break;case 3:this.nt(t)&&(r.Ke(),r.Be(e.resumeToken));break;case 4:this.nt(t)&&(this.rt(t),r.Be(e.resumeToken));break;default:Y(56790,{state:e.state})}}))}forEachTarget(e,t){e.targetIds.length>0?e.targetIds.forEach(t):this.Ge.forEach(((r,s)=>{this.nt(s)&&t(s)}))}it(e){const t=e.targetId,r=e.De.count,s=this.st(t);if(s){const o=s.target;if(Xo(o))if(r===0){const a=new Z(o.path);this.Xe(t,a,He.newNoDocument(a,ne.min()))}else ge(r===1,20013,{expectedCount:r});else{const a=this.ot(t);if(a!==r){const u=this._t(e),l=u?this.ut(u,e,a):1;if(l!==0){this.rt(t);const d=l===2?"TargetPurposeExistenceFilterMismatchBloom":"TargetPurposeExistenceFilterMismatch";this.He=this.He.insert(t,d)}}}}}_t(e){const t=e.De.unchangedNames;if(!t||!t.bits)return null;const{bits:{bitmap:r="",padding:s=0},hashCount:o=0}=t;let a,u;try{a=wn(r).toUint8Array()}catch(l){if(l instanceof mh)return _n("Decoding the base64 bloom filter in existence filter failed ("+l.message+"); ignoring the bloom filter and falling back to full re-query."),null;throw l}try{u=new Na(a,s,o)}catch(l){return _n(l instanceof is?"BloomFilter error: ":"Applying bloom filter failed: ",l),null}return u.fe===0?null:u}ut(e,t,r){return t.De.count===r-this.ht(e,t.targetId)?0:2}ht(e,t){const r=this.We.getRemoteKeysForTarget(t);let s=0;return r.forEach((o=>{const a=this.We.lt(),u=`projects/${a.projectId}/databases/${a.database}/documents/${o.path.canonicalString()}`;e.mightContain(u)||(this.Xe(t,o,null),s++)})),s}Pt(e){const t=new Map;this.Ge.forEach(((o,a)=>{const u=this.st(a);if(u){if(o.current&&Xo(u.target)){const l=new Z(u.target.path);this.Tt(l).has(a)||this.It(a,l)||this.Xe(a,l,He.newNoDocument(l,e))}o.Ne&&(t.set(a,o.Le()),o.ke())}}));let r=me();this.Je.forEach(((o,a)=>{let u=!0;a.forEachWhile((l=>{const d=this.st(l);return!d||d.purpose==="TargetPurposeLimboResolution"||(u=!1,!1)})),u&&(r=r.add(o))})),this.ze.forEach(((o,a)=>a.setReadTime(e)));const s=new so(e,t,this.He,this.ze,r);return this.ze=Kt(),this.je=ui(),this.Je=ui(),this.He=new Pe(he),s}Ze(e,t){if(!this.nt(e))return;const r=this.It(e,t.key)?2:0;this.tt(e).qe(t.key,r),this.ze=this.ze.insert(t.key,t),this.je=this.je.insert(t.key,this.Tt(t.key).add(e)),this.Je=this.Je.insert(t.key,this.dt(t.key).add(e))}Xe(e,t,r){if(!this.nt(e))return;const s=this.tt(e);this.It(e,t)?s.qe(t,1):s.Qe(t),this.Je=this.Je.insert(t,this.dt(t).delete(e)),this.Je=this.Je.insert(t,this.dt(t).add(e)),r&&(this.ze=this.ze.insert(t,r))}removeTarget(e){this.Ge.delete(e)}ot(e){const t=this.tt(e).Le();return this.We.getRemoteKeysForTarget(e).size+t.addedDocuments.size-t.removedDocuments.size}$e(e){this.tt(e).$e()}tt(e){let t=this.Ge.get(e);return t||(t=new kc,this.Ge.set(e,t)),t}dt(e){let t=this.Je.get(e);return t||(t=new Fe(he),this.Je=this.Je.insert(e,t)),t}Tt(e){let t=this.je.get(e);return t||(t=new Fe(he),this.je=this.je.insert(e,t)),t}nt(e){const t=this.st(e)!==null;return t||G("WatchChangeAggregator","Detected inactive target",e),t}st(e){const t=this.Ge.get(e);return t&&t.Oe?null:this.We.Et(e)}rt(e){this.Ge.set(e,new kc),this.We.getRemoteKeysForTarget(e).forEach((t=>{this.Xe(e,t,null)}))}It(e,t){return this.We.getRemoteKeysForTarget(e).has(t)}}function ui(){return new Pe(Z.comparator)}function Nc(){return new Pe(Z.comparator)}const K_={asc:"ASCENDING",desc:"DESCENDING"},Q_={"<":"LESS_THAN","<=":"LESS_THAN_OR_EQUAL",">":"GREATER_THAN",">=":"GREATER_THAN_OR_EQUAL","==":"EQUAL","!=":"NOT_EQUAL","array-contains":"ARRAY_CONTAINS",in:"IN","not-in":"NOT_IN","array-contains-any":"ARRAY_CONTAINS_ANY"},J_={and:"AND",or:"OR"};class X_{constructor(e,t){this.databaseId=e,this.useProto3Json=t}}function Zo(n,e){return n.useProto3Json||ks(e)?e:{value:e}}function Ui(n,e){return n.useProto3Json?`${new Date(1e3*e.seconds).toISOString().replace(/\.\d*/,"").replace("Z","")}.${("000000000"+e.nanoseconds).slice(-9)}Z`:{seconds:""+e.seconds,nanos:e.nanoseconds}}function Wh(n,e){return n.useProto3Json?e.toBase64():e.toUint8Array()}function Y_(n,e){return Ui(n,e.toTimestamp())}function mt(n){return ge(!!n,49232),ne.fromTimestamp((function(t){const r=vn(t);return new Re(r.seconds,r.nanos)})(n))}function Va(n,e){return ea(n,e).canonicalString()}function ea(n,e){const t=(function(s){return new Se(["projects",s.projectId,"databases",s.database])})(n).child("documents");return e===void 0?t:t.child(e)}function Hh(n){const e=Se.fromString(n);return ge(Yh(e),10190,{key:e.toString()}),e}function Bi(n,e){return Va(n.databaseId,e.path)}function fs(n,e){const t=Hh(e);if(t.get(1)!==n.databaseId.projectId)throw new K(N.INVALID_ARGUMENT,"Tried to deserialize key from different project: "+t.get(1)+" vs "+n.databaseId.projectId);if(t.get(3)!==n.databaseId.database)throw new K(N.INVALID_ARGUMENT,"Tried to deserialize key from different database: "+t.get(3)+" vs "+n.databaseId.database);return new Z(Kh(t))}function Gh(n,e){return Va(n.databaseId,e)}function Z_(n){const e=Hh(n);return e.length===4?Se.emptyPath():Kh(e)}function ta(n){return new Se(["projects",n.databaseId.projectId,"databases",n.databaseId.database]).canonicalString()}function Kh(n){return ge(n.length>4&&n.get(4)==="documents",29091,{key:n.toString()}),n.popFirst(5)}function Vc(n,e,t){return{name:Bi(n,e),fields:t.value.mapValue.fields}}function ey(n,e){return"found"in e?(function(r,s){ge(!!s.found,43571),s.found.name,s.found.updateTime;const o=fs(r,s.found.name),a=mt(s.found.updateTime),u=s.found.createTime?mt(s.found.createTime):ne.min(),l=new it({mapValue:{fields:s.found.fields}});return He.newFoundDocument(o,a,u,l)})(n,e):"missing"in e?(function(r,s){ge(!!s.missing,3894),ge(!!s.readTime,22933);const o=fs(r,s.missing),a=mt(s.readTime);return He.newNoDocument(o,a)})(n,e):Y(7234,{result:e})}function ty(n,e){let t;if("targetChange"in e){e.targetChange;const r=(function(d){return d==="NO_CHANGE"?0:d==="ADD"?1:d==="REMOVE"?2:d==="CURRENT"?3:d==="RESET"?4:Y(39313,{state:d})})(e.targetChange.targetChangeType||"NO_CHANGE"),s=e.targetChange.targetIds||[],o=(function(d,m){return d.useProto3Json?(ge(m===void 0||typeof m=="string",58123),Ye.fromBase64String(m||"")):(ge(m===void 0||m instanceof Buffer||m instanceof Uint8Array,16193),Ye.fromUint8Array(m||new Uint8Array))})(n,e.targetChange.resumeToken),a=e.targetChange.cause,u=a&&(function(d){const m=d.code===void 0?N.UNKNOWN:$h(d.code);return new K(m,d.message||"")})(a);t=new zh(r,s,o,u||null)}else if("documentChange"in e){e.documentChange;const r=e.documentChange;r.document,r.document.name,r.document.updateTime;const s=fs(n,r.document.name),o=mt(r.document.updateTime),a=r.document.createTime?mt(r.document.createTime):ne.min(),u=new it({mapValue:{fields:r.document.fields}}),l=He.newFoundDocument(s,o,a,u),d=r.targetIds||[],m=r.removedTargetIds||[];t=new Ei(d,m,l.key,l)}else if("documentDelete"in e){e.documentDelete;const r=e.documentDelete;r.document;const s=fs(n,r.document),o=r.readTime?mt(r.readTime):ne.min(),a=He.newNoDocument(s,o),u=r.removedTargetIds||[];t=new Ei([],u,a.key,a)}else if("documentRemove"in e){e.documentRemove;const r=e.documentRemove;r.document;const s=fs(n,r.document),o=r.removedTargetIds||[];t=new Ei([],o,s,null)}else{if(!("filter"in e))return Y(11601,{At:e});{e.filter;const r=e.filter;r.targetId;const{count:s=0,unchangedNames:o}=r,a=new W_(s,o),u=r.targetId;t=new qh(u,a)}}return t}function Qh(n,e){let t;if(e instanceof Ns)t={update:Vc(n,e.key,e.value)};else if(e instanceof Ca)t={delete:Bi(n,e.key)};else if(e instanceof xn)t={update:Vc(n,e.key,e.data),updateMask:uy(e.fieldMask)};else{if(!(e instanceof Uh))return Y(16599,{Rt:e.type});t={verify:Bi(n,e.key)}}return e.fieldTransforms.length>0&&(t.updateTransforms=e.fieldTransforms.map((r=>(function(o,a){const u=a.transform;if(u instanceof ji)return{fieldPath:a.field.canonicalString(),setToServerValue:"REQUEST_TIME"};if(u instanceof ws)return{fieldPath:a.field.canonicalString(),appendMissingElements:{values:u.elements}};if(u instanceof Ts)return{fieldPath:a.field.canonicalString(),removeAllFromArray:{values:u.elements}};if(u instanceof Fi)return{fieldPath:a.field.canonicalString(),increment:u.Ee};throw Y(20930,{transform:a.transform})})(0,r)))),e.precondition.isNone||(t.currentDocument=(function(s,o){return o.updateTime!==void 0?{updateTime:Y_(s,o.updateTime)}:o.exists!==void 0?{exists:o.exists}:Y(27497)})(n,e.precondition)),t}function ny(n,e){return n&&n.length>0?(ge(e!==void 0,14353),n.map((t=>(function(s,o){let a=s.updateTime?mt(s.updateTime):mt(o);return a.isEqual(ne.min())&&(a=mt(o)),new U_(a,s.transformResults||[])})(t,e)))):[]}function ry(n,e){return{documents:[Gh(n,e.path)]}}function sy(n,e){const t={structuredQuery:{}},r=e.path;let s;e.collectionGroup!==null?(s=r,t.structuredQuery.from=[{collectionId:e.collectionGroup,allDescendants:!0}]):(s=r.popLast(),t.structuredQuery.from=[{collectionId:r.lastSegment()}]),t.parent=Gh(n,s);const o=(function(d){if(d.length!==0)return Xh(Dt.create(d,"and"))})(e.filters);o&&(t.structuredQuery.where=o);const a=(function(d){if(d.length!==0)return d.map((m=>(function(T){return{field:hr(T.field),direction:ay(T.dir)}})(m)))})(e.orderBy);a&&(t.structuredQuery.orderBy=a);const u=Zo(n,e.limit);return u!==null&&(t.structuredQuery.limit=u),e.startAt&&(t.structuredQuery.startAt=(function(d){return{before:d.inclusive,values:d.position}})(e.startAt)),e.endAt&&(t.structuredQuery.endAt=(function(d){return{before:!d.inclusive,values:d.position}})(e.endAt)),{Vt:t,parent:s}}function iy(n){let e=Z_(n.parent);const t=n.structuredQuery,r=t.from?t.from.length:0;let s=null;if(r>0){ge(r===1,65062);const m=t.from[0];m.allDescendants?s=m.collectionId:e=e.child(m.collectionId)}let o=[];t.where&&(o=(function(w){const T=Jh(w);return T instanceof Dt&&bh(T)?T.getFilters():[T]})(t.where));let a=[];t.orderBy&&(a=(function(w){return w.map((T=>(function(M){return new Li(dr(M.field),(function(j){switch(j){case"ASCENDING":return"asc";case"DESCENDING":return"desc";default:return}})(M.direction))})(T)))})(t.orderBy));let u=null;t.limit&&(u=(function(w){let T;return T=typeof w=="object"?w.value:w,ks(T)?null:T})(t.limit));let l=null;t.startAt&&(l=(function(w){const T=!!w.before,S=w.values||[];return new Mi(S,T)})(t.startAt));let d=null;return t.endAt&&(d=(function(w){const T=!w.before,S=w.values||[];return new Mi(S,T)})(t.endAt)),A_(e,s,a,o,u,"F",l,d)}function oy(n,e){const t=(function(s){switch(s){case"TargetPurposeListen":return null;case"TargetPurposeExistenceFilterMismatch":return"existence-filter-mismatch";case"TargetPurposeExistenceFilterMismatchBloom":return"existence-filter-mismatch-bloom";case"TargetPurposeLimboResolution":return"limbo-document";default:return Y(28987,{purpose:s})}})(e.purpose);return t==null?null:{"goog-listen-tags":t}}function Jh(n){return n.unaryFilter!==void 0?(function(t){switch(t.unaryFilter.op){case"IS_NAN":const r=dr(t.unaryFilter.field);return je.create(r,"==",{doubleValue:NaN});case"IS_NULL":const s=dr(t.unaryFilter.field);return je.create(s,"==",{nullValue:"NULL_VALUE"});case"IS_NOT_NAN":const o=dr(t.unaryFilter.field);return je.create(o,"!=",{doubleValue:NaN});case"IS_NOT_NULL":const a=dr(t.unaryFilter.field);return je.create(a,"!=",{nullValue:"NULL_VALUE"});case"OPERATOR_UNSPECIFIED":return Y(61313);default:return Y(60726)}})(n):n.fieldFilter!==void 0?(function(t){return je.create(dr(t.fieldFilter.field),(function(s){switch(s){case"EQUAL":return"==";case"NOT_EQUAL":return"!=";case"GREATER_THAN":return">";case"GREATER_THAN_OR_EQUAL":return">=";case"LESS_THAN":return"<";case"LESS_THAN_OR_EQUAL":return"<=";case"ARRAY_CONTAINS":return"array-contains";case"IN":return"in";case"NOT_IN":return"not-in";case"ARRAY_CONTAINS_ANY":return"array-contains-any";case"OPERATOR_UNSPECIFIED":return Y(58110);default:return Y(50506)}})(t.fieldFilter.op),t.fieldFilter.value)})(n):n.compositeFilter!==void 0?(function(t){return Dt.create(t.compositeFilter.filters.map((r=>Jh(r))),(function(s){switch(s){case"AND":return"and";case"OR":return"or";default:return Y(1026)}})(t.compositeFilter.op))})(n):Y(30097,{filter:n})}function ay(n){return K_[n]}function ly(n){return Q_[n]}function cy(n){return J_[n]}function hr(n){return{fieldPath:n.canonicalString()}}function dr(n){return Xe.fromServerFormat(n.fieldPath)}function Xh(n){return n instanceof je?(function(t){if(t.op==="=="){if(wc(t.value))return{unaryFilter:{field:hr(t.field),op:"IS_NAN"}};if(vc(t.value))return{unaryFilter:{field:hr(t.field),op:"IS_NULL"}}}else if(t.op==="!="){if(wc(t.value))return{unaryFilter:{field:hr(t.field),op:"IS_NOT_NAN"}};if(vc(t.value))return{unaryFilter:{field:hr(t.field),op:"IS_NOT_NULL"}}}return{fieldFilter:{field:hr(t.field),op:ly(t.op),value:t.value}}})(n):n instanceof Dt?(function(t){const r=t.getFilters().map((s=>Xh(s)));return r.length===1?r[0]:{compositeFilter:{op:cy(t.op),filters:r}}})(n):Y(54877,{filter:n})}function uy(n){const e=[];return n.fields.forEach((t=>e.push(t.canonicalString()))),{fieldPaths:e}}function Yh(n){return n.length>=4&&n.get(0)==="projects"&&n.get(2)==="databases"}/**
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
 */class hn{constructor(e,t,r,s,o=ne.min(),a=ne.min(),u=Ye.EMPTY_BYTE_STRING,l=null){this.target=e,this.targetId=t,this.purpose=r,this.sequenceNumber=s,this.snapshotVersion=o,this.lastLimboFreeSnapshotVersion=a,this.resumeToken=u,this.expectedCount=l}withSequenceNumber(e){return new hn(this.target,this.targetId,this.purpose,e,this.snapshotVersion,this.lastLimboFreeSnapshotVersion,this.resumeToken,this.expectedCount)}withResumeToken(e,t){return new hn(this.target,this.targetId,this.purpose,this.sequenceNumber,t,this.lastLimboFreeSnapshotVersion,e,null)}withExpectedCount(e){return new hn(this.target,this.targetId,this.purpose,this.sequenceNumber,this.snapshotVersion,this.lastLimboFreeSnapshotVersion,this.resumeToken,e)}withLastLimboFreeSnapshotVersion(e){return new hn(this.target,this.targetId,this.purpose,this.sequenceNumber,this.snapshotVersion,e,this.resumeToken,this.expectedCount)}}/**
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
 */class fy{constructor(){this.Dn=new my}addToCollectionParentIndex(e,t){return this.Dn.add(t),k.resolve()}getCollectionParents(e,t){return k.resolve(this.Dn.getEntries(t))}addFieldIndex(e,t){return k.resolve()}deleteFieldIndex(e,t){return k.resolve()}deleteAllFieldIndexes(e){return k.resolve()}createTargetIndexes(e,t){return k.resolve()}getDocumentsMatchingTarget(e,t){return k.resolve(null)}getIndexType(e,t){return k.resolve(0)}getFieldIndexes(e,t){return k.resolve([])}getNextCollectionGroupToUpdate(e){return k.resolve(null)}getMinOffset(e,t){return k.resolve(yn.min())}getMinOffsetFromCollectionGroup(e,t){return k.resolve(yn.min())}updateCollectionGroup(e,t,r){return k.resolve()}updateIndexEntries(e,t){return k.resolve()}}class my{constructor(){this.index={}}add(e){const t=e.lastSegment(),r=e.popLast(),s=this.index[t]||new Fe(Se.comparator),o=!s.has(r);return this.index[t]=s.add(r),o}has(e){const t=e.lastSegment(),r=e.popLast(),s=this.index[t];return s&&s.has(r)}getEntries(e){return(this.index[e]||new Fe(Se.comparator)).toArray()}}/**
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
 */const Dc={didRun:!1,sequenceNumbersCollected:0,targetsRemoved:0,documentsRemoved:0},Zh=41943040;class lt{static withCacheSize(e){return new lt(e,lt.DEFAULT_COLLECTION_PERCENTILE,lt.DEFAULT_MAX_SEQUENCE_NUMBERS_TO_COLLECT)}constructor(e,t,r){this.cacheSizeCollectionThreshold=e,this.percentileToCollect=t,this.maximumSequenceNumbersToCollect=r}}/**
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
 */lt.DEFAULT_COLLECTION_PERCENTILE=10,lt.DEFAULT_MAX_SEQUENCE_NUMBERS_TO_COLLECT=1e3,lt.DEFAULT=new lt(Zh,lt.DEFAULT_COLLECTION_PERCENTILE,lt.DEFAULT_MAX_SEQUENCE_NUMBERS_TO_COLLECT),lt.DISABLED=new lt(-1,0,0);/**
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
 */class Ar{constructor(e){this._r=e}next(){return this._r+=2,this._r}static ar(){return new Ar(0)}static ur(){return new Ar(-1)}}/**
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
 */const Oc="LruGarbageCollector",py=1048576;function Mc([n,e],[t,r]){const s=he(n,t);return s===0?he(e,r):s}class gy{constructor(e){this.Tr=e,this.buffer=new Fe(Mc),this.Ir=0}dr(){return++this.Ir}Er(e){const t=[e,this.dr()];if(this.buffer.size<this.Tr)this.buffer=this.buffer.add(t);else{const r=this.buffer.last();Mc(t,r)<0&&(this.buffer=this.buffer.delete(r).add(t))}}get maxValue(){return this.buffer.last()[0]}}class _y{constructor(e,t,r){this.garbageCollector=e,this.asyncQueue=t,this.localStore=r,this.Ar=null}start(){this.garbageCollector.params.cacheSizeCollectionThreshold!==-1&&this.Rr(6e4)}stop(){this.Ar&&(this.Ar.cancel(),this.Ar=null)}get started(){return this.Ar!==null}Rr(e){G(Oc,`Garbage collection scheduled in ${e}ms`),this.Ar=this.asyncQueue.enqueueAfterDelay("lru_garbage_collection",e,(async()=>{this.Ar=null;try{await this.localStore.collectGarbage(this.garbageCollector)}catch(t){Vr(t)?G(Oc,"Ignoring IndexedDB error during garbage collection: ",t):await Nr(t)}await this.Rr(3e5)}))}}class yy{constructor(e,t){this.Vr=e,this.params=t}calculateTargetCount(e,t){return this.Vr.mr(e).next((r=>Math.floor(t/100*r)))}nthSequenceNumber(e,t){if(t===0)return k.resolve(Ji.ue);const r=new gy(t);return this.Vr.forEachTarget(e,(s=>r.Er(s.sequenceNumber))).next((()=>this.Vr.gr(e,(s=>r.Er(s))))).next((()=>r.maxValue))}removeTargets(e,t,r){return this.Vr.removeTargets(e,t,r)}removeOrphanedDocuments(e,t){return this.Vr.removeOrphanedDocuments(e,t)}collect(e,t){return this.params.cacheSizeCollectionThreshold===-1?(G("LruGarbageCollector","Garbage collection skipped; disabled"),k.resolve(Dc)):this.getCacheSize(e).next((r=>r<this.params.cacheSizeCollectionThreshold?(G("LruGarbageCollector",`Garbage collection skipped; Cache size ${r} is lower than threshold ${this.params.cacheSizeCollectionThreshold}`),Dc):this.pr(e,t)))}getCacheSize(e){return this.Vr.getCacheSize(e)}pr(e,t){let r,s,o,a,u,l,d;const m=Date.now();return this.calculateTargetCount(e,this.params.percentileToCollect).next((w=>(w>this.params.maximumSequenceNumbersToCollect?(G("LruGarbageCollector",`Capping sequence numbers to collect down to the maximum of ${this.params.maximumSequenceNumbersToCollect} from ${w}`),s=this.params.maximumSequenceNumbersToCollect):s=w,a=Date.now(),this.nthSequenceNumber(e,s)))).next((w=>(r=w,u=Date.now(),this.removeTargets(e,r,t)))).next((w=>(o=w,l=Date.now(),this.removeOrphanedDocuments(e,r)))).next((w=>(d=Date.now(),cr()<=fe.DEBUG&&G("LruGarbageCollector",`LRU Garbage Collection
	Counted targets in ${a-m}ms
	Determined least recently used ${s} in `+(u-a)+`ms
	Removed ${o} targets in `+(l-u)+`ms
	Removed ${w} documents in `+(d-l)+`ms
Total Duration: ${d-m}ms`),k.resolve({didRun:!0,sequenceNumbersCollected:s,targetsRemoved:o,documentsRemoved:w}))))}}function vy(n,e){return new yy(n,e)}/**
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
 */class wy{constructor(){this.changes=new Hn((e=>e.toString()),((e,t)=>e.isEqual(t))),this.changesApplied=!1}addEntry(e){this.assertNotApplied(),this.changes.set(e.key,e)}removeEntry(e,t){this.assertNotApplied(),this.changes.set(e,He.newInvalidDocument(e).setReadTime(t))}getEntry(e,t){this.assertNotApplied();const r=this.changes.get(t);return r!==void 0?k.resolve(r):this.getFromCache(e,t)}getEntries(e,t){return this.getAllFromCache(e,t)}apply(e){return this.assertNotApplied(),this.changesApplied=!0,this.applyChanges(e)}assertNotApplied(){}}/**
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
 */class Ey{constructor(e,t,r,s){this.remoteDocumentCache=e,this.mutationQueue=t,this.documentOverlayCache=r,this.indexManager=s}getDocument(e,t){let r=null;return this.documentOverlayCache.getOverlay(e,t).next((s=>(r=s,this.remoteDocumentCache.getEntry(e,t)))).next((s=>(r!==null&&ds(r.mutation,s,ft.empty(),Re.now()),s)))}getDocuments(e,t){return this.remoteDocumentCache.getEntries(e,t).next((r=>this.getLocalViewOfDocuments(e,r,me()).next((()=>r))))}getLocalViewOfDocuments(e,t,r=me()){const s=Fn();return this.populateOverlays(e,s,t).next((()=>this.computeViews(e,t,s,r).next((o=>{let a=ss();return o.forEach(((u,l)=>{a=a.insert(u,l.overlayedDocument)})),a}))))}getOverlayedDocuments(e,t){const r=Fn();return this.populateOverlays(e,r,t).next((()=>this.computeViews(e,t,r,me())))}populateOverlays(e,t,r){const s=[];return r.forEach((o=>{t.has(o)||s.push(o)})),this.documentOverlayCache.getOverlays(e,s).next((o=>{o.forEach(((a,u)=>{t.set(a,u)}))}))}computeViews(e,t,r,s){let o=Kt();const a=hs(),u=(function(){return hs()})();return t.forEach(((l,d)=>{const m=r.get(d.key);s.has(d.key)&&(m===void 0||m.mutation instanceof xn)?o=o.insert(d.key,d):m!==void 0?(a.set(d.key,m.mutation.getFieldMask()),ds(m.mutation,d,m.mutation.getFieldMask(),Re.now())):a.set(d.key,ft.empty())})),this.recalculateAndSaveOverlays(e,o).next((l=>(l.forEach(((d,m)=>a.set(d,m))),t.forEach(((d,m)=>{var w;return u.set(d,new Ty(m,(w=a.get(d))!==null&&w!==void 0?w:null))})),u)))}recalculateAndSaveOverlays(e,t){const r=hs();let s=new Pe(((a,u)=>a-u)),o=me();return this.mutationQueue.getAllMutationBatchesAffectingDocumentKeys(e,t).next((a=>{for(const u of a)u.keys().forEach((l=>{const d=t.get(l);if(d===null)return;let m=r.get(l)||ft.empty();m=u.applyToLocalView(d,m),r.set(l,m);const w=(s.get(u.batchId)||me()).add(l);s=s.insert(u.batchId,w)}))})).next((()=>{const a=[],u=s.getReverseIterator();for(;u.hasNext();){const l=u.getNext(),d=l.key,m=l.value,w=Nh();m.forEach((T=>{if(!o.has(T)){const S=jh(t.get(T),r.get(T));S!==null&&w.set(T,S),o=o.add(T)}})),a.push(this.documentOverlayCache.saveOverlays(e,d,w))}return k.waitFor(a)})).next((()=>r))}recalculateAndSaveOverlaysForDocumentKeys(e,t){return this.remoteDocumentCache.getEntries(e,t).next((r=>this.recalculateAndSaveOverlays(e,r)))}getDocumentsMatchingQuery(e,t,r,s){return(function(a){return Z.isDocumentKey(a.path)&&a.collectionGroup===null&&a.filters.length===0})(t)?this.getDocumentsMatchingDocumentQuery(e,t.path):S_(t)?this.getDocumentsMatchingCollectionGroupQuery(e,t,r,s):this.getDocumentsMatchingCollectionQuery(e,t,r,s)}getNextDocuments(e,t,r,s){return this.remoteDocumentCache.getAllFromCollectionGroup(e,t,r,s).next((o=>{const a=s-o.size>0?this.documentOverlayCache.getOverlaysForCollectionGroup(e,t,r.largestBatchId,s-o.size):k.resolve(Fn());let u=gs,l=o;return a.next((d=>k.forEach(d,((m,w)=>(u<w.largestBatchId&&(u=w.largestBatchId),o.get(m)?k.resolve():this.remoteDocumentCache.getEntry(e,m).next((T=>{l=l.insert(m,T)}))))).next((()=>this.populateOverlays(e,d,o))).next((()=>this.computeViews(e,l,d,me()))).next((m=>({batchId:u,changes:kh(m)})))))}))}getDocumentsMatchingDocumentQuery(e,t){return this.getDocument(e,new Z(t)).next((r=>{let s=ss();return r.isFoundDocument()&&(s=s.insert(r.key,r)),s}))}getDocumentsMatchingCollectionGroupQuery(e,t,r,s){const o=t.collectionGroup;let a=ss();return this.indexManager.getCollectionParents(e,o).next((u=>k.forEach(u,(l=>{const d=(function(w,T){return new Yi(T,null,w.explicitOrderBy.slice(),w.filters.slice(),w.limit,w.limitType,w.startAt,w.endAt)})(t,l.child(o));return this.getDocumentsMatchingCollectionQuery(e,d,r,s).next((m=>{m.forEach(((w,T)=>{a=a.insert(w,T)}))}))})).next((()=>a))))}getDocumentsMatchingCollectionQuery(e,t,r,s){let o;return this.documentOverlayCache.getOverlaysForCollection(e,t.path,r.largestBatchId).next((a=>(o=a,this.remoteDocumentCache.getDocumentsMatchingQuery(e,t,r,o,s)))).next((a=>{o.forEach(((l,d)=>{const m=d.getKey();a.get(m)===null&&(a=a.insert(m,He.newInvalidDocument(m)))}));let u=ss();return a.forEach(((l,d)=>{const m=o.get(l);m!==void 0&&ds(m.mutation,d,ft.empty(),Re.now()),to(t,d)&&(u=u.insert(l,d))})),u}))}}/**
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
 */class by{constructor(){this.overlays=new Pe(Z.comparator),this.kr=new Map}getOverlay(e,t){return k.resolve(this.overlays.get(t))}getOverlays(e,t){const r=Fn();return k.forEach(t,(s=>this.getOverlay(e,s).next((o=>{o!==null&&r.set(s,o)})))).next((()=>r))}saveOverlays(e,t,r){return r.forEach(((s,o)=>{this.wt(e,t,o)})),k.resolve()}removeOverlaysForBatchId(e,t,r){const s=this.kr.get(r);return s!==void 0&&(s.forEach((o=>this.overlays=this.overlays.remove(o))),this.kr.delete(r)),k.resolve()}getOverlaysForCollection(e,t,r){const s=Fn(),o=t.length+1,a=new Z(t.child("")),u=this.overlays.getIteratorFrom(a);for(;u.hasNext();){const l=u.getNext().value,d=l.getKey();if(!t.isPrefixOf(d.path))break;d.path.length===o&&l.largestBatchId>r&&s.set(l.getKey(),l)}return k.resolve(s)}getOverlaysForCollectionGroup(e,t,r,s){let o=new Pe(((d,m)=>d-m));const a=this.overlays.getIterator();for(;a.hasNext();){const d=a.getNext().value;if(d.getKey().getCollectionGroup()===t&&d.largestBatchId>r){let m=o.get(d.largestBatchId);m===null&&(m=Fn(),o=o.insert(d.largestBatchId,m)),m.set(d.getKey(),d)}}const u=Fn(),l=o.getIterator();for(;l.hasNext()&&(l.getNext().value.forEach(((d,m)=>u.set(d,m))),!(u.size()>=s)););return k.resolve(u)}wt(e,t,r){const s=this.overlays.get(r.key);if(s!==null){const a=this.kr.get(s.largestBatchId).delete(r.key);this.kr.set(s.largestBatchId,a)}this.overlays=this.overlays.insert(r.key,new z_(t,r));let o=this.kr.get(t);o===void 0&&(o=me(),this.kr.set(t,o)),this.kr.set(t,o.add(r.key))}}/**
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
 */class xy{constructor(){this.sessionToken=Ye.EMPTY_BYTE_STRING}getSessionToken(e){return k.resolve(this.sessionToken)}setSessionToken(e,t){return this.sessionToken=t,k.resolve()}}/**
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
 */class Da{constructor(){this.qr=new Fe(We.Qr),this.$r=new Fe(We.Ur)}isEmpty(){return this.qr.isEmpty()}addReference(e,t){const r=new We(e,t);this.qr=this.qr.add(r),this.$r=this.$r.add(r)}Kr(e,t){e.forEach((r=>this.addReference(r,t)))}removeReference(e,t){this.Wr(new We(e,t))}Gr(e,t){e.forEach((r=>this.removeReference(r,t)))}zr(e){const t=new Z(new Se([])),r=new We(t,e),s=new We(t,e+1),o=[];return this.$r.forEachInRange([r,s],(a=>{this.Wr(a),o.push(a.key)})),o}jr(){this.qr.forEach((e=>this.Wr(e)))}Wr(e){this.qr=this.qr.delete(e),this.$r=this.$r.delete(e)}Jr(e){const t=new Z(new Se([])),r=new We(t,e),s=new We(t,e+1);let o=me();return this.$r.forEachInRange([r,s],(a=>{o=o.add(a.key)})),o}containsKey(e){const t=new We(e,0),r=this.qr.firstAfterOrEqual(t);return r!==null&&e.isEqual(r.key)}}class We{constructor(e,t){this.key=e,this.Hr=t}static Qr(e,t){return Z.comparator(e.key,t.key)||he(e.Hr,t.Hr)}static Ur(e,t){return he(e.Hr,t.Hr)||Z.comparator(e.key,t.key)}}/**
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
 */class Ay{constructor(e,t){this.indexManager=e,this.referenceDelegate=t,this.mutationQueue=[],this.er=1,this.Yr=new Fe(We.Qr)}checkEmpty(e){return k.resolve(this.mutationQueue.length===0)}addMutationBatch(e,t,r,s){const o=this.er;this.er++,this.mutationQueue.length>0&&this.mutationQueue[this.mutationQueue.length-1];const a=new q_(o,t,r,s);this.mutationQueue.push(a);for(const u of s)this.Yr=this.Yr.add(new We(u.key,o)),this.indexManager.addToCollectionParentIndex(e,u.key.path.popLast());return k.resolve(a)}lookupMutationBatch(e,t){return k.resolve(this.Zr(t))}getNextMutationBatchAfterBatchId(e,t){const r=t+1,s=this.Xr(r),o=s<0?0:s;return k.resolve(this.mutationQueue.length>o?this.mutationQueue[o]:null)}getHighestUnacknowledgedBatchId(){return k.resolve(this.mutationQueue.length===0?ba:this.er-1)}getAllMutationBatches(e){return k.resolve(this.mutationQueue.slice())}getAllMutationBatchesAffectingDocumentKey(e,t){const r=new We(t,0),s=new We(t,Number.POSITIVE_INFINITY),o=[];return this.Yr.forEachInRange([r,s],(a=>{const u=this.Zr(a.Hr);o.push(u)})),k.resolve(o)}getAllMutationBatchesAffectingDocumentKeys(e,t){let r=new Fe(he);return t.forEach((s=>{const o=new We(s,0),a=new We(s,Number.POSITIVE_INFINITY);this.Yr.forEachInRange([o,a],(u=>{r=r.add(u.Hr)}))})),k.resolve(this.ei(r))}getAllMutationBatchesAffectingQuery(e,t){const r=t.path,s=r.length+1;let o=r;Z.isDocumentKey(o)||(o=o.child(""));const a=new We(new Z(o),0);let u=new Fe(he);return this.Yr.forEachWhile((l=>{const d=l.key.path;return!!r.isPrefixOf(d)&&(d.length===s&&(u=u.add(l.Hr)),!0)}),a),k.resolve(this.ei(u))}ei(e){const t=[];return e.forEach((r=>{const s=this.Zr(r);s!==null&&t.push(s)})),t}removeMutationBatch(e,t){ge(this.ti(t.batchId,"removed")===0,55003),this.mutationQueue.shift();let r=this.Yr;return k.forEach(t.mutations,(s=>{const o=new We(s.key,t.batchId);return r=r.delete(o),this.referenceDelegate.markPotentiallyOrphaned(e,s.key)})).next((()=>{this.Yr=r}))}rr(e){}containsKey(e,t){const r=new We(t,0),s=this.Yr.firstAfterOrEqual(r);return k.resolve(t.isEqual(s&&s.key))}performConsistencyCheck(e){return this.mutationQueue.length,k.resolve()}ti(e,t){return this.Xr(e)}Xr(e){return this.mutationQueue.length===0?0:e-this.mutationQueue[0].batchId}Zr(e){const t=this.Xr(e);return t<0||t>=this.mutationQueue.length?null:this.mutationQueue[t]}}/**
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
 */class Sy{constructor(e){this.ni=e,this.docs=(function(){return new Pe(Z.comparator)})(),this.size=0}setIndexManager(e){this.indexManager=e}addEntry(e,t){const r=t.key,s=this.docs.get(r),o=s?s.size:0,a=this.ni(t);return this.docs=this.docs.insert(r,{document:t.mutableCopy(),size:a}),this.size+=a-o,this.indexManager.addToCollectionParentIndex(e,r.path.popLast())}removeEntry(e){const t=this.docs.get(e);t&&(this.docs=this.docs.remove(e),this.size-=t.size)}getEntry(e,t){const r=this.docs.get(t);return k.resolve(r?r.document.mutableCopy():He.newInvalidDocument(t))}getEntries(e,t){let r=Kt();return t.forEach((s=>{const o=this.docs.get(s);r=r.insert(s,o?o.document.mutableCopy():He.newInvalidDocument(s))})),k.resolve(r)}getDocumentsMatchingQuery(e,t,r,s){let o=Kt();const a=t.path,u=new Z(a.child("__id-9223372036854775808__")),l=this.docs.getIteratorFrom(u);for(;l.hasNext();){const{key:d,value:{document:m}}=l.getNext();if(!a.isPrefixOf(d.path))break;d.path.length>a.length+1||s_(r_(m),r)<=0||(s.has(m.key)||to(t,m))&&(o=o.insert(m.key,m.mutableCopy()))}return k.resolve(o)}getAllFromCollectionGroup(e,t,r,s){Y(9500)}ri(e,t){return k.forEach(this.docs,(r=>t(r)))}newChangeBuffer(e){return new Ry(this)}getSize(e){return k.resolve(this.size)}}class Ry extends wy{constructor(e){super(),this.Or=e}applyChanges(e){const t=[];return this.changes.forEach(((r,s)=>{s.isValidDocument()?t.push(this.Or.addEntry(e,s)):this.Or.removeEntry(r)})),k.waitFor(t)}getFromCache(e,t){return this.Or.getEntry(e,t)}getAllFromCache(e,t){return this.Or.getEntries(e,t)}}/**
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
 */class Py{constructor(e){this.persistence=e,this.ii=new Hn((t=>Sa(t)),Ra),this.lastRemoteSnapshotVersion=ne.min(),this.highestTargetId=0,this.si=0,this.oi=new Da,this.targetCount=0,this._i=Ar.ar()}forEachTarget(e,t){return this.ii.forEach(((r,s)=>t(s))),k.resolve()}getLastRemoteSnapshotVersion(e){return k.resolve(this.lastRemoteSnapshotVersion)}getHighestSequenceNumber(e){return k.resolve(this.si)}allocateTargetId(e){return this.highestTargetId=this._i.next(),k.resolve(this.highestTargetId)}setTargetsMetadata(e,t,r){return r&&(this.lastRemoteSnapshotVersion=r),t>this.si&&(this.si=t),k.resolve()}hr(e){this.ii.set(e.target,e);const t=e.targetId;t>this.highestTargetId&&(this._i=new Ar(t),this.highestTargetId=t),e.sequenceNumber>this.si&&(this.si=e.sequenceNumber)}addTargetData(e,t){return this.hr(t),this.targetCount+=1,k.resolve()}updateTargetData(e,t){return this.hr(t),k.resolve()}removeTargetData(e,t){return this.ii.delete(t.target),this.oi.zr(t.targetId),this.targetCount-=1,k.resolve()}removeTargets(e,t,r){let s=0;const o=[];return this.ii.forEach(((a,u)=>{u.sequenceNumber<=t&&r.get(u.targetId)===null&&(this.ii.delete(a),o.push(this.removeMatchingKeysForTargetId(e,u.targetId)),s++)})),k.waitFor(o).next((()=>s))}getTargetCount(e){return k.resolve(this.targetCount)}getTargetData(e,t){const r=this.ii.get(t)||null;return k.resolve(r)}addMatchingKeys(e,t,r){return this.oi.Kr(t,r),k.resolve()}removeMatchingKeys(e,t,r){this.oi.Gr(t,r);const s=this.persistence.referenceDelegate,o=[];return s&&t.forEach((a=>{o.push(s.markPotentiallyOrphaned(e,a))})),k.waitFor(o)}removeMatchingKeysForTargetId(e,t){return this.oi.zr(t),k.resolve()}getMatchingKeysForTargetId(e,t){const r=this.oi.Jr(t);return k.resolve(r)}containsKey(e,t){return k.resolve(this.oi.containsKey(t))}}/**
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
 */class ed{constructor(e,t){this.ai={},this.overlays={},this.ui=new Ji(0),this.ci=!1,this.ci=!0,this.li=new xy,this.referenceDelegate=e(this),this.hi=new Py(this),this.indexManager=new fy,this.remoteDocumentCache=(function(s){return new Sy(s)})((r=>this.referenceDelegate.Pi(r))),this.serializer=new hy(t),this.Ti=new Iy(this.serializer)}start(){return Promise.resolve()}shutdown(){return this.ci=!1,Promise.resolve()}get started(){return this.ci}setDatabaseDeletedListener(){}setNetworkEnabled(){}getIndexManager(e){return this.indexManager}getDocumentOverlayCache(e){let t=this.overlays[e.toKey()];return t||(t=new by,this.overlays[e.toKey()]=t),t}getMutationQueue(e,t){let r=this.ai[e.toKey()];return r||(r=new Ay(t,this.referenceDelegate),this.ai[e.toKey()]=r),r}getGlobalsCache(){return this.li}getTargetCache(){return this.hi}getRemoteDocumentCache(){return this.remoteDocumentCache}getBundleCache(){return this.Ti}runTransaction(e,t,r){G("MemoryPersistence","Starting transaction:",e);const s=new Cy(this.ui.next());return this.referenceDelegate.Ii(),r(s).next((o=>this.referenceDelegate.di(s).next((()=>o)))).toPromise().then((o=>(s.raiseOnCommittedEvent(),o)))}Ei(e,t){return k.or(Object.values(this.ai).map((r=>()=>r.containsKey(e,t))))}}class Cy extends o_{constructor(e){super(),this.currentSequenceNumber=e}}class Oa{constructor(e){this.persistence=e,this.Ai=new Da,this.Ri=null}static Vi(e){return new Oa(e)}get mi(){if(this.Ri)return this.Ri;throw Y(60996)}addReference(e,t,r){return this.Ai.addReference(r,t),this.mi.delete(r.toString()),k.resolve()}removeReference(e,t,r){return this.Ai.removeReference(r,t),this.mi.add(r.toString()),k.resolve()}markPotentiallyOrphaned(e,t){return this.mi.add(t.toString()),k.resolve()}removeTarget(e,t){this.Ai.zr(t.targetId).forEach((s=>this.mi.add(s.toString())));const r=this.persistence.getTargetCache();return r.getMatchingKeysForTargetId(e,t.targetId).next((s=>{s.forEach((o=>this.mi.add(o.toString())))})).next((()=>r.removeTargetData(e,t)))}Ii(){this.Ri=new Set}di(e){const t=this.persistence.getRemoteDocumentCache().newChangeBuffer();return k.forEach(this.mi,(r=>{const s=Z.fromPath(r);return this.fi(e,s).next((o=>{o||t.removeEntry(s,ne.min())}))})).next((()=>(this.Ri=null,t.apply(e))))}updateLimboDocument(e,t){return this.fi(e,t).next((r=>{r?this.mi.delete(t.toString()):this.mi.add(t.toString())}))}Pi(e){return 0}fi(e,t){return k.or([()=>k.resolve(this.Ai.containsKey(t)),()=>this.persistence.getTargetCache().containsKey(e,t),()=>this.persistence.Ei(e,t)])}}class $i{constructor(e,t){this.persistence=e,this.gi=new Hn((r=>c_(r.path)),((r,s)=>r.isEqual(s))),this.garbageCollector=vy(this,t)}static Vi(e,t){return new $i(e,t)}Ii(){}di(e){return k.resolve()}forEachTarget(e,t){return this.persistence.getTargetCache().forEachTarget(e,t)}mr(e){const t=this.yr(e);return this.persistence.getTargetCache().getTargetCount(e).next((r=>t.next((s=>r+s))))}yr(e){let t=0;return this.gr(e,(r=>{t++})).next((()=>t))}gr(e,t){return k.forEach(this.gi,((r,s)=>this.Sr(e,r,s).next((o=>o?k.resolve():t(s)))))}removeTargets(e,t,r){return this.persistence.getTargetCache().removeTargets(e,t,r)}removeOrphanedDocuments(e,t){let r=0;const s=this.persistence.getRemoteDocumentCache(),o=s.newChangeBuffer();return s.ri(e,(a=>this.Sr(e,a,t).next((u=>{u||(r++,o.removeEntry(a,ne.min()))})))).next((()=>o.apply(e))).next((()=>r))}markPotentiallyOrphaned(e,t){return this.gi.set(t,e.currentSequenceNumber),k.resolve()}removeTarget(e,t){const r=t.withSequenceNumber(e.currentSequenceNumber);return this.persistence.getTargetCache().updateTargetData(e,r)}addReference(e,t,r){return this.gi.set(r,e.currentSequenceNumber),k.resolve()}removeReference(e,t,r){return this.gi.set(r,e.currentSequenceNumber),k.resolve()}updateLimboDocument(e,t){return this.gi.set(t,e.currentSequenceNumber),k.resolve()}Pi(e){let t=e.key.toString().length;return e.isFoundDocument()&&(t+=vi(e.data.value)),t}Sr(e,t,r){return k.or([()=>this.persistence.Ei(e,t),()=>this.persistence.getTargetCache().containsKey(e,t),()=>{const s=this.gi.get(t);return k.resolve(s!==void 0&&s>r)}])}getCacheSize(e){return this.persistence.getRemoteDocumentCache().getSize(e)}}/**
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
 */class Ma{constructor(e,t,r,s){this.targetId=e,this.fromCache=t,this.Is=r,this.ds=s}static Es(e,t){let r=me(),s=me();for(const o of t.docChanges)switch(o.type){case 0:r=r.add(o.doc.key);break;case 1:s=s.add(o.doc.key)}return new Ma(e,t.fromCache,r,s)}}/**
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
 */class Ny{constructor(){this.As=!1,this.Rs=!1,this.Vs=100,this.fs=(function(){return If()?8:a_(rt())>0?6:4})()}initialize(e,t){this.gs=e,this.indexManager=t,this.As=!0}getDocumentsMatchingQuery(e,t,r,s){const o={result:null};return this.ps(e,t).next((a=>{o.result=a})).next((()=>{if(!o.result)return this.ys(e,t,s,r).next((a=>{o.result=a}))})).next((()=>{if(o.result)return;const a=new ky;return this.ws(e,t,a).next((u=>{if(o.result=u,this.Rs)return this.Ss(e,t,a,u.size)}))})).next((()=>o.result))}Ss(e,t,r,s){return r.documentReadCount<this.Vs?(cr()<=fe.DEBUG&&G("QueryEngine","SDK will not create cache indexes for query:",ur(t),"since it only creates cache indexes for collection contains","more than or equal to",this.Vs,"documents"),k.resolve()):(cr()<=fe.DEBUG&&G("QueryEngine","Query:",ur(t),"scans",r.documentReadCount,"local documents and returns",s,"documents as results."),r.documentReadCount>this.fs*s?(cr()<=fe.DEBUG&&G("QueryEngine","The SDK decides to create cache indexes for query:",ur(t),"as using cache indexes may help improve performance."),this.indexManager.createTargetIndexes(e,Ct(t))):k.resolve())}ps(e,t){if(bc(t))return k.resolve(null);let r=Ct(t);return this.indexManager.getIndexType(e,r).next((s=>s===0?null:(t.limit!==null&&s===1&&(t=Yo(t,null,"F"),r=Ct(t)),this.indexManager.getDocumentsMatchingTarget(e,r).next((o=>{const a=me(...o);return this.gs.getDocuments(e,a).next((u=>this.indexManager.getMinOffset(e,r).next((l=>{const d=this.bs(t,u);return this.Ds(t,d,a,l.readTime)?this.ps(e,Yo(t,null,"F")):this.vs(e,d,t,l)}))))})))))}ys(e,t,r,s){return bc(t)||s.isEqual(ne.min())?k.resolve(null):this.gs.getDocuments(e,r).next((o=>{const a=this.bs(t,o);return this.Ds(t,a,r,s)?k.resolve(null):(cr()<=fe.DEBUG&&G("QueryEngine","Re-using previous result from %s to execute query: %s",s.toString(),ur(t)),this.vs(e,a,t,n_(s,gs)).next((u=>u)))}))}bs(e,t){let r=new Fe(Ph(e));return t.forEach(((s,o)=>{to(e,o)&&(r=r.add(o))})),r}Ds(e,t,r,s){if(e.limit===null)return!1;if(r.size!==t.size)return!0;const o=e.limitType==="F"?t.last():t.first();return!!o&&(o.hasPendingWrites||o.version.compareTo(s)>0)}ws(e,t,r){return cr()<=fe.DEBUG&&G("QueryEngine","Using full collection scan to execute query:",ur(t)),this.gs.getDocumentsMatchingQuery(e,t,yn.min(),r)}vs(e,t,r,s){return this.gs.getDocumentsMatchingQuery(e,r,s).next((o=>(t.forEach((a=>{o=o.insert(a.key,a)})),o)))}}/**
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
 */const La="LocalStore",Vy=3e8;class Dy{constructor(e,t,r,s){this.persistence=e,this.Cs=t,this.serializer=s,this.Fs=new Pe(he),this.Ms=new Hn((o=>Sa(o)),Ra),this.xs=new Map,this.Os=e.getRemoteDocumentCache(),this.hi=e.getTargetCache(),this.Ti=e.getBundleCache(),this.Ns(r)}Ns(e){this.documentOverlayCache=this.persistence.getDocumentOverlayCache(e),this.indexManager=this.persistence.getIndexManager(e),this.mutationQueue=this.persistence.getMutationQueue(e,this.indexManager),this.localDocuments=new Ey(this.Os,this.mutationQueue,this.documentOverlayCache,this.indexManager),this.Os.setIndexManager(this.indexManager),this.Cs.initialize(this.localDocuments,this.indexManager)}collectGarbage(e){return this.persistence.runTransaction("Collect garbage","readwrite-primary",(t=>e.collect(t,this.Fs)))}}function Oy(n,e,t,r){return new Dy(n,e,t,r)}async function td(n,e){const t=se(n);return await t.persistence.runTransaction("Handle user change","readonly",(r=>{let s;return t.mutationQueue.getAllMutationBatches(r).next((o=>(s=o,t.Ns(e),t.mutationQueue.getAllMutationBatches(r)))).next((o=>{const a=[],u=[];let l=me();for(const d of s){a.push(d.batchId);for(const m of d.mutations)l=l.add(m.key)}for(const d of o){u.push(d.batchId);for(const m of d.mutations)l=l.add(m.key)}return t.localDocuments.getDocuments(r,l).next((d=>({Bs:d,removedBatchIds:a,addedBatchIds:u})))}))}))}function My(n,e){const t=se(n);return t.persistence.runTransaction("Acknowledge batch","readwrite-primary",(r=>{const s=e.batch.keys(),o=t.Os.newChangeBuffer({trackRemovals:!0});return(function(u,l,d,m){const w=d.batch,T=w.keys();let S=k.resolve();return T.forEach((M=>{S=S.next((()=>m.getEntry(l,M))).next((W=>{const j=d.docVersions.get(M);ge(j!==null,48541),W.version.compareTo(j)<0&&(w.applyToRemoteDocument(W,d),W.isValidDocument()&&(W.setReadTime(d.commitVersion),m.addEntry(W)))}))})),S.next((()=>u.mutationQueue.removeMutationBatch(l,w)))})(t,r,e,o).next((()=>o.apply(r))).next((()=>t.mutationQueue.performConsistencyCheck(r))).next((()=>t.documentOverlayCache.removeOverlaysForBatchId(r,s,e.batch.batchId))).next((()=>t.localDocuments.recalculateAndSaveOverlaysForDocumentKeys(r,(function(u){let l=me();for(let d=0;d<u.mutationResults.length;++d)u.mutationResults[d].transformResults.length>0&&(l=l.add(u.batch.mutations[d].key));return l})(e)))).next((()=>t.localDocuments.getDocuments(r,s)))}))}function nd(n){const e=se(n);return e.persistence.runTransaction("Get last remote snapshot version","readonly",(t=>e.hi.getLastRemoteSnapshotVersion(t)))}function Ly(n,e){const t=se(n),r=e.snapshotVersion;let s=t.Fs;return t.persistence.runTransaction("Apply remote event","readwrite-primary",(o=>{const a=t.Os.newChangeBuffer({trackRemovals:!0});s=t.Fs;const u=[];e.targetChanges.forEach(((m,w)=>{const T=s.get(w);if(!T)return;u.push(t.hi.removeMatchingKeys(o,m.removedDocuments,w).next((()=>t.hi.addMatchingKeys(o,m.addedDocuments,w))));let S=T.withSequenceNumber(o.currentSequenceNumber);e.targetMismatches.get(w)!==null?S=S.withResumeToken(Ye.EMPTY_BYTE_STRING,ne.min()).withLastLimboFreeSnapshotVersion(ne.min()):m.resumeToken.approximateByteSize()>0&&(S=S.withResumeToken(m.resumeToken,r)),s=s.insert(w,S),(function(W,j,ae){return W.resumeToken.approximateByteSize()===0||j.snapshotVersion.toMicroseconds()-W.snapshotVersion.toMicroseconds()>=Vy?!0:ae.addedDocuments.size+ae.modifiedDocuments.size+ae.removedDocuments.size>0})(T,S,m)&&u.push(t.hi.updateTargetData(o,S))}));let l=Kt(),d=me();if(e.documentUpdates.forEach((m=>{e.resolvedLimboDocuments.has(m)&&u.push(t.persistence.referenceDelegate.updateLimboDocument(o,m))})),u.push(jy(o,a,e.documentUpdates).next((m=>{l=m.Ls,d=m.ks}))),!r.isEqual(ne.min())){const m=t.hi.getLastRemoteSnapshotVersion(o).next((w=>t.hi.setTargetsMetadata(o,o.currentSequenceNumber,r)));u.push(m)}return k.waitFor(u).next((()=>a.apply(o))).next((()=>t.localDocuments.getLocalViewOfDocuments(o,l,d))).next((()=>l))})).then((o=>(t.Fs=s,o)))}function jy(n,e,t){let r=me(),s=me();return t.forEach((o=>r=r.add(o))),e.getEntries(n,r).next((o=>{let a=Kt();return t.forEach(((u,l)=>{const d=o.get(u);l.isFoundDocument()!==d.isFoundDocument()&&(s=s.add(u)),l.isNoDocument()&&l.version.isEqual(ne.min())?(e.removeEntry(u,l.readTime),a=a.insert(u,l)):!d.isValidDocument()||l.version.compareTo(d.version)>0||l.version.compareTo(d.version)===0&&d.hasPendingWrites?(e.addEntry(l),a=a.insert(u,l)):G(La,"Ignoring outdated watch update for ",u,". Current version:",d.version," Watch version:",l.version)})),{Ls:a,ks:s}}))}function Fy(n,e){const t=se(n);return t.persistence.runTransaction("Get next mutation batch","readonly",(r=>(e===void 0&&(e=ba),t.mutationQueue.getNextMutationBatchAfterBatchId(r,e))))}function Uy(n,e){const t=se(n);return t.persistence.runTransaction("Allocate target","readwrite",(r=>{let s;return t.hi.getTargetData(r,e).next((o=>o?(s=o,k.resolve(s)):t.hi.allocateTargetId(r).next((a=>(s=new hn(e,a,"TargetPurposeListen",r.currentSequenceNumber),t.hi.addTargetData(r,s).next((()=>s)))))))})).then((r=>{const s=t.Fs.get(r.targetId);return(s===null||r.snapshotVersion.compareTo(s.snapshotVersion)>0)&&(t.Fs=t.Fs.insert(r.targetId,r),t.Ms.set(e,r.targetId)),r}))}async function na(n,e,t){const r=se(n),s=r.Fs.get(e),o=t?"readwrite":"readwrite-primary";try{t||await r.persistence.runTransaction("Release target",o,(a=>r.persistence.referenceDelegate.removeTarget(a,s)))}catch(a){if(!Vr(a))throw a;G(La,`Failed to update sequence numbers for target ${e}: ${a}`)}r.Fs=r.Fs.remove(e),r.Ms.delete(s.target)}function Lc(n,e,t){const r=se(n);let s=ne.min(),o=me();return r.persistence.runTransaction("Execute query","readwrite",(a=>(function(l,d,m){const w=se(l),T=w.Ms.get(m);return T!==void 0?k.resolve(w.Fs.get(T)):w.hi.getTargetData(d,m)})(r,a,Ct(e)).next((u=>{if(u)return s=u.lastLimboFreeSnapshotVersion,r.hi.getMatchingKeysForTargetId(a,u.targetId).next((l=>{o=l}))})).next((()=>r.Cs.getDocumentsMatchingQuery(a,e,t?s:ne.min(),t?o:me()))).next((u=>(By(r,P_(e),u),{documents:u,qs:o})))))}function By(n,e,t){let r=n.xs.get(e)||ne.min();t.forEach(((s,o)=>{o.readTime.compareTo(r)>0&&(r=o.readTime)})),n.xs.set(e,r)}class jc{constructor(){this.activeTargetIds=O_()}Gs(e){this.activeTargetIds=this.activeTargetIds.add(e)}zs(e){this.activeTargetIds=this.activeTargetIds.delete(e)}Ws(){const e={activeTargetIds:this.activeTargetIds.toArray(),updateTimeMs:Date.now()};return JSON.stringify(e)}}class $y{constructor(){this.Fo=new jc,this.Mo={},this.onlineStateHandler=null,this.sequenceNumberHandler=null}addPendingMutation(e){}updateMutationState(e,t,r){}addLocalQueryTarget(e,t=!0){return t&&this.Fo.Gs(e),this.Mo[e]||"not-current"}updateQueryState(e,t,r){this.Mo[e]=t}removeLocalQueryTarget(e){this.Fo.zs(e)}isLocalQueryTarget(e){return this.Fo.activeTargetIds.has(e)}clearQueryState(e){delete this.Mo[e]}getAllActiveQueryTargets(){return this.Fo.activeTargetIds}isActiveQueryTarget(e){return this.Fo.activeTargetIds.has(e)}start(){return this.Fo=new jc,Promise.resolve()}handleUserChange(e,t,r){}setOnlineState(e){}shutdown(){}writeSequenceNumber(e){}notifyBundleLoaded(e){}}/**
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
 */const Fc="ConnectivityMonitor";class Uc{constructor(){this.Oo=()=>this.No(),this.Bo=()=>this.Lo(),this.ko=[],this.qo()}xo(e){this.ko.push(e)}shutdown(){window.removeEventListener("online",this.Oo),window.removeEventListener("offline",this.Bo)}qo(){window.addEventListener("online",this.Oo),window.addEventListener("offline",this.Bo)}No(){G(Fc,"Network connectivity changed: AVAILABLE");for(const e of this.ko)e(0)}Lo(){G(Fc,"Network connectivity changed: UNAVAILABLE");for(const e of this.ko)e(1)}static C(){return typeof window<"u"&&window.addEventListener!==void 0&&window.removeEventListener!==void 0}}/**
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
 */let hi=null;function ra(){return hi===null?hi=(function(){return 268435456+Math.round(2147483648*Math.random())})():hi++,"0x"+hi.toString(16)}/**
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
 */const Po="RestConnection",zy={BatchGetDocuments:"batchGet",Commit:"commit",RunQuery:"runQuery",RunAggregationQuery:"runAggregationQuery"};class Wy{get Qo(){return!1}constructor(e){this.databaseInfo=e,this.databaseId=e.databaseId;const t=e.ssl?"https":"http",r=encodeURIComponent(this.databaseId.projectId),s=encodeURIComponent(this.databaseId.database);this.$o=t+"://"+e.host,this.Uo=`projects/${r}/databases/${s}`,this.Ko=this.databaseId.database===Di?`project_id=${r}`:`project_id=${r}&database_id=${s}`}Wo(e,t,r,s,o){const a=ra(),u=this.Go(e,t.toUriEncodedString());G(Po,`Sending RPC '${e}' ${a}:`,u,r);const l={"google-cloud-resource-prefix":this.Uo,"x-goog-request-params":this.Ko};this.zo(l,s,o);const{host:d}=new URL(u),m=Rr(d);return this.jo(e,u,l,r,m).then((w=>(G(Po,`Received RPC '${e}' ${a}: `,w),w)),(w=>{throw _n(Po,`RPC '${e}' ${a} failed with error: `,w,"url: ",u,"request:",r),w}))}Jo(e,t,r,s,o,a){return this.Wo(e,t,r,s,o)}zo(e,t,r){e["X-Goog-Api-Client"]=(function(){return"gl-js/ fire/"+kr})(),e["Content-Type"]="text/plain",this.databaseInfo.appId&&(e["X-Firebase-GMPID"]=this.databaseInfo.appId),t&&t.headers.forEach(((s,o)=>e[o]=s)),r&&r.headers.forEach(((s,o)=>e[o]=s))}Go(e,t){const r=zy[e];return`${this.$o}/v1/${t}:${r}`}terminate(){}}/**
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
 */const tt="WebChannelConnection";class Gy extends Wy{constructor(e){super(e),this.u_=[],this.forceLongPolling=e.forceLongPolling,this.autoDetectLongPolling=e.autoDetectLongPolling,this.useFetchStreams=e.useFetchStreams,this.longPollingOptions=e.longPollingOptions}jo(e,t,r,s,o){const a=ra();return new Promise(((u,l)=>{const d=new rh;d.setWithCredentials(!0),d.listenOnce(sh.COMPLETE,(()=>{try{switch(d.getLastErrorCode()){case yi.NO_ERROR:const w=d.getResponseJson();G(tt,`XHR for RPC '${e}' ${a} received:`,JSON.stringify(w)),u(w);break;case yi.TIMEOUT:G(tt,`RPC '${e}' ${a} timed out`),l(new K(N.DEADLINE_EXCEEDED,"Request time out"));break;case yi.HTTP_ERROR:const T=d.getStatus();if(G(tt,`RPC '${e}' ${a} failed with status:`,T,"response text:",d.getResponseText()),T>0){let S=d.getResponseJson();Array.isArray(S)&&(S=S[0]);const M=S==null?void 0:S.error;if(M&&M.status&&M.message){const W=(function(ae){const ee=ae.toLowerCase().replace(/_/g,"-");return Object.values(N).indexOf(ee)>=0?ee:N.UNKNOWN})(M.status);l(new K(W,M.message))}else l(new K(N.UNKNOWN,"Server responded with status "+d.getStatus()))}else l(new K(N.UNAVAILABLE,"Connection failed."));break;default:Y(9055,{c_:e,streamId:a,l_:d.getLastErrorCode(),h_:d.getLastError()})}}finally{G(tt,`RPC '${e}' ${a} completed.`)}}));const m=JSON.stringify(s);G(tt,`RPC '${e}' ${a} sending request:`,s),d.send(t,"POST",m,r,15)}))}P_(e,t,r){const s=ra(),o=[this.$o,"/","google.firestore.v1.Firestore","/",e,"/channel"],a=ah(),u=oh(),l={httpSessionIdParam:"gsessionid",initMessageHeaders:{},messageUrlParams:{database:`projects/${this.databaseId.projectId}/databases/${this.databaseId.database}`},sendRawJson:!0,supportsCrossDomainXhr:!0,internalChannelParams:{forwardChannelRequestTimeoutMs:6e5},forceLongPolling:this.forceLongPolling,detectBufferingProxy:this.autoDetectLongPolling},d=this.longPollingOptions.timeoutSeconds;d!==void 0&&(l.longPollingTimeout=Math.round(1e3*d)),this.useFetchStreams&&(l.useFetchStreams=!0),this.zo(l.initMessageHeaders,t,r),l.encodeInitMessageHeaders=!0;const m=o.join("");G(tt,`Creating RPC '${e}' stream ${s}: ${m}`,l);const w=a.createWebChannel(m,l);this.T_(w);let T=!1,S=!1;const M=new Hy({Ho:j=>{S?G(tt,`Not sending because RPC '${e}' stream ${s} is closed:`,j):(T||(G(tt,`Opening RPC '${e}' stream ${s} transport.`),w.open(),T=!0),G(tt,`RPC '${e}' stream ${s} sending:`,j),w.send(j))},Yo:()=>w.close()}),W=(j,ae,ee)=>{j.listen(ae,(le=>{try{ee(le)}catch(ve){setTimeout((()=>{throw ve}),0)}}))};return W(w,rs.EventType.OPEN,(()=>{S||(G(tt,`RPC '${e}' stream ${s} transport opened.`),M.s_())})),W(w,rs.EventType.CLOSE,(()=>{S||(S=!0,G(tt,`RPC '${e}' stream ${s} transport closed`),M.__(),this.I_(w))})),W(w,rs.EventType.ERROR,(j=>{S||(S=!0,_n(tt,`RPC '${e}' stream ${s} transport errored. Name:`,j.name,"Message:",j.message),M.__(new K(N.UNAVAILABLE,"The operation could not be completed")))})),W(w,rs.EventType.MESSAGE,(j=>{var ae;if(!S){const ee=j.data[0];ge(!!ee,16349);const le=ee,ve=(le==null?void 0:le.error)||((ae=le[0])===null||ae===void 0?void 0:ae.error);if(ve){G(tt,`RPC '${e}' stream ${s} received error:`,ve);const Ue=ve.status;let Ee=(function(v){const E=Me[v];if(E!==void 0)return $h(E)})(Ue),I=ve.message;Ee===void 0&&(Ee=N.INTERNAL,I="Unknown error status: "+Ue+" with message "+ve.message),S=!0,M.__(new K(Ee,I)),w.close()}else G(tt,`RPC '${e}' stream ${s} received:`,ee),M.a_(ee)}})),W(u,ih.STAT_EVENT,(j=>{j.stat===Ho.PROXY?G(tt,`RPC '${e}' stream ${s} detected buffering proxy`):j.stat===Ho.NOPROXY&&G(tt,`RPC '${e}' stream ${s} detected no buffering proxy`)})),setTimeout((()=>{M.o_()}),0),M}terminate(){this.u_.forEach((e=>e.close())),this.u_=[]}T_(e){this.u_.push(e)}I_(e){this.u_=this.u_.filter((t=>t===e))}}function Co(){return typeof document<"u"?document:null}/**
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
 */function io(n){return new X_(n,!0)}/**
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
 */class ja{constructor(e,t,r=1e3,s=1.5,o=6e4){this.Fi=e,this.timerId=t,this.d_=r,this.E_=s,this.A_=o,this.R_=0,this.V_=null,this.m_=Date.now(),this.reset()}reset(){this.R_=0}f_(){this.R_=this.A_}g_(e){this.cancel();const t=Math.floor(this.R_+this.p_()),r=Math.max(0,Date.now()-this.m_),s=Math.max(0,t-r);s>0&&G("ExponentialBackoff",`Backing off for ${s} ms (base delay: ${this.R_} ms, delay with jitter: ${t} ms, last attempt: ${r} ms ago)`),this.V_=this.Fi.enqueueAfterDelay(this.timerId,s,(()=>(this.m_=Date.now(),e()))),this.R_*=this.E_,this.R_<this.d_&&(this.R_=this.d_),this.R_>this.A_&&(this.R_=this.A_)}y_(){this.V_!==null&&(this.V_.skipDelay(),this.V_=null)}cancel(){this.V_!==null&&(this.V_.cancel(),this.V_=null)}p_(){return(Math.random()-.5)*this.R_}}/**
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
 */const Bc="PersistentStream";class rd{constructor(e,t,r,s,o,a,u,l){this.Fi=e,this.w_=r,this.S_=s,this.connection=o,this.authCredentialsProvider=a,this.appCheckCredentialsProvider=u,this.listener=l,this.state=0,this.b_=0,this.D_=null,this.v_=null,this.stream=null,this.C_=0,this.F_=new ja(e,t)}M_(){return this.state===1||this.state===5||this.x_()}x_(){return this.state===2||this.state===3}start(){this.C_=0,this.state!==4?this.auth():this.O_()}async stop(){this.M_()&&await this.close(0)}N_(){this.state=0,this.F_.reset()}B_(){this.x_()&&this.D_===null&&(this.D_=this.Fi.enqueueAfterDelay(this.w_,6e4,(()=>this.L_())))}k_(e){this.q_(),this.stream.send(e)}async L_(){if(this.x_())return this.close(0)}q_(){this.D_&&(this.D_.cancel(),this.D_=null)}Q_(){this.v_&&(this.v_.cancel(),this.v_=null)}async close(e,t){this.q_(),this.Q_(),this.F_.cancel(),this.b_++,e!==4?this.F_.reset():t&&t.code===N.RESOURCE_EXHAUSTED?(Gt(t.toString()),Gt("Using maximum backoff delay to prevent overloading the backend."),this.F_.f_()):t&&t.code===N.UNAUTHENTICATED&&this.state!==3&&(this.authCredentialsProvider.invalidateToken(),this.appCheckCredentialsProvider.invalidateToken()),this.stream!==null&&(this.U_(),this.stream.close(),this.stream=null),this.state=e,await this.listener.n_(t)}U_(){}auth(){this.state=1;const e=this.K_(this.b_),t=this.b_;Promise.all([this.authCredentialsProvider.getToken(),this.appCheckCredentialsProvider.getToken()]).then((([r,s])=>{this.b_===t&&this.W_(r,s)}),(r=>{e((()=>{const s=new K(N.UNKNOWN,"Fetching auth token failed: "+r.message);return this.G_(s)}))}))}W_(e,t){const r=this.K_(this.b_);this.stream=this.z_(e,t),this.stream.Zo((()=>{r((()=>this.listener.Zo()))})),this.stream.e_((()=>{r((()=>(this.state=2,this.v_=this.Fi.enqueueAfterDelay(this.S_,1e4,(()=>(this.x_()&&(this.state=3),Promise.resolve()))),this.listener.e_())))})),this.stream.n_((s=>{r((()=>this.G_(s)))})),this.stream.onMessage((s=>{r((()=>++this.C_==1?this.j_(s):this.onNext(s)))}))}O_(){this.state=5,this.F_.g_((async()=>{this.state=0,this.start()}))}G_(e){return G(Bc,`close with error: ${e}`),this.stream=null,this.close(4,e)}K_(e){return t=>{this.Fi.enqueueAndForget((()=>this.b_===e?t():(G(Bc,"stream callback skipped by getCloseGuardedDispatcher."),Promise.resolve())))}}}class Ky extends rd{constructor(e,t,r,s,o,a){super(e,"listen_stream_connection_backoff","listen_stream_idle","health_check_timeout",t,r,s,a),this.serializer=o}z_(e,t){return this.connection.P_("Listen",e,t)}j_(e){return this.onNext(e)}onNext(e){this.F_.reset();const t=ty(this.serializer,e),r=(function(o){if(!("targetChange"in o))return ne.min();const a=o.targetChange;return a.targetIds&&a.targetIds.length?ne.min():a.readTime?mt(a.readTime):ne.min()})(e);return this.listener.J_(t,r)}H_(e){const t={};t.database=ta(this.serializer),t.addTarget=(function(o,a){let u;const l=a.target;if(u=Xo(l)?{documents:ry(o,l)}:{query:sy(o,l).Vt},u.targetId=a.targetId,a.resumeToken.approximateByteSize()>0){u.resumeToken=Wh(o,a.resumeToken);const d=Zo(o,a.expectedCount);d!==null&&(u.expectedCount=d)}else if(a.snapshotVersion.compareTo(ne.min())>0){u.readTime=Ui(o,a.snapshotVersion.toTimestamp());const d=Zo(o,a.expectedCount);d!==null&&(u.expectedCount=d)}return u})(this.serializer,e);const r=oy(this.serializer,e);r&&(t.labels=r),this.k_(t)}Y_(e){const t={};t.database=ta(this.serializer),t.removeTarget=e,this.k_(t)}}class Qy extends rd{constructor(e,t,r,s,o,a){super(e,"write_stream_connection_backoff","write_stream_idle","health_check_timeout",t,r,s,a),this.serializer=o}get Z_(){return this.C_>0}start(){this.lastStreamToken=void 0,super.start()}U_(){this.Z_&&this.X_([])}z_(e,t){return this.connection.P_("Write",e,t)}j_(e){return ge(!!e.streamToken,31322),this.lastStreamToken=e.streamToken,ge(!e.writeResults||e.writeResults.length===0,55816),this.listener.ea()}onNext(e){ge(!!e.streamToken,12678),this.lastStreamToken=e.streamToken,this.F_.reset();const t=ny(e.writeResults,e.commitTime),r=mt(e.commitTime);return this.listener.ta(r,t)}na(){const e={};e.database=ta(this.serializer),this.k_(e)}X_(e){const t={streamToken:this.lastStreamToken,writes:e.map((r=>Qh(this.serializer,r)))};this.k_(t)}}/**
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
 */class Jy{}class Xy extends Jy{constructor(e,t,r,s){super(),this.authCredentials=e,this.appCheckCredentials=t,this.connection=r,this.serializer=s,this.ra=!1}ia(){if(this.ra)throw new K(N.FAILED_PRECONDITION,"The client has already been terminated.")}Wo(e,t,r,s){return this.ia(),Promise.all([this.authCredentials.getToken(),this.appCheckCredentials.getToken()]).then((([o,a])=>this.connection.Wo(e,ea(t,r),s,o,a))).catch((o=>{throw o.name==="FirebaseError"?(o.code===N.UNAUTHENTICATED&&(this.authCredentials.invalidateToken(),this.appCheckCredentials.invalidateToken()),o):new K(N.UNKNOWN,o.toString())}))}Jo(e,t,r,s,o){return this.ia(),Promise.all([this.authCredentials.getToken(),this.appCheckCredentials.getToken()]).then((([a,u])=>this.connection.Jo(e,ea(t,r),s,a,u,o))).catch((a=>{throw a.name==="FirebaseError"?(a.code===N.UNAUTHENTICATED&&(this.authCredentials.invalidateToken(),this.appCheckCredentials.invalidateToken()),a):new K(N.UNKNOWN,a.toString())}))}terminate(){this.ra=!0,this.connection.terminate()}}class Yy{constructor(e,t){this.asyncQueue=e,this.onlineStateHandler=t,this.state="Unknown",this.sa=0,this.oa=null,this._a=!0}aa(){this.sa===0&&(this.ua("Unknown"),this.oa=this.asyncQueue.enqueueAfterDelay("online_state_timeout",1e4,(()=>(this.oa=null,this.ca("Backend didn't respond within 10 seconds."),this.ua("Offline"),Promise.resolve()))))}la(e){this.state==="Online"?this.ua("Unknown"):(this.sa++,this.sa>=1&&(this.ha(),this.ca(`Connection failed 1 times. Most recent error: ${e.toString()}`),this.ua("Offline")))}set(e){this.ha(),this.sa=0,e==="Online"&&(this._a=!1),this.ua(e)}ua(e){e!==this.state&&(this.state=e,this.onlineStateHandler(e))}ca(e){const t=`Could not reach Cloud Firestore backend. ${e}
This typically indicates that your device does not have a healthy Internet connection at the moment. The client will operate in offline mode until it is able to successfully connect to the backend.`;this._a?(Gt(t),this._a=!1):G("OnlineStateTracker",t)}ha(){this.oa!==null&&(this.oa.cancel(),this.oa=null)}}/**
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
 */const zn="RemoteStore";class Zy{constructor(e,t,r,s,o){this.localStore=e,this.datastore=t,this.asyncQueue=r,this.remoteSyncer={},this.Pa=[],this.Ta=new Map,this.Ia=new Set,this.da=[],this.Ea=o,this.Ea.xo((a=>{r.enqueueAndForget((async()=>{Gn(this)&&(G(zn,"Restarting streams for network reachability change."),await(async function(l){const d=se(l);d.Ia.add(4),await Ds(d),d.Aa.set("Unknown"),d.Ia.delete(4),await oo(d)})(this))}))})),this.Aa=new Yy(r,s)}}async function oo(n){if(Gn(n))for(const e of n.da)await e(!0)}async function Ds(n){for(const e of n.da)await e(!1)}function sd(n,e){const t=se(n);t.Ta.has(e.targetId)||(t.Ta.set(e.targetId,e),$a(t)?Ba(t):Dr(t).x_()&&Ua(t,e))}function Fa(n,e){const t=se(n),r=Dr(t);t.Ta.delete(e),r.x_()&&id(t,e),t.Ta.size===0&&(r.x_()?r.B_():Gn(t)&&t.Aa.set("Unknown"))}function Ua(n,e){if(n.Ra.$e(e.targetId),e.resumeToken.approximateByteSize()>0||e.snapshotVersion.compareTo(ne.min())>0){const t=n.remoteSyncer.getRemoteKeysForTarget(e.targetId).size;e=e.withExpectedCount(t)}Dr(n).H_(e)}function id(n,e){n.Ra.$e(e),Dr(n).Y_(e)}function Ba(n){n.Ra=new G_({getRemoteKeysForTarget:e=>n.remoteSyncer.getRemoteKeysForTarget(e),Et:e=>n.Ta.get(e)||null,lt:()=>n.datastore.serializer.databaseId}),Dr(n).start(),n.Aa.aa()}function $a(n){return Gn(n)&&!Dr(n).M_()&&n.Ta.size>0}function Gn(n){return se(n).Ia.size===0}function od(n){n.Ra=void 0}async function ev(n){n.Aa.set("Online")}async function tv(n){n.Ta.forEach(((e,t)=>{Ua(n,e)}))}async function nv(n,e){od(n),$a(n)?(n.Aa.la(e),Ba(n)):n.Aa.set("Unknown")}async function rv(n,e,t){if(n.Aa.set("Online"),e instanceof zh&&e.state===2&&e.cause)try{await(async function(s,o){const a=o.cause;for(const u of o.targetIds)s.Ta.has(u)&&(await s.remoteSyncer.rejectListen(u,a),s.Ta.delete(u),s.Ra.removeTarget(u))})(n,e)}catch(r){G(zn,"Failed to remove targets %s: %s ",e.targetIds.join(","),r),await qi(n,r)}else if(e instanceof Ei?n.Ra.Ye(e):e instanceof qh?n.Ra.it(e):n.Ra.et(e),!t.isEqual(ne.min()))try{const r=await nd(n.localStore);t.compareTo(r)>=0&&await(function(o,a){const u=o.Ra.Pt(a);return u.targetChanges.forEach(((l,d)=>{if(l.resumeToken.approximateByteSize()>0){const m=o.Ta.get(d);m&&o.Ta.set(d,m.withResumeToken(l.resumeToken,a))}})),u.targetMismatches.forEach(((l,d)=>{const m=o.Ta.get(l);if(!m)return;o.Ta.set(l,m.withResumeToken(Ye.EMPTY_BYTE_STRING,m.snapshotVersion)),id(o,l);const w=new hn(m.target,l,d,m.sequenceNumber);Ua(o,w)})),o.remoteSyncer.applyRemoteEvent(u)})(n,t)}catch(r){G(zn,"Failed to raise snapshot:",r),await qi(n,r)}}async function qi(n,e,t){if(!Vr(e))throw e;n.Ia.add(1),await Ds(n),n.Aa.set("Offline"),t||(t=()=>nd(n.localStore)),n.asyncQueue.enqueueRetryable((async()=>{G(zn,"Retrying IndexedDB access"),await t(),n.Ia.delete(1),await oo(n)}))}function ad(n,e){return e().catch((t=>qi(n,t,e)))}async function ao(n){const e=se(n),t=En(e);let r=e.Pa.length>0?e.Pa[e.Pa.length-1].batchId:ba;for(;sv(e);)try{const s=await Fy(e.localStore,r);if(s===null){e.Pa.length===0&&t.B_();break}r=s.batchId,iv(e,s)}catch(s){await qi(e,s)}ld(e)&&cd(e)}function sv(n){return Gn(n)&&n.Pa.length<10}function iv(n,e){n.Pa.push(e);const t=En(n);t.x_()&&t.Z_&&t.X_(e.mutations)}function ld(n){return Gn(n)&&!En(n).M_()&&n.Pa.length>0}function cd(n){En(n).start()}async function ov(n){En(n).na()}async function av(n){const e=En(n);for(const t of n.Pa)e.X_(t.mutations)}async function lv(n,e,t){const r=n.Pa.shift(),s=ka.from(r,e,t);await ad(n,(()=>n.remoteSyncer.applySuccessfulWrite(s))),await ao(n)}async function cv(n,e){e&&En(n).Z_&&await(async function(r,s){if((function(a){return Bh(a)&&a!==N.ABORTED})(s.code)){const o=r.Pa.shift();En(r).N_(),await ad(r,(()=>r.remoteSyncer.rejectFailedWrite(o.batchId,s))),await ao(r)}})(n,e),ld(n)&&cd(n)}async function $c(n,e){const t=se(n);t.asyncQueue.verifyOperationInProgress(),G(zn,"RemoteStore received new credentials");const r=Gn(t);t.Ia.add(3),await Ds(t),r&&t.Aa.set("Unknown"),await t.remoteSyncer.handleCredentialChange(e),t.Ia.delete(3),await oo(t)}async function uv(n,e){const t=se(n);e?(t.Ia.delete(2),await oo(t)):e||(t.Ia.add(2),await Ds(t),t.Aa.set("Unknown"))}function Dr(n){return n.Va||(n.Va=(function(t,r,s){const o=se(t);return o.ia(),new Ky(r,o.connection,o.authCredentials,o.appCheckCredentials,o.serializer,s)})(n.datastore,n.asyncQueue,{Zo:ev.bind(null,n),e_:tv.bind(null,n),n_:nv.bind(null,n),J_:rv.bind(null,n)}),n.da.push((async e=>{e?(n.Va.N_(),$a(n)?Ba(n):n.Aa.set("Unknown")):(await n.Va.stop(),od(n))}))),n.Va}function En(n){return n.ma||(n.ma=(function(t,r,s){const o=se(t);return o.ia(),new Qy(r,o.connection,o.authCredentials,o.appCheckCredentials,o.serializer,s)})(n.datastore,n.asyncQueue,{Zo:()=>Promise.resolve(),e_:ov.bind(null,n),n_:cv.bind(null,n),ea:av.bind(null,n),ta:lv.bind(null,n)}),n.da.push((async e=>{e?(n.ma.N_(),await ao(n)):(await n.ma.stop(),n.Pa.length>0&&(G(zn,`Stopping write stream with ${n.Pa.length} pending writes`),n.Pa=[]))}))),n.ma}/**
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
 */class qa{constructor(e,t,r,s,o){this.asyncQueue=e,this.timerId=t,this.targetTimeMs=r,this.op=s,this.removalCallback=o,this.deferred=new $t,this.then=this.deferred.promise.then.bind(this.deferred.promise),this.deferred.promise.catch((a=>{}))}get promise(){return this.deferred.promise}static createAndSchedule(e,t,r,s,o){const a=Date.now()+r,u=new qa(e,t,a,s,o);return u.start(r),u}start(e){this.timerHandle=setTimeout((()=>this.handleDelayElapsed()),e)}skipDelay(){return this.handleDelayElapsed()}cancel(e){this.timerHandle!==null&&(this.clearTimeout(),this.deferred.reject(new K(N.CANCELLED,"Operation cancelled"+(e?": "+e:""))))}handleDelayElapsed(){this.asyncQueue.enqueueAndForget((()=>this.timerHandle!==null?(this.clearTimeout(),this.op().then((e=>this.deferred.resolve(e)))):Promise.resolve()))}clearTimeout(){this.timerHandle!==null&&(this.removalCallback(this),clearTimeout(this.timerHandle),this.timerHandle=null)}}function za(n,e){if(Gt("AsyncQueue",`${e}: ${n}`),Vr(n))return new K(N.UNAVAILABLE,`${e}: ${n}`);throw n}/**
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
 */class vr{static emptySet(e){return new vr(e.comparator)}constructor(e){this.comparator=e?(t,r)=>e(t,r)||Z.comparator(t.key,r.key):(t,r)=>Z.comparator(t.key,r.key),this.keyedMap=ss(),this.sortedSet=new Pe(this.comparator)}has(e){return this.keyedMap.get(e)!=null}get(e){return this.keyedMap.get(e)}first(){return this.sortedSet.minKey()}last(){return this.sortedSet.maxKey()}isEmpty(){return this.sortedSet.isEmpty()}indexOf(e){const t=this.keyedMap.get(e);return t?this.sortedSet.indexOf(t):-1}get size(){return this.sortedSet.size}forEach(e){this.sortedSet.inorderTraversal(((t,r)=>(e(t),!1)))}add(e){const t=this.delete(e.key);return t.copy(t.keyedMap.insert(e.key,e),t.sortedSet.insert(e,null))}delete(e){const t=this.get(e);return t?this.copy(this.keyedMap.remove(e),this.sortedSet.remove(t)):this}isEqual(e){if(!(e instanceof vr)||this.size!==e.size)return!1;const t=this.sortedSet.getIterator(),r=e.sortedSet.getIterator();for(;t.hasNext();){const s=t.getNext().key,o=r.getNext().key;if(!s.isEqual(o))return!1}return!0}toString(){const e=[];return this.forEach((t=>{e.push(t.toString())})),e.length===0?"DocumentSet ()":`DocumentSet (
  `+e.join(`  
`)+`
)`}copy(e,t){const r=new vr;return r.comparator=this.comparator,r.keyedMap=e,r.sortedSet=t,r}}/**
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
 */class qc{constructor(){this.fa=new Pe(Z.comparator)}track(e){const t=e.doc.key,r=this.fa.get(t);r?e.type!==0&&r.type===3?this.fa=this.fa.insert(t,e):e.type===3&&r.type!==1?this.fa=this.fa.insert(t,{type:r.type,doc:e.doc}):e.type===2&&r.type===2?this.fa=this.fa.insert(t,{type:2,doc:e.doc}):e.type===2&&r.type===0?this.fa=this.fa.insert(t,{type:0,doc:e.doc}):e.type===1&&r.type===0?this.fa=this.fa.remove(t):e.type===1&&r.type===2?this.fa=this.fa.insert(t,{type:1,doc:r.doc}):e.type===0&&r.type===1?this.fa=this.fa.insert(t,{type:2,doc:e.doc}):Y(63341,{At:e,ga:r}):this.fa=this.fa.insert(t,e)}pa(){const e=[];return this.fa.inorderTraversal(((t,r)=>{e.push(r)})),e}}class Sr{constructor(e,t,r,s,o,a,u,l,d){this.query=e,this.docs=t,this.oldDocs=r,this.docChanges=s,this.mutatedKeys=o,this.fromCache=a,this.syncStateChanged=u,this.excludesMetadataChanges=l,this.hasCachedResults=d}static fromInitialDocuments(e,t,r,s,o){const a=[];return t.forEach((u=>{a.push({type:0,doc:u})})),new Sr(e,t,vr.emptySet(t),a,r,s,!0,!1,o)}get hasPendingWrites(){return!this.mutatedKeys.isEmpty()}isEqual(e){if(!(this.fromCache===e.fromCache&&this.hasCachedResults===e.hasCachedResults&&this.syncStateChanged===e.syncStateChanged&&this.mutatedKeys.isEqual(e.mutatedKeys)&&eo(this.query,e.query)&&this.docs.isEqual(e.docs)&&this.oldDocs.isEqual(e.oldDocs)))return!1;const t=this.docChanges,r=e.docChanges;if(t.length!==r.length)return!1;for(let s=0;s<t.length;s++)if(t[s].type!==r[s].type||!t[s].doc.isEqual(r[s].doc))return!1;return!0}}/**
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
 */class hv{constructor(){this.ya=void 0,this.wa=[]}Sa(){return this.wa.some((e=>e.ba()))}}class dv{constructor(){this.queries=zc(),this.onlineState="Unknown",this.Da=new Set}terminate(){(function(t,r){const s=se(t),o=s.queries;s.queries=zc(),o.forEach(((a,u)=>{for(const l of u.wa)l.onError(r)}))})(this,new K(N.ABORTED,"Firestore shutting down"))}}function zc(){return new Hn((n=>Rh(n)),eo)}async function ud(n,e){const t=se(n);let r=3;const s=e.query;let o=t.queries.get(s);o?!o.Sa()&&e.ba()&&(r=2):(o=new hv,r=e.ba()?0:1);try{switch(r){case 0:o.ya=await t.onListen(s,!0);break;case 1:o.ya=await t.onListen(s,!1);break;case 2:await t.onFirstRemoteStoreListen(s)}}catch(a){const u=za(a,`Initialization of query '${ur(e.query)}' failed`);return void e.onError(u)}t.queries.set(s,o),o.wa.push(e),e.va(t.onlineState),o.ya&&e.Ca(o.ya)&&Wa(t)}async function hd(n,e){const t=se(n),r=e.query;let s=3;const o=t.queries.get(r);if(o){const a=o.wa.indexOf(e);a>=0&&(o.wa.splice(a,1),o.wa.length===0?s=e.ba()?0:1:!o.Sa()&&e.ba()&&(s=2))}switch(s){case 0:return t.queries.delete(r),t.onUnlisten(r,!0);case 1:return t.queries.delete(r),t.onUnlisten(r,!1);case 2:return t.onLastRemoteStoreUnlisten(r);default:return}}function fv(n,e){const t=se(n);let r=!1;for(const s of e){const o=s.query,a=t.queries.get(o);if(a){for(const u of a.wa)u.Ca(s)&&(r=!0);a.ya=s}}r&&Wa(t)}function mv(n,e,t){const r=se(n),s=r.queries.get(e);if(s)for(const o of s.wa)o.onError(t);r.queries.delete(e)}function Wa(n){n.Da.forEach((e=>{e.next()}))}var sa,Wc;(Wc=sa||(sa={})).Fa="default",Wc.Cache="cache";class dd{constructor(e,t,r){this.query=e,this.Ma=t,this.xa=!1,this.Oa=null,this.onlineState="Unknown",this.options=r||{}}Ca(e){if(!this.options.includeMetadataChanges){const r=[];for(const s of e.docChanges)s.type!==3&&r.push(s);e=new Sr(e.query,e.docs,e.oldDocs,r,e.mutatedKeys,e.fromCache,e.syncStateChanged,!0,e.hasCachedResults)}let t=!1;return this.xa?this.Na(e)&&(this.Ma.next(e),t=!0):this.Ba(e,this.onlineState)&&(this.La(e),t=!0),this.Oa=e,t}onError(e){this.Ma.error(e)}va(e){this.onlineState=e;let t=!1;return this.Oa&&!this.xa&&this.Ba(this.Oa,e)&&(this.La(this.Oa),t=!0),t}Ba(e,t){if(!e.fromCache||!this.ba())return!0;const r=t!=="Offline";return(!this.options.ka||!r)&&(!e.docs.isEmpty()||e.hasCachedResults||t==="Offline")}Na(e){if(e.docChanges.length>0)return!0;const t=this.Oa&&this.Oa.hasPendingWrites!==e.hasPendingWrites;return!(!e.syncStateChanged&&!t)&&this.options.includeMetadataChanges===!0}La(e){e=Sr.fromInitialDocuments(e.query,e.docs,e.mutatedKeys,e.fromCache,e.hasCachedResults),this.xa=!0,this.Ma.next(e)}ba(){return this.options.source!==sa.Cache}}/**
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
 */class fd{constructor(e){this.key=e}}class md{constructor(e){this.key=e}}class pv{constructor(e,t){this.query=e,this.Ha=t,this.Ya=null,this.hasCachedResults=!1,this.current=!1,this.Za=me(),this.mutatedKeys=me(),this.Xa=Ph(e),this.eu=new vr(this.Xa)}get tu(){return this.Ha}nu(e,t){const r=t?t.ru:new qc,s=t?t.eu:this.eu;let o=t?t.mutatedKeys:this.mutatedKeys,a=s,u=!1;const l=this.query.limitType==="F"&&s.size===this.query.limit?s.last():null,d=this.query.limitType==="L"&&s.size===this.query.limit?s.first():null;if(e.inorderTraversal(((m,w)=>{const T=s.get(m),S=to(this.query,w)?w:null,M=!!T&&this.mutatedKeys.has(T.key),W=!!S&&(S.hasLocalMutations||this.mutatedKeys.has(S.key)&&S.hasCommittedMutations);let j=!1;T&&S?T.data.isEqual(S.data)?M!==W&&(r.track({type:3,doc:S}),j=!0):this.iu(T,S)||(r.track({type:2,doc:S}),j=!0,(l&&this.Xa(S,l)>0||d&&this.Xa(S,d)<0)&&(u=!0)):!T&&S?(r.track({type:0,doc:S}),j=!0):T&&!S&&(r.track({type:1,doc:T}),j=!0,(l||d)&&(u=!0)),j&&(S?(a=a.add(S),o=W?o.add(m):o.delete(m)):(a=a.delete(m),o=o.delete(m)))})),this.query.limit!==null)for(;a.size>this.query.limit;){const m=this.query.limitType==="F"?a.last():a.first();a=a.delete(m.key),o=o.delete(m.key),r.track({type:1,doc:m})}return{eu:a,ru:r,Ds:u,mutatedKeys:o}}iu(e,t){return e.hasLocalMutations&&t.hasCommittedMutations&&!t.hasLocalMutations}applyChanges(e,t,r,s){const o=this.eu;this.eu=e.eu,this.mutatedKeys=e.mutatedKeys;const a=e.ru.pa();a.sort(((m,w)=>(function(S,M){const W=j=>{switch(j){case 0:return 1;case 2:case 3:return 2;case 1:return 0;default:return Y(20277,{At:j})}};return W(S)-W(M)})(m.type,w.type)||this.Xa(m.doc,w.doc))),this.su(r),s=s!=null&&s;const u=t&&!s?this.ou():[],l=this.Za.size===0&&this.current&&!s?1:0,d=l!==this.Ya;return this.Ya=l,a.length!==0||d?{snapshot:new Sr(this.query,e.eu,o,a,e.mutatedKeys,l===0,d,!1,!!r&&r.resumeToken.approximateByteSize()>0),_u:u}:{_u:u}}va(e){return this.current&&e==="Offline"?(this.current=!1,this.applyChanges({eu:this.eu,ru:new qc,mutatedKeys:this.mutatedKeys,Ds:!1},!1)):{_u:[]}}au(e){return!this.Ha.has(e)&&!!this.eu.has(e)&&!this.eu.get(e).hasLocalMutations}su(e){e&&(e.addedDocuments.forEach((t=>this.Ha=this.Ha.add(t))),e.modifiedDocuments.forEach((t=>{})),e.removedDocuments.forEach((t=>this.Ha=this.Ha.delete(t))),this.current=e.current)}ou(){if(!this.current)return[];const e=this.Za;this.Za=me(),this.eu.forEach((r=>{this.au(r.key)&&(this.Za=this.Za.add(r.key))}));const t=[];return e.forEach((r=>{this.Za.has(r)||t.push(new md(r))})),this.Za.forEach((r=>{e.has(r)||t.push(new fd(r))})),t}uu(e){this.Ha=e.qs,this.Za=me();const t=this.nu(e.documents);return this.applyChanges(t,!0)}cu(){return Sr.fromInitialDocuments(this.query,this.eu,this.mutatedKeys,this.Ya===0,this.hasCachedResults)}}const Ha="SyncEngine";class gv{constructor(e,t,r){this.query=e,this.targetId=t,this.view=r}}class _v{constructor(e){this.key=e,this.lu=!1}}class yv{constructor(e,t,r,s,o,a){this.localStore=e,this.remoteStore=t,this.eventManager=r,this.sharedClientState=s,this.currentUser=o,this.maxConcurrentLimboResolutions=a,this.hu={},this.Pu=new Hn((u=>Rh(u)),eo),this.Tu=new Map,this.Iu=new Set,this.du=new Pe(Z.comparator),this.Eu=new Map,this.Au=new Da,this.Ru={},this.Vu=new Map,this.mu=Ar.ur(),this.onlineState="Unknown",this.fu=void 0}get isPrimaryClient(){return this.fu===!0}}async function vv(n,e,t=!0){const r=wd(n);let s;const o=r.Pu.get(e);return o?(r.sharedClientState.addLocalQueryTarget(o.targetId),s=o.view.cu()):s=await pd(r,e,t,!0),s}async function wv(n,e){const t=wd(n);await pd(t,e,!0,!1)}async function pd(n,e,t,r){const s=await Uy(n.localStore,Ct(e)),o=s.targetId,a=n.sharedClientState.addLocalQueryTarget(o,t);let u;return r&&(u=await Tv(n,e,o,a==="current",s.resumeToken)),n.isPrimaryClient&&t&&sd(n.remoteStore,s),u}async function Tv(n,e,t,r,s){n.gu=(w,T,S)=>(async function(W,j,ae,ee){let le=j.view.nu(ae);le.Ds&&(le=await Lc(W.localStore,j.query,!1).then((({documents:I})=>j.view.nu(I,le))));const ve=ee&&ee.targetChanges.get(j.targetId),Ue=ee&&ee.targetMismatches.get(j.targetId)!=null,Ee=j.view.applyChanges(le,W.isPrimaryClient,ve,Ue);return Gc(W,j.targetId,Ee._u),Ee.snapshot})(n,w,T,S);const o=await Lc(n.localStore,e,!0),a=new pv(e,o.qs),u=a.nu(o.documents),l=Vs.createSynthesizedTargetChangeForCurrentChange(t,r&&n.onlineState!=="Offline",s),d=a.applyChanges(u,n.isPrimaryClient,l);Gc(n,t,d._u);const m=new gv(e,t,a);return n.Pu.set(e,m),n.Tu.has(t)?n.Tu.get(t).push(e):n.Tu.set(t,[e]),d.snapshot}async function Ev(n,e,t){const r=se(n),s=r.Pu.get(e),o=r.Tu.get(s.targetId);if(o.length>1)return r.Tu.set(s.targetId,o.filter((a=>!eo(a,e)))),void r.Pu.delete(e);r.isPrimaryClient?(r.sharedClientState.removeLocalQueryTarget(s.targetId),r.sharedClientState.isActiveQueryTarget(s.targetId)||await na(r.localStore,s.targetId,!1).then((()=>{r.sharedClientState.clearQueryState(s.targetId),t&&Fa(r.remoteStore,s.targetId),ia(r,s.targetId)})).catch(Nr)):(ia(r,s.targetId),await na(r.localStore,s.targetId,!0))}async function Iv(n,e){const t=se(n),r=t.Pu.get(e),s=t.Tu.get(r.targetId);t.isPrimaryClient&&s.length===1&&(t.sharedClientState.removeLocalQueryTarget(r.targetId),Fa(t.remoteStore,r.targetId))}async function bv(n,e,t){const r=kv(n);try{const s=await(function(a,u){const l=se(a),d=Re.now(),m=u.reduce(((S,M)=>S.add(M.key)),me());let w,T;return l.persistence.runTransaction("Locally write mutations","readwrite",(S=>{let M=Kt(),W=me();return l.Os.getEntries(S,m).next((j=>{M=j,M.forEach(((ae,ee)=>{ee.isValidDocument()||(W=W.add(ae))}))})).next((()=>l.localDocuments.getOverlayedDocuments(S,M))).next((j=>{w=j;const ae=[];for(const ee of u){const le=$_(ee,w.get(ee.key).overlayedDocument);le!=null&&ae.push(new xn(ee.key,le,Th(le.value.mapValue),ot.exists(!0)))}return l.mutationQueue.addMutationBatch(S,d,ae,u)})).next((j=>{T=j;const ae=j.applyToLocalDocumentSet(w,W);return l.documentOverlayCache.saveOverlays(S,j.batchId,ae)}))})).then((()=>({batchId:T.batchId,changes:kh(w)})))})(r.localStore,e);r.sharedClientState.addPendingMutation(s.batchId),(function(a,u,l){let d=a.Ru[a.currentUser.toKey()];d||(d=new Pe(he)),d=d.insert(u,l),a.Ru[a.currentUser.toKey()]=d})(r,s.batchId,t),await Os(r,s.changes),await ao(r.remoteStore)}catch(s){const o=za(s,"Failed to persist write");t.reject(o)}}async function gd(n,e){const t=se(n);try{const r=await Ly(t.localStore,e);e.targetChanges.forEach(((s,o)=>{const a=t.Eu.get(o);a&&(ge(s.addedDocuments.size+s.modifiedDocuments.size+s.removedDocuments.size<=1,22616),s.addedDocuments.size>0?a.lu=!0:s.modifiedDocuments.size>0?ge(a.lu,14607):s.removedDocuments.size>0&&(ge(a.lu,42227),a.lu=!1))})),await Os(t,r,e)}catch(r){await Nr(r)}}function Hc(n,e,t){const r=se(n);if(r.isPrimaryClient&&t===0||!r.isPrimaryClient&&t===1){const s=[];r.Pu.forEach(((o,a)=>{const u=a.view.va(e);u.snapshot&&s.push(u.snapshot)})),(function(a,u){const l=se(a);l.onlineState=u;let d=!1;l.queries.forEach(((m,w)=>{for(const T of w.wa)T.va(u)&&(d=!0)})),d&&Wa(l)})(r.eventManager,e),s.length&&r.hu.J_(s),r.onlineState=e,r.isPrimaryClient&&r.sharedClientState.setOnlineState(e)}}async function xv(n,e,t){const r=se(n);r.sharedClientState.updateQueryState(e,"rejected",t);const s=r.Eu.get(e),o=s&&s.key;if(o){let a=new Pe(Z.comparator);a=a.insert(o,He.newNoDocument(o,ne.min()));const u=me().add(o),l=new so(ne.min(),new Map,new Pe(he),a,u);await gd(r,l),r.du=r.du.remove(o),r.Eu.delete(e),Ga(r)}else await na(r.localStore,e,!1).then((()=>ia(r,e,t))).catch(Nr)}async function Av(n,e){const t=se(n),r=e.batch.batchId;try{const s=await My(t.localStore,e);yd(t,r,null),_d(t,r),t.sharedClientState.updateMutationState(r,"acknowledged"),await Os(t,s)}catch(s){await Nr(s)}}async function Sv(n,e,t){const r=se(n);try{const s=await(function(a,u){const l=se(a);return l.persistence.runTransaction("Reject batch","readwrite-primary",(d=>{let m;return l.mutationQueue.lookupMutationBatch(d,u).next((w=>(ge(w!==null,37113),m=w.keys(),l.mutationQueue.removeMutationBatch(d,w)))).next((()=>l.mutationQueue.performConsistencyCheck(d))).next((()=>l.documentOverlayCache.removeOverlaysForBatchId(d,m,u))).next((()=>l.localDocuments.recalculateAndSaveOverlaysForDocumentKeys(d,m))).next((()=>l.localDocuments.getDocuments(d,m)))}))})(r.localStore,e);yd(r,e,t),_d(r,e),r.sharedClientState.updateMutationState(e,"rejected",t),await Os(r,s)}catch(s){await Nr(s)}}function _d(n,e){(n.Vu.get(e)||[]).forEach((t=>{t.resolve()})),n.Vu.delete(e)}function yd(n,e,t){const r=se(n);let s=r.Ru[r.currentUser.toKey()];if(s){const o=s.get(e);o&&(t?o.reject(t):o.resolve(),s=s.remove(e)),r.Ru[r.currentUser.toKey()]=s}}function ia(n,e,t=null){n.sharedClientState.removeLocalQueryTarget(e);for(const r of n.Tu.get(e))n.Pu.delete(r),t&&n.hu.pu(r,t);n.Tu.delete(e),n.isPrimaryClient&&n.Au.zr(e).forEach((r=>{n.Au.containsKey(r)||vd(n,r)}))}function vd(n,e){n.Iu.delete(e.path.canonicalString());const t=n.du.get(e);t!==null&&(Fa(n.remoteStore,t),n.du=n.du.remove(e),n.Eu.delete(t),Ga(n))}function Gc(n,e,t){for(const r of t)r instanceof fd?(n.Au.addReference(r.key,e),Rv(n,r)):r instanceof md?(G(Ha,"Document no longer in limbo: "+r.key),n.Au.removeReference(r.key,e),n.Au.containsKey(r.key)||vd(n,r.key)):Y(19791,{yu:r})}function Rv(n,e){const t=e.key,r=t.path.canonicalString();n.du.get(t)||n.Iu.has(r)||(G(Ha,"New document in limbo: "+t),n.Iu.add(r),Ga(n))}function Ga(n){for(;n.Iu.size>0&&n.du.size<n.maxConcurrentLimboResolutions;){const e=n.Iu.values().next().value;n.Iu.delete(e);const t=new Z(Se.fromString(e)),r=n.mu.next();n.Eu.set(r,new _v(t)),n.du=n.du.insert(t,r),sd(n.remoteStore,new hn(Ct(Zi(t.path)),r,"TargetPurposeLimboResolution",Ji.ue))}}async function Os(n,e,t){const r=se(n),s=[],o=[],a=[];r.Pu.isEmpty()||(r.Pu.forEach(((u,l)=>{a.push(r.gu(l,e,t).then((d=>{var m;if((d||t)&&r.isPrimaryClient){const w=d?!d.fromCache:(m=t==null?void 0:t.targetChanges.get(l.targetId))===null||m===void 0?void 0:m.current;r.sharedClientState.updateQueryState(l.targetId,w?"current":"not-current")}if(d){s.push(d);const w=Ma.Es(l.targetId,d);o.push(w)}})))})),await Promise.all(a),r.hu.J_(s),await(async function(l,d){const m=se(l);try{await m.persistence.runTransaction("notifyLocalViewChanges","readwrite",(w=>k.forEach(d,(T=>k.forEach(T.Is,(S=>m.persistence.referenceDelegate.addReference(w,T.targetId,S))).next((()=>k.forEach(T.ds,(S=>m.persistence.referenceDelegate.removeReference(w,T.targetId,S)))))))))}catch(w){if(!Vr(w))throw w;G(La,"Failed to update sequence numbers: "+w)}for(const w of d){const T=w.targetId;if(!w.fromCache){const S=m.Fs.get(T),M=S.snapshotVersion,W=S.withLastLimboFreeSnapshotVersion(M);m.Fs=m.Fs.insert(T,W)}}})(r.localStore,o))}async function Pv(n,e){const t=se(n);if(!t.currentUser.isEqual(e)){G(Ha,"User change. New user:",e.toKey());const r=await td(t.localStore,e);t.currentUser=e,(function(o,a){o.Vu.forEach((u=>{u.forEach((l=>{l.reject(new K(N.CANCELLED,a))}))})),o.Vu.clear()})(t,"'waitForPendingWrites' promise is rejected due to a user change."),t.sharedClientState.handleUserChange(e,r.removedBatchIds,r.addedBatchIds),await Os(t,r.Bs)}}function Cv(n,e){const t=se(n),r=t.Eu.get(e);if(r&&r.lu)return me().add(r.key);{let s=me();const o=t.Tu.get(e);if(!o)return s;for(const a of o){const u=t.Pu.get(a);s=s.unionWith(u.view.tu)}return s}}function wd(n){const e=se(n);return e.remoteStore.remoteSyncer.applyRemoteEvent=gd.bind(null,e),e.remoteStore.remoteSyncer.getRemoteKeysForTarget=Cv.bind(null,e),e.remoteStore.remoteSyncer.rejectListen=xv.bind(null,e),e.hu.J_=fv.bind(null,e.eventManager),e.hu.pu=mv.bind(null,e.eventManager),e}function kv(n){const e=se(n);return e.remoteStore.remoteSyncer.applySuccessfulWrite=Av.bind(null,e),e.remoteStore.remoteSyncer.rejectFailedWrite=Sv.bind(null,e),e}class zi{constructor(){this.kind="memory",this.synchronizeTabs=!1}async initialize(e){this.serializer=io(e.databaseInfo.databaseId),this.sharedClientState=this.bu(e),this.persistence=this.Du(e),await this.persistence.start(),this.localStore=this.vu(e),this.gcScheduler=this.Cu(e,this.localStore),this.indexBackfillerScheduler=this.Fu(e,this.localStore)}Cu(e,t){return null}Fu(e,t){return null}vu(e){return Oy(this.persistence,new Ny,e.initialUser,this.serializer)}Du(e){return new ed(Oa.Vi,this.serializer)}bu(e){return new $y}async terminate(){var e,t;(e=this.gcScheduler)===null||e===void 0||e.stop(),(t=this.indexBackfillerScheduler)===null||t===void 0||t.stop(),this.sharedClientState.shutdown(),await this.persistence.shutdown()}}zi.provider={build:()=>new zi};class Nv extends zi{constructor(e){super(),this.cacheSizeBytes=e}Cu(e,t){ge(this.persistence.referenceDelegate instanceof $i,46915);const r=this.persistence.referenceDelegate.garbageCollector;return new _y(r,e.asyncQueue,t)}Du(e){const t=this.cacheSizeBytes!==void 0?lt.withCacheSize(this.cacheSizeBytes):lt.DEFAULT;return new ed((r=>$i.Vi(r,t)),this.serializer)}}class oa{async initialize(e,t){this.localStore||(this.localStore=e.localStore,this.sharedClientState=e.sharedClientState,this.datastore=this.createDatastore(t),this.remoteStore=this.createRemoteStore(t),this.eventManager=this.createEventManager(t),this.syncEngine=this.createSyncEngine(t,!e.synchronizeTabs),this.sharedClientState.onlineStateHandler=r=>Hc(this.syncEngine,r,1),this.remoteStore.remoteSyncer.handleCredentialChange=Pv.bind(null,this.syncEngine),await uv(this.remoteStore,this.syncEngine.isPrimaryClient))}createEventManager(e){return(function(){return new dv})()}createDatastore(e){const t=io(e.databaseInfo.databaseId),r=(function(o){return new Gy(o)})(e.databaseInfo);return(function(o,a,u,l){return new Xy(o,a,u,l)})(e.authCredentials,e.appCheckCredentials,r,t)}createRemoteStore(e){return(function(r,s,o,a,u){return new Zy(r,s,o,a,u)})(this.localStore,this.datastore,e.asyncQueue,(t=>Hc(this.syncEngine,t,0)),(function(){return Uc.C()?new Uc:new qy})())}createSyncEngine(e,t){return(function(s,o,a,u,l,d,m){const w=new yv(s,o,a,u,l,d);return m&&(w.fu=!0),w})(this.localStore,this.remoteStore,this.eventManager,this.sharedClientState,e.initialUser,e.maxConcurrentLimboResolutions,t)}async terminate(){var e,t;await(async function(s){const o=se(s);G(zn,"RemoteStore shutting down."),o.Ia.add(5),await Ds(o),o.Ea.shutdown(),o.Aa.set("Unknown")})(this.remoteStore),(e=this.datastore)===null||e===void 0||e.terminate(),(t=this.eventManager)===null||t===void 0||t.terminate()}}oa.provider={build:()=>new oa};/**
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
 */class Td{constructor(e){this.observer=e,this.muted=!1}next(e){this.muted||this.observer.next&&this.xu(this.observer.next,e)}error(e){this.muted||(this.observer.error?this.xu(this.observer.error,e):Gt("Uncaught Error in snapshot listener:",e.toString()))}Ou(){this.muted=!0}xu(e,t){setTimeout((()=>{this.muted||e(t)}),0)}}/**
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
 */class Vv{constructor(e){this.datastore=e,this.readVersions=new Map,this.mutations=[],this.committed=!1,this.lastTransactionError=null,this.writtenDocs=new Set}async lookup(e){if(this.ensureCommitNotCalled(),this.mutations.length>0)throw this.lastTransactionError=new K(N.INVALID_ARGUMENT,"Firestore transactions require all reads to be executed before all writes."),this.lastTransactionError;const t=await(async function(s,o){const a=se(s),u={documents:o.map((w=>Bi(a.serializer,w)))},l=await a.Jo("BatchGetDocuments",a.serializer.databaseId,Se.emptyPath(),u,o.length),d=new Map;l.forEach((w=>{const T=ey(a.serializer,w);d.set(T.key.toString(),T)}));const m=[];return o.forEach((w=>{const T=d.get(w.toString());ge(!!T,55234,{key:w}),m.push(T)})),m})(this.datastore,e);return t.forEach((r=>this.recordVersion(r))),t}set(e,t){this.write(t.toMutation(e,this.precondition(e))),this.writtenDocs.add(e.toString())}update(e,t){try{this.write(t.toMutation(e,this.preconditionForUpdate(e)))}catch(r){this.lastTransactionError=r}this.writtenDocs.add(e.toString())}delete(e){this.write(new Ca(e,this.precondition(e))),this.writtenDocs.add(e.toString())}async commit(){if(this.ensureCommitNotCalled(),this.lastTransactionError)throw this.lastTransactionError;const e=this.readVersions;this.mutations.forEach((t=>{e.delete(t.key.toString())})),e.forEach(((t,r)=>{const s=Z.fromPath(r);this.mutations.push(new Uh(s,this.precondition(s)))})),await(async function(r,s){const o=se(r),a={writes:s.map((u=>Qh(o.serializer,u)))};await o.Wo("Commit",o.serializer.databaseId,Se.emptyPath(),a)})(this.datastore,this.mutations),this.committed=!0}recordVersion(e){let t;if(e.isFoundDocument())t=e.version;else{if(!e.isNoDocument())throw Y(50498,{Wu:e.constructor.name});t=ne.min()}const r=this.readVersions.get(e.key.toString());if(r){if(!t.isEqual(r))throw new K(N.ABORTED,"Document version changed between two reads.")}else this.readVersions.set(e.key.toString(),t)}precondition(e){const t=this.readVersions.get(e.toString());return!this.writtenDocs.has(e.toString())&&t?t.isEqual(ne.min())?ot.exists(!1):ot.updateTime(t):ot.none()}preconditionForUpdate(e){const t=this.readVersions.get(e.toString());if(!this.writtenDocs.has(e.toString())&&t){if(t.isEqual(ne.min()))throw new K(N.INVALID_ARGUMENT,"Can't update a document that doesn't exist.");return ot.updateTime(t)}return ot.exists(!0)}write(e){this.ensureCommitNotCalled(),this.mutations.push(e)}ensureCommitNotCalled(){}}/**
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
 */class Dv{constructor(e,t,r,s,o){this.asyncQueue=e,this.datastore=t,this.options=r,this.updateFunction=s,this.deferred=o,this.Gu=r.maxAttempts,this.F_=new ja(this.asyncQueue,"transaction_retry")}zu(){this.Gu-=1,this.ju()}ju(){this.F_.g_((async()=>{const e=new Vv(this.datastore),t=this.Ju(e);t&&t.then((r=>{this.asyncQueue.enqueueAndForget((()=>e.commit().then((()=>{this.deferred.resolve(r)})).catch((s=>{this.Hu(s)}))))})).catch((r=>{this.Hu(r)}))}))}Ju(e){try{const t=this.updateFunction(e);return!ks(t)&&t.catch&&t.then?t:(this.deferred.reject(Error("Transaction callback must return a Promise")),null)}catch(t){return this.deferred.reject(t),null}}Hu(e){this.Gu>0&&this.Yu(e)?(this.Gu-=1,this.asyncQueue.enqueueAndForget((()=>(this.ju(),Promise.resolve())))):this.deferred.reject(e)}Yu(e){if(e.name==="FirebaseError"){const t=e.code;return t==="aborted"||t==="failed-precondition"||t==="already-exists"||!Bh(t)}return!1}}/**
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
 */const In="FirestoreClient";class Ov{constructor(e,t,r,s,o){this.authCredentials=e,this.appCheckCredentials=t,this.asyncQueue=r,this.databaseInfo=s,this.user=nt.UNAUTHENTICATED,this.clientId=Ea.newId(),this.authCredentialListener=()=>Promise.resolve(),this.appCheckCredentialListener=()=>Promise.resolve(),this._uninitializedComponentsProvider=o,this.authCredentials.start(r,(async a=>{G(In,"Received user=",a.uid),await this.authCredentialListener(a),this.user=a})),this.appCheckCredentials.start(r,(a=>(G(In,"Received new app check token=",a),this.appCheckCredentialListener(a,this.user))))}get configuration(){return{asyncQueue:this.asyncQueue,databaseInfo:this.databaseInfo,clientId:this.clientId,authCredentials:this.authCredentials,appCheckCredentials:this.appCheckCredentials,initialUser:this.user,maxConcurrentLimboResolutions:100}}setCredentialChangeListener(e){this.authCredentialListener=e}setAppCheckTokenChangeListener(e){this.appCheckCredentialListener=e}terminate(){this.asyncQueue.enterRestrictedMode();const e=new $t;return this.asyncQueue.enqueueAndForgetEvenWhileRestricted((async()=>{try{this._onlineComponents&&await this._onlineComponents.terminate(),this._offlineComponents&&await this._offlineComponents.terminate(),this.authCredentials.shutdown(),this.appCheckCredentials.shutdown(),e.resolve()}catch(t){const r=za(t,"Failed to shutdown persistence");e.reject(r)}})),e.promise}}async function ko(n,e){n.asyncQueue.verifyOperationInProgress(),G(In,"Initializing OfflineComponentProvider");const t=n.configuration;await e.initialize(t);let r=t.initialUser;n.setCredentialChangeListener((async s=>{r.isEqual(s)||(await td(e.localStore,s),r=s)})),e.persistence.setDatabaseDeletedListener((()=>{_n("Terminating Firestore due to IndexedDb database deletion"),n.terminate().then((()=>{G("Terminating Firestore due to IndexedDb database deletion completed successfully")})).catch((s=>{_n("Terminating Firestore due to IndexedDb database deletion failed",s)}))})),n._offlineComponents=e}async function Kc(n,e){n.asyncQueue.verifyOperationInProgress();const t=await Mv(n);G(In,"Initializing OnlineComponentProvider"),await e.initialize(t,n.configuration),n.setCredentialChangeListener((r=>$c(e.remoteStore,r))),n.setAppCheckTokenChangeListener(((r,s)=>$c(e.remoteStore,s))),n._onlineComponents=e}async function Mv(n){if(!n._offlineComponents)if(n._uninitializedComponentsProvider){G(In,"Using user provided OfflineComponentProvider");try{await ko(n,n._uninitializedComponentsProvider._offline)}catch(e){const t=e;if(!(function(s){return s.name==="FirebaseError"?s.code===N.FAILED_PRECONDITION||s.code===N.UNIMPLEMENTED:!(typeof DOMException<"u"&&s instanceof DOMException)||s.code===22||s.code===20||s.code===11})(t))throw t;_n("Error using user provided cache. Falling back to memory cache: "+t),await ko(n,new zi)}}else G(In,"Using default OfflineComponentProvider"),await ko(n,new Nv(void 0));return n._offlineComponents}async function Ka(n){return n._onlineComponents||(n._uninitializedComponentsProvider?(G(In,"Using user provided OnlineComponentProvider"),await Kc(n,n._uninitializedComponentsProvider._online)):(G(In,"Using default OnlineComponentProvider"),await Kc(n,new oa))),n._onlineComponents}function Lv(n){return Ka(n).then((e=>e.syncEngine))}function jv(n){return Ka(n).then((e=>e.datastore))}async function aa(n){const e=await Ka(n),t=e.eventManager;return t.onListen=vv.bind(null,e.syncEngine),t.onUnlisten=Ev.bind(null,e.syncEngine),t.onFirstRemoteStoreListen=wv.bind(null,e.syncEngine),t.onLastRemoteStoreUnlisten=Iv.bind(null,e.syncEngine),t}function Fv(n,e,t={}){const r=new $t;return n.asyncQueue.enqueueAndForget((async()=>(function(o,a,u,l,d){const m=new Td({next:T=>{m.Ou(),a.enqueueAndForget((()=>hd(o,w)));const S=T.docs.has(u);!S&&T.fromCache?d.reject(new K(N.UNAVAILABLE,"Failed to get document because the client is offline.")):S&&T.fromCache&&l&&l.source==="server"?d.reject(new K(N.UNAVAILABLE,'Failed to get document from server. (However, this document does exist in the local cache. Run again without setting source to "server" to retrieve the cached document.)')):d.resolve(T)},error:T=>d.reject(T)}),w=new dd(Zi(u.path),m,{includeMetadataChanges:!0,ka:!0});return ud(o,w)})(await aa(n),n.asyncQueue,e,t,r))),r.promise}/**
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
 */function Ed(n){const e={};return n.timeoutSeconds!==void 0&&(e.timeoutSeconds=n.timeoutSeconds),e}/**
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
 */const Qc=new Map;/**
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
 */const Id="firestore.googleapis.com",Jc=!0;class Xc{constructor(e){var t,r;if(e.host===void 0){if(e.ssl!==void 0)throw new K(N.INVALID_ARGUMENT,"Can't provide ssl option if host option is not set");this.host=Id,this.ssl=Jc}else this.host=e.host,this.ssl=(t=e.ssl)!==null&&t!==void 0?t:Jc;if(this.isUsingEmulator=e.emulatorOptions!==void 0,this.credentials=e.credentials,this.ignoreUndefinedProperties=!!e.ignoreUndefinedProperties,this.localCache=e.localCache,e.cacheSizeBytes===void 0)this.cacheSizeBytes=Zh;else{if(e.cacheSizeBytes!==-1&&e.cacheSizeBytes<py)throw new K(N.INVALID_ARGUMENT,"cacheSizeBytes must be at least 1048576");this.cacheSizeBytes=e.cacheSizeBytes}t_("experimentalForceLongPolling",e.experimentalForceLongPolling,"experimentalAutoDetectLongPolling",e.experimentalAutoDetectLongPolling),this.experimentalForceLongPolling=!!e.experimentalForceLongPolling,this.experimentalForceLongPolling?this.experimentalAutoDetectLongPolling=!1:e.experimentalAutoDetectLongPolling===void 0?this.experimentalAutoDetectLongPolling=!0:this.experimentalAutoDetectLongPolling=!!e.experimentalAutoDetectLongPolling,this.experimentalLongPollingOptions=Ed((r=e.experimentalLongPollingOptions)!==null&&r!==void 0?r:{}),(function(o){if(o.timeoutSeconds!==void 0){if(isNaN(o.timeoutSeconds))throw new K(N.INVALID_ARGUMENT,`invalid long polling timeout: ${o.timeoutSeconds} (must not be NaN)`);if(o.timeoutSeconds<5)throw new K(N.INVALID_ARGUMENT,`invalid long polling timeout: ${o.timeoutSeconds} (minimum allowed value is 5)`);if(o.timeoutSeconds>30)throw new K(N.INVALID_ARGUMENT,`invalid long polling timeout: ${o.timeoutSeconds} (maximum allowed value is 30)`)}})(this.experimentalLongPollingOptions),this.useFetchStreams=!!e.useFetchStreams}isEqual(e){return this.host===e.host&&this.ssl===e.ssl&&this.credentials===e.credentials&&this.cacheSizeBytes===e.cacheSizeBytes&&this.experimentalForceLongPolling===e.experimentalForceLongPolling&&this.experimentalAutoDetectLongPolling===e.experimentalAutoDetectLongPolling&&(function(r,s){return r.timeoutSeconds===s.timeoutSeconds})(this.experimentalLongPollingOptions,e.experimentalLongPollingOptions)&&this.ignoreUndefinedProperties===e.ignoreUndefinedProperties&&this.useFetchStreams===e.useFetchStreams}}class Qa{constructor(e,t,r,s){this._authCredentials=e,this._appCheckCredentials=t,this._databaseId=r,this._app=s,this.type="firestore-lite",this._persistenceKey="(lite)",this._settings=new Xc({}),this._settingsFrozen=!1,this._emulatorOptions={},this._terminateTask="notTerminated"}get app(){if(!this._app)throw new K(N.FAILED_PRECONDITION,"Firestore was not initialized using the Firebase SDK. 'app' is not available");return this._app}get _initialized(){return this._settingsFrozen}get _terminated(){return this._terminateTask!=="notTerminated"}_setSettings(e){if(this._settingsFrozen)throw new K(N.FAILED_PRECONDITION,"Firestore has already been started and its settings can no longer be changed. You can only modify settings before calling any other methods on a Firestore object.");this._settings=new Xc(e),this._emulatorOptions=e.emulatorOptions||{},e.credentials!==void 0&&(this._authCredentials=(function(r){if(!r)return new Wg;switch(r.type){case"firstParty":return new Qg(r.sessionIndex||"0",r.iamToken||null,r.authTokenFactory||null);case"provider":return r.client;default:throw new K(N.INVALID_ARGUMENT,"makeAuthCredentialsProvider failed due to invalid credential type")}})(e.credentials))}_getSettings(){return this._settings}_getEmulatorOptions(){return this._emulatorOptions}_freezeSettings(){return this._settingsFrozen=!0,this._settings}_delete(){return this._terminateTask==="notTerminated"&&(this._terminateTask=this._terminate()),this._terminateTask}async _restart(){this._terminateTask==="notTerminated"?await this._terminate():this._terminateTask="notTerminated"}toJSON(){return{app:this._app,databaseId:this._databaseId,settings:this._settings}}_terminate(){return(function(t){const r=Qc.get(t);r&&(G("ComponentProvider","Removing Datastore"),Qc.delete(t),r.terminate())})(this),Promise.resolve()}}function Uv(n,e,t,r={}){var s;n=Et(n,Qa);const o=Rr(e),a=n._getSettings(),u=Object.assign(Object.assign({},a),{emulatorOptions:n._getEmulatorOptions()}),l=`${e}:${t}`;o&&(gu(`https://${l}`),_u("Firestore",!0)),a.host!==Id&&a.host!==l&&_n("Host has been set in both settings() and connectFirestoreEmulator(), emulator host will be used.");const d=Object.assign(Object.assign({},a),{host:l,ssl:o,emulatorOptions:r});if(!Un(d,u)&&(n._setSettings(d),r.mockUserToken)){let m,w;if(typeof r.mockUserToken=="string")m=r.mockUserToken,w=nt.MOCK_USER;else{m=mf(r.mockUserToken,(s=n._app)===null||s===void 0?void 0:s.options.projectId);const T=r.mockUserToken.sub||r.mockUserToken.user_id;if(!T)throw new K(N.INVALID_ARGUMENT,"mockUserToken must contain 'sub' or 'user_id' field!");w=new nt(T)}n._authCredentials=new Hg(new ch(m,w))}}/**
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
 */class lo{constructor(e,t,r){this.converter=t,this._query=r,this.type="query",this.firestore=e}withConverter(e){return new lo(this.firestore,e,this._query)}}class Oe{constructor(e,t,r){this.converter=t,this._key=r,this.type="document",this.firestore=e}get _path(){return this._key.path}get id(){return this._key.path.lastSegment()}get path(){return this._key.path.canonicalString()}get parent(){return new Es(this.firestore,this.converter,this._key.path.popLast())}withConverter(e){return new Oe(this.firestore,e,this._key)}toJSON(){return{type:Oe._jsonSchemaVersion,referencePath:this._key.toString()}}static fromJSON(e,t,r){if(Cs(t,Oe._jsonSchema))return new Oe(e,r||null,new Z(Se.fromString(t.referencePath)))}}Oe._jsonSchemaVersion="firestore/documentReference/1.0",Oe._jsonSchema={type:Le("string",Oe._jsonSchemaVersion),referencePath:Le("string")};class Es extends lo{constructor(e,t,r){super(e,t,Zi(r)),this._path=r,this.type="collection"}get id(){return this._query.path.lastSegment()}get path(){return this._query.path.canonicalString()}get parent(){const e=this._path.popLast();return e.isEmpty()?null:new Oe(this.firestore,null,new Z(e))}withConverter(e){return new Es(this.firestore,e,this._path)}}function xe(n,e,...t){if(n=Ge(n),arguments.length===1&&(e=Ea.newId()),e_("doc","path",e),n instanceof Qa){const r=Se.fromString(e,...t);return hc(r),new Oe(n,null,new Z(r))}{if(!(n instanceof Oe||n instanceof Es))throw new K(N.INVALID_ARGUMENT,"Expected first argument to collection() to be a CollectionReference, a DocumentReference or FirebaseFirestore");const r=n._path.child(Se.fromString(e,...t));return hc(r),new Oe(n.firestore,n instanceof Es?n.converter:null,new Z(r))}}/**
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
 */const Yc="AsyncQueue";class Zc{constructor(e=Promise.resolve()){this.Zu=[],this.Xu=!1,this.ec=[],this.tc=null,this.nc=!1,this.rc=!1,this.sc=[],this.F_=new ja(this,"async_queue_retry"),this.oc=()=>{const r=Co();r&&G(Yc,"Visibility state changed to "+r.visibilityState),this.F_.y_()},this._c=e;const t=Co();t&&typeof t.addEventListener=="function"&&t.addEventListener("visibilitychange",this.oc)}get isShuttingDown(){return this.Xu}enqueueAndForget(e){this.enqueue(e)}enqueueAndForgetEvenWhileRestricted(e){this.ac(),this.uc(e)}enterRestrictedMode(e){if(!this.Xu){this.Xu=!0,this.rc=e||!1;const t=Co();t&&typeof t.removeEventListener=="function"&&t.removeEventListener("visibilitychange",this.oc)}}enqueue(e){if(this.ac(),this.Xu)return new Promise((()=>{}));const t=new $t;return this.uc((()=>this.Xu&&this.rc?Promise.resolve():(e().then(t.resolve,t.reject),t.promise))).then((()=>t.promise))}enqueueRetryable(e){this.enqueueAndForget((()=>(this.Zu.push(e),this.cc())))}async cc(){if(this.Zu.length!==0){try{await this.Zu[0](),this.Zu.shift(),this.F_.reset()}catch(e){if(!Vr(e))throw e;G(Yc,"Operation failed with retryable error: "+e)}this.Zu.length>0&&this.F_.g_((()=>this.cc()))}}uc(e){const t=this._c.then((()=>(this.nc=!0,e().catch((r=>{throw this.tc=r,this.nc=!1,Gt("INTERNAL UNHANDLED ERROR: ",eu(r)),r})).then((r=>(this.nc=!1,r))))));return this._c=t,t}enqueueAfterDelay(e,t,r){this.ac(),this.sc.indexOf(e)>-1&&(t=0);const s=qa.createAndSchedule(this,e,t,r,(o=>this.lc(o)));return this.ec.push(s),s}ac(){this.tc&&Y(47125,{hc:eu(this.tc)})}verifyOperationInProgress(){}async Pc(){let e;do e=this._c,await e;while(e!==this._c)}Tc(e){for(const t of this.ec)if(t.timerId===e)return!0;return!1}Ic(e){return this.Pc().then((()=>{this.ec.sort(((t,r)=>t.targetTimeMs-r.targetTimeMs));for(const t of this.ec)if(t.skipDelay(),e!=="all"&&t.timerId===e)break;return this.Pc()}))}dc(e){this.sc.push(e)}lc(e){const t=this.ec.indexOf(e);this.ec.splice(t,1)}}function eu(n){let e=n.message||"";return n.stack&&(e=n.stack.includes(n.message)?n.stack:n.message+`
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
 */function tu(n){return(function(t,r){if(typeof t!="object"||t===null)return!1;const s=t;for(const o of r)if(o in s&&typeof s[o]=="function")return!0;return!1})(n,["next","error","complete"])}class Wn extends Qa{constructor(e,t,r,s){super(e,t,r,s),this.type="firestore",this._queue=new Zc,this._persistenceKey=(s==null?void 0:s.name)||"[DEFAULT]"}async _terminate(){if(this._firestoreClient){const e=this._firestoreClient.terminate();this._queue=new Zc(e),this._firestoreClient=void 0,await e}}}function Bv(n,e){const t=typeof n=="object"?n:Tu(),r=typeof n=="string"?n:Di,s=ha(t,"firestore").getImmediate({identifier:r});if(!s._initialized){const o=df("firestore");o&&Uv(s,...o)}return s}function co(n){if(n._terminated)throw new K(N.FAILED_PRECONDITION,"The client has already been terminated.");return n._firestoreClient||$v(n),n._firestoreClient}function $v(n){var e,t,r;const s=n._freezeSettings(),o=(function(u,l,d,m){return new d_(u,l,d,m.host,m.ssl,m.experimentalForceLongPolling,m.experimentalAutoDetectLongPolling,Ed(m.experimentalLongPollingOptions),m.useFetchStreams,m.isUsingEmulator)})(n._databaseId,((e=n._app)===null||e===void 0?void 0:e.options.appId)||"",n._persistenceKey,s);n._componentsProvider||!((t=s.localCache)===null||t===void 0)&&t._offlineComponentProvider&&(!((r=s.localCache)===null||r===void 0)&&r._onlineComponentProvider)&&(n._componentsProvider={_offline:s.localCache._offlineComponentProvider,_online:s.localCache._onlineComponentProvider}),n._firestoreClient=new Ov(n._authCredentials,n._appCheckCredentials,n._queue,o,n._componentsProvider&&(function(u){const l=u==null?void 0:u._online.build();return{_offline:u==null?void 0:u._offline.build(l),_online:l}})(n._componentsProvider))}/**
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
 */class dt{constructor(e){this._byteString=e}static fromBase64String(e){try{return new dt(Ye.fromBase64String(e))}catch(t){throw new K(N.INVALID_ARGUMENT,"Failed to construct data from Base64 string: "+t)}}static fromUint8Array(e){return new dt(Ye.fromUint8Array(e))}toBase64(){return this._byteString.toBase64()}toUint8Array(){return this._byteString.toUint8Array()}toString(){return"Bytes(base64: "+this.toBase64()+")"}isEqual(e){return this._byteString.isEqual(e._byteString)}toJSON(){return{type:dt._jsonSchemaVersion,bytes:this.toBase64()}}static fromJSON(e){if(Cs(e,dt._jsonSchema))return dt.fromBase64String(e.bytes)}}dt._jsonSchemaVersion="firestore/bytes/1.0",dt._jsonSchema={type:Le("string",dt._jsonSchemaVersion),bytes:Le("string")};/**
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
 */class Ms{constructor(...e){for(let t=0;t<e.length;++t)if(e[t].length===0)throw new K(N.INVALID_ARGUMENT,"Invalid field name at argument $(i + 1). Field names must not be empty.");this._internalPath=new Xe(e)}isEqual(e){return this._internalPath.isEqual(e._internalPath)}}/**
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
 */class kt{constructor(e,t){if(!isFinite(e)||e<-90||e>90)throw new K(N.INVALID_ARGUMENT,"Latitude must be a number between -90 and 90, but was: "+e);if(!isFinite(t)||t<-180||t>180)throw new K(N.INVALID_ARGUMENT,"Longitude must be a number between -180 and 180, but was: "+t);this._lat=e,this._long=t}get latitude(){return this._lat}get longitude(){return this._long}isEqual(e){return this._lat===e._lat&&this._long===e._long}_compareTo(e){return he(this._lat,e._lat)||he(this._long,e._long)}toJSON(){return{latitude:this._lat,longitude:this._long,type:kt._jsonSchemaVersion}}static fromJSON(e){if(Cs(e,kt._jsonSchema))return new kt(e.latitude,e.longitude)}}kt._jsonSchemaVersion="firestore/geoPoint/1.0",kt._jsonSchema={type:Le("string",kt._jsonSchemaVersion),latitude:Le("number"),longitude:Le("number")};/**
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
 */class Nt{constructor(e){this._values=(e||[]).map((t=>t))}toArray(){return this._values.map((e=>e))}isEqual(e){return(function(r,s){if(r.length!==s.length)return!1;for(let o=0;o<r.length;++o)if(r[o]!==s[o])return!1;return!0})(this._values,e._values)}toJSON(){return{type:Nt._jsonSchemaVersion,vectorValues:this._values}}static fromJSON(e){if(Cs(e,Nt._jsonSchema)){if(Array.isArray(e.vectorValues)&&e.vectorValues.every((t=>typeof t=="number")))return new Nt(e.vectorValues);throw new K(N.INVALID_ARGUMENT,"Expected 'vectorValues' field to be a number array")}}}Nt._jsonSchemaVersion="firestore/vectorValue/1.0",Nt._jsonSchema={type:Le("string",Nt._jsonSchemaVersion),vectorValues:Le("object")};/**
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
 */const qv=/^__.*__$/;class zv{constructor(e,t,r){this.data=e,this.fieldMask=t,this.fieldTransforms=r}toMutation(e,t){return this.fieldMask!==null?new xn(e,this.data,this.fieldMask,t,this.fieldTransforms):new Ns(e,this.data,t,this.fieldTransforms)}}class bd{constructor(e,t,r){this.data=e,this.fieldMask=t,this.fieldTransforms=r}toMutation(e,t){return new xn(e,this.data,this.fieldMask,t,this.fieldTransforms)}}function xd(n){switch(n){case 0:case 2:case 1:return!0;case 3:case 4:return!1;default:throw Y(40011,{Ec:n})}}class Xa{constructor(e,t,r,s,o,a){this.settings=e,this.databaseId=t,this.serializer=r,this.ignoreUndefinedProperties=s,o===void 0&&this.Ac(),this.fieldTransforms=o||[],this.fieldMask=a||[]}get path(){return this.settings.path}get Ec(){return this.settings.Ec}Rc(e){return new Xa(Object.assign(Object.assign({},this.settings),e),this.databaseId,this.serializer,this.ignoreUndefinedProperties,this.fieldTransforms,this.fieldMask)}Vc(e){var t;const r=(t=this.path)===null||t===void 0?void 0:t.child(e),s=this.Rc({path:r,mc:!1});return s.fc(e),s}gc(e){var t;const r=(t=this.path)===null||t===void 0?void 0:t.child(e),s=this.Rc({path:r,mc:!1});return s.Ac(),s}yc(e){return this.Rc({path:void 0,mc:!0})}wc(e){return Wi(e,this.settings.methodName,this.settings.Sc||!1,this.path,this.settings.bc)}contains(e){return this.fieldMask.find((t=>e.isPrefixOf(t)))!==void 0||this.fieldTransforms.find((t=>e.isPrefixOf(t.field)))!==void 0}Ac(){if(this.path)for(let e=0;e<this.path.length;e++)this.fc(this.path.get(e))}fc(e){if(e.length===0)throw this.wc("Document fields must not be empty");if(xd(this.Ec)&&qv.test(e))throw this.wc('Document fields cannot begin and end with "__"')}}class Wv{constructor(e,t,r){this.databaseId=e,this.ignoreUndefinedProperties=t,this.serializer=r||io(e)}Dc(e,t,r,s=!1){return new Xa({Ec:e,methodName:t,bc:r,path:Xe.emptyPath(),mc:!1,Sc:s},this.databaseId,this.serializer,this.ignoreUndefinedProperties)}}function Ya(n){const e=n._freezeSettings(),t=io(n._databaseId);return new Wv(n._databaseId,!!e.ignoreUndefinedProperties,t)}function Ad(n,e,t,r,s,o={}){const a=n.Dc(o.merge||o.mergeFields?2:0,e,t,s);Za("Data must be an object, but it was:",a,r);const u=Pd(r,a);let l,d;if(o.merge)l=new ft(a.fieldMask),d=a.fieldTransforms;else if(o.mergeFields){const m=[];for(const w of o.mergeFields){const T=la(e,w,t);if(!a.contains(T))throw new K(N.INVALID_ARGUMENT,`Field '${T}' is specified in your field mask but missing from your input data.`);kd(m,T)||m.push(T)}l=new ft(m),d=a.fieldTransforms.filter((w=>l.covers(w.field)))}else l=null,d=a.fieldTransforms;return new zv(new it(u),l,d)}class uo extends Ja{_toFieldTransform(e){if(e.Ec!==2)throw e.Ec===1?e.wc(`${this._methodName}() can only appear at the top level of your update data`):e.wc(`${this._methodName}() cannot be used with set() unless you pass {merge:true}`);return e.fieldMask.push(e.path),null}isEqual(e){return e instanceof uo}}function Sd(n,e,t,r){const s=n.Dc(1,e,t);Za("Data must be an object, but it was:",s,r);const o=[],a=it.empty();bn(r,((l,d)=>{const m=el(e,l,t);d=Ge(d);const w=s.gc(m);if(d instanceof uo)o.push(m);else{const T=ho(d,w);T!=null&&(o.push(m),a.set(m,T))}}));const u=new ft(o);return new bd(a,u,s.fieldTransforms)}function Rd(n,e,t,r,s,o){const a=n.Dc(1,e,t),u=[la(e,r,t)],l=[s];if(o.length%2!=0)throw new K(N.INVALID_ARGUMENT,`Function ${e}() needs to be called with an even number of arguments that alternate between field names and values.`);for(let T=0;T<o.length;T+=2)u.push(la(e,o[T])),l.push(o[T+1]);const d=[],m=it.empty();for(let T=u.length-1;T>=0;--T)if(!kd(d,u[T])){const S=u[T];let M=l[T];M=Ge(M);const W=a.gc(S);if(M instanceof uo)d.push(S);else{const j=ho(M,W);j!=null&&(d.push(S),m.set(S,j))}}const w=new ft(d);return new bd(m,w,a.fieldTransforms)}function ho(n,e){if(Cd(n=Ge(n)))return Za("Unsupported field value:",e,n),Pd(n,e);if(n instanceof Ja)return(function(r,s){if(!xd(s.Ec))throw s.wc(`${r._methodName}() can only be used with update() and set()`);if(!s.path)throw s.wc(`${r._methodName}() is not currently supported inside arrays`);const o=r._toFieldTransform(s);o&&s.fieldTransforms.push(o)})(n,e),null;if(n===void 0&&e.ignoreUndefinedProperties)return null;if(e.path&&e.fieldMask.push(e.path),n instanceof Array){if(e.settings.mc&&e.Ec!==4)throw e.wc("Nested arrays are not supported");return(function(r,s){const o=[];let a=0;for(const u of r){let l=ho(u,s.yc(a));l==null&&(l={nullValue:"NULL_VALUE"}),o.push(l),a++}return{arrayValue:{values:o}}})(n,e)}return(function(r,s){if((r=Ge(r))===null)return{nullValue:"NULL_VALUE"};if(typeof r=="number")return M_(s.serializer,r);if(typeof r=="boolean")return{booleanValue:r};if(typeof r=="string")return{stringValue:r};if(r instanceof Date){const o=Re.fromDate(r);return{timestampValue:Ui(s.serializer,o)}}if(r instanceof Re){const o=new Re(r.seconds,1e3*Math.floor(r.nanoseconds/1e3));return{timestampValue:Ui(s.serializer,o)}}if(r instanceof kt)return{geoPointValue:{latitude:r.latitude,longitude:r.longitude}};if(r instanceof dt)return{bytesValue:Wh(s.serializer,r._byteString)};if(r instanceof Oe){const o=s.databaseId,a=r.firestore._databaseId;if(!a.isEqual(o))throw s.wc(`Document reference is for database ${a.projectId}/${a.database} but should be for database ${o.projectId}/${o.database}`);return{referenceValue:Va(r.firestore._databaseId||s.databaseId,r._key.path)}}if(r instanceof Nt)return(function(a,u){return{mapValue:{fields:{[vh]:{stringValue:wh},[Oi]:{arrayValue:{values:a.toArray().map((d=>{if(typeof d!="number")throw u.wc("VectorValues must only contain numeric values.");return Pa(u.serializer,d)}))}}}}}})(r,s);throw s.wc(`Unsupported field value: ${Ia(r)}`)})(n,e)}function Pd(n,e){const t={};return fh(n)?e.path&&e.path.length>0&&e.fieldMask.push(e.path):bn(n,((r,s)=>{const o=ho(s,e.Vc(r));o!=null&&(t[r]=o)})),{mapValue:{fields:t}}}function Cd(n){return!(typeof n!="object"||n===null||n instanceof Array||n instanceof Date||n instanceof Re||n instanceof kt||n instanceof dt||n instanceof Oe||n instanceof Ja||n instanceof Nt)}function Za(n,e,t){if(!Cd(t)||!hh(t)){const r=Ia(t);throw r==="an object"?e.wc(n+" a custom object"):e.wc(n+" "+r)}}function la(n,e,t){if((e=Ge(e))instanceof Ms)return e._internalPath;if(typeof e=="string")return el(n,e);throw Wi("Field path arguments must be of type string or ",n,!1,void 0,t)}const Hv=new RegExp("[~\\*/\\[\\]]");function el(n,e,t){if(e.search(Hv)>=0)throw Wi(`Invalid field path (${e}). Paths must not contain '~', '*', '/', '[', or ']'`,n,!1,void 0,t);try{return new Ms(...e.split("."))._internalPath}catch{throw Wi(`Invalid field path (${e}). Paths must not be empty, begin with '.', end with '.', or contain '..'`,n,!1,void 0,t)}}function Wi(n,e,t,r,s){const o=r&&!r.isEmpty(),a=s!==void 0;let u=`Function ${e}() called with invalid data`;t&&(u+=" (via `toFirestore()`)"),u+=". ";let l="";return(o||a)&&(l+=" (found",o&&(l+=` in field ${r}`),a&&(l+=` in document ${s}`),l+=")"),new K(N.INVALID_ARGUMENT,u+n+l)}function kd(n,e){return n.some((t=>t.isEqual(e)))}/**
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
 */class Hi{constructor(e,t,r,s,o){this._firestore=e,this._userDataWriter=t,this._key=r,this._document=s,this._converter=o}get id(){return this._key.path.lastSegment()}get ref(){return new Oe(this._firestore,this._converter,this._key)}exists(){return this._document!==null}data(){if(this._document){if(this._converter){const e=new Gv(this._firestore,this._userDataWriter,this._key,this._document,null);return this._converter.fromFirestore(e)}return this._userDataWriter.convertValue(this._document.data.value)}}get(e){if(this._document){const t=this._document.data.field(Nd("DocumentSnapshot.get",e));if(t!==null)return this._userDataWriter.convertValue(t)}}}class Gv extends Hi{data(){return super.data()}}function Nd(n,e){return typeof e=="string"?el(n,e):e instanceof Ms?e._internalPath:e._delegate._internalPath}/**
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
 */function Kv(n){if(n.limitType==="L"&&n.explicitOrderBy.length===0)throw new K(N.UNIMPLEMENTED,"limitToLast() queries require specifying at least one orderBy() clause")}class Vd{convertValue(e,t="none"){switch(Tn(e)){case 0:return null;case 1:return e.booleanValue;case 2:return De(e.integerValue||e.doubleValue);case 3:return this.convertTimestamp(e.timestampValue);case 4:return this.convertServerTimestamp(e,t);case 5:return e.stringValue;case 6:return this.convertBytes(wn(e.bytesValue));case 7:return this.convertReference(e.referenceValue);case 8:return this.convertGeoPoint(e.geoPointValue);case 9:return this.convertArray(e.arrayValue,t);case 11:return this.convertObject(e.mapValue,t);case 10:return this.convertVectorValue(e.mapValue);default:throw Y(62114,{value:e})}}convertObject(e,t){return this.convertObjectMap(e.fields,t)}convertObjectMap(e,t="none"){const r={};return bn(e,((s,o)=>{r[s]=this.convertValue(o,t)})),r}convertVectorValue(e){var t,r,s;const o=(s=(r=(t=e.fields)===null||t===void 0?void 0:t[Oi].arrayValue)===null||r===void 0?void 0:r.values)===null||s===void 0?void 0:s.map((a=>De(a.doubleValue)));return new Nt(o)}convertGeoPoint(e){return new kt(De(e.latitude),De(e.longitude))}convertArray(e,t){return(e.values||[]).map((r=>this.convertValue(r,t)))}convertServerTimestamp(e,t){switch(t){case"previous":const r=Xi(e);return r==null?null:this.convertValue(r,t);case"estimate":return this.convertTimestamp(_s(e));default:return null}}convertTimestamp(e){const t=vn(e);return new Re(t.seconds,t.nanos)}convertDocumentKey(e,t){const r=Se.fromString(e);ge(Yh(r),9688,{name:e});const s=new ys(r.get(1),r.get(3)),o=new Z(r.popFirst(5));return s.isEqual(t)||Gt(`Document ${o} contains a document reference within a different database (${s.projectId}/${s.database}) which is not supported. It will be treated as a reference in the current database (${t.projectId}/${t.database}) instead.`),o}}/**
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
 */function Dd(n,e,t){let r;return r=n?t&&(t.merge||t.mergeFields)?n.toFirestore(e,t):n.toFirestore(e):e,r}class Qv extends Vd{constructor(e){super(),this.firestore=e}convertBytes(e){return new dt(e)}convertReference(e){const t=this.convertDocumentKey(e,this.firestore._databaseId);return new Oe(this.firestore,null,t)}}class mr{constructor(e,t){this.hasPendingWrites=e,this.fromCache=t}isEqual(e){return this.hasPendingWrites===e.hasPendingWrites&&this.fromCache===e.fromCache}}class gn extends Hi{constructor(e,t,r,s,o,a){super(e,t,r,s,a),this._firestore=e,this._firestoreImpl=e,this.metadata=o}exists(){return super.exists()}data(e={}){if(this._document){if(this._converter){const t=new Ii(this._firestore,this._userDataWriter,this._key,this._document,this.metadata,null);return this._converter.fromFirestore(t,e)}return this._userDataWriter.convertValue(this._document.data.value,e.serverTimestamps)}}get(e,t={}){if(this._document){const r=this._document.data.field(Nd("DocumentSnapshot.get",e));if(r!==null)return this._userDataWriter.convertValue(r,t.serverTimestamps)}}toJSON(){if(this.metadata.hasPendingWrites)throw new K(N.FAILED_PRECONDITION,"DocumentSnapshot.toJSON() attempted to serialize a document with pending writes. Await waitForPendingWrites() before invoking toJSON().");const e=this._document,t={};return t.type=gn._jsonSchemaVersion,t.bundle="",t.bundleSource="DocumentSnapshot",t.bundleName=this._key.toString(),!e||!e.isValidDocument()||!e.isFoundDocument()?t:(this._userDataWriter.convertObjectMap(e.data.value.mapValue.fields,"previous"),t.bundle=(this._firestore,this.ref.path,"NOT SUPPORTED"),t)}}gn._jsonSchemaVersion="firestore/documentSnapshot/1.0",gn._jsonSchema={type:Le("string",gn._jsonSchemaVersion),bundleSource:Le("string","DocumentSnapshot"),bundleName:Le("string"),bundle:Le("string")};class Ii extends gn{data(e={}){return super.data(e)}}class wr{constructor(e,t,r,s){this._firestore=e,this._userDataWriter=t,this._snapshot=s,this.metadata=new mr(s.hasPendingWrites,s.fromCache),this.query=r}get docs(){const e=[];return this.forEach((t=>e.push(t))),e}get size(){return this._snapshot.docs.size}get empty(){return this.size===0}forEach(e,t){this._snapshot.docs.forEach((r=>{e.call(t,new Ii(this._firestore,this._userDataWriter,r.key,r,new mr(this._snapshot.mutatedKeys.has(r.key),this._snapshot.fromCache),this.query.converter))}))}docChanges(e={}){const t=!!e.includeMetadataChanges;if(t&&this._snapshot.excludesMetadataChanges)throw new K(N.INVALID_ARGUMENT,"To include metadata changes with your document changes, you must also pass { includeMetadataChanges:true } to onSnapshot().");return this._cachedChanges&&this._cachedChangesIncludeMetadataChanges===t||(this._cachedChanges=(function(s,o){if(s._snapshot.oldDocs.isEmpty()){let a=0;return s._snapshot.docChanges.map((u=>{const l=new Ii(s._firestore,s._userDataWriter,u.doc.key,u.doc,new mr(s._snapshot.mutatedKeys.has(u.doc.key),s._snapshot.fromCache),s.query.converter);return u.doc,{type:"added",doc:l,oldIndex:-1,newIndex:a++}}))}{let a=s._snapshot.oldDocs;return s._snapshot.docChanges.filter((u=>o||u.type!==3)).map((u=>{const l=new Ii(s._firestore,s._userDataWriter,u.doc.key,u.doc,new mr(s._snapshot.mutatedKeys.has(u.doc.key),s._snapshot.fromCache),s.query.converter);let d=-1,m=-1;return u.type!==0&&(d=a.indexOf(u.doc.key),a=a.delete(u.doc.key)),u.type!==1&&(a=a.add(u.doc),m=a.indexOf(u.doc.key)),{type:Jv(u.type),doc:l,oldIndex:d,newIndex:m}}))}})(this,t),this._cachedChangesIncludeMetadataChanges=t),this._cachedChanges}toJSON(){if(this.metadata.hasPendingWrites)throw new K(N.FAILED_PRECONDITION,"QuerySnapshot.toJSON() attempted to serialize a document with pending writes. Await waitForPendingWrites() before invoking toJSON().");const e={};e.type=wr._jsonSchemaVersion,e.bundleSource="QuerySnapshot",e.bundleName=Ea.newId(),this._firestore._databaseId.database,this._firestore._databaseId.projectId;const t=[],r=[],s=[];return this.docs.forEach((o=>{o._document!==null&&(t.push(o._document),r.push(this._userDataWriter.convertObjectMap(o._document.data.value.mapValue.fields,"previous")),s.push(o.ref.path))})),e.bundle=(this._firestore,this.query._query,e.bundleName,"NOT SUPPORTED"),e}}function Jv(n){switch(n){case 0:return"added";case 2:case 3:return"modified";case 1:return"removed";default:return Y(61501,{type:n})}}/**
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
 */function ze(n){n=Et(n,Oe);const e=Et(n.firestore,Wn);return Fv(co(e),n._key).then((t=>Md(e,n,t)))}wr._jsonSchemaVersion="firestore/querySnapshot/1.0",wr._jsonSchema={type:Le("string",wr._jsonSchemaVersion),bundleSource:Le("string","QuerySnapshot"),bundleName:Le("string"),bundle:Le("string")};class tl extends Vd{constructor(e){super(),this.firestore=e}convertBytes(e){return new dt(e)}convertReference(e){const t=this.convertDocumentKey(e,this.firestore._databaseId);return new Oe(this.firestore,null,t)}}function Xv(n,e,t){n=Et(n,Oe);const r=Et(n.firestore,Wn),s=Dd(n.converter,e,t);return Od(r,[Ad(Ya(r),"setDoc",n._key,s,n.converter!==null,t).toMutation(n._key,ot.none())])}function ke(n,e,t,...r){n=Et(n,Oe);const s=Et(n.firestore,Wn),o=Ya(s);let a;return a=typeof(e=Ge(e))=="string"||e instanceof Ms?Rd(o,"updateDoc",n._key,e,t,r):Sd(o,"updateDoc",n._key,e),Od(s,[a.toMutation(n._key,ot.exists(!0))])}function Yv(n,...e){var t,r,s;n=Ge(n);let o={includeMetadataChanges:!1,source:"default"},a=0;typeof e[a]!="object"||tu(e[a])||(o=e[a++]);const u={includeMetadataChanges:o.includeMetadataChanges,source:o.source};if(tu(e[a])){const w=e[a];e[a]=(t=w.next)===null||t===void 0?void 0:t.bind(w),e[a+1]=(r=w.error)===null||r===void 0?void 0:r.bind(w),e[a+2]=(s=w.complete)===null||s===void 0?void 0:s.bind(w)}let l,d,m;if(n instanceof Oe)d=Et(n.firestore,Wn),m=Zi(n._key.path),l={next:w=>{e[a]&&e[a](Md(d,n,w))},error:e[a+1],complete:e[a+2]};else{const w=Et(n,lo);d=Et(w.firestore,Wn),m=w._query;const T=new tl(d);l={next:S=>{e[a]&&e[a](new wr(d,T,w,S))},error:e[a+1],complete:e[a+2]},Kv(n._query)}return(function(T,S,M,W){const j=new Td(W),ae=new dd(S,j,M);return T.asyncQueue.enqueueAndForget((async()=>ud(await aa(T),ae))),()=>{j.Ou(),T.asyncQueue.enqueueAndForget((async()=>hd(await aa(T),ae)))}})(co(d),m,u,l)}function Od(n,e){return(function(r,s){const o=new $t;return r.asyncQueue.enqueueAndForget((async()=>bv(await Lv(r),s,o))),o.promise})(co(n),e)}function Md(n,e,t){const r=t.docs.get(e._key),s=new tl(n);return new gn(n,s,e._key,r,new mr(t.hasPendingWrites,t.fromCache),e.converter)}/**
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
 */const Zv={maxAttempts:5};function os(n,e){if((n=Ge(n)).firestore!==e)throw new K(N.INVALID_ARGUMENT,"Provided document reference is from a different Firestore instance.");return n}/**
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
 */class e0{constructor(e,t){this._firestore=e,this._transaction=t,this._dataReader=Ya(e)}get(e){const t=os(e,this._firestore),r=new Qv(this._firestore);return this._transaction.lookup([t._key]).then((s=>{if(!s||s.length!==1)return Y(24041);const o=s[0];if(o.isFoundDocument())return new Hi(this._firestore,r,o.key,o,t.converter);if(o.isNoDocument())return new Hi(this._firestore,r,t._key,null,t.converter);throw Y(18433,{doc:o})}))}set(e,t,r){const s=os(e,this._firestore),o=Dd(s.converter,t,r),a=Ad(this._dataReader,"Transaction.set",s._key,o,s.converter!==null,r);return this._transaction.set(s._key,a),this}update(e,t,r,...s){const o=os(e,this._firestore);let a;return a=typeof(t=Ge(t))=="string"||t instanceof Ms?Rd(this._dataReader,"Transaction.update",o._key,t,r,s):Sd(this._dataReader,"Transaction.update",o._key,t),this._transaction.update(o._key,a),this}delete(e){const t=os(e,this._firestore);return this._transaction.delete(t._key),this}}/**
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
 */class t0 extends e0{constructor(e,t){super(e,t),this._firestore=e}get(e){const t=os(e,this._firestore),r=new tl(this._firestore);return super.get(e).then((s=>new gn(this._firestore,r,t._key,s._document,new mr(!1,!1),t.converter)))}}function No(n,e,t){n=Et(n,Wn);const r=Object.assign(Object.assign({},Zv),t);return(function(o){if(o.maxAttempts<1)throw new K(N.INVALID_ARGUMENT,"Max attempts must be at least 1")})(r),(function(o,a,u){const l=new $t;return o.asyncQueue.enqueueAndForget((async()=>{const d=await jv(o);new Dv(o.asyncQueue,d,u,a,l).zu()})),l.promise})(co(n),(s=>e(new t0(n,s))),r)}(function(e,t=!0){(function(s){kr=s})(Pr),Er(new Bn("firestore",((r,{instanceIdentifier:s,options:o})=>{const a=r.getProvider("app").getImmediate(),u=new Wn(new Gg(r.getProvider("auth-internal")),new Jg(a,r.getProvider("app-check-internal")),(function(d,m){if(!Object.prototype.hasOwnProperty.apply(d.options,["projectId"]))throw new K(N.INVALID_ARGUMENT,'"projectId" not provided in firebase.initializeApp.');return new ys(d.options.projectId,m)})(a,s),a);return o=Object.assign({useFetchStreams:t},o),u._setSettings(o),u}),"PUBLIC").setMultipleInstances(!0)),mn(oc,ac,e),mn(oc,ac,"esm2017")})();const Ld="bgw-audio-muted";let Vo=null,nl=!1;function jd(){return Vo||(Vo=new(window.AudioContext||window.webkitAudioContext)),Vo}function Fd(){try{return localStorage.getItem(Ld)==="1"}catch{return!1}}function n0(){nl=Fd()}function nu(){const n=jd();return n.state==="suspended"?n.resume():Promise.resolve()}function r0(n){nl=n;try{localStorage.setItem(Ld,n?"1":"0")}catch{}}const s0=(n,e,t)=>{const r=n.createGain(),s=n.currentTime;return r.gain.setValueAtTime(e,s),r.gain.exponentialRampToValueAtTime(.001,s+t),r};function lr(n){if(nl)return;const e=jd();e.state==="suspended"&&e.resume();const t=e.currentTime;if(n==="win"){[523.25,659.25,783.99,987.77].forEach((a,u)=>{const l=e.createOscillator(),d=s0(e,.09,.45);l.type="sine",l.frequency.value=a,l.connect(d),d.connect(e.destination),l.start(t+u*.06),l.stop(t+u*.06+.5)});return}const r=e.createOscillator(),s=e.createGain();r.connect(s),s.connect(e.destination),n==="draw"?(r.type="triangle",r.frequency.setValueAtTime(420,t),r.frequency.exponentialRampToValueAtTime(140,t+.14),s.gain.setValueAtTime(.11,t),s.gain.exponentialRampToValueAtTime(.001,t+.16),r.start(t),r.stop(t+.18)):n==="play"?(r.type="sine",r.frequency.setValueAtTime(480,t),r.frequency.exponentialRampToValueAtTime(920,t+.09),s.gain.setValueAtTime(.1,t),s.gain.exponentialRampToValueAtTime(.001,t+.11),r.start(t),r.stop(t+.12)):n==="uno"?(r.type="square",r.frequency.setValueAtTime(740,t),r.frequency.linearRampToValueAtTime(990,t+.04),s.gain.setValueAtTime(.045,t),s.gain.exponentialRampToValueAtTime(.001,t+.18),r.start(t),r.stop(t+.2)):n==="turn"?(r.type="sine",r.frequency.setValueAtTime(660,t),s.gain.setValueAtTime(.085,t),s.gain.exponentialRampToValueAtTime(.001,t+.14),r.start(t),r.stop(t+.15)):(r.frequency.value=440,s.gain.setValueAtTime(.06,t),s.gain.exponentialRampToValueAtTime(.001,t+.08),r.start(t),r.stop(t+.09))}function i0(){try{const n='{"apiKey":"AIzaSyAsih-sfnIZ_gX_1l7SAVZHCAhk3KzmiP8","authDomain":"sambong-world-2026.firebaseapp.com","projectId":"sambong-world-2026","storageBucket":"sambong-world-2026.firebasestorage.app","messagingSenderId":"","appId":"1:728320769100:web:7510c9a77cca6b87a788e9","measurementId":"G-H1RGMJHGTV"}';if(n)return JSON.parse(n)}catch(n){console.error("Firebase 설정 파싱 오류:",n)}return typeof __firebase_config<"u"&&__firebase_config?typeof __firebase_config=="string"?JSON.parse(__firebase_config):__firebase_config:{}}const o0=i0(),Ud=wu(o0),jn=qg(Ud),Te=Bv(Ud);let di;function a0(){return di||(di=(async()=>{try{await Cp(jn,Gu),typeof jn.authStateReady=="function"&&await jn.authStateReady();const n=typeof __initial_auth_token<"u"?__initial_auth_token:"";n?await Pp(jn,n):jn.currentUser||await bp(jn)}catch(n){throw di=null,n}})()),di}const Ae="board-game-app",Do=n=>{const e=Math.max(2,Number(n)||2);return e===2?12:e===3?10:8},l0=n=>{const e=Math.min(Math.max(2,Number(n)||2),6);return e===2?2:e===3?3:4},ru=5,su=3,c0=n=>{switch(n){case 2:return{lives:0,shurikens:1};case 3:return{lives:1,shurikens:0};case 5:return{lives:0,shurikens:1};case 6:return{lives:1,shurikens:0};case 8:return{lives:0,shurikens:1};case 9:return{lives:1,shurikens:0};default:return{lives:0,shurikens:0}}},iu=2e4,u0=1e3,h0=220,d0=4500,f0=n=>{const e=Math.max(1,Math.min(100,Number(n)||1));return Math.min(iu,Math.max(250,e/100*iu))},fi=1050,m0=750,Mn=n=>new Promise(e=>setTimeout(e,n)),ou=["#f472b6","#fbbf24","#34d399","#60a5fa","#a78bfa","#fb7185","#fde047","#4ade80","#f97316"];function p0(n){if(!n||typeof document>"u")return;n.innerHTML="";const e=100;for(let t=0;t<e;t++){const r=document.createElement("div"),s=Math.random()*100,o=Math.random()*.55,a=2.2+Math.random()*2.2,u=(Math.random()-.5)*160,l=Math.random()*1080-540,d=5+Math.random()*9,m=7+Math.random()*14;r.className="mind-confetti-piece",r.style.left=`${s}%`,r.style.width=`${d}px`,r.style.height=`${m}px`,r.style.background=ou[t%ou.length],r.style.animationDuration=`${a}s`,r.style.animationDelay=`${o}s`,r.style.setProperty("--mind-drift",`${u}px`),r.style.setProperty("--mind-rot",`${l}deg`),n.appendChild(r)}window.setTimeout(()=>{n&&(n.innerHTML="")},5200)}const g0=()=>Math.random().toString(36).substring(2,6).toUpperCase(),fo=n=>{const e=[...n];for(let t=e.length-1;t>0;t--){const r=Math.floor(Math.random()*(t+1));[e[t],e[r]]=[e[r],e[t]]}return e},Oo=6,au=()=>`ai-${Date.now()}-${Math.random().toString(36).slice(2,9)}`,_0=(n,e,t,r)=>{var o;if(!t)return t;const s={...t,hands:{...t.hands}};return s.hands[n]!==void 0&&(s.hands[e]=s.hands[n],delete s.hands[n]),r==="themind"&&(s.shurikenVotes=(t.shurikenVotes||[]).map(a=>a===n?e:a),s.mindWaitSignals=(t.mindWaitSignals||[]).map(a=>a.uid===n?{...a,uid:e}:a)),r==="uno"&&(s.unoDeclared=t.unoDeclared?{...t.unoDeclared}:{},s.unoDeclared[n]!==void 0&&(s.unoDeclared[e]=s.unoDeclared[n],delete s.unoDeclared[n]),((o=s.drawPhase)==null?void 0:o.uid)===n&&(s.drawPhase={...s.drawPhase,uid:e}),s.pendingWild4&&(s.pendingWild4={...s.pendingWild4},s.pendingWild4.victimUid===n&&(s.pendingWild4.victimUid=e),s.pendingWild4.targetUid===n&&(s.pendingWild4.targetUid=e))),s},Mo=(n,e=1,t=null,r=null)=>{let s=Array.from({length:100},(a,u)=>u+1);s=fo(s);const o={};return n.forEach(a=>{o[a.uid]=s.splice(0,e).sort((u,l)=>u-l)}),{game:"themind",status:"playing",level:e,lives:t!==null?t:l0(n.length),shurikens:r!==null?r:1,shurikenVotes:[],mindWaitSignals:[],failureReveal:null,mindLevelPlayedLog:null,playedCards:[],hands:o,message:`${e}레벨 시작 — 아무 말 없이 가장 작은 수부터 놓으세요.`}},pr=["red","blue","green","yellow"],bi=(n,e,t,r)=>{if(!(n!=null&&n.length))return-1;if(r){const s=n[r.cardIndex];return s&&Tr(s,e,t)?r.cardIndex:-1}for(let s=0;s<n.length;s++)if(Tr(n[s],e,t))return s;return-1},Lo=(n,e)=>{const t={red:0,blue:0,green:0,yellow:0};n.forEach((o,a)=>{a===e||o.color==="black"||t[o.color]!==void 0&&t[o.color]++});let r="red",s=-1;return pr.forEach(o=>{t[o]>s&&(s=t[o],r=o)}),r},lu=()=>{const n=[];pr.forEach(e=>{n.push({color:e,value:"0",id:`${e}-0`});for(let t=1;t<=9;t++)n.push({color:e,value:String(t),id:`${e}-${t}-a`}),n.push({color:e,value:String(t),id:`${e}-${t}-b`});["skip","reverse","draw2"].forEach(t=>{n.push({color:e,value:t,id:`${e}-${t}-a`}),n.push({color:e,value:t,id:`${e}-${t}-b`})})});for(let e=0;e<4;e++)n.push({color:"black",value:"wild",id:`wild-${e}`}),n.push({color:"black",value:"wild4",id:`wild4-${e}`});return fo(n)},Tr=(n,e,t)=>n.color==="black"?!0:e.color==="black"?n.color===t:n.color===t||n.value===e.value;function y0(n,e,t,r){var l,d,m,w,T;if(!n||n.status!=="playing")return null;if(r)return{message:"이어질 색을 하나 선택하세요.",highlight:"wildModal",cardIndices:[]};const s=((l=e.players[n.turnIndex])==null?void 0:l.uid)===t,o=n.hands[t]||[],a=n.discardPile[n.discardPile.length-1];if(!s)return{message:"상대 플레이어 차례입니다. 잠시만 기다려 주세요.",highlight:null,cardIndices:[]};if(((d=n.pendingWild4)==null?void 0:d.targetUid)===t)return{message:"Wild +4 — 「4장 받기」 또는 「도전」을 눌러 주세요.",highlight:"wild4",cardIndices:[]};if(n.needsInitialWildColor)return{message:"첫 카드가 와일드입니다. 아래 색 버튼으로 시작 색을 고르세요.",highlight:"colors",cardIndices:[]};if(((m=n.drawPhase)==null?void 0:m.uid)===t){const S=bi(o,a,n.currentColor,n.drawPhase);return S>=0?{message:"방금 뽑은 카드를 내려면 그 카드를 누르세요.",highlight:"hand",cardIndices:[S]}:{message:"낼 수 없으면 「턴 넘기기」를 눌러 주세요.",highlight:"pass",cardIndices:[]}}if(o.length===1&&!((w=n.unoDeclared)!=null&&w[t]))return{message:"카드 한 장만 남았습니다! 먼저 노란 「한 장!」 선언 버튼을 누르세요.",highlight:"uno",cardIndices:[]};const u=[];for(let S=0;S<o.length;S++)Tr(o[S],a,n.currentColor)&&(!n.drawPhase||n.drawPhase.uid===t&&S===n.drawPhase.cardIndex)&&u.push(S);return u.length>0?{message:o.length===1&&((T=n.unoDeclared)==null?void 0:T[t])?"이 카드를 내고 승리해 보세요!":"규칙에 맞는 카드를 한 장 눌러 내세요.",highlight:"hand",cardIndices:u}:{message:"낼 카드가 없습니다. 왼쪽 빨간 덱을 눌러 카드를 가져가세요.",highlight:"deck",cardIndices:[]}}const jt=(n,e)=>{let t=[...n],r=[...e];if(t.length===0&&r.length>1){const s=r[r.length-1],o=r.slice(0,-1);t=fo(o),r=[s]}return{deck:t,discardPile:r}},v0=n=>{let e=lu();const t={};n.forEach(S=>{t[S.uid]=e.splice(0,7)});let r;for(;;){if(e.length===0&&(e=lu(),n.forEach(S=>{t[S.uid]=e.splice(0,7)})),r=e.pop(),r.value==="wild4"){e.push(r),e=fo(e);continue}break}const s=[r];let o=0,a=1,u=r.color==="black"?"red":r.color,l=r.color==="black",d="「남은 카드 한 장!」을 시작합니다. 같은 숫자·같은 색 또는 검은 카드를 내세요.";const m=n.length,w=(S,M=1)=>(S+M*a+m*16)%m;if(r.value==="skip")o=w(o,1),d="첫 카드 스킵! 첫 플레이어가 한 턴 건너뜁니다.";else if(r.value==="reverse")a=-1,m===2?o=w(o,1):o=w(o,-1),d="첫 카드 리버스! 진행 방향이 바뀝니다.";else if(r.value==="draw2"){const S=n[0].uid;let M=[...e];M=jt(M,s).deck;const j=M.splice(0,2);t[S]=[...t[S],...j],o=w(o,1),d="첫 카드 +2! 첫 플레이어가 2장 먹고 턴이 넘어갑니다.",e=M}else r.value==="wild"&&(l=!0,d="첫 카드 와일드! 차례인 플레이어가 색을 고릅니다.");const T={};return n.forEach(S=>{T[S.uid]=!1}),{game:"uno",status:"playing",hands:t,deck:e,discardPile:s,currentColor:u,turnIndex:o,direction:a,needsInitialWildColor:l,drawPhase:null,unoDeclared:T,pendingWild4:null,message:d}};function cu({offer:n,note:e,busy:t,onResume:r}){return!n&&!e?null:_.jsx("div",{className:"mb-6",children:n?_.jsxs(_.Fragment,{children:[_.jsx("p",{className:"kid-resume-kicker",children:"진행 중인 게임이 있어요"}),_.jsx("button",{type:"button",className:"kid-resume-btn",disabled:t,onPointerDown:s=>{s.pointerType==="mouse"&&s.preventDefault()},onClick:r,children:"이어하기"}),_.jsx("p",{className:"kid-resume-caption",children:n.myTurn?"내 차례인 게임으로 돌아가요":"같은 방, 같은 자리로 돌아가요"}),_.jsx("p",{className:"kid-resume-game",children:n.gameLabel})]}):_.jsx("p",{className:"kid-resume-caption",role:"status",children:e})})}function E0(){var Hs,tr,$r,qr,Zt,nr,rr,At,zr,Nn,Wr,en,Hr,qe,Gr,tn,nn,Gs,Ks;const[n,e]=X.useState(null),[t,r]=X.useState(""),[s,o]=X.useState(""),[a,u]=X.useState(""),[l,d]=X.useState(null),[m,w]=X.useState(!0),[T,S]=X.useState(null),[M,W]=X.useState(""),[j,ae]=X.useState(!1),ee=X.useRef(!1),[le,ve]=X.useState(null),Ue=X.useRef(null),Ee=X.useRef(null),I=X.useRef(null),p=X.useRef(null),[v,E]=X.useState(()=>Fd()),[b,A]=X.useState(null),[y,st]=X.useState(null),[It,Or]=X.useState(null),[An,Jt]=X.useState(0),[Mr,Kn]=X.useState(null),Sn=X.useRef(null),ct=X.useRef(0),Ne=X.useRef(null),Qn=X.useRef(0),bt=X.useRef(null),Jn=X.useRef(!1),Rn=X.useRef(async()=>{}),Ls=X.useRef(async()=>{}),[js,Xn]=X.useState(0),Pn=X.useMemo(()=>(l==null?void 0:l.game)==="uno"?{background:"radial-gradient(ellipse 100% 70% at 50% 0%, rgba(229, 9, 20, 0.14), transparent 55%), linear-gradient(180deg, #0a0a0a 0%, #141414 45%, #050505 100%)",boxShadow:"inset 0 0 100px rgba(0,0,0,0.5)"}:(l==null?void 0:l.game)==="themind"?{backgroundColor:"#06040a",backgroundImage:"linear-gradient(180deg, rgba(6,4,12,0.88) 0%, rgba(10,4,8,0.82) 45%, rgba(0,0,0,0.92) 100%), url(/bgw/mind-titan-hq.svg)",backgroundSize:"cover",backgroundPosition:"center bottom",backgroundAttachment:"fixed",boxShadow:"inset 0 0 120px rgba(0,0,0,0.65)"}:{background:"linear-gradient(180deg, #0d0d0d 0%, #141414 100%)",boxShadow:"inset 0 0 80px rgba(0,0,0,0.45)"},[l==null?void 0:l.game]),Lr=X.useCallback(()=>{const g=!v;E(g),r0(g)},[v]);X.useEffect(()=>{n0()},[]),X.useEffect(()=>{const g=()=>nu();return window.addEventListener("pointerdown",g,{once:!0}),()=>window.removeEventListener("pointerdown",g)},[]),X.useEffect(()=>{var P,C,V;if((l==null?void 0:l.game)!=="uno"||((P=l==null?void 0:l.gameState)==null?void 0:P.status)!=="playing")return;const g=((V=(C=l.gameState)==null?void 0:C.discardPile)==null?void 0:V.length)??0;g>ct.current&&ct.current>0&&lr("play"),ct.current=g},[l==null?void 0:l.game,(tr=(Hs=l==null?void 0:l.gameState)==null?void 0:Hs.discardPile)==null?void 0:tr.length,($r=l==null?void 0:l.gameState)==null?void 0:$r.status]),X.useEffect(()=>{var C,V;if((l==null?void 0:l.game)!=="uno"||!(n!=null&&n.uid)||((C=l==null?void 0:l.gameState)==null?void 0:C.status)!=="playing")return;const g=(V=l.players[l.gameState.turnIndex])==null?void 0:V.uid,P=l.gameState.turnIndex;g===n.uid&&Ne.current!==null&&Ne.current!==P&&lr("turn"),Ne.current=P},[l==null?void 0:l.game,(qr=l==null?void 0:l.gameState)==null?void 0:qr.turnIndex,l==null?void 0:l.players,n==null?void 0:n.uid,(Zt=l==null?void 0:l.gameState)==null?void 0:Zt.status]),X.useEffect(()=>{var P,C,V;if((l==null?void 0:l.game)!=="uno"||!(n!=null&&n.uid))return;const g=(V=(C=(P=l.gameState)==null?void 0:P.hands)==null?void 0:C[n.uid])==null?void 0:V.length;g!==void 0&&(bt.current!==null&&g>bt.current&&lr("draw"),bt.current=g)},[l==null?void 0:l.game,(nr=l==null?void 0:l.gameState)==null?void 0:nr.hands,n==null?void 0:n.uid]),X.useEffect(()=>{var P,C;if((l==null?void 0:l.game)!=="themind")return;const g=((C=(P=l==null?void 0:l.gameState)==null?void 0:P.playedCards)==null?void 0:C.length)??0;g>Qn.current&&Qn.current>0&&lr("play"),Qn.current=g},[l==null?void 0:l.game,(At=(rr=l==null?void 0:l.gameState)==null?void 0:rr.playedCards)==null?void 0:At.length]),X.useEffect(()=>{var g,P;((g=l==null?void 0:l.gameState)==null?void 0:g.status)==="gameover"&&!Jn.current&&(Jn.current=!0,lr("win")),((P=l==null?void 0:l.gameState)==null?void 0:P.status)==="playing"&&(Jn.current=!1)},[(zr=l==null?void 0:l.gameState)==null?void 0:zr.status]),X.useEffect(()=>{ct.current=0,Ne.current=null,Qn.current=0,bt.current=null,Jn.current=!1,Sn.current=null,A(null),st(null),Or(null),Kn(null),Jt(0)},[s]),X.useEffect(()=>{if((l==null?void 0:l.game)!=="themind")return;const g=window.setInterval(()=>Xn(P=>P+1),350);return()=>window.clearInterval(g)},[l==null?void 0:l.game]),X.useEffect(()=>{var D,B,L,q,Q;if((l==null?void 0:l.game)!=="uno"||!l.gameState||l.gameState.status!=="playing"){Sn.current=null;return}const g=l.gameState,P=l.players,C=P.length;if(!C||!((D=g.discardPile)!=null&&D.length))return;const V={discardLen:g.discardPile.length,turnIndex:g.turnIndex,direction:g.direction},O=Sn.current;if(!O){Sn.current=V;return}const F=(z,ie,U=1)=>(z+U*ie+C*32)%C;if(V.discardLen>O.discardLen){const z=g.discardPile[g.discardPile.length-1],ie=O.turnIndex,U=((B=P[ie])==null?void 0:B.name)??"?";let H="light",J=ie,te=null,oe=`${U}님이 카드를 냈습니다`;if(z.value==="draw2")H="heavy",te=F(ie,O.direction,1),oe=`⚔ ${U} → ${((L=P[te])==null?void 0:L.name)??"?"} : 드로우 2!`;else if(z.value==="wild4"){H="heavy";const ue=P.findIndex(de=>{var ce;return de.uid===((ce=g.pendingWild4)==null?void 0:ce.targetUid)});ue>=0?(te=ue,oe=`💥 ${U} → ${((q=P[te])==null?void 0:q.name)??"?"} : Wild +4!`):oe=`💥 ${U}님 Wild +4!`}else z.value==="skip"?(H="medium",te=F(ie,O.direction,1),oe=`⏭ ${((Q=P[te])==null?void 0:Q.name)??"?"} 스킵!`):z.value==="reverse"?(H="medium",oe=`🔄 방향 반전! (${C===2?"턴 교환":"순서 뒤집힘"})`,J=ie,te=null):z.color==="black"&&z.value==="wild"&&(H="medium",oe=`✦ ${U}님 와일드!`);A(H),window.setTimeout(()=>A(null),720),Jt(ue=>ue+1),te!=null&&te!==J?(st({from:J,to:te}),window.setTimeout(()=>st(null),1150)):(st({from:J,to:null}),window.setTimeout(()=>st(null),750)),Or(oe),typeof navigator<"u"&&navigator.vibrate&&(H==="heavy"?navigator.vibrate([38,28,48]):H==="medium"?navigator.vibrate([24,18]):navigator.vibrate(14))}else V.turnIndex!==O.turnIndex&&V.discardLen===O.discardLen&&(Kn(V.turnIndex),window.setTimeout(()=>Kn(null),620),A("light"),window.setTimeout(()=>A(null),420));Sn.current=V},[l,l==null?void 0:l.game,l==null?void 0:l.gameState,l==null?void 0:l.players]),X.useEffect(()=>{if(!It)return;const g=window.setTimeout(()=>Or(null),2800);return()=>window.clearTimeout(g)},[It]);const we=X.useMemo(()=>{if(!l||l.status!=="playing"||l.game!=="uno"||!(n!=null&&n.uid))return null;const g=l.gameState;return g?y0(g,l,n.uid,!!le):null},[l,n==null?void 0:n.uid,le]);X.useEffect(()=>{let g=!0;const P=Vp(jn,C=>{g&&(e(C),C&&w(!1))});return a0().catch(C=>{console.error("인증 오류:",C)}).finally(()=>{g&&w(!1)}),()=>{g=!1,P()}},[]),X.useEffect(()=>{if(!n||!s)return;const g=xe(Te,"artifacts",Ae,"public","data","rooms",s),P=Yv(g,C=>{C.exists()?d(C.data()):(Lt(localStorage),S(null),ae(!1),d(null),o(""),alert("방이 존재하지 않거나 종료되었습니다."))},C=>{console.error("방 데이터 읽기 오류:",C)});return()=>P()},[n,s]),X.useEffect(()=>{if(!(n!=null&&n.uid)||!s||!l||l.code&&l.code!==s)return;const g=(l.players||[]).filter(P=>P&&P.uid===n.uid&&!P.isAi);if(g.length===1){ee.current=!1;return}ee.current||(Lt(localStorage),S(null),ae(!1),o(""),d(null),W(g.length>1?To("duplicate"):To("seat-gone")))},[n==null?void 0:n.uid,s,l]),X.useEffect(()=>{if(!(n!=null&&n.uid)||!s||!l||l.code&&l.code!==s)return;const g=()=>{tf(localStorage,{room:{...l,code:s},uid:n.uid})};g();const P=()=>{nf(document.visibilityState)&&g()},C=()=>g();return document.addEventListener("visibilitychange",P),window.addEventListener("pagehide",C),window.addEventListener("beforeunload",C),()=>{document.removeEventListener("visibilitychange",P),window.removeEventListener("pagehide",C),window.removeEventListener("beforeunload",C)}},[n==null?void 0:n.uid,s,l]),X.useEffect(()=>{if(m||!(n!=null&&n.uid)||s)return;let g=!1;return(async()=>{const P=Pl(localStorage,n.uid);if(!P.record){P.clear&&Lt(localStorage),g||S(null);return}try{const C=xe(Te,"artifacts",Ae,"public","data","rooms",P.record.roomCode),V=await ze(C),O=V.exists()?V.data():null,F=Cl(P.record,O,n.uid);if(g)return;if(!F.ok){F.clear&&Lt(localStorage),S(null);return}W(""),S({roomCode:P.record.roomCode,name:F.name,gameLabel:F.gameLabel,myTurn:F.myTurn})}catch(C){console.error("이어하기 확인 오류:",C),g||S(null)}})(),()=>{g=!0}},[m,n==null?void 0:n.uid,s]),X.useEffect(()=>{j&&l&&s&&(!l.code||l.code===s)&&ae(!1)},[j,l,s]);const Yn=async()=>{if(!(n!=null&&n.uid)||j)return;const g=Pl(localStorage,n.uid);if(!g.record){g.clear&&Lt(localStorage),S(null),W(To(g.reason));return}ae(!0);try{const P=xe(Te,"artifacts",Ae,"public","data","rooms",g.record.roomCode),C=await ze(P),V=C.exists()?C.data():null,O=Cl(g.record,V,n.uid);if(!O.ok){O.clear&&Lt(localStorage),S(null),W(O.message),ae(!1);return}ee.current=!1,W(""),r(O.name),o(g.record.roomCode)}catch(P){console.error("이어하기 오류:",P),W("인터넷을 확인한 뒤 다시 눌러 주세요."),ae(!1)}},jr=async()=>{if(ee.current=!1,!t.trim())return alert("이름을 입력해주세요.");const g=g0(),P=xe(Te,"artifacts",Ae,"public","data","rooms",g);await Xv(P,{code:g,status:"lobby",game:"none",players:[{uid:n.uid,name:t,isHost:!0}],gameState:{}}),o(g)},Fs=async()=>{if(ee.current=!1,!t.trim())return alert("이름을 입력해주세요.");if(!a.trim())return alert("방 코드를 입력해주세요.");const g=a.trim().toUpperCase(),P=xe(Te,"artifacts",Ae,"public","data","rooms",g),C=await ze(P);if(C.exists()){const V=C.data();if(V.status!=="lobby")return alert("이미 게임이 진행 중인 방입니다.");if(V.players.some(O=>O.uid===n.uid)){o(g);return}await ke(P,{players:[...V.players,{uid:n.uid,name:t,isHost:!1}]}),o(g)}else alert("방을 찾을 수 없습니다.")},mo=async()=>{var C;if(!l)return;ee.current=!0;const g=xe(Te,"artifacts",Ae,"public","data","rooms",s),P=l.players.filter(V=>V.uid!==n.uid);P.length===0?await ke(g,{status:"closed"}):((C=l.players.find(V=>V.uid===n.uid))!=null&&C.isHost&&(P[0].isHost=!0),await ke(g,{players:P})),Lt(localStorage),S(null),o(""),d(null)},po=async()=>{var V;if(!l||!((V=l.players.find(O=>O.uid===n.uid))!=null&&V.isHost)||l.status!=="lobby")return;if(l.players.length>=Oo)return alert(`최대 ${Oo}명까지입니다.`);const g=l.players.filter(O=>O.isAi).length,P={uid:au(),name:`초보 AI ${g+1}`,isHost:!1,isAi:!0},C=xe(Te,"artifacts",Ae,"public","data","rooms",s);await ke(C,{players:[...l.players,P]})},Us=async()=>{var O;if(!l||!((O=l.players.find(F=>F.uid===n.uid))!=null&&O.isHost)||l.status!=="lobby")return;const g=[...l.players],P=[...g].reverse().findIndex(F=>F.isAi);if(P===-1)return alert("제거할 AI가 없습니다.");const C=g.length-1-P;g.splice(C,1);const V=xe(Te,"artifacts",Ae,"public","data","rooms",s);await ke(V,{players:g})},Zn=async()=>{if(!s||!(n!=null&&n.uid)||!window.confirm("게임에서 나갑니다. 이 자리는 AI가 이어갑니다. 계속할까요?"))return;ee.current=!0;const g=xe(Te,"artifacts",Ae,"public","data","rooms",s),P=await ze(g);if(!P.exists()){ee.current=!1;return}const C=P.data();if(C.status!=="playing"){ee.current=!1;return}const V=C.players.findIndex(z=>z.uid===n.uid);if(V===-1){ee.current=!1;return}const O=C.players[V],F=au(),D=O.name.replace(/\s*\(AI\)\s*$/,"").trim(),B={uid:F,name:`${D||"플레이어"} (AI)`,isAi:!0,isHost:!1};let L=[...C.players];if(L[V]=B,O.isHost){const z=L.findIndex(ie=>!ie.isAi);L=L.map((ie,U)=>({...ie,isHost:z>=0?U===z:U===0}))}const q=_0(n.uid,F,C.gameState,C.game);if(L.filter(z=>!z.isAi).length===0){await ke(g,{players:L,status:"lobby",game:"none",gameState:{}}),Lt(localStorage),S(null),o(""),d(null),alert("남은 플레이어가 모두 AI입니다. 테이블을 로비로 되돌렸습니다.");return}await ke(g,{players:L,gameState:q}),Lt(localStorage),S(null),o(""),d(null)},Fr=async g=>{var O;if(!l||!((O=l.players.find(F=>F.uid===n.uid))!=null&&O.isHost))return;const P=l.players.length;if(g==="uno"&&P<2)return alert("「남은 카드 한 장!」은 최소 2명(인간 또는 AI)이 필요합니다.");if(g==="themind"&&P<2)return alert("「침묵의 1to100」은 최소 2명(인간 또는 AI)이 필요합니다.");const C=xe(Te,"artifacts",Ae,"public","data","rooms",s);let V={};g==="themind"&&(V=Mo(l.players)),g==="uno"&&(V=v0(l.players)),await ke(C,{status:"playing",game:g,gameState:V})},Bs=async(g,P=n.uid,C=null)=>{const V=xe(Te,"artifacts",Ae,"public","data","rooms",s);try{await No(Te,async O=>{var Ke,_t;const F=await O.get(V);if(!F.exists())return;const D=F.data();if(!(D!=null&&D.gameState)||D.gameState.status!=="playing")return;const B=D.gameState,L=Do(D.players.length);if(!((Ke=B.hands[P])!=null&&Ke.includes(g)))return;let q=[];if(Object.values(B.hands).forEach(ye=>{q=q.concat(ye)}),q.length===0)return;const Q=Math.min(...q),z={...B.hands};z[P]=z[P].filter(ye=>ye!==g);const ie=((_t=D.players.find(ye=>ye.uid===P))==null?void 0:_t.name)??"플레이어";if(g===Q){const ye=[...B.playedCards||[],g],Ve={"gameState.hands":z,"gameState.playedCards":ye,"gameState.shurikenVotes":[],"gameState.mindWaitSignals":[],"gameState.failureReveal":null,"gameState.message":`${ie}님이 ${g}를 냈습니다.`};Object.values(z).reduce((yt,sr)=>yt+sr.length,0)===0&&(Ve["gameState.mindLevelPlayedLog"]=ye,B.level>=L?(Ve["gameState.status"]="won",Ve["gameState.message"]=`전체 클리어! 레벨 ${L}까지 모두 성공했습니다!`):(Ve["gameState.status"]="level_cleared",Ve["gameState.message"]=`레벨 ${B.level} 클리어! 방장이 다음 레벨을 눌러 주세요.`)),O.update(V,Ve);return}const H=Number(B.lives??0)-1,J={};Object.keys(z).forEach(ye=>{J[ye]=z[ye].filter(Ve=>Ve>g)});const te=Object.values(J).reduce((ye,Ve)=>ye+Ve.length,0),oe={};D.players.forEach(ye=>{const Ve=B.hands[ye.uid]||[];oe[ye.uid]=[...Ve].filter(at=>at<=g).sort((at,yt)=>at-yt)});const ue={wrongCard:g,lowestCard:Q,actorUid:P,byUid:oe},de=[...B.playedCards||[],g],ce={"gameState.hands":J,"gameState.playedCards":[],"gameState.shurikenVotes":[],"gameState.mindWaitSignals":[],"gameState.failureReveal":ue,"gameState.lives":H,"gameState.message":H<=0?"게임 오버 — 생명이 모두 소진되었습니다.":"타이밍 실패! 더 작은 수가 있었습니다. (낮은 카드 제거, 생명 -1) 같은 레벨을 이어서 진행하세요."};H<=0?(ce["gameState.status"]="gameover",ce["gameState.mindLevelPlayedLog"]=de):te===0?(ce["gameState.mindLevelPlayedLog"]=de,B.level>=L?(ce["gameState.status"]="won",ce["gameState.message"]="전체 클리어! 실패 처리 후 패가 모두 비었습니다."):(ce["gameState.status"]="level_cleared",ce["gameState.message"]=`레벨 ${B.level} 클리어! (실패 처리 후 패 소진) 방장이 다음 레벨을 눌러 주세요.`)):ce["gameState.status"]="playing",O.update(V,ce)})}catch(O){console.error("playTheMindCard",O)}},er=async(g=n.uid,P=null)=>{const C=xe(Te,"artifacts",Ae,"public","data","rooms",s);try{await No(Te,async V=>{const O=await V.get(C);if(!O.exists())return;const F=O.data();if(!(F!=null&&F.gameState)||F.gameState.status!=="playing")return;const D=F.gameState,B=Do(F.players.length),L=new Set(D.shurikenVotes||[]);L.add(g),F.players.forEach(J=>{J.isAi&&L.add(J.uid)});const q=F.players.map(J=>J.uid);if(L.size<q.length||(D.shurikens||0)<1){V.update(C,{"gameState.shurikenVotes":[...L]});return}const Q={...D.hands};q.forEach(J=>{const te=Q[J];if(!te||te.length===0)return;const oe=Math.min(...te),ue=te.indexOf(oe);Q[J]=[...te.slice(0,ue),...te.slice(ue+1)]});const z=Object.values(Q).reduce((J,te)=>J+te.length,0),ie=[],U=(D.shurikens||1)-1,H={"gameState.hands":Q,"gameState.shurikenVotes":ie,"gameState.shurikens":U,"gameState.mindWaitSignals":[],"gameState.failureReveal":null,"gameState.message":"수리검! 모두가 가장 낮은 카드를 한 장씩 버렸습니다."};z===0?(H["gameState.mindLevelPlayedLog"]=[...D.playedCards||[]],D.level>=B?(H["gameState.status"]="won",H["gameState.message"]=`수리검으로 레벨을 마쳤습니다! 레벨 ${B} 전체 클리어!`):(H["gameState.status"]="level_cleared",H["gameState.message"]=`수리검 후 레벨 ${D.level} 클리어!`)):H["gameState.status"]="playing",V.update(C,H)})}catch(V){console.error("voteShuriken",V)}};Rn.current=Bs,Ls.current=er;const Ur=X.useCallback(async()=>{var P;if(!s||!(n!=null&&n.uid)||(l==null?void 0:l.game)!=="themind"||((P=l==null?void 0:l.gameState)==null?void 0:P.status)!=="playing")return;const g=xe(Te,"artifacts",Ae,"public","data","rooms",s);try{await No(Te,async C=>{var Q;const V=await C.get(g);if(!V.exists())return;const O=V.data();if(O.game!=="themind"||((Q=O.gameState)==null?void 0:Q.status)!=="playing")return;const F=O.gameState.mindWaitSignals||[],D=Date.now(),B=F.filter(z=>D-(z.at||0)<9e4),L=`${n.uid}-${D}-${Math.random().toString(36).slice(2,8)}`,q=[...B,{id:L,uid:n.uid,at:D}].slice(-40);C.update(g,{"gameState.mindWaitSignals":q})})}catch(C){console.error("sendMindWaitSignal",C)}},[s,n==null?void 0:n.uid,l==null?void 0:l.game,(Nn=l==null?void 0:l.gameState)==null?void 0:Nn.status]),$s=async()=>{const g=xe(Te,"artifacts",Ae,"public","data","rooms",s),P=await ze(g);if(!P.exists())return;const C=P.data(),V=C.gameState;if(V.status!=="level_cleared")return;const O=c0(V.level),F=Number(V.lives??0),D=Number(V.shurikens??1),B=Math.min(ru,F+O.lives),L=Math.min(su,D+O.shurikens),q=V.level+1,Q=Mo(C.players,q,B,L),z=[];O.lives>0&&z.push(`생명 +${O.lives}`),O.shurikens>0&&z.push(`수리검 +${O.shurikens}`),z.length&&(Q.message=`${q}레벨 시작 — 클리어 보상: ${z.join(", ")} (생명·수리검은 각 최대 ${ru}/${su}). 가장 작은 수부터 놓으세요.`),await ke(g,{gameState:Q})},Be=async()=>{var F;if(!window.confirm("1레벨부터 새로 시작합니다. 생명과 수리검이 초기화되고 패가 다시 나뉩니다. 계속할까요?"))return;const g=xe(Te,"artifacts",Ae,"public","data","rooms",s),P=await ze(g);if(!P.exists())return;const C=P.data();if(C.status!=="playing"||C.game!=="themind"||((F=C.players.find(D=>D.isHost))==null?void 0:F.uid)!==n.uid)return;const O=Mo(C.players);await ke(g,{gameState:O})},$e=async(g,P=n.uid,C=null)=>{const V=xe(Te,"artifacts",Ae,"public","data","rooms",s),O=await ze(V);if(!O.exists())return;const F=O.data(),D=F.gameState;!D.needsInitialWildColor||F.players[D.turnIndex].uid!==P||await ke(V,{"gameState.currentColor":g,"gameState.needsInitialWildColor":!1,"gameState.message":`시작 색이 ${g}로 정해졌습니다.`})},Cn=async(g=n.uid,P=l)=>{var L;const C=xe(Te,"artifacts",Ae,"public","data","rooms",s),V=await ze(C);if(!V.exists())return;const O=V.data(),D={...O.gameState.unoDeclared||{},[g]:!0},B=((L=O.players.find(q=>q.uid===g))==null?void 0:L.name)??"플레이어";await ke(C,{"gameState.unoDeclared":D,"gameState.message":`${B}님이 「한 장!」을 외쳤습니다.`}),lr("uno")},qs=async g=>{var q;const P=l.gameState;if(g===n.uid)return;const C=P.hands[g];if(!C||C.length!==1)return;if((q=P.unoDeclared)!=null&&q[g])return alert("이미 선언한 플레이어입니다.");const V=xe(Te,"artifacts",Ae,"public","data","rooms",s);let O=[...P.deck],F=[...P.discardPile];const D=jt(O,F);O=D.deck,F=D.discardPile;const B=O.splice(0,2),L={...P.hands,[g]:[...P.hands[g],...B]};await ke(V,{"gameState.hands":L,"gameState.deck":O,"gameState.discardPile":F,"gameState.message":`${l.players.find(Q=>Q.uid===n.uid).name}님이 도전 성공! ${l.players.find(Q=>Q.uid===g).name}님이 2장 추가로 뽑습니다.`})},Xt=async(g,P=null,C=n.uid,V=null)=>{var Qs;const O=xe(Te,"artifacts",Ae,"public","data","rooms",s),F=await ze(O);if(!F.exists())return;const D=F.data(),B=D.gameState,L=D.players[B.turnIndex],q=C===n.uid;if(B.pendingWild4){q&&alert("Wild +4를 받거나 도전을 먼저 해결해 주세요.");return}if(B.needsInitialWildColor){q&&alert("먼저 시작 색을 정해 주세요.");return}if(L.uid!==C){q&&alert("지금은 당신의 차례가 아닙니다.");return}const Q=B.hands[C],z=Q[g],ie=B.discardPile[B.discardPile.length-1];if(B.drawPhase&&B.drawPhase.uid===C&&g!==B.drawPhase.cardIndex){q&&alert("방금 뽑은 카드만 낼 수 있습니다.");return}const U=z.color==="black";if(!Tr(z,ie,B.currentColor)){q&&alert("규칙상 낼 수 없는 카드입니다.");return}if(U&&!P){q&&ve({cardIndex:g});return}if(Q.length===1&&!((Qs=B.unoDeclared)!=null&&Qs[C])){q&&alert("마지막 한 장을 내기 전에 「한 장!」 선언 버튼을 눌러 주세요.");return}const H=Q.filter((ut,pt)=>pt!==g),J=z.value==="wild4"?H.some(ut=>ut.color!=="black"&&ut.color===B.currentColor):!1,te=[...Q];te.splice(g,1);let oe=[...B.deck],ue={...B.hands,[C]:te},de=[...B.discardPile,z],ce=B.direction,Ke=1;const _t=U?P:z.color;let ye=`${L.name}님이 카드를 냈습니다.`;const Ve={...B.unoDeclared||{}};te.length,Ve[C]=!1;const at=D.players.length,yt=(ut,pt=1)=>(ut+pt*ce+at*16)%at;if(te.length===0){await ke(O,{"gameState.status":"gameover","gameState.hands":ue,"gameState.discardPile":de,"gameState.drawPhase":null,"gameState.message":`${L.name}님이 우승했습니다!`});return}if(z.value==="reverse")ce*=-1,at===2&&(Ke=2),ye="진행 방향이 반대로 바뀝니다.";else if(z.value==="skip")Ke=2,ye="다음 플레이어 턴을 건너뜁니다.";else if(z.value==="draw2"){Ke=2;const ut=yt(B.turnIndex,1),pt=D.players[ut].uid,Vn=jt(oe,de);oe=Vn.deck,de=Vn.discardPile;const Qr=oe.splice(0,2);ue[pt]=[...ue[pt],...Qr],ye="다음 플레이어가 2장 먹고 턴을 건너뜁니다."}else if(z.value==="wild4"){const ut=yt(B.turnIndex,1),pt=jt(oe,de);oe=pt.deck,de=pt.discardPile;const Vn=oe.splice(0,4),Qr=D.players[ut].uid,Ot={victimUid:C,targetUid:Qr,hadPlayableColor:J,fourCards:Vn,chosenColor:_t};ye=`Wild +4 — ${D.players[ut].name}님이 받기 또는 도전을 선택하세요.`;const vt=ut,Dn=jt(oe,de);oe=Dn.deck,de=Dn.discardPile,ve(null),await ke(O,{"gameState.hands":ue,"gameState.deck":oe,"gameState.discardPile":de,"gameState.turnIndex":vt,"gameState.direction":ce,"gameState.currentColor":_t,"gameState.drawPhase":null,"gameState.unoDeclared":Ve,"gameState.pendingWild4":Ot,"gameState.message":ye});return}let sr=yt(B.turnIndex,Ke);const Kr=jt(oe,de);oe=Kr.deck,de=Kr.discardPile,ve(null),await ke(O,{"gameState.hands":ue,"gameState.deck":oe,"gameState.discardPile":de,"gameState.turnIndex":sr,"gameState.direction":ce,"gameState.currentColor":_t,"gameState.drawPhase":null,"gameState.unoDeclared":Ve,"gameState.pendingWild4":null,"gameState.message":ye})},zs=async(g=n.uid,P=null)=>{var te;const C=xe(Te,"artifacts",Ae,"public","data","rooms",s),V=await ze(C);if(!V.exists())return;const O=V.data(),F=O.gameState,D=O.players[F.turnIndex],B=g===n.uid;if(F.pendingWild4){B&&alert("Wild +4 처리를 먼저 해 주세요.");return}if(F.needsInitialWildColor)return;if(D.uid!==g){B&&alert("지금은 당신의 차례가 아닙니다.");return}if(((te=F.drawPhase)==null?void 0:te.uid)===g){B&&alert("이미 카드를 뽑았습니다. 같은 카드를 내거나 턴을 넘기세요.");return}let L=[...F.deck],q=[...F.discardPile],Q=jt(L,q);if(L=Q.deck,q=Q.discardPile,L.length===0){B&&alert("낼 카드가 더 없습니다.");return}const z=L.shift(),ie={...F.hands};ie[g]=[...ie[g],z];const U=q[q.length-1],H=ie[g].length-1;if(Tr(z,U,F.currentColor))await ke(C,{"gameState.hands":ie,"gameState.deck":L,"gameState.discardPile":q,"gameState.drawPhase":{uid:g,cardIndex:H},"gameState.message":"뽑은 카드를 낼 수 있습니다. 내려면 해당 카드를 누르고, 아니면 턴 넘기기를 누르세요."});else{const oe=(F.turnIndex+F.direction+O.players.length)%O.players.length;await ke(C,{"gameState.hands":ie,"gameState.deck":L,"gameState.discardPile":q,"gameState.turnIndex":oe,"gameState.drawPhase":null,"gameState.message":`${D.name}님이 한 장 뽑고 턴을 넘깁니다.`})}},Yt=async(g=n.uid,P=null)=>{var B;const C=xe(Te,"artifacts",Ae,"public","data","rooms",s),V=await ze(C);if(!V.exists())return;const O=V.data(),F=O.gameState;if(F.pendingWild4||((B=F.drawPhase)==null?void 0:B.uid)!==g)return;const D=(F.turnIndex+F.direction+O.players.length)%O.players.length;await ke(C,{"gameState.turnIndex":D,"gameState.drawPhase":null,"gameState.message":"턴을 넘겼습니다."})},Br=async(g=n.uid,P=null)=>{const C=xe(Te,"artifacts",Ae,"public","data","rooms",s),V=await ze(C);if(!V.exists())return;const O=V.data(),F=O.gameState,D=F.pendingWild4;if(!D||D.targetUid!==g)return;const B=O.players.length,L=O.players.findIndex(z=>z.uid===D.targetUid),q={...F.hands};q[D.targetUid]=[...q[D.targetUid],...D.fourCards];const Q=(L+F.direction+B*8)%B;await ke(C,{"gameState.hands":q,"gameState.pendingWild4":null,"gameState.turnIndex":Q,"gameState.message":"4장을 받았습니다. 턴이 넘어갑니다."})},Ws=async(g=n.uid,P=null)=>{const C=xe(Te,"artifacts",Ae,"public","data","rooms",s),V=await ze(C);if(!V.exists())return;const O=V.data(),F=O.gameState,D=F.pendingWild4;if(!D||D.targetUid!==g)return;const B=O.players.length,L=O.players.findIndex(J=>J.uid===D.targetUid);let q=[...F.deck],Q=[...F.discardPile],z={...F.hands},ie="";if(D.hadPlayableColor)z[D.victimUid]=[...z[D.victimUid],...D.fourCards],ie="도전 성공! Wild +4를 낸 플레이어가 4장을 가져갑니다.";else{z[D.targetUid]=[...z[D.targetUid],...D.fourCards];const J=jt(q,Q);q=J.deck,Q=J.discardPile;const te=q.splice(0,2);z[D.targetUid]=[...z[D.targetUid],...te],ie="도전 실패! 도전자가 추가 2장을 더 뽑습니다."}const U=(L+F.direction+B*8)%B,H=jt(q,Q);q=H.deck,Q=H.discardPile,await ke(C,{"gameState.hands":z,"gameState.deck":q,"gameState.discardPile":Q,"gameState.pendingWild4":null,"gameState.turnIndex":U,"gameState.message":ie})},kn=async()=>{const g=xe(Te,"artifacts",Ae,"public","data","rooms",s);await ke(g,{status:"lobby",game:"none",gameState:{}})};X.useEffect(()=>{p.current=null},[s]),X.useEffect(()=>{if(!l||l.game!=="themind")return;const g=l.gameState;if(!g||g.status!=="level_cleared"&&g.status!=="won")return;const P=`${s}-${g.status}-${g.level??0}`;if(p.current===P)return;p.current=P;const C=window.setTimeout(()=>{p0(I.current)},60);return()=>window.clearTimeout(C)},[s,l==null?void 0:l.game,(Wr=l==null?void 0:l.gameState)==null?void 0:Wr.status,(en=l==null?void 0:l.gameState)==null?void 0:en.level]),X.useEffect(()=>{var O;if(!s||!(n!=null&&n.uid)||!l||l.status!=="playing")return;const g=(O=l.players)==null?void 0:O.find(F=>!F.isAi);if(!g||g.uid!==n.uid)return;const P=xe(Te,"artifacts",Ae,"public","data","rooms",s),C=()=>{Ue.current&&(clearTimeout(Ue.current),Ue.current=null),Ee.current&&(clearTimeout(Ee.current),Ee.current=null)};C();const V=(l==null?void 0:l.game)==="uno"?420:100;return Ue.current=setTimeout(async()=>{var L,q,Q,z;Ue.current=null;const F=await ze(P);if(!F.exists())return;let D=F.data();if(D.status!=="playing")return;const B=D.gameState;if(!(!B||B.status!=="playing")){if(D.game==="themind"){const ie=D.players.filter(U=>{var H;return U.isAi&&(((H=B.hands[U.uid])==null?void 0:H.length)??0)>0});if(ie.length>0){const U=ie[Math.floor(Math.random()*ie.length)],H=B.hands[U.uid],J=Math.min(...H),oe=!D.players.some(de=>{var ce;return!de.isAi&&(((ce=B.hands[de.uid])==null?void 0:ce.length)??0)>0})&&ie.length>0;let ue=f0(J);(((L=B.playedCards)==null?void 0:L.length)??0)===0&&(ue+=u0),oe&&(ue=Math.min(h0,70+Math.round(J/100*150))),Ee.current=setTimeout(async()=>{Ee.current=null;const de=await ze(P);if(!de.exists())return;const ce=de.data();if(ce.status!=="playing"||ce.game!=="themind")return;const Ke=ce.gameState;!Ke||Ke.status!=="playing"||await Rn.current(J,U.uid,ce)},ue);return}if((B.shurikens||0)>0)for(let U=0;U<8;U++){if(D=(await ze(P)).data(),!D||D.status!=="playing"||D.game!=="themind")return;const J=D.gameState,te=new Set(J.shurikenVotes||[]),oe=D.players.find(ue=>ue.isAi&&!te.has(ue.uid));if(!oe)break;await Ls.current(oe.uid,D)}return}if(D.game==="uno"){await Mn(fi);const ie=await ze(P);if(!ie.exists()||(D=ie.data(),D.status!=="playing"||D.game!=="uno"))return;let U=D.gameState;if(!U||U.status!=="playing")return;const H=D.players[U.turnIndex];if(!(H!=null&&H.isAi))return;if(U.needsInitialWildColor){await Mn(400);const ue=pr[Math.floor(Math.random()*pr.length)];await $e(ue,H.uid);return}if(((q=U.pendingWild4)==null?void 0:q.targetUid)===H.uid){await Mn(500),await Br(H.uid);return}let J=U.hands[H.uid];const te=U.discardPile[U.discardPile.length-1];if(((Q=U.drawPhase)==null?void 0:Q.uid)===H.uid){await Mn(fi);const ue=bi(J,te,U.currentColor,U.drawPhase);if(ue>=0){const ce=J[ue].color==="black"?Lo(J,ue):null;await Xt(ue,ce,H.uid)}else await Yt(H.uid);return}if((J==null?void 0:J.length)===1&&!((z=U.unoDeclared)!=null&&z[H.uid])){await Cn(H.uid),await Mn(m0);const ue=await ze(P);if(!ue.exists())return;const de=ue.data();if(de.status!=="playing"||de.game!=="uno")return;const ce=de.gameState;if(!ce||ce.status!=="playing")return;const Ke=de.players[ce.turnIndex];if(!(Ke!=null&&Ke.isAi)||Ke.uid!==H.uid)return;J=ce.hands[H.uid];const _t=ce.discardPile[ce.discardPile.length-1],ye=bi(J,_t,ce.currentColor,ce.drawPhase);if(ye>=0){const at=J[ye].color==="black"?Lo(J,ye):null;await Xt(ye,at,H.uid)}return}const oe=bi(J,te,U.currentColor,null);if(oe>=0){await Mn(fi);const de=J[oe].color==="black"?Lo(J,oe):null;await Xt(oe,de,H.uid);return}await Mn(fi),await zs(H.uid)}}},V),()=>{C()}},[l,s,n==null?void 0:n.uid]);const xt=_.jsx("button",{type:"button",className:"fixed bottom-4 right-4 z-[200] flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/75 text-xl shadow-lg backdrop-blur-sm transition hover:bg-zinc-900/95",onClick:()=>{nu(),Lr()},"aria-label":v?"효과음 켜기":"효과음 끄기",title:v?"효과음 켜기":"효과음 끄기",children:v?"🔇":"🔊"});if(m)return _.jsxs("div",{className:"nf-root nf-page-bg min-h-screen flex items-center justify-center text-stone-200",children:[xt,_.jsxs("div",{className:"text-center px-4",children:[_.jsx("div",{className:"nf-red-bar mx-auto mb-6 w-24"}),_.jsx("div",{className:"nf-title text-4xl sm:text-5xl text-white mb-2",children:"BOARD GAME WORLD"}),_.jsx("div",{className:"text-sm text-stone-400",children:"불러오는 중…"})]})]});if(!t&&!l)return _.jsxs("div",{className:"nf-root nf-page-bg min-h-screen flex flex-col items-center justify-center p-4 text-stone-100",children:[xt,_.jsxs("div",{className:"nf-panel w-full max-w-md rounded-xl p-5 sm:p-8",children:[_.jsx("div",{className:"nf-red-bar mb-6"}),_.jsx(cu,{offer:T,note:M,busy:j,onResume:()=>void Yn()}),_.jsxs("div",{className:"text-center mb-6",children:[_.jsx("p",{className:"text-xs uppercase tracking-[0.4em] text-red-500/90 mb-2",children:"TABLETOP"}),_.jsx("h1",{className:"nf-title text-4xl text-white",children:"보드게임 월드"}),_.jsx("p",{className:"kid-or mt-2",children:"침묵의 1to100 · 남은 카드 한 장!을 같은 테이블에서 즐기세요."}),_.jsx("a",{href:"/bgw/rr/",className:"kid-text block mt-3 text-amber-200 underline",children:"우리 반 러시안 룰렛"}),_.jsx("a",{href:"/bgw/",className:"kid-text block mt-2 text-stone-300 underline",children:"게임 고르기"})]}),T&&_.jsxs("div",{className:"relative flex py-2 items-center mb-5",children:[_.jsx("div",{className:"flex-grow border-t border-white/10"}),_.jsx("span",{className:"kid-or flex-shrink-0 mx-3",children:"또는 새로 하기"}),_.jsx("div",{className:"flex-grow border-t border-white/10"})]}),_.jsx("p",{className:"kid-resume-caption mb-4",children:"다른 플레이어에게 보일 닉네임을 입력하세요."}),_.jsx("input",{type:"text",className:"kid-name-input w-full p-3 rounded-lg mb-4 text-center bg-zinc-900/90 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-red-600/70",placeholder:"이름 (예: 민수)",onKeyDown:g=>{g.key==="Enter"&&r(g.target.value)},onBlur:g=>{var P,C;(C=(P=g.relatedTarget)==null?void 0:P.closest)!=null&&C.call(P,".kid-resume-btn")||r(g.target.value)}}),_.jsx("p",{className:"kid-or text-center mt-1",children:"엔터 또는 입력란 밖을 누르면 저장됩니다."})]})]});if(j&&s&&(!l||l.code&&l.code!==s))return _.jsxs("div",{className:"nf-root nf-page-bg min-h-screen flex flex-col items-center justify-center p-4 text-stone-100",children:[xt,_.jsx("p",{className:"kid-resume-kicker",children:"이어가는 중…"})]});if(!s||!l)return _.jsxs("div",{className:"nf-root nf-page-bg min-h-screen flex flex-col items-center justify-center p-4 text-stone-100",children:[xt,_.jsxs("div",{className:"nf-panel w-full max-w-md rounded-xl p-5 sm:p-8",children:[_.jsx("div",{className:"nf-red-bar mb-6"}),_.jsx(cu,{offer:T,note:M,busy:j,onResume:()=>void Yn()}),_.jsxs("h2",{className:"nf-title text-3xl text-center text-white mb-6",children:["환영합니다, ",t,"님"]}),_.jsxs("div",{className:"space-y-6",children:[_.jsx("button",{onClick:jr,className:"nf-btn-primary w-full py-4 rounded-lg font-semibold text-white",children:"새 테이블 열기"}),_.jsxs("div",{className:"relative flex py-2 items-center",children:[_.jsx("div",{className:"flex-grow border-t border-white/10"}),_.jsx("span",{className:"flex-shrink-0 mx-4 text-stone-500 text-sm",children:"또는 입장"}),_.jsx("div",{className:"flex-grow border-t border-white/10"})]}),_.jsxs("div",{className:"flex gap-2",children:[_.jsx("input",{type:"text",value:a,onChange:g=>u(g.target.value),className:"flex-1 p-3 rounded-lg text-center font-mono text-xl uppercase bg-zinc-900/90 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-red-600/60",placeholder:"코드 4자",maxLength:4}),_.jsx("button",{onClick:Fs,className:"nf-btn-primary px-6 rounded-lg font-semibold text-white shrink-0",children:"입장"})]})]})]})]});if(l.status==="lobby"){const g=(Hr=l.players.find(P=>P.uid===n.uid))==null?void 0:Hr.isHost;return _.jsxs("div",{className:"nf-root nf-page-bg min-h-screen p-4 flex flex-col items-center text-stone-100",children:[xt,_.jsxs("div",{className:"nf-panel w-full max-w-3xl mt-6 rounded-xl overflow-hidden",children:[_.jsx("div",{className:"nf-red-bar"}),_.jsxs("div",{className:"p-6 flex flex-wrap justify-between items-center gap-4 border-b border-white/5",children:[_.jsx("h2",{className:"nf-title text-3xl text-white tracking-wide",children:"로비"}),_.jsx("div",{className:"px-5 py-2 rounded-lg font-mono text-xl tracking-[0.2em] border border-red-600/40 bg-black/40 text-red-100",children:l.code})]}),_.jsxs("div",{className:"p-6",children:[_.jsxs("h3",{className:"font-semibold text-stone-300 mb-3",children:["착석한 플레이어 (",l.players.length,"명)"]}),_.jsx("ul",{className:"flex flex-wrap gap-2 mb-4",children:l.players.map(P=>_.jsxs("li",{className:"bg-stone-900/70 border border-amber-900/40 px-3 py-2 rounded-lg flex items-center gap-2 text-sm",children:[P.isHost&&_.jsx("span",{className:"text-amber-400",children:"★"}),P.isAi&&_.jsx("span",{className:"text-sky-300",title:"초보 AI",children:"🤖"}),P.name,P.uid===n.uid&&_.jsx("span",{className:"text-stone-500",children:"(나)"})]},P.uid))}),g&&_.jsxs("div",{className:"flex flex-wrap gap-2 mb-8 justify-center sm:justify-start",children:[_.jsx("button",{type:"button",onClick:po,disabled:l.players.length>=Oo,className:"px-4 py-2 rounded-lg text-sm font-medium bg-sky-900/40 border border-sky-500/40 text-sky-100 hover:bg-sky-800/50 disabled:opacity-40 disabled:cursor-not-allowed",children:"초보 AI 추가"}),_.jsx("button",{type:"button",onClick:Us,className:"px-4 py-2 rounded-lg text-sm font-medium bg-stone-800/90 border border-stone-600 text-stone-300 hover:bg-stone-700",children:"AI 한 명 제거"})]}),!g&&_.jsx("div",{className:"mb-6"}),g?_.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[_.jsxs("button",{type:"button",onClick:()=>Fr("themind"),className:"text-left rounded-xl border border-red-600/40 transition hover:scale-[1.02] overflow-hidden flex flex-col sm:flex-row",style:{background:"linear-gradient(145deg, #1a0a0e 0%, #0a0608 100%)"},children:[_.jsxs("div",{className:"h-36 sm:w-44 sm:min-h-[140px] shrink-0 flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-red-900/40 px-2",style:{backgroundImage:"linear-gradient(180deg, rgba(229,9,20,0.12), transparent 60%), url(/bgw/mind-titan-hq.svg)",backgroundSize:"cover",backgroundPosition:"center bottom"},"aria-hidden":!0,children:[_.jsx("span",{className:"text-[9px] text-red-300/80 tracking-[0.2em] uppercase mb-2",children:"Titan HQ"}),_.jsxs("div",{className:"flex gap-1.5 items-end justify-center",children:[_.jsx("span",{className:"nf-title w-9 h-14 rounded-md shadow-lg text-2xl flex items-center justify-center -rotate-6 border-2 border-red-600/90 text-amber-200 bg-gradient-to-b from-zinc-900 to-black",children:"1"}),_.jsx("span",{className:"nf-title w-9 h-14 rounded-md shadow-lg text-2xl flex items-center justify-center translate-y-1 border-2 border-red-600/90 text-amber-200 bg-gradient-to-b from-zinc-900 to-black",children:"2"}),_.jsx("span",{className:"nf-title w-9 h-14 rounded-md shadow-lg text-2xl flex items-center justify-center rotate-6 border-2 border-red-600/90 text-amber-200 bg-gradient-to-b from-zinc-900 to-black",children:"3"})]})]}),_.jsxs("div",{className:"p-5 sm:p-6 flex flex-col justify-center",children:[_.jsx("h3",{className:"nf-title text-xl text-red-100 mb-2 tracking-wide",children:"침묵의 1to100"}),_.jsx("p",{className:"text-sm text-stone-300 leading-relaxed",children:"말 없이 1부터 순서대로. 2인은 레벨 12까지, 3인은 10, 4인 이상은 8까지. 레벨 클리어 시 생명·수리검이 보상으로 회복될 수 있습니다(상한 5/3)."})]})]}),_.jsxs("button",{type:"button",onClick:()=>Fr("uno"),className:"text-left rounded-xl border border-red-500/30 transition hover:scale-[1.02] overflow-hidden flex flex-col sm:flex-row",style:{background:"linear-gradient(145deg, #7f1d1d 0%, #450a0a 100%)"},children:[_.jsx("div",{className:"h-36 sm:w-44 sm:min-h-[140px] shrink-0 flex items-center justify-center border-b sm:border-b-0 sm:border-r border-red-500/25",style:{background:"radial-gradient(circle at 50% 30%, rgba(252,165,165,0.35), transparent 55%), linear-gradient(165deg, #991b1b 0%, #450a0a 100%)"},"aria-hidden":!0,children:_.jsxs("div",{className:"flex -space-x-3 rotate-[-8deg]",children:[_.jsx("span",{className:"w-10 h-14 rounded-md bg-red-600 shadow-lg border-2 border-white/30 flex items-center justify-center text-white font-black text-lg",children:"7"}),_.jsx("span",{className:"w-10 h-14 rounded-md bg-blue-600 shadow-lg border-2 border-white/30 flex items-center justify-center text-white font-black text-lg z-10",children:"4"}),_.jsx("span",{className:"w-10 h-14 rounded-md bg-emerald-600 shadow-lg border-2 border-white/30 flex items-center justify-center text-white font-black text-lg",children:"★"})]})}),_.jsxs("div",{className:"p-5 sm:p-6 flex flex-col justify-center",children:[_.jsx("h3",{className:"text-lg font-serif font-bold text-red-100 mb-2",children:"남은 카드 한 장!"}),_.jsx("p",{className:"text-sm text-red-200/90 leading-relaxed",children:"색·숫자 맞추기, 스킵·리버스·드로우, 와일드. 한 장 남으면 「한 장!」을 외치세요."})]})]})]}):_.jsx("div",{className:"text-center p-8 rounded-xl bg-stone-900/50 border border-stone-700 text-stone-400",children:"방장이 게임을 고르는 중입니다…"}),_.jsx("div",{className:"mt-8 text-center",children:_.jsx("button",{onClick:mo,className:"text-stone-500 hover:text-red-400 text-sm underline",children:"테이블 나가기"})})]})]})]})}if(l.status==="playing"&&l.game==="themind"){const g=l.gameState,P=Do(l.players.length),C=l.players.filter(U=>U.uid!==n.uid),V=g.playedCards||[],O=g.mindLevelPlayedLog,F=g.failureReveal,D=Date.now(),B=(g.mindWaitSignals||[]).filter(U=>D-(U.at||0)<d0),L=g.hands[n.uid]||[],q=(qe=l.players.find(U=>U.uid===n.uid))==null?void 0:qe.isHost,Q=new Set(g.shurikenVotes||[]),z=Q.has(n.uid),ie=l.players.every(U=>Q.has(U.uid));return _.jsxs("div",{className:"game-viewport mind-game nf-root flex flex-col text-stone-100 px-2 sm:px-3 relative sm:pb-0",style:Pn,children:[xt,_.jsx("div",{ref:I,className:"fixed inset-0 z-[85] pointer-events-none overflow-hidden","aria-hidden":!0}),(g.status==="level_cleared"||g.status==="won")&&_.jsx("div",{className:"fixed inset-0 z-[88] flex flex-col items-center justify-start landscape-short:justify-center pt-[6vh] landscape-short:pt-4 px-3 pointer-events-none",children:_.jsxs("div",{"data-mind-tick":js,className:"pointer-events-auto max-h-[min(78vh,640px)] w-full max-w-lg overflow-y-auto overscroll-contain rounded-2xl border border-amber-800/50 bg-black/80 backdrop-blur-md px-4 py-5 sm:px-6 shadow-[0_8px_48px_rgba(0,0,0,0.85)] text-center",children:[_.jsx("p",{className:"text-3xl sm:text-5xl font-black text-amber-200 font-serif tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]",children:g.status==="won"?"전체 클리어!":`레벨 ${g.level} 클리어!`}),_.jsx("p",{className:"mt-2 text-lg sm:text-2xl text-emerald-100 font-semibold",children:"축하합니다!"}),(O||V).length>0&&_.jsxs("div",{className:"mt-5 border-t border-amber-900/40 pt-4",children:[_.jsx("p",{className:"text-[10px] text-amber-200/90 uppercase tracking-widest mb-2",children:"이번 레벨에서 낸 카드 순서"}),_.jsx("div",{className:"flex flex-wrap justify-center gap-1.5 max-h-40 overflow-y-auto",children:(O||V).map((U,H)=>_.jsx("span",{className:"inline-flex items-center justify-center min-w-[2rem] px-1.5 py-1 rounded-lg border border-amber-700/50 bg-stone-900/80 text-amber-100 text-sm font-mono tabular-nums",children:U},`lvlog-${H}-${U}-${H}`))}),_.jsx("p",{className:"text-[9px] text-stone-500 mt-2",children:"다음 레벨을 누르기 전까지 이 목록을 유지합니다."})]})]})}),_.jsxs("div",{className:"mind-titan-header shrink-0 flex flex-col gap-2 landscape-short:gap-1.5 px-2 sm:px-3 py-2 landscape-short:py-1.5 rounded-xl backdrop-blur-sm",children:[_.jsxs("div",{className:"flex flex-wrap justify-between items-start gap-2",children:[_.jsxs("div",{className:"min-w-0 flex-1",children:[_.jsx("div",{className:"nf-title text-lg landscape-short:text-base sm:text-2xl text-red-100 tracking-wide drop-shadow-[0_0_12px_rgba(229,9,20,0.35)]",children:"침묵의 1to100"}),_.jsx("p",{className:"text-[9px] landscape-short:text-[8px] sm:text-xs text-red-300/70 tracking-widest mt-0.5 uppercase",children:"Titan HQ · 작전 테이블"})]}),_.jsxs("div",{className:"flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0 items-stretch sm:items-center max-sm:order-last z-10",children:[_.jsx("button",{type:"button",onClick:Zn,className:"min-h-[40px] landscape-short:min-h-[36px] landscape-short:py-1.5 landscape-short:text-xs px-3 sm:px-4 rounded-xl text-sm font-medium bg-stone-900/80 border border-red-800/50 text-red-200 hover:bg-red-950/50 active:scale-[0.99]",children:"게임 중 나가기 → AI가 이어감"}),_.jsx("button",{type:"button",onClick:()=>{if(!q){alert("방장만 테이블을 1레벨부터 다시 시작할 수 있습니다.");return}Be()},className:`min-h-[40px] landscape-short:min-h-[36px] landscape-short:py-1.5 landscape-short:text-xs px-3 sm:px-4 rounded-xl text-sm font-medium border active:scale-[0.99] whitespace-nowrap ${q?"border-amber-500/80 bg-amber-950/35 text-amber-100 hover:bg-amber-900/40":"border-stone-600 bg-stone-900/60 text-stone-400 cursor-pointer hover:bg-stone-800/80"}`,title:q?"1레벨부터 생명·수리검 초기화 후 재시작":"방장만 사용할 수 있습니다",children:"1레벨부터 다시하기"})]})]}),_.jsxs("div",{className:"flex flex-wrap gap-1.5 landscape-short:gap-1 sm:gap-3 text-[11px] landscape-short:text-[10px] sm:text-sm",children:[_.jsxs("span",{className:"px-2 landscape-short:px-1.5 py-1 landscape-short:py-0.5 rounded-lg bg-black/40 border border-red-900/50 text-stone-200",children:["레벨 ",_.jsx("strong",{className:"text-amber-300",children:g.level})," / ",P]}),_.jsxs("span",{className:"px-2 landscape-short:px-1.5 py-1 landscape-short:py-0.5 rounded-lg bg-black/40 border border-red-900/50 text-stone-200",children:["생명 ",g.lives>0?"❤️".repeat(g.lives):"—"]}),_.jsxs("span",{className:"px-2 landscape-short:px-1.5 py-1 landscape-short:py-0.5 rounded-lg bg-black/40 border border-red-900/50 text-stone-200",children:["수리검 ",g.shurikens??1]})]})]}),_.jsx("div",{className:"shrink-0 text-center my-2 landscape-short:my-1 px-1 text-sm landscape-short:text-xs text-amber-100/90 leading-snug drop-shadow-sm line-clamp-3 landscape-short:line-clamp-2",children:g.message}),F&&_.jsxs("div",{className:"shrink-0 mx-1 mb-2 rounded-xl border border-red-800/55 bg-red-950/25 px-2 py-2 sm:px-3 text-[11px] sm:text-xs text-stone-200",children:[_.jsxs("p",{className:"text-amber-300 font-semibold mb-1.5 text-center",children:["실패 원인 공개 — 낸 수 ",_.jsx("strong",{children:F.wrongCard})," 이하였던 카드(전원 패 기준)"]}),_.jsx("ul",{className:"space-y-1.5",children:l.players.map(U=>{const H=F.byUid[U.uid]||[];return _.jsxs("li",{className:"flex flex-wrap gap-1 items-baseline justify-center sm:justify-start",children:[_.jsx("span",{className:"text-stone-400 shrink-0 w-24 text-right sm:w-28",children:U.name}),_.jsx("span",{className:"text-stone-500",children:":"}),H.length>0?H.map((J,te)=>_.jsx("span",{className:"inline-flex font-mono tabular-nums px-1 py-0.5 rounded bg-black/50 border border-red-900/40 text-amber-100",children:J},`${U.uid}-fr-${J}-${te}`)):_.jsx("span",{className:"text-stone-500",children:"—"})]},U.uid)})})]}),_.jsxs("div",{className:"flex-1 min-h-0 flex flex-col landscape-short:flex-row landscape-short:gap-2 overflow-hidden",children:[_.jsxs("div",{className:"flex-1 min-h-0 flex flex-col items-center justify-center overflow-y-auto landscape-short:overflow-hidden py-1 landscape-short:py-0",children:[_.jsxs("div",{className:"mind-titan-play-zone relative w-full max-w-md landscape-short:max-w-sm sm:max-w-lg min-h-[12rem] landscape-short:min-h-[10rem] flex flex-col items-center justify-center px-2 landscape-short:mb-0 mb-2",children:[V.length>0?_.jsx("span",{className:"mind-titan-stack-num nf-title text-5xl landscape-short:text-4xl sm:text-7xl text-amber-100 relative z-[1]",children:V[V.length-1]}):_.jsxs("span",{className:"text-center text-xs landscape-short:text-[11px] sm:text-sm text-stone-400 px-2 leading-relaxed relative z-[1]",children:["본부 작전 구역",_.jsx("br",{}),_.jsx("span",{className:"text-[10px] text-red-400/60",children:"카드가 쌓이면 숫자가 표시됩니다"})]}),V.length>0&&_.jsxs("div",{className:"mt-3 w-full max-w-sm sm:max-w-md px-1 z-[1]",children:[_.jsx("p",{className:"text-[9px] text-stone-500 text-center mb-1",children:"낸 카드 순서 (앞에서부터)"}),_.jsx("div",{className:"flex flex-wrap justify-center gap-1 max-h-24 overflow-y-auto overscroll-contain py-0.5",children:V.map((U,H)=>_.jsx("span",{className:"inline-flex items-center justify-center min-w-[1.65rem] px-1 py-0.5 rounded border border-amber-800/45 bg-black/55 text-amber-100 text-[11px] sm:text-xs font-mono tabular-nums shadow-sm",children:U},`played-${H}-${U}`))})]}),_.jsxs("span",{className:"mt-2 text-amber-200/75 text-[10px] landscape-short:text-[9px] tracking-wide",children:["총 ",V.length,"장",V.length>0&&_.jsx("span",{className:"text-stone-500 ml-1",children:"· 맨 위 숫자가 마지막으로 낸 카드"})]})]}),g.status==="playing"&&(g.shurikens??1)>0&&_.jsxs("div",{className:"mt-4 landscape-short:mt-2 landscape-tight:mt-1 flex flex-col items-center gap-1 landscape-short:gap-0.5 shrink-0",children:[_.jsxs("p",{className:"text-[10px] landscape-short:text-[9px] text-stone-300 text-center max-w-sm landscape-short:max-w-[14rem] px-1",children:["수리검: 모두 동의하면 각자 패에서 ",_.jsx("strong",{className:"text-amber-300",children:"가장 낮은 숫자 1장"}),"을 버립니다."]}),_.jsx("button",{type:"button",onClick:()=>void er(),disabled:z,className:`px-4 landscape-short:px-3 py-1.5 landscape-short:py-1 rounded-full text-xs landscape-short:text-[11px] font-semibold border ${z?"opacity-50 border-stone-600":"border-red-600/70 bg-red-950/50 hover:bg-red-900/55 text-amber-100"}`,children:z?"동의함":"수리검 사용에 동의"}),_.jsxs("span",{className:"text-[10px] text-stone-400",children:["동의 ",Q.size,"/",l.players.length,ie&&(g.shurikens??1)>0&&" → 자동 실행"]}),_.jsx("p",{className:"text-[9px] text-stone-500 text-center px-1",children:"✓ 동의 · ○ 미동의(아직 누르지 않음)"}),_.jsx("ul",{className:"mt-0.5 flex flex-wrap justify-center gap-x-2 gap-y-0.5 max-w-md text-[10px] text-stone-300 list-none p-0 m-0","aria-label":"수리검 동의 현황",children:l.players.map(U=>_.jsxs("li",{className:"whitespace-nowrap",children:[_.jsx("span",{className:Q.has(U.uid)?"text-emerald-400":"text-amber-600/80",title:Q.has(U.uid)?"동의":"미동의(대기)",children:Q.has(U.uid)?"✓":"○"})," ",_.jsx("span",{className:Q.has(U.uid)?"text-stone-200":"text-stone-500",children:U.name})]},U.uid))})]}),g.status==="level_cleared"&&q&&_.jsx("button",{type:"button",onClick:$s,className:"mt-4 landscape-short:mt-2 px-6 landscape-short:py-2 py-3 rounded-full text-sm font-bold text-stone-900 shrink-0",style:{background:"linear-gradient(180deg, #86efac 0%, #22c55e 100%)"},children:"다음 레벨"}),(g.status==="gameover"||g.status==="won")&&q&&_.jsx("button",{type:"button",onClick:kn,className:"mt-4 landscape-short:mt-2 px-6 py-2 rounded-full text-sm font-bold bg-stone-200 text-stone-900 shrink-0",children:"로비로"})]}),_.jsxs("div",{className:"flex flex-col shrink-0 landscape-short:flex-1 landscape-short:min-h-0 landscape-short:min-w-0 landscape-short:max-w-[50%] w-full overflow-hidden gap-2 landscape-short:gap-1",children:[_.jsx("div",{"data-mind-tick":js,className:"flex justify-center gap-2 landscape-short:gap-1 mb-1 landscape-short:mb-0 flex-wrap landscape-short:flex-nowrap landscape-short:overflow-x-auto landscape-short:justify-start landscape-short:pb-1 shrink-0",children:C.map(U=>{var J;const H=B.filter(te=>te.uid===U.uid).sort((te,oe)=>te.at-oe.at);return _.jsxs("div",{className:"mind-titan-opponent text-[10px] landscape-short:text-[9px] text-center px-2 landscape-short:px-1.5 py-1 landscape-short:py-0.5 rounded-lg shrink-0 relative flex flex-col items-center gap-0.5 min-w-[4.5rem]",children:[_.jsx("div",{className:"absolute bottom-full left-1/2 z-30 mb-0.5 flex w-max max-w-[10rem] -translate-x-1/2 flex-col items-center gap-0.5 pointer-events-none",children:H.map((te,oe)=>_.jsx("div",{className:"mind-wait-bubble",style:{zIndex:20+oe},title:"잠깐 기다려 달라는 신호",children:"잠깐~"},te.id))}),_.jsxs("div",{className:"text-amber-100/90 flex items-center justify-center gap-1",children:[U.isAi&&_.jsx("span",{title:"AI",children:"🤖"}),_.jsx("span",{className:"max-w-[4.5rem] truncate",children:U.name})]}),_.jsxs("div",{children:["남은 ",((J=g.hands[U.uid])==null?void 0:J.length)??0]})]},U.uid)})}),_.jsxs("div",{className:"rounded-t-2xl landscape-short:rounded-lg border-t border-red-900/40 p-2 landscape-short:p-1.5 sm:p-4 bg-black/50 backdrop-blur-md flex-1 landscape-short:min-h-0 flex flex-col min-h-0",children:[_.jsx("p",{className:"text-center text-amber-200/75 text-[10px] landscape-short:text-[9px] sm:text-xs mb-2 landscape-short:mb-1 px-1 shrink-0 landscape-short:hidden sm:block",children:"내 패 — 전체 중 지금 낼 수 있는 건 가장 작은 수뿐입니다 (말·신호 금지)."}),_.jsx("p",{className:"text-center text-amber-200/70 text-[9px] mb-1 px-1 shrink-0 landscape-short:block hidden",children:"가장 작은 수만 낼 수 있음 · 말·신호 금지"}),_.jsxs("div",{className:"relative flex flex-wrap items-center justify-center gap-2 mb-2 shrink-0",children:[_.jsx("button",{type:"button",onClick:()=>void Ur(),disabled:g.status!=="playing",className:"px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold border border-sky-600/70 bg-sky-950/50 text-sky-100 hover:bg-sky-900/50 disabled:opacity-40 disabled:cursor-not-allowed",title:"다른 사람에게 잠깐 기다려 달라고 말풍선을 띄웁니다(여러 명 동시 가능)",children:"잠깐~"}),_.jsx("div",{className:"absolute bottom-full left-1/2 z-30 mb-1 flex w-max max-w-[min(90vw,14rem)] -translate-x-1/2 flex-col items-center gap-0.5 pointer-events-none",children:B.filter(U=>U.uid===n.uid).sort((U,H)=>U.at-H.at).map((U,H)=>_.jsx("div",{className:"mind-wait-bubble mind-wait-bubble-self",style:{zIndex:20+H},children:"잠깐~"},U.id))})]}),_.jsxs("div",{className:"flex flex-wrap justify-center gap-1.5 landscape-short:gap-1 sm:gap-3 flex-1 min-h-0 overflow-y-auto overscroll-contain pb-1 content-start",children:[L.map((U,H)=>_.jsx("button",{type:"button",onClick:()=>Bs(U),disabled:g.status!=="playing",className:"mind-titan-card min-w-[2.75rem] w-[18vw] landscape-short:w-[14vw] max-w-[3.75rem] landscape-short:max-w-[3.25rem] h-16 landscape-short:h-14 sm:w-[4.5rem] sm:h-32 rounded-lg landscape-short:rounded-md sm:rounded-xl flex items-center justify-center text-xl landscape-short:text-lg sm:text-4xl transition active:scale-95 sm:hover:-translate-y-1 disabled:opacity-40 disabled:hover:translate-y-0 touch-manipulation z-0",children:U},`${U}-${H}`)),L.length===0&&_.jsx("span",{className:"text-amber-200/50 h-16 landscape-short:h-14 flex items-center text-xs",children:"이 레벨에서 패가 없습니다."})]})]})]})]})]})}if(l.status==="playing"&&l.game==="uno"){const g=l.gameState,P=g.hands[n.uid]||[],C=(Gr=l.players.find(L=>L.uid===n.uid))==null?void 0:Gr.isHost,V=((tn=l.players[g.turnIndex])==null?void 0:tn.uid)===n.uid,O=g.discardPile[g.discardPile.length-1],F={red:"빨강",blue:"파랑",green:"초록",yellow:"노랑"},D=L=>{let q=L.value;return L.value==="skip"&&(q="✕"),L.value==="reverse"&&(q="⇄"),L.value==="draw2"&&(q="+2"),L.value==="wild"&&(q="★"),L.value==="wild4"&&(q="+4"),q},B=L=>{const q="rounded-xl flex flex-col items-center justify-center text-white font-black shadow-lg border-2 border-white/25 transition-transform ",Q="w-14 h-20 sm:w-[4.75rem] sm:h-[7rem] text-lg sm:text-2xl ",z={red:"bg-red-600 ",blue:"bg-blue-600 ",green:"bg-emerald-600 ",yellow:"bg-yellow-400 text-stone-900 border-stone-800/20 ",black:"bg-gradient-to-br from-gray-800 to-gray-950 "};return q+Q+(z[L.color]||z.black)};return _.jsxs("div",{className:`game-viewport uno-game nf-root flex flex-col px-2 pt-1 landscape-short:pt-0.5 sm:px-4 sm:pt-2 text-stone-100 ${b?`uno-screen-shake-${b}`:""}`,style:Pn,children:[xt,It&&_.jsx("div",{className:"uno-battle-banner pointer-events-none fixed top-10 landscape-short:top-8 sm:top-14 left-1/2 z-[90] max-w-[min(94vw,26rem)] -translate-x-1/2 rounded-xl border border-amber-400/45 bg-gradient-to-b from-zinc-900/98 to-black/92 px-3 landscape-short:px-2 py-2 landscape-short:py-1.5 text-center text-xs landscape-short:text-[11px] sm:text-sm font-bold leading-snug text-amber-100 shadow-[0_8px_40px_rgba(0,0,0,0.85),0_0_24px_rgba(251,191,36,0.15)]",role:"status",children:It}),_.jsx("div",{className:"shrink-0 nf-red-bar mb-2 landscape-short:mb-1 max-w-xs opacity-80"}),_.jsxs("div",{className:"shrink-0 flex flex-col landscape-short:flex-row landscape-short:items-center landscape-short:justify-between gap-1 landscape-short:gap-2 mb-2 landscape-short:mb-1",children:[_.jsxs("div",{className:"flex flex-wrap items-center gap-1 landscape-short:gap-2",children:[_.jsx("div",{className:"nf-title text-[11px] landscape-short:text-[10px] sm:text-lg text-white tracking-wide pr-1 leading-tight max-w-[min(52vw,11rem)] sm:max-w-none",children:"남은 카드 한 장!"}),_.jsxs("div",{className:"text-[10px] landscape-short:text-[10px] sm:text-sm px-2 landscape-short:py-1 py-1.5 rounded-lg bg-black/45 border border-white/10",children:["방향: ",g.direction===1?"시계 →":"반시계 ←"]}),C&&_.jsx("button",{type:"button",onClick:kn,className:"text-[10px] landscape-short:text-[10px] px-2 py-1.5 rounded-lg border border-stone-600 text-stone-400 hover:text-amber-200 min-h-0 min-w-0",children:"방장: 로비로"})]}),_.jsx("button",{type:"button",onClick:Zn,className:"min-h-[38px] landscape-short:min-h-[32px] landscape-short:text-xs landscape-short:py-1.5 px-3 rounded-xl text-sm font-medium bg-stone-900/80 border border-red-800/50 text-red-200 hover:bg-red-950/50 active:scale-[0.99] w-full landscape-short:w-auto sm:max-w-xs",children:"게임 중 나가기 → AI가 이어감"})]}),_.jsx("div",{className:`shrink-0 mb-1.5 landscape-short:mb-1 h-1 landscape-short:h-0.5 rounded-full overflow-hidden mx-1 ${g.direction===1?"uno-dir-flow":"uno-dir-flow uno-dir-flow-ccw"}`,title:g.direction===1?"턴 진행: 시계 방향":"턴 진행: 반시계 방향","aria-hidden":!0}),_.jsxs("div",{className:"flex-1 min-h-0 flex flex-col overflow-hidden",children:[_.jsxs("div",{className:"flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-2 landscape-short:space-y-1.5 px-0.5 pb-1",children:[_.jsx("div",{className:"flex justify-center gap-1.5 landscape-short:gap-1 mb-0 overflow-x-auto pb-1 -mx-0.5 px-0.5 shrink-0",children:l.players.map((L,q)=>{var Q,z,ie;return _.jsxs("div",{className:`relative flex-shrink-0 px-3 py-2 rounded-xl text-center min-w-[5.5rem] border transition-[transform,box-shadow] duration-200 ${q===g.turnIndex?"border-red-500 bg-red-600/25 text-red-100 scale-105 shadow-[0_0_20px_rgba(229,9,20,0.25)]":"border-white/10 bg-black/30 text-stone-300"} ${(y==null?void 0:y.from)===q?"uno-player-battle-from z-[2]":""} ${(y==null?void 0:y.to)===q?"uno-player-battle-to z-[2]":""} ${Mr===q?"uno-turn-whoosh z-[2]":""}`,children:[_.jsxs("div",{className:"text-xs font-semibold truncate max-w-[6rem] flex items-center justify-center gap-1",children:[L.isAi&&_.jsx("span",{title:"AI",children:"🤖"}),_.jsx("span",{children:L.name})]}),_.jsxs("div",{className:"text-[11px] opacity-90",children:[(Q=g.hands[L.uid])==null?void 0:Q.length,"장"]}),L.uid!==n.uid&&((z=g.hands[L.uid])==null?void 0:z.length)===1&&!((ie=g.unoDeclared)!=null&&ie[L.uid])&&_.jsx("button",{type:"button",className:"mt-1 text-[10px] text-red-300 underline",onClick:()=>qs(L.uid),children:"한 장 도전"})]},L.uid)})}),g.status==="playing"&&we&&_.jsx("div",{className:"uno-hint-pop mx-auto mb-2 landscape-short:mb-1 max-w-lg rounded-lg px-3 landscape-short:px-2 py-2 landscape-short:py-1.5 text-center shadow-lg",children:_.jsx("p",{className:"text-xs landscape-short:text-[11px] sm:text-sm font-semibold leading-snug text-white",children:we.message})}),g.needsInitialWildColor&&((nn=l.players[g.turnIndex])==null?void 0:nn.uid)===n.uid&&_.jsxs("div",{className:`mb-2 landscape-short:mb-1 p-3 landscape-short:p-2 rounded-xl bg-black/55 border text-center ${(we==null?void 0:we.highlight)==="colors"?"hint-ring border-red-500/60":"border-white/10"}`,children:[_.jsx("p",{className:"text-xs landscape-short:text-[11px] sm:text-sm text-stone-100 mb-2 landscape-short:mb-1",children:"첫 카드가 와일드입니다. 시작 색을 고르세요."}),_.jsx("div",{className:"flex flex-wrap justify-center gap-2 landscape-short:gap-1.5",children:pr.map(L=>_.jsx("button",{type:"button",onClick:()=>$e(L),className:`w-14 h-14 landscape-short:w-11 landscape-short:h-11 sm:w-16 sm:h-16 rounded-xl border-2 border-white/30 ${L==="red"?"bg-red-600":L==="blue"?"bg-blue-600":L==="green"?"bg-emerald-600":"bg-yellow-400"}`,"aria-label":F[L]},L))})]}),_.jsx("div",{className:"text-center text-[11px] landscape-short:text-[10px] sm:text-sm text-stone-300/95 mb-2 landscape-short:mb-1 px-1 line-clamp-2 shrink-0",children:g.message}),_.jsxs("div",{className:"flex flex-col landscape-short:flex-row items-center justify-center gap-4 landscape-short:gap-6 sm:gap-8 mb-2 landscape-short:mb-1 shrink-0",children:[_.jsxs("div",{className:`flex flex-col items-center ${(we==null?void 0:we.highlight)==="deck"?"hint-ring p-1.5 landscape-short:p-1 rounded-2xl":""}`,children:[_.jsx("button",{type:"button",onClick:()=>zs(),disabled:!V||g.status!=="playing"||g.needsInitialWildColor||!!g.pendingWild4,className:"w-[5rem] h-[7.5rem] landscape-short:w-[4.25rem] landscape-short:h-28 sm:w-24 sm:h-36 rounded-xl border-4 border-white flex flex-col items-center justify-center shadow-xl transition active:scale-95 sm:hover:scale-105 disabled:opacity-40 touch-manipulation min-h-0",style:{background:"linear-gradient(145deg, #dc2626 0%, #991b1b 100%)"},children:_.jsx("span",{className:"text-amber-200 font-black text-sm landscape-short:text-xs sm:text-lg -rotate-12 leading-tight text-center px-0.5",style:{fontFamily:"Georgia, serif"},children:"덱"})}),_.jsx("span",{className:"text-[10px] landscape-short:text-[9px] text-stone-400 mt-1 landscape-short:mt-0.5",children:"덱에서 뽑기"})]}),_.jsxs("div",{className:"flex flex-col items-center relative pt-8 landscape-short:pt-6",children:[_.jsxs("div",{className:"absolute -top-1 landscape-short:-top-0 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] landscape-short:text-[9px] font-semibold bg-black/70 px-2 py-0.5 rounded-full border border-red-900/50 text-red-100/95",children:["현재 색: ",F[g.currentColor]||g.currentColor]}),_.jsx("div",{className:B(O)+" pointer-events-none uno-discard-slam landscape-short:scale-95",children:_.jsx("span",{children:D(O)})},An),_.jsx("span",{className:"mt-1 landscape-short:mt-0.5 text-[9px] landscape-short:text-[8px] uppercase tracking-[0.15em] text-amber-200/70",children:"플레이 존"})]})]}),g.pendingWild4&&g.pendingWild4.targetUid===n.uid&&_.jsxs("div",{className:`flex flex-col sm:flex-row justify-center items-center gap-2 landscape-short:gap-1.5 mb-1 p-3 landscape-short:p-2 rounded-xl bg-zinc-950/80 border ${(we==null?void 0:we.highlight)==="wild4"?"hint-ring border-red-500/70":"border-red-900/40"}`,children:[_.jsx("p",{className:"text-xs landscape-short:text-[10px] sm:text-sm text-amber-100 text-center",children:"Wild +4 — 4장을 받거나, 상대가 블러프였는지 도전하세요."}),_.jsxs("div",{className:"flex gap-2 landscape-short:gap-1",children:[_.jsx("button",{type:"button",onClick:()=>Br(),className:"px-3 landscape-short:px-2 py-1.5 landscape-short:text-xs rounded-lg bg-emerald-700 hover:bg-emerald-600 text-sm font-semibold",children:"4장 받기"}),_.jsx("button",{type:"button",onClick:()=>Ws(),className:"px-3 landscape-short:px-2 py-1.5 landscape-short:text-xs rounded-lg bg-red-800 hover:bg-red-700 text-sm font-semibold",children:"도전"})]})]})]}),_.jsxs("div",{className:"shrink-0 rounded-t-2xl border-t border-white/10 p-2 landscape-short:p-1.5 sm:p-4 bg-black/50 backdrop-blur-sm flex flex-col min-h-0 max-h-[min(46vh,320px)] landscape-short:max-h-[40vh]",children:[_.jsxs("div",{className:"flex justify-between items-center mb-3 flex-wrap gap-2",children:[_.jsxs("span",{className:"text-sm font-semibold text-stone-100",children:["내 패 (",P.length,"장)"]}),V&&_.jsx("span",{className:"text-red-400 text-sm font-semibold animate-pulse",children:"내 차례"})]}),P.length===1&&!((Gs=g.unoDeclared)!=null&&Gs[n.uid])&&_.jsx("div",{className:`mb-3 flex justify-center ${(we==null?void 0:we.highlight)==="uno"?"hint-ring rounded-full p-1":""}`,children:_.jsx("button",{type:"button",onClick:()=>Cn(),className:"px-6 py-2 rounded-full font-bold text-stone-900 animate-pulse",style:{background:"linear-gradient(180deg, #fde047 0%, #eab308 100%)"},children:"한 장!"})}),((Ks=g.drawPhase)==null?void 0:Ks.uid)===n.uid&&_.jsx("div",{className:`mb-3 flex justify-center gap-3 ${(we==null?void 0:we.highlight)==="pass"?"hint-ring rounded-xl py-1 px-2":""}`,children:_.jsx("button",{type:"button",onClick:()=>Yt(),className:"px-4 py-2 rounded-lg bg-zinc-700 text-sm hover:bg-zinc-600 text-white",children:"턴 넘기기 (뽑은 카드 안 냄)"})}),_.jsx("div",{className:"flex flex-1 min-h-[3.5rem] landscape-short:min-h-[3rem] overflow-x-auto overflow-y-hidden pb-1 gap-1.5 landscape-short:gap-1 px-0.5 overscroll-x-contain touch-pan-x items-center",children:P.map((L,q)=>{const Q=V&&!g.pendingWild4&&!g.needsInitialWildColor&&Tr(L,O,g.currentColor)&&(!g.drawPhase||g.drawPhase.uid===n.uid&&q===g.drawPhase.cardIndex),z=!Q&&V,ie=(we==null?void 0:we.highlight)==="hand"&&(we.cardIndices||[]).includes(q)&&Q;return _.jsx("button",{type:"button",onClick:()=>Xt(q),disabled:!Q||g.status!=="playing",className:`flex-shrink-0 touch-manipulation ${B(L)} ${z?"opacity-45":""} ${Q?"sm:hover:-translate-y-2 active:scale-95 cursor-pointer":"cursor-not-allowed"} ${ie?"hint-ring":""}`,children:D(L)},`${L.id}-${q}`)})})]})]}),le&&_.jsx("div",{className:"fixed inset-0 bg-black/85 flex items-center justify-center z-50 p-4",children:_.jsxs("div",{className:`nf-panel p-6 rounded-xl text-center max-w-sm w-full ${(we==null?void 0:we.highlight)==="wildModal"?"hint-ring border-red-600/50":""}`,children:[_.jsx("h3",{className:"nf-title text-xl text-white mb-4 tracking-wide",children:"와일드 색 선택"}),_.jsx("div",{className:"grid grid-cols-2 gap-3",children:pr.map(L=>_.jsx("button",{type:"button",onClick:()=>Xt(le.cardIndex,L),className:`h-24 rounded-xl border-2 border-white/20 ${L==="red"?"bg-red-600":L==="blue"?"bg-blue-600":L==="green"?"bg-emerald-600":"bg-yellow-400"}`},L))}),_.jsx("button",{type:"button",onClick:()=>ve(null),className:"mt-5 text-stone-500 text-sm underline",children:"취소"})]})}),g.status==="gameover"&&_.jsxs("div",{className:"fixed inset-0 bg-black/90 flex flex-col items-center justify-center z-50 text-center p-6",children:[_.jsx("h2",{className:"text-3xl font-serif text-amber-200 mb-3",children:"게임 종료"}),_.jsx("p",{className:"text-lg text-stone-300 mb-8",children:g.message}),C&&_.jsx("button",{type:"button",onClick:kn,className:"px-8 py-3 rounded-full font-bold bg-amber-100 text-stone-900",children:"로비로 돌아가기"})]})]})}return _.jsxs("div",{className:"nf-root nf-page-bg min-h-screen flex flex-col items-center justify-center px-4 text-stone-400",children:[xt,_.jsx("p",{className:"text-center text-stone-300",children:"오류가 났습니다. 새로고침 해 주세요."})]})}export{E0 as default};
