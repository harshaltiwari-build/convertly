// Convertly — in-browser image toolkit. Everything runs on the viewer's device.
// Copyright (c) 2026 Harshal Tiwari. MIT License.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const items = [];
let uid = 0, tab = 'convert', dl = null, sample = null;

const fmt = b => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(1) + ' KB' : (b / 1048576).toFixed(2) + ' MB';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const base = n => n.replace(/\.[a-z0-9]{2,5}$/i, '');
const radio = n => document.querySelector(`input[name=${n}]:checked`)?.value;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const EXT = { webp: 'webp', png: 'png', jpg: 'jpg', avif: 'avif' };
const ICON = {
  dl: '<svg class="i" viewBox="0 0 24 24"><path d="M12 16 7 11l1.4-1.45 2.6 2.6V4h2v8.15l2.6-2.6L17 11l-5 5Zm-6 4a2 2 0 0 1-2-2v-3h2v3h12v-3h2v3a2 2 0 0 1-2 2H6Z"/></svg>',
  x: '<svg class="i" viewBox="0 0 24 24"><path d="M6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5l5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19Z"/></svg>',
  crop: '<svg class="i" viewBox="0 0 24 24"><path d="M17 23v-4H7q-.82 0-1.41-.59Q5 17.83 5 17V7H1V5h4V1h2v16h16v2h-4v4h-2Zm0-8V7H9V5h8q.83 0 1.41.59Q19 6.18 19 7v8h-2Z"/></svg>',
  up: '<svg class="i" viewBox="0 0 24 24"><path d="M11 20V7.8l-5.6 5.6L4 12l8-8 8 8-1.4 1.4L13 7.8V20h-2Z"/></svg>',
  down: '<svg class="i" viewBox="0 0 24 24"><path d="M11 4v12.2l-5.6-5.6L4 12l8 8 8-8-1.4-1.4-5.6 5.6V4h-2Z"/></svg>',
  cmp: '<svg class="i" viewBox="0 0 24 24"><path d="M10 23v-2H5q-.82 0-1.41-.59Q3 19.83 3 19V5q0-.82.59-1.41Q4.18 3 5 3h5V1h2v22h-2Zm-5-5h5v-6l-5 6Zm9 3V12l5 6V5h-5V3h5q.83 0 1.41.59Q21 4.18 21 5v14q0 .83-.59 1.41Q19.83 21 19 21h-5Z"/></svg>',
  more: '<svg class="i" viewBox="0 0 24 24"><path d="M12 20q-.82 0-1.41-.59Q10 18.82 10 18t.59-1.41Q11.18 16 12 16t1.41.59Q14 17.18 14 18t-.59 1.41Q12.82 20 12 20Zm0-6q-.82 0-1.41-.59Q10 12.82 10 12t.59-1.41Q11.18 10 12 10t1.41.59Q14 11.18 14 12t-.59 1.41Q12.82 14 12 14Zm0-6q-.82 0-1.41-.59Q10 6.82 10 6t.59-1.41Q11.18 4 12 4t1.41.59Q14 5.18 14 6t-.59 1.41Q12.82 8 12 8Z"/></svg>',
  info: '<svg class="i" viewBox="0 0 24 24"><path d="M11 17h2v-6h-2v6Zm1-8q.43 0 .71-.29Q13 8.43 13 8t-.29-.71Q12.43 7 12 7t-.71.29Q11 7.58 11 8t.29.71Q11.58 9 12 9Zm0 13q-2.07 0-3.9-.79-1.82-.78-3.17-2.13-1.35-1.35-2.14-3.18Q2 14.08 2 12t.79-3.9q.79-1.83 2.14-3.18Q6.28 3.57 8.1 2.79 9.93 2 12 2t3.9.79q1.83.78 3.18 2.13 1.35 1.35 2.13 3.18Q22 9.93 22 12t-.79 3.9q-.78 1.83-2.13 3.18-1.35 1.35-3.18 2.13Q14.08 22 12 22Z"/></svg>',
};
const THEME_ICONS = {
  auto: '<svg class="i" viewBox="0 0 24 24"><path d="M12 22q-2.08 0-3.9-.79-1.83-.79-3.18-2.14-1.35-1.35-2.14-3.17Q2 14.07 2 12t.79-3.9q.79-1.82 2.14-3.17Q6.28 3.57 8.1 2.79 9.93 2 12 2t3.9.79q1.83.78 3.18 2.14 1.35 1.35 2.13 3.17Q22 9.93 22 12t-.79 3.9q-.78 1.82-2.13 3.17-1.35 1.35-3.18 2.14Q14.07 22 12 22Zm1-2.07q2.98-.38 4.99-2.62Q20 15.08 20 12t-2.01-5.31Q15.98 4.45 13 4.07v15.86Z"/></svg>',
  light: '<svg class="i" viewBox="0 0 24 24"><path d="M12 17q-2.08 0-3.54-1.46Q7 14.08 7 12t1.46-3.54Q9.92 7 12 7t3.54 1.46Q17 9.92 17 12t-1.46 3.54Q14.08 17 12 17ZM2 13q-.43 0-.71-.29Q1 12.43 1 12t.29-.71Q1.57 11 2 11h2q.43 0 .71.29Q5 11.58 5 12t-.29.71Q4.43 13 4 13H2Zm18 0q-.43 0-.71-.29Q19 12.43 19 12t.29-.71Q19.58 11 20 11h2q.43 0 .71.29.29.29.29.71t-.29.71Q22.43 13 22 13h-2Zm-8-8q-.43 0-.71-.29Q11 4.43 11 4V2q0-.43.29-.71Q11.58 1 12 1t.71.29Q13 1.57 13 2v2q0 .43-.29.71Q12.43 5 12 5Zm0 18q-.43 0-.71-.29Q11 22.43 11 22v-2q0-.43.29-.71.29-.29.71-.29t.71.29q.29.29.29.71v2q0 .43-.29.71Q12.43 23 12 23Z"/></svg>',
  dark: '<svg class="i" viewBox="0 0 24 24"><path d="M12 21q-3.75 0-6.38-2.63Q3 15.75 3 12q0-3.75 2.63-6.38Q8.25 3 12 3q.35 0 .69.03.34.02.66.07-1.03.73-1.64 1.9Q11.1 6.18 11.1 7.5q0 2.25 1.58 3.82Q14.25 12.9 16.5 12.9q1.38 0 2.54-.61 1.16-.61 1.89-1.64.05.33.07.66.03.34.03.69 0 3.75-2.63 6.38Q15.75 21 12 21Z"/></svg>',
};
const SIZE_PRESETS = [
  { k: 'amazon', l: 'Amazon product', d: '2000×2000', w: 2000, h: 2000, fit: 'pad', pad: '#ffffff' },
  { k: 'igpost', l: 'Instagram post', d: '1080×1350', w: 1080, h: 1350, fit: 'cover' },
  { k: 'igsq', l: 'Instagram / Meta ad', d: '1080×1080', w: 1080, h: 1080, fit: 'cover' },
  { k: 'story', l: 'Story / Reel', d: '1080×1920', w: 1080, h: 1920, fit: 'cover' },
  { k: 'yt', l: 'YouTube thumbnail', d: '1280×720', w: 1280, h: 720, fit: 'cover' },
  { k: 'og', l: 'Blog / link preview', d: '1200×630', w: 1200, h: 630, fit: 'cover' },
  { k: 'wa', l: 'WhatsApp DP', d: '500×500', w: 500, h: 500, fit: 'cover' },
  { k: 'web', l: 'Web, max 1600 wide', d: '1600 w', w: 1600, h: 0, fit: 'contain' },
];

// ---------- platform capabilities ----------
if (window.claude?.use) {
  claude.use('downloads').then(d => { dl = d; }).catch(() => {});
  claude.use('sample').then(s => { sample = s; syncAi(); }).catch(() => {});
}
async function save(name, blob) {
  if (dl) {
    try { await dl.save({ filename: name, data: blob }); return true; }
    catch (e) { if (e?.code !== 'declined') toast('Could not save: ' + (e?.message || e?.code || 'error')); return false; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return true;
}
function status(t) { $('status').textContent = t; }
function warn(t) { const w = $('warn'); w.textContent = t || ''; w.hidden = !t; }
let toastT;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); }
async function copyText(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }

// ---------- remembered settings ----------
const STORE = 'convertly:v1';
function saveSettings() {
  const o = {};
  document.querySelectorAll('.set input, .set select, .set textarea').forEach(el => {
    if (!el.id || el.type === 'file' || el.name === 'bgr') return; // background removal is never remembered
    o[el.id] = el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.value;
  });
  try { localStorage.setItem(STORE, JSON.stringify(o)); } catch {}
}
function loadSettings() {
  let o = null;
  try { o = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch {}
  if (!o) return;
  for (const [id, v] of Object.entries(o)) {
    const el = $(id); if (!el || el.type === 'file' || el.name === 'bgr') continue;
    if (el.type === 'checkbox' || el.type === 'radio') el.checked = !!v; else el.value = v;
  }
}

// ---------- theme (own attribute, so the host app can't override it) ----------
let theme = 'dark', accent = 'violet';
try { theme = localStorage.getItem('convertly:theme') || 'dark'; accent = localStorage.getItem('convertly:accent') || 'violet'; } catch {}
const mq = matchMedia('(prefers-color-scheme: dark)');
function resolvedTheme() {
  if (theme !== 'auto') return theme;
  const host = document.documentElement.getAttribute('data-theme');
  return host === 'light' || host === 'dark' ? host : mq.matches ? 'dark' : 'light';
}
function applyTheme() {
  const r = document.documentElement, eff = resolvedTheme();
  r.setAttribute('data-cv-theme', eff); r.setAttribute('data-cv-accent', accent);
  const meta = document.querySelector('meta[name=theme-color]') || Object.assign(document.head.appendChild(document.createElement('meta')), { name: 'theme-color' });
  meta.content = eff === 'dark' ? '#131316' : '#f7f6fc';
  $('themeBtn').innerHTML = THEME_ICONS[theme] + '<span class="tl">' + ({ auto: 'Auto', light: 'Light', dark: 'Dark' }[theme]) + '</span>';
  $('themeBtn').setAttribute('aria-label', 'Theme: ' + ({ auto: 'automatic', light: 'light', dark: 'dark' }[theme]) + '. Open theme options');
  const th = { light: 'thLight', dark: 'thDark', auto: 'thAuto' }[theme]; if ($(th)) $(th).checked = true;
  if ($('ac-' + accent)) $('ac-' + accent).checked = true;
  try { localStorage.setItem('convertly:theme', theme); localStorage.setItem('convertly:accent', accent); } catch {}
}
mq.addEventListener?.('change', () => theme === 'auto' && applyTheme());
new MutationObserver(() => { if (document.documentElement.getAttribute('data-cv-theme') !== resolvedTheme()) applyTheme(); })
  .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-cv-theme'] });
function toggleThemePanel(open) {
  const p = $('themePanel'), o = open ?? p.hidden;
  p.hidden = !o; $('themeBtn').setAttribute('aria-expanded', String(o));
  if (o) p.querySelector('input:checked')?.focus();
}
$('themeBtn').addEventListener('click', e => { e.stopPropagation(); toggleThemePanel(); });
document.querySelectorAll('input[name=cvTheme]').forEach(r => r.addEventListener('change', () => { theme = r.value; applyTheme(); }));
document.querySelectorAll('input[name=cvAccent]').forEach(r => r.addEventListener('change', () => { accent = r.value; applyTheme(); }));
document.addEventListener('pointerdown', e => { if (!$('themePanel').hidden && !e.target.closest('#themePanel,#themeBtn')) toggleThemePanel(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('themePanel').hidden) { toggleThemePanel(false); $('themeBtn').focus(); } });

// ---------- settings ----------
function settings() {
  return {
    fmt: radio('fmt'), wmode: radio('wmode'), effort: radio('effort'), pmode: radio('pmode'),
    colors: +$('colors').value, q: +$('quality').value, jpgBg: $('jpgBg').value, keepAnim: $('keepAnim').checked,
    rw: parseInt($('rw').value, 10) || 0, rh: parseInt($('rh').value, 10) || 0, fit: radio('fit'),
    padBg: $('padClear').checked ? null : $('padBg').value,
    pct: +$('pct').value, noUp: $('noUp').checked, target: (parseFloat($('target').value) || 0) * 1024,
    rot: +radio('rot'), fh: $('fh').checked, fv: $('fv').checked, aspect: +$('aspect').value,
    bright: +$('bright').value, contrast: +$('contrast').value, satur: +$('satur').value, sharp: +$('sharp').value,
    bgr: radio('bgr'), bgFill: $('bgFill').value,
    wm: radio('wm'), wmTxt: $('wmTxt').value, wmCol: $('wmCol').value, wmPos: $('wmPos').value, wmSize: +$('wmSize').value, wmOp: +$('wmOp').value,
    pattern: $('pattern').value || '{name}', startN: parseInt($('startN').value, 10) || 0, useAi: $('useAi').checked,
  };
}
const hasAdjust = s => s.bright || s.contrast || s.satur || s.sharp;
const hasWm = s => (s.wm === 'text' && s.wmTxt.trim()) || (s.wm === 'logo' && wmImage);
function outFormat(it, s) {
  if (s.fmt !== 'keep') return s.fmt;
  const t = (it.type || '').toLowerCase(), n = it.name.toLowerCase();
  if (t.includes('jpeg') || /\.jpe?g$/.test(n)) return 'jpg';
  if (t.includes('webp') || n.endsWith('.webp')) return 'webp';
  if (t.includes('avif') || n.endsWith('.avif')) return 'avif';
  return 'png';
}
const isGif = it => /gif/i.test(it.type || '') || /\.gif$/i.test(it.name);
const isHeic = f => /hei[cf]/i.test(f.type || '') || /\.hei[cf]$/i.test(f.name || '');
const isPdf = f => /pdf/i.test(f.type || '') || /\.pdf$/i.test(f.name || '');
const isJpgSrc = it => /jpe?g/i.test(it.type || '') || /\.jpe?g$/i.test(it.name);

// ---------- file names ----------
function cleanName(n) { return n.replace(/[\\/:*?"<>|#%&{}$!'@`=+]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^[-.]+|[-.]+$/g, '') || 'image'; }
function stem(it, idx, s = settings()) {
  if (it.customName) return cleanName(it.customName);
  if (s.useAi && it.aiName) return cleanName(it.aiName);
  return cleanName(s.pattern.replace(/\{name\}/g, base(it.name)).replace(/\{n\}/g, String(s.startN + idx))
    .replace(/\{w\}/g, String(it.w || '')).replace(/\{h\}/g, String(it.h || '')));
}
const outName = (it, idx, s) => stem(it, idx, s) + '.' + (it.ext || 'webp');

// ---------- UI sync ----------
function syncUI() {
  const s = settings(), f = s.fmt, webp = f === 'webp', png = f === 'png';
  $('webpModeBox').hidden = !webp;
  $('effortBox').hidden = !(webp && s.wmode !== 'lossy');
  $('pngModeBox').hidden = !png;
  $('colorsBox').hidden = !(png && s.pmode === 'reduce');
  $('qualityBox').hidden = !(f === 'jpg' || f === 'avif' || f === 'keep' || (webp && s.wmode === 'lossy'));
  $('bgBox').hidden = !(f === 'jpg' || f === 'keep');
  $('animBox').hidden = !webp;
  $('padBox').hidden = s.fit !== 'pad';
  $('bgColorBox').hidden = s.bgr !== 'color';
  $('wmBox').hidden = s.wm === 'none';
  $('wmTextBox').hidden = s.wm !== 'text'; $('wmLogoBox').hidden = s.wm !== 'logo';
  $('artFmt').textContent = tab === 'pdf' ? 'PDF' : tab === 'video' ? 'GIF' : tab === 'favicon' ? 'ICO' : { webp: 'WebP', png: 'PNG', jpg: 'JPG', avif: 'AVIF', keep: 'Same' }[f];
  $('fmtHint').textContent = {
    webp: s.wmode === 'smart' ? 'Keeps the quality and shrinks every file: graphics and screenshots stay pixel-identical, photos use a visually identical setting.' : s.wmode === 'lossless' ? 'Always pixel-identical. Great for PNG graphics, but JPG photos usually get bigger.' : 'Smallest WebP with a small, usually invisible quality trade-off. Best for photos.',
    png: s.pmode === 'lossless' ? 'Re-compressed PNG with exactly the same pixels.' : 'Merges similar colours — often 60–80% smaller. Great for graphics, not photos.',
    jpg: 'Universal format for photos. No transparency.',
    avif: 'The smallest files for photos. Slower to create; works in all modern browsers.',
    keep: 'Each file keeps its format. Use with resize, edit or a target size.',
  }[f];
  $('qv').textContent = s.q;
  document.querySelectorAll('#presets button').forEach(b => b.classList.toggle('on', +b.dataset.q === s.q));
  document.querySelectorAll('#sizePresets button').forEach(b => { const p = SIZE_PRESETS.find(x => x.k === b.dataset.k); b.classList.toggle('on', !!p && p.w === s.rw && p.h === s.rh && p.fit === (p.h ? s.fit : p.fit)); });
  $('pv').textContent = s.pct + '%';
  $('pqv').textContent = $('pq').value;
  for (const k of ['bright', 'contrast', 'satur', 'sharp']) $(k + 'V').textContent = (s[k] > 0 && k !== 'sharp' ? '+' : '') + s[k];
  $('wmSizeV').textContent = s.wmSize + '%'; $('wmOpV').textContent = s.wmOp + '%';
  $('favPadV').textContent = $('favPad').value + '%'; $('favRadV').textContent = $('favRad').value + '%';
  pipeline(s);
}
function pipeline(s) {
  const steps = [], ed = [];
  if (s.bgr !== 'off') ed.push(s.bgr === 'clear' ? 'remove bg' : 'new bg');
  if (s.rot) ed.push('rotate ' + s.rot + '°');
  if (s.fh || s.fv) ed.push('flip');
  if (s.aspect) ed.push('crop ' + $('aspect').selectedOptions[0].text.split(' ')[0]);
  if (items.some(i => i.edit)) ed.push('custom crops');
  if (hasAdjust(s)) ed.push('adjust');
  if (ed.length) steps.push('Edit: ' + ed.join(', '));
  if (s.rw || s.rh) steps.push((s.fit === 'pad' ? 'Pad ' : 'Resize ') + (s.rw || 'auto') + '×' + (s.rh || 'auto'));
  else if (s.pct < 100) steps.push('Scale ' + s.pct + '%');
  if (hasWm(s)) steps.push('Watermark');
  if (tab === 'pdf') steps.push('PDF');
  else if (tab === 'favicon') steps.push('Favicon pack');
  else {
    if (s.target) steps.push('≤ ' + Math.round(s.target / 1024) + ' KB');
    const f = s.fmt;
    steps.push(f === 'webp' ? 'WebP ' + (s.target ? 'q auto' : s.wmode === 'smart' ? 'same quality' : s.wmode === 'lossless' ? 'lossless' : 'q' + s.q) : f === 'png' ? 'PNG ' + (s.pmode === 'reduce' ? s.colors + ' colours' : 'lossless') : f === 'keep' ? 'Same format' : f.toUpperCase() + ' q' + s.q);
  }
  $('pipe').innerHTML = '<span>Your pipeline:</span>' + steps.map(x => `<b>${esc(x)}</b>`).join('<span>→</span>');
}

// ---------- encoder worker ----------
let worker = null, wReady = null, wSeq = 0;
const pending = new Map();
function startWorker() {
  if (wReady) return wReady;
  wReady = new Promise(resolve => {
    try {
      worker = new Worker('enc/worker.js', { type: 'module' });
      worker.onmessage = e => { const p = pending.get(e.data.id); if (p) { pending.delete(e.data.id); e.data.ok ? p.res(e.data) : p.rej(new Error(e.data.error)); } };
      worker.onerror = () => resolve(false);
      const id = ++wSeq, t = setTimeout(() => { pending.delete(id); resolve(false); }, 20000);
      pending.set(id, { res: () => { clearTimeout(t); resolve(true); }, rej: () => { clearTimeout(t); resolve(false); } });
      worker.postMessage({ id, type: 'ping' });
    } catch { resolve(false); }
  });
  return wReady;
}
function workerEncode(codec, px, options) {
  return new Promise((res, rej) => {
    const id = ++wSeq, buf = px.data.slice().buffer;
    pending.set(id, { res: d => res(d.buf), rej });
    worker.postMessage({ id, type: 'encode', codec, data: buf, width: px.width, height: px.height, options }, [buf]);
  });
}

// ---------- lazy libraries ----------
const loaded = {};
function loadScript(src) {
  return loaded[src] ||= new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete loaded[src]; s.remove(); rej(new Error('Could not load ' + src)); }; document.head.appendChild(s); });
}

// ---------- decoding ----------
async function heicToPng(file) {
  await loadScript('lib/heic2any.min.js');
  const out = await window.heic2any({ blob: file, toType: 'image/png' });
  return Array.isArray(out) ? out[0] : out;
}
async function decode(blob, name = '') {
  const isSvg = (blob.type || '').includes('svg') || /\.svg$/i.test(name);
  if (!isSvg) { try { return await createImageBitmap(blob, { premultiplyAlpha: 'none' }); } catch {} }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image(); img.decoding = 'async'; img.src = url;
    await img.decode();
    let w = img.naturalWidth, h = img.naturalHeight;
    if (isSvg) {
      if (!w || !h) { w = 1024; h = 1024; }
      const k = Math.max(w, h) < 512 ? 4 : 1, c = document.createElement('canvas'); c.width = w * k; c.height = h * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
    }
    return img;
  } catch { throw new Error("This browser can't open this file type"); }
  finally { URL.revokeObjectURL(url); }
}
async function decodeItem(it) {
  if (isHeic(it.file) && !it.heic) {
    it.heicP ||= (async () => {
      status('Opening HEIC photo…');
      try { it.heic = await heicToPng(it.file); } catch (e) { it.heicP = null; throw new Error("Couldn't open this HEIC photo"); } finally { status(''); }
      URL.revokeObjectURL(it.srcUrl); it.srcUrl = URL.createObjectURL(it.heic); it.type = 'image/png';
    })();
    await it.heicP;
  }
  return decode(it.heic || it.file, it.name);
}
const dims = src => [src.naturalWidth || src.displayWidth || src.width, src.naturalHeight || src.displayHeight || src.height];

// WebGL reads un-premultiplied RGBA exactly (a 2D canvas rounds semi-transparent pixels), so lossless stays lossless.
let gl = null;
function glPixels(src) {
  if (gl?.isContextLost()) gl = null; // the browser may drop it, e.g. after video work
  gl = gl || document.createElement('canvas').getContext('webgl', { premultipliedAlpha: false });
  if (!gl) return null;
  const [w, h] = dims(src), max = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  if (w > max || h > max) return null;
  const tex = gl.createTexture(), fb = gl.createFramebuffer();
  try {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null;
    const data = new Uint8ClampedArray(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data);
    return gl.getError() === gl.NO_ERROR ? { data, width: w, height: h } : null;
  } catch { return null; }
  finally { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(tex); }
}
function sameVisible(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 4) {
    if (a[i + 3] !== b[i + 3]) return false;
    if (a[i + 3] && (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2])) return false;
  }
  return true;
}
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

// ---------- background removal (Silueta, a compact U²-Net, on device) ----------
let ortSession = null, ortP = null;
function getSession() {
  if (ortSession) return Promise.resolve(ortSession);
  return ortP ||= loadSession().catch(e => { ortP = null; for (const k in loaded) if (k.includes('silueta')) delete loaded[k]; status(''); throw new Error('Background remover could not start: ' + (e.message || e)); });
}
async function loadSession() {
  status('Loading background remover (first time only, about 47 MB)…');
  await loadScript('lib/ort/ort.wasm.min.js');
  const ort = window.ort;
  ort.env.wasm.wasmPaths = new URL('lib/ort/', location.href).href;
  ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false;
  const N = 3, parts = [];
  for (let i = 0; i < N; i++) {
    status(`Loading background remover (first time only): part ${i + 1} of ${N}…`);
    await loadScript(`lib/silueta-${i + 1}.js`);
    const bin = atob(window.CUTOUT_PARTS[i]), u = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k);
    parts.push(u); window.CUTOUT_PARTS[i] = null;
  }
  status('Starting background remover…');
  const model = new Uint8Array(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  ort.env.logLevel = 'error';
  ortSession = await ort.InferenceSession.create(model, { executionProviders: ['wasm'], logSeverityLevel: 3 });
  status('');
  return ortSession;
}
function maskFor(it, src) {
  if (it.mask) return Promise.resolve(it.mask);
  return it.maskP ||= computeMask(it, src).catch(e => { it.maskP = null; throw e; });
}
async function computeMask(it, src) {
  const sess = await getSession(), ort = window.ort, S = 320;
  const c = mkCanvas(S, S), x = c.getContext('2d'); x.drawImage(src, 0, 0, S, S);
  const d = x.getImageData(0, 0, S, S).data, n = S * S, input = new Float32Array(3 * n);
  const mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
  let mx = 0; for (let i = 0; i < n * 4; i += 4) mx = Math.max(mx, d[i], d[i + 1], d[i + 2]);
  mx = mx || 255;
  for (let i = 0; i < n; i++) for (let ch = 0; ch < 3; ch++) input[ch * n + i] = (d[i * 4 + ch] / mx - mean[ch]) / std[ch];
  const feeds = { [sess.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, S, S]) };
  const out = (await sess.run(feeds))[sess.outputNames[0]].data;
  let lo = Infinity, hi = -Infinity; for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; }
  const m = mkCanvas(S, S), mx2 = m.getContext('2d'), md = mx2.createImageData(S, S);
  let sure = 0, unsure = 0;
  for (let i = 0; i < n; i++) { let a = (out[i] - lo) / (hi - lo || 1); if (a > 0.8) sure++; else if (a > 0.15) unsure++; a = Math.min(1, Math.max(0, (a - 0.25) / 0.35)); a = a * a * (3 - 2 * a); /* solid subject, soft edge only */ md.data[i * 4 + 3] = Math.round(a * 255); }
  mx2.putImageData(md, 0, 0);
  it.maskShare = unsure / (sure + unsure || 1); it.badMask = it.maskShare > 0.35; // the model could not separate a clear subject
  return (it.mask = m);
}
function applyMask(src, mask) {
  const [w, h] = dims(src), c = mkCanvas(w, h), x = c.getContext('2d');
  x.drawImage(src, 0, 0);
  x.globalCompositeOperation = 'destination-in'; x.imageSmoothingQuality = 'high';
  x.drawImage(mask, 0, 0, w, h);
  return c;
}

// ---------- geometry: edit → crop → resize ----------
function centredCrop(ratio, rw, rh) {
  if (!ratio) return { x: 0, y: 0, w: 1, h: 1 };
  let w = rw, h = rw / ratio;
  if (h > rh) { h = rh; w = rh * ratio; }
  return { x: (1 - w / rw) / 2, y: (1 - h / rh) / 2, w: w / rw, h: h / rh };
}
function plan(it, s, sw, sh, noResize = false) {
  const e = it.edit || { rot: s.rot, fh: s.fh, fv: s.fv };
  const rot = ((e.rot % 360) + 360) % 360;
  const [rw, rh] = rot % 180 ? [sh, sw] : [sw, sh];
  const c = (it.edit && it.edit.crop) || centredCrop(s.aspect, rw, rh);
  let cx = c.x * rw, cy = c.y * rh, cw = Math.max(1, c.w * rw), ch = Math.max(1, c.h * rh);
  let tw = cw, th = ch, dx = 0, dy = 0, dw = null, dh = null, pad = false;
  if (noResize) { /* keep size */ }
  else if (s.rw && s.rh) {
    if (s.fit === 'stretch') { tw = s.rw; th = s.rh; }
    else if (s.fit === 'cover') {
      let W = s.rw, H = s.rh;
      if (s.noUp && (W > cw || H > ch)) { const k = Math.min(cw / W, ch / H); W *= k; H *= k; }
      const r = W / H;
      if (cw / ch > r) { const nw = ch * r; cx += (cw - nw) / 2; cw = nw; } else { const nh = cw / r; cy += (ch - nh) / 2; ch = nh; }
      tw = W; th = H;
    } else if (s.fit === 'pad') {
      tw = s.rw; th = s.rh; pad = true;
      let k = Math.min(s.rw / cw, s.rh / ch); if (s.noUp) k = Math.min(k, 1);
      dw = cw * k; dh = ch * k; dx = (tw - dw) / 2; dy = (th - dh) / 2;
    } else { let k = Math.min(s.rw / cw, s.rh / ch); if (s.noUp) k = Math.min(k, 1); tw = cw * k; th = ch * k; }
  } else if (s.rw || s.rh) {
    let k = s.rw ? s.rw / cw : s.rh / ch; if (s.noUp) k = Math.min(k, 1); tw = cw * k; th = ch * k;
  } else if (s.pct < 100) { tw = cw * s.pct / 100; th = ch * s.pct / 100; }
  tw = Math.max(1, Math.round(tw)); th = Math.max(1, Math.round(th));
  if (dw == null) { dw = tw; dh = th; }
  const identity = !pad && !rot && !e.fh && !e.fv && Math.round(cx) === 0 && Math.round(cy) === 0 && Math.round(cw) === sw && Math.round(ch) === sh && tw === sw && th === sh;
  return { rot, fh: e.fh, fv: e.fv, rw, rh, cx, cy, cw, ch, tw, th, dx, dy, dw, dh, pad, identity };
}
function orient(src, p) {
  const [sw, sh] = dims(src);
  if (!p.rot && !p.fh && !p.fv) return src;
  const c = mkCanvas(p.rw, p.rh), x = c.getContext('2d');
  x.translate(p.rw / 2, p.rh / 2); x.rotate(p.rot * Math.PI / 180); x.scale(p.fh ? -1 : 1, p.fv ? -1 : 1);
  x.drawImage(src, -sw / 2, -sh / 2);
  return c;
}
function sharpen(c, amount) {
  const x = c.getContext('2d', { willReadFrequently: true }), W = c.width, H = c.height;
  const img = x.getImageData(0, 0, W, H), s = img.data, o = new Uint8ClampedArray(s), a = amount / 100 * 0.9;
  for (let y = 1; y < H - 1; y++) for (let xx = 1; xx < W - 1; xx++) {
    const i = (y * W + xx) * 4;
    for (let ch = 0; ch < 3; ch++) {
      const v = s[i + ch] * (1 + 4 * a) - a * (s[i + ch - 4] + s[i + ch + 4] + s[i + ch - W * 4] + s[i + ch + W * 4]);
      o[i + ch] = v;
    }
  }
  img.data.set(o); x.putImageData(img, 0, 0);
}
let wmImage = null;
function drawWatermark(c, s) {
  if (!hasWm(s)) return;
  const x = c.getContext('2d'), W = c.width, H = c.height, m = Math.round(Math.min(W, H) * 0.03);
  x.save(); x.globalAlpha = s.wmOp / 100;
  let ww, wh, draw;
  if (s.wm === 'text') {
    const fs = Math.max(10, Math.round(W * s.wmSize / 100 / Math.max(4, s.wmTxt.length) * 1.9));
    x.font = `600 ${fs}px 'Google Sans','Google Sans Flex',system-ui,sans-serif`; x.textBaseline = 'top';
    ww = x.measureText(s.wmTxt).width; wh = fs * 1.15;
    draw = (px, py) => { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillText(s.wmTxt, px + fs * .04, py + fs * .04); x.fillStyle = s.wmCol; x.fillText(s.wmTxt, px, py); };
  } else {
    const [iw, ih] = dims(wmImage); ww = W * s.wmSize / 100; wh = ww * ih / iw;
    draw = (px, py) => x.drawImage(wmImage, px, py, ww, wh);
  }
  if (s.wmPos === 'tile') {
    x.translate(W / 2, H / 2); x.rotate(-Math.PI / 6);
    const sx = ww * 1.6, sy = wh * 3, R = Math.hypot(W, H);
    for (let yy = -R; yy < R; yy += sy) for (let xx = -R; xx < R; xx += sx) draw(xx + ((yy / sy) % 2 ? sx / 2 : 0), yy);
  } else {
    const pos = { br: [W - ww - m, H - wh - m], bl: [m, H - wh - m], tr: [W - ww - m, m], tl: [m, m], c: [(W - ww) / 2, (H - wh) / 2], b: [(W - ww) / 2, H - wh - m] }[s.wmPos] || [m, m];
    draw(pos[0], pos[1]);
  }
  x.restore();
}
// Renders the full pipeline to a canvas. fill = background colour (or null for transparent).
function renderCanvas(src, p, s, fill) {
  let o = orient(src, p), { cx, cy, cw, ch } = p;
  while (cw / p.dw > 2.2 && ch / p.dh > 2.2) {
    const c = mkCanvas(cw / 2, ch / 2), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    x.drawImage(o, cx, cy, cw, ch, 0, 0, c.width, c.height); o = c; cx = 0; cy = 0; cw = c.width; ch = c.height;
  }
  const c = mkCanvas(p.tw, p.th), x = c.getContext('2d', { willReadFrequently: true });
  if (fill) { x.fillStyle = fill; x.fillRect(0, 0, p.tw, p.th); }
  x.imageSmoothingQuality = 'high';
  const f = [];
  if (s.bright) f.push(`brightness(${100 + s.bright}%)`);
  if (s.contrast) f.push(`contrast(${100 + s.contrast}%)`);
  if (s.satur) f.push(`saturate(${100 + s.satur}%)`);
  if (f.length) x.filter = f.join(' ');
  x.drawImage(o, cx, cy, cw, ch, p.dx, p.dy, p.dw, p.dh);
  x.filter = 'none';
  if (s.sharp) sharpen(c, s.sharp);
  drawWatermark(c, s);
  return c;
}
// The whole pipeline for one item (or one frame). Returns pixels and/or a canvas.
async function produce(it, s, { fill = null, noResize = false, maxSrc = 0, frame = null, needPx = true } = {}) {
  let src = frame || await decodeItem(it);
  if (s.bgr !== 'off') { const mask = await maskFor(it, src); const cut = applyMask(src, mask); if (!frame) src.close?.(); src = cut; }
  if (maxSrc) { const [w, h] = dims(src), k = Math.min(1, maxSrc / Math.max(w, h)); if (k < 1) { const c = mkCanvas(w * k, h * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); src = c; } }
  const [sw, sh] = dims(src);
  const p = plan(it, s, sw, sh, noResize);
  const bgFill = s.bgr === 'white' ? '#ffffff' : s.bgr === 'color' ? s.bgFill : null;
  const padFill = p.pad ? s.padBg : null;
  const anyFill = fill || bgFill || padFill;
  const pure = p.identity && s.bgr === 'off' && !hasAdjust(s) && !hasWm(s);
  let px = null, canvas = null, exact = false;
  if (pure && !anyFill && needPx && (px = glPixels(src))) exact = true;
  else canvas = renderCanvas(src, p, s, fill || bgFill || padFill);
  if (needPx && !px) px = { data: canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height).data, width: canvas.width, height: canvas.height };
  if (!canvas && !needPx) canvas = renderCanvas(src, p, s, null);
  if (!frame) src.close?.();
  return { px, canvas, exact, pure, w: p.tw, h: p.th, enlarged: p.dw > p.cw * 1.05 || p.dh > p.ch * 1.05 };
}
const pxCanvas = px => { const c = mkCanvas(px.width, px.height); c.getContext('2d').putImageData(new ImageData(px.data, px.width, px.height), 0, 0); return c; };
const toBlob = (c, type, q) => new Promise(r => c.toBlob(r, type, q));

// ---------- encoding ----------
async function encodeOnce(f, px, canvas, s, q, lossless) {
  if (f === 'jpg') { let c = canvas; if (!c) { c = mkCanvas(px.width, px.height); const x = c.getContext('2d'); x.fillStyle = s.jpgBg; x.fillRect(0, 0, c.width, c.height); x.drawImage(pxCanvas(px), 0, 0); } return toBlob(c, 'image/jpeg', q / 100); }
  if (f === 'png') {
    const cnum = lossless ? 0 : q;
    if (window.UPNG && window.pako) { try { return new Blob([UPNG.encode([px.data.slice().buffer], px.width, px.height, cnum)], { type: 'image/png' }); } catch {} }
    return toBlob(canvas || pxCanvas(px), 'image/png');
  }
  const ok = await startWorker();
  if (f === 'avif') {
    if (!ok) throw new Error('AVIF encoder could not start in this browser');
    return new Blob([await workerEncode('avif', px, { quality: Math.round(q * 0.7), speed: 6 })], { type: 'image/avif' });
  }
  const opts = lossless ? (s.effort === 'max' ? { lossless: 1, quality: 100, method: 6 } : { lossless: 1, quality: 75, method: 4 }) : { quality: q, method: 4, use_sharp_yuv: 1 };
  if (ok) return new Blob([await workerEncode('webp', px, opts)], { type: 'image/webp' });
  const b = await toBlob(canvas || pxCanvas(px), 'image/webp', lossless ? 1 : q / 100);
  if (!b || b.type !== 'image/webp') throw new Error("This browser can't create WebP files");
  if (lossless) warn("The lossless encoder couldn't start here, so WebP uses the browser's top quality (very close, not pixel-identical).");
  return b;
}

// ---------- animated GIF → animated WebP ----------
function riffChunks(u8) {
  const out = [], dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  for (let o = 12; o + 8 <= u8.length;) {
    const id = String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]), sz = dv.getUint32(o + 4, true);
    out.push({ id, data: u8.subarray(o + 8, o + 8 + sz) }); o += 8 + sz + (sz & 1);
  }
  return out;
}
function muxAnimatedWebp(frames, W, H) {
  const parts = [], u24 = (a, o, v) => { a[o] = v & 255; a[o + 1] = (v >> 8) & 255; a[o + 2] = (v >> 16) & 255; };
  const chunk = (id, data) => { const h = new Uint8Array(8); for (let i = 0; i < 4; i++) h[i] = id.charCodeAt(i); new DataView(h.buffer).setUint32(4, data.length, true); const pad = data.length & 1 ? [new Uint8Array(1)] : []; return [h, data, ...pad]; };
  const vp8x = new Uint8Array(10); vp8x[0] = 0x02 | 0x10; u24(vp8x, 4, W - 1); u24(vp8x, 7, H - 1);
  parts.push(...chunk('VP8X', vp8x));
  parts.push(...chunk('ANIM', new Uint8Array([0, 0, 0, 0, 0, 0])));
  for (const f of frames) {
    const inner = riffChunks(new Uint8Array(f.buf)).filter(c => c.id === 'ALPH' || c.id === 'VP8 ' || c.id === 'VP8L');
    const head = new Uint8Array(16); u24(head, 6, W - 1); u24(head, 9, H - 1); u24(head, 12, Math.max(10, Math.round(f.ms))); head[15] = 0x02;
    const body = [head]; for (const c of inner) body.push(...chunk(c.id, c.data));
    const len = body.reduce((t, b) => t + b.length, 0), merged = new Uint8Array(len); let o = 0; for (const b of body) { merged.set(b, o); o += b.length; }
    parts.push(...chunk('ANMF', merged));
  }
  const len = parts.reduce((t, b) => t + b.length, 0), riff = new Uint8Array(12);
  riff.set([82, 73, 70, 70]); new DataView(riff.buffer).setUint32(4, len + 4, true); riff.set([87, 69, 66, 80], 8);
  return new Blob([riff, ...parts], { type: 'image/webp' });
}
async function convertAnimated(it, s) {
  if (!('ImageDecoder' in window) || !(await startWorker())) return null;
  const decd = new ImageDecoder({ data: await it.file.arrayBuffer(), type: 'image/gif' });
  await decd.tracks.ready;
  const count = Math.min(decd.tracks.selectedTrack.frameCount, 300);
  if (count < 2) { decd.close(); return null; }
  const frames = []; let W = 0, H = 0;
  const lossless = s.wmode !== 'lossy';
  for (let i = 0; i < count; i++) {
    const { image } = await decd.decode({ frameIndex: i });
    const ms = (image.duration || 100000) / 1000;
    const c = mkCanvas(image.displayWidth, image.displayHeight); c.getContext('2d').drawImage(image, 0, 0); image.close();
    const r = await produce(it, s, { frame: c });
    W = r.w; H = r.h;
    frames.push({ buf: await workerEncode('webp', r.px, lossless ? { lossless: 1, quality: 50, method: 3 } : { quality: s.q, method: 4 }), ms });
    if (i % 5 === 0) status(`Animating ${it.name}: frame ${i + 1} of ${count}`);
  }
  decd.close(); status('');
  return { blob: muxAnimatedWebp(frames, W, H), w: W, h: H, frames: count };
}

// ---------- convert one item ----------
async function convert(it, s) {
  if (it.over) s = { ...s, ...it.over };
  const f = outFormat(it, s);
  let blob, note = '', visual = false, identical = null, w, h, anim = 0, pureImg = false, enlarged = false;
  if (f === 'webp' && s.keepAnim && isGif(it) && !s.target) {
    const a = await convertAnimated(it, s);
    if (a) { blob = a.blob; w = a.w; h = a.h; anim = a.frames; }
    else if (!('ImageDecoder' in window)) note = 'Animation kept only in Chrome, Edge and Firefox — first frame used';
  }
  if (!blob) {
    const r = await produce(it, s, { fill: f === 'jpg' ? s.jpgBg : null });
    const { px, canvas, exact } = r; w = r.w; h = r.h; pureImg = r.pure; enlarged = r.enlarged;
    let lossless = (f === 'webp' && s.fmt === 'webp' && s.wmode !== 'lossy') || (f === 'png' && (s.fmt === 'keep' || s.pmode === 'lossless'));
    if (s.target) {
      if (f === 'png') {
        blob = await encodeOnce('png', px, canvas, s, 0, true);
        for (const cn of [256, 128, 64, 32, 16]) { if (blob.size <= s.target) break; blob = await encodeOnce('png', px, canvas, s, cn, false); }
      } else {
        let lo = 5, hi = f === 'webp' && lossless ? 100 : s.q, best = null, smallest = null;
        for (let i = 0; i < 7 && lo <= hi; i++) {
          const mid = Math.round((lo + hi) / 2), b = await encodeOnce(f, px, canvas, s, mid, false);
          if (!smallest || b.size < smallest.size) smallest = b;
          if (b.size <= s.target) { best = b; lo = mid + 1; } else hi = mid - 1;
        }
        blob = best || smallest;
      }
      lossless = false;
      if (blob.size > s.target) note = 'Smallest possible — try a smaller size';
    } else if (f === 'webp' && s.fmt === 'webp' && s.wmode === 'smart') {
      let ll = null;
      if (!isJpgSrc(it)) ll = await encodeOnce('webp', px, canvas, s, 100, true);
      if (ll && ll.size < it.origSize) blob = ll;
      else {
        let hq = null;
        for (const q of [92, 88, 84]) { hq = await encodeOnce('webp', px, canvas, s, q, false); if (hq.size < it.origSize) break; }
        blob = ll && ll.size <= hq.size ? ll : hq;
      }
      lossless = blob === ll; visual = !lossless && pureImg;
    } else {
      blob = await encodeOnce(f, px, canvas, s, f === 'png' ? s.colors : s.q, lossless);
    }
    if (s.bgr !== 'off' && it.badMask) note = '⚠ Unclear cut-out: check this one';
    if (lossless && exact) {
      try { const back = glPixels(await createImageBitmap(blob, { premultiplyAlpha: 'none' })); identical = back ? sameVisible(px.data, back.data) : null; } catch {}
    }
  }
  if (it.url) URL.revokeObjectURL(it.url);
  Object.assign(it, { blob, url: URL.createObjectURL(blob), w, h, identical, visual, ext: EXT[f], note, anim, enlarged, pure: pureImg });
}

// ---------- PDF → images (pdf.js) ----------
async function pdfToItems(file) {
  await loadScript('lib/pdf.min.js');
  const lib = window.pdfjsLib; lib.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.min.js', location.href).href;
  const doc = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
  const n = Math.min(doc.numPages, 100), out = [], b = base(file.name);
  for (let i = 1; i <= n; i++) {
    status(`Reading ${file.name}: page ${i} of ${n}…`);
    const page = await doc.getPage(i), vp1 = page.getViewport({ scale: 1 });
    const scale = Math.min(300 / 72, 3508 / Math.max(vp1.width, vp1.height)) /* 300 dpi, up to A4 */, vp = page.getViewport({ scale });
    const c = mkCanvas(vp.width, vp.height), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: x, viewport: vp }).promise;
    const blob = await toBlob(c, 'image/png');
    out.push(Object.assign(new File([blob], `${b}-page-${i}.png`, { type: 'image/png' }), { pdfShare: Math.round(file.size / doc.numPages) }));
  }
  status(doc.numPages > 100 ? 'Only the first 100 pages were added.' : '');
  return out;
}

// ---------- Images → PDF ----------
async function buildPdf() {
  const s = settings(), q = +$('pq').value / 100, marginMm = +radio('margin'), mm = 72 / 25.4;
  const pages = [];
  for (const [i, it] of items.entries()) {
    status(`Building PDF… page ${i + 1} of ${items.length}`);
    const { canvas } = await produce(it, s, { fill: '#ffffff', needPx: false });
    pages.push({ jpg: new Uint8Array(await (await toBlob(canvas, 'image/jpeg', q)).arrayBuffer()), w: canvas.width, h: canvas.height });
  }
  status('');
  return writePdf(pages.map(pg => {
    const m = marginMm * mm; let PW, PH;
    if ($('psize').value === 'fit') { PW = pg.w * 0.75 + 2 * m; PH = pg.h * 0.75 + 2 * m; }
    else {
      [PW, PH] = $('psize').value === 'letter' ? [612, 792] : [595.28, 841.89];
      const o = $('porient').value; if (o === 'l' || (o === 'auto' && pg.w > pg.h)) [PW, PH] = [PH, PW];
    }
    const k = Math.min((PW - 2 * m) / pg.w, (PH - 2 * m) / pg.h), dw = pg.w * k, dh = pg.h * k;
    return { ...pg, PW, PH, dw, dh, x: (PW - dw) / 2, y: (PH - dh) / 2 };
  }));
}
// Minimal PDF writer: one JPEG per page. pages: [{ jpg, w, h, PW, PH, x, y, dw, dh }] (points)
function writePdf(pages) {
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const push = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const objStart = n => { offs[n] = len; push(`${n} 0 obj\n`); };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const n = pages.length, pageIds = pages.map((_, i) => 3 + i * 3);
  objStart(1); push('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objStart(2); push(`<< /Type /Pages /Kids [${pageIds.map(id => id + ' 0 R').join(' ')}] /Count ${n} >>\nendobj\n`);
  pages.forEach((pg, i) => {
    const id = pageIds[i], f = v => v.toFixed(2);
    const content = `q ${f(pg.dw)} 0 0 ${f(pg.dh)} ${f(pg.x)} ${f(pg.y)} cm /Im0 Do Q`;
    objStart(id); push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(pg.PW)} ${f(pg.PH)}] /Resources << /XObject << /Im0 ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>\nendobj\n`);
    objStart(id + 1); push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`);
    objStart(id + 2); push(`<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpg.length} >>\nstream\n`); push(pg.jpg); push('\nendstream\nendobj\n');
  });
  const total = 3 + n * 3, xref = len;
  let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
  for (let i = 1; i < total; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
  push(x + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}

// ---------- favicon pack ----------
const FAV = [16, 32, 48, 180, 192, 512];
let favSrcCanvas = null;
async function favSource() {
  const it = items.find(i => String(i.id) === $('favSrc').value) || items[0];
  if (!it) return null;
  const { canvas } = await produce(it, { ...settings(), rw: 0, rh: 0, pct: 100 }, { noResize: true, needPx: false });
  return canvas;
}
function favIcon(src, size, forceBg) {
  const c = mkCanvas(size, size), x = c.getContext('2d');
  const pad = +$('favPad').value / 100, rad = +$('favRad').value / 100, clear = $('favClear').checked && !forceBg;
  if (rad) { const r = size * rad; x.beginPath(); x.roundRect(0, 0, size, size, r); x.clip(); }
  if (!clear) { x.fillStyle = $('favBg').value; x.fillRect(0, 0, size, size); }
  const [w, h] = dims(src), inner = size * (1 - 2 * pad), k = Math.min(inner / w, inner / h);
  x.imageSmoothingQuality = 'high';
  let s = src, sw = w, sh = h;
  const target = w * k;
  while (sw / 2.2 > target && sw > 4) { const t = mkCanvas(sw / 2, sh / 2); const tx = t.getContext('2d'); tx.imageSmoothingQuality = 'high'; tx.drawImage(s, 0, 0, t.width, t.height); s = t; sw = t.width; sh = t.height; }
  x.drawImage(s, (size - w * k) / 2, (size - h * k) / 2, w * k, h * k);
  return c;
}
function favCode() {
  return `<link rel="icon" href="/favicon.ico" sizes="48x48">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">`;
}
async function renderFavPreview() {
  const sel = $('favSrc'), cur = sel.value;
  sel.innerHTML = items.length ? items.map(i => `<option value="${i.id}">${esc(i.name)}</option>`).join('') : '<option value="">Add an image first</option>';
  if (items.some(i => String(i.id) === cur)) sel.value = cur;
  $('favCode').textContent = favCode();
  const box = $('favPrev'); box.innerHTML = '';
  if (!items.length) return;
  try { favSrcCanvas = await favSource(); } catch { return; }
  for (const sz of [16, 32, 48, 180]) {
    const f = document.createElement('figure'), c = favIcon(favSrcCanvas, sz, sz === 180), show = Math.min(sz, 64);
    c.style.width = c.style.height = show + 'px'; f.append(c, document.createTextNode(sz + 'px')); box.append(f);
  }
}
async function buildIco(src) {
  const pngs = [];
  for (const sz of [16, 32, 48]) pngs.push({ sz, data: new Uint8Array(await (await toBlob(favIcon(src, sz), 'image/png')).arrayBuffer()) });
  const head = new Uint8Array(6 + 16 * pngs.length), dv = new DataView(head.buffer);
  dv.setUint16(2, 1, true); dv.setUint16(4, pngs.length, true);
  let off = head.length;
  pngs.forEach((p, i) => { const o = 6 + i * 16; head[o] = p.sz; head[o + 1] = p.sz; dv.setUint16(o + 4, 1, true); dv.setUint16(o + 6, 32, true); dv.setUint32(o + 8, p.data.length, true); dv.setUint32(o + 12, off, true); off += p.data.length; });
  return new Blob([head, ...pngs.map(p => p.data)], { type: 'image/x-icon' });
}
async function buildFaviconZip() {
  if (!window.JSZip) throw new Error('ZIP library did not load');
  const src = await favSource(); if (!src) throw new Error('Add an image first');
  const zip = new JSZip(), png = async (sz, bg) => toBlob(favIcon(src, sz, bg), 'image/png');
  zip.file('favicon.ico', await buildIco(src));
  zip.file('favicon-16x16.png', await png(16)); zip.file('favicon-32x32.png', await png(32));
  zip.file('apple-touch-icon.png', await png(180, true));
  zip.file('android-chrome-192x192.png', await png(192)); zip.file('android-chrome-512x512.png', await png(512));
  const name = $('favName').value || 'My website';
  zip.file('site.webmanifest', JSON.stringify({ name, short_name: name.slice(0, 12), icons: [{ src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' }, { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' }], theme_color: $('favBg').value, background_color: '#ffffff', display: 'standalone' }, null, 2));
  zip.file('add-to-head.html', favCode() + '\n');
  return zip.generateAsync({ type: 'blob' });
}

// ---------- metadata (EXIF) ----------
function parseTiff(dv, start) {
  const le = dv.getUint16(start) === 0x4949, u16 = o => dv.getUint16(start + o, le), u32 = o => dv.getUint32(start + o, le);
  const out = {};
  const readIfd = (off, tags) => {
    if (!off || start + off + 2 > dv.byteLength) return {};
    const n = u16(off), r = {};
    for (let i = 0; i < n; i++) {
      const e = off + 2 + i * 12; if (start + e + 12 > dv.byteLength) break;
      const tag = u16(e), type = u16(e + 2), cnt = u32(e + 4), voff = cnt * ([0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8][type] || 1) > 4 ? u32(e + 8) : e + 8;
      if (!(tag in tags)) continue;
      try {
        if (type === 2) { let t = ''; for (let k = 0; k < cnt - 1; k++) t += String.fromCharCode(dv.getUint8(start + voff + k)); r[tags[tag]] = t.trim(); }
        else if (type === 3) r[tags[tag]] = u16(voff);
        else if (type === 4) r[tags[tag]] = u32(voff);
        else if (type === 5) { const v = []; for (let k = 0; k < cnt; k++) v.push(u32(voff + k * 8) / (u32(voff + k * 8 + 4) || 1)); r[tags[tag]] = v; }
      } catch {}
    }
    return r;
  };
  const ifd0 = readIfd(u32(4), { 0x010f: 'Make', 0x0110: 'Model', 0x0112: 'Orientation', 0x0131: 'Software', 0x0132: 'Modified', 0x013b: 'Artist', 0x8298: 'Copyright', 0x8769: 'exif', 0x8825: 'gps' });
  Object.assign(out, ifd0);
  if (ifd0.exif) Object.assign(out, readIfd(ifd0.exif, { 0x9003: 'Taken', 0x829a: 'Exposure', 0x829d: 'F-number', 0x8827: 'ISO', 0x920a: 'Focal length', 0xa434: 'Lens' }));
  if (ifd0.gps) {
    const g = readIfd(ifd0.gps, { 1: 'latRef', 2: 'lat', 3: 'lonRef', 4: 'lon' });
    if (g.lat && g.lon) { const dms = a => a[0] + a[1] / 60 + a[2] / 3600; out.GPS = `${(dms(g.lat) * (g.latRef === 'S' ? -1 : 1)).toFixed(5)}, ${(dms(g.lon) * (g.lonRef === 'W' ? -1 : 1)).toFixed(5)}`; }
  }
  delete out.exif; delete out.gps;
  return out;
}
async function readMeta(file) {
  const buf = await file.slice(0, 512 * 1024).arrayBuffer(), dv = new DataView(buf), u8 = new Uint8Array(buf);
  try {
    if (dv.getUint16(0) === 0xffd8) {
      for (let o = 2; o + 4 < dv.byteLength;) {
        if (dv.getUint8(o) !== 0xff) break;
        const m = dv.getUint8(o + 1), len = dv.getUint16(o + 2);
        if (m === 0xe1 && String.fromCharCode(...u8.subarray(o + 4, o + 8)) === 'Exif') return parseTiff(dv, o + 10);
        if (m === 0xda) break; o += 2 + len;
      }
    } else if (String.fromCharCode(...u8.subarray(8, 12)) === 'WEBP') {
      for (const c of riffChunks(u8)) if (c.id === 'EXIF') { const off = c.data.byteOffset + (String.fromCharCode(...c.data.subarray(0, 4)) === 'Exif' ? 6 : 0); return parseTiff(dv, off); }
    } else if (u8[1] === 0x50 && u8[2] === 0x4e && u8[3] === 0x47) {
      for (let o = 8; o + 8 < dv.byteLength;) { const len = dv.getUint32(o), id = String.fromCharCode(...u8.subarray(o + 4, o + 8)); if (id === 'eXIf') return parseTiff(dv, o + 8); if (id === 'IEND') break; o += 12 + len; }
    }
  } catch {}
  return {};
}
async function openInfo(it) {
  const meta = await readMeta(it.file), kv = $('infoKv');
  let w = '?', h = '?'; try { const s = await decodeItem(it); [w, h] = dims(s); s.close?.(); } catch {}
  const rows = [['File', it.name], ['Type', it.type || '—'], ['Size', fmt(it.origSize)], ['Dimensions', `${w} × ${h}`]];
  const nice = { Make: 'Camera make', Model: 'Camera', Lens: 'Lens', Taken: 'Taken', Modified: 'Modified', Software: 'Software', Artist: 'Artist', Copyright: 'Copyright', GPS: 'GPS location', ISO: 'ISO', 'F-number': 'Aperture', Exposure: 'Exposure', 'Focal length': 'Focal length', Orientation: 'Orientation' };
  for (const [k, l] of Object.entries(nice)) if (meta[k] != null && meta[k] !== '') {
    let v = meta[k];
    if (Array.isArray(v)) v = v.map(n => +n.toFixed(3)).join(', ');
    if (k === 'Exposure') v = meta[k] < 1 ? '1/' + Math.round(1 / meta[k]) + ' s' : meta[k] + ' s';
    if (k === 'F-number') v = 'f/' + (+meta[k]).toFixed(1);
    if (k === 'Focal length') v = (+meta[k]).toFixed(0) + ' mm';
    rows.push([l, String(v)]);
  }
  kv.innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  const n = Object.keys(meta).length;
  $('infoNote').textContent = n ? (meta.GPS ? '⚠ This photo contains its GPS location. ' : '') + 'Convertly removes all of this metadata from the files it makes.' : 'No camera or location metadata found in this file. Files Convertly makes never contain metadata.';
  $('infoTitle').textContent = 'File info';
  openDlg('infoDlg');
}

// ---------- AI names & alt text ----------
function syncAi() {
  const b = $('aiBtn');
  if (!sample) { b.disabled = true; $('aiStatus').textContent = 'AI naming works when Convertly is opened inside the Claude app.'; return; }
  b.disabled = !items.length;
}
let aiCtl = null;
async function aiNames() {
  if (!sample || !items.length) return;
  if (aiCtl) { aiCtl.abort(); return; }
  const lim = await sample.limits().catch(() => null);
  if (!lim?.images) { $('aiStatus').textContent = 'This view cannot send images to Claude.'; return; }
  const per = Math.max(1, Math.min(lim.images.maxCount || 5, 8)), ctx = $('aiCtx').value.trim().slice(0, 300);
  aiCtl = new AbortController();
  $('aiBtn').lastChild.textContent = 'Stop';
  try {
    for (let i = 0; i < items.length; i += per) {
      const batch = items.slice(i, i + per);
      $('aiStatus').textContent = `Claude is looking at images ${i + 1}–${i + batch.length} of ${items.length}…`;
      const imgs = [];
      for (const it of batch) {
        const src = await decodeItem(it), [w, h] = dims(src), k = Math.min(1, 1000 / Math.max(w, h)), c = mkCanvas(w * k, h * k), x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0, c.width, c.height); src.close?.();
        imgs.push(await toBlob(c, 'image/jpeg', 0.85));
      }
      const prompt = `You are an SEO assistant. ${batch.length} image(s) are attached, in order. ${ctx ? 'Context from the website owner: "' + ctx + '". ' : ''}For each image, write:\n- "name": a short, descriptive, keyword-rich file name in lowercase words joined by hyphens, 3 to 7 words, no file extension, no numbers unless meaningful, no brand names unless given in the context.\n- "alt": alt text for the image, one plain sentence under 125 characters, describing what is shown for someone who cannot see it, naturally including the main keyword. Do not start with "Image of" or "Picture of".\nReply with only a JSON array of ${batch.length} objects in the same order, like [{"name":"brass-diya-on-pooja-thali","alt":"Lit brass diya placed on a decorated pooja thali with flowers"}].`;
      const res = await sample.json(prompt, { images: imgs, signal: aiCtl.signal, modelTier: 'default' });
      if (Array.isArray(res)) res.forEach((r, k) => { const it = batch[k]; if (!it || !r) return; if (r.name) it.aiName = cleanName(String(r.name).toLowerCase()).slice(0, 80); if (r.alt) it.alt = String(r.alt).slice(0, 200); });
      render();
    }
    $('aiStatus').textContent = `Done — ${items.filter(i => i.aiName).length} names and alt texts suggested. Edit any of them below.`;
    $('useAi').checked = true; saveSettings();
  } catch (e) {
    const m = { cancelled: 'Stopped.', not_granted: 'Claude access was not allowed for this page.', rate_limited: 'Too many requests — try again in a minute.', invalid_json: 'Claude replied in an unexpected format — try again.', image_rejected: 'One of the images could not be sent.', refused: 'Claude declined these images.' }[e?.code] || 'Something went wrong — try again.';
    $('aiStatus').textContent = m;
    if (e?.code === 'not_granted' || e?.code === 'sampling_disabled') { sample = null; syncAi(); }
  } finally {
    aiCtl = null; $('aiBtn').lastChild.textContent = 'Suggest names & alt text with AI';
  }
}

// ---------- list rendering ----------
function render() {
  const pdf = tab === 'pdf', seo = tab === 'seo', fav = tab === 'favicon', s = settings();
  $('empty').style.display = items.length ? 'none' : 'block';
  $('stats').hidden = pdf || fav;
  $('listTitle').textContent = pdf ? 'Pages' : seo ? 'File names & alt text' : 'Your files';
  $('zipLbl').textContent = pdf ? `Create PDF (${items.length} page${items.length === 1 ? '' : 's'})` : fav ? 'Download favicon pack (.zip)' : 'Download all (.zip)';
  $('list').innerHTML = items.map((it, i) => {
    const thumb = `<img class="th" src="${it.url && !pdf && !fav ? it.url : it.srcUrl}" alt="">`;
    const more = `<button class="icon" data-menu="${it.id}" aria-label="More actions for ${esc(it.name)}" title="More">${ICON.more}</button>`;
    const rmB = `<button class="icon" data-rm="${it.id}" aria-label="Remove ${esc(it.name)}" title="Remove">${ICON.x}</button>`;
    if (pdf) return `<li>${thumb}<div><div class="pg">Page ${i + 1}</div><div class="name">${esc(it.name)}</div></div>
      <div class="acts"><button class="icon" data-mv="${it.id}" data-d="-1" aria-label="Move up" ${i ? '' : 'disabled'}>${ICON.up}</button><button class="icon" data-mv="${it.id}" data-d="1" aria-label="Move down" ${i < items.length - 1 ? '' : 'disabled'}>${ICON.down}</button><button class="icon" data-crop="${it.id}" aria-label="Crop" title="Crop &amp; rotate">${ICON.crop}</button>${rmB}</div></li>`;
    if (fav) return `<li>${thumb}<div><div class="name">${esc(it.name)}</div><div class="meta">${String(it.id) === $('favSrc').value || (!$('favSrc').value && !i) ? '<span class="tag same">Used for the favicon</span>' : `<button class="text" data-fav="${it.id}" style="min-height:32px;padding:0">Use for favicon</button>`}</div></div><div class="acts">${rmB}</div></li>`;
    if (seo) return `<li>${thumb}<div class="seo">
        <input type="text" data-name="${it.id}" value="${esc(stem(it, i, s))}" aria-label="File name for ${esc(it.name)}" spellcheck="false">
        <textarea data-alt="${it.id}" rows="2" placeholder="Alt text — describe the image" aria-label="Alt text for ${esc(it.name)}">${esc(it.alt || '')}</textarea>
        <div class="meta"><span>.${esc(it.ext || '')}</span>${it.aiName ? '<span class="tag same">AI</span>' : ''}${it.customName ? '<button class="text" data-unname="' + it.id + '" style="min-height:28px;padding:0">Reset name</button>' : ''}</div></div>
        <div class="acts"><button class="icon" data-info="${it.id}" aria-label="File info" title="File info">${ICON.info}</button></div></li>`;
    if (!it.blob) return `<li><div class="ph"></div><div><div class="name">${esc(it.name)}</div><div class="meta">${it.err ? esc(it.err) : 'Working…'}</div></div><div class="acts">${rmB}</div></li>`;
    const ratio = it.blob.size / it.origSize, pct = Math.round((1 - ratio) * 100);
    return `<li>${thumb}
      <div><div class="name">${esc(outName(it, i, s))}</div>
        <div class="meta"><code>${it.w}×${it.h}</code><span>${fmt(it.origSize)} → <b style="color:var(--ink);font-weight:500">${fmt(it.blob.size)}</b></span><span class="tag ${pct < 0 ? 'up' : ''}">${pct >= 0 ? '−' + pct + '%' : '+' + (-pct) + '% larger'}</span>${it.enlarged ? '<span class="tag up">Enlarged, may look soft</span>' : ''}${it.identical && !it.fromPdf ? '<span class="tag same">✓ Identical pixels</span>' : it.visual ? '<span class="tag same">✓ Looks identical</span>' : ''}${it.anim ? `<span class="tag same">▶ ${it.anim} frames</span>` : ''}${it.edit ? '<span class="tag same">Custom crop</span>' : ''}${it.over ? `<span class="tag same">Own setting: ${esc(it.over.fmt.toUpperCase())}</span>` : ''}${it.note ? `<span>${esc(it.note)}</span>` : ''}${pct < 0 && !it.note && it.pure ? '<span>Photo? Try “Smallest file”, JPG or AVIF</span>' : ''}${!it.pure && !it.anim ? '<span class="tag same">Edited</span>' : ''}</div>
        <div class="track" title="Output size vs original"><i style="width:${Math.min(100, ratio * 100).toFixed(1)}%"></i></div>
      </div>
      <div class="acts"><button class="dl" data-dl="${it.id}">${ICON.dl}Download</button><button class="icon" data-cmp="${it.id}" aria-label="Compare before and after" title="Compare">${ICON.cmp}</button>${more}</div>
    </li>`;
  }).join('');
  const done = items.filter(i => i.blob);
  const o = done.reduce((t, i) => t + i.origSize, 0), n = done.reduce((t, i) => t + i.blob.size, 0), bigger = done.length && n > o;
  $('tCount').textContent = items.length;
  $('tSize').textContent = done.length ? fmt(o) + ' → ' + fmt(n) : '—';
  $('savedBox').classList.toggle('bad', !!bigger);
  $('savedLbl').textContent = bigger ? 'Size change' : 'Space saved';
  $('tSaved').textContent = !done.length ? '—' : bigger ? '+' + fmt(n - o) + ' · +' + Math.round((n / o - 1) * 100) + '%' : fmt(o - n) + ' · ' + Math.round((1 - n / o) * 100) + '%';
  $('zipAll').disabled = pdf || fav || seo ? !items.length || (seo && !done.length) : !done.length;
  if (seo) $('zipLbl').textContent = 'Download all with these names';
  $('clear').disabled = !items.length;
  const bar = $('mbar'); bar.classList.toggle('on', items.length > 0); document.body.classList.toggle('has-bar', items.length > 0);
  $('mTxt').textContent = pdf ? `${items.length} page${items.length === 1 ? '' : 's'}` : fav ? 'Favicon pack' : `${done.length} of ${items.length} ready`;
  $('mSub').textContent = pdf ? 'Ready to make a PDF' : fav ? '6 icons + manifest' : done.length ? $('tSaved').textContent : 'Working…';
  $('mBtn').textContent = pdf ? 'Create PDF' : fav ? 'Download pack' : done.length > 1 ? 'Download all' : 'Download';
  $('mBtn').disabled = $('zipAll').disabled;
  syncAi();
}

// ---------- queue ----------
let gen = 0, queue = Promise.resolve();
const converting = () => tab === 'convert' || tab === 'resize' || tab === 'edit' || tab === 'seo';
async function runAll(list, my) {
  for (const it of list) {
    if (my !== gen || !converting()) return;
    if (!items.includes(it) || it.blob) continue;
    try { await convert(it, settings()); it.err = null; } catch (e) { it.err = e.message || 'Could not convert'; console.error(e); }
    if (my !== gen) return;
    render();
  }
  status('');
}
const enqueue = list => { const my = gen; queue = queue.then(() => runAll(list, my)); };
function reconvertAll() { gen++; items.forEach(i => { i.blob = null; }); queue = Promise.resolve(); render(); if (converting()) enqueue(items.slice()); }
let timer;
function onSetting(e) {
  syncUI(); saveSettings();
  const id = e?.target?.id || '';
  if (/^(vid|cpdf|pm(Make|Comp)|pattern|startN|useAi|aiCtx|pq|pname|psize|porient|m0|m10|m20|fav)/.test(id)) { render(); if (tab === 'favicon') schedFav(); return; }
  clearTimeout(timer);
  timer = setTimeout(() => { if (items.length) reconvertAll(); if (tab === 'edit') schedPreview(); if (tab === 'favicon') schedFav(); }, 300);
  if (tab === 'edit') schedPreview();
}
let favT; const schedFav = () => { clearTimeout(favT); favT = setTimeout(renderFavPreview, 150); };

async function addFiles(files) {
  const list = [...files];
  if (!list.length) return;
  const fresh = [];
  for (const f of list) {
    if (/^video\//.test(f.type || '') || /\.(mp4|mov|webm|m4v|mkv)$/i.test(f.name)) { location.hash = 'video'; window.CVX?.setVideo(f); continue; }
    if (window.CVX?.take(f, tab)) continue;
    if (isPdf(f)) { try { for (const p of await pdfToItems(f)) fresh.push(p); } catch (e) { toast('Could not read ' + f.name); console.error(e); } continue; }
    if ((f.type || '').startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp|svg|avif|ico|tiff?|hei[cf])$/i.test(f.name)) fresh.push(f);
  }
  if (!fresh.length) { if (!list.some(f => /^video\//.test(f.type || '') || isPdf(f) || isGif({ type: f.type, name: f.name }))) status('Please add images, PDFs or videos.'); return; }
  status('');
  const its = fresh.map(f => ({ id: ++uid, file: f, name: f.name, type: f.type, origSize: f.pdfShare || f.size, fromPdf: !!f.pdfShare, srcUrl: URL.createObjectURL(f) }));
  items.push(...its); render(); syncUI();
  if (converting()) enqueue(its);
  if (tab === 'edit') schedPreview();
  if (tab === 'favicon') schedFav();
}

// ---------- tabs ----------
const TABS = ['convert', 'resize', 'edit', 'seo', 'pdf', 'favicon', 'video'];
function setTab(t) {
  const [main, sub] = String(t || '').split('/'); t = main;
  if (!TABS.includes(t)) t = 'convert';
  tab = t;
  document.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== t; });
  document.querySelectorAll('.tabs a').forEach(a => a.setAttribute('aria-selected', a.id === 't-' + t));
  syncUI(); render(); window.CVX?.solo(); if (t === 'pdf') window.PDFUI?.open(sub); else window.PDFUI?.layout();
  if (converting()) { gen++; queue = Promise.resolve(); enqueue(items.filter(i => !i.blob)); }
  if (t === 'edit') schedPreview();
  if (t === 'favicon') renderFavPreview();
}
addEventListener('hashchange', () => setTab(location.hash.slice(1)));

// ---------- live edit preview ----------
let pvT = null, pvBusy = false;
function schedPreview() { clearTimeout(pvT); pvT = setTimeout(drawPreview, 120); }
async function drawPreview() {
  const it = items[0], cv = $('pvCanvas');
  $('pvEmpty').hidden = !!it; cv.hidden = !it;
  if (!it || pvBusy) return;
  pvBusy = true;
  try {
    const s = settings();
    const { canvas } = await produce(it, { ...s, rw: 0, rh: 0, pct: 100 }, { noResize: true, maxSrc: 640, needPx: false });
    cv.width = canvas.width; cv.height = canvas.height; cv.getContext('2d').drawImage(canvas, 0, 0);
  } catch (e) { console.error(e); $('pvEmpty').hidden = false; $('pvEmpty').textContent = 'Preview unavailable: ' + (e.message || e); }
  finally { pvBusy = false; }
}

// ---------- dialogs ----------
let lastFocus = null;
function openDlg(id) { lastFocus = document.activeElement; $(id).hidden = false; $(id).querySelector('.pri')?.focus(); }
function closeDlg(id) { $(id).hidden = true; lastFocus?.focus?.(); }
document.querySelectorAll('.dlg').forEach(d => d.addEventListener('keydown', e => { if (e.key === 'Escape') { if (d.id === 'cropDlg') closeCrop(); else closeDlg(d.id); } }));
$('infoClose').addEventListener('click', () => closeDlg('infoDlg'));

// compare
function openCompare(it) {
  if (!it?.blob) return;
  $('cmpA').src = it.srcUrl; $('cmpB').src = it.url;
  $('cmpInfo').textContent = `${fmt(it.origSize)} → ${fmt(it.blob.size)}`;
  $('cmpTitle').textContent = 'Compare · ' + outName(it, items.indexOf(it), settings());
  setCmp(50); $('cmpDlg').classList.remove('cmpzoom'); $('cmpZoom').textContent = 'Zoom 100%';
  openDlg('cmpDlg');
}
function setCmp(v) { v = Math.max(0, Math.min(100, v)); $('cmp').style.setProperty('--x', v + '%'); $('cmpRange').value = v; }
$('cmpRange').addEventListener('input', e => setCmp(+e.target.value));
let cmpDrag = false;
$('cmp').addEventListener('pointerdown', e => { cmpDrag = true; $('cmp').setPointerCapture(e.pointerId); moveCmp(e); });
$('cmp').addEventListener('pointermove', e => { if (cmpDrag) moveCmp(e); });
$('cmp').addEventListener('pointerup', () => { cmpDrag = false; });
function moveCmp(e) { const r = $('cmp').getBoundingClientRect(); setCmp((e.clientX - r.left) / r.width * 100); }
$('cmpZoom').addEventListener('click', () => { const z = $('cmpDlg').classList.toggle('cmpzoom'); $('cmpZoom').textContent = z ? 'Fit to screen' : 'Zoom 100%'; });
$('cmpClose').addEventListener('click', () => closeDlg('cmpDlg'));

// base64
let b64Data = '', b64It = null;
async function openB64(it) {
  if (!it?.blob) return;
  b64It = it;
  const buf = new Uint8Array(await it.blob.arrayBuffer()); let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  b64Data = btoa(bin);
  $('b64Info').textContent = fmt(b64Data.length) + ' of text';
  $('b64Warn').textContent = it.blob.size > 100 * 1024 ? 'Large images are better as normal files — Base64 is ~33% bigger.' : '';
  syncB64(); openDlg('b64Dlg');
}
function syncB64() {
  if (!b64It) return;
  const mime = b64It.blob.type || 'image/' + b64It.ext, uri = `data:${mime};base64,${b64Data}`;
  $('b64Txt').value = { uri, img: `<img src="${uri}" alt="${(b64It.alt || '').replace(/"/g, '&quot;')}" width="${b64It.w}" height="${b64It.h}">`, css: `background-image: url("${uri}");`, raw: b64Data }[radio('b64f')];
}
document.querySelectorAll('input[name=b64f]').forEach(r => r.addEventListener('change', syncB64));
$('b64Copy').addEventListener('click', async () => { if (await copyText($('b64Txt').value)) toast('Copied to clipboard'); else { $('b64Txt').select(); toast('Press Ctrl+C / ⌘C to copy'); } });
$('b64Close').addEventListener('click', () => closeDlg('b64Dlg'));

// row menu
let menuEl = null;
function closeMenu() { menuEl?.remove(); menuEl = null; }
function openMenu(btn, it) {
  closeMenu();
  const m = document.createElement('div'); m.className = 'menu'; m.setAttribute('role', 'menu');
  const acts = [['Compare before / after', () => openCompare(it)], ['Crop & rotate', () => openCrop(it)], ['Format for this file…', () => window.CVX?.openOverride(it)], ['File info & metadata', () => openInfo(it)], ['Copy as Base64', () => openB64(it)], ['Remove', () => removeItem(it), 'del']];
  for (const [l, fn, cls] of acts) { const b = document.createElement('button'); b.textContent = l; b.setAttribute('role', 'menuitem'); if (cls) b.className = cls; b.addEventListener('click', () => { closeMenu(); fn(); }); m.append(b); }
  document.body.append(m); menuEl = m; menuY = scrollY;
  const r = btn.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight;
  m.style.left = Math.max(8, Math.min(innerWidth - mw - 8, r.right - mw)) + 'px';
  m.style.top = (r.bottom + mh + 8 > innerHeight ? Math.max(8, r.top - mh - 4) : r.bottom + 4) + 'px';
  m.querySelector('button').focus();
}
document.addEventListener('pointerdown', e => { if (menuEl && !menuEl.contains(e.target) && !e.target.closest('[data-menu]')) closeMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
let menuY = 0;
addEventListener('scroll', () => { if (menuEl && Math.abs(scrollY - menuY) > 40) closeMenu(); }, { passive: true });

function removeItem(it) {
  const k = items.indexOf(it); if (k < 0) return;
  it.url && URL.revokeObjectURL(it.url); URL.revokeObjectURL(it.srcUrl); items.splice(k, 1);
  render(); if (tab === 'edit' && k === 0) schedPreview(); if (tab === 'favicon') schedFav();
}

// ---------- events ----------
const drop = $('drop'), fileIn = $('file');
drop.addEventListener('click', () => fileIn.click());
drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileIn.click(); } });
fileIn.addEventListener('change', () => { addFiles(fileIn.files); fileIn.value = ''; });
['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', e => addFiles(e.dataTransfer.files));
document.addEventListener('paste', e => { if (e.target.closest?.('input,textarea')) return; const f = [...(e.clipboardData?.files || [])]; if (f.length) addFiles(f); });

document.querySelectorAll('.set input, .set select').forEach(el => {
  if (el.type === 'file') return;
  el.addEventListener(el.type === 'range' || el.type === 'number' || el.type === 'color' || el.type === 'text' ? 'input' : 'change', onSetting);
});
$('presets').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('quality').value = b.dataset.q; onSetting({ target: $('quality') }); });
$('sizePresets').innerHTML = SIZE_PRESETS.map(p => `<button data-k="${p.k}">${esc(p.l)} <small>${esc(p.d)}</small></button>`).join('') + '<button data-k="none">Original size</button>';
$('sizePresets').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const p = SIZE_PRESETS.find(x => x.k === b.dataset.k);
  $('rw').value = p ? p.w || '' : ''; $('rh').value = p ? p.h || '' : ''; $('pct').value = 100;
  if (p) { $({ contain: 'fitContain', cover: 'fitCover', pad: 'fitPad', stretch: 'fitStretch' }[p.fit]).checked = true; if (p.pad) { $('padBg').value = p.pad; $('padClear').checked = false; } }
  $('noUp').checked = p?.k !== 'amazon'; // Amazon wants the full size; other presets never enlarge
  onSetting({ target: $('rw') });
  toast(p ? `${p.l}: ${p.d}` : 'Original size');
});
$('patternChips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('pattern').value = b.dataset.p; items.forEach(i => { i.customName = null; }); $('useAi').checked = false; onSetting({ target: $('pattern') }); });
$('resetCrops').addEventListener('click', () => { items.forEach(i => { i.edit = null; }); onSetting(); render(); });
$('resetAdj').addEventListener('click', () => { for (const k of ['bright', 'contrast', 'satur', 'sharp']) $(k).value = 0; onSetting(); });
$('wmPick').addEventListener('click', () => $('wmFile').click());
$('wmFile').addEventListener('change', async () => {
  const f = $('wmFile').files[0]; if (!f) return;
  try { wmImage = await decode(f, f.name); $('wmName').textContent = f.name; onSetting(); } catch { toast("Couldn't open that logo"); }
});
$('aiBtn').addEventListener('click', aiNames);
$('copyHtml').addEventListener('click', async () => {
  const s = settings();
  const html = items.map((it, i) => `<img src="${esc(outName(it, i, s))}" alt="${esc(it.alt || '')}" width="${it.w || ''}" height="${it.h || ''}" loading="lazy">`).join('\n');
  if (!html) { toast('Add images first'); return; }
  if (await copyText(html)) toast(`Copied ${items.length} <img> tag${items.length === 1 ? '' : 's'}`); else toast('Copy was blocked by the browser');
});
$('favCopy').addEventListener('click', async () => { if (await copyText(favCode())) toast('Copied'); });
$('favSrc').addEventListener('change', () => { schedFav(); render(); });

$('list').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const find = id => items.find(i => String(i.id) === String(id));
  if (b.dataset.dl) { const it = find(b.dataset.dl); if (it?.blob) await save(outName(it, items.indexOf(it), settings()), it.blob); }
  if (b.dataset.rm) removeItem(find(b.dataset.rm));
  if (b.dataset.mv) { const k = items.indexOf(find(b.dataset.mv)), j = k + +b.dataset.d; if (k > -1 && j >= 0 && j < items.length) { [items[k], items[j]] = [items[j], items[k]]; render(); } }
  if (b.dataset.crop) openCrop(find(b.dataset.crop));
  if (b.dataset.cmp) openCompare(find(b.dataset.cmp));
  if (b.dataset.menu) openMenu(b, find(b.dataset.menu));
  if (b.dataset.info) openInfo(find(b.dataset.info));
  if (b.dataset.fav) { $('favSrc').value = b.dataset.fav; schedFav(); render(); }
  if (b.dataset.unname) { const it = find(b.dataset.unname); it.customName = null; render(); }
});
$('list').addEventListener('input', e => {
  const t = e.target, find = id => items.find(i => String(i.id) === String(id));
  if (t.dataset.name) { const it = find(t.dataset.name); if (it) it.customName = t.value; }
  if (t.dataset.alt) { const it = find(t.dataset.alt); if (it) it.alt = t.value; }
});
$('list').addEventListener('change', e => { if (e.target.dataset.name) render(); });

$('zipAll').addEventListener('click', async () => {
  const btn = $('zipAll');
  if (tab === 'pdf') {
    btn.disabled = true;
    try { const pdf = await buildPdf(); let n = $('pname').value.trim() || 'images.pdf'; if (!/\.pdf$/i.test(n)) n += '.pdf'; status(`PDF ready · ${fmt(pdf.size)}`); await save(n, pdf); }
    catch (err) { status('Could not build the PDF: ' + (err.message || err)); }
    finally { btn.disabled = !items.length; }
    return;
  }
  if (tab === 'favicon') {
    btn.disabled = true;
    try { status('Building favicon pack…'); const z = await buildFaviconZip(); status(''); await save('favicon-pack.zip', z); }
    catch (err) { status('Could not build the favicons: ' + (err.message || err)); }
    finally { btn.disabled = !items.length; }
    return;
  }
  const s = settings(), done = items.filter(i => i.blob);
  if (done.length === 1) { await save(outName(done[0], items.indexOf(done[0]), s), done[0].blob); return; }
  if (!window.JSZip) { status('ZIP library did not load — download files one by one.'); return; }
  status('Building ZIP…');
  const zip = new JSZip(), used = {};
  done.forEach(it => { let n = outName(it, items.indexOf(it), s); if (used[n]) n = base(n) + '-' + (++used[n]) + '.' + it.ext; else used[n] = 1; zip.file(n, it.blob); });
  const blob = await zip.generateAsync({ type: 'blob' });
  status('');
  await save('convertly-images.zip', blob);
});
$('mBtn').addEventListener('click', () => $('zipAll').click());
$('clear').addEventListener('click', () => { gen++; items.forEach(i => { i.url && URL.revokeObjectURL(i.url); URL.revokeObjectURL(i.srcUrl); }); items.length = 0; status(''); render(); syncUI(); schedPreview(); if (tab === 'favicon') renderFavPreview(); });

// ---------- crop editor ----------
let C = null;
const cv = $('cropCv'), box = $('box');
async function openCrop(it) {
  if (!it) return;
  const s = settings();
  let src = await decodeItem(it);
  if (s.bgr !== 'off') { try { src = applyMask(src, await maskFor(it, src)); } catch {} }
  const [sw, sh] = dims(src);
  const e = it.edit || { rot: s.rot, fh: s.fh, fv: s.fv, crop: null };
  C = { it, src, sw, sh, rot: e.rot, fh: e.fh, fv: e.fv, ratio: e.crop ? +(e.ratio || 0) : s.aspect, crop: e.crop ? { ...e.crop } : null };
  $('cAspect').value = String(C.ratio); if ($('cAspect').value === '') $('cAspect').value = '0';
  $('cropTitle').textContent = 'Crop · ' + it.name;
  openDlg('cropDlg');
  drawCrop();
}
function rotDims() { return C.rot % 180 ? [C.sh, C.sw] : [C.sw, C.sh]; }
function drawCrop() {
  const [rw, rh] = rotDims();
  const maxW = Math.min(820, $('cropDlg').querySelector('.card').clientWidth - 88), maxH = innerHeight * 0.58;
  const k = Math.min(maxW / rw, maxH / rh, 1);
  cv.width = Math.max(1, Math.round(rw * k)); cv.height = Math.max(1, Math.round(rh * k));
  cv.getContext('2d').drawImage(orient(C.src, { rot: C.rot, fh: C.fh, fv: C.fv, rw, rh }), 0, 0, cv.width, cv.height);
  if (!C.crop) C.crop = centredCrop(C.ratio, rw, rh);
  drawBox();
}
function drawBox() {
  const c = C.crop;
  Object.assign(box.style, { left: c.x * 100 + '%', top: c.y * 100 + '%', width: c.w * 100 + '%', height: c.h * 100 + '%' });
  const [rw, rh] = rotDims(); $('cropInfo').textContent = `${Math.round(c.w * rw)} × ${Math.round(c.h * rh)} px`;
}
let drag = null;
box.addEventListener('pointerdown', e => { e.preventDefault(); box.setPointerCapture(e.pointerId); drag = { h: e.target.dataset.h || 'move', x: e.clientX, y: e.clientY, c: { ...C.crop } }; });
box.addEventListener('pointermove', e => {
  if (!drag) return;
  const r = cv.getBoundingClientRect(), dx = (e.clientX - drag.x) / r.width, dy = (e.clientY - drag.y) / r.height, o = drag.c, min = 0.03;
  let { x, y, w, h } = o;
  if (drag.h === 'move') { x = Math.min(Math.max(0, o.x + dx), 1 - o.w); y = Math.min(Math.max(0, o.y + dy), 1 - o.h); }
  else {
    const L = drag.h.includes('l'), T = drag.h.includes('t');
    let x1 = L ? o.x + dx : o.x, y1 = T ? o.y + dy : o.y, x2 = L ? o.x + o.w : o.x + o.w + dx, y2 = T ? o.y + o.h : o.y + o.h + dy;
    x1 = Math.max(0, Math.min(x1, x2 - min)); y1 = Math.max(0, Math.min(y1, y2 - min)); x2 = Math.min(1, Math.max(x2, x1 + min)); y2 = Math.min(1, Math.max(y2, y1 + min));
    x = x1; y = y1; w = x2 - x1; h = y2 - y1;
    if (C.ratio) {
      const [rw, rh] = rotDims(), nr = C.ratio * rh / rw;
      if (w / h > nr) w = h * nr; else h = w / nr;
      if (L) x = x2 - w; if (T) y = y2 - h;
      if (x < 0) x = 0; if (y < 0) y = 0;
      if (x + w > 1) { w = 1 - x; h = w / nr; } if (y + h > 1) { h = 1 - y; w = h * nr; }
    }
  }
  C.crop = { x, y, w, h }; drawBox();
});
const endDrag = () => { drag = null; };
box.addEventListener('pointerup', endDrag); box.addEventListener('pointercancel', endDrag);
$('cAspect').addEventListener('change', () => { C.ratio = +$('cAspect').value; const [rw, rh] = rotDims(); C.crop = centredCrop(C.ratio, rw, rh); drawBox(); });
$('cRotL').addEventListener('click', () => { C.rot = (C.rot + 270) % 360; C.crop = null; drawCrop(); });
$('cRotR').addEventListener('click', () => { C.rot = (C.rot + 90) % 360; C.crop = null; drawCrop(); });
$('cFlip').addEventListener('click', () => { C.fh = !C.fh; C.crop = { ...C.crop, x: 1 - C.crop.x - C.crop.w }; drawCrop(); });
$('cReset').addEventListener('click', () => { const s = settings(); C.rot = s.rot; C.fh = s.fh; C.fv = s.fv; C.ratio = s.aspect; $('cAspect').value = String(s.aspect); C.crop = null; drawCrop(); });
function closeCrop() { $('cropDlg').hidden = true; C?.src?.close?.(); C = null; lastFocus?.focus?.(); }
$('cCancel').addEventListener('click', closeCrop);
$('cApply').addEventListener('click', () => {
  const it = C.it; it.edit = { rot: C.rot, fh: C.fh, fv: C.fv, crop: { ...C.crop }, ratio: C.ratio };
  closeCrop(); it.blob = null; syncUI(); render();
  if (converting()) enqueue([it]);
  if (tab === 'edit') schedPreview();
});
addEventListener('resize', () => { if (C) drawCrop(); closeMenu(); });

// ---------- shared with extras.js ----------
window.CV = { $, items, save, toast, status, fmt, esc, base, loadScript, startWorker, workerEncode, muxAnimatedWebp, mkCanvas, toBlob, writePdf, onSetting, render, syncUI, settings, setTab,
  redo: it => { it.blob = null; render(); if (converting()) enqueue([it]); } };

// ---------- start ----------
loadSettings();
// Background removal lives only on its own page, so a normal conversion can never change the background.
const bgSec = $('bgSec'); if (bgSec) bgSec.hidden = !(document.body.dataset.preset || '').includes('bgClear');
applyTheme();
setTab(location.hash.slice(1));
startWorker();
})();
