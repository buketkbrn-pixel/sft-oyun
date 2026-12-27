/* 🎵 SFT müziği: her haritanın havasına göre kısık sesli müzik (audio/sft_*.mp3). Parçaların hepsi S.F.T. için bestelendi;
   ortak ezgi "S-F-T" harflerinden gelir (Mi♭ – Fa – Si → Do), şeytani ses yerine göre fısıldar, kükrer ya da koro olur.
   Enstrüman kayıtları: GeneralUser GS (S. Christian Collins, müzikte serbest). Ses seviyesi: Ayarlar → Sesler → SFT müziği. */
(() => {
'use strict';
const G = window.__sftG; if (!G || window.__muzik) return;
const LVL = .415, M = { cur: null, want: null, list: null, i: 0, wait: 0, a: null, chk: 0, act: 0, radio: null, sw: 9, sn: -1 };
// harita → parçalar (sırayla çalar; ilki o haritanın asıl parçası)
const MAP = { hub: ['koy', 'parti', 'ic'], h_ciftlik: ['koy', 'kanyon'], h_pist: ['yol', 'aksiyon', 'parti', 'sehir'], yasam: ['koy', 'sehir'], maker: ['ic', 'koy'], house: ['ic'], home: ['ic', 'koy'], mall: ['ic', 'sehir'], school: ['ic'], uni: ['ic'], paint: ['ic', 'gizem'], gallery: ['ic', 'gizem'], desk: ['ic'],
  city: ['sehir', 'yol', 'parti', 'ic'], surkent: ['sehir', 'yol', 'ic'], ankara: ['sehir', 'yol', 'kanyon'], miami: ['parti', 'sehir', 'tropik'], h_ada: ['tropik'], parkour: ['tropik', 'aksiyon'], blok: ['tropik', 'uzay'],
  desert: ['issiz', 'kanyon'], h_kanyon: ['kanyon', 'yol', 'issiz'], space: ['uzay'], h_ay: ['uzay', 'issiz'], ice: ['kis', 'issiz'], h_dag: ['kis', 'issiz'], h_yilbasi: ['kis'],
  h_orman: ['gizem'], h_magara: ['gizem', 'issiz'], h_antik: ['gizem', 'issiz'], atlantis: ['gizem', 'uzay'], quest: ['gizem', 'kanyon'], h_japon: ['japon'], h_volkan: ['tehlike', 'aksiyon'], race: ['aksiyon', 'yol', 'sehir'],
  arena: null, royale: null, dungeon: null, blank: null };   // bunların kendi müziği var (boş arazi sessiz)
const NIGHT = ['gece', 'gizem', 'issiz'], TAG = ['goril'], SHIFT = ['donusum'], FIGHT = ['aksiyon', 'tehlike'], CHASE = ['tehlike', 'aksiyon'];
// arada bir bağırarak "SFT!" (audio/sft_ses*.mp3) · radyoda müzik ve ses tonu olduğu gibi kalır, doğal sesle söyler (sft_sesr*.mp3)
const BPM = { koy: 92, sehir: 104, aksiyon: 150, issiz: 60, gizem: 96, tropik: 106, japon: 80, kis: 126, uzay: 84, tehlike: 116, kanyon: 112, ic: 134, goril: 126, yol: 120, donusum: 140, parti: 118, gece: 74 }, SES = {};
function shout(v, own) {   // vuruşa denk gelir
  const c = G.AU.ctx, L = M.radio ? ['sesr1', 'sesr2'] : ['ses1', 'ses2', 'ses3', 'ses4']; if (document.hidden) return; let i = Math.floor(Math.random() * L.length); if (i === M.sn) i = (i + 1) % L.length; if (L.includes(M.nx)) i = L.indexOf(M.nx); M.nx = null; const n = L[i], b = SES[n]; if (b === 0) return; M.sn = i;
  if (!b) { SES[n] = 0; M.sw = 2; M.nx = n; fetch(`audio/sft_${n}.mp3`).then(r => r.arrayBuffer()).then(a => new Promise((ok, no) => c.decodeAudioData(a, ok, no))).then(b => { SES[n] = b; }).catch(() => { delete SES[n]; M.sw = 20; }); return; }
  const s = c.createBufferSource(), g = c.createGain(), k = own ? 0 : 120 / (BPM[M.cur] || 120), t = own ? 0 : k - M.a.a.currentTime % k; s.buffer = b; g.gain.value = v * (M.radio ? .5 : .62); s.connect(g); g.connect(G.AU.out); s.start(c.currentTime + t); s.onended = () => g.disconnect(); M.sw = M.radio ? 80 + Math.random() * 60 : 16 + Math.random() * 16; M.said = (M.said || 0) + 1;
}
const T = (f, d) => { try { return f(); } catch (e) { return d; } };
function pick() {   // şu an hangi liste çalmalı
  if (!G.started || G.DRESS && G.DRESS.open || G.ADM.m_every) return null; const k = G.curKey; if (M.radio) return [M.radio]; if (window.__ebe) return TAG;   // 🦍 goril ebelemece
  if (T(() => __meka.on() || G.BOSS.on && G.inCity && G.BOSS.state !== 'sleep' && G.BOSS.state !== 'dead' && Math.hypot(G.player.position.x - G.BOSS.x, G.player.position.z - G.BOSS.z) < 160, false)) M.act = 8;
  if (T(() => __polis.W.stars >= 2 && G.inCity, false)) return CHASE; if (M.act > 0) return FIGHT; if (T(() => __arac.tf(), false)) return SHIFT;   // dönüşgen sürülürken kendi parçası
  if (k === 'hub' && G.DAY.N > .6) return NIGHT; return k in MAP ? MAP[k] : MAP.hub;
}
function el(id) {   // <audio> → kazanç düğmesi → oyunun ana sesi (iPhone'da da kısık kalsın)
  const a = new Audio(); a.preload = 'auto'; a.src = `audio/sft_${id}.mp3`; const c = G.AU.ctx, g = c.createGain(); g.gain.value = 0; c.createMediaElementSource(a).connect(g); g.connect(G.AU.out);
  const o = { id, a, g, end: false, ok: false }; a.onended = a.onerror = () => { o.end = true; }; return o;
}
function drop(o, s) { if (!o) return; const c = G.AU.ctx; o.g.gain.cancelScheduledValues(c.currentTime); o.g.gain.setTargetAtTime(0, c.currentTime, s / 4); setTimeout(() => { o.a.pause(); o.a.removeAttribute('src'); o.a.load(); o.g.disconnect(); }, s * 1000 + 200); }
function start(id) { const o = M.a = el(id); M.cur = id; o.a.play().then(() => { o.ok = true; }).catch(() => { if (M.a === o) { drop(o, .1); M.a = null; M.wait = 2; } }); }
function tick() {
  const dt = .25, c = G.AU.ctx; if (!c || c.state !== 'running') return; M.act = Math.max(0, M.act - dt); const L = pick(), key = L && L.join();
  if (key !== M.want) { M.chk += dt; if (M.chk < 1.4 && M.a) return; M.chk = 0; M.want = key; M.list = L; M.i = 0; if (M.a && !(L && L.includes(M.cur))) { drop(M.a, 3); M.a = null; M.cur = null; M.wait = L ? 1.6 : 0; } } else M.chk = 0;   // harita değişince eskisi 3 sn'de söner
  const v = (G.AU.vol.sftMus ?? 1) * (G.ADM.mute || G.ADM.m_pause ? 0 : 1); if (!L) { const o = ['epic', 'dressMus', 'dungeonMus'].some(k => { const q = G.AU.loops[k]; return q && q.lv > .03; }); if (o && v > 0 && !G.paused && (M.sw -= dt) <= 0) shout(v, true); return; }   // arena, zindan, kıyafet odası müziğinde de
  if (M.a && M.a.end) { drop(M.a, .1); M.a = null; M.i++; M.wait = 7 + Math.random() * 9; }   // parçalar arasında kısa sessizlik
  if (!M.a) { if (v > 0 && (M.wait -= dt) <= 0) start(L[M.i % L.length]); return; }
  let spk = 0; for (const k of ['speaker', 'luna', 'epic', 'dressMus', 'dungeonMus', 'sftIntroMus']) { const q = G.AU.loops[k]; if (q && q.lv > .03) spk = Math.max(spk, k === 'luna' ? Math.min(1, q.lv * 2.5) : 1); } if (T(() => G.SPK.placed && G.SPK.el && !G.SPK.el.paused, false)) spk = 1;
  const lv = LVL * (M.radio ? 1.4 : 1) * v * (1 - .92 * spk) * (G.paused ? .55 : 1); if (Math.abs(lv - (M.a.lv ?? -1)) > .003) { M.a.lv = lv; M.a.g.gain.setTargetAtTime(lv, c.currentTime, M.a.on ? .4 : 1.1); M.a.on = true; } if (v > 0 && !G.paused && spk < .5 && M.a.ok && (M.sw -= dt) <= 0) shout(v);   // hoparlör, lunapark… çalarken geri çekilir
}
setInterval(() => { try { tick(); } catch (e) { console.warn('müzik', e); } }, 250);
document.addEventListener('visibilitychange', () => { if (M.a) document.hidden ? M.a.a.pause() : M.a.a.play().catch(() => {}); });
function radio(id) { M.radio = id; M.chk = 9; if (id && M.a && M.cur !== id) { drop(M.a, .6); M.a = null; M.cur = null; } if (id) M.wait = .3; M.sw = 25; }   // 📻 araç radyosu: hemen o parça
window.__muzik = { M, MAP, radio };
})();
