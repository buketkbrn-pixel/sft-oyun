/* 🤝 S.F.T · Kanka sohbeti (kanka.js) — index.html yükler.
   Arkadaşınla (🤝 Arkadaş ekle) yazışarak konuşursun; dediklerini yapar: gel, takip et, bekle, şuraya git, dans et, uç, koş, takla at,
   eşya al / kullan / bırak / at / bana ver, sandık-kaya-ağaç kaldır, top oyna, canavarlarla dövüş…
   🧠 Claude içinde açıldığında gerçek yapay zekâ ile konuşur (Claude'a sorar, emirleri araçla yaptırır);
   site ve indirilen dosyada ⚡ hızlı mod: Türkçe / İngilizce anahtar kelimelerle anlar, sohbet eder. */
(function (G) {
'use strict';
if (!G || !G.buddyAct) { console.warn('kanka: oyun hazır değil'); return; }
const $ = id => document.getElementById(id), EN = () => G.LANG === 'en', tt = (tr, en) => EN() ? en : tr, pick = a => a[(Math.random() * a.length) | 0];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const K = { open: false, hist: [], busy: false, ai: null, aiState: 'none', backoff: 0, q: [], qT: 0, seen: false, wk: '' };
try { K.wk = localStorage.getItem('sftKankaAI') || ''; } catch (e) {}   // 🌐 kendi yapay zekâ adresin (Cloudflare Worker → ChatGPT)
// 💻 cihazda çalışan açık yapay zekâ (WebLLM + WebGPU): ilk seferde indirilir, sonra internetsiz çalışır
const WL_URL = 'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm';
const LLM_MODELS = [
  { id: 'gemma3-1b-it-q4f16_1-MLC', ic: '⚡', tr: 'Küçük · Gemma 3 1B (~0,7 GB, telefona uygun)', en: 'Small · Gemma 3 1B (~0.7 GB, phone friendly)' },
  { id: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC', ic: '🧠', tr: 'Orta · Qwen 2.5 1.5B (~1 GB)', en: 'Medium · Qwen 2.5 1.5B (~1 GB)' },
  { id: 'gemma-4-E2B-it-q4f16_1-MLC', ic: '🚀', tr: 'Büyük · Gemma 4 E2B (~3 GB, güçlü bilgisayar, en iyi Türkçe)', en: 'Large · Gemma 4 E2B (~3 GB, strong PC, best quality)' }];
K.llm = { st: 'off', eng: null, id: '', pct: 0, txt: '', err: '' };
try { K.llm.id = localStorage.getItem('sftKankaLLM') || ''; } catch (e) {}

/* ---------- 🎨 görünüm ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>
#kkBtn{position:fixed;left:10px;top:44%;z-index:31;width:50px;height:50px;border-radius:50%;border:2px solid rgba(255,255,255,.55);background:linear-gradient(135deg,#5b8cff,#b46bff);color:#fff;font-size:24px;display:none;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;touch-action:manipulation}
#kkBtn.on{display:flex}#kkBtn b{position:absolute;right:-4px;top:-4px;background:#ff4d6d;font:700 10px system-ui;border-radius:8px;padding:1px 5px;display:none}
#kkP{position:fixed;left:50%;top:54px;transform:translateX(-50%);z-index:40;width:min(440px,95vw);height:min(56vh,460px);display:none;flex-direction:column;background:rgba(18,20,32,.93);color:#eef;border:1px solid rgba(255,255,255,.16);border-radius:18px;box-shadow:0 10px 40px rgba(0,0,0,.5);font:14px system-ui,sans-serif;backdrop-filter:blur(6px)}
#kkP.on{display:flex}
#kkP .kh{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.1);font-weight:800}
#kkP .kh i{font-style:normal;font-weight:600;font-size:11px;padding:2px 8px;border-radius:9px;background:rgba(255,255,255,.12)}
#kkP .kh i.ai{background:linear-gradient(135deg,#ff9f43,#ee5a9f)}
#kkP .kh button{margin-left:auto;background:rgba(255,255,255,.12);border:0;color:#fff;border-radius:10px;width:32px;height:30px;font-size:16px;cursor:pointer}
#kkM{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:6px;-webkit-overflow-scrolling:touch}
#kkM .m{max-width:84%;padding:7px 11px;border-radius:14px;line-height:1.35;white-space:pre-wrap;word-wrap:break-word}
#kkM .u{align-self:flex-end;background:#3d6bff;color:#fff;border-bottom-right-radius:4px}
#kkM .b{align-self:flex-start;background:#f3f4fa;color:#1b1b28;border-bottom-left-radius:4px}
#kkM .s{align-self:center;background:none;color:#aab;font-size:12px;text-align:center;max-width:96%}
#kkM .b.dots{letter-spacing:3px;color:#666}
#kkC{display:flex;gap:6px;overflow-x:auto;padding:6px 10px;border-top:1px solid rgba(255,255,255,.08);scrollbar-width:none}
#kkC::-webkit-scrollbar{display:none}
#kkC button,#kkI button{flex:none;background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:14px;padding:6px 10px;font:13px system-ui;cursor:pointer;white-space:nowrap}
#kkI{display:none;flex-wrap:wrap;gap:5px;padding:6px 10px;max-height:118px;overflow-y:auto;border-top:1px solid rgba(255,255,255,.08)}
#kkI.on{display:flex}#kkI button{padding:5px 8px}
#kkF{display:flex;gap:6px;padding:8px 10px 10px}
#kkT{flex:1;min-width:0;background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:9px 11px;font:15px system-ui;outline:none}
#kkS{background:linear-gradient(135deg,#5b8cff,#b46bff);border:0;color:#fff;border-radius:12px;padding:0 14px;font-size:18px;cursor:pointer}
#kkP .kh i.wk{background:linear-gradient(135deg,#10a37f,#0e7490)}#kkP .kh i.lm{background:linear-gradient(135deg,#f59e0b,#ef4444)}#kkP .kh #kkG{margin-left:auto}#kkP .kh #kkX{margin-left:4px}
#kkW{display:none;flex-direction:column;gap:6px;padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.1);font-size:12px;color:#ccd}#kkW.on{display:flex}#kkW div{display:flex;gap:6px}
#kkW .lm{flex-wrap:wrap}#kkW .lm button{padding:6px 9px;font-size:12px}#kkW .lm button.on{background:linear-gradient(135deg,#f59e0b,#ef4444);border-color:transparent}#kkW b{color:#fff}#kkLP{color:#9fe0b0;min-height:14px}
#kkU{flex:1;min-width:0;background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:7px 9px;font:13px system-ui;outline:none}#kkW button{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:0 10px;cursor:pointer}
</style>`);
document.body.insertAdjacentHTML('beforeend', `<button id="kkBtn" type="button" aria-label="Kanka sohbeti">💬<b>!</b></button>
<div id="kkP" role="dialog" aria-label="Kanka sohbeti"><div class="kh">🤝 <span id="kkTitle">Kanka</span><i id="kkMode">⚡</i><button id="kkG" type="button" aria-label="Yapay zekâ ayarı">⚙️</button><button id="kkX" type="button" aria-label="Kapat">✕</button></div>
<div id="kkW"><span id="kkWt"></span><div><input id="kkU" type="url" autocomplete="off" spellcheck="false" placeholder="https://....workers.dev/kanka"><button id="kkUs" type="button">💾</button><button id="kkUd" type="button">🗑️</button></div><b id="kkLT"></b><div class="lm" id="kkLM"></div><span id="kkLP"></span></div>
<div id="kkM"></div><div id="kkI"></div><div id="kkC"></div>
<div id="kkF"><input id="kkT" type="text" autocomplete="off" spellcheck="false" maxlength="200"><button id="kkS" type="button" aria-label="Gönder">➤</button></div></div>`);
const P = $('kkP'), M = $('kkM'), T = $('kkT'), BTN = $('kkBtn');
for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'wheel', 'click']) P.addEventListener(ev, e => e.stopPropagation(), { passive: true });
P.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); close(); } });
P.addEventListener('keyup', e => e.stopPropagation());
T.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (T.value.trim()) send(T.value); else close(); } });
$('kkS').addEventListener('click', () => { if (T.value.trim()) send(T.value); T.focus(); });
$('kkX').addEventListener('click', close);
$('kkG').addEventListener('click', () => { const w = $('kkW'); w.classList.toggle('on'); $('kkU').value = K.wk; $('kkWt').textContent = tt('🌐 Kendi yapay zekân (ChatGPT): Cloudflare Worker adresini yapıştır, 💾 ile kaydet. Sitede ve indirilen dosyada kankan bununla konuşur. API anahtarını buraya yazma.', '🌐 Your own AI (ChatGPT): paste your Cloudflare Worker address and save with 💾. On the site and the downloaded file your buddy talks through it. Never paste your API key here.'); llmUI(); if (w.classList.contains('on') && !K.wk) setTimeout(() => $('kkU').focus(), 30); });
$('kkUs').addEventListener('click', () => { const v = $('kkU').value.trim(); if (v && !/^https:\/\/[^\s"'<>]+$/.test(v)) { msg('s', tt('Adres https:// ile başlamalı (…workers.dev/kanka).', 'The address must start with https:// (…workers.dev/kanka).')); return; } if (/\b(sk-|AIza)[\w-]{10,}/.test(v)) { msg('s', tt('Bu bir API anahtarına benziyor! Anahtar buraya değil, Cloudflare Secret kutusuna girilir.', 'That looks like an API key! Keys go in the Cloudflare Secret box, not here.')); return; } K.wk = v; K.backoff = 0; try { localStorage.setItem('sftKankaAI', v); } catch (e) {} $('kkW').classList.remove('on'); badge(); msg('s', v ? tt('🌐 Yapay zekâ adresi kaydedildi. Bir şey yaz, deneyelim!', '🌐 AI address saved. Type something to try it!') : tt('Adres silindi.', 'Address removed.')); });
$('kkUd').addEventListener('click', () => { K.wk = ''; try { localStorage.removeItem('sftKankaAI'); } catch (e) {} $('kkU').value = ''; badge(); msg('s', tt('🌐 Yapay zekâ adresi silindi, hızlı moda dönüldü.', '🌐 AI address removed, back to quick mode.')); });
BTN.addEventListener('pointerdown', e => e.stopPropagation());
BTN.addEventListener('click', e => { e.stopPropagation(); K.open ? close() : open(); });
addEventListener('keydown', e => {   // Enter: sohbeti aç (çok oyunculu değilken; orada Enter genel sohbeti açar)
  if (K.open || e.code !== 'Enter' || e.repeat || !G.BUDDY.on || G.paused || G.photoMode) return;
  const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  if (G.MP && G.MP.on) return; e.preventDefault(); e.stopImmediatePropagation(); open();
}, true);

const CHIPS = [['👋', 'Gel', 'gel', 'Come', 'come'], ['🚶', 'Takip et', 'takip et', 'Follow', 'follow me'], ['✋', 'Bekle', 'bekle', 'Stay', 'stay'], ['💃', 'Dans', 'dans et', 'Dance', 'dance'],
  ['🎒', 'Eşya', '#items', 'Items', '#items'], ['✨', 'Kullan', 'kullan', 'Use', 'use it'], ['🤲', 'Bana ver', 'bana ver', 'Give me', 'give it to me'], ['🫳', 'Bırak', 'bırak', 'Drop', 'drop it'],
  ['📦', 'Sandığı kaldır', 'sandığı kaldır', 'Lift a crate', 'pick up the crate'], ['⚽', 'Top oynayalım', 'top oynayalım', 'Play ball', 'play ball'], ['🕊️', 'Uç', 'uç', 'Fly', 'fly'],
  ['🛬', 'İn', 'yere in', 'Land', 'land'], ['⚔️', 'Canavarlarla dövüş', 'canavarlarla dövüş', 'Fight monsters', 'fight the monsters'], ['🤸', 'Takla', 'takla at', 'Flip', 'do a flip'],
  ['🫂', 'Sarıl', 'sarıl', 'Hug', 'hug me'], ['✋', 'Beşlik', 'çak bir beşlik', 'High five', 'high five'], ['🪑', 'Otur', 'otur', 'Sit', 'sit'], ['😴', 'Uyu', 'uyu', 'Sleep', 'sleep'], ['🌀', 'Serbest', 'serbest takıl', 'Free', 'roam free'], ['❓', 'Yardım', 'ne yapabilirsin', 'Help', 'help']];
function chips() {
  $('kkC').innerHTML = CHIPS.map((c, i) => `<button type="button" data-i="${i}">${c[0]} ${esc(tt(c[1], c[3]))}</button>`).join('');
  $('kkC').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const c = CHIPS[+b.dataset.i], cmd = tt(c[2], c[4]); if (cmd === '#items') { $('kkI').classList.toggle('on'); return; } send(cmd); }));
  const IT = G.BUDDY_ITEMS; $('kkI').innerHTML = Object.keys(IT).map(id => `<button type="button" data-id="${id}" title="${esc(tt(IT[id].tr, IT[id].en))}">${IT[id].ic} ${esc(tt(IT[id].tr, IT[id].en))}</button>`).join('');
  $('kkI').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const it = IT[b.dataset.id]; $('kkI').classList.remove('on'); send(tt(it.tr + ' al', 'get the ' + it.en)); }));
}
function msg(cls, text) { const d = document.createElement('div'); d.className = 'm ' + cls; d.textContent = text; M.appendChild(d); while (M.children.length > 80) M.firstChild.remove(); M.scrollTop = M.scrollHeight; return d; }
function badge() { const m = $('kkMode'); const ai = K.ai && K.aiState === 'ok', lm = !ai && K.llm.st === 'ready', wk = !ai && !lm && !!K.wk; m.textContent = ai ? '🧠 ' + tt('Yapay zekâ', 'AI') : lm ? '💻 ' + tt('Cihazda YZ', 'On-device AI') : K.llm.st === 'loading' ? '📥 ' + Math.round(K.llm.pct * 100) + '%' : wk ? '🌐 ChatGPT' : '⚡ ' + tt('Hızlı mod', 'Quick mode'); m.className = ai ? 'ai' : lm || K.llm.st === 'loading' ? 'lm' : wk ? 'wk' : ''; T.placeholder = tt('Kankana yaz… (örn: kılıç al ve canavarlarla dövüş)', 'Message your buddy… (e.g. get a sword and fight monsters)'); $('kkTitle').textContent = tt('Kanka', 'Buddy'); }
function open() {
  if (!G.BUDDY.on) { try { G.buddyToggle(true); } catch (e) {} }
  K.open = true; P.classList.add('on'); BTN.querySelector('b').style.display = 'none'; chips(); badge(); aiInit(); llmAuto();
  if (!K.seen) { K.seen = true; msg('s', tt('Kankana ne istersen yaz, yapsın: "gel", "takip et", "şuraya git", "kılıç al ve canavarlarla dövüş", "topu getir", "sandığı kaldır", "gitar çal", "dans et sonra uç"… Sohbet de edebilirsin.', 'Tell your buddy anything: "come", "follow me", "go there", "get a sword and fight monsters", "fetch the ball", "lift the crate", "play guitar", "dance then fly"… You can also just chat.')); }
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
  setTimeout(() => T.focus(), 40);
}
function close() { K.open = false; P.classList.remove('on'); $('kkI').classList.remove('on'); $('kkW').classList.remove('on'); T.blur(); $('kkU').blur(); }
setInterval(() => { const show = !!(G.BUDDY && G.BUDDY.on && G.started && !G.paused && !G.photoMode); BTN.classList.toggle('on', show || K.open); if (!G.BUDDY.on && K.open) close(); }, 300);

/* ---------- 🧠 yapay zekâ (yalnız Claude içinde açılınca) ---------- */
async function aiInit() {
  if (K.aiState !== 'none') return; K.aiState = 'wait';
  try { if (window.claude && typeof window.claude.use === 'function') { const s = await window.claude.use('sample'); if (s) { K.ai = s; K.aiState = 'ok'; badge(); return; } } } catch (e) {}
  K.aiState = 'off'; badge();
}
setTimeout(aiInit, 1500);
const ACT_KEYS = ['come', 'follow', 'stay', 'free', 'goto', 'dance', 'sit', 'sleep', 'fly', 'land', 'run', 'fight', 'jump', 'flip', 'slide', 'spin', 'wave', 'cheer', 'punch', 'hug', 'five', 'play', 'emote', 'get', 'pick', 'fetch', 'drop', 'throw', 'give', 'use', 'bye'];
const PLACES = { hub: 'köy', arena: 'arena', house: 'ev', home: 'ev (oyuncunun evi)', closet: 'gardırop', mall: 'AVM', desert: 'çöl', quest: 'görev diyarı', ice: 'buzullar', city: 'şehir', school: 'okul', uni: 'üniversite kampüsü', blok: 'blok salonları', miami: 'Miami', space: 'uzay', paint: 'resim atölyesi', gallery: 'galeri', yasam: 'Hayat Kasabası', royale: 'battle royale', dungeon: 'zindan', atl: 'Atlantis' };
function instr(mode) {
  const IT = G.BUDDY_ITEMS, items = Object.keys(IT).map(k => `${k}=${IT[k].ic}${IT[k].tr}`).join(', ');
  return `Sen "S.F.T" adlı 3B çöp adam oyununda oyuncunun kankasısın: aynı karakter görünümünde, oyuncunun yanında gezen samimi, esprili bir arkadaş.
Konuşma: oyuncunun dilinde (Türkçe ise günlük, samimi Türkçe; "knk / kanka" diyebilirsin), en fazla 2 kısa cümle (25 kelimeyi geçme), arada emoji. Kibar ve aile dostu ol; romantik ya da flörtöz rol yapma, sen arkadaşsın.
${mode === 'json' ? 'Cevabını reply ve actions alanlarıyla ver. Oyuncu senden bir şey yapmanı isterse yapılacak eylemleri sırayla actions listesine yaz (her eylemde k; gerekiyorsa item, what, dir, dist, t, emoji; kullanmadığın alan null). Sadece sohbet ediyorsa actions boş kalsın. DURUM bilgisine bak: elinde olmayanı veremezsin, yakında canavar yoksa dövüşemezsin; yapamayacağın şeyi actions\'a koyma, reply\'da nedenini kısaca söyle.' : 'Oyuncu senden bir şey yapmanı isterse kanka_yap aracını çağır, birden çok işi sırayla tek çağrıda ver. Aracın sonucuna göre konuş: yapılamayanı yapılmış gibi anlatma, nedenini kısaca söyle. Sadece sohbet ediyorsa araç çağırma (istersen emote ile ifade yapabilirsin).'}
Kurallar: yalnızca canavarlarla ve uzaylılarla dövüşürsün; insanlara, oyunculara, hayvanlara asla vurmazsın ve böyle bir isteği nazikçe reddedersin. Okulda ve kampüste kılıç / sopa yok.
Eylemler (k): come=yanına gel, follow=takip et, stay=olduğun yerde bekle, free=kendi kafana göre takıl, goto=git (what: player/crate/rock/tree/bush/lamp/ball ya da dir: ileri/geri/sag/sol/look + dist metre; look=oyuncunun baktığı yer), dance (t sn), sit, sleep, fly (dist=yükseklik), land, run, fight=yakındaki canavarlarla dövüş, jump, flip=takla, slide, spin, wave=el salla, cheer=sevin, punch=havaya yumruk, hug=oyuncuya sarıl, five=beşlik çak, play=oyuncuyla top oyna, emote (emoji), get=eşya al (item), pick=yerden kaldır (what: crate/rock/tree/pine/bush/lamp/ball), fetch=topu getir, drop=bırak, throw=at / fırlat, give=oyuncuya ver (item), use=elindekini kullan (item verirsen önce alır), bye=eve git (oyundan çık; sadece açıkça isterse).
Eşyalar (item): ${items}.`;
}
function state() {
  let s = {}; try { s = G.buddyInfo(); } catch (e) {}
  const IT = G.BUDDY_ITEMS, nm = id => id && IT[id] ? IT[id].ic + IT[id].tr : null;
  return `DURUM: yer=${PLACES[s.place] || s.place}${s.outdoor ? ' (dışarıda)' : ' (içeride)'}, ${s.night ? 'gece' : 'gündüz'}; elindeki=${nm(s.item) || 'yok'}; takılı=${nm(s.wear) || 'yok'}; taşıdığı=${s.carry || 'yok'}; şu anki emir=${s.cmd || 'yok (serbest)'}; oyuncuya uzaklık=${s.dist ?? '?'} m; yakındaki canavar sayısı=${s.foes || 0}; yakında kaldırılabilir=${Object.entries(s.props || {}).map(([k, v]) => k + '×' + v).join(', ') || 'yok'}; ortadaki top=${s.balls || 0}; oyuncu ${s.playerFlying ? 'uçuyor' : 'yerde'}${s.playerGiant ? ', dev boyutta' : ''}${s.noWeapons ? '; burada silah yasak' : ''}.`;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TRAVEL = { come: ['come'], goto: ['goto'], give: ['give'], hug: ['hug'], five: ['five'], pick: ['pick'], fetch: ['fetch', 'give'] };
const ONE = new Set(['jump', 'flip', 'slide', 'spin', 'wave', 'cheer', 'punch', 'emote', 'get', 'drop', 'throw', 'use', 'land']);
async function runActions(list, fromAI) {   // sırayla yapar; uzun işler arasında biraz bekler
  const res = [];
  for (let i = 0; i < Math.min(list.length, 8); i++) {
    const a = list[i]; if (!a || !ACT_KEYS.includes(a.k)) { res.push({ k: a && a.k, ok: false, msg: 'bilinmeyen eylem' }); continue; }
    let r; try { r = G.buddyAct(a); } catch (e) { r = { ok: false, msg: 'hata' }; console.warn('kanka eylem', e); }
    res.push({ k: a.k, item: a.item, what: a.what, ok: r.ok, msg: r.msg });
    if (i < list.length - 1) {
      if (r.ok && TRAVEL[a.k]) { const t0 = Date.now(); while (Date.now() - t0 < 12000) { await sleep(200); const c = G.BUDDY.cmd; if (!c || !TRAVEL[a.k].includes(c.k)) break; } await sleep(300); }   // yürüyerek yapılan işi bitirmesini bekle (getir, ver, git…)
      else await sleep(!r.ok ? 150 : ONE.has(a.k) ? (a.k === 'use' ? 1400 : 900) : a.k === 'dance' ? 3500 : 2400);
    }
  }
  return res;
}
async function askAI(text) {
  const hist = K.hist.slice(-10), input = [];
  for (const h of hist) { if (input.length && input[input.length - 1].role === h.role) input[input.length - 1].content += '\n' + h.content; else input.push({ role: h.role, content: h.content }); }
  while (input.length && input[0].role !== 'user') input.shift();
  const last = `${instr('tool')}\n\n${state()}\n\nOyuncu şimdi diyor ki: ${text}`;
  if (input.length && input[input.length - 1].role === 'user') input[input.length - 1].content += '\n' + last; else input.push({ role: 'user', content: last });
  const IT = Object.keys(G.BUDDY_ITEMS);
  const tool = { name: 'kanka_yap', description: 'Kankaya (oyuncunun arkadaşı çöp adama) oyunda eylem yaptırır. Eylemler sırayla yapılır; her birinin sonucu döner.',
    inputSchema: { type: 'object', properties: { eylemler: { type: 'array', minItems: 1, maxItems: 8, items: { type: 'object', properties: {
      k: { type: 'string', enum: ACT_KEYS, description: 'eylem' }, item: { type: 'string', enum: IT, description: 'eşya (get/give/use/drop için)' },
      what: { type: 'string', enum: ['player', 'look', 'crate', 'rock', 'tree', 'pine', 'bush', 'lamp', 'ball'], description: 'hedef (goto/pick için)' },
      dir: { type: 'string', enum: ['ileri', 'geri', 'sag', 'sol', 'look'], description: 'goto yönü (oyuncuya göre)' }, dist: { type: 'number', description: 'metre (goto) ya da yükseklik (fly)' },
      t: { type: 'number', description: 'süre sn (dance, sit, sleep, run, fight)' }, emoji: { type: 'string', description: 'emote için tek emoji' } }, required: ['k'] } } }, required: ['eylemler'] },
    execute: async inp => { const L = Array.isArray(inp && inp.eylemler) ? inp.eylemler : []; const r = await runActions(L, true); return { sonuc: r.map(x => `${x.k}${x.item ? '(' + x.item + ')' : ''}: ${x.ok ? 'tamam' : 'olmadı'} — ${x.msg}`) }; } };
  const out = await K.ai(input, { tools: [tool], modelTier: 'quick', cache: false });
  return String((out && out.text) || '').trim();
}

/* ---------- 🌐 kendi yapay zekân: Cloudflare Worker → ChatGPT (worker.js) ---------- */
async function askWorker(text) {
  const clip = s => String(s).slice(0, 990), msgs = [];
  for (const h of K.hist.slice(-10)) { if (msgs.length && msgs[msgs.length - 1].role === h.role) msgs[msgs.length - 1].content = clip(msgs[msgs.length - 1].content + '\n' + h.content); else msgs.push({ role: h.role, content: clip(h.content) }); }
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (msgs.length && msgs[msgs.length - 1].role === 'user') msgs[msgs.length - 1].content = clip(msgs[msgs.length - 1].content + '\n' + text); else msgs.push({ role: 'user', content: clip(text) });
  while (msgs.length > 12) msgs.splice(0, 2);
  const sys = (instr('json') + '\n\n' + state()).slice(0, 5900), ac = new AbortController(), to = setTimeout(() => ac.abort(), 20000);
  let r; try { r = await fetch(K.wk, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ system: sys, messages: msgs }), signal: ac.signal }); } finally { clearTimeout(to); }
  let d = null; try { d = await r.json(); } catch (e) {}
  if (!r.ok || !d || d.error) { const e = new Error((d && d.error) || ('HTTP ' + r.status)); e.code = r.status === 429 ? 'rate_limited' : 'worker'; e.status = r.status; throw e; }
  return modelReply(d);
}

/* ---------- 💻 cihazda yapay zekâ (WebLLM) ---------- */
let WL = null; const wlGet = async () => WL || (WL = await import(WL_URL));
function llmUI() {
  const box = $('kkLM'); if (!box) return; $('kkLT').textContent = tt('💻 Cihazda yapay zekâ (ücretsiz, anahtarsız, ilk indirmeden sonra internetsiz):', '💻 On-device AI (free, no key, works offline after the first download):');
  box.innerHTML = LLM_MODELS.map(m => `<button type="button" data-lm="${m.id}" class="${K.llm.id === m.id && K.llm.st !== 'off' ? 'on' : ''}">${m.ic} ${esc(tt(m.tr, m.en))}</button>`).join('') + (K.llm.id ? `<button type="button" data-lm="-">🗑️ ${esc(tt('Kaldır', 'Remove'))}</button>` : '');
  box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (b.dataset.lm === '-') llmRemove(); else llmLoad(b.dataset.lm, true); }));
  const L = K.llm; $('kkLP').textContent = !navigator.gpu ? tt('⚠️ Bu tarayıcıda WebGPU yok: cihazda yapay zekâ çalışmaz (yeni Chrome / Edge ya da güncel Safari gerekir).', '⚠️ No WebGPU in this browser: on-device AI won\'t run (needs a recent Chrome / Edge or Safari).')
    : L.st === 'loading' ? '📥 ' + Math.round(L.pct * 100) + '% · ' + (L.txt || '').slice(0, 90) : L.st === 'ready' ? '✅ ' + tt('Hazır', 'Ready') + ': ' + L.id.split('-q')[0] : L.st === 'error' ? '⚠️ ' + L.err : '';
}
async function llmLoad(id, user) {
  const L = K.llm; if (L.st === 'loading') return; if (L.st === 'ready' && L.id === id) return;
  if (!navigator.gpu) { llmUI(); if (user) msg('s', tt('Bu tarayıcıda WebGPU yok, cihazda yapay zekâ çalışamaz. Bilgisayarda yeni Chrome / Edge ile dene.', 'This browser has no WebGPU, so on-device AI can\'t run. Try a recent Chrome / Edge on a computer.')); return; }
  if (L.eng) { try { await L.eng.unload(); } catch (e) {} L.eng = null; }
  Object.assign(L, { st: 'loading', id, pct: 0, txt: tt('Hazırlanıyor…', 'Preparing…'), err: '' }); llmUI(); badge();
  if (user) msg('s', tt('📥 Yapay zekâ indiriliyor. İlk sefer birkaç dakika sürebilir (Wi-Fi önerilir); sonraki açılışlar hızlı olur. Bu sırada oynamaya devam edebilirsin.', '📥 Downloading the AI. The first time can take a few minutes (Wi-Fi recommended); later starts are fast. You can keep playing meanwhile.'));
  let last = Date.now(); const prog = p => { last = Date.now(); L.pct = p.progress || 0; L.txt = p.text || ''; llmUI(); badge(); };
  const stall = (ms) => new Promise((_, rej) => { const iv = setInterval(() => { if (L.st !== 'loading') { clearInterval(iv); return; } if (Date.now() - last > ms) { clearInterval(iv); rej(new Error('stall')); } }, 2000); });
  try {
    const wl = await wlGet(); let eng = null;
    try {   // ayrı iş parçacığında: oyun takılmasın
      const code = `import * as w from '${WL_URL}'; const h = new w.WebWorkerMLCEngineHandler(); self.onmessage = m => h.onmessage(m);`;
      const wk = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })), { type: 'module' });
      eng = await Promise.race([wl.CreateWebWorkerMLCEngine(wk, id, { initProgressCallback: prog }), stall(45000)]);
    } catch (e) { console.warn('kanka llm worker', e); last = Date.now(); eng = await Promise.race([wl.CreateMLCEngine(id, { initProgressCallback: prog }), stall(90000)]); }
    L.eng = eng; L.st = 'ready'; try { localStorage.setItem('sftKankaLLM', id); } catch (e) {}
    llmUI(); badge(); msg('s', tt('✅ Cihazdaki yapay zekâ hazır! Artık kankan internet olmadan da düşünerek konuşur.', '✅ On-device AI ready! Your buddy now thinks and talks even offline.'));
  } catch (e) {
    console.warn('kanka llm', e); L.st = 'error'; L.eng = null; const m = String(e && e.message || e);
    L.err = /shader-f16|feature/i.test(m) ? tt('Bu cihaz bu modeli desteklemiyor, daha küçük modeli dene.', 'This device can\'t run this model, try a smaller one.') : /memory|OOM|allocat|device lost|DeviceLost/i.test(m) ? tt('Ekran kartı belleği yetmedi, daha küçük modeli dene.', 'Not enough GPU memory, try a smaller model.') : /stall/.test(m) ? tt('İndirme durdu, internetini kontrol edip tekrar dene.', 'The download stalled, check your connection and retry.') : tt('Yüklenemedi: ', 'Failed to load: ') + m.slice(0, 80);
    llmUI(); badge(); msg('s', '⚠️ ' + L.err);
  }
}
async function llmAuto() {   // daha önce indirildiyse sohbet açılınca önbellekten sessizce yükle
  const L = K.llm; if (!L.id || L.st !== 'off' || !navigator.gpu) return;
  try { const wl = await wlGet(); if (await wl.hasModelInCache(L.id)) llmLoad(L.id, false); } catch (e) {}
}
async function llmRemove() {
  const L = K.llm, id = L.id; if (L.eng) { try { await L.eng.unload(); } catch (e) {} } L.eng = null; L.st = 'off'; L.id = '';
  try { localStorage.removeItem('sftKankaLLM'); } catch (e) {} try { const wl = await wlGet(); await wl.deleteModelAllInfoInCache(id); } catch (e) {}
  llmUI(); badge(); msg('s', tt('🗑️ Cihazdaki yapay zekâ silindi, yer açıldı.', '🗑️ On-device AI removed, space freed.'));
}
const LLM_SCHEMA = { type: 'object', properties: { reply: { type: 'string' }, actions: { type: 'array', items: { type: 'object', properties: { k: { type: 'string', enum: ACT_KEYS }, item: { type: 'string' }, what: { type: 'string' }, dir: { type: 'string' }, dist: { type: 'number' }, t: { type: 'number' }, emoji: { type: 'string' } }, required: ['k'] } } }, required: ['reply', 'actions'] };
async function askLocal(text) {
  const clip = (s, n) => String(s).slice(0, n), msgs = [];
  for (const h of K.hist.slice(-6)) { if (msgs.length && msgs[msgs.length - 1].role === h.role) msgs[msgs.length - 1].content = clip(msgs[msgs.length - 1].content + '\n' + h.content, 500); else msgs.push({ role: h.role, content: clip(h.content, 500) }); }
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (msgs.length && msgs[msgs.length - 1].role === 'user') msgs[msgs.length - 1].content = clip(msgs[msgs.length - 1].content + '\n' + text, 700); else msgs.push({ role: 'user', content: clip(text, 700) });
  const sys = instr('json') + '\n\n' + state() + '\nSADECE JSON yaz: {"reply": "kısa cevap", "actions": [{"k": "eylem", "item": "..."}]}. Örnek: oyuncu "kılıç al" derse {"reply": "Aldım knk! ⚔️", "actions": [{"k": "get", "item": "sword"}]}. Sohbetse actions boş: [].';
  const eng = K.llm.eng, opt = { temperature: .7, max_tokens: 220 };
  const gen = a => Promise.race([eng.chat.completions.create(a), new Promise((_, rej) => setTimeout(() => { try { eng.interruptGenerate(); } catch (e) {} rej(new Error('timeout')); }, 60000))]);   // çok uzarsa kes
  let out = null;
  try { out = await gen(Object.assign({ messages: [{ role: 'system', content: sys }, ...msgs], response_format: { type: 'json_object', schema: JSON.stringify(LLM_SCHEMA) } }, opt)); }
  catch (e) { console.warn('kanka llm json', e); const m2 = msgs.slice(); m2[0] = { role: 'user', content: sys + '\n\n' + m2[0].content }; out = await gen(Object.assign({ messages: m2 }, opt)); }
  const raw = String(out && out.choices && out.choices[0] && out.choices[0].message && out.choices[0].message.content || '').trim();
  let d = null; try { d = JSON.parse(raw); } catch (e) { const j = raw.match(/\{[\s\S]*\}/); if (j) try { d = JSON.parse(j[0]); } catch (e2) {} }
  if (!d) d = { reply: raw.replace(/[{}"\[\]]/g, '').slice(0, 200), actions: [] };
  return modelReply(d);
}
async function modelReply(d) {   // yapay zekânın {reply, actions} cevabını oyunda uygular
  const acts = (Array.isArray(d.actions) ? d.actions : []).filter(a => a && ACT_KEYS.includes(a.k)).slice(0, 8);
  let reply = String(d.reply || '').trim();
  if (acts.length) { const res = await runActions(acts, true), bad = res.filter(x => !x.ok); if (bad.length) reply += (reply ? ' ' : '') + '(' + tt('olmadı: ', 'couldn\'t: ') + bad.map(x => x.msg).join(', ') + ')'; }
  return reply;
}

/* ---------- ⚡ hızlı mod: anahtar kelimelerle anlama ---------- */
const fold = s => String(s).toLocaleLowerCase('tr').replace(/[çÇ]/g, 'c').replace(/[ğĞ]/g, 'g').replace(/[ıİ]/g, 'i').replace(/[öÖ]/g, 'o').replace(/[şŞ]/g, 's').replace(/[üÜ]/g, 'u').replace(/[âÂ]/g, 'a').replace(/[îÎ]/g, 'i').replace(/[ûÛ]/g, 'u').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
const ITEM_RX = [['bubbles', /\b(baloncuk\w*|kopuk\w*|bubbles?)\b/], ['balloon', /\b(balon\w*|balloons?)\b/], ['sword', /\b(kilic\w*|swords?)\b/], ['bat', /\b(sopa\w*|beyzbol\w*|bat)\b/],
  ['torch', /\b(fener\w*|flashlight|torch)\b/], ['umbrella', /\b(semsiye\w*|umbrella)\b/], ['ball', /\b(top|topu|topa|topun|topunu|topla(?=\s*oyna)|futbol\w*|ball)\b/], ['guitar', /\b(gitar\w*|guitar)\b/],
  ['drum', /\b(davul\w*|drums?)\b/], ['trumpet', /\b(trompet\w*|boru\w*|trumpet)\b/], ['flower', /\b(cicek\w*|flowers?|roses?)\b/], ['teddy', /\b(ayicik\w*|oyuncak ayi\w*|teddy)\b/],
  ['icecream', /\b(dondurma\w*|ice ?cream)\b/], ['pizza', /\b(pizza\w*)\b/], ['burger', /\b(hamburger\w*|burger\w*)\b/], ['apple', /\b(elma\w*|apples?)\b/], ['cake', /\b(pasta\w*|kek\w*|cake)\b/],
  ['simit', /\b(simit\w*|bagel)\b/], ['tea', /\b(cay|cayi|cayini|caydan|tea)\b/], ['coffee', /\b(kahve\w*|coffee)\b/], ['camera', /\b(kamera\w*|fotograf makin\w*|camera)\b/], ['phone', /\b(telefon\w*|phone)\b/],
  ['firework', /\b(havai fisek\w*|fisek\w*|fireworks?)\b/], ['wand', /\b(degnek\w*|asa\w*|sihirli\w*|wand)\b/], ['gift', /\b(hediye\w*|gift)\b/], ['confetti', /\b(konfeti\w*|confetti)\b/],
  ['skate', /\b(kaykay\w*|skate\w*)\b/], ['kite', /\b(ucurtma\w*|kite)\b/], ['book', /\b(kitap\w*|kitab\w*|book)\b/], ['broom', /\b(supurge\w*|broom)\b/], ['glasses', /\b(gozlug\w*|gozluk\w*|glasses|sunglasses)\b/],
  ['hat', /\b(sapka\w*|hat)\b/], ['crown', /\b(tac|taci|tacini|crown)\b/]];
const PROP_RX = [['pine', /\b(cam agac\w*|pine)\b/], ['crate', /\b(sandig\w*|sandik\w*|kutu\w*|kasa\w*|crates?|box)\b/], ['rock', /\b(kaya\w*|tas|tasi|tasini|rocks?|stones?)\b/], ['tree', /\b(agac\w*|trees?)\b/], ['bush', /\b(cali\w*|bush\w*)\b/], ['lamp', /\b(lamba\w*|direg\w*|direk\w*|lamp\w*)\b/]];
const has = (s, rx) => rx.test(s);
function parseClause(s) {
  const out = [], item = (ITEM_RX.find(([, rx]) => rx.test(s)) || [])[0], prop = (PROP_RX.find(([, rx]) => rx.test(s)) || [])[0];
  const IT = G.BUDDY_ITEMS, kind = item && IT[item].k, A = (k, o) => out.push(Object.assign({ k }, o || {}));
  const V = {
    give: /\b(ver|versene|verir|verirmisin|verebilir\w*|give|hand)\b/, bring: /\b(getir\w*|bring|fetch)\b/, lift: /\b(kaldir\w*|tasi\w*|sok\w*|lift|carry|pick)\b/,
    get: /\b(al|alsana|alin|alir|alirmisin|alabilir\w*|aliver|cikar|get|take|grab|hold)\b/, wear: /\b(tak|taksana|giy\w*|wear|put on)\b/,
    throw: /\b(at|atsana|firlat\w*|throw|toss)\b/, drop: /\b(birak\w*|indir\w*|koy|koysana|drop|put down|put away)\b/,
    use: /\b(kullan\w*|cal|calsana|ye|yesene|ic|icsene|yak|yaksana|ac|acsana|kapat\w*|patlat\w*|cek|ceksene|oku|okusana|supur\w*|bin|binsene|ucur\w*|salla|savur\w*|vur|uf\w*|use|play|eat|drink|open|shoot|launch|ride|read|sweep|blow|swing)\b/
  };
  // eşyalı / nesneli istekler
  if (item === 'ball' && /\b(oyna\w*|oynayalim|pas|play)\b/.test(s)) { A('play'); return out; }
  if (prop && (has(s, V.lift) || has(s, V.get) || has(s, V.bring))) { A('pick', { what: prop }); return out; }
  if (item === 'ball' && has(s, V.bring)) { A('fetch'); return out; }
  if (/\b(git|gidin|gitsene|kos|yuru|go|walk|run to)\b/.test(s) && (prop || item === 'ball') && !has(s, V.get)) { A('goto', { what: prop || 'ball' }); return out; }
  if (item) {
    if (has(s, V.give) || has(s, V.bring)) { A('give', { item }); return out; }
    if (has(s, V.throw) && kind !== 'fw') { A('get', { item }); A('throw'); return out; }
    if (has(s, V.drop)) { A('drop', { item }); return out; }
    if (has(s, V.wear) || kind === 'wear') { A('get', { item }); return out; }
    if (has(s, V.use) || (has(s, V.throw) && kind === 'fw')) { A('use', { item }); return out; }
    A('get', { item }); return out;
  }
  if (has(s, V.give)) { A('give'); return out; }
  if (/\b(kullan\w*|use it|use)\b/.test(s)) { A('use'); return out; }
  if (has(s, V.drop)) { A('drop'); return out; }
  if (/\b(firlat\w*|throw|toss)\b/.test(s)) { A('throw'); return out; }
  // hareketler
  const dist = (s.match(/(\d+)\s*(m|metre|meter|adim)?\b/) || [])[1];
  if (/\b(gule gule|hosca kal|hoscakal|eve git|git artik|evine git|bye|go home|goodbye)\b/.test(s)) { A('bye'); return out; }
  if (/\b(takip|pesimden|pesimde|arkamdan|benimle gel|beni izle|follow)\b/.test(s)) { A('follow'); return out; }
  if (/\b(serbest|takil|takilsana|gez|gezsene|dolas\w*|kafana gore|free|wander|roam)\b/.test(s)) { A('free'); return out; }
  if (/\b(oraya|suraya|baktigim|bakti\w* yere|ileri|one|geri|arkaya|saga|sola|there|forward|back|left|right)\b/.test(s) && /\b(git|gidin|gitsene|yuru\w*|kos\w*|go|walk|run|move)\b/.test(s)) {
    const dir = /\b(ileri|one|forward)\b/.test(s) ? 'ileri' : /\b(geri|arkaya|back)\b/.test(s) ? 'geri' : /\b(saga|right)\b/.test(s) ? 'sag' : /\b(sola|left)\b/.test(s) ? 'sol' : 'look';
    A('goto', { dir, dist: dist ? +dist : 10, run: /\b(kos\w*|run)\b/.test(s) }); return out; }
  if (/\b(gel|gelsene|gelir misin|buraya|yanima|come|here)\b/.test(s)) { A('come'); return out; }
  if (/\b(bekle|beklesene|dur|dursana|kal|orada kal|stay|wait|stop|hold on)\b/.test(s)) { A('stay'); return out; }
  if (/\b(dans|dance|gobek)\w*/.test(s)) { A('dance'); return out; }
  if (/\b(otur\w*|sit)\b/.test(s)) { A('sit'); return out; }
  if (/\b(uyu\w*|yat|yatsana|sleep|nap)\b/.test(s)) { A('sleep'); return out; }
  if (/\b(yere in|in|insene|kon|land|come down)\b/.test(s)) { A('land'); return out; }
  if (/\b(uc|ucsana|havalan\w*|fly|soar)\b/.test(s)) { A('fly', dist ? { dist: +dist } : {}); return out; }
  if (/\b(dovus\w*|savas\w*|saldir\w*|canavar\w*|uzayli\w*|fight|attack|monsters?)\b/.test(s)) { if (/\b(insan\w*|adam\w*|kadin\w*|cocuk\w*|polis\w*|people|person|kedi\w*|kopek\w*|hayvan\w*)\b/.test(s)) { A('say_no'); return out; } A('fight'); return out; }
  if (/\b(takla|salto|flip|backflip|perende)\b/.test(s)) { A('flip'); return out; }
  if (/\b(zipla\w*|atla\w*|jump|hop)\b/.test(s)) { A('jump'); return out; }
  if (/\b(kay|kaysana|kaydir|slide)\b/.test(s)) { A('slide'); return out; }
  if (/\b(don|donsene|fir dola\w*|spin|twirl)\b/.test(s)) { A('spin'); return out; }
  if (/\b(kos|kossana|kosu|yaris\w*|run|race|sprint)\b/.test(s)) { A('run'); return out; }
  if (/\b(el salla|selam ver|wave)\b/.test(s)) { A('wave'); return out; }
  if (/\b(alkis\w*|sevin\w*|yasasin|cheer|clap)\b/.test(s)) { A('cheer'); return out; }
  if (/\b(yumruk\w*|punch|box)\b/.test(s)) { A('punch'); return out; }
  if (/\b(saril\w*|kucakla\w*|hug)\b/.test(s)) { A('hug'); return out; }
  if (/\b(cak|besli\w*|beslik|high five|five)\b/.test(s)) { A('five'); return out; }
  if (/\b(selfie|foto\w*|photo|picture)\b/.test(s)) { A('get', { item: 'camera' }); A('use'); return out; }
  if (/\b(gul|gulsene|kahkaha|laugh)\b/.test(s)) { A('emote', { emoji: '😂' }); return out; }
  if (/\b(agla\w*|cry)\b/.test(s)) { A('emote', { emoji: '😭' }); return out; }
  if (/\b(kiz|sinirlen\w*|angry)\b/.test(s)) { A('emote', { emoji: '😠' }); return out; }
  return out;
}
function parse(text) {
  const s = fold(text), parts = s.split(/\s*(?:\bve\b|\bsonra\b|\bardindan\b|\bdaha sonra\b|\bthen\b|\band\b|\bafter that\b)\s*/).filter(Boolean), all = [];
  for (const p of (parts.length ? parts : [s])) all.push(...parseClause(p));
  return all;
}
const JOKES = [['Matematik kitabı neden üzgündü? Çünkü çok problemi vardı 😅', 'Why was the math book sad? Too many problems 😅'], ['Adamın biri güneşte yanmış, ay da dolunay 🌝', 'I told my wifi a joke… it didn\'t get the connection 📶'],
  ['Kaleci neden ev alamamış? Hep kaçırıyormuş 🥅', 'Why do skeletons never fight? They don\'t have the guts 💀'], ['Bilgisayar neden üşümüş? Pencereleri açık kalmış 🪟', 'Why did the computer get cold? It left its Windows open 🪟'], ['Çöp adamlar neden hiç kilo almaz? Hep çizgide kalırız 😎', 'Why are stickmen never late? We always draw the line 😎']];
function smallTalk(text) {
  const s = fold(text), I = (() => { try { return G.buddyInfo(); } catch (e) { return {}; } })();
  if (/\b(selam|merhaba|sa|slm|hey|naber|hi|hello|yo|sup)\b/.test(s) && !/\b(nasilsin|how are)\b/.test(s)) return pick([tt('Selam knk! 👋 Ne yapalım?', 'Hey bro! 👋 What should we do?'), tt('Oo kanka, hoş geldin 😄', 'Yo bro, welcome 😄'), tt('Selaam! Emrine amadeyim 😎', 'Hi! At your service 😎')]);
  if (/\b(nasilsin|naber|ne haber|keyifler|iyi misin|how are you|whats up)\b/.test(s)) return pick([tt('Bomba gibiyim knk, sen? 💪', 'Feeling great bro, you? 💪'), tt('İyiyim ya, seninle takılınca daha iyi 😄', 'Good, even better hanging with you 😄')]);
  if (/\b(adin ne|ismin ne|kimsin|sen kimsin|who are you|your name)\b/.test(s)) return tt('Ben senin kankanım! Aynı çöp adam, ayrı kafa 😎', 'I\'m your buddy! Same stickman, different brain 😎');
  if (/\b(tesekkur\w*|sagol|sag ol|eyvallah|eyv|thanks|thank you|thx)\b/.test(s)) return pick([tt('Ne demek knk, her zaman 🤝', 'Anytime bro 🤝'), tt('Lafı mı olur kanka 😎', 'No problem bro 😎')]);
  if (/\b(seviyorum|canim|kankam|en iyi|love you|best)\b/.test(s)) return tt('Sen de benim en iyi kankamsın 🤝💛', 'You\'re my best buddy too 🤝💛');
  if (/\b(sikildim|ne yapalim|ne yapsak|bored|what should we)\b/.test(s)) return pick([tt('Top oynayalım mı? "top oynayalım" de ⚽', 'Wanna play ball? Say "play ball" ⚽'), tt('Gitar çalayım mı? "gitar çal" de 🎸', 'Shall I play guitar? Say "play guitar" 🎸'), tt('Bi takla atayım mı? 🤸 "takla at" de', 'Want a flip? 🤸 Say "do a flip"'), tt('Havai fişek atalım! "havai fişek at" 🎆', 'Let\'s launch fireworks! "launch a firework" 🎆')]);
  if (/\b(saka|fikra|espri|guldur|joke|funny)\b/.test(s)) { const j = pick(JOKES); return tt(j[0], j[1]); }
  if (/\b(nerede|neredeyiz|burasi neresi|where)\b/.test(s)) return tt(`Şu an ${PLACES[I.place] || I.place || 'bir yerde'}deyiz knk 🌍`, `We're in the ${I.place || 'world'} bro 🌍`);
  if (/\b(saat|gece mi|gunduz mu|time|night|day)\b/.test(s)) return I.night ? tt('Gece oldu knk, yıldızlar çıktı 🌙', 'It\'s night bro, stars are out 🌙') : tt('Gündüz knk, hava güzel ☀️', 'Daytime bro, nice weather ☀️');
  if (/\b(yardim|ne yapabilirsin|neler yapabilirsin|komut\w*|help|what can you)\b/.test(s)) return tt('Gel, takip et, bekle, şuraya git, dans et, uç, koş, takla at, otur, uyu, sarıl, beşlik… Eşya: kılıç, fener, şemsiye, balon, top, gitar, çiçek, dondurma, kamera, havai fişek, kaykay, uçurtma, şapka… "al", "kullan", "bana ver", "at", "bırak". "Sandığı kaldır", "topu getir", "canavarlarla dövüş" de olur 😎', 'Come, follow, stay, go there, dance, fly, run, flip, sit, sleep, hug, high five… Items: sword, flashlight, umbrella, balloon, ball, guitar, flower, ice cream, camera, firework, skateboard, kite, hat… "get", "use", "give me", "throw", "drop". Also "lift the crate", "fetch the ball", "fight monsters" 😎');
  if (/\b(iyi|harika|super|guzel|mukemmel|bravo|aferin|cool|nice|great|awesome)\b/.test(s)) return pick([tt('Değil mi ama 😎', 'Right? 😎'), tt('Biz böyleyiz knk 💪', 'That\'s how we roll bro 💪')]);
  return null;
}
const OKS = [['Tamamdır knk!', 'You got it bro!'], ['Emrin olur 😎', 'On it 😎'], ['Hemen!', 'Right away!'], ['Olur kanka 👍', 'Sure bro 👍'], ['Hallederim 💪', 'I got this 💪']];
async function localReply(text, acts) {
  if (acts.some(a => a.k === 'say_no')) return tt('Yok knk, insanlara ve hayvanlara vurmam. Canavar olursa ben buradayım ⚔️', 'Nah bro, I don\'t hit people or animals. Monsters though? I\'m in ⚔️');
  if (acts.length) { const r = await runActions(acts); const bad = r.filter(x => !x.ok); if (!bad.length) { const o = pick(OKS); return tt(o[0], o[1]) + ' ' + (r.length === 1 ? cap(r[0].msg) : ''); } return tt('Olmadı knk: ', 'Couldn\'t do it bro: ') + bad.map(x => x.msg).join(', ') + (bad.length < r.length ? tt(' (gerisini yaptım)', ' (did the rest)') : ''); }
  return smallTalk(text) || pick([tt('Hmm anlamadım knk 🤔 "gel", "dans et", "kılıç al", "topu getir" gibi bir şey de, ya da ❓ Yardım', 'Hmm, didn\'t get that bro 🤔 Try "come", "dance", "get a sword", "fetch the ball", or ❓ Help')]);
}
const cap = s => s ? s.charAt(0).toLocaleUpperCase('tr') + s.slice(1) + '.' : '';

/* ---------- ✉️ gönder ---------- */
async function send(raw) {
  const text = String(raw).trim().slice(0, 200); if (!text || K.busy) return; T.value = '';
  if (!G.BUDDY.on) { try { G.buddyToggle(true); } catch (e) {} }
  msg('u', text); K.busy = true; const dots = msg('b dots', '•••');
  let reply = '', acts = parse(text);
  const words = fold(text).split(' ').length, simple = acts.length && !acts.some(a => a.k === 'say_no') && words <= 5;
  let wkOK = false; const claudeOK = K.ai && K.aiState === 'ok', lmOK = !claudeOK && K.llm.st === 'ready' && !!K.llm.eng, useAI = (claudeOK || lmOK || !!K.wk) && (lmOK || Date.now() > K.backoff) && !simple;
  try {
    if (useAI) { reply = claudeOK ? await askAI(text) : lmOK ? await askLocal(text) : await askWorker(text); if (!claudeOK && !lmOK) wkOK = true; if (!reply) reply = pick(OKS)[EN() ? 1 : 0]; }
    else reply = await localReply(text, acts);
  } catch (e) {
    const code = e && e.code; console.warn('kanka yz', code || e);
    if (code === 'not_granted') { K.aiState = 'off'; badge(); } else if (code === 'rate_limited') K.backoff = Date.now() + (claudeOK ? 60000 : 30000); else K.backoff = Date.now() + 20000;
    if (lmOK) msg('s', tt('💻 Cihazdaki yapay zekâ cevap veremedi, bu sefer hızlı moddayım.', '💻 The on-device AI couldn\'t answer, using quick mode this time.'));
    else if (!claudeOK && K.wk && !K.wkWarn) { K.wkWarn = true; msg('s', tt('🌐 Yapay zekâya ulaşılamadı (' + (e.status || e.name || 'bağlantı') + '), şimdilik hızlı moddayım. Worker adresini ve Cloudflare Secret ayarını kontrol et.', '🌐 Couldn\'t reach the AI (' + (e.status || e.name || 'network') + '), using quick mode for now. Check the Worker address and the Cloudflare Secret.')); }
    try { reply = await localReply(text, acts); } catch (e2) { reply = tt('Bir şey ters gitti knk 😅', 'Something went wrong bro 😅'); }
  }
  dots.remove(); reply = reply.replace(/\s+/g, ' ').trim().slice(0, 400); msg('b', reply); if (wkOK) K.wkWarn = false;
  K.hist.push({ role: 'user', content: text }, { role: 'assistant', content: reply }); if (K.hist.length > 16) K.hist.splice(0, K.hist.length - 16);
  try { G.buddyBubble(reply, Math.min(8, 2.5 + reply.length / 18), true); } catch (e) {}
  K.busy = false;
}
window.__kanka = { open, close, send, parse, K, askWorker, askLocal, llmLoad, LLM_MODELS, log(t) { if (!M.children.length && !K.open) return; msg('b', t); if (!K.open) BTN.querySelector('b').style.display = 'block'; } };
})(window.__sftG);
