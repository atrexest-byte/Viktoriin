/* Avapilt: laskumine läbi pilvede. Pilt või taustavideo on WebGL-i tekstuur, pilved ja suum tulevad kerimisest.
   Kui WebGL-i pole või seade seda ladusalt ei jaksa, jääb nähtavale tavaline avapilt või taustavideo. */
'use strict';
window.Ava = (() => {
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform sampler2D tex;uniform vec2 res,suurus;uniform float t,p,intro;uniform vec3 toon;
float h(vec2 v){v=fract(v*vec2(123.34,456.21));v+=dot(v,v+45.32);return fract(v.x*v.y);}
float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 v){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(v);v=v*2.03+vec2(7.1,3.7);a*=.5;}return s;}
void main(){
  vec2 u=gl_FragCoord.xy/res;float ra=res.x/res.y,rb=suurus.x/suurus.y;
  vec2 k=ra>rb?vec2(1.,rb/ra):vec2(ra/rb,1.);
  float z=1.03+.12*(1.-intro)*-1.+.12+p*p*1.5;
  vec2 c=u-.5;c+=vec2(sin(t*.11),cos(t*.09))*.006;
  vec2 q=.5+c*k/max(z,1.02);q.y=1.-q.y;
  vec3 v=texture2D(tex,clamp(q,0.,1.)).rgb;
  v=pow(v,vec3(1.1))*.84;
  v=mix(v,toon,smoothstep(.62,0.,u.y)*.62+smoothstep(.8,1.,u.y)*.25);
  vec2 w=c*vec2(ra,1.);
  float f1=fbm(w*2.1/(1.+p*2.2)+vec2(t*.022,-t*.008)+3.),f2=fbm(w*4.3/(1.+p*4.)-vec2(t*.04,t*.012)+11.);
  float f=f1*.65+f2*.35,m=p*1.25+(1.-intro)*.75;
  float d=smoothstep(.62-m*.62,1.02-m*.55,f);
  vec3 pilv=mix(vec3(.40,.45,.49)+f2*.18,toon,smoothstep(.35,.85,p));
  v=mix(v,pilv,clamp(d,0.,1.));v=mix(v,toon,smoothstep(.72,.98,p));
  v+=(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.035;
  gl_FragColor=vec4(v,1.);
}`;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  function kaivita({ canvas, img, video, toon, algus }) {
    const vaikne = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
    const lihtne = () => { if (!video || vaikne) return; video.className = 'ava-pilt'; canvas.before(video); new IntersectionObserver(([e]) => { e.isIntersecting ? video.play().catch(() => {}) : video.pause(); }).observe(algus); };
    /* graafikakaardita arvutis arvutaks protsessor iga kaadri ise ja leht hakiks */
    const info = gl && gl.getExtension('WEBGL_debug_renderer_info');
    if (!gl || info && /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))) return lihtne();
    const pr = gl.createProgram();
    for (const [liik, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(liik); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return; }
      gl.attachShader(pr, s);
    }
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(['res', 'suurus', 't', 'p', 'intro', 'toon'].map(k => [k, gl.getUniformLocation(pr, k)]));
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform3fv(U.toon, rgb(toon));

    let tihedus = Math.min(devicePixelRatio || 1, 1.5), nahtav = true, raf = 0, t0 = 0, aeglane = 0, eelmine = 0, onVideo = false, videoAeg = 0;
    /* video tekstuuriks alles siis, kui brauser on kaadri päriselt näidanud (muidu tuleb Safaris must pilt) */
    let kaadreid = 0; const loendab = video && 'requestVideoFrameCallback' in video; if (loendab) { const loe = () => { kaadreid++; video.requestVideoFrameCallback(loe); }; video.requestVideoFrameCallback(loe); }
    const moodud = () => { const w = Math.round(canvas.clientWidth * tihedus), h = Math.round(canvas.clientHeight * tihedus); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); } };
    const lae = (el, w, h) => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, el); gl.uniform2f(U.suurus, w, h); };
    function kaader(nyyd) {
      raf = 0; if (!t0) t0 = nyyd;
      const dt = nyyd - eelmine; eelmine = nyyd;
      /* nõrgem seade (vana telefon, teler): vähenda lõuendi teravust */
      if (dt > 42 && dt < 3000 && !document.hidden) { if ((aeglane += dt > 200 ? 4 : 1) > 14) { aeglane = 0; if (tihedus > .5) tihedus *= .7; else return loobu(); } } else if (aeglane) aeglane -= .5;
      moodud();
      if (video && video.readyState >= 2 && video.videoWidth && (loendab ? kaadreid !== videoAeg : video.currentTime > .1 && video.currentTime !== videoAeg)) { videoAeg = loendab ? kaadreid : video.currentTime; onVideo = true; lae(video, video.videoWidth, video.videoHeight); }
      const t = (nyyd - t0) / 1000, i = vaikne ? 1 : Math.min(1, t / 2.6);
      gl.uniform2f(U.res, canvas.width, canvas.height); gl.uniform1f(U.t, vaikne ? 0 : t);
      gl.uniform1f(U.intro, 1 - Math.pow(1 - i, 3));
      gl.uniform1f(U.p, Math.max(0, Math.min(1, scrollY / Math.max(1, algus.offsetHeight - innerHeight * .75))));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.classList.add('valmis');
      if (nahtav && !vaikne) raf = requestAnimationFrame(kaader);
    }
    let loobutud = false;
    function loobu() { loobutud = true; canvas.classList.remove('valmis'); lihtne(); setTimeout(() => { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }, 700); }
    const alusta = () => { if (!raf && !loobutud) raf = requestAnimationFrame(kaader); };
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); nahtav = false; canvas.classList.remove('valmis'); });
    img.decode().catch(() => {}).then(() => {
      if (!onVideo && img.naturalWidth) lae(img, img.naturalWidth, img.naturalHeight);
      new IntersectionObserver(([e]) => { nahtav = e.isIntersecting; if (loobutud) return; if (video) nahtav ? video.play().catch(() => {}) : video.pause(); if (nahtav) { eelmine = performance.now(); alusta(); } }).observe(algus);
      if (vaikne) { addEventListener('scroll', alusta, { passive: true }); addEventListener('resize', alusta); }
      alusta();
    });
  }
  return { kaivita };
})();
