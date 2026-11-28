/* 🗣️ S.F.T · Türkçe sesli konuşma (ses.js) — sehir.js yükler.
   Tarayıcının kendi konuşma motoru (Web Speech API) ile ekrandaki konuşma baloncuklarını Türkçe okur.
   Kadınlar ince, erkekler kalın, çocuklar en ince sesle konuşur; yalnızca yakındakiler duyulur.
   Ayarlar → "🗣️ Türkçe sesli konuşma" ile açılıp kapanır. Cihazda Türkçe ses yoksa sessiz kalır. */
(function (G) {
'use strict';
const adT = s => G.adT(s), SS = window.speechSynthesis, OK = !!(SS && window.SpeechSynthesisUtterance);
const S = { on: true, v: null, warned: false, unlocked: false, last: 0 };
try { S.on = localStorage.getItem('sftSes') !== '0'; } catch (e) {}
const hash = i => { let h = Math.imul((i | 0) + 1, 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h >>> 0) / 4294967296; };
function voices() { if (!OK) return; const L = SS.getVoices() || []; S.v = L.find(v => /^tr/i.test(v.lang) && /google|yelda|tolga|emel|filiz/i.test(v.name)) || L.find(v => /^tr/i.test(v.lang)) || null; }
if (OK) { voices(); try { SS.addEventListener('voiceschanged', voices); } catch (e) { SS.onvoiceschanged = voices; } }
const clean = t => String(t || '').replace(/\p{Extended_Pictographic}|️|‍|[*_~#<>]/gu, '').replace(/\s+/g, ' ').trim();
function speak(text, o = {}) {
  if (!S.on || !OK || G.paused || document.hidden) return; if (!S.v) { voices(); if (!S.v) { if (!S.warned && S.unlocked) { S.warned = true; G.showMsg('🗣️ ' + adT('Bu cihazda Türkçe ses yok — konuşmalar sessiz'), 3); } return; } }
  const t = clean(text); if (t.length < 2) return; if (SS.pending) return; const now = performance.now(); if (SS.speaking && !o.pri && now - S.last < 700) return;
  const u = new SpeechSynthesisUtterance(t); u.voice = S.v; u.lang = S.v.lang || 'tr-TR'; u.pitch = Math.max(0, Math.min(2, o.pitch ?? 1)); u.rate = Math.max(.5, Math.min(1.6, o.rate ?? 1.05)); u.volume = Math.max(0, Math.min(1, o.vol ?? 1)); S.last = now;
  try { SS.speak(u); } catch (e) {}
}
let vid = 0; function voiceOf(n) { if (n.voice) return n.voice; const k = hash(++vid * 7 + 3), kid = !!(n.isKid || n.kid), fem = n.girl != null ? !!n.girl : n.fem != null ? !!n.fem : hash(vid * 13) < .5;
  n.voice = { pitch: kid ? 1.7 + k * .2 : fem ? 1.25 + k * .3 : .7 + k * .25, rate: kid ? 1.15 : .98 + k * .14 }; return n.voice; }
window.__ses = (n, text) => { try { const h = n && n.holder; if (!h || !h.position) return; const P = G.player.position, d = Math.hypot(h.position.x - P.x, h.position.z - P.z) / (G.giant ? Math.max(1, (G.giantS || 1) * .5) : 1); if (d > 24) return; const v = voiceOf(n); speak(text, { pitch: v.pitch, rate: v.rate, vol: Math.max(.25, 1 - d / 26) }); } catch (e) {} };
window.__sesSay = (text, o) => speak(text, o || {});
addEventListener('pointerdown', () => { if (S.unlocked || !OK) return; S.unlocked = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; SS.speak(u); } catch (e) {} voices(); }, true);
addEventListener('keydown', () => { if (!S.unlocked) { S.unlocked = true; voices(); } }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden && OK) SS.cancel(); });
let wasP = false; setInterval(() => { const p = !!G.paused; if (p && !wasP && OK) SS.cancel(); wasP = p; }, 400);
// ⚙️ Ayarlar satırı
try { const ref = document.getElementById('sGfx'), row = ref && ref.closest('.setRow'); if (row) { row.insertAdjacentHTML('afterend', `<label class="ck"><input type="checkbox" id="sSes"> 🗣️ ${adT('Türkçe sesli konuşma (insanlar konuşurken sesli okunur)')}</label>`); const cb = document.getElementById('sSes'); cb.checked = S.on; cb.addEventListener('change', () => { S.on = cb.checked; try { localStorage.setItem('sftSes', S.on ? '1' : '0'); } catch (e) {} if (S.on) { S.warned = false; speak(adT('Merhaba! Artık konuşmaları duyabilirsin.'), { pri: 1 }); } else if (OK) SS.cancel(); }); } } catch (e) {}
window.__sesS = S;
})(window.__sftG);
