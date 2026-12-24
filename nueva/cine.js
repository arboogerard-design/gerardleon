/* cine.js · la cámara entra en cada escena usando su mapa de profundidad. WebGL a pelo, sin librerías. */
(function () {
  'use strict';
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `
precision highp float;
varying vec2 v;
uniform sampler2D A,Az,B,Bz;
uniform vec2 res;
uniform vec4 fa,fb;      // ventana de la foto: ancho, alto, centro x, centro y
uniform vec4 ca,cb;      // cámara: avance, lado x, lado y, aumento
uniform vec4 pa,pb;      // punto de fuga xy · luz propia · niebla
uniform float mez,T,alba,sac,amb;
uniform vec3 luz;        // luz que se mueve (pantalla) y su fuerza
uniform vec2 pz;         // tamaño de un punto del mapa
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.1;a*=.5;}return s;}
vec4 escena(sampler2D S,sampler2D Z,vec2 uv,vec4 f,vec4 c,vec4 q){
  vec2 x=(uv-.5)*f.xy/c.w+f.zw;
  vec2 d=c.yz-c.x*(x-q.xy);
  float j=h(gl_FragCoord.xy*.37)*.05,l=1.,lp=1.,a=0.,ap=0.;vec2 p=x;
  if(dot(d,d)>1e-9){
    for(int i=0;i<=20;i++){
      l=1.-(float(i)-j)/20.;p=x+mix(.08,.9,l)*d;a=texture2D(Z,p).r;
      if(a>=l)break;
      lp=l;ap=a;
    }
    for(int i=0;i<6;i++){float m=.5*(lp+l);p=x+mix(.08,.9,m)*d;if(texture2D(Z,p).r>=m)l=m;else lp=m;}
    p=x+mix(.08,.9,l)*d;
  }
  float z=texture2D(Z,p).r;
  vec3 k=texture2D(S,p).rgb;
  // relieve: la luz resbala por la piedra
  vec2 e=pz*2.2;
  float gx=texture2D(Z,p+vec2(e.x,0.)).r-texture2D(Z,p-vec2(e.x,0.)).r;
  float gy=texture2D(Z,p+vec2(0.,e.y)).r-texture2D(Z,p-vec2(0.,e.y)).r;
  float lu=dot(k,vec3(.3,.59,.11));
  vec3 nn=normalize(vec3(-gx*26.,-gy*26.,1.));
  vec2 asp=vec2(res.x/res.y,1.);
  vec2 r=(luz.xy-uv)*asp;
  vec3 L=normalize(vec3(r,.34));
  float dif=max(dot(nn,L),0.),cae=1./(1.+dot(r,r)*7.);
  float piedra=smoothstep(.035,.30,lu);
  k*=q.z;
  k+=k*vec3(1.30,.90,.58)*pow(dif,1.7)*cae*luz.z*piedra*1.25*(1.-smoothstep(.45,.95,lu)*.75);
  // niebla baja
  float nb=fbm(vec2(p.x*3.4+T*.028,p.y*6.-T*.012)+z);
  k=mix(k,vec3(.13,.16,.23),smoothstep(.42,1.,p.y)*(1.-z*.9)*nb*q.w);
  return vec4(k,z);
}
void main(){
  vec2 uv=v;
  uv+=vec2(n(vec2(T*31.,1.))-.5,n(vec2(T*37.,9.))-.5)*sac*.022;
  vec3 k;
  if(mez<=.001)k=escena(A,Az,uv,fa,ca,pa).rgb;
  else if(mez>=.999)k=escena(B,Bz,uv,fb,cb,pb).rgb;
  else{
    vec4 a=escena(A,Az,uv,fa,ca,pa),b=escena(B,Bz,uv,fb,cb,pb);
    float q=(fbm(uv*vec2(res.x/res.y,1.)*3.1+3.)*.80+fbm(uv*vec2(res.x/res.y,1.)*17.)*.20)*.62+(1.-a.a)*.08+uv.y*.30+(h(gl_FragCoord.xy)-.5)*.012;
    float c=mez*1.18-.06;
    float m=smoothstep(c-.012,c+.02,q);
    float br=smoothstep(.050,0.,abs(q-c-.010));
    k=mix(b.rgb*smoothstep(.0,.55,mez),a.rgb*(1.-smoothstep(.10,.0,q-c)*.75),m);
    k+=vec3(1.,.33,.07)*br*br*.95+vec3(1.,.70,.36)*pow(br,10.)*.75;
  }
  k=mix(k,.74+.26*(1.-exp(-(k-.74)/.26)),step(.74,k));
  // amanece
  k=mix(k,k*vec3(1.16,1.06,.98)+vec3(.20,.095,.035)*smoothstep(1.,.25,abs(uv.y-.62)*2.2)*.55,alba);
  k*=amb;
  vec2 w=uv-.5;k*=1.-dot(w,w)*.62;
  k+=(h(gl_FragCoord.xy+fract(T*7.))-.5)*.030;
  gl_FragColor=vec4(k,1.);
}`;
  // brasas: puntos que suben; las del puntero van aparte
  const VP = `
attribute vec4 s;uniform float T,flujo,dpr,rx,ry,baja;uniform vec2 ojo;varying float al;varying float ca;
float r(float x){return fract(sin(x*91.7)*4375.5);}
void main(){
  float v=mix(.035,.13,s.z),t=fract(s.y+T*v);
  float z=s.z,x=s.x+sin(T*(.35+s.w)+s.w*40.+t*7.)*.035*(1.+t*2.)+(t*t)*.10*(s.w-.35);
  float y=1.08-t*1.22-baja*(.12+z*.35);y=fract(y+10.);
  vec2 q=vec2(x,y)+ojo*z*.03;
  gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);
  float g=s.w>.965?1.:0.;
  gl_PointSize=(g>.5?mix(16.,34.,r(s.x)):mix(1.6,5.2,z*z))*dpr*(ry/900.)*1.05;
  float f=.55+.45*sin(T*(5.+s.w*17.)+s.x*60.);
  al=(g>.5?.10:mix(.35,1.,z))*smoothstep(0.,.10,t)*smoothstep(1.,.45,t)*f*step(s.x*.999,1.)*flujo;ca=t;
}`;
  const FP = `
precision mediump float;varying float al;varying float ca;
void main(){vec2 d=gl_PointCoord-.5;float r=length(d)*2.;float a=smoothstep(1.,0.,r);a=a*a*.65+smoothstep(.42,.05,r);
gl_FragColor=vec4(mix(vec3(1.,.80,.46),vec3(1.,.30,.07),clamp(ca*1.25,0.,1.))*a*al,1.);}`;
  const VC = `
attribute vec4 s;uniform float dpr,ry;varying float al;varying float ca;
void main(){gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);gl_PointSize=s.z*dpr*(ry/900.);al=s.w;ca=1.-s.w;}`;

  function Cine(lienzo, o) {
    const gl = lienzo.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance', depth: false, stencil: false });
    if (!gl) return null;
    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    if (!hp || !hp.precision) return null;
    const prog = (a, b) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]].forEach(([t, c]) => {
        const s = gl.createShader(t); gl.shaderSource(s, c); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      });
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < k; i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
      return { p, u };
    };
    let P, Q, R;
    try { P = prog(VS, FS); Q = prog(VP, FP); R = prog(VC, FP); } catch (e) { console.warn('cine', e.message); return null; }
    const buf = (d, u) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, u || gl.STATIC_DRAW); return b; };
    const cuadro = buf(new Float32Array([-1, -1, 3, -1, -1, 3]));
    const NB = o.movil ? 110 : 230, semi = new Float32Array(NB * 4);
    let s0 = 7; const az = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; };
    for (let i = 0; i < NB * 4; i++) semi[i] = az();
    const brasas = buf(semi);
    const NC = 48, chis = [], chd = new Float32Array(NC * 4), chispas = buf(chd, gl.DYNAMIC_DRAW);
    const lisa = (() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([4, 5, 9, 255])); return t; })();
    const tope = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const sube = (img) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      let f = img; const m = Math.min(tope, o.movil ? 1920 : 2560), w = Math.max(img.width, img.height);
      if (w > m) { const c = document.createElement('canvas'), e = m / w; c.width = Math.round(img.width * e); c.height = Math.round(img.height * e); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); f = c; }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, f);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return { t, w: img.width, h: img.height };
    };
    const E = {};
    const trae = (u) => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = u; });
    const carga = (k) => E[k] ? E[k].pr : (E[k] = {}, E[k].pr = Promise.all([trae(`img/${k}.webp`), trae(`img/${k}_z.webp`)]).then(([a, b]) => { E[k].s = sube(a); E[k].z = sube(b); E[k].ok = 1; }).catch(() => { E[k] = null; }));
    let W = 0, H = 0, esc = o.escala, dpr = 1;
    const mide = () => {
      dpr = Math.min(window.devicePixelRatio || 1, o.movil ? 2 : 1.5) * esc;
      const w = Math.round(lienzo.clientWidth * dpr), h = Math.round(lienzo.clientHeight * dpr);
      if (w !== W || h !== H) { W = lienzo.width = w; H = lienzo.height = h; }
    };
    const caja = (e, foco) => {
      if (!e || !e.ok) return [1, 1, .5, .5];
      const ta = e.s.w / e.s.h, sa = W / H, g = 1 / 1.05; let x = 1, y = 1;
      if (sa > ta) y = ta / sa; else x = sa / ta;
      x *= g; y *= g;
      const c = (f, t) => Math.min(1 - t / 2, Math.max(t / 2, f));
      return [x, y, c(foco[0], x), c(foco[1], y)];
    };
    const at = (p, b, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); const l = gl.getAttribLocation(p, n === 2 ? 'p' : 's'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); };
    let ultimo = 0;
    let muerto = false;
    lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); muerto = true; if (o.alCaer) o.alCaer(); });
    const api = {
      muerto: () => muerto,
      carga, mide, listo: (k) => !!(E[k] && E[k].ok),
      chispa(x, y, vx, vy) { if (chis.length < NC) chis.push({ x, y, vx: vx * .25 + (Math.random() - .5) * .10, vy: vy * .25 - Math.random() * .16 - .03, v: 1, g: 2 + Math.random() * 5 }); },
      calidad(f) { esc = Math.max(.5, Math.min(1, esc * f)); W = 0; mide(); return esc; },
      pinta(e) {
        if (muerto) return;
        const dt = Math.min(.05, e.T - ultimo || .016); ultimo = e.T;
        gl.viewport(0, 0, W, H); gl.disable(gl.BLEND);
        const a = E[e.a.k], b = E[e.b.k];
        gl.useProgram(P.p); at(P.p, cuadro, 2);
        const tx = (i, t, n) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P.u[n], i); };
        tx(0, a && a.ok ? a.s.t : lisa, 'A'); tx(1, a && a.ok ? a.z.t : lisa, 'Az');
        tx(2, b && b.ok ? b.s.t : lisa, 'B'); tx(3, b && b.ok ? b.z.t : lisa, 'Bz');
        gl.uniform2f(P.u.res, W, H);
        gl.uniform4fv(P.u.fa, caja(a, e.a.foco)); gl.uniform4fv(P.u.fb, caja(b, e.b.foco));
        gl.uniform4f(P.u.ca, e.a.av, e.a.x, e.a.y, e.a.zoom); gl.uniform4f(P.u.cb, e.b.av, e.b.x, e.b.y, e.b.zoom);
        gl.uniform4f(P.u.pa, e.a.fuga[0], e.a.fuga[1], e.a.luz, e.a.niebla); gl.uniform4f(P.u.pb, e.b.fuga[0], e.b.fuga[1], e.b.luz, e.b.niebla);
        const z = (a && a.ok ? a : b && b.ok ? b : null); gl.uniform2f(P.u.pz, z ? 1 / z.z.w : .001, z ? 1 / z.z.h : .001);
        gl.uniform1f(P.u.mez, e.mez); gl.uniform1f(P.u.T, e.T % 600); gl.uniform1f(P.u.alba, e.alba); gl.uniform1f(P.u.sac, e.sac); gl.uniform1f(P.u.amb, e.amb);
        gl.uniform3f(P.u.luz, e.luz[0], e.luz[1], e.luz[2]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        gl.useProgram(Q.p); at(Q.p, brasas, 4);
        gl.uniform1f(Q.u.T, e.T); gl.uniform1f(Q.u.flujo, e.brasas * e.amb); gl.uniform1f(Q.u.dpr, dpr); gl.uniform1f(Q.u.ry, H / dpr);
        gl.uniform1f(Q.u.baja, e.baja); gl.uniform2f(Q.u.ojo, e.ojo[0], e.ojo[1]);
        gl.drawArrays(gl.POINTS, 0, NB);
        for (let i = chis.length - 1; i >= 0; i--) { const c = chis[i]; c.v -= dt * 1.15; c.vy -= dt * .10; c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= .985; if (c.v <= 0) chis.splice(i, 1); }
        if (chis.length) {
          chis.forEach((c, i) => { chd[i * 4] = c.x; chd[i * 4 + 1] = c.y; chd[i * 4 + 2] = c.g; chd[i * 4 + 3] = c.v; });
          gl.useProgram(R.p); gl.bindBuffer(gl.ARRAY_BUFFER, chispas); gl.bufferSubData(gl.ARRAY_BUFFER, 0, chd); at(R.p, chispas, 4);
          gl.uniform1f(R.u.dpr, dpr); gl.uniform1f(R.u.ry, H / dpr); gl.drawArrays(gl.POINTS, 0, chis.length);
        }
      }
    };
    return api;
  }
  window.Cine = Cine;
})();
