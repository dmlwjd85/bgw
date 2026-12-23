import { kinds } from './simulation.js';
import { skin, stride, vertices, indices } from './body.js';

const screen = `out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;

const fishVertex = `layout(location=0) in vec3 position;
layout(location=1) in vec2 tex;
layout(location=2) in vec3 normal;
uniform vec2 view;
uniform float depth,shadow;
out vec2 uv;out vec3 N;out vec2 world;
void main(){
 uv=tex; N=normal;
 vec2 p=position.xy+position.z*vec2(-.06,-.15);
 p+=shadow*(1.-depth*.72)*vec2(.014,.03)*min(view.x,view.y);
 world=p/view;
 gl_Position=vec4(world*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;

const fishPixel = `uniform sampler2D art;
uniform float depth,shadow,time,fade;
uniform vec2 bounds;
uniform float extra;
in vec2 uv; in vec3 N; in vec2 world;
out vec4 outColor;
void main(){
 float x=uv.x*1024.;
 float top=bounds.x,bottom=bounds.y;
 if(extra<.5){
 if(top>790. && top<1100.){
  float edge=mix(1039.,1065.,smoothstep(254.,304.,x));
  if(top>1000.)top=edge;else bottom=edge;
 }
 if(top>1250.&&x>236.&&x<276.)top=1290.;
 if(top>500.&&top<600.&&x>266.)bottom=786.;
 }
 if(uv.y*1536.<top||uv.y*1536.>bottom)discard;
 vec4 c=texture(art,uv,shadow*3.85-.44);
 if(c.a<.016)discard;
 if(shadow>.5){outColor=vec4(0.,.039,.048,c.a*.56*fade);return;}
 vec3 n=normalize(N);
 vec3 light=normalize(vec3(-.35,-.43,1.));
 vec3 halfDir=normalize(light+vec3(.0,.0,1.));
 float sheen=pow(max(.0,dot(n,halfDir)),34.);
 float caustic=sin(world.y*51.+time*1.2+sin(world.x*29.-time))+sin(world.x*53.+time*.86);
 vec3 pigment=max((c.rgb-.34)*1.18+.34,vec3(0.));
 float ray=.5+.5*sin(atan(uv.y-(bounds.x+bounds.y)/3072.,uv.x-.78)*58.);
 float fin=smoothstep(.0,.42,n.z);
 vec3 rgb=pigment*(.59+.52*max(.0,dot(n,light))+.078*caustic);
 rgb+=vec3(.21,.20,.16)*(1.-fin)*ray;

 rgb+=sheen*vec3(.29,.254,.21)*(.55+.45*sin(world.x*73.+time*1.7));
 rgb=mix(rgb*vec3(1.-depth*.29,1.,1.),vec3(.015,.28,.29),depth*.25);
 outColor=vec4(rgb,c.a*fade*(.51+.12*ray+fin*(.49-.12*ray)));
}`;

const waterPixel = `uniform sampler2D scene,gradient;
uniform float time,scale;
in vec2 uv;
out vec4 result;
void main(){
 vec2 slope=texture(gradient,uv).rg-vec2(128./255.);
 vec2 p=uv*vec2(1.,scale);
 vec2 sw=sin(p*20.+time*.56+sin(p.yx*17.-time*.73));
 vec2 breeze=.00053*sw+.00029*sin(p.yx*43.+sw+time*.87);
 vec2 disp=(slope*.038+breeze)*vec2(1.,1./scale);
 vec3 col=texture(scene,(uv+disp)*vec2(1.,-1.)+vec2(0.,1.)).rgb;
 float glint=dot(slope,vec2(-.72,-.69));
 col+=vec3(.55,.87,.91)*(glint*.74+pow(max(0.,glint*2.7),3.));
 col+=.017*max(0.,sw.x+sw.y)*vec3(.42,.87,.96);
 result=vec4(col,1.);
}`;
const bedPixel = `uniform sampler2D art;
uniform float aspect;
in vec2 uv;out vec4 result;
void main(){
 vec2 p=aspect<1.?1.-uv.yx:uv;
 float ratio=max(aspect,1./aspect)/1.777;
 p.y=(p.y-.5)/clamp(ratio,1.,1.07)+.5;
 result=texture(art,p);
}`;
const moteVertex = `layout(location=0) in vec4 datum;
uniform float ratio; uniform vec2 view;
out float opacity;
void main(){
 gl_Position=vec4(datum.xy/view*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
 gl_PointSize=ratio*datum.z;
 opacity=datum.w;
}`;
const motePixel = `in float opacity;out vec4 c;
void main(){
 vec2 d=gl_PointCoord*2.-1.;
 float r=length(d);
 if(opacity<0.){
   float light=max(0.,1.-length(d+vec2(.27,.26)));
   c=vec4(vec3(.39,.16,.033)+light*vec3(.85,.73,.32),-opacity*(1.-smoothstep(.59,.99,r)));
 }else c=vec4(.92,1.,.89,opacity*max(0.,1.-r));
}`;

export function renderer(gl, bed, sheets) {
  const { canvas } = gl;
  function program(vs, fs) {
    const id = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, '#version 300 es\nprecision highp float;\n' + src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(id, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(id));
    const loc = {};
    for (let i = 0; i < gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(id, i);
      loc[name] = gl.getUniformLocation(id, name);
    }
    return { id, ...loc };
  }
  const base = program(screen, bedPixel),
    fish = program(fishVertex, fishPixel),
    water = program(screen, waterPixel),
    dots = program(moteVertex, motePixel);
  const target = gl.createFramebuffer(),
    T = gl.TEXTURE_2D;
  function texture(image) {
    const id = gl.createTexture();
    gl.bindTexture(T, id);
    gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, image ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (image) {
      gl.texImage2D(T, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(T);
    }
    return id;
  }
  const floor = texture(bed),
    textures = sheets.map(texture),
    scene = texture(),
    gradient = texture();
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  function mesh(sizes, components) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    let offset = 0;
    sizes.forEach((s, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, s, gl.FLOAT, false, components * 4, offset);
      offset += s * 4;
    });
    return { vao, buffer };
  }
  const bodies = mesh([3, 2, 3], stride);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  const particles = mesh([4], 4);
  const points = new Float32Array(220 * 4);
  let width, height, field;
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(water.id);
  gl.uniform1i(water.gradient, 1);
  return (pond, surface, theme) => {
    const { w, h, time, food } = pond;
    if (width !== canvas.width || height !== canvas.height) {
      width = canvas.width;
      height = canvas.height;
      gl.viewport(0, 0, width, height);
      gl.bindTexture(T, scene);
      gl.texImage2D(T, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, T, scene, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.bindVertexArray(null);
    gl.useProgram(base.id);
    gl.uniform1f(base.aspect, theme instanceof HTMLCanvasElement ? 1 : w / h);
    gl.bindTexture(T, floor);
    if (theme !== bed) {
      bed = theme;
      gl.texImage2D(T, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bed);
      gl.generateMipmap(T);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND);
    gl.bindVertexArray(bodies.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, bodies.buffer);
    gl.useProgram(fish.id);
    gl.uniform2f(fish.view, w, h);
    gl.uniform1f(fish.time, time);
    for (const f of pond.fish) {
      const k = kinds[f.type];
      gl.bindTexture(T, textures[k.sheet ?? 0]);
      gl.uniform1f(fish.extra, k.sheet ?? 0);
      skin(f);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STREAM_DRAW);
      gl.uniform1f(fish.depth, f.depth);
      gl.uniform1f(fish.fade, Math.min(1, f.age * 4));
      gl.uniform2f(fish.bounds, k.top, k.bottom);
      for (let pass = 1; pass >= 0; pass--) {
        gl.uniform1f(fish.shadow, pass);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      }
    }
    gl.bindVertexArray(particles.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, particles.buffer);
    gl.useProgram(dots.id);
    gl.uniform2f(dots.view, w, h);
    gl.uniform1f(dots.ratio, width / w);
    let n = 0;
    for (let i = 1; i <= 110; i++) {
      points[n++] = ((i * 0.61803) % 1) * w + Math.sin(i + time * 0.22) * 12;
      points[n++] = ((i * 0.1398 + time * 0.004) % 1) * h;
      points[n++] = 1.5 + (i % 5);
      points[n++] = 0.32 * Math.pow(0.5 + 0.5 * Math.sin(time * 0.9 + i), 4);
    }
    for (const p of food) {
      points[n++] = p.x;
      points[n++] = p.y;
      points[n++] = Math.max(7, pond.unit * 0.0065);
      points[n++] = -Math.min(1, 23 - p.age);
    }
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STREAM_DRAW);
    gl.drawArrays(gl.POINTS, 0, n / 4);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(water.id);
    gl.bindVertexArray(null);
    gl.uniform1f(water.time, time);
    gl.uniform1f(water.scale, h / w);
    gl.bindTexture(T, scene);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(T, gradient);
    if (field !== surface) {
      field = surface;
      gl.texImage2D(T, 0, gl.RG8, field.cols, field.rows, 0, gl.RG, gl.UNSIGNED_BYTE, field.slope);
    } else if (surface.life > 0 || surface.dirty) {
      gl.texSubImage2D(T, 0, 0, 0, field.cols, field.rows, gl.RG, gl.UNSIGNED_BYTE, field.slope);
    }
    surface.dirty = surface.life > 0;
    gl.activeTexture(gl.TEXTURE0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
