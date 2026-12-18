/* 🌄 gercek.js — S.F.T'nin en yüksek grafik ayarları (💎 Ultra, 🚀 RTX 5000) için gerçekçi görüntü + kasma önleyiciler.
   · Hava pusu: uzak ağaçlar, evler, dağlar mavimsi pusa karışır; güneş tarafında pus sıcak ışır (derinlikten hesaplanır)
   · 🎨 Canlı filtre: fotoğraf gibi renk — canlılık, yumuşak S-eğrisi kontrast, gölgede serin / ışıkta sıcak ton, keskinlik, ince film greni
   · Gökyüzü: tepede koyu mavi, ufukta beyazımsı pus bandı, güneş tarafı sıcak (bulutlar zaten ışıklı)
   · Yapraklar: düz yüzlü tepeler yerine kümeli yaprak dokusu, yaprak arası gölgeler, tırtıklı kenar, güneşe karşı ışık geçirme
   · Yumuşak kenarlı gölgeler
   ⚡ Kasma önleyiciler (her kalitede): gölge haritası kare hızına göre seyrek çizilir, çimen sıklığı yavaşlayınca azalır
   (ekranda olmayan insanlar ve arabalar index.html'deki 🎯 odak ile yavaşlar / durur; çözünürlük kendiliğinden ayarlanır). */
(() => {
  'use strict';
  const boot = () => {
    const G = window.__sftG;
    if (!G || !G.THREE || !G.scene || !G.GFX || !G.camera || !G.SKY || !G.renderer) return setTimeout(boot, 300);
    try { init(G); } catch (e) { console.error('gercek.js', e); }
  };
  const ld = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v === '1'; } catch (e) { return d; } };
  const sv = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) {} };

  function init(G) {
    const T = G.THREE, R = G.renderer, VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
    const S = { q: '', real: false, filt: ld('sftCanliFiltre', true), haze: null, vivid: null, depth: null, ft: 16, last: performance.now(), shI: 0, grassBase: -1, grassK: 1, gT: 0, leafOn: false, LM: new Map() };

    /* ---------- 🌫️ hava pusu (derinlikten, tonlamadan önce) ---------- */
    const HAZE_FN = `uniform mat4 hzCamW; uniform vec3 hzCam, hzSun, hzCol, hzSunC; uniform float hzDens, hzHF, hzK, hzY0;
vec3 sftHaze(vec3 c, vec3 V) {
  if (hzK <= 0.0) return c; vec3 W = (hzCamW * vec4(V, 1.0)).xyz; float dist = length(V); vec3 dir = (W - hzCam) / max(dist, 1e-3);
  float h0 = hzCam.y - hzY0, fall = hzHF * (W.y - hzCam.y), integ = abs(fall) > 1e-3 ? (1.0 - exp(-fall)) / fall : 1.0;
  float od = hzDens * exp(-hzHF * clamp(h0, -30.0, 400.0)) * dist * integ, f = clamp(1.0 - exp(-od), 0.0, 0.92);
  vec3 hc = hzCol + hzSunC * pow(max(dot(dir, hzSun), 0.0), 6.0) * 0.6; float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(c, mix(vec3(l), c, 0.72) * vec3(0.92, 0.98, 1.07), min(f * 1.5, 1.0) * 0.4);   // uzaktaki renkler soluklaşır, mavimsi olur
  return mix(c, hc, f * hzK);
}`;
    const hazeUniforms = () => ({ hzCamW: { value: new T.Matrix4() }, hzCam: { value: new T.Vector3() }, hzSun: { value: new T.Vector3(0, 1, 0) }, hzCol: { value: new T.Color() }, hzSunC: { value: new T.Color() }, hzDens: { value: .0022 }, hzHF: { value: .018 }, hzK: { value: 1 }, hzY0: { value: 0 } });
    const HazeShader = {
      uniforms: Object.assign({ tDiffuse: { value: null }, tDepth: { value: null }, uProjInv: { value: new T.Matrix4() } }, hazeUniforms()),
      vertexShader: VS,
      fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform mat4 uProjInv; varying vec2 vUv;
${HAZE_FN}
void main() {
  vec4 col = texture2D(tDiffuse, vUv); float d = texture2D(tDepth, vUv).x;
  if (d >= 0.99999) { gl_FragColor = col; return; }
  vec4 p = uProjInv * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
  gl_FragColor = vec4(sftHaze(col.rgb, p.xyz / p.w), col.a);
}` };

    /* ---------- 🎨 canlı filtre (ekran renginde, en sonda) ---------- */
    const VividShader = {
      uniforms: { tDiffuse: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uVib: { value: .32 }, uCurve: { value: .22 }, uSplit: { value: 1 }, uSharp: { value: .35 }, uGrain: { value: .018 }, uTime: { value: 0 }, uLift: { value: .012 } },
      vertexShader: VS,
      fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uVib, uCurve, uSplit, uSharp, uGrain, uTime, uLift; varying vec2 vUv;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec2 px = 1.0 / uRes; vec3 c = texture2D(tDiffuse, vUv).rgb;
  vec3 b = (texture2D(tDiffuse, vUv + vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv + vec2(0.0, px.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, px.y)).rgb) * 0.25;
  c = clamp(c + (c - b) * uSharp, 0.0, 1.0);                                             // keskinlik
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722)), mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));
  c = mix(vec3(l), c, 1.0 + uVib * (1.0 - (mx - mn)));                                  // canlılık: soluk renkler daha çok canlanır
  c = mix(c, c * c * (3.0 - 2.0 * c), uCurve);                                         // yumuşak S-eğrisi kontrast
  c += (vec3(-0.012, -0.002, 0.018) * (1.0 - l) + vec3(0.02, 0.008, -0.016) * l) * uSplit;   // gölge serin, ışık sıcak
  c = c * (1.0 - uLift) + uLift * 0.5 * vec3(0.9, 0.95, 1.0) * (1.0 - l);              // gölgeler tam siyah olmaz (havada ışık)
  c += (h21(vUv * uRes + fract(uTime) * 917.0) - 0.5) * uGrain;                          // ince film greni
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}` };

    function build(c, q) {
      S.haze = S.vivid = null; S.depth = null; if (q !== 'ultra') return;
      const rt1 = c.renderTarget1, rt2 = c.renderTarget2;
      if (rt1.depthTexture && rt2 && (!rt2.depthTexture || rt2.depthTexture === rt1.depthTexture || rt2.depthTexture.source === rt1.depthTexture.source)) {   // kopya hedef aynı derinliği paylaşırsa okurken yazılır, ekran kararır
        const d2 = new T.DepthTexture(rt2.width, rt2.height); d2.type = T.UnsignedIntType; rt2.depthTexture = d2; }
      // sahnenin çizildiği hedefin derinliği (kareler arasında hedefler yer değiştirir)
      const rp = c.passes.find(p => p.scene && p.camera && !p.uniforms);
      if (rp && !rp.__gercek) { const r0 = rp.render.bind(rp); rp.render = function (rd, wb, rb, ...a) { S.depth = rb && rb.depthTexture; return r0(rd, wb, rb, ...a); }; rp.__gercek = true; }
      const ao = window.__rtx && window.__rtx.RX && window.__rtx.RX.ao && c.passes.includes(window.__rtx.RX.ao) ? window.__rtx.RX.ao : null;
      let hz;
      if (ao) {   // 🚀 RTX: köşe gölgeleri zaten derinliği okuyor — pus aynı geçişte hesaplanır
        const mt = ao.material; if (!mt.__haze) { Object.assign(ao.uniforms, hazeUniforms()); mt.uniforms = ao.uniforms;
          mt.fragmentShader = mt.fragmentShader.replace('void main() {', HAZE_FN + '\nvoid main() {').replace('gl_FragColor = vec4(col.rgb * ao, col.a);', 'gl_FragColor = vec4(sftHaze(col.rgb * ao, P), col.a);'); mt.needsUpdate = true; mt.__haze = true; }
        hz = ao;
      } else {   // 💎 Ultra: sahne çizildikten hemen sonra (okunan derinlik yazılan hedefe bağlı değil)
        hz = new G.ShaderPass(HazeShader); const h0 = hz.render.bind(hz);
        hz.render = function (rd, wb, rb, ...a) { const u = this.uniforms; u.tDepth.value = S.depth || rb.depthTexture; if (!u.tDepth.value) u.hzK.value = 0; return h0(rd, wb, rb, ...a); };
        c.insertPass(hz, c.passes.indexOf(rp) + 1);
      }
      S.haze = hz;
      const vv = new G.ShaderPass(VividShader); const fi = c.passes.findIndex(p => p.material && p.material.uniforms && p.material.uniforms.resolution);   // FXAA'dan önce
      if (fi >= 0) c.insertPass(vv, fi); else c.addPass(vv); S.vivid = vv; vv.enabled = S.filt;
    }

    /* ---------- 🌳 yapraklar: kümeli doku, tırtıklı kenar, ışık geçirme ---------- */
    const LEAF_HEX = new Set([0x3f8f3a, 0x4fa046, 0x5cb04f, 0x4a9c3f, 0x6bbf4f, 0x7fcf5a, 0x2f7a34, 0x3d8c3c, 0x4e9a45, 0xc98b2a, 0xd9a03a, 0x8fae3a, 0x2e6b3f, 0x357a48, 0x2a6038]);
    const LU = { uLSun: { value: new T.Vector3(0, 1, 0) }, uLSunC: { value: new T.Color(1, .95, .8) } };
    const NOISE = `float lhash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float lnoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(lhash(i), lhash(i + vec3(1, 0, 0)), f.x), mix(lhash(i + vec3(0, 1, 0)), lhash(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(lhash(i + vec3(0, 0, 1)), lhash(i + vec3(1, 0, 1)), f.x), mix(lhash(i + vec3(0, 1, 1)), lhash(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;
    function leafPatch(sh) {
      sh.uniforms.uLSun = LU.uLSun; sh.uniforms.uLSunC = LU.uLSunC;
      sh.vertexShader = 'varying vec3 vLWP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 lwp = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n lwp = instanceMatrix * lwp;\n#endif\n vLWP = (modelMatrix * lwp).xyz; }');
      let f = 'varying vec3 vLWP; uniform vec3 uLSun, uLSunC;\n' + NOISE + '\n' + sh.fragmentShader;
      f = f.replace('#include <color_fragment>', `#include <color_fragment>
  float lN = lnoise(vLWP * 3.1) * 0.62 + lnoise(vLWP * 9.3) * 0.38, lN2 = lnoise(vLWP * 17.0 + 3.7);
  diffuseColor.rgb *= mix(0.5, 1.2, smoothstep(0.22, 0.78, lN)) * mix(0.9, 1.08, lN2);                       // yaprak kümeleri ve aralarındaki gölge
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.12, 1.08, 0.72), smoothstep(0.62, 0.9, lN) * 0.45);   // güneş alan uçlar sarımsı`);
      f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { float fr = 1.0 - abs(dot(normalize(vViewPosition), normal)); if (fr > 0.5 && lN < (fr - 0.5) * 2.3) discard;   // tırtıklı yaprak kenarı
    vec3 nn = vec3(lnoise(vLWP * 6.0), lnoise(vLWP * 6.0 + 11.3), lnoise(vLWP * 6.0 + 23.1)) - 0.5; normal = normalize(normal + nn * 1.1); }`);
      f = f.replace('#include <dithering_fragment>', `#include <dithering_fragment>
  { float bl = pow(max(dot(normalize(vLWP - cameraPosition), uLSun), 0.0), 5.0); gl_FragColor.rgb += diffuseColor.rgb * uLSunC * bl * (0.25 + lN * 0.35); }   // güneşe karşı yapraktan ışık geçer`);
      sh.fragmentShader = f;
    }
    function leafOne(m, o, on) { if (on) { m.onBeforeCompile = function (sh, r) { if (o.obc) o.obc.call(this, sh, r); leafPatch(sh); }; m.customProgramCacheKey = function () { return (o.key ? o.key.call(this) : '') + '|leafR2'; }; } else { m.onBeforeCompile = o.obc; m.customProgramCacheKey = o.key; } m.needsUpdate = true; }
    function leafScan() {   // ağaç ve çam yaprak malzemeleri (rengine göre); yeni bölgede yüklenenler de
      const bt = G.BAKED_TREE; if (bt && !S.LM.has(bt)) { const r = { obc: bt.onBeforeCompile, key: bt.customProgramCacheKey }; S.LM.set(bt, r); if (S.leafOn) leafOne(bt, r, true); }   // köy ağaçları: yapraklar köşe renkli tek malzemede
      G.scene.traverse(o => { if (!o.isMesh || !o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { if (!m.isMeshStandardMaterial || S.LM.has(m) || !m.color) continue; if (LEAF_HEX.has(m.color.getHex()) && !m.map) { const r = { obc: m.onBeforeCompile, key: m.customProgramCacheKey }; S.LM.set(m, r); if (S.leafOn) leafOne(m, r, true); } } });
    }
    function leafSet(on) {
      if (on === S.leafOn) { if (on) leafScan(); return; } S.leafOn = on;
      for (const [m, o] of S.LM) leafOne(m, o, on);
      if (on) leafScan();
    }

    function mode(q, rtx) {
      const real = q === 'ultra'; S.q = q; S.real = real;
      try { G.SKY.m.material.uniforms.uReal.value = real ? 1 : 0; } catch (e) {}
      // yumuşak gölge (yalnız en yüksek ayarda)
      const st = real ? T.PCFSoftShadowMap : T.PCFShadowMap;
      if (R.shadowMap.type !== st) { R.shadowMap.type = st; G.scene.traverse(o => { if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.needsUpdate = true; }); }
      leafSet(real && ld('sftYaprak', true));
      S.grassBase = G.grassGeo ? G.grassGeo.instanceCount : -1; S.grassK = 1;
    }
    const SD = new T.Vector3();
    function update() {
      const C = G.camera, sun = G.sun, sc = G.SUNGLOW && G.SUNGLOW.c;
      if (sun) { SD.copy(sun.position); if (sun.target) SD.sub(sun.target.position); SD.normalize(); }
      if (S.haze) { const u = S.haze.uniforms, f = G.scene.fog, A = G.curArea, hub = A === G.AREAS.hub, box = A && A.box;
        C.updateMatrixWorld(); if (u.uProjInv) u.uProjInv.value.copy(C.projectionMatrixInverse); u.hzCamW.value.copy(C.matrixWorld); u.hzCam.value.copy(C.position); u.hzSun.value.copy(SD);
        if (f) u.hzCol.value.copy(f.color); if (sc) u.hzSunC.value.copy(sc).multiplyScalar(.9); else u.hzSunC.value.setRGB(1, .85, .6);
        const N = G.DAY ? G.DAY.N || 0 : 0; u.hzK.value = box ? 0 : 1; u.hzDens.value = (hub ? .0024 : .0016) * (1 - N * .5); u.hzY0.value = 0; }
      if (S.vivid) { const u = S.vivid.uniforms, pr = R.getPixelRatio(); u.uRes.value.set(innerWidth * pr, innerHeight * pr); u.uTime.value = performance.now() * .001; S.vivid.enabled = S.filt; }
      if (S.leafOn) { LU.uLSun.value.copy(SD); if (sc) LU.uLSunC.value.copy(sc); if (G.curArea !== S.lastA) { S.lastA = G.curArea; S.scanT = 3; } if (S.scanT > 0 && (S.scanT -= 1 / 60) <= 0) leafScan(); }
    }

    /* ---------- ⚡ kasma önleyiciler ---------- */
    function pre() {
      const now = performance.now(), d = now - S.last; S.last = now; if (d > 0 && d < 250) S.ft += (d - S.ft) * .05;
      const sm = R.shadowMap; if (!sm.enabled) return;
      // gölge haritası: hızlıyken her kare, yavaşken 2–3 karede bir (gölgeler aynı kalır, ekran kartı rahatlar)
      const N = S.ft < 22 ? 1 : S.ft < 38 ? 2 : 3; sm.autoUpdate = false; if (++S.shI >= N) { S.shI = 0; sm.needsUpdate = true; }
      // çimen: uzun süre yavaşsa seyrekleşir, hızlanınca geri gelir
      S.gT += d; if (S.gT > 2000 && S.grassBase > 0 && G.grassGeo && !G.GFX.toast) { S.gT = 0; const k0 = S.grassK;
        if (S.ft > 40) S.grassK = Math.max(.4, S.grassK - .12); else if (S.ft < 24) S.grassK = Math.min(1, S.grassK + .06);
        if (S.grassK !== k0) G.grassGeo.instanceCount = Math.round(S.grassBase * S.grassK); }
    }

    /* ---------- ⚙️ ayarlar: 🎨 canlı filtre · 🎯 kasma önleyici ---------- */
    try {
      const sel = document.getElementById('sGfx'), row = sel && sel.closest('div');
      if (row && !document.getElementById('sCanli')) {
        row.insertAdjacentHTML('afterend', `<label class="ck"><input type="checkbox" id="sCanli"> 🎨 ${G.adT('Canlı filtre (💎 Ultra / 🚀 RTX: fotoğraf gibi renk, pus, gerçekçi gökyüzü)')}</label>
          <label class="ck"><input type="checkbox" id="sOdak"> 🎯 ${G.adT('Kasma önleyici: ekranda olmayan insanlar ve arabalar yavaşlar / durur')}</label>`);
        const a = document.getElementById('sCanli'), b = document.getElementById('sOdak');
        a.checked = S.filt; b.checked = !!(G.FOCUS && G.FOCUS.always);
        a.addEventListener('change', () => { S.filt = a.checked; sv('sftCanliFiltre', S.filt); if (S.vivid) S.vivid.enabled = S.filt; });
        b.addEventListener('change', () => { if (G.FOCUS) G.FOCUS.always = b.checked; sv('sftOdak', b.checked); });
        for (const el of [a, b]) for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true });
      }
    } catch (e) { console.warn('gercek ayar', e); }

    function post() { R.shadowMap.autoUpdate = true; }
    window.__gercek = { build, mode, update, pre, post, S };
    // açılışta grafik zaten kurulmuştu: bir kez yeniden kur ki pus ve filtre eklensin
    try { const q = G.GFX.q; if (q === 'ultra') G.gfxBuild(); else mode(q, G.GFX.rtx); } catch (e) { console.warn('gercek kur', e); }
  }
  boot();
})();
