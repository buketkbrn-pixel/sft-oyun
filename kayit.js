/* 🎥 S.F.T · kayit.js — oyunu videoya kaydet + ekran görüntüsü + foto modunda takla hareketleri.
   Kayda yalnızca oyunun görüntüsü (ve sesi) girer: tuşlar, admin paneli, menüler, mesajlar girmez.
   ⏸ Durdurma menüsü: 🎥 Video kaydet · 📷 Ekran görüntüsü.
   ⌨️ Bilgisayar: Ctrl'ye kısa bas = kaydı başlat / durdur · Ctrl + S = ekran görüntüsü.
   📸 Foto modu: 🎥 Video (filtre ve sinema bantlarıyla)
     🧍 Karakter: 🤸 Takla · 🔄 Ters takla · ↪️ Sağa yan takla · ↩️ Sola yan takla
     🚁 Drone (kameranın kendisi döner, video ve ekran görüntüsünde görünür): 🤸 Takla · 🔄 Ters takla · ↪️ Sağa tur · ↩️ Sola tur. */
(() => {
if (window.__kayit) return;
const boot = () => { const G = window.__sftG; if (!G || !G.renderer || !G.charHolder || !G.playerRig || !document.getElementById('pause') || !document.getElementById('pShot') || !document.getElementById('pPhoto')) return setTimeout(boot, 400); try { init(G); } catch (e) { console.error('kayit.js', e); } };
boot();

function init(G) {
  const T = G.THREE, $ = id => document.getElementById(id), PI = Math.PI, TAU = PI * 2;
  const EN = () => G.LANG === 'en', tt = (tr, en) => EN() ? en : tr;
  const touch = () => !!(G.touchMode || G.IS_COARSE || document.body.classList.contains('touch'));
  const inPhoto = () => !!G.photoMode;
  // bilgi yazısı: foto modunda alttaki ipucu satırına, oyunda ekrandaki mesaja
  const note = (t, d = 2.4) => { if (inPhoto()) { const h = $('pHint'); if (h) h.textContent = t; return; } try { G.showMsg(t, d); } catch (e) {} };
  const snd = id => { try { G.play(id); } catch (e) {} };

  /* ---------- 💾 kaydetme: Claude içinde izinli indirme (onay penceresi), dışarıda normal indirme ---------- */
  let DL = null; try { if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then(d => { DL = d; }).catch(() => {}); } catch (e) {}
  const stamp = () => { const d = new Date(), p = v => String(v).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`; };
  async function saveBlob(blob, name) {
    if (DL) { try { const r = await DL.save({ filename: name, data: blob }); return r && r.status === 'delivered' ? 'sent' : 'ok'; } catch (e) { return (e && e.code) || 'err'; } }
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 120000); return 'ok'; } catch (e) { return 'err'; }
  }
  const failTxt = c => c === 'declined' ? tt('Kaydetme iptal edildi', 'Save cancelled') : c === 'rate_limited' ? tt('Biraz bekleyip tekrar dene', 'Wait a moment and try again') : c === 'too_large' ? tt('Video çok büyük — daha kısa kaydet', 'Video too large — record a shorter one') : tt('Bu görünümde kaydedilemedi', 'Can\'t save in this view');
  const mb = n => (n / 1048576).toFixed(n > 10485760 ? 0 : 1) + ' MB';

  /* ---------- 🖼️ oyun görüntüsünü al: yalnızca 3D çizim (HTML tuşlar / paneller hiç girmez) ---------- */
  function look() {   // foto modu filtresi (tuvalin CSS filtresi) ve 🎞️ sinema bantları
    const f = G.renderer.domElement.style.filter || '', film = inPhoto() && !!$('photoUI') && $('photoUI').classList.contains('film');
    return { f: f && f !== 'none' ? f : '', film };
  }
  function paint(ctx, w, h) {
    const src = G.renderer.domElement, L = look();
    if (L.f) try { ctx.filter = L.f; } catch (e) {}
    ctx.drawImage(src, 0, 0, w, h);
    if (L.f) try { ctx.filter = 'none'; } catch (e) {}
    if (L.film) { const bh = Math.round(h * .1); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, bh); ctx.fillRect(0, h - bh, w, bh); }
  }
  function flash() { const fl = $('flash'); if (!fl) return; fl.style.transition = 'none'; fl.style.opacity = '.85'; requestAnimationFrame(() => { fl.style.transition = 'opacity .45s'; fl.style.opacity = '0'; }); }

  /* ---------- 📷 ekran görüntüsü (bir sonraki çizilen karede alınır) ---------- */
  const S = { want: false, busy: false };
  function shot() { if (S.busy) return; S.want = true; }
  function shotNow() {
    S.busy = true; const src = G.renderer.domElement, c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const g = c.getContext('2d'); paint(g, c.width, c.height); snd('shutter'); flash();
    c.toBlob(async b => {
      if (!b) { S.busy = false; return note(tt('Ekran görüntüsü alınamadı', 'Couldn\'t take a screenshot')); }
      const name = `SFT-foto-${stamp()}.png`; if (DL) note('📷 ' + tt('Kaydetmek için onayla…', 'Confirm to save…'), 5);
      const r = await saveBlob(b, name); S.busy = false;
      note(r === 'ok' ? '📷 ' + tt('Ekran görüntüsü kaydedildi', 'Screenshot saved') : r === 'sent' ? '📷 ' + tt('Gönderildi', 'Sent') : '📷 ' + failTxt(r), 2.6);
    }, 'image/png');
  }

  /* ---------- 🎥 video kaydı ---------- */
  const CV = document.createElement('canvas'), CX = CV.getContext('2d', { alpha: false });
  const R = { on: false, rec: null, chunks: [], t0: 0, last: 0, w: 0, h: 0, track: null, manual: false, aDest: null, mime: '', ext: 'webm', fps: 30, max: 600, blob: null, name: '', sec: 0, stopping: false };
  function pickMime(audio) {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
    const L = audio ? ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
      : ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    for (const m of L) { try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) {} } return '';
  }
  function audioOff() { try { if (R.aDest && G.AU && G.AU.out) G.AU.out.disconnect(R.aDest); } catch (e) {} R.aDest = null; }
  function start() {
    if (R.on || R.stopping) return;
    if (!window.MediaRecorder || !CV.captureStream) { note('🎥 ' + tt('Bu tarayıcı video kaydedemiyor (ekran görüntüsü alabilirsin)', 'This browser can\'t record video (screenshots still work)'), 3.5); return; }
    const src = G.renderer.domElement, sc = Math.min(1, (touch() ? 1280 : 1920) / Math.max(src.width, src.height, 1));
    R.w = Math.max(2, Math.round(src.width * sc / 2) * 2); R.h = Math.max(2, Math.round(src.height * sc / 2) * 2); CV.width = R.w; CV.height = R.h; CX.fillStyle = '#000'; CX.fillRect(0, 0, R.w, R.h);
    let st = CV.captureStream(0); R.track = st.getVideoTracks()[0]; R.manual = !!(R.track && typeof R.track.requestFrame === 'function');
    if (!R.manual) { try { R.track && R.track.stop(); } catch (e) {} st = CV.captureStream(R.fps); R.track = st.getVideoTracks()[0]; }
    // 🔊 oyunun sesi de videoya girer
    try { const AU = G.AU; if (AU && AU.ctx && AU.out && AU.ctx.createMediaStreamDestination) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); R.aDest = AU.ctx.createMediaStreamDestination(); AU.out.connect(R.aDest); for (const t of R.aDest.stream.getAudioTracks()) st.addTrack(t); } } catch (e) { audioOff(); }
    const mime = pickMime(st.getAudioTracks().length > 0), opt = { videoBitsPerSecond: touch() ? 4e6 : 8e6, audioBitsPerSecond: 128000 };
    let rec = null; try { rec = new MediaRecorder(st, mime ? Object.assign({ mimeType: mime }, opt) : opt); } catch (e) { try { rec = new MediaRecorder(st); } catch (e2) { rec = null; } }
    if (!rec) { audioOff(); note('🎥 ' + tt('Video kaydı başlatılamadı', 'Couldn\'t start recording'), 3); return; }
    R.mime = rec.mimeType || mime || 'video/webm'; R.ext = /mp4/i.test(R.mime) ? 'mp4' : 'webm';
    R.chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) R.chunks.push(e.data); };
    rec.onstop = () => finish(); rec.onerror = () => { if (R.on) stop(); };
    try { rec.start(1000); } catch (e) { audioOff(); note('🎥 ' + tt('Video kaydı başlatılamadı', 'Couldn\'t start recording'), 3); return; }
    R.rec = rec; R.on = true; R.t0 = performance.now(); R.last = 0; R.sec = 0; R.max = touch() ? 360 : 600;
    ui(); snd('ui'); note('🔴 ' + (touch() ? tt('Kayıt başladı · durdurmak için ⏹', 'Recording · tap ⏹ to stop') : tt('Kayıt başladı · durdurmak için Ctrl', 'Recording · press Ctrl to stop')), 2.4);
  }
  function stop() {
    if (!R.on) return; R.on = false; R.stopping = true; R.sec = (performance.now() - R.t0) / 1000; ui();
    try { R.rec.stop(); } catch (e) { finish(); }
  }
  async function finish() {
    if (!R.stopping) return; R.stopping = false; audioOff(); try { R.track && R.track.stop(); } catch (e) {} R.rec = null;
    const blob = new Blob(R.chunks, { type: R.mime.split(';')[0] }); R.chunks = []; ui();
    if (!blob.size) { note('🎥 ' + tt('Video boş çıktı, tekrar dene', 'The video came out empty, try again'), 3); return; }
    R.blob = blob; R.name = `SFT-video-${stamp()}.${R.ext}`; deliver();
  }
  async function deliver() {
    if (!R.blob) return; toast(tt('Kaydediliyor…', 'Saving…') + (DL ? ' ' + tt('(onayla)', '(confirm)') : ''), false);
    const r = await saveBlob(R.blob, R.name), info = `${Math.max(1, Math.round(R.sec))} ${tt('sn', 's')} · ${mb(R.blob.size)}`;
    if (r === 'ok') toast('🎬 ' + tt('Video kaydedildi', 'Video saved') + ' · ' + info, true);
    else if (r === 'sent') toast('🎬 ' + tt('Gönderildi', 'Sent') + ' · ' + info, false);
    else toast('🎬 ' + failTxt(r), true);
  }
  function toggle() { if (R.on) stop(); else start(); }
  window.addEventListener('pagehide', () => { if (R.on) stop(); });

  /* ---------- 🔁 çizim kancaları (index: sftLoop) ---------- */
  function post() {
    if (S.want) { S.want = false; try { shotNow(); } catch (e) { S.busy = false; console.warn('ekran görüntüsü', e); } }
    if (!R.on) return; const now = performance.now();
    if (R.last && now - R.last < 1000 / R.fps - 3) return; R.last = now;
    try { paint(CX, R.w, R.h); if (R.manual) R.track.requestFrame(); } catch (e) {}
    if ((now - R.t0) / 1000 >= R.max) { stop(); note('🎥 ' + tt('En uzun kayıt süresi doldu, video kaydediliyor', 'Max recording length reached, saving'), 3); }
  }

  /* ---------- 🖥️ arayüz: durdurma menüsü, kayıt göstergesi, bildirim, foto modu ---------- */
  const css = document.createElement('style'); css.textContent = `
#sftRec{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);z-index:100070;display:none;align-items:center;gap:8px;background:rgba(30,6,8,.82);color:#fff;border:1px solid rgba(255,80,80,.6);border-radius:22px;padding:5px 6px 5px 12px;font:700 13px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.4);pointer-events:auto;user-select:none}
#sftRec.on{display:flex}#sftRec i{width:10px;height:10px;border-radius:50%;background:#ff3b3b;animation:sftRecB 1s steps(2) infinite}#sftRec b{font-variant-numeric:tabular-nums;min-width:42px}
#sftRec button{border:0;border-radius:16px;background:#e53935;color:#fff;font:700 13px system-ui,sans-serif;padding:6px 12px;cursor:pointer}
@keyframes sftRecB{50%{opacity:.25}}
#sftRecT{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:100070;display:none;align-items:center;gap:8px;background:rgba(12,20,34,.94);color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:8px 8px 8px 14px;font:600 13px system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.45);max-width:92vw;pointer-events:auto}
#sftRecT.on{display:flex}#sftRecT button{border:0;border-radius:10px;background:#1565c0;color:#fff;font:700 13px system-ui,sans-serif;padding:7px 11px;cursor:pointer;white-space:nowrap}#sftRecT button.x{background:#3a4658}
body.touch #sftRecT{bottom:calc(190px + env(safe-area-inset-bottom))}
body.photo #sftRec#sftRec#sftRec#sftRec.on,body.photo #sftRecT#sftRecT#sftRecT#sftRecT.on{display:flex!important}
body.photo #sftRecT#sftRecT{bottom:calc(120px + env(safe-area-inset-bottom))}
body.touch #pRec small,body.touch #pShot2 small{display:none}
#pause #pRec.rec{background:#b71c1c}#photoUI #pVid.rec{background:#c62828;color:#fff}
#photoUI #pActs button.on,#photoUI #pDActs button.on{outline:2px solid #ffd166}`;
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend', `<div id="sftRec"><i></i><span>REC</span><b id="sftRecS">0:00</b><button type="button">⏹ ${tt('Durdur', 'Stop')}</button></div><div id="sftRecT"><span></span><button type="button" class="dl">⬇️ ${tt('Tekrar indir', 'Download again')}</button><button type="button" class="x">✕</button></div>`);
  const recEl = $('sftRec'), toastEl = $('sftRecT');
  for (const el of [recEl, toastEl]) for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click', 'contextmenu']) el.addEventListener(ev, e => e.stopPropagation(), { passive: ev !== 'contextmenu' });
  recEl.querySelector('button').addEventListener('click', () => stop());
  toastEl.querySelector('.dl').addEventListener('click', () => deliver());
  toastEl.querySelector('.x').addEventListener('click', () => { toastEl.classList.remove('on'); });
  let toastT = 0;
  function toast(t, again) { toastEl.querySelector('span').textContent = t; toastEl.querySelector('.dl').style.display = again && R.blob ? '' : 'none'; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), again ? 9000 : 6000); }
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  setInterval(() => { if (R.on) $('sftRecS').textContent = fmt((performance.now() - R.t0) / 1000); }, 250);

  // ⏸ durdurma menüsü
  $('pPhoto').insertAdjacentHTML('afterend', `<button id="pRec" type="button"></button><button id="pShot2" type="button">📷 ${tt('Ekran görüntüsü', 'Screenshot')} <small>Ctrl+S</small></button>`);
  const pRec = $('pRec'), pShot2 = $('pShot2');
  for (const b of [pRec, pShot2]) for (const ev of ['pointerdown', 'mousedown', 'touchstart']) b.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  pRec.addEventListener('click', e => { e.stopPropagation(); if (R.on) { stop(); return; } start(); if (R.on) try { G.resumeGame(); } catch (x) {} });   // kayıt başlar, oyun devam eder
  pShot2.addEventListener('click', e => { e.stopPropagation(); shot(); });

  // 📸 foto modu: 🎥 Video + hareketler
  $('pShot').insertAdjacentHTML('afterend', `<button id="pVid" type="button"></button>`);
  const pVid = $('pVid'); pVid.addEventListener('click', e => { e.stopPropagation(); toggle(); });
  const grp = document.createElement('div'); grp.className = 'grp'; grp.id = 'pActs';
  grp.innerHTML = `<span>🧍 ${tt('Karakter', 'Character')}</span><button type="button" data-act="front">🤸 ${tt('Takla', 'Front flip')}</button><button type="button" data-act="back">🔄 ${tt('Ters takla', 'Backflip')}</button><button type="button" data-act="right">↪️ ${tt('Sağa yan takla', 'Side flip right')}</button><button type="button" data-act="left">↩️ ${tt('Sola yan takla', 'Side flip left')}</button>`;
  $('pShot').parentElement.before(grp);
  grp.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; e.stopPropagation(); act(b.dataset.act); });
  // 🚁 drone hareketleri: kameranın kendisi takla atar / yana tur döner
  const dgrp = document.createElement('div'); dgrp.className = 'grp'; dgrp.id = 'pDActs';
  dgrp.innerHTML = `<span>🚁 Drone</span><button type="button" data-dact="front">🤸 ${tt('Takla', 'Flip')}</button><button type="button" data-dact="back">🔄 ${tt('Ters takla', 'Backflip')}</button><button type="button" data-dact="right">↪️ ${tt('Sağa tur', 'Roll right')}</button><button type="button" data-dact="left">↩️ ${tt('Sola tur', 'Roll left')}</button>`;
  grp.after(dgrp);
  dgrp.addEventListener('click', e => { const b = e.target.closest('[data-dact]'); if (!b) return; e.stopPropagation(); dact(b.dataset.dact); });

  function ui() {
    recEl.classList.toggle('on', R.on); if (R.on) $('sftRecS').textContent = fmt((performance.now() - R.t0) / 1000);
    pRec.innerHTML = R.on ? `⏹ ${tt('Kaydı durdur', 'Stop recording')} <small>Ctrl</small>` : `🎥 ${tt('Video kaydet', 'Record video')} <small>Ctrl</small>`; pRec.classList.toggle('rec', R.on);
    pVid.textContent = R.on ? '⏹ ' + tt('Videoyu bitir', 'Stop video') : R.stopping ? '⏳' : '🎥 ' + tt('Video çek', 'Record video'); pVid.classList.toggle('rec', R.on);
  }
  ui();

  /* ---------- ⌨️ Ctrl: kısa bas = kayıt başlat / durdur · Ctrl + S = ekran görüntüsü ---------- */
  const KD = { t: 0, other: false };
  const typing = e => { const t = e.target; return !!(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)); };
  window.addEventListener('keydown', e => {
    if (e.code === 'ControlLeft' || e.code === 'ControlRight') { if (!e.repeat) { KD.t = e.timeStamp || performance.now(); KD.other = false; } return; }
    if (KD.t) KD.other = true;
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS' && !e.shiftKey && !e.altKey) { e.preventDefault(); e.stopImmediatePropagation(); if (!typing(e)) shot(); }   // tarayıcının "sayfayı kaydet"i açılmasın
  }, true);
  window.addEventListener('keyup', e => {
    if (e.code !== 'ControlLeft' && e.code !== 'ControlRight') return;
    const ok = KD.t && !KD.other && (e.timeStamp || performance.now()) - KD.t < 400 && !typing(e); KD.t = 0; if (ok) toggle();
  }, true);
  for (const ev of ['pointerdown', 'wheel']) window.addEventListener(ev, () => { if (KD.t) KD.other = true; }, { capture: true, passive: true });
  window.addEventListener('blur', () => { KD.t = 0; });

  /* ---------- 🤸 foto modu hareketleri: takla, ters takla, sağa / sola yan takla ---------- */
  const A = { k: null, t: 0, dur: 1, base: null, j: null, hy: 1, q: null };
  const V = new T.Vector3();
  const JN = r => [r.hips, r.torso, r.neck, r.look, r.armL.sh, r.armL.el, r.armR.sh, r.armR.el, r.legL.hip, r.legL.kn, r.legR.hip, r.legR.kn];
  const hasRig = () => { const r = G.playerRig; return !!(r && r.hips && r.legL && !G.charHolder.userData.glb); };
  function act(k) {
    if (!inPhoto()) return; if (A.k) { A.q = k; return; }
    const H = G.charHolder; A.k = k; A.t = 0; A.dur = k === 'front' || k === 'back' ? 1.05 : 1.1; A.base = { p: H.position.clone(), x: H.rotation.x, z: H.rotation.z };
    if (hasRig()) { const r = G.playerRig; A.j = JN(r).map(o => o.rotation.clone()); A.hy = r.hips.position.y; } else A.j = null;
    grp.querySelectorAll('[data-act]').forEach(b => b.classList.toggle('on', b.dataset.act === k)); snd('jump');
  }
  const ss = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), s5 = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10);
  // hedef duruşlar: [eklem, eksen, değer] (değerler kaydedilen duruşun üstüne yazılır)
  const CROUCH = [[8, 'x', -.75], [9, 'x', 1.25], [10, 'x', -.75], [11, 'x', 1.25], [1, 'x', .35], [4, 'x', -.6], [6, 'x', -.6], [5, 'x', -.5], [7, 'x', -.5]];
  const TUCK = [[8, 'x', -2.05], [9, 'x', 2.35], [10, 'x', -2.05], [11, 'x', 2.35], [8, 'z', .12], [10, 'z', -.12], [1, 'x', .5], [2, 'x', .35], [4, 'x', -1.25], [5, 'x', -.75], [6, 'x', -1.25], [7, 'x', -.75], [4, 'z', .25], [6, 'z', -.25]];
  const SPREAD = [[4, 'z', 2.55], [6, 'z', -2.55], [4, 'x', 0], [6, 'x', 0], [5, 'x', 0], [7, 'x', 0], [8, 'z', .55], [10, 'z', -.55], [8, 'x', 0], [10, 'x', 0], [9, 'x', .15], [11, 'x', .15], [1, 'x', 0]];
  function applyPose(L, w, out) { for (const [i, ax, v] of L) out[i][ax] += (v - out[i][ax]) * w; }
  function end(keepJoints) {
    const H = G.charHolder; if (A.base) { H.position.copy(A.base.p); H.rotation.x = A.base.x; H.rotation.z = A.base.z; }
    if (A.j && !keepJoints) { const r = G.playerRig; JN(r).forEach((o, i) => o.rotation.copy(A.j[i])); r.hips.position.y = A.hy; }
    A.k = null; A.base = null; A.j = null; grp.querySelectorAll('[data-act]').forEach(b => b.classList.remove('on'));
    if (A.q && inPhoto()) { const k = A.q; A.q = null; act(k); } else A.q = null;
  }
  /* ---------- 🚁 drone hareketleri: kamera (bizim görüntümüz) kendi etrafında tam tur döner ---------- */
  const D = { k: null, t: 0, dur: 1.2, q: null }, DQ = new T.Quaternion(), AX = new T.Vector3(1, 0, 0), AZ = new T.Vector3(0, 0, 1);
  function dact(k) {
    if (!inPhoto()) return; if (D.k) { D.q = k; return; }
    D.k = k; D.t = 0; D.dur = k === 'front' || k === 'back' ? 1.2 : 1.05;
    dgrp.querySelectorAll('[data-dact]').forEach(b => b.classList.toggle('on', b.dataset.dact === k));
  }
  function droneStep(dt) {
    if (!D.k) return; if (!inPhoto()) { D.k = D.q = null; dgrp.querySelectorAll('[data-dact]').forEach(b => b.classList.remove('on')); return; }
    D.t += Math.min(Math.max(dt || .016, 0), .05); const u = Math.min(1, D.t / D.dur), cam = G.camera, side = D.k === 'left' || D.k === 'right';
    // takla: burun öne düşer, tam tur (ters taklada geriye) · yan tur: görüntü sağa / sola tam döner. Kamerayı her karede foto modu yeniden kurar, dönüş birikmez
    const ang = TAU * s5(u) * (D.k === 'front' || D.k === 'right' ? -1 : 1);
    cam.quaternion.multiply(DQ.setFromAxisAngle(side ? AZ : AX, ang));
    cam.position.y += Math.sin(PI * u) * (side ? .5 : .9);   // dönerken biraz yükselip iner
    if (u >= 1) { D.k = null; dgrp.querySelectorAll('[data-dact]').forEach(b => b.classList.remove('on')); if (D.q && inPhoto()) { const k = D.q; D.q = null; dact(k); } else D.q = null; }
  }
  function pre(dt) {
    droneStep(dt);
    if (!A.k) return; if (!inPhoto()) { A.q = null; end(true); return; }   // foto modundan çıkınca duruşu foto modu zaten geri koyar
    A.t += Math.min(Math.max(dt || .016, 0), .05); const u = Math.min(1, A.t / A.dur), H = G.charHolder, side = A.k === 'left' || A.k === 'right';
    // zaman çizelgesi: 0–.15 çömel · .15–.85 havada (dönüş) · .85–1 yere in, doğrul
    const a0 = .15, a1 = .85, s = Math.min(1, Math.max(0, (u - a0) / (a1 - a0))), air = u > a0 && u < a1;
    const sc = H.scale.y || 1, hc = 1.0 * sc, jump = air ? 4 * (side ? 1.15 : 1.45) * sc * s * (1 - s) : 0;
    const ang = TAU * s5(s) * (A.k === 'front' || A.k === 'right' ? 1 : -1);
    H.rotation.x = A.base.x + (side ? 0 : ang); H.rotation.z = A.base.z + (side ? ang : 0);
    // dönüş gövdenin ortası etrafında olsun (ayak ucu etrafında değil)
    V.set(0, hc, 0).applyEuler(H.rotation); const lift = u < a0 ? -.18 * sc * ss(u / a0) : u > a1 ? -.18 * sc * (1 - ss((u - a1) / (1 - a1))) : 0;
    H.position.set(A.base.p.x - V.x, A.base.p.y + hc + jump - V.y + (A.j ? 0 : lift), A.base.p.z - V.z);
    if (A.j) {
      const r = G.playerRig, J = JN(r), cur = A.j.map(e => ({ x: e.x, y: e.y, z: e.z }));
      const wC = u < a0 ? ss(u / a0) : u < a0 + .06 ? 1 - ss((u - a0) / .06) : u > a1 ? 1 - ss((u - a1) / (1 - a1)) : u > a1 - .07 ? ss((u - a1 + .07) / .07) : 0, wA = air ? ss(Math.min(s / .18, (1 - s) / .14, 1)) : 0;
      applyPose(CROUCH, wC, cur); applyPose(side ? SPREAD : TUCK, wA, cur);
      J.forEach((o, i) => o.rotation.set(cur[i].x, cur[i].y, cur[i].z));
      r.hips.position.y = A.hy - .24 * wC;   // çömelince kalça iner, ayaklar yerde kalır
    }
    if (u >= 1) { snd('land'); end(false); }
  }

  window.__kayit = { pre, post, start, stop, toggle, shot, act, dact, st: () => ({ dact: D.k, on: R.on, stopping: R.stopping, mime: R.mime, ext: R.ext, w: R.w, h: R.h, chunks: R.chunks.length, blob: R.blob ? R.blob.size : 0, name: R.name, act: A.k }) };
}
})();
