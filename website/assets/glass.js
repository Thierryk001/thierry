/* Clear liquid glass drawn with WebGL. It refracts a live canvas through curved glass edges.
   createGlass({host, before, place, source: () => canvas|null, sourceBox: () => rect of the source on screen (default: the host), items: [{el, tint:[r,g,b,a], bezel, group, clip: () => screen y below which this glass is hidden}], alwaysUpload, maxDpr})
   Items that share a group melt into one piece of glass (a smooth union); items in different groups
   stack, later items on top. The items array can grow after creation. */
window.createGlass = function (opt) {
  const host = opt.host, MAX = 16;
  if (matchMedia('(prefers-reduced-transparency: reduce)').matches) return null;
  const cv = document.createElement('canvas'); cv.className = 'gglass'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', {premultipliedAlpha: true, alpha: true, antialias: false});
  if (!gl) return null;
  const vs = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
  const fs = `precision highp float;
#define MAX ${MAX}
uniform sampler2D uMap; uniform vec2 uRes; uniform float uDpr; uniform float uHasMap;
uniform vec4 uS[MAX]; uniform vec3 uP[MAX]; uniform vec4 uT[MAX]; uniform int uN; uniform vec2 uL; uniform vec4 uO; uniform float uC[MAX];
const float K=56.;
vec3 scene(vec2 p){
 vec2 uv=clamp((p+uO.xy)/uO.zw,0.,1.);
 if(uHasMap>.5) return texture2D(uMap,vec2(uv.x,1.-uv.y)).rgb;
 return mix(vec3(.42,.57,.47),vec3(.94,.91,.85),smoothstep(.4,.7,uv.y));
}
float sdb(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float sd(vec4 s,float r,vec2 p){vec2 h=s.zw*.5;return sdb(p-s.xy-h,h,r);}
float smin(float a,float b){float h=max(K-abs(a-b),0.)/K;return min(a,b)-h*h*K*.25;}
float field(vec2 p,float g){float D=1e5;for(int i=0;i<MAX;i++){if(i>=uN)break;if(abs(uP[i].z-g)>.5)continue;D=smin(D,sd(uS[i],uP[i].x,p));}return D;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
 float g=-1.;
 for(int i=MAX-1;i>=0;i--){if(i>=uN)continue;
  if(p.y>uC[i])continue;
  if(sd(uS[i],uP[i].x,p)<K){float gi=uP[i].z;if(field(p,gi)<.5){g=gi;break;}}}
 if(g<0.){gl_FragColor=vec4(0.);return;}
 float d=field(p,g);
 /* blend the per-shape settings so merged shapes have no seam */
 float ws=0.,B=0.;vec2 mag=vec2(0.);vec4 T=vec4(0.);
 for(int i=0;i<MAX;i++){if(i>=uN)break;if(abs(uP[i].z-g)>.5)continue;
  vec4 s=uS[i];vec2 h=s.zw*.5,c=s.xy+h;float di=sdb(p-c,h,uP[i].x);
  float w=1./(1.+exp(clamp(di/6.,-30.,30.)))+1e-4;vec2 qn=(p-c)/h;
  mag+=w*qn*min(h.x,h.y)*(-.03-.05*min(dot(qn,qn),2.));T+=w*uT[i];B+=w*uP[i].y;ws+=w;}
 mag/=ws;T/=ws;B/=ws;
 float dist=max(-d,0.),u=clamp(dist/B,.002,1.);
 vec2 n=vec2(0.,-1.);
 if(dist<B+1.){float e=.5;vec2 gr=vec2(field(p+vec2(e,0.),g)-field(p-vec2(e,0.),g),field(p+vec2(0.,e),g)-field(p-vec2(0.,e),g));n=normalize(gr+1e-6);}
 float om=1.-u,slope=u<1.?pow(om,3.)*pow(max(1.-pow(om,4.),1e-4),-.75):0.;
 vec3 N=normalize(vec3(n*slope*.85,1.));
 float th=B*1.6;vec3 I=vec3(0.,0.,-1.);
 vec3 rr=refract(I,N,1./1.47),rg=refract(I,N,1./1.50),rb=refract(I,N,1./1.54);
 vec3 col=vec3(scene(p+rr.xy/-rr.z*th+mag).r,scene(p+rg.xy/-rg.z*th+mag).g,scene(p+rb.xy/-rb.z*th+mag).b);
 float F=.04+.96*pow(1.-N.z,5.);
 vec3 env=mix(vec3(.95,.94,.91),vec3(1.),clamp(.5-N.y*.6,0.,1.));
 col=mix(col,env,F*.75);
 vec3 L=normalize(vec3(uL,.75)),H=normalize(L+vec3(0.,0.,1.));
 float sp=pow(max(dot(N,H),0.),90.)*1.1+pow(max(dot(N,H),0.),14.)*.12;
 vec3 L2=normalize(vec3(-uL,.9)),H2=normalize(L2+vec3(0.,0.,1.));
 sp+=pow(max(dot(N,H2),0.),70.)*.35;
 col+=sp;
 vec2 ld=normalize(uL+1e-5);float fc=dot(n,ld),st=pow(1.-N.z,1.3),ins=smoothstep(0.,1.2,dist);
 col=mix(col,T.rgb,T.a);
 col*=mix(vec3(1.),vec3(.82,.84,.82),st*.7);
 float fade=1.-smoothstep(.55,1.,u),band=exp(-u*4.5)*ins*fade,wide=exp(-u*1.8)*ins*fade;
 float hot=band*(pow(max(fc,0.),5.)*1.0+pow(max(-fc,0.),7.)*.55);
 float sheen=wide*(pow(max(fc,0.),2.)*.16+pow(max(-fc,0.),3.)*.08);
 col+=(hot+sheen)*vec3(1.,.985,.96);
 col*=1.+.05*smoothstep(0.,1.,u);
 float a=clamp(.5-d,0.,1.);
 gl_FragColor=vec4(col*a,a);
}`;
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s };
  let pr; try { pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw gl.getProgramInfoLog(pr) } catch (e) { console.warn(e); return null }
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uMap','uRes','uDpr','uHasMap','uS','uP','uT','uN','uL','uO','uC'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
  const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
  [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(([a,b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
  gl.uniform1i(U.uMap, 0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  host.insertBefore(cv, opt.before || null);
  let lt = [-.5,-.85], tgt = [-.5,-.85], hasMap = false, dirty = true, alive = true;
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = host.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width/2), dy = (e.clientY - (r.top + r.height*.45)) * 2.2, l = Math.hypot(dx, dy); tgt = l < 30 ? [-.5,-.85] : [dx/l, dy/l] }, {passive: true});
  function frame(t) {
    if (!alive) return;
    if (opt.place) opt.place();   /* a host that scrolls with the page is moved to the visible part first */
    const hb = host.getBoundingClientRect(), dpr = Math.min(opt.maxDpr || 2, devicePixelRatio || 1), W = Math.round(hb.width*dpr), H = Math.round(hb.height*dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H }
    const src = opt.source && opt.source();
    if (src && (dirty || opt.alwaysUpload)) { try { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); hasMap = true } catch (e) { hasMap = false } dirty = false }
    const S = [], P = [], T = [], Cl = []; let n = 0;
    opt.items.forEach((it, idx) => { const el = it.el; if (!el || el.hidden || !el.offsetWidth || n >= MAX) return;
      const b = el.getBoundingClientRect(); if (b.bottom < hb.top - 30 || b.top > hb.bottom + 30) return;
      const rad = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, b.width/2, b.height/2);
      S.push(b.left - hb.left, b.top - hb.top, b.width, b.height); P.push(rad, Math.max(8, Math.min(it.bezel || 22, rad, b.height*.45)), it.group != null ? it.group : 100 + idx); T.push(...(it.tint || [1,1,1,0])); Cl.push(it.clip ? it.clip() - hb.top : 1e5); n++ });
    while (S.length < MAX*4) { S.push(0,0,0,0); P.push(0,1,-9); T.push(0,0,0,0); Cl.push(-1) }
    if (!matchMedia('(pointer:fine)').matches) { const a = t/5200; tgt = [-.5 + .25*Math.sin(a), -.8 + .15*Math.cos(a*1.3)] }
    lt[0] += (tgt[0]-lt[0])*.08; lt[1] += (tgt[1]-lt[1])*.08; { const l = Math.hypot(lt[0], lt[1]) || 1; lt[0] /= l; lt[1] /= l }
    gl.viewport(0, 0, W, H); gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uHasMap, hasMap ? 1 : 0);
    gl.uniform4fv(U.uS, S); gl.uniform3fv(U.uP, P); gl.uniform4fv(U.uT, T); gl.uniform1i(U.uN, n); gl.uniform1fv(U.uC, Cl); gl.uniform2f(U.uL, lt[0]*.9, lt[1]*.9);
    { const sb = opt.sourceBox ? opt.sourceBox() : hb; gl.uniform4f(U.uO, hb.left - sb.left, hb.top - sb.top, sb.width || 1, sb.height || 1) }
    gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return {canvas: cv, markDirty() { dirty = true }, stop() { alive = false; cv.remove() }};
};
