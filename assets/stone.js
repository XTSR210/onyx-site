/* ONYX : la pierre (fond) et le X en 3D. WebGL écrit à la main, sans bibliothèque. Sans WebGL, le fond CSS et le logo en SVG restent. */
(() => {
  'use strict';
  const cv = document.getElementById('stone'), root = document.documentElement;
  if (!cv || root.classList.contains('rm')) return;
  const gl = cv.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl) return;

  /* ---------- Programmes ---------- */
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); }
    return { p, u };
  };
  const dv = gl.getExtension('OES_standard_derivatives');
  const bg = prog('attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', (dv ? '#extension GL_OES_standard_derivatives : enable\n' : '#define fwidth(x) .012\n') + `precision highp float;
uniform vec2 uR,uM;uniform float uT,uY,uD,uG,uZ,uV;uniform vec3 uA,uB,uP;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y,d=vec2(-.322,.947);float cg=cos(uG),sg=sin(uG);
  vec2 q=mat2(cg,-sg,sg,cg)*p*uZ-vec2(0.,uY);
  float rd=length(p-uP.xy)-uP.z*1.25,rip=exp(-rd*rd*60.)*exp(-uP.z*1.5);
  float al=dot(q,d.yx*vec2(1.,-1.)),up=dot(q,d)+rip*.05;
  float w=(1.-.45*uV)*(n(vec2(al*.85+uT*.021,up*1.2-uT*.012))+.42*n(vec2(al*2.-uT*.017,up*2.3+5.))+.11*n(vec2(al*4.7,up*5.1+uT*.02)));
  float g=up*1.3+w*.72,b=g*8.+.3*sin(g*19.),id=floor(b),f=b-id,e=max(fwidth(b),1e-4);
  float r=h(vec2(id,3.7)),r2=h(vec2(id,9.1));
  float edge=1.-smoothstep(.35,1.6,min(f,1.-f)/e),bev=exp(-f*4.6)*(.3+.7*r);
  vec2 m=p-uM;float L=exp(-2.4*dot(m,m)),bd=p.x*.5+p.y*.86-.28*sin(uT*.06),beam=exp(-bd*bd*4.5);
  vec3 acc=mix(uA,uB,clamp(.5+p.x*.75+.25*(r-.5),0.,1.));
  vec3 c=vec3(.026,.019,.041)+vec3(.022,.017,.034)*r2;
  c+=acc*bev*(.028+.20*L+.055*beam+.11*uV+.5*rip);
  c+=mix(acc,vec3(1.),.3)*edge*(.045+.36*L+.09*beam+.34*uV+1.1*rip)*(.25+.75*r);
  c+=acc*rip*.10;
  c+=acc*L*.028;
  c*=uD*(1.-.36*dot(p*vec2(.62,1.),p*vec2(.62,1.)));
  c+=(h(gl_FragCoord.xy+fract(uT)*61.)-.5)/170.;
  gl_FragColor=vec4(c,1.);
}`);
  const gem = prog(`attribute vec3 aP,aN;attribute vec4 aK;
uniform mat4 uV;uniform mat3 uO;uniform vec3 uX;uniform float uK,uS;
varying vec3 vN,vW,vL;varying vec3 vK;
void main(){
  // uS va de 1 (rien) à 0 (le X entier) : les rayons partent du centre, puis la pierre pousse le long, du centre vers les pointes.
  float A=1.-clamp(uS,0.,1.),L=1.-pow(1.-min(1.,A/.5),3.),B=smoothstep(.3,1.,A),W=smoothstep(0.,1.,(A-.3)*2.2857-abs(aK.y*2.-1.)*.6);vec3 l=aP;
  if(aK.x>2.5){vec2 r=aK.zw*dot(aP.xy,aK.zw);l.xy=r*L+(aP.xy-r)*(aK.x>3.5?min(1.,.2+L):1.);if(aP.z<0.)l.z=mix(.24,aP.z,B);}
  else{l.xy=aP.xy-aK.zw*max(0.,dot(aP.xy,aK.zw))*(1.-W);l.z=mix(.24,aP.z,W);}
  vec3 w=uO*l*uK+uX;vL=aP;vW=w;vK=vec3(aK.xy,aN.x);vN=uO*aN;gl_Position=uV*vec4(w,1.);}`, `precision highp float;
varying vec3 vN,vW,vL;varying vec3 vK;
uniform vec3 uE,uA,uB;uniform float uG,uT,uF,uS;
float box(vec2 p,vec2 c,vec2 s,float b){vec2 d=abs(p-c)-s;return(1.-smoothstep(0.,b,d.x))*(1.-smoothstep(0.,b,d.y));}
vec3 env(vec3 r){
  vec2 a=r.xy/(abs(r.z)+.4);
  float key=box(a,vec2(-.85,.95),vec2(.6,.14),.4),st=box(a,vec2(1.15,.05),vec2(.06,1.2),.16),st2=box(a,vec2(-1.5,-.2),vec2(.04,.9),.14);
  return vec3(.010,.008,.016)+vec3(.93,.91,1.)*(key*1.2+st*.95+st2*.5+smoothstep(.25,1.,r.y)*.12)+mix(uA,uB,.5+.5*r.x)*smoothstep(.15,-.9,r.y)*.6;
}
void main(){
  vec3 acc=mix(uA,uB,vK.y);
  float run=exp(-pow((vK.y-fract(uT*.22)*1.4+.2)*7.,2.));
  float q=abs(vK.y*2.-1.),born=smoothstep(.35,1.,1.-uS);
  if(vK.x>3.5){float s=vK.z/mix(1.-.88*q*q,1.,born);float g=exp(-7.*s*s)*mix((1.-q)*(1.-.35*q),smoothstep(1.,.84,q),born);gl_FragColor=vec4(acc*g*uG*(.42+.5*run)*uF,1.);return;}
  vec3 c;
  if(vK.x>2.5)c=mix(acc,vec3(1.),.18+.3*run)*(.55+.75*uG);
  else{
    vec3 N=normalize(vN),V=normalize(uE-vW),R=reflect(-V,N);float f=pow(1.-max(dot(N,V),0.),5.);
    if(vK.x<.5){float d=max(dot(N,normalize(vec3(-.42,.62,.78))),0.);c=mix(vec3(.13,.12,.17),vec3(.90,.88,.96),d*d*.92+.05)*mix(1.02,.66,vK.y)+env(R)*.42;}
    else{float z=(vL.x*1.3-vL.y*.8+vL.z)*5.5;float b=smoothstep(.90,1.,abs(fract(z)-.5)*2.);c=vec3(.011,.008,.017)+env(R)*(.13+.87*f)+acc*b*.055;}
  }
  gl_FragColor=vec4(c,vK.x>2.5?uF*mix(smoothstep(1.,.55,q),1.,born):uF);
}`);
  if (!bg || !gem) return;

  /* ---------- Le X : quatre demi-branches taillées, leurs arêtes de lumière et leur lueur ---------- */
  const D = [], G = [], E = .07, Z = .17, r2 = Math.SQRT1_2;
  const P = (x, y, z) => [(x - 50) / 50, (50 - y) / 50, z];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const mid = (l) => l.reduce((s, p) => [s[0] + p[0] / l.length, s[1] + p[1] / l.length, s[2] + p[2] / l.length], [0, 0, 0]);
  const quad = (out, q, ts, k, off, core) => {
    let n = cross(sub(q[1], q[0]), sub(q[2], q[0])), l = Math.hypot(...n) || 1; n = n.map((v) => v / l);
    if (core && dot(n, sub(mid(q), core)) < 0) { q = [...q].reverse(); ts = [...ts].reverse(); n = n.map((v) => -v); }
    for (const i of [0, 1, 2, 0, 2, 3]) out.push(...q[i], ...n, k, ts[i], ...off);
  };
  const half = (R0, E0, E1, R1, k, off) => {
    const cut = (u) => { const m = (a, b) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], r = m(R0, R1), e = m(E0, E1); return [P(...r, E + Z), P(...e, E), P(...e, -E), P(...r, -E - Z)]; };
    const a = cut(0), z = cut(1), c = mid([...a, ...z]); quad(D, a, [0, 0, 0, 0], 1, off, c); quad(D, z, [1, 1, 1, 1], 1, off, c);
    // En tranches, pour que la pierre puisse pousser du centre vers les pointes.
    for (let i = 0; i < 16; i++) { const u = i / 16, v = (i + 1) / 16, p = cut(u), q = cut(v), t = [u, u, v, v]; quad(D, [p[0], p[1], q[1], q[0]], t, k, off, c); quad(D, [p[1], p[2], q[2], q[1]], t, 1, off, c); quad(D, [p[3], p[2], q[2], q[3]], t, k, off, c); }
  };
  half([0, 0], [0, 26.4], [73.6, 100], [100, 100], 0, [-r2, -r2]); half([0, 0], [26.4, 0], [100, 73.6], [100, 100], 1, [r2, r2]);
  half([0, 100], [26.4, 100], [100, 26.4], [100, 0], 0, [r2, -r2]); half([0, 100], [0, 73.6], [73.6, 0], [100, 0], 1, [-r2, r2]);
  for (const [a, b, nx, ny] of [[[-1, 1], [1, -1], r2, r2], [[-1, -1], [1, 1], r2, -r2]]) for (const s of [1, -1]) {
    const ax = [(b[0] - a[0]) * r2 / 2, (b[1] - a[1]) * r2 / 2], w = .0125, z0 = s * (E + Z - .012), z1 = s * (E + Z + .016), cut = s < 0 ? .93 : 1, p = (e, k, z) => [e[0] * cut + nx * w * k, e[1] * cut + ny * w * k, z];
    const c = [0, 0, (z0 + z1) / 2];
    quad(D, [p(a, -1, z1), p(a, 1, z1), p(b, 1, z1), p(b, -1, z1)], [0, 0, 1, 1], 3, ax, c);
    for (const k of [-1, 1]) quad(D, [p(a, k, z0), p(a, k, z1), p(b, k, z1), p(b, k, z0)], [0, 0, 1, 1], 3, ax, c);
    const W = .27, zg = s * (E + Z + .02);
    for (const [e, k, t] of [[a, -1, 0], [a, 1, 0], [b, 1, 1], [a, -1, 0], [b, 1, 1], [b, -1, 1]]) G.push(e[0] + nx * W * k, e[1] + ny * W * k, zg, k, 0, 0, 4, t, ...ax);
  }
  const buf = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };
  const bTri = buf([-1, -1, 3, -1, -1, 3]), bD = buf(D), bG = buf(G), nD = D.length / 10, nG = G.length / 10;
  const bind = (b) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); [['aP', 3, 0], ['aN', 3, 12], ['aK', 4, 24]].forEach(([k, n, o]) => { const l = gl.getAttribLocation(gem.p, k); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o); } }); };

  /* ---------- Rendu ---------- */
  const FOV = 34 * Math.PI / 180, DIST = 6, tan = Math.tan(FOV / 2);
  let W = 0, H = 0, q = 1, dpr = 1, slow = 0, seen = 0;
  // La taille vient du canevas lui-même : sur téléphone il dépasse sous la barre du navigateur, et ne change pas quand elle se replie.
  const size = () => { W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; dpr = Math.min(devicePixelRatio || 1, W < 800 ? 2 : 1.6) * q; const a = Math.round(W * dpr), b = Math.round(H * dpr); if (a !== cv.width || b !== cv.height) { cv.width = a; cv.height = b; } };
  size(); addEventListener('resize', size, { passive: true });
  const rot = (x, y, z) => {
    const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
    // Rz · Rx · Ry, en colonnes
    return [e * c - f * b * d, f * c + e * b * d, -a * d, -f * a, e * a, b, e * d + f * b * c, f * d - e * b * c, a * c];
  };
  const STONE = window.STONE = {
    ok: true, gems: [], a: [.545, .361, .965], b: [.855, .408, .945], light: [0, .1], y: 0, dim: 1, g: 0, z: 1, v: 0, rip: [0, 0, -1e6],
    /** Une onde de lumière part de ce point de l'écran. */
    ripple(x, y) { this.rip = [(x - W / 2) / H, (H / 2 - y) / H, performance.now()]; },
    /** Où tombe à l'écran un point du X : les mêmes calculs que la carte graphique. */
    project(g, px, py, pz) {
      const unit = H / (2 * DIST * tan), wx = (g.x - W / 2) / unit, wy = (H / 2 - g.y) / unit, k = g.w / (2 * unit), o = rot((g.rx || 0) + Math.atan2(wy, DIST), (g.ry || 0) - Math.atan2(wx, DIST), g.rz || 0);
      const e = unit * DIST / (DIST - (o[2] * px + o[5] * py + o[8] * pz) * k); return [W / 2 + ((o[0] * px + o[3] * py + o[6] * pz) * k + wx) * e, H / 2 - ((o[1] * px + o[4] * py + o[7] * pz) * k + wy) * e];
    },
    /** Une image. now en ms ; dt sert à baisser la finesse si l'ordinateur ne suit pas. */
    draw(now, dt) {
      const t = now / 1000;
      if (dt && seen++ > 40) { slow = slow * .95 + (dt > 24 ? .05 : 0); if (slow > .6 && q > .45) { q *= .78; slow = 0; seen = 0; size(); } }
      gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(bg.p); gl.bindBuffer(gl.ARRAY_BUFFER, bTri); const l = gl.getAttribLocation(bg.p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(bg.u.uR, cv.width, cv.height); gl.uniform2f(bg.u.uM, ...this.light); gl.uniform1f(bg.u.uT, t); gl.uniform1f(bg.u.uY, this.y); gl.uniform1f(bg.u.uD, this.dim); gl.uniform1f(bg.u.uG, this.g); gl.uniform1f(bg.u.uZ, this.z); gl.uniform1f(bg.u.uV, this.v); gl.uniform3f(bg.u.uP, this.rip[0], this.rip[1], Math.min(9, (now - this.rip[2]) / 1000)); gl.uniform3fv(bg.u.uA, this.a); gl.uniform3fv(bg.u.uB, this.b);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const list = this.gems.filter((g) => g.f > .004 && g.w > 1); if (!list.length) return;
      const f = 1 / tan, asp = W / H, n = .1, far = 60, k = (far + n) / (n - far), m = 2 * far * n / (n - far), unit = H / (2 * DIST * tan);
      gl.useProgram(gem.p); gl.uniformMatrix4fv(gem.u.uV, false, [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, k, -1, 0, 0, -DIST * k + m, DIST]); gl.uniform3f(gem.u.uE, 0, 0, DIST); gl.uniform1f(gem.u.uT, t);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND);
      for (const g of list) {
        const wx = (g.x - W / 2) / unit, wy = (H / 2 - g.y) / unit; gl.uniformMatrix3fv(gem.u.uO, false, rot((g.rx || 0) + Math.atan2(wy, DIST), (g.ry || 0) - Math.atan2(wx, DIST), g.rz || 0)); gl.uniform3f(gem.u.uX, wx, wy, 0); gl.uniform1f(gem.u.uK, g.w / (2 * unit)); gl.uniform1f(gem.u.uS, g.s || 0);
        gl.uniform3fv(gem.u.uA, g.a || this.a); gl.uniform3fv(gem.u.uB, g.b || this.b); gl.uniform1f(gem.u.uG, g.g ?? 1); gl.uniform1f(gem.u.uF, g.f);
        gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); bind(bD); gl.drawArrays(gl.TRIANGLES, 0, nD);
        gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE); bind(bG); gl.drawArrays(gl.TRIANGLES, 0, nG); gl.depthMask(true);
      }
    },
  };
  cv.addEventListener('webglcontextlost', () => { STONE.ok = false; root.classList.remove('gl'); });
  root.classList.add('gl'); size();
  // Safari peut mesurer le canevas avant que la feuille de style soit appliquée : on suit sa vraie taille.
  if (window.ResizeObserver) new ResizeObserver(size).observe(cv); addEventListener('load', size);
})();
