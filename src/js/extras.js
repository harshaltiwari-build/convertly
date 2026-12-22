// Convertly extras: per-file format, video & GIF tools, PDF compression, app install, analytics, page presets.
(() => {
'use strict';
const { $, save, toast, fmt, esc, base, loadScript, startWorker, workerEncode, muxAnimatedWebp, mkCanvas, toBlob, writePdf } = CV;
const X = window.CVX = {};
const preset = (() => { try { return JSON.parse(document.body.dataset.preset || 'null'); } catch { return null; } })();
const pick = n => document.querySelector(`input[name=${n}]:checked`)?.value;

// ---------- different format per file ----------
let ovIt = null;
X.openOverride = it => {
  ovIt = it;
  const o = it.over || {};
  $('ovTitle').textContent = it.name;
  $('ovFmt').value = o.key || '';
  $('ovQ').value = o.q || 80;
  syncOv(); $('ovDlg').hidden = false; $('ovFmt').focus();
};
function syncOv() { $('ovQv').textContent = $('ovQ').value; $('ovQBox').hidden = !['webp-lossy', 'jpg', 'avif'].includes($('ovFmt').value); }
$('ovFmt').addEventListener('change', syncOv); $('ovQ').addEventListener('input', syncOv);
const closeOv = () => { $('ovDlg').hidden = true; ovIt = null; };
$('ovCancel').addEventListener('click', closeOv);
$('ovDlg').addEventListener('keydown', e => { if (e.key === 'Escape') closeOv(); });
$('ovApply').addEventListener('click', () => {
  const key = $('ovFmt').value, it = ovIt, q = +$('ovQ').value;
  it.over = !key ? null : {
    'webp-smart': { fmt: 'webp', wmode: 'smart' }, 'webp-lossy': { fmt: 'webp', wmode: 'lossy' },
    png: { fmt: 'png', pmode: 'lossless' }, 'png-small': { fmt: 'png', pmode: 'reduce', colors: 256 },
    jpg: { fmt: 'jpg' }, avif: { fmt: 'avif' },
  }[key];
  if (it.over) Object.assign(it.over, { key, q });
  closeOv(); CV.redo(it);
});

// ---------- video & GIF ----------
let vid = null, vidOut = null, vidStop = false;
const isGifFile = f => /gif/i.test(f.type || '') || /\.gif$/i.test(f.name);
const once = (el, ev, ms = 8000) => new Promise((res, rej) => {
  const done = fn => v => { clearTimeout(t); el.removeEventListener(ev, ok); el.removeEventListener('error', no); fn(v); };
  const ok = done(res), no = done(() => rej(new Error("This browser can't play this video"))), t = setTimeout(done(() => rej(new Error('The video took too long to respond'))), ms);
  el.addEventListener(ev, ok); el.addEventListener('error', no);
});
$('vidPick').addEventListener('click', () => $('vidFile').click());
$('vidFile').addEventListener('change', () => { const f = $('vidFile').files[0]; $('vidFile').value = ''; if (f) X.setVideo(f); });
X.setVideo = async f => {
  clearVidOut(); $('vidMsg').textContent = '';
  if (vid) URL.revokeObjectURL(vid.url);
  const gif = isGifFile(f);
  vid = { file: f, gif, url: URL.createObjectURL(f), dur: 0 };
  $('vidName').textContent = `${f.name} · ${fmt(f.size)}`;
  $('vidPlay').hidden = gif; $('vidImg').hidden = !gif; $('vidTrim').hidden = gif;
  $('vidGif').disabled = gif; $('vidMp4').disabled = !gif;
  if (gif) { $('vidImg').src = vid.url; $('vidMp4').checked = true; }
  else {
    if ($('vidMp4').checked) $('vidGif').checked = true;
    const v = $('vidPlay'), me = vid;
    try {
      const p = once(v, 'loadedmetadata', 15000); v.src = me.url; await p;
      if (!isFinite(v.duration)) { const q = once(v, 'durationchange'); v.currentTime = 1e7; await q; v.currentTime = 0; }
      if (vid !== me) return;
      me.dur = v.duration;
      $('vidStart').value = 0; $('vidEnd').value = Math.min(6, me.dur).toFixed(1);
    } catch (e) { if (vid === me) { $('vidMsg').textContent = e.message; vid = null; } }
  }
  $('vidGo').disabled = !vid;
};
function clearVidOut() { if (vidOut) URL.revokeObjectURL(vidOut.url); vidOut = null; $('vidRes').hidden = true; $('vidRes').innerHTML = ''; }

async function videoFrames(fps, maxW, each) {
  const v = $('vidPlay'); v.pause();
  const start = Math.max(0, +$('vidStart').value || 0), end = Math.min(vid.dur, +$('vidEnd').value || vid.dur);
  if (end <= start) throw new Error('The end time must be after the start time');
  if (end - start > 30) throw new Error('Choose 30 seconds or less');
  const n = Math.max(1, Math.round((end - start) * fps)), k = maxW ? Math.min(1, maxW / v.videoWidth) : 1;
  const c = mkCanvas(v.videoWidth * k, v.videoHeight * k), x = c.getContext('2d', { willReadFrequently: true });
  for (let i = 0; i < n; i++) {
    if (vidStop) throw new Error('Stopped');
    const t = Math.min(start + i / fps, Math.max(0, vid.dur - 0.05));
    if (Math.abs(v.currentTime - t) > 0.001 || v.readyState < 2) { const p = once(v, 'seeked'); v.currentTime = t; await p; }
    x.drawImage(v, 0, 0, c.width, c.height);
    await each(c, x, 1000 / fps, i, n);
  }
}
async function gifFrames(maxW, each) {
  if (!('ImageDecoder' in window)) throw new Error('Reading GIF frames needs Chrome, Edge or a recent Firefox');
  const d = new ImageDecoder({ data: await vid.file.arrayBuffer(), type: 'image/gif' });
  await d.tracks.ready; await d.completed;
  const n = Math.min(d.tracks.selectedTrack.frameCount, 600); let c, x;
  for (let i = 0; i < n; i++) {
    if (vidStop) throw new Error('Stopped');
    const { image } = await d.decode({ frameIndex: i });
    if (!c) { const k = maxW ? Math.min(1, maxW / image.displayWidth) : 1, even = z => Math.max(2, Math.round(z * k / 2) * 2); c = mkCanvas(even(image.displayWidth), even(image.displayHeight)); x = c.getContext('2d', { willReadFrequently: true }); }
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(image, 0, 0, c.width, c.height);
    const ms = Math.max(20, (image.duration || 100000) / 1000); image.close();
    await each(c, x, ms, i, n);
  }
  d.close();
}
const say = (i, n) => { $('vidMsg').textContent = `Frame ${i + 1} of ${n}…`; };
async function makeGif(run) {
  const { GIFEncoder, quantize, applyPalette } = await import(new URL('lib/gifenc.esm.js', location.href).href);
  const g = GIFEncoder();
  await run(async (c, x, ms, i, n) => {
    const { data } = x.getImageData(0, 0, c.width, c.height), pal = quantize(data, 256);
    g.writeFrame(applyPalette(data, pal), c.width, c.height, { palette: pal, delay: Math.round(ms) });
    say(i, n); await new Promise(r => setTimeout(r));
  });
  g.finish(); return new Blob([g.bytes()], { type: 'image/gif' });
}
async function makeWebp(run) {
  if (!(await startWorker())) throw new Error('The WebP encoder could not start in this browser');
  const fr = []; let W, H;
  await run(async (c, x, ms, i, n) => {
    W = c.width; H = c.height;
    fr.push({ ms, buf: await workerEncode('webp', { data: x.getImageData(0, 0, W, H).data, width: W, height: H }, { quality: 75, method: 4 }) }); say(i, n);
  });
  return muxAnimatedWebp(fr, W, H);
}
async function makeMp4(run) {
  const type = ['video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => window.MediaRecorder?.isTypeSupported(t));
  if (!type) throw new Error("This browser can't record video");
  let rec, chunks = [];
  await run(async (c, x, ms, i, n) => {
    if (!rec) { rec = new MediaRecorder(c.captureStream(30), { mimeType: type, videoBitsPerSecond: 6e6 }); rec.ondataavailable = e => e.data.size && chunks.push(e.data); rec.start(); x.drawImage(c, 0, 0); }
    say(i, n); await new Promise(r => setTimeout(r, ms));
  });
  await new Promise(r => { rec.onstop = r; rec.stop(); });
  return new Blob(chunks, { type: type.split(';')[0] });
}
let vidBusy = false;
$('vidGo').addEventListener('click', async () => {
  if (vidBusy) { vidStop = true; return; }
  if (!vid) return;
  vidBusy = true; vidStop = false; clearVidOut(); $('vidGo').textContent = 'Stop';
  const kind = pick('vidOut'), W = +$('vidW').value, me = vid;
  const run = each => me.gif ? gifFrames(W, each) : videoFrames(+$('vidFps').value, W, each);
  try {
    const blob = await { gif: makeGif, webp: makeWebp, mp4: makeMp4 }[kind](run);
    const ext = blob.type.includes('mp4') ? 'mp4' : blob.type.includes('webm') ? 'webm' : kind;
    vidOut = { blob, url: URL.createObjectURL(blob), name: base(me.file.name) + '.' + ext };
    const isV = ext === 'mp4' || ext === 'webm';
    $('vidRes').innerHTML = (isV ? `<video src="${vidOut.url}" controls loop muted playsinline></video>` : `<img src="${vidOut.url}" alt="Result">`) +
      `<div class="resrow"><span class="nm">${esc(vidOut.name)} · ${fmt(blob.size)}</span><button class="pri" id="vidDl">Download</button></div>`;
    $('vidRes').hidden = false; $('vidDl').addEventListener('click', () => save(vidOut.name, vidOut.blob));
    $('vidMsg').textContent = ext === 'webm' ? "This browser can't make MP4, so the video is WebM." : '';
  } catch (e) { $('vidMsg').textContent = e.message || 'Something went wrong'; }
  finally { vidBusy = false; $('vidGo').textContent = 'Create'; }
});

// ---------- compress a PDF ----------
let cp = null, cpOut = null;
// Tools that work on their own file hide the image list.
const activeTab = () => document.querySelector('.tabs a[aria-selected=true]')?.id.slice(2);
X.solo = () => { const t = activeTab(); document.body.classList.toggle('solo', t === 'video' || (t === 'pdf' && pick('pdfMode') === 'compress')); $('artIn').textContent = t === 'video' ? 'MP4' : document.body.classList.contains('solo') ? 'PDF' : preset?.from || 'PNG'; };
X.take = (f, tab) => {
  if (tab === 'video' && isGifFile(f)) { X.setVideo(f); return true; }
  if (tab === 'pdf' && pick('pdfMode') === 'compress' && (/pdf/i.test(f.type) || /\.pdf$/i.test(f.name))) { setCp(f); return true; }
  return false;
};
function setCp(f) { cp = f; $('cpdfName').textContent = `${f.name} · ${fmt(f.size)}`; $('cpdfRes').hidden = true; $('cpdfMsg').textContent = ''; $('cpdfGo').disabled = false; }
function syncPdfMode() { X.solo(); const c = pick('pdfMode') === 'compress'; $('cpdfBox').hidden = !c; $('mkpdfBox').hidden = c; }
document.querySelectorAll('input[name=pdfMode]').forEach(r => r.addEventListener('change', syncPdfMode));
$('cpdfPick').addEventListener('click', () => $('cpdfFile').click());
$('cpdfFile').addEventListener('change', () => { const f = $('cpdfFile').files[0]; $('cpdfFile').value = ''; if (f) setCp(f); });
$('cpdfGo').addEventListener('click', async () => {
  const f = cp, msg = $('cpdfMsg'); if (!f) return;
  $('cpdfGo').disabled = true; $('cpdfRes').hidden = true;
  let doc;
  try {
    await loadScript('lib/pdf.min.js');
    const lib = window.pdfjsLib; lib.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.min.js', location.href).href;
    doc = await lib.getDocument({ data: await f.arrayBuffer() }).promise;
    const [dpi, q] = { small: [96, 0.6], medium: [130, 0.72], high: [180, 0.82] }[pick('cpdfQ')], pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      msg.textContent = `Page ${i} of ${doc.numPages}…`;
      const page = await doc.getPage(i), v1 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: Math.min(dpi / 72, 4000 / Math.max(v1.width, v1.height)) });
      const c = mkCanvas(vp.width, vp.height), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: x, viewport: vp }).promise;
      const jpg = new Uint8Array(await (await toBlob(c, 'image/jpeg', q)).arrayBuffer());
      pages.push({ jpg, w: c.width, h: c.height, PW: v1.width, PH: v1.height, dw: v1.width, dh: v1.height, x: 0, y: 0 });
      page.cleanup();
    }
    const out = writePdf(pages);
    if (out.size >= f.size) { msg.textContent = `This PDF is already compact (${fmt(f.size)}). Compressing would make it ${fmt(out.size)}, so keep your original.`; return; }
    cpOut = { blob: out, name: base(f.name) + '-compressed.pdf' };
    msg.textContent = '';
    $('cpdfInfo').textContent = `${fmt(f.size)} → ${fmt(out.size)} · −${Math.round((1 - out.size / f.size) * 100)}%`; $('cpdfRes').hidden = false;
  } catch (e) { msg.textContent = e?.name === 'PasswordException' ? 'This PDF is password-protected.' : 'Could not compress this PDF.'; console.error(e); }
  finally { doc?.destroy(); $('cpdfGo').disabled = false; }
});
$('cpdfDl').addEventListener('click', () => cpOut && save(cpOut.name, cpOut.blob));

// ---------- page presets (SEO pages) ----------
if (preset) {
  for (const id of preset.check || []) if ($(id)) { $(id).checked = true; }
  if (!location.hash) CV.setTab(preset.tab || 'convert');
}
// AI naming needs Claude, so it is hidden on ordinary websites.
if (!window.claude?.use) { $('aiBox').hidden = true; $('useAiBox').parentElement.style.visibility = 'hidden'; }
syncPdfMode(); CV.syncUI();

// ---------- only on your own website: install + analytics ----------
const ownSite = window.top === window && /^https?:$/.test(location.protocol) && !/claude|localhost\.?$/.test(location.hostname);
const secure = window.top === window && window.isSecureContext && !/claude/.test(location.hostname);
if (secure && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
let askInstall = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); askInstall = e; $('installBtn').hidden = false; });
$('installBtn').addEventListener('click', async () => { if (!askInstall) return; askInstall.prompt(); await askInstall.userChoice; askInstall = null; $('installBtn').hidden = true; });
addEventListener('appinstalled', () => { $('installBtn').hidden = true; });

const cfg = window.CONVERTLY_CONFIG || {};
if (ownSite && cfg.ga4) {
  loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga4)).catch(() => {});
  window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', cfg.ga4);
}
if (ownSite && cfg.plausible) {
  window.plausible = window.plausible || function () { (plausible.q = plausible.q || []).push(arguments); };
  const s = document.createElement('script'); s.defer = true; s.dataset.domain = cfg.plausible; s.src = 'https://plausible.io/js/script.js'; document.head.append(s);
}
// Counts which tool was used. Never sends file names, image content or metadata.
const track = (name, props) => { if (!ownSite) return; if (cfg.ga4) gtag('event', name, props); if (cfg.plausible) plausible(name, { props }); };
const tool = () => document.querySelector('.tabs a[aria-selected=true]')?.id.slice(2) || 'convert';
addEventListener('hashchange', () => track('tool_open', { tool: tool() }));
document.addEventListener('click', e => { if (e.target.closest('[data-dl],#zipAll,#vidDl,#cpdfDl')) track('download', { tool: tool(), format: pick('fmt') }); });
$('file').addEventListener('change', () => track('files_added', { tool: tool() }), true);
})();
