/* 🗣️ S.F.T · Türkçe sesli konuşma (ses.js) — sehir.js yükler.
   Ekrandaki konuşma baloncuklarını hazır Türkçe ses bankasından (yoksa cihazın konuşma motorundan) sesli okur. Baloncuğu olmayan yazılar sessizdir.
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
/* 🎙️ hazır Türkçe ses bankası: 4 doğal ses (2 kadın + 2 erkek) önceden seslendirildi — gömülü tarayıcılarda (Claude uygulaması gibi) da çalışır.
   Sesler: erkekler Piper "fahrettin" ve "fettah" (CC0; radyodaki sesler), kadınlar Supertonic 3 (OpenRAIL-M). Konuşmadan önce nefes, kişiye özel ses tonu. Bankada olmayan cümlede cihazın kendi Türkçe sesi denenir. */
const norm = t => String(t).replace(/\p{Extended_Pictographic}|️|‍/gu, '').replace(/[.,!?…:;'"’‘“”()\-–—~*_#<>]/g, ' ').replace(/\s+/g, ' ').trim().toLocaleLowerCase('tr');
const BANKS = ['f1', 'm1', 'f2', 'm2', 'n1'];
const BK = { idx: null, b: {}, loading: false, playing: null, until: 0, unl: false };
function unlock(B) { if (B.unl) return; B.unl = true; const a = B.a; try { a.muted = true; const p = a.play(), done = () => { if (BK.playing !== B) a.pause(); a.muted = false; }; if (p && p.then) p.then(done, done); else done(); } catch (e) {} }
function mkBank(k, url) { const a = new Audio(); a.preload = window.SFT_SES_MP3 ? 'auto' : 'metadata'; a.src = url; const B = { k, a, ok: false, err: false, stopAt: 0, unl: false, blob: 0 };
  a.addEventListener('error', () => { if (!B.blob) B.err = true; }); a.addEventListener('loadedmetadata', () => { B.ok = true; }); a.addEventListener('timeupdate', () => { if (BK.playing === B && a.currentTime >= B.stopAt) { a.pause(); BK.playing = null; } }); try { a.load(); } catch (e) {} BK.b[k] = B; return B; }
const b64url = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: 'audio/mpeg' })); };
function bankLoad() {
  if (BK.loading) return; BK.loading = true;
  const go = () => { BK.idx = window.SFT_SES_IDX || null; if (!BK.idx) return; const E = window.SFT_SES_MP3;
    if (E) { for (const k of BANKS) if (E[k] && BK.idx[k]) try { mkBank(k, b64url(E[k])); } catch (e) {} window.SFT_SES_MP3 = null; return; }   // tek dosya sürüm: gömülü
    let sira = new Promise(r => setTimeout(r, 15000)); BANKS.forEach(k => { if (!BK.idx[k]) return; const f = 'audio/ses_' + k + '.mp3', B = mkBank(k, f);   // dosyalar oyun açıldıktan sonra, teker teker iner
      sira = sira.then(() => fetch(f)).then(r => r.ok ? r.blob() : null).then(b => { if (!b || b.size < 1e5) return; const sw = () => { if (BK.playing === B) return setTimeout(sw, 300); B.blob = 1; B.err = false; B.a.src = URL.createObjectURL(b.type ? b : new Blob([b], { type: 'audio/mpeg' })); try { B.a.load(); } catch (e) {} }; sw(); }).catch(() => {});   // blob: her sunucuda ileri-geri sarılabilir
    }); };
  if (window.SFT_SES_IDX) go(); else { const sc = document.createElement('script'); sc.src = 'ses_idx.js'; sc.onload = go; document.head.appendChild(sc); }
}
const gOf = o => o.g || ((o.pitch ?? 1) >= 1.6 ? 'k' : (o.pitch ?? 1) >= 1.12 ? 'f' : 'm');
function bankPick(g, vid) { const L = (g === 'm' ? ['m1', 'm2', 'm3'] : g === 'k' ? ['f1', 'f2'] : ['f1', 'f2', 'f3']).filter(k => { const B = BK.b[k]; return B && !B.err && BK.idx[k]; }); return L.length ? BK.b[L[Math.abs(vid | 0) % L.length]] : null; }
function bankPlay(text, o) {
  if (!BK.idx) return false; const key = norm(text), N = BK.b.n1 && !BK.b.n1.err && BK.idx.n1 && BK.idx.n1[key] ? BK.b.n1 : null; let g = gOf(o); const B = N || bankPick(g, o.vid); if (!B) return false; const seg = BK.idx[B.k][key]; if (!seg) return false; if (N) g = seg[2] ? 'f' : 'm';   // n1: komşu, misafir, rehber ve mağazacıların kendi sesi
  if (BK.playing && !o.pri && performance.now() < BK.until) return true;   // biri konuşuyor: üst üste binmesin
  if (BK.playing && BK.playing !== B) BK.playing.a.pause();
  const a = B.a, kid = g === 'k', tx = String(text), emo = /!\s*$/.test(tx) ? 1.035 : /(…|\.\.\.)\s*$/.test(tx) ? .955 : 1;
  const tone = Math.max(.93, Math.min(1.07, o.tone ?? 1)), r = (kid ? 1.12 : Math.max(.94, Math.min(1.08, o.rate ?? 1))) * tone * emo;   // 🎚️ herkesin kendi ses tonu (+ ünlemde heyecan, üç noktada yavaşlık)
  const vol = Math.max(0, Math.min(1, o.vol ?? 1)), br = o.br ?? (Math.random() < (norm(tx).length > 22 ? .8 : .4));   // 🌬️ konuşmadan önce nefes alır
  try { a.pause(); const pp = kid || tone !== 1; a.preservesPitch = !pp; a.webkitPreservesPitch = !pp; a.mozPreservesPitch = !pp; a.currentTime = Math.max(0, seg[0] - .02); a.playbackRate = r; a.volume = vol;
    const lead = br ? .24 : 0; BK.playing = B; B.stopAt = seg[0] + seg[1] + .05; BK.until = performance.now() + (seg[1] / r + .3 + lead) * 1000;
    const go = () => { if (BK.playing !== B) return; const p = a.play(); if (p && p.catch) p.catch(() => { if (BK.playing === B) BK.playing = null; }); };
    if (br) { try { G.play('breath', { fem: g !== 'm', kid, gain: .55 + vol * .45 }); } catch (e) {} setTimeout(go, lead * 1000); } else go();
    if (/(…|\.\.\.|^of\b|^off\b|^ah\b|^uf\b|yoruldum|sıkıldım|ne yapalım)/i.test(norm(tx) + (/(…|\.\.\.)\s*$/.test(tx) ? '…' : '')) || (seg[1] > 2.2 && Math.random() < .2))
      setTimeout(() => { try { if (!document.hidden && !G.paused) G.play('breath', { out: true, fem: g !== 'm', kid, gain: .5 + vol * .4 }); } catch (e) {} }, (lead + seg[1] / r + .08) * 1000);   // 😮‍💨 iç çeker / nefes verir
  } catch (e) { BK.playing = null; return false; }
  return true;
}
const hushAll = () => { for (const k in BK.b) BK.b[k].a.pause(); BK.playing = null; };
setInterval(() => { const B = BK.playing; if (B && (B.a.currentTime >= B.stopAt || B.a.ended)) { B.a.pause(); BK.playing = null; } }, 25);
const clean = t => String(t || '').replace(/\p{Extended_Pictographic}|️|‍|[*_~#<>]/gu, '').replace(/\s+/g, ' ').trim();
function speak(text, o = {}) {
  if (!S.on || G.paused || document.hidden) return; if (!BK.loading) bankLoad(); if (bankPlay(text, o)) return;
  if (/^(\W*(a?ha+h?|a?he+h?|kah|hı+h|oh+))+\W*$/i.test(clean(text))) return;   // gülme: oyunun gülme sesi zaten çalar
  if (!OK) return; if (!S.v) { voices(); if (!S.v) return; }
  const t = clean(text); if (t.length < 2) return; if (SS.pending) return; const now = performance.now(); if (SS.speaking && !o.pri && now - S.last < 700) return;
  const u = new SpeechSynthesisUtterance(t); u.voice = S.v; u.lang = S.v.lang || 'tr-TR'; u.pitch = Math.max(0, Math.min(2, o.pitch ?? 1)); u.rate = Math.max(.5, Math.min(1.6, o.rate ?? 1.05)); u.volume = Math.max(0, Math.min(1, o.vol ?? 1)); S.last = now;
  try { SS.speak(u); } catch (e) {}
}
let vid = 0; function voiceOf(n) { if (n.voice) return n.voice; const k = hash(++vid * 7 + 3), kid = !!(n.isKid || n.kid), fem = n.girl != null ? !!n.girl : n.fem != null ? !!n.fem : hash(vid * 13) < .5;
  n.voice = { g: kid ? 'k' : fem ? 'f' : 'm', vid, tone: .945 + hash(vid * 29 + 5) * .11, pitch: kid ? 1.7 + k * .2 : fem ? 1.25 + k * .3 : .7 + k * .25, rate: kid ? 1.15 : .96 + k * .1 }; return n.voice; }
window.__ses = (n, text) => { try { const h = n && n.holder; if (!h || !h.position) return; const P = G.player.position, d = Math.hypot(h.position.x - P.x, h.position.z - P.z) / (G.giant ? Math.max(1, (G.giantS || 1) * .5) : 1); if (d > 24) return; const v = voiceOf(n); speak(text, { g: v.g, vid: v.vid, tone: v.tone, pitch: v.pitch, rate: v.rate, vol: Math.max(.25, 1 - d / 26) }); } catch (e) {} };
window.__sesSay = (text, o) => speak(text, o || {});
addEventListener('pointerdown', () => { if (!BK.loading) bankLoad(); BK.unl = true; for (const k in BK.b) unlock(BK.b[k]); if (S.unlocked || !OK) return; S.unlocked = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; SS.speak(u); } catch (e) {} voices(); }, true);
addEventListener('keydown', () => { if (!S.unlocked) { S.unlocked = true; voices(); } }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (OK) SS.cancel(); hushAll(); } });
let wasP = false; setInterval(() => { const p = !!G.paused; if (p && !wasP) { if (OK) SS.cancel(); hushAll(); } wasP = p; }, 400);
// ⚙️ Ayarlar satırı
try { const ref = document.getElementById('sGfx'), row = ref && ref.closest('.setRow'); if (row) { row.insertAdjacentHTML('afterend', `<label class="ck"><input type="checkbox" id="sSes"> 🗣️ ${adT('Türkçe sesli konuşma (insanlar konuşurken sesli okunur)')}</label>`); const cb = document.getElementById('sSes'); cb.checked = S.on; cb.insertAdjacentHTML('afterend', ` <button type="button" id="sSesTest" style="margin-left:6px">🔊 ${adT('Dene')}</button> <small style="opacity:.6;display:block;font-size:10px">${adT('Sesler')}: Piper fahrettin, fettah (CC0) · Supertonic 3 (OpenRAIL-M)</small>`); document.getElementById('sSesTest').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const was = S.on; S.on = true; if (!BK.loading) bankLoad(); for (const k in BK.b) unlock(BK.b[k]); BK.tst = (BK.tst || 0) + 1; const ok = () => Object.values(BK.b).some(B => !B.err); setTimeout(() => { speak(adT('Merhaba! Artık konuşmaları duyabilirsin.'), { pri: 1, g: BK.tst % 2 ? 'f' : 'm' }); S.on = was || cb.checked; G.showMsg('🔊 ' + (ok() ? adT('Hazır Türkçe sesler çalıyor') : S.v ? adT('Cihazın Türkçe sesi kullanılıyor') : adT('Ses yüklenemedi')), 2.4); }, Object.keys(BK.b).length ? 0 : 900); });
    cb.addEventListener('change', () => { S.on = cb.checked; try { localStorage.setItem('sftSes', S.on ? '1' : '0'); } catch (e) {} if (S.on) { S.warned = false; speak(adT('Merhaba! Artık konuşmaları duyabilirsin.'), { pri: 1 }); } else if (OK) SS.cancel(); }); } } catch (e) {}
window.__sesS = S; window.__sesBK = BK; setTimeout(bankLoad, 4000);
})(window.__sftG);
