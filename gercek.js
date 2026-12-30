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
      S.haze = S.vivid = null; S.depth = null;
      if (q === 'high' && !G.IS_COARSE) {   // ✨ Yüksek'te de canlı renk + keskinlik (pus yalnız Ultra'da, derinlik ister)
        const vv = new G.ShaderPass(VividShader); vv.uniforms.uVib.value = .26; vv.uniforms.uSharp.value = .28; vv.uniforms.uGrain.value = .01; vv.b0 = [.26, .22, .28, .01]; const fi = c.passes.findIndex(p => p.material && p.material.uniforms && p.material.uniforms.resolution);
        if (fi >= 0) c.insertPass(vv, fi); else c.addPass(vv); S.vivid = vv; vv.enabled = S.filt; return; }
      if (q !== 'ultra') return;
      const rt1 = c.renderTarget1, rt2 = c.renderTarget2;
      if (rt1.depthTexture && rt2 && (!rt2.depthTexture || rt2.depthTexture === rt1.depthTexture || rt2.depthTexture.source === rt1.depthTexture.source)) {   // kopya hedef aynı derinliği paylaşırsa okurken yazılır, ekran kararır
        const d2 = new T.DepthTexture(rt2.width, rt2.height); d2.type = T.UnsignedIntType; rt2.depthTexture = d2; }
      // sahnenin çizildiği hedefin derinliği (kareler arasında hedefler yer değiştirir)
      const rp = c.passes.find(p => p.scene && p.camera && !p.uniforms);
      if (rp && !rp.__gercek) { const r0 = rp.render.bind(rp); rp.render = function (rd, wb, rb, ...a) { const r = r0(rd, wb, rb, ...a); S.depth = G.farDepth || rb && rb.depthTexture; return r; }; rp.__gercek = true; }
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
      const st = real || (q === 'high' && !G.IS_COARSE && !(G.AKICI && G.AKICI.lvl >= 2)) ? T.PCFSoftShadowMap : T.PCFShadowMap;   // ✨ Yüksek'te de yumuşak gölge (kasma önleyici kapatabilir)
      if (R.shadowMap.type !== st) { R.shadowMap.type = st; G.scene.traverse(o => { if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.needsUpdate = true; }); }
      leafSet(CF.leaf === 'off' || !ld('sftYaprak', true) ? false : CF.leaf === 'always' ? q !== 'low' : real);
      natGround(CF.nat && q !== 'low'); natQuality(q); S.sunCast = G.sun ? G.sun.castShadow : true; S.shKey = ''; shadowApply();
      S.grassBase = G.grassGeo ? G.grassGeo.instanceCount : -1; S.grassK = 1;
    }
    const SD = new T.Vector3();
    function update() {
      const C = G.camera, sun = G.sun, sc = G.SUNGLOW && G.SUNGLOW.c;
      if (sun) { SD.copy(sun.position); if (sun.target) SD.sub(sun.target.position); SD.normalize(); }
      if (S.haze) { const u = S.haze.uniforms, f = G.scene.fog, A = G.curArea, hub = A === G.AREAS.hub, box = A && A.box;
        C.updateMatrixWorld(); if (u.uProjInv) u.uProjInv.value.copy(C.projectionMatrixInverse); u.hzCamW.value.copy(C.matrixWorld); u.hzCam.value.copy(C.position); u.hzSun.value.copy(SD);
        if (f) u.hzCol.value.copy(f.color); if (sc) u.hzSunC.value.copy(sc).multiplyScalar(.9); else u.hzSunC.value.setRGB(1, .85, .6);
        const N = G.DAY ? G.DAY.N || 0 : 0; const hk = CF.save ? 0 : CF.hazeK; u.hzK.value = box || hk <= 0 ? 0 : Math.min(1, hk); u.hzDens.value = (hub ? .0024 : .0016) * (1 - N * .5) * Math.max(hk, .01); u.hzY0.value = 0; }
      { const hub = G.curArea === G.AREAS.hub; if (hub && CF.nat && S.q !== 'low' && !NAT.built && G.TERR && G.TERR.built) { try { natBuild(); } catch (e) { console.warn('doğa', e); } } if (NAT.g) NAT.g.visible = hub && CF.nat && S.q !== 'low'; }
      if (S.vivid) { const u = S.vivid.uniforms, pr = R.getPixelRatio(); u.uRes.value.set(innerWidth * pr, innerHeight * pr); u.uTime.value = performance.now() * .001; S.vivid.enabled = S.filt; const g = G.GOZ, o = g.eski, b = S.vivid.b0 || [.32, .22, .35, .018]; u.uVib.value = b[0] * (o ? 1 : g.can); u.uCurve.value = b[1] * (o ? 1 : g.kon); u.uSharp.value = b[2] * (o ? 1 : g.kes * 1.4); u.uGrain.value = b[3] * (o ? 1 : g.gren); }
      if (S.leafOn) { LU.uLSun.value.copy(SD); if (sc) LU.uLSunC.value.copy(sc); if (G.curArea !== S.lastA) { S.lastA = G.curArea; S.scanT = 3; } if (S.scanT > 0 && (S.scanT -= 1 / 60) <= 0) leafScan(); }
    }

    /* ---------- ⚡ kasma önleyiciler ---------- */
    function pre() {
      const now = performance.now(), d = now - S.last; S.last = now; if (d > 0 && d < 250) S.ft += (d - S.ft) * .05; hudTick(d);
      const sm = R.shadowMap; if (!sm.enabled) return;
      // gölge haritası: hızlıyken her kare, yavaşken 2–3 karede bir (gölgeler aynı kalır, ekran kartı rahatlar)
      const N = S.ft < 22 ? 1 : S.ft < 38 ? 2 : 3; sm.autoUpdate = false; if (++S.shI >= N) { S.shI = 0; sm.needsUpdate = true; }
      // çimen: uzun süre yavaşsa seyrekleşir, hızlanınca geri gelir
      S.gT += d; if (S.gT > 2000 && S.grassBase > 0 && G.grassGeo && !G.GFX.toast) { S.gT = 0; const k0 = S.grassK;
        if (S.ft > 40) S.grassK = Math.max(.4, S.grassK - .12); else if (S.ft < 24) S.grassK = Math.min(1, S.grassK + .06);
        const gu = CF.save ? .45 : CF.grass, want = Math.round(S.grassBase * S.grassK * gu); if (G.grassGeo.instanceCount !== want) G.grassGeo.instanceCount = want; for (const m of G.GRASS_FAR) m.geometry.instanceCount = Math.round(m.userData.n * gu); }
    }



    /* ======================= 🌄 GERÇEKÇİLİK ve ⚡ PERFORMANS AYARLARI ======================= */
    const lv = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
    const ls = (k, v) => { try { localStorage.setItem(k, String(v)); } catch (e) {} };
    const CF = { nat: lv('sftDoga', '1') === '1', hazeK: +lv('sftPus', '1'), leaf: lv('sftYaprakMod', 'ultra'), cap: +lv('sftFpsSinir', '0'), shadow: lv('sftGolge', 'normal'), grass: +lv('sftCim', '1'), hud: lv('sftFpsGoster', '1') === '1', save: lv('sftPil', '0') === '1' };
    S.CF = CF;

    /* ---------- 🎞️ FPS sınırı ---------- */
    let capLast = 0;
    function skip(t) { const cap = CF.save ? 30 : CF.cap; if (!cap) return false; if (t - capLast < 1000 / cap - 1.5) return true; capLast = t; return false; }

    /* ---------- 📶 köşede küçük FPS ve internet ---------- */
    const hudEl = document.createElement('div'); hudEl.id = 'sftNetFps';
    hudEl.style.cssText = 'position:fixed;right:calc(6px + env(safe-area-inset-right));bottom:calc(4px + env(safe-area-inset-bottom));z-index:40;pointer-events:none;display:flex;align-items:center;gap:4px;font:700 10px ui-monospace,Menlo,monospace;color:#fff;background:rgba(0,0,0,.32);border-radius:7px;padding:2px 5px;opacity:.85;text-shadow:0 1px 1px rgba(0,0,0,.6)';
    hudEl.innerHTML = '<span class="f">-- FPS</span><svg width="14" height="11" viewBox="0 0 14 11"><rect x="0" y="8" width="2.4" height="3" rx=".6"/><rect x="3.8" y="5.5" width="2.4" height="5.5" rx=".6"/><rect x="7.6" y="3" width="2.4" height="8" rx=".6"/><rect x="11.4" y="0" width="2.4" height="11" rx=".6"/></svg><span class="m"></span>';
    document.body.appendChild(hudEl);
    const hf = hudEl.querySelector('.f'), hbars = [...hudEl.querySelectorAll('rect')], hm = hudEl.querySelector('.m');
    let fpsN = 0, fpsT = 0;
    function hudTick(d) {
      hudEl.style.display = CF.hud ? 'flex' : 'none'; if (!CF.hud) return;
      fpsN++; fpsT += d; if (fpsT < 500) return;
      const fps = Math.round(fpsN * 1000 / fpsT); fpsN = 0; fpsT = 0;
      hf.textContent = fps + ' FPS'; hf.style.color = fps >= 50 ? '#7dff9a' : fps >= 30 ? '#ffe066' : '#ff6b6b';
      const on = navigator.onLine !== false, c = navigator.connection || {}, rtt = c.rtt, et = c.effectiveType;
      let bars = 4, col = '#7dff9a';
      if (!on) { bars = 0; col = '#ff6b6b'; } else if (rtt != null) { bars = rtt < 120 ? 4 : rtt < 300 ? 3 : rtt < 700 ? 2 : 1; col = bars >= 3 ? '#7dff9a' : bars === 2 ? '#ffe066' : '#ff6b6b'; } else if (et) { bars = et === '4g' ? 4 : et === '3g' ? 3 : 2; col = bars >= 3 ? '#7dff9a' : '#ffe066'; }
      hbars.forEach((r, i) => { r.setAttribute('fill', i < bars ? col : 'rgba(255,255,255,.25)'); });
      let mp = ''; try { const N = G.fx && G.fx.api.net; if (N && N.on) { const n = Object.keys(N.players || {}).length; mp = '👥' + n; try { const M = G.MPLOW; if (M) mp += ' ' + (M.on ? '🐢' : '') + (M.kbps || 0).toFixed(1) + 'KB/s'; } catch (e) {} } } catch (e) {}
      hm.textContent = on ? mp : '✕';
      hudEl.title = on ? (rtt != null ? 'ping ~' + rtt + ' ms' : 'çevrimiçi') : 'internet yok';
    }

    /* ---------- ☀️ fiziksel güneş: diyafram yıldızı (6 kol) ve altıgen hayalet halkalar ---------- */
    const starTex = (() => { const Z = 512, c = document.createElement('canvas'); c.width = c.height = Z; const g = c.getContext('2d'); g.translate(Z / 2, Z / 2); g.globalCompositeOperation = 'lighter';
      const spike = (a, len, w, rgb, al) => { g.save(); g.rotate(a); const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, `rgba(${rgb},${al})`); gr.addColorStop(.25, `rgba(${rgb},${al * .35})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -w); g.lineTo(len, 0); g.lineTo(0, w); g.fill(); g.restore(); };
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .26; spike(a, Z * .49, 2.2, '255,170,140', .45); spike(a, Z * .45, 1.8, '170,255,190', .45); spike(a, Z * .41, 1.6, '160,190,255', .5); }   // renk saçılması: uçlar kırmızımsı
      for (let i = 0; i < 6; i++) spike(i / 6 * Math.PI * 2 + .26 + Math.PI / 6, Z * .22, 1.2, '255,255,255', .18);
      const core = g.createRadialGradient(0, 0, 0, 0, 0, Z * .12); core.addColorStop(0, 'rgba(255,255,255,.9)'); core.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = core; g.fillRect(-Z / 2, -Z / 2, Z, Z);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
    const hexTex = (() => { const Z = 128, c = document.createElement('canvas'); c.width = c.height = Z; const g = c.getContext('2d'); g.translate(Z / 2, Z / 2);
      const hex = r => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .26; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); };
      g.filter = 'blur(2px)'; hex(Z * .44); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke();
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
    const flOrig = { rays: null, sr: null, gh: null };
    function sunPhys(on) {
      const FL = G.FL, SR = G.sunRays, SN = G.SUN; if (!FL || !SN) return; SN.phys = on;
      if (!flOrig.rays) { flOrig.rays = FL.rays.material.map; flOrig.sr = SR && SR.material.map; flOrig.gh = FL.ghosts.map(g => g.m.material.map); }
      FL.rays.material.map = on ? starTex : flOrig.rays; if (SR) SR.material.map = on ? starTex : flOrig.sr;
      FL.ghosts.forEach((g, i) => { g.m.material.map = on ? hexTex : flOrig.gh[i]; g.m.material.color.setHex(on ? [0xbfe0ff, 0xffd9a0, 0xc8ffd8, 0xffc0d8, 0xd0c8ff, 0xfff0c0][i % 6] : g.m.material.color.getHex()); g.m.material.needsUpdate = true; });
      FL.rays.material.needsUpdate = true; if (SR) SR.material.needsUpdate = true;
    }

    /* ---------- 🪨 doğal zemin: çıplak kum / toprak / kaya yamaları (çakıl yok) ---------- */
    let natApplied = null;
    function natGround(on) {
      const TR = G.TERR; if (!TR || !TR.tex || !TR.bare) return; if (natApplied === on) return; natApplied = on;
      const d = TR.tex.image.data, b = TR.bare; for (let k = 0; k < b.length; k++) d[k * 4 + 3] = on ? 255 - Math.round(b[k] * .97) : 255;
      TR.tex.needsUpdate = true; if (G.NAT_U) G.NAT_U.value = on ? 1 : 0;
    }

    /* ---------- 🌿 doğa süsleri: kayalar, devrik kütükler, dallar, mantarlar, eğrelti otları, yaprak döküntüsü ---------- */
    const NAT = { g: null, list: [], obs: [], built: false };
    const h3 = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
    function geoMerge(parts) {   // [{ geo, col: (x,y,z,nx,ny,nz) => [r,g,b] }]
      let n = 0; const gs = parts.map(p => { const g = p.geo.index ? p.geo.toNonIndexed() : p.geo; g.computeVertexNormals(); n += g.attributes.position.count; return { g, col: p.col }; });
      const P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
      for (const { g, col } of gs) { const a = g.attributes.position, nm = g.attributes.normal; for (let i = 0; i < a.count; i++, o++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); P.set([x, y, z], o * 3); Nn.set([nm.getX(i), nm.getY(i), nm.getZ(i)], o * 3); C.set(col(x, y, z, nm.getX(i), nm.getY(i), nm.getZ(i)), o * 3); } }
      const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(Nn, 3)); out.setAttribute('color', new T.BufferAttribute(C, 3)); out.computeBoundingSphere(); return out;
    }
    function rockGeo(seed) { const g = new T.IcosahedronGeometry(1, 1).toNonIndexed(), a = g.attributes.position;
      const key = (x, y, z) => Math.round(x * 50) + ',' + Math.round(y * 50) + ',' + Math.round(z * 50), D = new Map();
      for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = key(x, y, z); if (!D.has(k)) D.set(k, 1 + (h3(x * 3 + seed, y * 3, z * 3) - .5) * .5); const f = D.get(k); a.setXYZ(i, x * f, y * f * (.55 + seed % 3 * .08), z * f); }
      return geoMerge([{ geo: g, col: (x, y, z, nx, ny) => { const v = .42 + h3(x * 5, y * 5, z * 5 + seed) * .16, moss = ny > .5 && h3(x * 2, z * 2, seed) > .45 ? .45 : 0; return [v * (1 - moss) + .3 * moss, v * (1 - moss) + .4 * moss, v * .95 * (1 - moss) + .16 * moss].map(c => c * (y < -.1 ? .72 : 1)); } }]); }
    function logGeo() { const L = 2.6, b = new T.CylinderGeometry(.24, .27, L, 12, 3, true).rotateZ(Math.PI / 2), c1 = new T.CircleGeometry(.24, 12).rotateY(Math.PI / 2).translate(L / 2, 0, 0), c2 = new T.CircleGeometry(.27, 12).rotateY(-Math.PI / 2).translate(-L / 2, 0, 0);
      return geoMerge([{ geo: b, col: (x, y, z, nx, ny) => ny > .55 && h3(x * 3, 0, z * 2) > .35 ? [.22, .36, .12] : [.28 + h3(x * 9, y * 9, 0) * .08, .19, .11] }, { geo: c1, col: (x, y, z) => { const r = Math.hypot(y, z); return Math.sin(r * 60) > .3 ? [.62, .46, .28] : [.72, .56, .36]; } }, { geo: c2, col: (x, y, z) => { const r = Math.hypot(y, z); return Math.sin(r * 60) > .3 ? [.6, .45, .27] : [.7, .55, .35]; } }]); }
    function branchGeo() { const a = new T.CylinderGeometry(.018, .028, .9, 5).rotateZ(Math.PI / 2), b = new T.CylinderGeometry(.01, .016, .42, 5).rotateZ(Math.PI / 2 - .6).translate(.18, .0, .12), c = new T.CylinderGeometry(.008, .012, .28, 4).rotateZ(Math.PI / 2 + .7).translate(-.22, 0, -.09);
      return geoMerge([a, b, c].map(geo => ({ geo, col: () => [.3, .21, .13] }))); }
    function mushGeo(red) { const st = new T.CylinderGeometry(.022, .03, .11, 8).translate(0, .055, 0), cap = new T.SphereGeometry(.065, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .62, 1).translate(0, .1, 0);
      return geoMerge([{ geo: st, col: () => [.9, .88, .8] }, { geo: cap, col: (x, y, z, nx, ny) => red ? (h3(x * 40, y * 40, z * 40) > .82 && ny > .3 ? [.95, .93, .9] : [.78, .1, .06]) : [.5 + h3(x * 30, 0, z * 30) * .1, .33, .18] }]); }
    function fernGeo() { const parts = []; for (let i = 0; i < 7; i++) { const g = new T.PlaneGeometry(.11, .62, 1, 5), a = g.attributes.position; for (let k = 0; k < a.count; k++) { const y = a.getY(k) + .31, w = Math.sin(Math.min(1, y / .62) * Math.PI) * (a.getX(k) > 0 ? 1 : -1) * .055; a.setXYZ(k, w, y * .85, y * y * .55); } g.rotateY(i / 7 * Math.PI * 2 + h3(i, 0, 0) * .5); parts.push({ geo: g, col: (x, y) => [.16 + y * .12, .36 + y * .2, .1] }); } return geoMerge(parts); }
    function natOk(x, z) { const TR = G.TERR, r = Math.hypot(x, z); if (!TR || r < 10 || r > TR.R - 10) return false; try { if (G.detailMask(x, z) < .6) return false; } catch (e) {} for (const o of A_obs()) { if (o.pass) continue; const dx = Math.abs(o.x - x), dz = Math.abs(o.z - z); if (o.box ? dx < o.hx + .8 && dz < o.hz + .8 : Math.hypot(dx, dz) < (o.r || 0) + .6) return false; } return true; }
    const A_obs = () => G.obstacles || [];
    function natBuild() {
      if (NAT.built || !G.TERR || !G.TERR.built) return; NAT.built = true;
      const g = NAT.g = new T.Group(); g.name = 'doga'; G.scene.add(g); const TR = G.TERR, th = (x, z) => G.terrH(x, z);
      const mk = (geo, n, o = {}) => { const m = new T.InstancedMesh(geo, new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .92, flatShading: !!o.flat, side: o.ds ? T.DoubleSide : T.FrontSide }, o.mat || {})), n); m.castShadow = !!o.cast; m.receiveShadow = true; m.count = 0; m.frustumCulled = false; m.userData.max = n; g.add(m); NAT.list.push(m); return m; };
      const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), Pv = new T.Vector3(), Sv = new T.Vector3();
      const put = (m, x, y, z, ry, s, rx = 0, rz = 0, sy) => { if (m.count >= m.userData.max) return false; E.set(rx, ry, rz, 'YXZ'); Q.setFromEuler(E); Pv.set(x, y, z); Sv.set(s, sy || s, s); M4.compose(Pv, Q, Sv); m.setMatrixAt(m.count++, M4); return true; };
      const trees = []; for (const k of ['tree', 'pine']) for (const h of (G.slotHolders[k] || [])) { const p = new T.Vector3(); h.getWorldPosition(p); if (Math.hypot(p.x, p.z) < TR.R - 5) trees.push(p); }
      const R = Math.random; let seed = 1; const rr = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };   // her açılışta aynı yerler
      // kayalar: çoğu çıplak yamalarda, bir kısmı çimende; büyükler üstüne çıkılabilir
      const rocks = [0, 1, 2].map(s => mk(rockGeo(s * 7 + 1), 90, { flat: true, cast: true }));
      const N = TR.N, cell = TR.cell; let tries = 0, placed = 0;
      while (placed < 120 && tries++ < 9000) {
        let x, z; if (rr() < .62) { const k = Math.floor(rr() * N * N); if (TR.bare[k] < 120) continue; x = -TR.R + ((k % N) + rr()) * cell; z = -TR.R + (Math.floor(k / N) + rr()) * cell; } else { const a = rr() * Math.PI * 2, r = 12 + rr() * (TR.R - 24); x = Math.cos(a) * r; z = Math.sin(a) * r; }
        if (!natOk(x, z)) continue; const big = rr() < .3, s = big ? .75 + rr() * .7 : .5 + Math.pow(rr(), 2) * .35;   // 🚫 küçük çakıl yok: en küçük taş yarım metre
        if (put(rocks[placed % 3], x, th(x, z) - s * .28, z, rr() * 6.3, s, (rr() - .5) * .4, (rr() - .5) * .4)) { placed++; if (s > .6) { const top = th(x, z) + s * .45; NAT.obs.push({ x, z, r: s * .85, h: top, top, stand: true, pass: false, nat: 1 }); } }
      }
      // ağaç dibi: devrik kütükler, dallar, mantarlar, eğrelti otları, yaprak döküntüsü
      const logs = mk(logGeo(), 18, { cast: true }), br = mk(branchGeo(), 320), mr = mk(mushGeo(true), 90), mb = mk(mushGeo(false), 90), fe = mk(fernGeo(), 170, { ds: true, mat: { roughness: .8 } });
      const lf = new T.InstancedMesh(new T.PlaneGeometry(.1, .07).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ roughness: .9, side: T.DoubleSide }), 1100); lf.count = 0; lf.frustumCulled = false; lf.receiveShadow = true; lf.userData.max = 1100; g.add(lf); NAT.list.push(lf);
      const LC = [0x8a5a2b, 0xb07a2a, 0x6b4a22, 0xc9a13a, 0x7a3b1f, 0x9c8a3c].map(c => new T.Color(c));
      for (let i = trees.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [trees[i], trees[j]] = [trees[j], trees[i]]; }
      for (const t of trees) {
        const near = (r0, r1) => { for (let k = 0; k < 6; k++) { const a = rr() * Math.PI * 2, r = r0 + rr() * (r1 - r0), x = t.x + Math.cos(a) * r, z = t.z + Math.sin(a) * r; if (natOk(x, z)) return [x, z]; } return null; };
        if (logs.count < 18 && rr() < .1) { const q = near(3, 6); if (q) { const ry = rr() * 6.3, y = th(q[0], q[1]) + .18; put(logs, q[0], y, q[1], ry, 1); for (const k of [-.9, .9]) NAT.obs.push({ x: q[0] + Math.cos(ry) * k, z: q[1] - Math.sin(ry) * k, r: .32, h: y + .26, top: y + .26, stand: true, pass: false, nat: 1 });
          for (let k = 0; k < 4; k++) { const mx = q[0] + (rr() - .5) * 1.6, mz = q[1] + (rr() - .5) * 1.6; put(rr() < .5 ? mr : mb, mx, th(mx, mz), mz, rr() * 6.3, .7 + rr() * .6); } } }
        for (let k = 0; k < 2; k++) { const q = near(1, 5); if (q) put(br, q[0], th(q[0], q[1]) + .02, q[1], rr() * 6.3, .7 + rr() * .7, 0, (rr() - .5) * .1); }
        if (rr() < .45) { const q = near(1.2, 3.5); if (q) { const n = 2 + Math.floor(rr() * 4), red = rr() < .4; for (let k = 0; k < n; k++) { const mx = q[0] + (rr() - .5) * .7, mz = q[1] + (rr() - .5) * .7; put(red ? mr : mb, mx, th(mx, mz), mz, rr() * 6.3, .6 + rr() * .8); } } }
        if (rr() < .5) { const q = near(1, 3); if (q) put(fe, q[0], th(q[0], q[1]), q[1], rr() * 6.3, .8 + rr() * .7); }
        for (let k = 0; k < 7; k++) { const q = near(.6, 3.8); if (!q || lf.count >= 1100) continue; E.set((rr() - .5) * .5, rr() * 6.3, (rr() - .5) * .5, 'YXZ'); Q.setFromEuler(E); Pv.set(q[0], th(q[0], q[1]) + .025, q[1]); Sv.setScalar(.8 + rr() * .6); M4.compose(Pv, Q, Sv); lf.setMatrixAt(lf.count, M4); lf.setColorAt(lf.count++, LC[Math.floor(rr() * LC.length)]); }
      }
      for (const m of NAT.list) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.userData.full = m.count; }
      for (const o of NAT.obs) A_obs().push(o);
      natQuality(S.q);
    }
    function natQuality(q) { const f = !CF.nat ? 0 : ({ low: 0, mid: .45, high: .75, ultra: 1 }[q] ?? .75); for (const m of NAT.list) if (G.icOff) G.icOff(m); for (const m of NAT.list) m.count = Math.round((m.userData.full || 0) * f); if (NAT.g) NAT.g.visible = f > 0 && G.curArea === G.AREAS.hub; }

    /* ---------- ⚙️ ayarlar: 🎨 canlı filtre · 🎯 kasma önleyici · 🌄 gerçekçilik · ⚡ performans ---------- */
    function shadowApply() {
      const sun = G.sun; if (!sun) return; const want = CF.save ? 'low' : CF.shadow; if (S.shKey === want + S.q) return; S.shKey = want + S.q;
      if (want === 'off') { sun.castShadow = false; return; }
      sun.castShadow = S.sunCast !== false; const sr = want === 'low' ? 1024 : S.q === 'ultra' ? 4096 : (G.IS_COARSE ? 2048 : 4096);
      if (sun.shadow.mapSize.x !== sr) { sun.shadow.mapSize.set(sr, sr); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    }
    try {
      const sel = document.getElementById('sGfx'), row = sel && sel.closest('div'), t = s => G.adT(s);
      if (row && !document.getElementById('sCanli')) {
        row.insertAdjacentHTML('afterend', `<label class="ck"><input type="checkbox" id="sCanli"> 🎨 ${t('Canlı filtre (her grafik ayarında)')}</label>
          <label class="ck"><input type="checkbox" id="sOdak"> 🎯 ${t('Kasma önleyici: ekranda olmayan insanlar ve arabalar yavaşlar / durur')}</label>
          <div id="sftOpt" style="margin:8px 0;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.06)">
            <div style="font-weight:800;margin:2px 0 6px">🌄 ${t('Gerçekçilik')}</div>
            <label class="ck"><input type="checkbox" id="sFizGun"> ☀️ ${t('Fiziksel güneş parlaması (diyafram yıldızı, alçak güneşte turuncu, doğal kamaşma)')}</label>
            <label class="ck"><input type="checkbox" id="sGozUy"> 👁️ ${t('Göz uyumu: güneşe bakınca çevre biraz kararır')}</label>
            <label class="ck"><input type="checkbox" id="sDoga"> 🪨 ${t('Doğal zemin ve doğa: kum, toprak, kaya, kütük, dal, mantar, eğrelti, yaprak')}</label>
            <div class="sftRow">🌫️ ${t('Hava pusu')} <select id="sPus"><option value="0">${t('Kapalı')}</option><option value="0.6">${t('Hafif')}</option><option value="1">${t('Normal')}</option><option value="1.6">${t('Yoğun')}</option></select></div>
            <div class="sftRow">🌳 ${t('Gerçekçi yapraklar')} <select id="sYap"><option value="ultra">${t("Yalnız 💎 Ultra'da")}</option><option value="always">${t('Her kalitede')}</option><option value="off">${t('Kapalı')}</option></select></div>
            <div style="font-weight:800;margin:10px 0 6px">⚡ ${t('Performans')}</div>
            <div class="sftRow">🎞️ ${t('FPS sınırı')} <select id="sCap"><option value="0">${t('Sınırsız')}</option><option value="60">60</option><option value="45">45</option><option value="30">30 ${t('(serin, az pil)')}</option></select></div>
            <div class="sftRow">🌑 ${t('Gölgeler')} <select id="sGol"><option value="normal">${t('Normal')}</option><option value="low">${t('Düşük')}</option><option value="off">${t('Kapalı')}</option></select></div>
            <div class="sftRow">🌿 ${t('Çimen')} <select id="sCim"><option value="1">${t('Çok')}</option><option value="0.65">${t('Orta')}</option><option value="0.35">${t('Az')}</option></select></div>
            <label class="ck"><input type="checkbox" id="sPil"> 🔋 ${t('Pil tasarrufu: 30 FPS, düşük gölge, az çimen, pus kapalı')}</label>
            <label class="ck"><input type="checkbox" id="sFpsG"> 📶 ${t('Köşede küçük FPS ve internet göstergesi')}</label>
            <label class="ck"><input type="checkbox" id="sAkici"> 🛡️ ${t('Akıllı kasma önleyici: kare hızı düşünce efektleri sırayla kısar, düzelince geri açar')}</label>
            <div class="sftRow">📶 ${t('Düşük internet modu (çok oyunculu)')} <select id="sDNet"><option value="auto">${t('Otomatik')}</option><option value="on">${t('Açık')}</option><option value="off">${t('Kapalı')}</option></select></div>
          </div>`);
        const st = document.createElement('style'); st.textContent = '#sftOpt .sftRow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:5px 0;font-size:14px}#sftOpt select{max-width:58%}'; document.head.appendChild(st);
        const $ = id => document.getElementById(id), on = (id, ev, f) => { const el = $(id); el.addEventListener(ev, f); for (const e2 of ['pointerdown', 'mousedown', 'touchstart', 'click']) el.addEventListener(e2, e => e.stopPropagation(), { passive: true }); return el; };
        const a = on('sCanli', 'change', () => { S.filt = a.checked; sv('sftCanliFiltre', S.filt); if (S.vivid) S.vivid.enabled = S.filt; }); a.checked = S.filt;
        const b = on('sOdak', 'change', () => { if (G.FOCUS) G.FOCUS.always = b.checked; sv('sftOdak', b.checked); }); b.checked = !!(G.FOCUS && G.FOCUS.always);
        const fg = on('sFizGun', 'change', () => { sunPhys(fg.checked); sv('sftFizikGunes', fg.checked); }); fg.checked = !!(G.SUN && G.SUN.phys);
        const gu = on('sGozUy', 'change', () => { if (G.SUN) G.SUN.adapt = gu.checked; sv('sftGozUyum', gu.checked); }); gu.checked = !!(G.SUN && G.SUN.adapt);
        const dg = on('sDoga', 'change', () => { CF.nat = dg.checked; ls('sftDoga', CF.nat ? '1' : '0'); natGround(CF.nat && S.q !== 'low'); natQuality(S.q); }); dg.checked = CF.nat;
        const pu = on('sPus', 'change', () => { CF.hazeK = +pu.value; ls('sftPus', pu.value); }); pu.value = String(CF.hazeK);
        const yp = on('sYap', 'change', () => { CF.leaf = yp.value; ls('sftYaprakMod', yp.value); mode(S.q, G.GFX.rtx); }); yp.value = CF.leaf;
        const cp = on('sCap', 'change', () => { CF.cap = +cp.value; ls('sftFpsSinir', cp.value); }); cp.value = String(CF.cap);
        const go = on('sGol', 'change', () => { CF.shadow = go.value; ls('sftGolge', go.value); shadowApply(); }); go.value = CF.shadow;
        const ci = on('sCim', 'change', () => { CF.grass = +ci.value; ls('sftCim', ci.value); S.gT = 99999; }); ci.value = String(CF.grass);
        const pl = on('sPil', 'change', () => { CF.save = pl.checked; ls('sftPil', CF.save ? '1' : '0'); S.shKey = ''; shadowApply(); S.gT = 99999; }); pl.checked = CF.save;
        const fh = on('sFpsG', 'change', () => { CF.hud = fh.checked; ls('sftFpsGoster', CF.hud ? '1' : '0'); }); fh.checked = CF.hud;
        const ak = on('sAkici', 'change', () => { ls('sftAkici', ak.checked ? '1' : '0'); if (G.AKICI) G.AKICI.set(ak.checked); }); ak.checked = lv('sftAkici', '1') === '1';
        const dn = on('sDNet', 'change', () => { ls('sftDusukNet', dn.value); try { G.MPLOW.mode = dn.value; G.mpLowEval(); } catch (e) {} }); dn.value = lv('sftDusukNet', 'auto');
        G.SETSYNC && G.SETSYNC.push && G.SETSYNC.push(() => { try { dn.value = G.MPLOW.mode; } catch (e) {} });
      }
    } catch (e) { console.warn('gercek ayar', e); }
    function post() { R.shadowMap.autoUpdate = true; }
    window.__gercek = { build, mode, update, pre, post, skip, S, NAT };
    try { sunPhys(!!(G.SUN && G.SUN.phys)); } catch (e) {}
    // açılışta grafik zaten kurulmuştu: bir kez yeniden kur ki pus ve filtre eklensin
    try { const q = G.GFX.q; if (q === 'ultra') G.gfxBuild(); else mode(q, G.GFX.rtx); } catch (e) { console.warn('gercek kur', e); }
  }
  boot();
})();
