// The valley, drawn by a shader. Every column of the screen is drawn at its own hour, so the whole day can be on show at once.
import { W } from './core.js';
// hour, top of sky, bottom of sky, light on the land
const SKY = [[0, '#070a24', '#1c2458', '#3a4580'], [4.4, '#111845', '#3f3772', '#4a4c88'], [5.8, '#44508f', '#ff9a78', '#c98f95'], [7.4, '#6fa9e0', '#ffdca4', '#ffe3c0'], [12, '#3292e6', '#c4ecff', '#ffffff'], [16, '#4688d4', '#ffe9b0', '#fff0cf'], [18.4, '#57469a', '#ff7547', '#ffa77e'], [19.8, '#281d60', '#b04a7c', '#8a5c90'], [21.6, '#0d1138', '#2d2a66', '#444886'], [24, '#070a24', '#1c2458', '#3a4580']];
const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
/** Colour of the sky at an hour. which: 1 top, 2 bottom, 3 light on the land. */
export function sky(t, which) {
  t = Math.max(0, Math.min(24, t)); let i = 1; while (SKY[i][0] < t) i++;
  const a = SKY[i - 1], b = SKY[i], f = (t - a[0]) / (b[0] - a[0]), p = rgb(a[which]), q = rgb(b[which]); return p.map((v, j) => Math.round(v + (q[j] - v) * f));
}
const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision highp float;
uniform vec2 res; uniform float unit, base, A, B, T, flash; uniform vec4 H[6]; uniform vec4 K[6]; uniform sampler2D tint;
float hash(vec2 p){ p=fract(p*vec2(127.1,311.7)); p+=dot(p,p+34.5); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return noise(p)*.55+noise(p*2.1+3.)*.29+noise(p*4.3+7.)*.16; }
float ss(float a, float b, float v){ v=clamp((v-a)/(b-a),0.,1.); return v*v*(3.-2.*v); } // like smoothstep, but also allowed to run backwards
float S(float d){ return clamp(.5-d*unit,0.,1.); } // soft edge, one pixel wide
float ell(vec2 p, vec2 r){ return (length(p/r)-1.)*min(r.x,r.y); }
float box(vec2 p, vec2 b){ vec2 d=abs(p)-b; return length(max(d,0.))+min(max(d.x,d.y),0.); }
vec3 sk(float t,float row){ return texture2D(tint,vec2(clamp(t/24.,.002,.998),row)).rgb; }
float open(vec4 h, vec4 k, float t){ float d=abs(mod(t-k.x+k.z*.5,k.z)-k.z*.5); return 1.-ss(k.y-.5,k.y+.5,d); }
void main(){
  vec2 p=vec2(gl_FragCoord.x/unit, gl_FragCoord.y/unit-base); float top=res.y/unit-base, t=mix(A,B,p.x/8.);
  vec3 amb=sk(t,.84), low=sk(t,.5), high=sk(t,.17); float night=1.-ss(.2,.75,dot(amb,vec3(.33)));
  float up=clamp(p.y/top,0.,1.); vec3 c=mix(low,high,pow(up,.72));
  // stars, turning slowly through the night
  if(p.y>.4){ vec2 g=(p+vec2(t*.06,0.))*3.2, id=floor(g); float r=hash(id); vec2 o=fract(g)-.5-(vec2(hash(id+9.),hash(id+4.))-.5)*.7;
    c+=night*step(.62,r)*ss(.09*r,.0,length(o))*(.6+.4*sin(T*2.+r*40.))*ss(0.,.4,up); }
  // the sun and moon are wherever they are at this column's hour, so a slanted day smears them
  float f=(t-5.3)/13.6; vec2 sun=vec2(mix(.2,7.8,f),.3+(top-1.5)*sin(3.14159*clamp(f,-.1,1.1))); float d=length(p-sun);
  c+=vec3(1.,.72,.4)*(exp(-d*1.5)*.6)*step(-.1,f)*step(f,1.1); c=mix(c,vec3(1.,.96,.8),S(d-.46)*step(-.08,f)*step(f,1.08));
  f=(mod(t+6.,24.)-.2)/11.8; vec2 moon=vec2(mix(.2,7.8,f),.3+(top-1.9)*sin(3.14159*clamp(f,0.,1.))); d=length(p-moon);
  if(f<1.03){ c+=vec3(.5,.6,1.)*exp(-d*1.9)*.3*night; float cr=noise((p-moon)*7.)*.12; c=mix(c,vec3(.95,.95,.86)-cr,S(d-.4)*max(night,.25)); }
  // clouds drift with the hour, not with your clock
  float cl=ss(.5,.78,fbm(vec2(p.x*.55-t*.45,p.y*1.15)+vec2(3.,T*.01)))*ss(.12,.5,up)*(1.-up*.45); c=mix(c,mix(low,amb,.65)*1.03,cl*.72);
  // hills
  float h1=1.5+1.25*noise(vec2(p.x*.62+2.,1.))+.22*noise(vec2(p.x*2.6,5.)), h2=.72+.8*noise(vec2(p.x*.9+8.,2.))+.08*noise(vec2(p.x*5.,3.)), h3=.2+.42*noise(vec2(p.x*1.3+4.,9.));
  c=mix(c,mix(low*.86,amb*vec3(.42,.5,.72),.5),S(p.y-h1)); c=mix(c,mix(low*.55,amb*vec3(.3,.5,.5),.68),S(p.y-h2));
  // villages on the far hill: lamps go on in the evening and off at midnight
  { float gx=p.x*2.4, id=floor(gx), r=hash(vec2(id,3.)), cx=(id+.5)/2.4, hy=.7+.8*noise(vec2(cx*.9+8.,2.)); vec2 q=p-vec2(cx,hy);
    if(r>.45){ float hs=min(box(q-vec2(0.,.08),vec2(.1,.11)),max(abs(q.x)*.9+q.y-.29,-q.y+.18)); c=mix(c,amb*vec3(.72,.52,.46),S(hs)); float lit=ss(17.6+r,18.2+r,t)+(1.-ss(5.2,6.4,t))*step(.7,r); lit*=1.-ss(21.5+r*2.,22.+r*2.,t)*step(r,.7);
      float w=box(q-vec2(0.,.09),vec2(.032,.036)); c=mix(c,mix(amb*vec3(.3,.3,.4),vec3(1.,.8,.38),clamp(lit,0.,1.)),S(w)); c+=vec3(1.,.6,.2)*exp(-length(q-vec2(0.,.09))*9.)*.5*clamp(lit,0.,1.); } }
  vec3 near=amb*vec3(.27,.5,.33); c=mix(c,near,S(p.y-h3));
  { float gx=p.x*1.7+.3, id=floor(gx), r=hash(vec2(id,8.)); vec2 q=p-vec2((id+.2+(r-.5)*.24)/1.7,.3); if(r>.35){ float sway=sin(T*1.1+id)*.02*q.y, hh=.55+r*.65; q.x+=sway; c=mix(c,amb*vec3(.33,.23,.2),S(box(q-vec2(0.,.12),vec2(.028,.25)))); vec3 leaf=mix(amb*vec3(.2,.46,.3),amb*vec3(.85,.42,.25),step(.8,r)); c=mix(c,leaf*(.85+.3*S(ell(q-vec2(-.05,hh*.66),vec2(.11,hh*.3)))),S(ell(q-vec2(0.,hh*.6),vec2(.2,hh*.44)))); } }
  // the ground dips where the tide comes in
  float g=0.; for(int i=0;i<6;i++) if(H[i].x==2.){ float q=(p.x-H[i].y)/H[i].z; g-=.78*(1.-ss(.62,1.12,abs(q))); }
  float under=S(p.y-g); vec3 soil=mix(vec3(.43,.29,.27),vec3(.25,.17,.24),ss(0.,-1.9,p.y))*(.86+.24*step(.5,fract(p.y*2.3+noise(p*1.4)*1.1))); { vec2 s=p*3.4, id=floor(s); float r=hash(id); soil=mix(soil,vec3(.62,.52,.52),step(.7,r)*S(ell((fract(s)-.5)/3.4,vec2(.035+r*.03,.022+r*.016)))*.5); }
  float turf=.13+.05*noise(vec2(p.x*9.,1.)); soil=mix(soil,mix(vec3(.36,.68,.34),vec3(.9,.78,.5),ss(-.02,-.25,g)),S(g-turf-p.y)); c=mix(c,soil*mix(amb,vec3(.75),.12),under);
  { float gx=p.x*13., id=floor(gx), r=hash(vec2(id,2.)); vec2 q=vec2((fract(gx)-.5)/13.,p.y-g); q.x+=sin(T*1.6+id)*.015*step(0.,q.y); if(g>-.05){ c=mix(c,amb*vec3(.38,.72,.35),S(max(abs(q.x)*6.+q.y-.08-r*.09,-q.y))); // grass, and daisies that open by day
    if(r>.78){ float o=.018+.028*(1.-night); c=mix(c,amb*vec3(.99,.95,.9),S(length(q-vec2(0.,.16))-o)); c=mix(c,vec3(1.,.75,.2)*amb,S(length(q-vec2(0.,.16))-.014)); } } }
  for(int i=0;i<6;i++){ vec4 h=H[i], k=K[i]; if(h.x<0.) continue; vec2 q=p-vec2(h.y,0.); float w=h.z, in_=S(abs(q.x)-w);
    if(h.x==5.){ // a storm on its way across
      float x=p.x-h.y-h.w*(t-12.), a=1.-ss(w-.1,w+.3,abs(x)); if(abs(x)<w+1.){ float cy=2.75, n=fbm(vec2(x*1.8,p.y*1.8-T*.12)); float cd=ell(vec2(x,p.y-cy),vec2(w+.35,.72))+(n-.5)*.7; 
        c=mix(c,c*vec3(.42,.45,.62),a*step(p.y,cy)*.75); float rain=step(.86,hash(vec2(floor((p.x+p.y*.12)*16.),floor(p.y*2.2+T*9.+hash(vec2(floor((p.x+p.y*.12)*16.),1.))*9.)))); c=mix(c,vec3(.72,.82,1.),rain*a*.6*step(g,p.y)*step(p.y,cy));
        c=mix(c,mix(vec3(.17,.17,.3),vec3(.46,.46,.64),ss(cy-.4,cy+.6,p.y+n*.4)),ss(.06,-.1,cd)*.97);
        float z=step(.9,noise(vec2(T*3.1,2.))); float bolt=abs(x-(noise(vec2(p.y*3.,floor(T*3.)))-.5)*1.1); c+=z*vec3(1.,.95,.7)*ss(.05,.0,bolt)*step(g,p.y)*step(p.y,cy-.3); c+=z*a*.1; } continue; }
    if(abs(q.x)>w+1.1) continue; float o=open(h,k,t);
    if(h.x==0.){ // a drop, and a bridge that is sometimes there
      vec3 deep=mix(low*.55,vec3(.05,.03,.12),ss(0.,-1.7,p.y)); deep+=vec3(.5,.7,.9)*.12*ss(.55,.8,noise(vec2(q.x*4.,p.y*3.+T*.4))); float wall=w-.05*noise(vec2(p.y*7.,h.y))+p.y*.04; c=mix(c,deep,S(abs(q.x)-wall)*S(p.y-.2)*step(p.y,.17));
      if(abs(q.x)>wall&&abs(q.x)<w+.12) c=mix(c,amb*vec3(.4,.27,.2),S(box(vec2(abs(q.x)-w-.03,p.y-.3),vec2(.045,.34))));
      float id=floor(q.x*9.), drop=(1.-o)*(1.3+hash(vec2(id,h.y))*1.1), y=p.y+drop+.05; vec3 wood=amb*mix(vec3(.78,.5,.3),vec3(.95,.68,.42),hash(vec2(id,5.)));
      float pl=S(box(vec2((fract(q.x*9.)-.5)/9.,y),vec2(.049,.055)))*in_*ss(.02,.35,o); c=mix(c,wood,pl);
      float rope=abs(p.y-.5+.2*(1.-q.x*q.x/(w*w))+(1.-o)*.5); c=mix(c,amb*vec3(.85,.7,.5),S(rope-.014)*in_*o); }
    else if(h.x==1.){ // the bear: a lump by night, a problem by day
      float a=1.-o, br=sin(T*1.7)*.02; vec3 fur=amb*vec3(.55,.34,.24), dark=amb*vec3(.3,.17,.14);
      vec2 b=mix(vec2(-.04,.24),vec2(0.,.52),a), hd=mix(vec2(.36,.2),vec2(0.,1.16+sin(T*7.)*.02),a); float body=ell(q-b,mix(vec2(.48,.29+br),vec2(.36,.55),a));
      vec2 m=vec2(abs(q.x),q.y); float arm=ell((m-vec2(.42,.86+.05*sin(T*9.)))*mat2(.8,.6,-.6,.8),vec2(.12,.31)); if(a>.35) body=min(body,arm+(1.-a)*.4);
      c=mix(c,fur,S(body)); c=mix(c,amb*vec3(.76,.54,.38),S(ell(q-b,vec2(.2,.34)*a+.001))*step(.4,a));
      vec2 e=q-hd, me=vec2(abs(e.x),e.y); c=mix(c,fur,S(length(me-vec2(.17,.18))-.085)); c=mix(c,fur*1.08,S(ell(e,vec2(.26,.235)))); c=mix(c,amb*vec3(.8,.6,.45),S(ell(e-vec2(0.,-.07),vec2(.13,.1)))); c=mix(c,dark,S(ell(e-vec2(0.,-.02),vec2(.05,.035))));
      if(a>.5){ c=mix(c,vec3(1.,.95,.7),S(length(me-vec2(.1,.06))-.045)); c=mix(c,vec3(.1),S(length(me-vec2(.09,.055))-.022)); c=mix(c,dark*.7,S(box(me-vec2(.09,.125-.2*(me.x-.09)*-1.),vec2(.06,.012)))); c=mix(c,vec3(.5,.08,.12),S(ell(e-vec2(0.,-.115),vec2(.075,.045)))); c=mix(c,vec3(1.),S(box(me-vec2(.04,-.088),vec2(.012,.016)))); }
      else { c=mix(c,dark,S(abs(length(me-vec2(.1,.07))-.035)-.009)*step(me.y,.07)); for(int z=0;z<3;z++){ float zt=fract(T*.35+float(z)/3.), s=.05+.07*zt; vec2 zq=(e-vec2(.12+zt*.28,.3+zt*.8))/s; float zd=min(min(abs(zq.y-.8),abs(zq.y+.8))+max(abs(zq.x)-.8,0.),abs(zq.x-zq.y)*.7+max(abs(zq.y)-.8,0.)*3.); c=mix(c,vec3(.95,.95,1.),ss(.32,.12,zd)*(1.-zt)*(1.-a*2.)); } } }
    else if(h.x==2.){ // the sea, in and out
      float lvl=mix(.0,-.9,o)+.03*sin(p.x*7.+T*1.8)+.015*sin(p.x*13.-T*2.4); if(p.y<lvl&&p.y>g){ vec3 sea=mix(low,vec3(.1,.45,.62),.6)*mix(amb,vec3(1.),.25); c=mix(c,sea*(.75+.35*ss(-.8,0.,p.y)),.82); c=mix(c,vec3(.95,1.,1.)*mix(amb,vec3(1.),.3),S(lvl-.035-p.y)); }
      if(o<.5){ float fx=q.x-sin(T*.9)*w*.7, fd=sign(cos(T*.9)); vec2 fq=vec2(fx*fd,p.y-lvl); float jump=.0; fq.y-=jump; float fin=max(max(-fq.y-.02,fq.x+fq.y*.2-.1),-fq.x+fq.y*.95-.1); c=mix(c,amb*vec3(.42,.46,.58),S(fin)*step(lvl,p.y)*(1.-o*2.)); } }
    else if(h.x==3.){ // gravestones, and the resident
      for(int s=0;s<2;s++){ vec2 sq=q-vec2(s==0?-.3:.33,.0); float st=min(box(sq-vec2(0.,.14),vec2(.12,.17)),length(sq-vec2(0.,.3))-.12); c=mix(c,amb*vec3(.6,.62,.68),S(st)); c=mix(c,amb*vec3(.4,.42,.5),S(min(box(sq-vec2(0.,.27),vec2(.055,.012)),box(sq-vec2(0.,.25),vec2(.012,.07))))); }
      float a=1.-o; vec2 e=q-vec2(sin(T*1.3)*.07,mix(-.5,.62+.05*sin(T*2.),a)); float hem=.45+.05*sin(q.x*22.+T*5.); float gh=min(length(e-vec2(0.,.2))-.31,max(abs(e.x)-.31,max(e.y-.2,-e.y-hem))); gh=min(gh,ell((vec2(abs(e.x),e.y)-vec2(.36,.12))*mat2(.8,-.6,.6,.8),vec2(.09,.2)));
      float ga=a*step(0.,p.y); c+=vec3(.35,.6,.9)*exp(-max(gh,0.)*5.)*.35*ga; c=mix(c,mix(vec3(.72,.86,1.),vec3(1.),ss(-.4,.5,e.y)),S(gh)*ga*.9); vec2 me=vec2(abs(e.x),e.y); c=mix(c,vec3(.12,.1,.3),max(S(ell(me-vec2(.12,.25),vec2(.05,.08))),S(ell(e-vec2(0.,.06),vec2(.08,.1+.02*sin(T*6.)))))*ga); }
    else if(h.x==4.){ // hot water, on a timetable
      float a=1.-o, hh=2.7*a*(1.+.06*sin(T*9.)), wd=.17+.13*(p.y/2.7)*a+.05*noise(vec2(q.x*4.,p.y*4.-T*9.)); float col=S(abs(q.x)-wd)*S(p.y-hh)*step(0.,p.y); float n=noise(vec2(q.x*9.,p.y*3.-T*11.)); c=mix(c,mix(vec3(.6,.85,.98),vec3(1.),n)*mix(amb,vec3(1.),.35),col*.93);
      float puff=fbm(vec2(q.x*2.5,p.y*2.-T*1.4)); float head=ss(.62,.0,length((q-vec2(0.,hh))*vec2(1.,1.3))-puff*.35)*a; c=mix(c,mix(amb,vec3(1.),.5),head*.8*step(0.,p.y)); 
      float idle=ss(.55,.8,puff)*ss(.25,.0,abs(q.x))*ss(1.,.1,p.y)*step(.1,p.y); c=mix(c,mix(amb,vec3(1.),.4),idle*.45*o); float rk=max(ell(q-vec2(0.,-.02),vec2(w,.2)),-ell(q-vec2(0.,.19),vec2(.17,.05))); c=mix(c,amb*mix(vec3(.5,.42,.48),vec3(.85,.62,.42),step(.5,fract(q.y*14.))),S(rk)*step(-.05,p.y)); }
  }
  c+=flash; c*=1.-.16*pow(abs(p.x/8.-.5)*2.,4.); c+=(hash(gl_FragCoord.xy*.37)-.5)*.012; gl_FragColor=vec4(c,1.);
}`;
/** Start drawing on a canvas. Returns a draw function, or null if the phone has no WebGL. */
export function makeScene(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  let at;
  const build = () => {
    const prog = gl.createProgram();
    for (const [kind, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); }
    gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const px = new Uint8Array(256 * 3 * 4); for (let r = 0; r < 3; r++) for (let i = 0; i < 256; i++) px.set([...sky(i / 255 * 24, r + 1), 255], (r * 256 + i) * 4);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 3, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    at = Object.fromEntries(['res', 'unit', 'base', 'A', 'B', 'T', 'flash', 'H', 'K', 'tint'].map(n => [n, gl.getUniformLocation(prog, n)]));
  };
  build(); canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', build);
  const H = new Float32Array(24), K = new Float32Array(24);
  return (hazards, A, B, T, base, flash = 0) => {
    if (gl.isContextLost()) return;
    H.fill(-1); K.fill(1); hazards.forEach((h, i) => { H.set([h.k, h.x, h.w, h.v || 0], i * 4); K.set([h.c || 0, h.h || 0, h.p || 24, 0], i * 4); });
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(at.res, canvas.width, canvas.height); gl.uniform1f(at.unit, canvas.width / W); gl.uniform1f(at.base, base);
    gl.uniform1f(at.A, A); gl.uniform1f(at.B, B); gl.uniform1f(at.T, T % 600); gl.uniform1f(at.flash, flash); gl.uniform4fv(at.H, H); gl.uniform4fv(at.K, K); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
