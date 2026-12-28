/* 🚀 S.F.T · RTX 5000 modu (rtx.js) — sehir.js yükler; Ayarlar → Grafik → Kalite: "🚀 RTX 5000".
   Tarayıcıda gerçek ışın izleme yok; bunun yerine gerçeğe yakın görüntü için:
   · köşe/temas gölgeleri (ekran-uzayı ortam örtmesi, derinlikten), gökyüzünden yansımalar (çevre haritası),
   · asfalt ve kaldırım taşlarında yüzey dokusu (normal harita), gölge alanı kameranın önüne kayar (arkası çizilmez),
   · insanlar 3D model (takım elbiseli / iş kıyafetli, kadın-erkek karışık, her biri farklı renkte; Quaternius CC0),
   · denge fiziği: çarpınca sendeler, kollarını açıp dengesini toplar; sert çarpma ya da dev adımında düşüp kalkar,
   · bol animasyon: kuş sürüleri, rüzgârda uçuşan yapraklar, şehirde rögarlardan buhar. */
(function (G) {
'use strict';
const T = G.THREE, adT = s => G.adT(s), R = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0];
const V1 = new T.Vector3(), V2 = new T.Vector3(), M4 = new T.Matrix4(), Q1 = new T.Quaternion(), E1 = new T.Euler(), S1 = new T.Vector3();
const hash = i => { let h = Math.imul((i | 0) + 1, 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const RX = { on: false, ao: null, env: null, envN: -9, envT: 0, models: null, loading: false, scanT: 0, tripT: R(8, 16), stepD: 0, lastP: null, mats: [], birds: null, leaves: null, steam: [], steamT: 0, bumpT: 0, idc: 0 };

/* ---------- 🌑 köşe gölgeleri (derinlikten ortam örtmesi) ---------- */
const AOShader = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, uProjInv: { value: new T.Matrix4() }, uProj: { value: new T.Matrix4() }, uRes: { value: new T.Vector2(1, 1) }, uK: { value: 1.15 }, uR: { value: 1.4 }, uOn: { value: 1 }, uDof: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform mat4 uProjInv; uniform mat4 uProj; uniform vec2 uRes; uniform float uK; uniform float uR; uniform float uOn; uniform float uDof; varying vec2 vUv;
vec3 vp(vec2 uv) { float d = texture2D(tDepth, uv).x; vec4 p = uProjInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
  vec4 col = texture2D(tDiffuse, vUv); float d0 = texture2D(tDepth, vUv).x;
  if (uOn < 0.5 || d0 >= 0.99999) { gl_FragColor = col; return; }
  vec3 P = vp(vUv); vec3 N = normalize(cross(dFdx(P), dFdy(P))); if (dot(N, P) > 0.0) N = -N;
  float sr = clamp(uR * uProj[1][1] / max(0.1, -P.z) * 0.5, 2.0 / uRes.y, 0.1), occ = 0.0, rot = ign(gl_FragCoord.xy) * 6.2832;
  for (int i = 0; i < 12; i++) { float fi = float(i), a = fi * 2.39996 + rot, r = sqrt((fi + 0.5) / 12.0); vec2 uv2 = vUv + vec2(cos(a) * uRes.y / uRes.x, sin(a)) * r * sr;
    if (uv2.x < 0.0 || uv2.x > 1.0 || uv2.y < 0.0 || uv2.y > 1.0) continue;
    vec3 v = vp(uv2) - P; float L = length(v); occ += max(0.0, dot(N, v) / max(L, 1e-4) - 0.12) * (1.0 - smoothstep(uR * 0.5, uR * 1.8, L)); }
  float ao = clamp(1.0 - uK * occ / 12.0 * 1.7, 0.3, 1.0); ao = mix(1.0, ao, 1.0 - smoothstep(70.0, 180.0, -P.z));
  float br = smoothstep(90.0, 320.0, -P.z) * 1.6 * uDof;   // 🔭 uzak odak: çok uzaktaki şeyler göz / kamera gibi hafif yumuşar
  if (br > 0.05) { vec3 acc = col.rgb; float wn = 1.0; for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472 + rot; vec2 uv3 = vUv + vec2(cos(a), sin(a)) * br / uRes;
      float wd = step(d0 - 0.0004, texture2D(tDepth, uv3).x); acc += texture2D(tDiffuse, uv3).rgb * wd; wn += wd; } col.rgb = acc / wn; }
  gl_FragColor = vec4(col.rgb * ao, col.a);
}`
};
/* ---------- 📷 fotoğraf gibi renk: doğal yeşiller, sıcak ışık / serin gölge, yumuşak film eğrisi, kenarlarda hafif renk kayması ---------- */
const PhotoShader = {
  uniforms: { tDiffuse: { value: null }, uK: { value: 1 }, uRes: { value: new T.Vector2(1, 1) } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uK; uniform vec2 uRes; varying vec2 vUv;
vec3 rgb2hsv(vec3 c) { vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0); vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g)); vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r)); float d = q.x - min(q.w, q.y); float e = 1.0e-10; return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x); }
vec3 hsv2rgb(vec3 c) { vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0); vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www); return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y); }
void main() {
  vec2 q = vUv - 0.5; float r2 = dot(q, q);
  vec2 ca = q * r2 * 0.012 * uK;                                   // lens: kenarlarda çok hafif renk kayması
  vec3 c = vec3(texture2D(tDiffuse, vUv - ca).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv + ca).b);
  vec3 h = rgb2hsv(c);
  float g = smoothstep(0.17, 0.25, h.x) * (1.0 - smoothstep(0.42, 0.5, h.x));   // yeşiller: daha doğal (zeytin / sarımsı), daha az doygun
  h.y *= 1.0 - g * 0.24 * uK; h.x = mix(h.x, h.x - 0.022, g * uK);
  float b = smoothstep(0.52, 0.6, h.x) * (1.0 - smoothstep(0.7, 0.75, h.x)); h.y *= 1.0 - b * 0.08 * uK;   // mavi gökyüzü hafif sakin
  c = hsv2rgb(h);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c += (vec3(-0.012, -0.002, 0.02) * (1.0 - smoothstep(0.0, 0.45, l)) + vec3(0.028, 0.012, -0.018) * smoothstep(0.45, 1.0, l)) * uK;   // serin gölge, sıcak ışık
  vec3 s = c * c * (3.0 - 2.0 * c); c = mix(c, s, 0.3 * uK);                                              // film eğrisi (yumuşak kontrast)
  c = mix(vec3(l), c, 1.0 + 0.1 * uK);
  c *= 1.0 - 0.22 * uK * smoothstep(0.18, 0.75, r2 * 2.0);                                                 // doğal kenar kararması
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`
};
/* ---------- 🧱 her yüzeyde gerçekçi pürüz: dünya koordinatında kabartma + renk / pürüzlülük dalgalanması (yakında belirgin, uzakta kaybolur) ---------- */
{ const SC = T.ShaderChunk;
  if (!SC.common.includes('SFT_DETAIL')) {
    SC.common += `
#ifdef SFT_DETAIL
varying vec3 vSftW;
float sftHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float sftNoise(vec3 x) { vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(sftHash(i), sftHash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(sftHash(i + vec3(0.0, 1.0, 0.0)), sftHash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(sftHash(i + vec3(0.0, 0.0, 1.0)), sftHash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(sftHash(i + vec3(0.0, 1.0, 1.0)), sftHash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
#endif
`;
    SC.project_vertex += `
#ifdef SFT_DETAIL
{ vec4 sftWp = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  sftWp = instanceMatrix * sftWp;
  #endif
  sftWp = modelMatrix * sftWp; vSftW = mod(sftWp.xyz, 1024.0); }
#endif
`;
    SC.color_fragment += `
#ifdef SFT_DETAIL
{ float sn1 = sftNoise(vSftW * 0.33), sn2 = sftNoise(vSftW * 1.7 + 7.0), sn3 = sftNoise(vSftW * 6.3 + 3.0);
  diffuseColor.rgb *= 0.88 + 0.24 * (sn1 * 0.5 + sn2 * 0.3 + sn3 * 0.2); }
#endif
`;
    SC.roughnessmap_fragment += `
#ifdef SFT_DETAIL
roughnessFactor = clamp(roughnessFactor * (0.82 + 0.36 * sftNoise(vSftW * 2.9 + 11.0)), 0.035, 1.0);
#endif
`;
    SC.normal_fragment_maps += `
#ifdef SFT_DETAIL
{ float sfd = (1.0 - smoothstep(14.0, 48.0, length(vViewPosition))) * (0.25 + 0.75 * smoothstep(0.3, 0.85, roughnessFactor)) * (1.0 - metalnessFactor * 0.7);
  if (sfd > 0.0) { float hh = sftNoise(vSftW * 3.1) * 0.55 + sftNoise(vSftW * 9.7 + 5.0) * 0.3 + sftNoise(vSftW * 27.0) * 0.15;
    vec3 sp = -vViewPosition; vec2 dHdxy = vec2(dFdx(hh), dFdy(hh)) * 0.45 * sfd;
    vec3 sx = dFdx(sp), sy = dFdy(sp), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection;
    vec3 grad = sign(det) * (dHdxy.x * r1 + dHdxy.y * r2); normal = normalize(abs(det) * normal - grad); } }
#endif
`;
  }
}
{ const SC = T.ShaderChunk;   // 🌧️ ❄️ hava yüzeyleri (sftWx: x ıslaklık, y kar, z zaman, w yağmur şiddeti)
  if (!SC.common.includes('sftWx')) {
    SC.common += `
#ifdef SFT_DETAIL
uniform vec4 sftWx;
#endif
`;
    SC.normal_fragment_maps += `
#ifdef SFT_DETAIL
if (sftWx.x + sftWx.y > 0.002) {
  vec3 sWN = inverseTransformDirection(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), viewMatrix), upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  float up = smoothstep(0.25, 0.92, sWN.y), nB = sftNoise(vSftW * 0.21), nS = sftNoise(vSftW * 1.3 + 4.0), vd = length(vViewPosition);
  float th = 1.05 - 0.62 * sftWx.y, scs = sWN.y * 0.75 + nB * 0.25 + nS * 0.08;
  #if defined(USE_ALPHATEST) || defined(ALPHATEST)
  scs = max(scs, 0.5 + nB * 0.35 + nS * 0.1);   // yapraklar: karı tutar
  #endif
  float sc = step(0.002, sftWx.y) * smoothstep(th, th + 0.08, scs);
  if (sc > 0.0) { float gl = step(0.986, sftHash(floor(vSftW * 37.0))) * (1.0 - smoothstep(5.0, 18.0, vd));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.93, 0.98) * (0.93 + 0.07 * nS), sc); roughnessFactor = mix(roughnessFactor, mix(0.8, 0.07, gl), sc);
    metalnessFactor = mix(metalnessFactor, 0.0, sc); normal = normalize(mix(normal, upV, sc * 0.55)); }
  float w = sftWx.x * (1.0 - sc);
  if (w > 0.002) { float wa = w * (0.45 + 0.55 * up), por = smoothstep(0.25, 0.9, roughnessFactor);
    diffuseColor.rgb *= 1.0 - wa * (0.16 + 0.3 * por); roughnessFactor = mix(roughnessFactor, 0.15, wa * 0.8);
    float st = sftNoise(vec3(vSftW.x * 3.0 + vSftW.z * 3.0, vSftW.y * 0.3 + sftWx.z * 0.6, vSftW.z * 2.0));
    roughnessFactor = mix(roughnessFactor, 0.07, wa * (1.0 - up) * smoothstep(0.55, 0.75, st));
    float pd = up * smoothstep(0.71 - 0.12 * w, 0.75 - 0.12 * w, nB * 0.75 + nS * 0.25) * smoothstep(0.3, 0.8, w);
    if (pd > 0.0) { vec3 pn = upV;
      if (sftWx.w > 0.01 && vd < 26.0) { vec2 ce = floor(vSftW.xz * 1.6), o = vec2(sftHash(vec3(ce, 1.0)), sftHash(vec3(ce, 2.0))) - 0.5, f = fract(vSftW.xz * 1.6) - 0.5 - o * 0.4;
        float tt = fract(sftWx.z * 1.15 + sftHash(vec3(ce, 3.0))), rd = length(f), x = (rd - tt * 0.45) * 46.0;
        float hh = sin(x) * exp(-x * x * 0.09) * (1.0 - tt) * sftWx.w * (1.0 - smoothstep(9.0, 26.0, vd)); vec2 dir = rd > 0.001 ? f / rd : vec2(0.0);
        pn = normalize(upV + (viewMatrix * vec4(dir.x * hh * 0.32, 0.0, dir.y * hh * 0.32, 0.0)).xyz); }
      normal = normalize(mix(normal, pn, pd)); diffuseColor.rgb *= 1.0 - pd * 0.18; roughnessFactor = mix(roughnessFactor, 0.025, pd); metalnessFactor = mix(metalnessFactor, 0.0, pd); } }
}
#endif
`;
  }
}
/* ---------- 🌦️ RTX+ gerçekçilik: göz uyumu, hareket bulanıklığı, mercekte yağmur damlaları, ıslak zemin + su birikintileri, kar örtüsü, uzak odak ---------- */
const VS_Q = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
// 🎥 kamera dönerken hareket bulanıklığı + hızda kenar bulanıklığı + mercekteki yağmur damlaları (son görüntü üstünde)
const LensShader = {
  uniforms: { tDiffuse: { value: null }, uPrev: { value: new T.Matrix4() }, uInv: { value: new T.Matrix4() }, uMB: { value: 0 }, uSpd: { value: 0 }, uRain: { value: 0 }, uTime: { value: 0 }, uRes: { value: new T.Vector2(1, 1) } },
  vertexShader: VS_Q,
  fragmentShader: `uniform sampler2D tDiffuse; uniform mat4 uPrev; uniform mat4 uInv; uniform float uMB; uniform float uSpd; uniform float uRain; uniform float uTime; uniform vec2 uRes; varying vec2 vUv;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 drops(vec2 uv, float sc, float seed, inout float rim) {
  vec2 a = vec2(uRes.x / uRes.y, 1.0) * sc, p = uv * a, id = floor(p), f = fract(p) - 0.5;
  float h1 = h21(id + seed), h2 = h21(id + seed + 11.3), h3 = h21(id + seed + 27.1);
  if (h2 > uRain * 0.6) return vec3(0.0);
  float life = fract(uTime * (0.05 + h3 * 0.08) + h1), slide = step(0.75, h3);
  vec2 cen = (vec2(h1, h3) - 0.5) * 0.3; cen.y += slide * (0.15 - life * 0.3);
  float r = (0.12 + 0.16 * h1) * (1.0 - slide * 0.4); vec2 d = f - cen; d.y *= 1.0 + slide * 0.6;
  float dl = length(d), fade = smoothstep(0.0, 0.04, life) * (1.0 - smoothstep(0.7, 1.0, life)), m = (1.0 - smoothstep(r * 0.72, r, dl)) * fade;
  rim += smoothstep(r * 0.4, r, dl) * m;
  return vec3(-d / a * 1.7 * m, m);
}
void main() {
  vec2 uv = vUv, off = vec2(0.0); float rim = 0.0, msk = 0.0;
  if (uRain > 0.005) { vec3 d1 = drops(uv, 6.0, 0.0, rim), d2 = drops(uv, 11.0, 5.0, rim); off = d1.xy + d2.xy; msk = max(d1.z, d2.z); }
  vec4 nd = uInv * vec4(uv * 2.0 - 1.0, 1.0, 1.0), pp = uPrev * vec4(nd.xyz / nd.w, 1.0);
  vec2 vel = (uv - (pp.xy / pp.w * 0.5 + 0.5)) * uMB; float vl = length(vel); if (vl > 0.035) vel *= 0.035 / vl;
  vec2 q = uv - 0.5; vel += q * uSpd * smoothstep(0.08, 0.45, length(q));
  vec3 c;
  if (dot(vel, vel) > 4e-8 || msk > 0.01) { float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); c = vec3(0.0);
    for (int i = 0; i < 8; i++) { float t = (float(i) + jit) / 8.0, a = t * 12.566; c += texture2D(tDiffuse, uv + off + vel * (t - 0.5) + msk * 0.0035 * vec2(cos(a), sin(a))).rgb; } c /= 8.0; }
  else c = texture2D(tDiffuse, uv).rgb;
  c = c * (1.0 - rim * 0.12) + msk * 0.015;
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`
};
// 👁️ göz uyumu: sahnenin ortalama parlaklığı küçük bir dokuda ölçülür (GPU'da, okuma yok), göz ona yavaşça alışır
const LumShader = { uniforms: { tDiffuse: { value: null }, uPx: { value: new T.Vector2(.004, .004) } }, vertexShader: VS_Q,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uPx; varying vec2 vUv;
void main() { vec3 c = texture2D(tDiffuse, vUv + uPx * vec2(-1.0, -1.0)).rgb + texture2D(tDiffuse, vUv + uPx * vec2(1.0, -1.0)).rgb + texture2D(tDiffuse, vUv + uPx * vec2(-1.0, 1.0)).rgb + texture2D(tDiffuse, vUv + uPx).rgb;
  float l = max(dot(c * 0.25, vec3(0.2126, 0.7152, 0.0722)), 1e-4), e = clamp((log2(l) + 10.0) / 14.0, 0.0, 1.0), w = 1.0 - 0.65 * smoothstep(0.15, 0.75, length(vUv - 0.5) * 1.4);
  gl_FragColor = vec4(e * w, w, 0.0, 1.0); }` };
const StateShader = { uniforms: { tDiffuse: { value: null }, tLum: { value: null }, uDt: { value: .016 }, uReset: { value: 1 } }, vertexShader: VS_Q,
  fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tLum; uniform float uDt; uniform float uReset; varying vec2 vUv;
void main() { vec2 a = textureLod(tLum, vec2(0.5), 6.0).rg; float cur = a.x / max(a.y, 1e-3), prev = texture2D(tDiffuse, vec2(0.5)).r;
  float tau = cur > prev ? 0.6 : 2.6, v = uReset > 0.5 ? cur : mix(prev, cur, 1.0 - exp(-uDt / tau)); gl_FragColor = vec4(v, cur, 0.0, 1.0); }` };
const AdaptShader = { uniforms: { tDiffuse: { value: null }, tAd: { value: null }, uKey: { value: .2 }, uOn: { value: 0 } }, vertexShader: VS_Q,
  fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tAd; uniform float uKey; uniform float uOn; varying vec2 vUv;
void main() { vec4 c = texture2D(tDiffuse, vUv); float L = exp2(texture2D(tAd, vec2(0.5)).r * 14.0 - 10.0), ex = clamp(pow(uKey / L, 0.38), 0.8, 1.65);
  gl_FragColor = vec4(c.rgb * mix(1.0, ex, uOn), c.a); }` };
const AD = { ok: false, lum: null, st: null, i: 0, t: 0, reset: true, pass: null, lumP: null, stP: null };
const LN = { pass: null, prev: new T.Matrix4(), vp: new T.Matrix4(), fw: new T.Vector3(), fw0: new T.Vector3(), has: false, t: 0, cp: new T.Vector3(), spd: 0, rain: 0 };
const M5 = new T.Matrix4();
function buildPlus(c) {
  const R = G.renderer, caps = R.capabilities, ext = R.extensions;
  // 👁️ göz uyumu (ton eşlemeden önce, gerçek ışık değerleriyle)
  if (caps.isWebGL2 && (ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float'))) {
    const ft = ext.has('EXT_color_buffer_float') ? T.FloatType : T.HalfFloatType;
    AD.lum = new T.WebGLRenderTarget(64, 64, { type: T.UnsignedByteType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
    AD.st = [0, 1].map(() => new T.WebGLRenderTarget(1, 1, { type: ft, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false, generateMipmaps: false }));
    AD.lumP = new G.ShaderPass(LumShader); AD.stP = new G.ShaderPass(StateShader);
    const ad = new G.ShaderPass(AdaptShader), a0 = ad.render.bind(ad); AD.pass = ad; AD.ok = true; AD.reset = true;
    ad.render = function (rd, wb, rb, dt, mask) {
      try { const now = performance.now(), d = Math.min(.25, Math.max(.001, (now - (AD.t || now)) / 1000)); AD.t = now;
        AD.lumP.uniforms.uPx.value.set(.25 / 64, .25 / 64); AD.lumP.render(rd, AD.lum, rb);
        const a = AD.st[AD.i], b = AD.st[1 - AD.i], su = AD.stP.uniforms; su.tLum.value = AD.lum.texture; su.uDt.value = d; su.uReset.value = AD.reset ? 1 : 0; AD.reset = false;
        AD.stP.render(rd, b, a); this.uniforms.tAd.value = b.texture; AD.i = 1 - AD.i; this.uniforms.uOn.value = RX.on ? 1 : 0;
      } catch (e) { this.uniforms.uOn.value = 0; }
      return a0(rd, wb, rb, dt, mask); };
    const oi = c.passes.findIndex(p => p.uniforms && p.uniforms.toneMappingExposure); if (oi >= 0) c.insertPass(ad, oi); else AD.ok = false;
  }
  // 🎥 + 💧 son görüntü
  const ln = new G.ShaderPass(LensShader), l0 = ln.render.bind(ln); LN.pass = ln; LN.has = false;
  ln.render = function (rd, wb, rb, dt, mask) {
    try { const u = this.uniforms, cam = G.camera, now = performance.now(), d = Math.min(.25, Math.max(.001, (now - (LN.t || now)) / 1000)); LN.t = now;
      M5.copy(cam.matrixWorldInverse).setPosition(0, 0, 0); LN.vp.multiplyMatrices(cam.projectionMatrix, M5);
      cam.getWorldDirection(LN.fw); const cut = !LN.has || LN.fw.dot(LN.fw0) < .93 || d > .2 || G.paused; LN.fw0.copy(LN.fw);
      u.uInv.value.copy(LN.vp).invert(); u.uPrev.value.copy(cut ? LN.vp : LN.prev); LN.prev.copy(LN.vp); LN.has = true;
      u.uMB.value = cut ? 0 : .55 * Math.min(1, (1 / 60) / d * 1.2);
      const v = cam.position.distanceTo(LN.cp) / d; LN.cp.copy(cam.position); LN.spd += ((v < 200 ? Math.min(1, Math.max(0, (v - 14) / 40)) : 0) - LN.spd) * Math.min(1, d * 4);
      u.uSpd.value = cut ? 0 : LN.spd * .028; u.uRain.value = LN.rain; u.uTime.value = (now / 1000) % 1000; u.uRes.value.set(rb.width, rb.height);
    } catch (e) { this.uniforms.uMB.value = 0; this.uniforms.uSpd.value = 0; this.uniforms.uRain.value = 0; }
    return l0(rd, wb, rb, dt, mask); };
  const fi = c.passes.findIndex(p => p.material && p.material.uniforms && p.material.uniforms.resolution); if (fi >= 0) c.insertPass(ln, fi); else c.addPass(ln);
}
// 🌧️ ❄️ hava: yüzeyler ıslanır / karla örtülür (tüm gerçekçi yüzeylere tek ortak değer gider)
const WXU = { value: new T.Vector4() }, WS = { wet: 0, snow: 0, vis: 0, rain: 0 };
function wxHook(m) { if (m.__sftWx) return; m.__sftWx = 1; const ob = m.onBeforeCompile, k0 = m.customProgramCacheKey();
  m.onBeforeCompile = function (sh, r) { sh.uniforms.sftWx = WXU; if (ob) return ob.call(this, sh, r); }; m.customProgramCacheKey = function () { return k0 + '|sftwx'; }; }
function grassWx(m) { if (!m || m.__sftWx || !m.isShaderMaterial || !m.uniforms || typeof m.fragmentShader !== 'string') return; const fs = m.fragmentShader; m.__sftWx = 1;
  if (!/uCloudSh/.test(fs) || !/uLight/.test(fs)) return; const i = fs.lastIndexOf('gl_FragColor = vec4('), j = i < 0 ? -1 : fs.indexOf(', 1.0);', i); if (j < 0) return;
  const tip = /varying float vH\b/.test(fs) ? 'clamp(vH * 1.3 - 0.1, 0.0, 1.0)' : /varying vec2 vUv\b/.test(fs) ? 'clamp(vUv.y * 1.3 - 0.1, 0.0, 1.0)' : '0.8', lit = /varying float vLit\b/.test(fs) ? ' * (0.55 + 0.45 * vLit)' : '';
  m.fragmentShader = 'uniform vec4 sftWx;\n' + fs.slice(0, i) + '{ vec3 sftC = ' + fs.slice(i + 20, j) + '; sftC *= 1.0 - 0.14 * sftWx.x; sftC = mix(sftC, vec3(0.84, 0.88, 0.94) * uLight * (1.0 - uCloudSh)' + lit + ', clamp(sftWx.y * 1.15 * ' + tip + ', 0.0, 0.9)); gl_FragColor = vec4(sftC, 1.0); }' + fs.slice(j + 7);
  m.uniforms.sftWx = WXU; m.needsUpdate = true; }
function wxTick(dt) { const W = G.WX; if (!W) return; const hub = G.curKey === 'hub', k = hub ? W.k || 0 : 0, rain = (W.cur === 'rain' || W.cur === 'storm') ? k : 0, sn = W.cur === 'snow' ? k : 0;
  if (hub) { WS.wet = rain > .3 ? Math.min(1, WS.wet + dt / 16 * rain) : Math.max(0, WS.wet - dt / (sn > .3 ? 20 : 55)); WS.snow = sn > .3 ? Math.min(1, WS.snow + dt / 28 * sn) : Math.max(0, WS.snow - dt / (rain > .3 ? 22 : 75)); }
  WS.vis += ((hub ? 1 : 0) - WS.vis) * Math.min(1, dt * 3); WS.rain += (rain - WS.rain) * Math.min(1, dt * 2);
  WXU.value.set(WS.wet * WS.vis, WS.snow * WS.vis, (performance.now() / 1000) % 600, WS.rain * WS.vis);
  const cam = G.camera; cam.getWorldDirection(V1); const lr = WS.rain * WS.vis * (W.cur === 'storm' ? 1 : .75) * (.5 + .5 * Math.min(1, Math.max(0, (V1.y + .25) / .6)));
  LN.rain += (lr - LN.rain) * Math.min(1, dt * (lr > LN.rain ? .7 : 1.6)); }
const DET = { list: new Set(), t: 0 };
function detailScan(on) { const sc = G.scene; if (!sc) return; sc.traverse(o => { if (!o.isMesh || !o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { if (on && m.isShaderMaterial) { try { grassWx(m); } catch (e) {} continue; } if (!m.isMeshStandardMaterial || (m.userData && m.userData.noDetail)) continue;
    const has = !!(m.defines && 'SFT_DETAIL' in m.defines); if (on && !has) { wxHook(m); m.defines = Object.assign({}, m.defines || {}, { SFT_DETAIL: '' }); m.needsUpdate = true; DET.list.add(m); } else if (!on && has) { const d = Object.assign({}, m.defines); delete d.SFT_DETAIL; m.defines = d; m.needsUpdate = true; } } }); if (!on) { for (const m of DET.list) if (m.defines && 'SFT_DETAIL' in m.defines) { const d = Object.assign({}, m.defines); delete d.SFT_DETAIL; m.defines = d; m.needsUpdate = true; } DET.list.clear(); } }
const TM = { saved: null };
function toneOn(on) { const R = G.renderer; if (on) { if (!TM.saved) TM.saved = [R.toneMapping, R.toneMappingExposure]; window.__sftExpK = T.AgXToneMapping != null ? 1.18 : 1.04; if (T.AgXToneMapping != null) R.toneMapping = T.AgXToneMapping; R.toneMappingExposure = window.__sftExpK; }
  else if (TM.saved) { R.toneMapping = TM.saved[0]; R.toneMappingExposure = TM.saved[1]; TM.saved = null; window.__sftExpK = 1; } }
/* ---------- 🔬 görüntü yükseltici: en son çizilen filtre (yalnız RTX 5000) — uyarlamalı keskinlik, yerel kontrast, parlak yerlerde yumuşak ışıma, canlı renk ---------- */
const BoostShader = { uniforms: { tDiffuse: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uK: { value: 1 } }, vertexShader: VS_Q,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uK; varying vec2 vUv;
const vec3 LW = vec3(0.2126, 0.7152, 0.0722);
void main() {
  vec2 p = 1.0 / uRes; vec4 t = texture2D(tDiffuse, vUv); vec3 c = t.rgb, n = texture2D(tDiffuse, vUv + vec2(0.0, p.y)).rgb, s = texture2D(tDiffuse, vUv - vec2(0.0, p.y)).rgb, e = texture2D(tDiffuse, vUv + vec2(p.x, 0.0)).rgb, w = texture2D(tDiffuse, vUv - vec2(p.x, 0.0)).rgb;
  vec3 mn = min(c, min(min(n, s), min(e, w))), mx = max(c, max(max(n, s), max(e, w)));
  vec3 wt = -sqrt(clamp(min(mn, 1.0 - mx) / max(mx, 1e-4), 0.0, 1.0)) * 0.15 * uK;            // kenarda halka yapmadan keskinleştir
  vec3 r = clamp(((n + s + e + w) * wt + c) / (1.0 + 4.0 * wt), 0.0, 1.0);
  vec3 b = vec3(0.0); float R = uRes.y / 1080.0;
  for (int i = 0; i < 14; i++) { float k = float(i), q = k * 2.39996, d = (4.0 + 24.0 * sqrt((k + 0.5) / 14.0)) * R; b += texture2D(tDiffuse, vUv + vec2(cos(q), sin(q)) * d * p).rgb; } b /= 14.0;
  float L = dot(r, LW), d = L - dot(b, LW); d /= 1.0 + abs(d) * 7.0; r *= 1.0 + d * 0.5 * uK * (1.0 - smoothstep(0.7, 1.0, L));   // yerel kontrast: duvar, yaprak, kumaş dokusu öne çıkar
  vec3 g = max(b - 0.74, 0.0) * 0.5 * uK; r = 1.0 - (1.0 - clamp(r, 0.0, 1.0)) * (1.0 - g);   // parlak yerlerin çevresinde yumuşak ışıma
  float hi = max(r.r, max(r.g, r.b)), lo = min(r.r, min(r.g, r.b)); L = dot(r, LW); r = mix(vec3(L), r, 1.0 + 0.2 * uK * (1.0 - (hi - lo)));   // soluk renkler canlanır, canlılar taşmaz
  r += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0; gl_FragColor = vec4(clamp(r, 0.0, 1.0), t.a); }` };
function final(c) { const p = new G.ShaderPass(BoostShader), r0 = p.render.bind(p); p.render = function (rd, wb, rb, dt, mask) { this.uniforms.uRes.value.set(rb.width, rb.height); r0(rd, wb, rb, dt, mask); }; c.addPass(p); return p; }
function build(c) {
  const ao = new G.ShaderPass(AOShader), r0 = ao.render.bind(ao);
  ao.render = function (rd, wb, rb, dt, mask) { const u = this.uniforms, cam = G.camera; u.tDepth.value = G.farDepth || rb.depthTexture; u.uProjInv.value.copy(cam.projectionMatrixInverse); u.uProj.value.copy(cam.projectionMatrix); u.uRes.value.set(rb.width, rb.height); u.uOn.value = rb.depthTexture ? 1 : 0; r0(rd, wb, rb, dt, mask); };
  // kopya hedef aynı derinlik dokusunu paylaşmasın (okurken yazma döngüsü ekranı karartır)
  const r2 = c.renderTarget2; if (r2 && c.renderTarget1.depthTexture) { const dt2 = new T.DepthTexture(r2.width, r2.height); dt2.type = T.UnsignedIntType; r2.depthTexture = dt2; }
  c.insertPass(ao, 1); RX.ao = ao;
  const ph = new G.ShaderPass(PhotoShader), fi = c.passes.findIndex(p => p.material && p.material.uniforms && p.material.uniforms.resolution); if (fi >= 0) c.insertPass(ph, fi); else c.addPass(ph); RX.photo = ph;
  try { buildPlus(c); } catch (e) { console.warn('rtx+', e); }
}

/* ---------- 🌤️ gökyüzü yansımaları (çevre haritası, saate göre yenilenir) ---------- */
function envMake(N) {
  const sc = new T.Scene(), sky = new T.Color().setHSL(.58, .55, .62 - N * .5), hor = new T.Color().setHSL(.08 + N * .5, .35, .75 - N * .6), gnd = new T.Color(0x3a3a3a).multiplyScalar(1 - N * .7);
  const mat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: sky }, b: { value: hor }, c: { value: gnd } }, vertexShader: 'varying vec3 vP; void main() { vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 vP; void main() { float y = vP.y; vec3 col = y > 0.0 ? mix(b, a, pow(y, 0.6)) : mix(b, c, pow(-y, 0.4)); gl_FragColor = vec4(col * 0.55, 1.0); }' });
  sc.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), mat));
  if (N < .6) { const sun = new T.Mesh(new T.SphereGeometry(3, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(1, .95, .85).multiplyScalar(6 * (1 - N)) })); sun.position.set(20, 30, 14); sc.add(sun); }
  const pm = new T.PMREMGenerator(G.renderer), rt = pm.fromScene(sc, .02); pm.dispose(); mat.dispose(); return rt;
}
function envTick(dt) {
  RX.envT -= dt; if (RX.envT > 0) return; RX.envT = 4; const N = (G.DAY && G.DAY.N) || 0; if (Math.abs(N - RX.envN) < .07 && RX.env) { if (!G.scene.environment) G.scene.environment = RX.env.texture; return; }
  const old = RX.env; RX.env = envMake(N); RX.envN = N; if (!G.scene.environment || (old && G.scene.environment === old.texture)) G.scene.environment = RX.env.texture; if (old) old.dispose();
}
function envOff() { if (RX.env) { if (G.scene.environment === RX.env.texture) G.scene.environment = null; RX.env.dispose(); RX.env = null; RX.envN = -9; } }

/* ---------- 🧱 yüzey dokuları: asfalt pürüzü, kaldırım taşı derzleri ---------- */
function normalTex(size, hfn, str) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), im = g.createImageData(size, size), H = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) H[y * size + x] = hfn(x, y, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const h = (xx, yy) => H[((yy + size) % size) * size + ((xx + size) % size)], dx = (h(x + 1, y) - h(x - 1, y)) * str, dy = (h(x, y + 1) - h(x, y - 1)) * str, l = Math.hypot(dx, dy, 1), i = (y * size + x) * 4;
    im.data[i] = (-dx / l * .5 + .5) * 255; im.data[i + 1] = (-dy / l * .5 + .5) * 255; im.data[i + 2] = (1 / l * .5 + .5) * 255; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.NoColorSpace; t.anisotropy = 8; return t;
}
let NOISE = null; function vnoise(x, y, s) { if (!NOISE) { NOISE = new Float32Array(64 * 64); for (let i = 0; i < NOISE.length; i++) NOISE[i] = Math.random(); } const f = 64 / s, X = x * f, Y = y * f, x0 = Math.floor(X), y0 = Math.floor(Y), u = X - x0, v = Y - y0, n = (a, b) => NOISE[((b & 63) * 64) + (a & 63)], su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return (n(x0, y0) * (1 - su) + n(x0 + 1, y0) * su) * (1 - sv) + (n(x0, y0 + 1) * (1 - su) + n(x0 + 1, y0 + 1) * su) * sv; }
function groundOn() {
  const C = G.CITY; if (!C || !C.built || RX.mats.length) return;
  const asph = normalTex(256, (x, y, s) => vnoise(x, y, s) * .6 + vnoise(x * 4, y * 4, s) * .3 + Math.random() * .25, 2.2), pav = normalTex(256, (x, y, s) => { const t = 64, gx = Math.min(x % t, t - x % t), gy = Math.min(((y + (Math.floor(x / t) % 2) * 32) % t), t - ((y + (Math.floor(x / t) % 2) * 32) % t)), j = Math.min(gx, gy); return (j < 3 ? j / 3 * .7 : .7 + vnoise(x * 3, y * 3, s) * .15) + Math.random() * .05; }, 3);
  for (const o of C.g.children) { const m = o.material; if (!m || !m.isMeshStandardMaterial || m.normalMap) continue;
    if (o.geometry && o.geometry.type === 'CircleGeometry') { const t = asph.clone(); t.needsUpdate = true; t.repeat.set(C.rad / 3, C.rad / 3); RX.mats.push([m, m.normalMap, m.normalScale.clone()]); m.normalMap = t; m.normalScale.set(.7, .7); m.needsUpdate = true; }
    else if (o.isInstancedMesh && m.color && m.color.getHex() === 0xb8b4ac) { const t = pav.clone(); t.needsUpdate = true; t.repeat.set(20, 20); RX.mats.push([m, m.normalMap, m.normalScale.clone()]); m.normalMap = t; m.normalScale.set(.9, .9); m.needsUpdate = true; } }
}
function groundOff() { for (const [m, nm, ns] of RX.mats) { if (m.normalMap && m.normalMap !== nm) m.normalMap.dispose(); m.normalMap = nm; m.normalScale.copy(ns); m.needsUpdate = true; } RX.mats.length = 0; }

/* ---------- 🧍 3D insanlar (Quaternius "Ultimate Animated Character Pack", CC0) ---------- */
const MODS = [['SFT_BIZ_F', 'biz_f', 1, 'suit'], ['SFT_BIZ_M', 'biz_m', 0, 'suit'], ['SFT_WRK_F', 'wrk_f', 1, 'work'], ['SFT_WRK_M', 'wrk_m', 0, 'work']];
const PAL = { Black: [0x1f2a44, 0x333740, 0x15171c, 0x5d6168, 0x9c8a6a, 0x5a1f2b, 0x4a3426, 0x2e4a3a], Vest: [0xff6d00, 0xfdd835, 0x1e3a5f, 0xc62828, 0x2e7d32, 0x6d4c41], Pants: [0x2c4a6e, 0x9c8455, 0x1b1b1b, 0x5f646b, 0x3e5a3b], Hat: [0xfdd835, 0xfafafa, 0xff8f00, 0x1565c0, 0xe53935],
  Skin: [0xf3d6bd, 0xeac4a0, 0xd9a77c, 0xc28a5e, 0x9c6a45, 0x6e4a33], Hair: [0x16110d, 0x3b2617, 0x6b4426, 0xc9a26b, 0x8c3b1f, 0x9e9e9e, 0x2b1d14] };
const b64buf = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
async function loadModels() {
  if (RX.models || RX.loading) return; RX.loading = true; const out = [];
  for (const [v, f, fem, kind] of MODS) { try { let buf = null;
      if (!window[v]) { try { const r = await fetch('models/' + f + '.glb'); if (r.ok && /model|octet|gltf/.test(r.headers.get('content-type') || 'model')) buf = await r.arrayBuffer(); } catch (e) {}
        if (!buf) await new Promise(res => { const s = document.createElement('script'); s.src = f + '.js'; s.onload = s.onerror = res; document.head.appendChild(s); }); }
      if (!buf && window[v]) buf = b64buf(window[v]); if (!buf) continue;
      const g = await new Promise((res, rej) => G.gltfLoader.parse(buf, '', res, rej)); const root = g.scene; root.updateMatrixWorld(true); const box = new T.Box3().setFromObject(root), sz = box.getSize(new T.Vector3()), ct = box.getCenter(new T.Vector3());
      out.push({ root, h: sz.y || 1, ct, minY: box.min.y, clips: g.animations, fem, kind, hit: g.animations.find(c => /RecieveHit|Hit/i.test(c.name)) }); } catch (e) { console.warn('rtx model', f, e); } }
  RX.models = out.length ? out : null; RX.loading = false; if (!out.length) G.showMsg('⚠️ ' + adT('3D insan modelleri yüklenemedi'), 2);
}
function phH(body) { if (body.userData.phH) return body.userData.phH; const ph = body.userData.ph; let h = 1.8; try { const b = new T.Box3().setFromObject(ph); if (!b.isEmpty()) h = b.max.y - body.getWorldPosition(V1).y; } catch (e) {} if (!(h > .5 && h < 4)) h = 1.8; body.userData.phH = h; return h; }
function tint(inst, id, col, kind, kid) {
  const pk = (arr, j) => arr[Math.floor(hash(id * 31 + j) * arr.length) % arr.length], base = new T.Color(col != null ? col : 0xffffff), shirt = base.clone().lerp(new T.Color(0xffffff), kind === 'suit' ? .55 : .25), orange = col === 0xff6d00; let sm = null;
  inst.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const m = o.material.clone(); const nm = m.name; m.metalness = 0; m.roughness = Math.max(.55, m.roughness || 0);
    if (nm === 'Vest' && orange) m.color.setHex(0xff6d00); else if (nm === 'Black' && kid) m.color.copy(base); else if (nm === 'Black' || nm === 'Vest') m.color.setHex(pk(PAL[nm], 1)); else if (nm === 'Shirt') { m.color.copy(shirt); sm = m; } else if (PAL[nm]) m.color.setHex(pk(PAL[nm], nm.length));
    if (nm === 'Shirt' || nm === 'Black' || nm === 'Pants') m.roughness = .8; o.material = m; });
  return sm;
}
function applyBody(body, kid) {
  const n = body.userData.actor; if (!n || body.userData.glb || !RX.models) return false; const id = body.userData.rtxId || (body.userData.rtxId = ++RX.idc), k = hash(id * 7 + 3), role = n.role || '';
  const fem = n.girl != null ? !!n.girl : n.fem != null ? !!n.fem : hash(id * 13 + 1) < .5, kind = /office|banker|shop|police|doctor/.test(role) ? 'suit' : /work|build|sweep|mech|clean/.test(role) ? 'work' : (k < .55 ? 'suit' : 'work');
  const P = RX.models.find(m => m.fem === (fem ? 1 : 0) && m.kind === kind) || RX.models[(id) % RX.models.length], th = phH(body) * (kid ? 1 : .97), s = th / P.h;
  const wrap = new T.Group(), inst = G.SkeletonUtils.clone(P.root); inst.scale.setScalar(s); inst.position.set(-P.ct.x * s, -P.minY * s, -P.ct.z * s);
  tint(inst, id, n.color, kind, kid);
  wrap.add(inst); body.add(wrap); body.userData.glb = wrap; body.userData.rtxGlb = true; body.userData.ph.visible = false;
  try { n.anim = G.makeAnimRig(inst, P.clips); if (n.anim && P.hit) { const a = n.anim.mixer.clipAction(P.hit); a.setLoop(T.LoopOnce); a.clampWhenFinished = false; n.rtxHit = a; } } catch (e) { n.anim = null; }
  return true;
}
function revertAll() { const SH = G.slotHolders || {}; for (const list of [SH.npc || [], SH.kid || []]) for (const b of list) { if (!b.userData.rtxGlb) continue; b.remove(b.userData.glb); b.userData.glb = null; b.userData.rtxGlb = false; b.userData.ph.visible = true; const n = b.userData.actor; if (n) { n.anim = null; n.rtxHit = null; n.behind = false; } } }
function peopleTick(dt) {
  if (!RX.models) { loadModels(); return; } RX.scanT -= dt; if (RX.scanT > 0) return; RX.scanT = 1.2; const SH = G.slotHolders || {}; let k = 0;
  for (const [list, kid] of [[SH.npc || [], false], [SH.kid || [], true]]) for (const b of list) { if (k > 30) return; if (!b.userData.glb && b.userData.actor && b.userData.ph) { if (applyBody(b, kid)) k++; } }
}

/* ---------- 🧍‍♂️ diğer çöp adamlar da 3D (durak kalabalığı, kafe, metro, ofis, daire sakinleri…) ---------- */
const DR = { list: [], t: 0 };
function sceneOf(o) { let p = o, vis = true; while (p) { if (!p.visible) vis = false; if (p.isScene) return vis ? p : null; p = p.parent; } return null; }
function excluded(r) { const st = r.stick; if (!st || !st.parent || r.noRtx || st.userData.noRtx) return true; if (st.parent.userData && st.parent.userData.actor) return true; let p = st; while (p) { if (p === G.player) return true; p = p.parent; } if (r.bodyMat && r.bodyMat.transparent) return true; st.getWorldScale(V1); return V1.x > 2.5 || V1.x < .3; }
function syncW(r, w) { const st = r.stick; if (st.parent && w.parent !== st.parent) st.parent.add(w); w.position.copy(st.position); w.quaternion.copy(st.quaternion); w.scale.copy(st.scale); }
function dress(r) {
  const id = r.rtxId || (r.rtxId = ++RX.idc + 5000), col = r.bodyMat.color.getHex(), fem = hash(id * 13 + 1) < .5, kind = col === 0xff6d00 ? 'work' : hash(id * 7) < .55 ? 'suit' : 'work';
  const P = RX.models.find(m => m.fem === (fem ? 1 : 0) && m.kind === kind) || RX.models[0], sc = 1.72 / P.h, wrap = new T.Group(), inst = G.SkeletonUtils.clone(P.root); inst.scale.setScalar(sc); inst.position.set(-P.ct.x * sc, -P.minY * sc, -P.ct.z * sc);
  const sm = tint(inst, id, col, kind, false); wrap.add(inst); syncW(r, wrap); r.stick.visible = false;
  const mixer = new T.AnimationMixer(inst), act = {}, clip = re => P.clips.find(c => re.test(c.name)); for (const [k, re] of [['idle', /Idle/], ['walk', /\|Walk$|^Walk$/], ['sit', /SitDown/]]) { const c = clip(re); if (c) act[k] = mixer.clipAction(c); } if (!act.walk) { const c = clip(/Walk/); if (c) act.walk = mixer.clipAction(c); }
  if (act.sit) { act.sit.setLoop(T.LoopOnce); act.sit.clampWhenFinished = true; }
  const D = { r, wrap, inst, mixer, act, cur: null, col, sm };
  D.play = (k, ts = 1) => { const a = act[k] || act.idle; if (!a) return; a.timeScale = ts; if (D.cur === a) return; a.reset().fadeIn(.25).play(); if (D.cur) D.cur.fadeOut(.25); D.cur = a; };
  const seated = () => (r.hips && r.hips.position.y < .8) || (r.legL && r.legL.hip.rotation.x < -1.1);
  r.rtx = (dt, o) => { syncW(r, wrap); mixer.update(dt); o = o || {}; if (o.sit || (seated() && !(o.speed > .25))) D.play('sit'); else if ((o.speed || 0) > .25) D.play('walk', Math.min(2.2, Math.max(.6, o.speed / 1.5))); else D.play('idle'); return true; };
  if (seated()) { D.play('sit'); mixer.update(3); } else { D.play('idle'); mixer.update(.05); }
  DR.list.push(D); return D;
}
function undress(D) { const r = D.r; if (D.wrap.parent) D.wrap.parent.remove(D.wrap); D.mixer.stopAllAction(); D.inst.traverse(o => { if (o.isMesh && o.material) o.material.dispose(); }); r.rtx = null; r.stick.visible = true; }
function dressTick(dt) {
  DR.t -= dt; if (DR.t > 0 || !RX.models) return; DR.t = .6; const L = G.STK || [], camP = G.camera.position, dp = window.__daire && __daire.on() ? __daire.D : null, cands = [];
  const camFor = sc => dp && dp.sc && sc === dp.sc ? dp.cam.position : sc === G.scene ? camP : null;
  for (const r of L) { if (r.rtx || excluded(r)) continue; const sc = sceneOf(r.stick); if (!sc) continue; const cp = camFor(sc); if (!cp) continue; r.stick.getWorldPosition(V1); const d = V1.distanceTo(cp); if (d < 70) cands.push([d, r]); }
  cands.sort((a, b) => a[0] - b[0]); let k = 0; for (const [, r] of cands) { if (DR.list.length >= 70 || k >= 6) break; try { dress(r); k++; } catch (e) { r.noRtx = true; console.warn('rtx giydir', e); } }
  for (let i = DR.list.length - 1; i >= 0; i--) { const D = DR.list[i], r = D.r, sc = sceneOf(D.wrap); let far = !sc || !r.stick.parent || excluded(r); if (!far) { const cp = camFor(sc) || camP; D.wrap.getWorldPosition(V1); far = V1.distanceTo(cp) > 95; }
    if (far) { undress(D); DR.list.splice(i, 1); continue; } if (r.stick.visible) r.stick.visible = false; const c = r.bodyMat.color.getHex(); if (c !== D.col && D.sm) { D.col = c; D.sm.color.setHex(c).lerp(new T.Color(0xffffff), .4); } }
}
function undressAll() { for (const D of DR.list) undress(D); DR.list.length = 0; }

/* ---------- 🤸 denge fiziği: sendeleme, kolları açıp toparlanma, düşüp kalkma ---------- */
const OUCH = ['Hey! Dikkat! 😠', 'Pardon!', 'Ay, az kalsın düşüyordum! 😅', 'Önüne baksana!', 'Oha! 😲', 'Yavaş ol biraz!'];
const TRIP = ['Ay! 😅', 'Hoppala!', 'Az kalsın düşüyordum!', 'Kaldırım taşı! 😤'];
function balHit(n, wx, wz, f, fall) {
  if (!n || n.dead || n.state === 'down' || n.state === 'held' || n.state === 'thrown' || n.follow) return; const B = n.rbal || (n.rbal = { x: 0, z: 0, vx: 0, vz: 0, t: 0 }); const l = Math.hypot(wx, wz) || 1; B.vx += wx / l * f; B.vz += wz / l * f; B.t = 2.5;
  if (n.rtxHit && f > .9) { try { n.rtxHit.reset(); n.rtxHit.setEffectiveWeight(.8); n.rtxHit.fadeIn(.1).play(); } catch (e) {} }
  if (fall) knock(n, wx / l, wz / l);
}
function knock(n, dx, dz) { n.state = 'down'; n.downT = 0; n.facing = Math.atan2(-dx, -dz); n.holder.rotation.y = n.facing; n.vel.set(dx * 2.5, 0, dz * 2.5); n.vy = 1.5; if (n.rbal) { n.rbal.x = n.rbal.z = n.rbal.vx = n.rbal.vz = 0; n.rbal.t = 0; } if (n.body) n.body.rotation.z = 0; }
function balTick(dt) {
  const P = G.player.position, vel = G.vel, sp = Math.hypot(vel.x, vel.z), gs = G.giant ? Math.max(1, G.giantS || 1) : 1, L = G.npcs || [];
  RX.bumpT -= dt;
  // 👣 dev adımları: yer sarsılır, yakındakiler sendeler / düşer
  if (G.giant && gs > 2) { if (!RX.lastP) RX.lastP = P.clone(); RX.stepD += Math.hypot(P.x - RX.lastP.x, P.z - RX.lastP.z); RX.lastP.copy(P);
    if (RX.stepD > 1.3 * gs && P.y - G.groundAt(P.x, P.z, P.y + 1) < 1) { RX.stepD = 0; const Rr = 4 + gs * 3; for (const n of L) { if (!n.holder.visible) continue; const h = n.holder.position, dx = h.x - P.x, dz = h.z - P.z, d = Math.hypot(dx, dz); if (d > Rr || d < .01) continue; const f = (1 - d / Rr) * 3.2; balHit(n, dx, dz, f, d < Rr * .3 && Math.random() < .7); } } }
  else RX.lastP = null;
  // 🚶 rastgele takılma
  RX.tripT -= dt; if (RX.tripT <= 0) { RX.tripT = R(8, 16); const C = L.filter(n => n.holder.visible && n.state !== 'down' && n.vel && Math.hypot(n.vel.x, n.vel.z) > .8 && n.holder.position.distanceTo(P) < 35); if (C.length) { const n = pick(C), f = n.holder.rotation.y, fall = Math.random() < .2; balHit(n, Math.sin(f), Math.cos(f), 1.5, fall); try { G.cySay(n, adT(fall ? 'Düştüm… iyiyim, iyiyim! 😅' : pick(TRIP)), 2.2); } catch (e) {} } }
  for (const n of L) {
    if (!n.holder.visible || n.dead) continue; const h = n.holder.position;
    // 🫸 sen çarpınca
    if (sp > 1.5 && n.state !== 'down' && n.state !== 'held' && n.state !== 'thrown' && !n.follow) { const dx = h.x - P.x, dz = h.z - P.z, d = Math.hypot(dx, dz), rr = .95 * gs; if (d < rr && Math.abs(h.y - P.y) < 1.5 * gs) { const into = (dx * vel.x + dz * vel.z) / (d || 1); if (into > .5 && (!n.bumpT || G.elapsed - n.bumpT > .8)) { n.bumpT = G.elapsed; const f = Math.min(2.6, sp * .28), fall = sp > 7.5 && gs < 2; balHit(n, vel.x, vel.z, f, fall); if (RX.bumpT <= 0) { RX.bumpT = 1.5; try { G.cySay(n, adT(pick(OUCH)), 2); } catch (e) {} } } } }
    const B = n.rbal; if (!B || B.t <= 0) continue;
    if (n.state === 'down' || n.state === 'held' || n.state === 'thrown') { B.t = 0; B.x = B.z = B.vx = B.vz = 0; continue; }
    B.t -= dt; const kS = 38, cD = 6.5; B.vx += (-kS * B.x - cD * B.vx) * dt; B.vz += (-kS * B.z - cD * B.vz) * dt; B.x += B.vx * dt; B.z += B.vz * dt; const mag = Math.hypot(B.x, B.z);
    if (mag > .62) { knock(n, B.x / mag, B.z / mag); continue; }
    if (mag > .2) { h.x += B.x * dt * 2.2; h.z += B.z * dt * 2.2; }   // ayak atıp dengesini toplar
    const f = n.holder.rotation.y, fx = Math.sin(f), fz = Math.cos(f), rx = -fz, rz = fx, lf = B.x * fx + B.z * fz, ls = B.x * rx + B.z * rz;
    if (n.body) { n.body.rotation.x = lf; n.body.rotation.z = ls; }
    const fl = Math.min(1.4, Math.hypot(B.vx, B.vz) * .9 + mag * 2.2); if (!n.anim && n.rig && n.rig.armL) { n.rig.armL.sh.rotation.z = .3 + fl; n.rig.armR.sh.rotation.z = -.3 - fl; n.rig.armL.sh.rotation.x = n.rig.armR.sh.rotation.x = -.4 * fl + Math.sin(G.elapsed * 18) * .25 * fl; }
    if (B.t <= 0 || (mag < .01 && Math.hypot(B.vx, B.vz) < .02)) { B.t = 0; B.x = B.z = B.vx = B.vz = 0; if (n.body) { n.body.rotation.x = 0; n.body.rotation.z = 0; } }
  }
}
function blast(x, y, z, r) { if (!RX.on) return; for (const n of G.npcs || []) { if (!n.holder.visible) continue; const h = n.holder.position, dx = h.x - x, dz = h.z - z, d = Math.hypot(dx, dz), Rr = r * 2.2 + 4; if (d > Rr || d < .01) continue; balHit(n, dx, dz, (1 - d / Rr) * 3, d < r * 1.2); } }

/* ---------- 🐦 kuş sürüleri ---------- */
function birdsMake() {
  const geo = new T.BufferGeometry(), v = [0, 0, .35, -.9, .05, -.1, 0, 0, -.25, 0, 0, .35, 0, 0, -.25, .9, .05, -.1, 0, 0, .35, 0, -.1, -.1, 0, 0, -.45]; geo.setAttribute('position', new T.Float32BufferAttribute(v, 3)); geo.computeVertexNormals();
  const N = 42, ph = new Float32Array(N); for (let i = 0; i < N; i++) ph[i] = Math.random() * 6.28; geo.setAttribute('aPh', new T.InstancedBufferAttribute(ph, 1));
  const mat = new T.MeshBasicMaterial({ color: 0x2b2b2b, side: T.DoubleSide, fog: true }); const U = { uT: { value: 0 } };
  mat.onBeforeCompile = sh => { sh.uniforms.uT = U.uT; sh.vertexShader = 'uniform float uT; attribute float aPh;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y += sin(uT * 13.0 + aPh) * abs(transformed.x) * 0.75;'); };
  const m = new T.InstancedMesh(geo, mat, N); m.frustumCulled = false; G.scene.add(m);
  const fl = []; for (let f = 0; f < 3; f++) { const b = []; for (let i = 0; i < 14; i++) b.push({ ox: R(-6, 6), oy: R(-2, 2), oz: R(-6, 6), w: R(.3, .9), p: R(0, 6) }); fl.push({ r: R(50, 120), h: R(28, 55), w: R(.06, .12) * (Math.random() < .5 ? -1 : 1), a: R(0, 6.28), b, cx: R(-40, 40), cz: R(-40, 40) }); }
  RX.birds = { m, U, fl };
}
function birdsTick(dt, show) {
  if (!RX.birds) birdsMake(); const B = RX.birds; B.m.visible = show; if (!show) return; B.U.uT.value = G.elapsed; const P = G.player.position, t = G.elapsed; let k = 0;
  for (const f of B.fl) { f.a += f.w * dt; const cx = P.x + f.cx + Math.cos(f.a) * f.r, cz = P.z + f.cz + Math.sin(f.a) * f.r, yaw = Math.atan2(-Math.sin(f.a) * Math.sign(f.w), Math.cos(f.a) * Math.sign(f.w));
    for (const b of f.b) { const x = cx + b.ox + Math.sin(t * b.w + b.p) * 2, y = f.h + b.oy + Math.sin(t * b.w * 1.3 + b.p) * 1.2, z = cz + b.oz + Math.cos(t * b.w + b.p) * 2; E1.set(Math.sin(t * 2 + b.p) * .15, yaw, 0); Q1.setFromEuler(E1); B.m.setMatrixAt(k++, M4.compose(V1.set(x, y, z), Q1, S1.set(1.3, 1.3, 1.3))); } }
  B.m.instanceMatrix.needsUpdate = true;
}

/* ---------- 🍂 rüzgârda uçuşan yapraklar ---------- */
function leavesMake() {
  const N = 160, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), C = [new T.Color(0x7cb342), new T.Color(0xc0a050), new T.Color(0x8d6e63), new T.Color(0xd4a017)];
  for (let i = 0; i < N; i++) { pos.set([R(-25, 25), R(0, 12), R(-25, 25)], i * 3); const c = pick(C); col.set([c.r, c.g, c.b], i * 3); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
  const p = new T.Points(geo, new T.PointsMaterial({ size: .16, vertexColors: true, transparent: true, opacity: .9, depthWrite: false })); p.frustumCulled = false; G.scene.add(p); RX.leaves = { p, pos, v: Array.from({ length: N }, () => [R(-.4, .4), R(-.6, -.15), R(-.4, .4), R(0, 6)]) };
}
function leavesTick(dt, show) {
  if (!RX.leaves) leavesMake(); const L = RX.leaves; L.p.visible = show; if (!show) return; const c = G.camera.position, t = G.elapsed, a = L.pos;
  L.p.position.set(0, 0, 0);
  for (let i = 0; i < L.v.length; i++) { const v = L.v[i], j = i * 3; a[j] += (v[0] + Math.sin(t * .7 + v[3]) * .9 + 1.1) * dt; a[j + 1] += (v[1] + Math.sin(t * 2.3 + v[3]) * .35) * dt; a[j + 2] += (v[2] + Math.cos(t * .9 + v[3]) * .8) * dt;
    if (a[j] - c.x > 25) a[j] -= 50; if (a[j] - c.x < -25) a[j] += 50; if (a[j + 2] - c.z > 25) a[j + 2] -= 50; if (a[j + 2] - c.z < -25) a[j + 2] += 50; const gy = c.y - 6; if (a[j + 1] < gy || a[j + 1] > c.y + 14) a[j + 1] = c.y + R(4, 12); }
  L.p.geometry.attributes.position.needsUpdate = true;
}

/* ---------- ♨️ şehirde rögarlardan buhar ---------- */
const steamTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
function steamTick(dt, show) {
  for (let i = RX.steam.length - 1; i >= 0; i--) { const s = RX.steam[i]; s.t += dt; s.m.position.y += dt * (1.2 + s.t * .3); s.m.position.x += dt * .4; const k = s.t / 4; s.m.scale.setScalar(1 + k * 4); s.m.material.opacity = Math.max(0, .5 * (1 - k)) * (show ? 1 : 0); if (k >= 1 || !show) { G.scene.remove(s.m); s.m.material.dispose(); RX.steam.splice(i, 1); } }
  if (!show) return; RX.steamT -= dt; if (RX.steamT > 0) return; RX.steamT = .25;
  if (!RX.vents || RX.ventsAt.distanceTo(G.player.position) > 50) { RX.ventsAt = G.player.position.clone(); RX.vents = []; const A = G.AREAS.city; for (let k = 0; k < 5; k++) { const ax = Math.random() < .5, rk = Math.round((((ax ? RX.ventsAt.z : RX.ventsAt.x) - (ax ? A.cz : A.cx)) + 280) / 70 + R(-1, 1)), road = -280 + 70 * Math.max(0, Math.min(8, rk)), al = (ax ? RX.ventsAt.x - A.cx : RX.ventsAt.z - A.cz) + R(-45, 45); RX.vents.push(ax ? [A.cx + al, A.cz + road + R(-1.5, 1.5)] : [A.cx + road + R(-1.5, 1.5), A.cz + al]); } }
  if (RX.steam.length > 40) return; const [x, z] = pick(RX.vents), m = new T.Sprite(new T.SpriteMaterial({ map: steamTex, transparent: true, opacity: .5, depthWrite: false, color: 0xeeeeee })); m.position.set(x + R(-.3, .3), .2, z + R(-.3, .3)); m.scale.setScalar(1); G.scene.add(m); RX.steam.push({ m, t: 0 });
}

/* ---------- ⏱️ her kare ---------- */
/* 🧱 GitHub'dan ücretsiz (CC0) Kenney modelleri: çöl kasabası, tamirciler, çadırlar, kamyonetler (kent.js yerleştirir) */
function kenneyLoad(cb) {
  if (RX.ken) return cb(RX.ken); if (RX.kenL) return; RX.kenL = true;
  const go = () => { const B = window.SFT_KENNEY; if (!B || !G.gltfLoader) return; const out = {}, keys = Object.keys(B); let n = keys.length; const done = () => { if (--n === 0) { RX.ken = out; window.SFT_KENNEY = null; cb(out); } };
    for (const k of keys) { try { const bin = atob(B[k]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); G.gltfLoader.parse(u.buffer, '', g => { out[k] = g.scene; done(); }, () => done()); } catch (e) { done(); } } };
  if (window.SFT_KENNEY) go(); else { const sc = document.createElement('script'); sc.src = 'kenney.js'; sc.onload = go; sc.onerror = () => { RX.kenL = false; }; document.head.appendChild(sc); }
}
function kenneySet(on) { try { if (!window.__kent || !__kent.kenney) return; if (on) kenneyLoad(M => { try { __kent.kenney(RX.on, M); } catch (e) {} }); else __kent.kenney(false); } catch (e) {} }
const SHS = { r: null };
function shadowSoft(on) { const sun = G.sun; if (!sun || !sun.shadow) return; if (on) { if (SHS.r == null) SHS.r = [sun.shadow.radius, sun.shadow.normalBias, sun.shadow.blurSamples]; sun.shadow.radius = 3.2; sun.shadow.blurSamples = 16; sun.shadow.normalBias = Math.max(sun.shadow.normalBias || 0, .04); } else if (SHS.r) { [sun.shadow.radius, sun.shadow.normalBias, sun.shadow.blurSamples] = SHS.r; SHS.r = null; } }
function mode(on) {
  on = !!on; if (on === RX.on) return; RX.on = on; kenneySet(on);
  if (on) { AD.reset = true; G.showMsg('🚀 ' + adT('RTX 5000 modu: fotoğraf gibi renkler, göz uyumu, hareket bulanıklığı, yağmurda ıslak zemin ve su birikintileri, karla örtülen yüzeyler, yumuşak gölgeler, yansımalar'), 3.2); toneOn(true); try { detailScan(true); } catch (e) { console.warn('rtx detay', e); } shadowSoft(true); }
  else { WXU.value.set(0, 0, 0, 0); LN.rain = 0; toneOn(false); try { detailScan(false); } catch (e) {} shadowSoft(false); envOff(); groundOff(); revertAll(); undressAll(); G.SHF.set(0, 0, 0); for (const n of G.npcs || []) { n.behind = false; if (n.rbal) { n.rbal.t = 0; if (n.body && n.state !== 'down') { n.body.rotation.x = 0; n.body.rotation.z = 0; } } } if (RX.birds) RX.birds.m.visible = false; if (RX.leaves) RX.leaves.p.visible = false; steamTick(0, false); }
}
function tick(dt, ic) {
  if (!RX.on) return; const cam = G.camera, key = G.curKey, out = key === 'city' || key === 'hub', N = (G.DAY && G.DAY.N) || 0;
  cam.getWorldDirection(V2); V2.y = 0; if (V2.lengthSq() > 1e-6) V2.normalize(); const gs = G.giant ? Math.max(1, G.giantS || 1) : 1; G.SHF.set(V2.x * 18 * gs, 0, V2.z * 18 * gs);
  const c = cam.position; for (const n of G.npcs || []) { const h = n.holder.position, dx = h.x - c.x, dz = h.z - c.z, d = Math.hypot(dx, dz); n.behind = d > 12 && (dx * V2.x + dz * V2.z) / (d || 1) < -.3; }
  try { envTick(dt); } catch (e) { console.warn('rtx env', e); } if (ic) groundOn();
  try { wxTick(dt); } catch (e) { console.warn('rtx hava', e); }
  DET.t -= dt; if (DET.t <= 0) { DET.t = 2.5; try { detailScan(true); } catch (e) {} }
  if (DR.list.length || RX.models) { try { revertAll(); undressAll(); } catch (e) {} RX.models = null; }   // 🧍 3D insan modelleri kaldırıldı: herkes çöp adam kalır
  try { balTick(dt); } catch (e) { console.warn('rtx denge', e); }
  try { birdsTick(dt, out && N < .55); leavesTick(dt, out && N < .7); steamTick(dt, ic); } catch (e) { console.warn('rtx anim', e); }
}
(window.__sx = window.__sx || []).push({ tick: (dt, ic) => tick(dt, ic), blast });
window.__rtx = { final, RX, AD, LN, WS, WXU, LensShader, build, mode, detailScan, toneOn, PhotoShader, DET, loadModels, balHit, knock, applyBody, peopleTick, dressTick, DR, balTick, tick };
try { if (G.GFX && G.GFX.rtx) G.gfxBuild(); } catch (e) { console.warn('rtx başlat', e); }
})(window.__sftG);
