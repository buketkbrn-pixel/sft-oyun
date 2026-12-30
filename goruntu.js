/* 🎚️ S.F.T · goruntu.js — canlı önizlemeli görüntü ayarı. Pencere açıkken oyun arkada sürer, her değişiklik hemen görünür.
   Sekmeler: 😌 Hazır (5 görünüm + kalite) · 🌫️ Uzak (silikliği, bulanıklığı, nerede başladığı) · 🎨 Renk · ⚡ Hız (canlı kare grafiği, cihazı ölçüp en uygun kaliteyi seçme).
   Değerler oyun.txt'teki GOZ'dadır (kayıt: sftGoz); çözünürlük, görüş, gölge gibi eski ayarlar Ayarlar → Grafik ile aynı düğmelere bağlıdır, iki yer hep eşittir. */
(() => {
'use strict';
const boot = () => { const G = window.__sftG; if (!G || !G.GOZ || !G.FARP || !window.__ip || !window.__gercek || !document.getElementById('sCap')) return setTimeout(boot, 250); try { init(G); } catch (e) { console.error('goruntu.js', e); } };
boot();
function init(G) {
const IP = window.__ip, Z = G.GOZ, tr = s => (G.adT ? G.adT(s) : s), $ = id => document.getElementById(id), yuz = v => '%' + Math.round(v * 100);
const HZ = {
  goz: ['😌', 'Göz dostu', 'Uzak pusta erir, renkler sakin', { d: 40, uz: .78, bl: .6, cz: 1, can: .72, kon: .72, par: 1, sic: .18, kes: .25, vin: .45, isi: .6, gren: 0 }],
  gece: ['🌙', 'Gece oyunu', 'Mavi ışık az, ekran loş', { d: 36, uz: .8, bl: .6, cz: 1, can: .6, kon: .7, par: .82, sic: .75, kes: .2, vin: .6, isi: .4, gren: 0 }],
  denge: ['⚖️', 'Dengeli', 'Uzak hafif yumuşar', { d: 60, uz: .45, bl: .3, cz: 1.2, can: .9, kon: .9, par: 1, sic: .05, kes: .5, vin: .7, isi: .8, gren: .3 }],
  sinema: ['🎬', 'Sinema', 'Yakın net, arkası bulanık', { d: 28, uz: .6, bl: 1, cz: 1.2, can: .85, kon: 1.25, par: .97, sic: .12, kes: .4, vin: 1.5, isi: 1.3, gren: 1 }],
  net: ['🔭', 'Uzak net', 'Eski görüntü, her şey görünür', { d: 48, uz: 0, bl: 0, cz: 1.5, can: 1, kon: 1, par: 1, sic: 0, kes: 1, vin: 1, isi: 1, gren: 1 }],
};
const KAL = [['toast', '🍞', 'Tost'], ['low', '⚡', 'Düşük'], ['mid', '🙂', 'Orta'], ['high', '✨', 'Yüksek'], ['ultra', '💎', 'Ultra'], ['rtx', '🚀', 'RTX']];
const UZ = [['uz', 'Uzağın silikliği', 0, 1, yuz], ['bl', 'Uzağın bulanıklığı', 0, 1, yuz], ['d', 'Kaç metreden başlasın', 20, 140, v => Math.round(v) + ' m'], ['cz', 'Uzağın çözünürlüğü', .5, 1.6, yuz]];
const RE = [['can', 'Renk canlılığı', 0, 1.5, yuz], ['kon', 'Kontrast', 0, 1.6, yuz], ['par', 'Parlaklık', .6, 1.35, yuz], ['sic', 'Mavi ışığı azalt', 0, 1, yuz], ['isi', 'Işık saçılması', 0, 1.6, yuz], ['vin', 'Kenar kararması', 0, 2, yuz], ['kes', 'Keskinleştirme', 0, 1.5, yuz], ['gren', 'Film kumlanması', 0, 2, yuz]];
document.head.insertAdjacentHTML('beforeend', `<style>#grt .ipIc{overflow-y:auto;padding:14px 14px 22px;display:flex;flex-direction:column;gap:12px}#grt h4{margin:6px 0 -4px;font-size:14px}#grt p{margin:0;color:var(--ip-s);font-size:13px;line-height:1.45}
#grt .hz{display:grid;grid-template-columns:1fr 1fr;gap:10px}#grt .hz button{display:block;text-align:left;padding:0 0 10px;overflow:hidden;border-radius:4px 4px 12px 12px;background:var(--ip-k);transform-origin:50% -8px;animation:ipSal .6s cubic-bezier(.3,.7,.3,1) both;animation-delay:calc(var(--i)*45ms)}#grt .hz button.on{outline:2px solid #fff}#grt .hz svg{display:block;width:100%;height:auto;margin-bottom:8px}#grt .hz b{display:block;padding:0 10px;font-size:14px}#grt .hz small{display:block;padding:2px 10px 0;color:var(--ip-s);font-size:12px;line-height:1.3;font-weight:500}
#grt .sg{display:flex;gap:5px;flex-wrap:wrap}#grt .sg button{flex:1 1 auto;min-height:40px;padding:0 9px;font-size:13px}#grt .sg button.on{background:#f6f8fc;color:#111a2c}#grt .st{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 10px;align-items:center;font-size:14px}#grt .st input{grid-column:1/-1;width:100%;margin:0;height:34px}#grt .st b{color:var(--ip-p);font-variant-numeric:tabular-nums}#grt .st.yok{opacity:.45}
#grt canvas{width:100%;height:92px;display:block;background:#0c1322;border-radius:10px}#grt .ol{min-height:46px;font-size:15px}#grt .alt{display:flex;gap:8px}#grt .alt button{flex:1;min-height:44px}</style>`);
const P = IP.pan({ id: 'grt', tur: 'yan', sekme: [['hazir', '😌', tr('Hazır')], ['uzak', '🌫️', tr('Uzak')], ['renk', '🎨', tr('Renk')], ['hiz', '⚡', tr('Hız')]], sec: ciz, ac: () => { G.admToggle(false); if (document.pointerLockElement) document.exitPointerLock(); }, kap: () => { Z.eski = false; if (!G.touchMode && !G.paused) try { G.tryLock(); } catch (e) {} } });
let kT = 0; const kaydet = () => { clearTimeout(kT); kT = setTimeout(() => { const o = Object.assign({}, Z); delete o.eski; try { localStorage.setItem('sftGoz', JSON.stringify(o)); } catch (e) {} }, 200); };
// eski ayar düğmeleri: değeri yazıp olayını gönderirim, kaydı ve etkisi oradan gelir
const ele = (id, v, ev) => { const e = $(id); if (!e) return; e.value = v; e.dispatchEvent(new Event(ev || 'change')); }, kalite = () => (G.GFX.toast ? 'toast' : G.GFX.rtx ? 'rtx' : G.GFX.q);
// kart resmi: o ayarla uzağın nasıl göründüğü (sis, bulanıklık ve renk değerlerinden çizilir)
const resim = (v, i) => { const mix = (a, b, k) => 'rgb(' + a.map((x, n) => Math.round(x + (b[n] - x) * k)).join() + ')', gri = (c, k) => { const l = c[0] * .3 + c[1] * .6 + c[2] * .1; return c.map(x => (l + (x - l) * k) * v.par * 1); }, ilik = c => [c[0], c[1] * (1 - .08 * v.sic), c[2] * (1 - .28 * v.sic)], s = [196, 222, 240], R = (c, k) => mix(ilik(gri(c, .45 + .55 * v.can)), ilik(gri(s, .45 + .55 * v.can)), k * v.uz);
  return `<svg viewBox="0 0 120 58"><defs><filter id="gb${i}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${(v.bl * 1.9).toFixed(2)}"/></filter></defs><rect width="120" height="58" fill="${R([120, 184, 236], .4)}"/><g filter="url(#gb${i})"><path d="M-5 40 18 14 34 32 52 10 78 38 96 20 125 42V60H-5Z" fill="${R([70, 104, 128], .96)}"/><path d="M66 40v-13h8v13M78 40V22h9v18M90 40V30h7v10" fill="${R([150, 96, 80], .8)}"/><path d="M-5 38Q30 33 60 38T125 37V60H-5Z" fill="${R([74, 140, 62], .5)}"/></g><path d="M-5 46Q40 41 125 46V60H-5Z" fill="${R([64, 146, 48], 0)}"/><path d="M17 48V36" stroke="#5b3b22" stroke-width="3"/><circle cx="17" cy="29" r="9" fill="${R([42, 120, 44], 0)}"/><g stroke="#15171c" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M45 36V45M45 45 42 53M45 45 48 53M40 41 45 38 50 41"/></g><circle cx="45" cy="32" r="3.6" fill="#f4f4f4"/></svg>`; };
const st = ([k, ad, a, b, f]) => `<label class="st${G.GFX.composer || UZ.some(q => q[0] === k) || k === 'par' ? '' : ' yok'}"><span>${tr(ad)}</span><b id="gv_${k}">${f(Z[k])}</b><input type="range" min="0" max="100" data-g="${k}" value="${(Z[k] - a) / (b - a) * 100}" style="--p:${(Z[k] - a) / (b - a) * 100}%"></label>`;
const sg = (k, L, v) => `<div class="sg" data-s="${k}">${L.map(([a, b]) => `<button data-v="${a}" class="${String(a) === String(v) ? 'on' : ''}">${b}</button>`).join('')}</div>`, dgr = (id, y) => ($(id) || { value: y }).value;
const ALT = `<div class="alt"><button data-i="eski">👁️ ${tr('Basılı tut: eski görüntü')}</button></div>`;
function ciz(k) {
  const L = P.ic; L.scrollTop = 0;
  if (k === 'hazir') L.innerHTML = `<div class="hz">${Object.keys(HZ).map((h, i) => `<button data-h="${h}" class="${Z.ad === h ? 'on' : ''}" style="--i:${i}">${resim(HZ[h][3], i)}<b>${HZ[h][0]} ${tr(HZ[h][1])}</b><small>${tr(HZ[h][2])}</small></button>`).join('')}</div>${ALT}<h4>${tr('Çizim kalitesi')}</h4>${sg('kal', KAL.map(q => [q[0], q[1] + ' ' + tr(q[2])]), kalite())}`;
  else if (k === 'uzak') L.innerHTML = UZ.map(st).join('') + `<label class="st"><span>${tr('Görüş mesafesi')}</span><b id="gv_vw"></b><input type="range" min="0" max="100" data-g="vw" value="${Math.log(dgr('sView', 1000) / 300) / Math.log(4000 / 300) * 100}"></label>${ALT}<p>${tr('Dürbünle ya da nişan alırken uzak netleşir.')}</p>`;
  else if (k === 'renk') L.innerHTML = RE.map(st).join('') + ALT + (G.GFX.composer ? '' : `<p>${tr('Soluk satırlar Orta ve üstü kalitede çalışır.')}</p>`);
  else L.innerHTML = `<canvas id="gcv" width="640" height="184"></canvas><button class="an ol" data-i="olc">🎯 ${tr('Cihazıma göre ayarla')}</button><p id="gol">${tr('Kaliteleri sırayla dener, akıcı çalışan en yükseğini seçer. 10 saniye kadar sürer.')}</p>
    <label class="st"><span>${tr('Çözünürlük')}</span><b id="gv_res">${yuz(G.DYN.user)}</b><input type="range" min="0" max="100" data-g="res" value="${(G.DYN.user - .7) / .8 * 100}"></label>
    <h4>${tr('Kare sınırı')}</h4>${sg('cap', [[0, tr('Yok')], [60, '60'], [45, '45'], [30, '30']], dgr('sCap', 0))}<h4>${tr('Gölgeler')}</h4>${sg('gol', [['normal', tr('Normal')], ['low', tr('Düşük')], ['off', tr('Kapalı')]], dgr('sGol', 'normal'))}<h4>${tr('Çimen')}</h4>${sg('cim', [[1, tr('Çok')], [.65, tr('Orta')], [.35, tr('Az')]], dgr('sCim', 1))}
    <h4>${tr('Kenar yumuşatma')}</h4>${sg('aa', [['oto', tr('Otomatik')], ['on', tr('Açık')], ['off', tr('Kapalı')]], Z.aa)}<h4>${tr('Hafif mod')}</h4>${sg('haf', [['oto', tr('Otomatik')], ['on', tr('Açık')], ['off', tr('Kapalı')]], G.HAFIF.mod)}`;
  L.querySelectorAll('input[type=range]').forEach(yurut);
}
function yurut(e) { e.style.setProperty('--p', e.value + '%'); const k = e.dataset.g, v = +e.value / 100, b = $('gv_' + k); if (k === 'vw') { const m = Math.round(300 * Math.pow(4000 / 300, v) / 50) * 50; b.textContent = m >= 1000 ? (m / 1000).toFixed(1).replace('.0', '') + ' km' : m + ' m'; return m; } if (k === 'res') { const r = Math.round((.7 + v * .8) * 20) / 20; b.textContent = yuz(r); return r; } const q = [...UZ, ...RE].find(x => x[0] === k), n = q[2] + (q[3] - q[2]) * v; b.textContent = q[4](n); return n; }
P.ic.addEventListener('input', e => { const k = e.target.dataset.g; if (!k) return; const v = yurut(e.target); if (k === 'vw') ele('sView', v, 'input'); else if (k !== 'res') { Z[k] = v; Z.ad = 'ozel'; kaydet(); } });
P.ic.addEventListener('change', e => { if (e.target.dataset.g === 'res') ele('sRes', yurut(e.target), 'input'); });   // çözünürlük bırakınca değişir (her adımda ekran yeniden kurulmasın)
P.ic.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.h) { Object.assign(Z, HZ[b.dataset.h][3], { ad: b.dataset.h }); kaydet(); P.ic.querySelectorAll('.hz .on').forEach(q => q.classList.remove('on')); b.classList.add('on'); return; } if (b.dataset.i === 'olc') return void olc();
  const s = b.parentNode.dataset.s, v = b.dataset.v; if (!s) return; b.parentNode.querySelectorAll('.on').forEach(q => q.classList.remove('on')); b.classList.add('on'); if (s === 'kal') ele('sGfx', v); else if (s === 'cap') ele('sCap', v); else if (s === 'gol') ele('sGol', v); else if (s === 'cim') ele('sCim', v); else if (s === 'haf') { G.HAFIF.sec(v); if ($('sHafif')) $('sHafif').value = v; } else { Z.aa = v; kaydet(); G.gfxBuild(); } });
{ const bas = v => e => { if (v && !(e.target.closest && e.target.closest('[data-i=eski]'))) return; Z.eski = v; }; P.e.addEventListener('pointerdown', bas(true)); for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, bas(false), true); P.e.addEventListener('contextmenu', e => e.preventDefault()); }
/* ---------- ⚡ kare grafiği ve cihaz ölçümü ---------- */
const KR = new Float32Array(120); let ki = 0, son = 0, rf = 0;
function don(t) { rf = 0; if (!P.on) return; const d = t - son; son = t; if (d < 400) KR[ki++ % 120] = d; const c = $('gcv'); if (c && !(ki % 6)) { const x = c.getContext('2d'), W = 640, H = 184, y = m => H - 14 - Math.min(1, m / 50) * (H - 44); x.clearRect(0, 0, W, H); x.lineWidth = 2; x.strokeStyle = '#283a5c'; for (const m of [16.7, 33.3]) { x.beginPath(); x.moveTo(0, y(m)); x.lineTo(W, y(m)); x.stroke(); } x.fillStyle = '#b7c4da'; x.font = '20px system-ui'; x.fillText('60', W - 30, y(16.7) - 5); x.fillText('30', W - 30, y(33.3) - 5);
    x.strokeStyle = '#e5332a'; x.lineWidth = 4; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i < 120; i++) { const v = KR[(ki + i) % 120] || 16.7; i ? x.lineTo(i / 119 * W, y(v)) : x.moveTo(0, y(v)); } x.stroke(); const o = orta(); x.fillStyle = '#ffd166'; x.font = '800 30px system-ui'; x.fillText(Math.round(1000 / o) + ' ' + tr('kare'), 14, 34); }
  rf = requestAnimationFrame(don); }
const orta = () => { const L = [...KR].filter(Boolean).sort((a, b) => a - b); return L[L.length >> 1] || 16.7; };
new MutationObserver(() => { if (P.on && !rf) { son = performance.now(); rf = requestAnimationFrame(don); } }).observe(P.e, { attributes: true, attributeFilter: ['class'] });
let olcum = false; const bekle = ms => new Promise(r => setTimeout(r, ms));
async function olc() {
  if (olcum) return; olcum = true; const m0 = G.HAFIF.mod === 'on' ? 'oto' : G.HAFIF.mod, CF = __gercek.S.CF, cap = CF.cap, oto = G.DYN.auto, ak = G.AKICI && G.AKICI.on, yz = s => { const e = $('gol'); if (e) e.textContent = s; }, dene = async q => { ele('sGfx', q); await bekle(1400); KR.fill(0); await bekle(1300); return orta(); };
  CF.cap = 0; G.DYN.auto = false; if (G.AKICI) G.AKICI.on = false; G.HAFIF.sec('off'); const L = G.IS_COARSE ? ['mid', 'high'] : ['mid', 'high', 'ultra']; let iyi = null, ms = 0;
  try { for (const q of L) { yz(`${tr('Deneniyor')}: ${tr(KAL.find(x => x[0] === q)[2])}…`); const m = await dene(q); if (!P.on || document.hidden) break; if (m > 19.5) break; iyi = q; ms = m; }
    if (!iyi) { yz(`${tr('Deneniyor')}: ${tr('Düşük')}…`); ms = await dene('low'); iyi = 'low'; if (ms > 26) G.HAFIF.sec('on'); } else ele('sGfx', iyi); } finally { CF.cap = cap; G.DYN.auto = oto; if (G.AKICI) G.AKICI.on = ak; if (!G.HAFIF.on) G.HAFIF.sec(m0); olcum = false; }
  if (P.on && P.k === 'hiz') { ciz('hiz'); yz(`✅ ${tr('Cihazına en uygun')}: ${tr(KAL.find(x => x[0] === iyi)[2])}${G.HAFIF.on ? ' + ' + tr('Hafif mod') : ''} · ${Math.round(1000 / ms)} ${tr('kare')}`); }
}
const ac = k => { if ($('settings')) $('settings').style.display = 'none'; if (G.paused) G.resumeGame(); P.ac(k || 'hazir'); };
// giriş: Ayarlar → Grafik'in en üstü
{ const r = $('sGfx').closest('.setRow'); r.insertAdjacentHTML('beforebegin', `<button id="grtAc" style="width:100%;min-height:46px;margin:6px 0 10px;border:0;border-radius:12px;background:#e5332a;color:#fff;font:700 14px system-ui;cursor:pointer">🎚️ ${tr('Görüntü ayarı (canlı önizlemeli)')}</button>`); $('grtAc').addEventListener('click', e => { e.stopPropagation(); ac(); }); }
window.__goruntu = { ac, P, HZ, olc };
}
})();
