// Convertly PDF engine: every tool works on bytes in the browser. Copyright (c) 2026 Harshal Tiwari. MIT License.
(() => {
'use strict';
const { loadScript, mkCanvas, toBlob, base } = CV;
const P = window.PDFX = {};
const MM = 72 / 25.4;
const PAPER = { a4: [595.28, 841.89], letter: [612, 792], a3: [841.89, 1190.55], a5: [419.53, 595.28], legal: [612, 1008] };
class Note extends Error {}            // a message meant for the person
P.Note = Note; P.PAPER = PAPER;
const bytesOf = async f => f instanceof Uint8Array ? f : new Uint8Array(await f.arrayBuffer());
const lib = async () => { await loadScript('lib/pdf-lib.min.js'); return window.PDFLib; };
const LOCKED = 'This PDF is password-protected. Open it with “Unlock PDF” first.';

// ---------- open ----------
const load = async b => {
  const L = await lib();
  try { return await L.PDFDocument.load(b, { updateMetadata: false }); }
  catch (e) { if (/encrypt/i.test(e.message)) throw new Note(LOCKED); throw new Note('This file could not be read as a PDF. “Repair PDF” may help.'); }
};
const fresh = async () => (await lib()).PDFDocument.create();
const save = doc => doc.save({ useObjectStreams: true });
async function view(b, password) {
  await loadScript('lib/pdf.min.js');
  const j = window.pdfjsLib; j.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.min.js', location.href).href;
  try { return await j.getDocument({ data: b.slice(), password, isEvalSupported: false }).promise; }
  catch (e) { if (e?.name === 'PasswordException') throw Object.assign(new Note(password ? 'That password is not correct.' : LOCKED), { locked: true }); throw new Note('This file could not be read as a PDF. “Repair PDF” may help.'); }
}
async function render(page, { dpi = 0, width = 0, clear = false } = {}) {
  const v1 = page.getViewport({ scale: 1 }); let k = width ? width / v1.width : dpi / 72;
  k = Math.min(k, 7000 / Math.max(v1.width, v1.height), Math.sqrt(4e7 / (v1.width * v1.height)));
  const vp = page.getViewport({ scale: k }), c = mkCanvas(Math.round(vp.width), Math.round(vp.height)), x = c.getContext('2d', { willReadFrequently: true });
  if (!clear) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
  await page.render({ canvasContext: x, viewport: vp, background: clear ? 'rgba(0,0,0,0)' : '#ffffff' }).promise;
  return c;
}
const jpeg = async (c, q) => bytesOf(await toBlob(c, 'image/jpeg', q));
const png = async c => bytesOf(await toBlob(c, 'image/png'));
Object.assign(P, { bytesOf, load, save, view, render, lib });

// ---------- qpdf (passwords, web view, repair) ----------
let qwasm;
async function qpdf(args, input) {
  await loadScript('lib/qpdf.js');
  qwasm ||= URL.createObjectURL(new Blob([Uint8Array.from(atob((await import(new URL('lib/qpdf-wasm.js', location.href).href)).default), c => c.charCodeAt(0))], { type: 'application/wasm' }));
  const m = await window.Module({ locateFile: () => qwasm, noInitialRun: true, print() {}, printErr() {} });
  m.FS.writeFile('/in.pdf', input);
  let code; try { code = m.callMain(args); } catch (e) { code = e?.status ?? 2; }
  let out = null; try { out = m.FS.readFile('/out.pdf').slice(); } catch {}
  if ((code && code !== 3) || !out?.length) throw Object.assign(new Error('qpdf ' + code), { code });
  return out;
}

// ---------- page geometry: work in the page as people see it ----------
function frame(page) {
  const c = page.getCropBox(), r = ((page.getRotation().angle % 360) + 360) % 360, { x, y, width: w, height: h } = c;
  const m = { 0: [1, 0, 0, 1, x, y], 90: [0, 1, -1, 0, x + w, y], 180: [-1, 0, 0, -1, x + w, y + h], 270: [0, -1, 1, 0, x, y + h] }[r] || [1, 0, 0, 1, x, y];
  return { W: r % 180 ? h : w, H: r % 180 ? w : h, m, r, c };
}
const mul = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]];
const inv = m => { const d = m[0] * m[3] - m[1] * m[2]; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; };
async function onPage(page, fn) { // draw in visible coordinates, origin bottom-left
  const L = window.PDFLib, f = frame(page);
  page.pushOperators(L.pushGraphicsState(), L.concatTransformationMatrix(...f.m));
  await fn(f); page.pushOperators(L.popGraphicsState());
}
function userRect(page, X, Y, W, H) { // visible rectangle → stored coordinates
  const m = frame(page).m, p = (a, b) => [a * m[0] + b * m[2] + m[4], a * m[1] + b * m[3] + m[5]], [x1, y1] = p(X, Y), [x2, y2] = p(X + W, Y + H);
  return [Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)];
}
Object.assign(P, { frame, onPage, userRect });
// Places a page of one document inside a page of another. T maps the visible source page onto the new page.
async function place(out, dst, src, T) {
  const L = window.PDFLib, f = frame(src), c = f.c; let e;
  if (!src.node.Contents()) return;
  e = await out.embedPage(src, { left: c.x, bottom: c.y, right: c.x + c.width, top: c.y + c.height }, [1, 0, 0, 1, 0, 0]);
  const name = dst.node.newXObject('Pg', e.ref);
  dst.pushOperators(L.pushGraphicsState(), L.concatTransformationMatrix(...mul(inv(f.m), T)), L.drawObject(name), L.popGraphicsState());
}
async function rebuild(b, fn) {
  const src = await load(b), out = await fresh(); copyInfo(src, out);
  for (const [i, pg] of src.getPages().entries()) await fn(out, pg, i, src);
  return save(out);
}
function copyInfo(a, b) { for (const k of ['Title', 'Author', 'Subject', 'Creator']) { let v; try { v = a['get' + k](); } catch {} if (v) b['set' + k](v); } }

// ---------- text ----------
const LATIN = /^[\x20-\x7e\xa0-\xff€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]*$/;
const isLatin = s => LATIN.test(s);
const hex = h => { const n = parseInt(h.slice(1), 16); return window.PDFLib.rgb((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
const fonts = new WeakMap(), pics = new WeakMap();
async function font(doc, bold, italic) {
  let m = fonts.get(doc); if (!m) fonts.set(doc, m = {});
  const F = window.PDFLib.StandardFonts, k = bold ? (italic ? 'HelveticaBoldOblique' : 'HelveticaBold') : italic ? 'HelveticaOblique' : 'Helvetica';
  return m[k] ||= await doc.embedFont(F[k]);
}
function textPicture(s, size, color, bold) { // other scripts (Hindi, emoji…) are drawn as a picture
  const k = size > 40 ? 2 : 4, c = mkCanvas(4, 4), css = `${bold ? 700 : 400} ${size * k}px "Google Sans","Noto Sans Devanagari",Arial,sans-serif`; let x = c.getContext('2d'); x.font = css;
  const w = Math.ceil(x.measureText(s).width) + 2; c.width = Math.max(4, w); c.height = Math.ceil(size * k * 1.6);
  x = c.getContext('2d'); x.font = css; x.fillStyle = color; x.textBaseline = 'alphabetic'; x.fillText(s, 0, size * k * 1.15);
  return { c, w: c.width / k, h: c.height / k, drop: c.height / k - size * 1.15 };
}
async function measure(doc, s, size, bold) { return isLatin(s) ? (await font(doc, bold)).widthOfTextAtSize(s, size) : textPicture(s, size, '#000', bold).w; }
async function text(doc, page, s, { x, y, size = 12, color = '#000000', bold = false, italic = false, opacity = 1, angle = 0 }) { // y = baseline
  if (!s) return; const L = window.PDFLib;
  if (isLatin(s)) return page.drawText(s, { x, y, size, font: await font(doc, bold, italic), color: hex(color), opacity, rotate: L.degrees(angle) });
  const key = [s, size, color, bold].join('|'), m = pics.get(doc) || {}; pics.set(doc, m); const t = m[key] ||= textPicture(s, size, color, bold), im = t.im ||= await doc.embedPng(await png(t.c)), a = angle * Math.PI / 180;
  page.drawImage(im, { x: x + t.drop * Math.sin(a), y: y - t.drop * Math.cos(a), width: t.w, height: t.h, opacity, rotate: L.degrees(angle) });
}
Object.assign(P, { text, measure, isLatin, hex, font });

// lines of a page in reading order: [{ x, y, w, size, str, items }]
async function lines(page) {
  const vp = page.getViewport({ scale: 1 }), tc = await page.getTextContent(), out = []; let cur = null;
  for (const it of tc.items) {
    if (!it.str) { continue; }
    const t = window.pdfjsLib.Util.transform(vp.transform, it.transform), size = Math.hypot(t[2], t[3]) || 10, x = t[4], y = t[5], seg = { x, w: it.width, str: it.str, size, font: it.fontName };
    if (!it.str.trim() && !cur) continue;
    if (cur && Math.abs(cur.y - y) < size * 0.4 && x > cur.x - 1) { cur.items.push(seg); if (it.str.trim()) cur.size = Math.max(cur.size, size); }
    else if (it.str.trim()) { cur = { x, y, size, items: [seg] }; out.push(cur); }
  }
  for (const l of out) {
    l.items.sort((a, b) => a.x - b.x); let s = '', end = null;
    for (const i of l.items) { if (end != null && i.x - end > i.size * 0.18 && !/\s$/.test(s) && !/^\s/.test(i.str)) s += ' '; s += i.str; end = i.x + i.w; }
    l.str = s.replace(/\s+/g, ' ').trim(); l.w = end - l.x;
  }
  return out.filter(l => l.str);
}
P.lines = lines;
const bodySize = ls => { const m = {}; for (const l of ls) { const k = Math.round(l.size); m[k] = (m[k] || 0) + l.str.length; } return +Object.entries(m).sort((a, b) => b[1] - a[1])[0]?.[0] || 11; };
function paragraphs(ls) {
  const out = []; let p = null, prev = null;
  for (const l of ls) {
    const gap = prev ? l.y - prev.y : 99, same = prev && Math.abs(l.size - prev.size) < 1.2;
    if (p && same && gap > 0 && gap < l.size * 1.65 && !/^([•▪●◦–-]|\d+[.)])\s/.test(l.str)) { p.str += (/[a-z]-$/.test(p.str) ? (p.str = p.str.slice(0, -1), '') : ' ') + l.str; }
    else out.push(p = { str: l.str, size: l.size, x: l.x, y: l.y });
    prev = l;
  }
  return out;
}

// ---------- page lists such as "1-3, 8, 12-" ----------
function ranges(s, n, groups) {
  const out = [];
  for (const part of String(s || '').split(/[,;\s]+(?![-–])/).filter(Boolean)) {
    const m = part.match(/^(\d+)?\s*([-–])?\s*(\d+)?$/); if (!m || (!m[1] && !m[3])) throw new Note(`“${part}” is not a page or range. Try 1-3, 5.`);
    let a = +(m[1] || 1), b = m[2] ? +(m[3] || n) : a; if (a < 1 || b < 1 || a > n || b > n) throw new Note(`This PDF has ${n} page${n === 1 ? '' : 's'}, so “${part}” does not fit.`);
    const g = []; for (let i = a; a <= b ? i <= b : i >= b; a <= b ? i++ : i--) g.push(i - 1); out.push(g);
  }
  return groups ? out : out.flat();
}
P.ranges = ranges;
async function pick(b, idx) { const src = await load(b), out = await fresh(); copyInfo(src, out); (await out.copyPages(src, idx)).forEach(p => out.addPage(p)); return save(out); }
P.pick = pick;
const pdfOut = (name, b) => ({ name, blob: new Blob([b], { type: 'application/pdf' }) });
P.pdfOut = pdfOut;
const pad = (i, n) => String(i).padStart(String(n).length, '0');

// ---------- merge and split ----------
P.merge = async files => { const out = await fresh(); for (const f of files) { const s = await load(f.b); (await out.copyPages(s, s.getPageIndices())).forEach(p => out.addPage(p)); } return save(out); };
P.mix = async (files, o) => {
  const out = await fresh(), docs = []; for (const f of files) docs.push(await load(f.b));
  const lists = []; for (const [i, d] of docs.entries()) { const ix = d.getPageIndices(); if (i && o.rev) ix.reverse(); lists.push(await out.copyPages(d, ix)); }
  for (let i = 0; i < Math.max(...lists.map(l => l.length)); i++) for (const l of lists) if (l[i]) out.addPage(l[i]);
  return save(out);
};
P.arrange = async (files, pages) => { // pages: [{ f, i, rot }]
  const L = await lib(), out = await fresh(), docs = [], used = {}; for (const f of files) docs.push(await load(f.b)); if (docs.length === 1) copyInfo(docs[0], out);
  docs.forEach((d, f) => { used[f] = pages.filter(p => p.f === f); });
  for (const f in used) { const c = await out.copyPages(docs[f], used[f].map(p => p.i)); used[f].forEach((p, k) => { p.c = c[k]; }); }
  for (const p of pages) { if (p.rot) p.c.setRotation(L.degrees((p.c.getRotation().angle + p.rot) % 360)); out.addPage(p.c); delete p.c; }
  return save(out);
};
async function parts(f, groups, say, names) {
  const out = []; for (const [i, g] of groups.entries()) { say(`Part ${i + 1} of ${groups.length}…`); out.push(pdfOut(`${base(f.name)}-${names?.[i] || (g.length === 1 ? 'page-' + pad(g[0] + 1, f.n) : `pages-${g[0] + 1}-${g.at(-1) + 1}`)}.pdf`, await pick(f.b, g))); }
  return out;
}
const cut = (starts, n) => { const s = [...new Set([0, ...starts])].sort((a, b) => a - b); return s.map((a, i) => Array.from({ length: (s[i + 1] ?? n) - a }, (_, k) => a + k)); };
P.split = async (f, o, say) => {
  if (o.how === 'range') { const g = ranges(o.list, f.n, true); if (!g.length) throw new Note('Type the pages to split out, such as 1-3, 5.'); return parts(f, g, say); }
  const k = o.how === 'each' ? 1 : Math.max(1, +o.every || 1); return parts(f, cut(Array.from({ length: Math.ceil(f.n / k) }, (_, i) => i * k), f.n), say);
};
const clean = s => s.replace(/[\\/:*?"<>|\x00-\x1f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
async function outline(d) {
  const o = await d.getOutline() || [], out = [];
  for (const x of o) { let t = x.dest; if (typeof t === 'string') t = await d.getDestination(t); if (!t) continue; const i = typeof t[0] === 'number' ? t[0] : await d.getPageIndex(t[0]).catch(() => -1); if (i >= 0) out.push({ title: x.title, i }); }
  return out;
}
P.splitMarks = async (f, o, say) => {
  const d = await view(f.b), m = await outline(d); d.destroy(); if (!m.length) throw new Note('This PDF has no bookmarks. Try “Split PDF” or “Split by text”.');
  const g = cut(m.map(x => x.i), f.n); return parts(f, g, say, g.map((x, i) => `${pad(i + 1, g.length)}-${clean(m.find(k => k.i === x[0])?.title || 'start')}`));
};
P.splitText = async (f, o, say) => {
  const q = (o.text || '').trim().toLowerCase(); if (!q) throw new Note('Type the text that starts each new file.');
  const d = await view(f.b), s = []; for (let i = 1; i <= f.n; i++) { say(`Reading page ${i} of ${f.n}…`); if ((await lines(await d.getPage(i))).map(l => l.str).join(' ').toLowerCase().includes(q)) s.push(i - 1); } d.destroy();
  if (!s.length) throw new Note(`“${o.text}” was not found. A scanned PDF needs “PDF OCR” first.`); return parts(f, cut(s, f.n), say);
};
P.splitSize = async (f, o, say) => {
  const max = Math.max(0.05, +o.mb || 5) * 1048576, out = []; let a = 0;
  while (a < f.n) {
    let lo = 1, hi = f.n - a, best = null; let n = Math.min(hi, Math.max(1, Math.floor(max / (f.b.length / f.n))));
    while (lo <= hi) { say(`Part ${out.length + 1}: trying ${n} pages…`); const b = await pick(f.b, Array.from({ length: n }, (_, k) => a + k)); if (b.length <= max) { best = { n, b }; lo = n + 1; } else hi = n - 1; n = Math.floor((lo + hi) / 2); }
    best ||= { n: 1, b: await pick(f.b, [a]), big: true };
    out.push({ ...pdfOut(`${base(f.name)}-part-${out.length + 1}.pdf`, best.b), note: best.big ? 'One page alone is larger than the limit' : '' }); a += best.n;
  }
  return out;
};
P.half = async (b, o) => {
  const src = await load(b), out = await fresh();
  for (const i of src.getPageIndices()) {
    const [p, q] = await out.copyPages(src, [i, i]), f = frame(p), v = o.dir !== 'h', a = v ? [0, 0, f.W / 2, f.H] : [0, f.H / 2, f.W, f.H / 2], c = v ? [f.W / 2, 0, f.W / 2, f.H] : [0, 0, f.W, f.H / 2];
    const ra = userRect(p, ...a), rc = userRect(q, ...c); p.setMediaBox(...ra); p.setCropBox(...ra); q.setMediaBox(...rc); q.setCropBox(...rc);
    for (const x of o.rtl ? [q, p] : [p, q]) out.addPage(x);
  }
  return save(out);
};

// ---------- pages ----------
P.rotate = async (b, o) => { const L = await lib(), d = await load(b); for (const p of d.getPages()) p.setRotation(L.degrees((p.getRotation().angle + +o.deg) % 360)); return save(d); };
P.flip = (b, o) => rebuild(b, async (out, p) => { const { W, H } = frame(p); await place(out, out.addPage([W, H]), p, o.dir === 'v' ? [1, 0, 0, -1, 0, H] : [-1, 0, 0, 1, W, 0]); });
const paper = (k, w, h, orient) => { let [a, b] = PAPER[k]; if (orient === 'l' || (orient !== 'p' && w > h)) [a, b] = [b, a]; return [a, b]; };
P.resize = (b, o) => rebuild(b, async (out, p) => {
  const { W, H } = frame(p), [PW, PH] = paper(o.size, W, H, o.orient), m = (+o.margin || 0) * MM, k = Math.min((PW - 2 * m) / W, (PH - 2 * m) / H);
  await place(out, out.addPage([PW, PH]), p, [k, 0, 0, k, (PW - W * k) / 2, (PH - H * k) / 2]);
});
P.nup = async (b, o) => {
  const src = await load(b), out = await fresh(), n = +o.n, pages = src.getPages(), f0 = frame(pages[0]), wide = f0.W > f0.H, L = window.PDFLib;
  const [c, r] = { 2: wide ? [1, 2] : [2, 1], 4: [2, 2], 6: wide ? [2, 3] : [3, 2], 9: [3, 3] }[n]; let [PW, PH] = PAPER[o.size]; if (c * f0.W / (r * f0.H) > 1) [PW, PH] = [PH, PW];
  const g = 14, cw = (PW - g * (c + 1)) / c, ch = (PH - g * (r + 1)) / r; let pg;
  for (const [i, p] of pages.entries()) {
    if (i % n === 0) pg = out.addPage([PW, PH]); const { W, H } = frame(p), k = Math.min(cw / W, ch / H), x = g + (i % c) * (cw + g) + (cw - W * k) / 2, y = PH - g - (Math.floor(i % n / c) + 1) * ch - Math.floor(i % n / c) * g + (ch - H * k) / 2;
    await place(out, pg, p, [k, 0, 0, k, x, y]); if (o.border) pg.drawRectangle({ x, y, width: W * k, height: H * k, borderWidth: 0.6, borderColor: L.rgb(0.6, 0.6, 0.6) });
  }
  return save(out);
};
function inkBox(c) { // part of a rendered page that is not empty
  const { width: w, height: h } = c, d = c.getContext('2d').getImageData(0, 0, w, h).data; let x1 = w, y1 = h, x2 = -1, y2 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i] < 238 || d[i + 1] < 238 || d[i + 2] < 238) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; } }
  return x2 < 0 ? null : { l: x1 / w, t: y1 / h, r: 1 - (x2 + 1) / w, b: 1 - (y2 + 1) / h };
}
P.crop = async (b, o) => {
  const d = await load(b), v = o.auto ? await view(b) : null;
  for (const [i, p] of d.getPages().entries()) {
    const { W, H } = frame(p); let m = { l: +o.l / 100, r: +o.r / 100, t: +o.t / 100, b: +o.b / 100 };
    if (v) { const ib = inkBox(await render(await v.getPage(i + 1), { width: 700 })); if (!ib) continue; const g = 10; m = { l: Math.max(0, ib.l - g / W), r: Math.max(0, ib.r - g / W), t: Math.max(0, ib.t - g / H), b: Math.max(0, ib.b - g / H) }; }
    const r = userRect(p, m.l * W, m.b * H, Math.max(10, (1 - m.l - m.r) * W), Math.max(10, (1 - m.t - m.b) * H)); p.setMediaBox(...r); p.setCropBox(...r);
  }
  v?.destroy(); return save(d);
};
P.overlay = async (files, o) => {
  const A = await load(files[0].b), B = await load(files[1].b), out = await fresh(), bp = B.getPages();
  for (const [i, p] of A.getPages().entries()) {
    const { W, H } = frame(p), pg = out.addPage([W, H]), q = o.rep === 'first' ? bp[0] : o.rep === 'loop' ? bp[i % bp.length] : bp[i];
    const lay = async () => { if (!q) return; const f = frame(q), k = Math.min(W / f.W, H / f.H); await place(out, pg, q, [k, 0, 0, k, (W - f.W * k) / 2, (H - f.H * k) / 2]); }, main = () => place(out, pg, p, [1, 0, 0, 1, 0, 0]);
    if (o.pos === 'under') { await lay(); await main(); } else { await main(); await lay(); }
  }
  return save(out);
};
function skew(c) { // angle in degrees whose rows line up best
  const k = 600 / c.width, w = 600, h = Math.round(c.height * k), s = mkCanvas(w, h), x = s.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, pts = []; for (let y = 8; y < h - 8; y++) for (let q = 8; q < w - 8; q++) if (d[(y * w + q) * 4 + 1] < 140) pts.push(q, y);
  if (pts.length < 400) return 0;
  const score = a => { const t = Math.tan(a * Math.PI / 180), bins = new Float64Array(h + 200); for (let i = 0; i < pts.length; i += 2) bins[Math.round(pts[i + 1] - (pts[i] - w / 2) * t) + 100]++; let v = 0; for (let i = 1; i < bins.length; i++) v += (bins[i] - bins[i - 1]) ** 2; return v; };
  let best = 0, bs = score(0); for (let a = -10; a <= 10; a += 0.5) { const v = score(a); if (v > bs) { bs = v; best = a; } } const mid = best; for (let a = mid - 0.5; a <= mid + 0.5; a += 0.1) { const v = score(a); if (v > bs) { bs = v; best = a; } }
  return Math.abs(best) < 0.15 ? 0 : best;
}
P.deskew = async (b, o, say) => {
  const v = await view(b); let fixed = 0;
  const r = await rebuild(b, async (out, p, i) => {
    say(`Page ${i + 1} of ${v.numPages}…`); const a = skew(await render(await v.getPage(i + 1), { width: 1200 })), { W, H } = frame(p); if (a) fixed++;
    const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); await place(out, out.addPage([W, H]), p, [c, s, -s, c, W / 2 - c * W / 2 + s * H / 2, H / 2 - s * W / 2 - c * H / 2]);
  });
  v.destroy(); if (!fixed) throw new Note('Every page is already straight, so nothing was changed.'); P.info = `${fixed} page${fixed === 1 ? '' : 's'} straightened`; return r;
};

// ---------- stamps: watermark, numbers, header and footer ----------
P.stamp = async (b, o, ctx) => { // o: { t, pos, size, color, bold, skip, start }
  const d = await load(b), ps = d.getPages(), start = +(o.start ?? 1), skip = +o.skip || 0, m = 28, today = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  for (const [i, p] of ps.entries()) {
    if (i < skip) continue; const no = start + i - skip, fill = s => (s || '').replace(/\{page\}/gi, o.digits ? String(no).padStart(+o.digits, '0') : no).replace(/\{pages\}/gi, ps.length - skip + start - 1).replace(/\{date\}/gi, today).replace(/\{file\}/gi, base(ctx?.name || ''));
    await onPage(p, async ({ W, H }) => { for (const [pos, t] of o.at) { const s = fill(t); if (!s.trim()) continue; const w = await measure(d, s, +o.size, o.bold); await text(d, p, s, { x: pos[1] === 'l' ? m : pos[1] === 'r' ? W - m - w : (W - w) / 2, y: pos[0] === 't' ? H - m - +o.size * 0.7 : m, size: +o.size, color: o.color, bold: o.bold }); } });
  }
  return save(d);
};
P.watermark = async (b, o) => {
  const d = await load(b), L = window.PDFLib; let im = null;
  if (o.kind === 'image') { if (!o.image) throw new Note('Choose a picture for the watermark.'); const bm = await createImageBitmap(o.image), c = mkCanvas(bm.width, bm.height); c.getContext('2d').drawImage(bm, 0, 0); im = await d.embedPng(await png(c)); }
  else if (!o.text?.trim()) throw new Note('Type the watermark text.');
  const op = +o.opacity / 100, a = +o.angle * Math.PI / 180;
  for (const p of d.getPages()) await onPage(p, async ({ W, H }) => {
    let w, h, size; const target = (o.tile ? 0.3 : 0.7) * Math.min(W, H) * (+o.scale / 100) * (o.tile ? 1 : 1.1);
    if (im) { w = target; h = w * im.height / im.width; } else { size = 100; w = await measure(d, o.text, size, true); size = Math.min(size * target / w, 140); w = await measure(d, o.text, size, true); h = size * 0.72; }
    const at = o.tile ? [] : [[W / 2, H / 2]]; if (o.tile) { const gx = w * 1.35, gy = Math.max(h * 4, w * 0.75); for (let y = gy / 2, r = 0; y < H + gy; y += gy, r++) for (let x = (r % 2 ? gx / 2 : 0); x < W + gx; x += gx) at.push([x, y]); }
    for (const [cx, cy] of at) { const x = cx - (w / 2 * Math.cos(a) - h / 2 * Math.sin(a)), y = cy - (w / 2 * Math.sin(a) + h / 2 * Math.cos(a)); if (im) p.drawImage(im, { x, y, width: w, height: h, opacity: op, rotate: L.degrees(+o.angle) }); else await text(d, p, o.text, { x, y, size, color: o.color, bold: true, opacity: op, angle: +o.angle }); }
  });
  return save(d);
};

// ---------- compress, grayscale ----------
function unfilter(d, w, n) { // PNG predictors inside Flate images
  const s = w * n, h = Math.floor(d.length / (s + 1)), o = new Uint8Array(s * h);
  for (let y = 0, i = 0; y < h; y++) { const t = d[i++], r = y * s; for (let x = 0; x < s; x++, i++) { const a = x >= n ? o[r + x - n] : 0, b = y ? o[r + x - s] : 0, c = x >= n && y ? o[r + x - s - n] : 0; let q = 0; if (t === 1) q = a; else if (t === 2) q = b; else if (t === 3) q = (a + b) >> 1; else if (t === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); q = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } o[r + x] = d[i] + q; } }
  return o;
}
function a85(b) { // some programs wrap pictures in ASCII85
  const o = []; let t = [], z;
  for (const c of b) { if (c === 126) break; if (c <= 32) continue; if (c === 122 && !t.length) { o.push(0, 0, 0, 0); continue; } t.push(c - 33); if (t.length === 5) { z = t.reduce((a, v) => a * 85 + v, 0); o.push(z / 16777216 & 255, z >>> 16 & 255, z >>> 8 & 255, z & 255); t = []; } }
  if (t.length > 1) { const n = t.length - 1; while (t.length < 5) t.push(84); z = t.reduce((a, v) => a * 85 + v, 0); o.push(...[z / 16777216 & 255, z >>> 16 & 255, z >>> 8 & 255].slice(0, n)); }
  return new Uint8Array(o);
}
function imageInfo(d, s) {
  const { PDFName: N, PDFNumber, PDFArray, PDFRawStream, PDFDict } = window.PDFLib, D = s.dict, g = k => D.lookup(N.of(k)), num = x => x instanceof PDFNumber ? x.asNumber() : 0;
  let f = g('Filter'); let data = s.contents; if (f instanceof PDFArray) { const a = [...Array(f.size())].map((_, i) => f.lookup(i)); if (a.length > 1 && /ASCII85Decode/.test(String(a[0]))) { data = a85(data); a.shift(); } f = a.length === 1 ? a[0] : null; } let cs = g('ColorSpace'), n = 0;
  if (cs === N.of('DeviceRGB') || cs === N.of('CalRGB')) n = 3; else if (cs === N.of('DeviceGray')) n = 1; else if (cs instanceof PDFArray) { const k = cs.lookup(0); if (k === N.of('ICCBased')) n = num(cs.lookup(1).dict?.lookup(N.of('N'))); else if (k === N.of('CalRGB')) n = 3; else if (k === N.of('CalGray')) n = 1; }
  let dp = g('DecodeParms'); if (dp instanceof PDFArray) dp = dp.lookup(0); const pr = dp instanceof PDFDict ? num(dp.lookup(N.of('Predictor'))) : 1;
  return { data, f: f?.asString?.() || '', w: num(g('Width')), h: num(g('Height')), bpc: num(g('BitsPerComponent')), n, pr, mask: !!g('ImageMask') && String(g('ImageMask')) === 'true', smask: D.get(N.of('SMask')), key: D.has(N.of('Mask')), decode: D.has(N.of('Decode')) };
}
P.compress = async (b, o, say) => {
  if (o.level === 'lossless') return less(b, await qpdf(['/in.pdf', '--object-streams=generate', '--recompress-flate', '--compression-level=9', '/out.pdf'], b));
  if (o.mode === 'scan') return less(b, await flattenPages(b, { dpi: { strong: 96, balanced: 130, light: 180 }[o.level], q: { strong: 0.6, balanced: 0.72, light: 0.82 }[o.level] }, say));
  const d = await load(b), { PDFName: N, PDFRawStream, PDFNumber } = window.PDFLib, [max, q] = { strong: [1000, 0.5], balanced: [1600, 0.68], light: [2400, 0.8] }[o.level], all = d.context.enumerateIndirectObjects().filter(([, s]) => s instanceof PDFRawStream && s.dict.get(N.of('Subtype')) === N.of('Image'));
  const smasks = new Set(all.map(([, s]) => String(s.dict.get(N.of('SMask')) || '')));
  for (const [i, [ref, s]] of all.entries()) {
    say(`Picture ${i + 1} of ${all.length}…`); if (smasks.has(String(ref))) continue; const m = imageInfo(d, s); if (m.mask || m.key || m.decode || !(m.n === 1 || m.n === 3) || m.w * m.h < 20000) continue;
    try {
      let src;
      if (m.f === '/DCTDecode') src = await createImageBitmap(new Blob([m.data], { type: 'image/jpeg' }));
      else if (m.f === '/FlateDecode' && m.bpc === 8) { await loadScript('lib/pako.min.js'); let px = pako.inflate(m.data); if (m.pr >= 10) px = unfilter(px, m.w, m.n); else if (m.pr > 1) continue; const im = new ImageData(m.w, m.h), t = im.data; for (let k = 0, j = 0; k < t.length; k += 4, j += m.n) { t[k] = px[j]; t[k + 1] = px[m.n === 3 ? j + 1 : j]; t[k + 2] = px[m.n === 3 ? j + 2 : j]; t[k + 3] = 255; } src = await createImageBitmap(im); }
      else continue;
      const k = Math.min(1, max / Math.max(m.w, m.h)), c = mkCanvas(Math.max(1, Math.round(m.w * k)), Math.max(1, Math.round(m.h * k))), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height); src.close?.();
      const j = await jpeg(c, q); if (j.length > m.data.length * 0.92) continue;
      const D = s.dict.clone(d.context); D.set(N.of('Width'), PDFNumber.of(c.width)); D.set(N.of('Height'), PDFNumber.of(c.height)); D.set(N.of('Filter'), N.of('DCTDecode')); D.set(N.of('ColorSpace'), N.of('DeviceRGB')); D.set(N.of('BitsPerComponent'), PDFNumber.of(8)); D.delete(N.of('DecodeParms'));
      d.context.assign(ref, PDFRawStream.of(D, j));
    } catch {}
  }
  return less(b, await qpdf(['/in.pdf', '--object-streams=generate', '--recompress-flate', '--compression-level=9', '/out.pdf'], await save(d)));
};
const less = (a, b) => { if (b.length >= a.length * 0.99) throw new Note(`This PDF is already compact (${CV.fmt(a.length)}), so keep your original.`); return b; };
async function flattenPages(b, { dpi, q, gray }, say) {
  const d = await view(b), out = await fresh();
  for (let i = 1; i <= d.numPages; i++) { say?.(`Page ${i} of ${d.numPages}…`); const p = await d.getPage(i), v = p.getViewport({ scale: 1 }); let c = await render(p, { dpi }); if (gray) { const g = mkCanvas(c.width, c.height), x = g.getContext('2d'); x.filter = 'grayscale(1)'; x.drawImage(c, 0, 0); c = g; } const im = await out.embedJpg(await jpeg(c, q)); out.addPage([v.width, v.height]).drawImage(im, { x: 0, y: 0, width: v.width, height: v.height }); p.cleanup(); }
  d.destroy(); return save(out);
}
P.gray = async (b, o, say) => {
  if (o.mode === 'flat') return flattenPages(b, { dpi: 170, q: 0.82, gray: true }, say);
  const d = await load(b), L = window.PDFLib; for (const p of d.getPages()) { // a white layer in “Color” mode removes hue and keeps the text
    const gs = p.node.newExtGState('Gy', d.context.obj({ Type: 'ExtGState', BM: 'Color', ca: 1, CA: 1 }));
    await onPage(p, ({ W, H }) => p.pushOperators(L.setGraphicsState(gs), L.setFillingGrayscaleColor(1), L.rectangle(0, 0, W, H), L.fill()));
  }
  return save(d);
};

// ---------- security ----------
P.protect = async (b, o) => {
  if (!o.pw && !o.noprint && !o.nocopy) throw new Note('Type a password.'); if (o.pw && o.pw !== o.pw2) throw new Note('The two passwords are not the same.');
  const owner = o.noprint || o.nocopy || !o.pw ? Array.from(crypto.getRandomValues(new Uint8Array(12)), x => x.toString(16)).join('') : o.pw;
  try { return await qpdf(['--encrypt', '--user-password=' + (o.pw || ''), '--owner-password=' + owner, '--bits=256', ...(o.noprint ? ['--print=none'] : []), ...(o.nocopy ? ['--extract=n'] : []), ...(o.noprint || o.nocopy ? ['--modify=none'] : []), '--', '/in.pdf', '/out.pdf'], b); }
  catch { throw new Note('This PDF could not be protected. If it already has a password, unlock it first.'); }
};
P.unlock = async (b, o) => { const d = await view(b, o.pw || undefined); d.destroy(); return qpdf(['--password=' + (o.pw || ''), '--decrypt', '/in.pdf', '/out.pdf'], b); };
P.flatten = b => qpdf(['/in.pdf', '--generate-appearances', '--flatten-annotations=all', '/out.pdf'], b);
P.linear = b => qpdf(['/in.pdf', '--linearize', '--object-streams=generate', '/out.pdf'], b);
function rootless(b) { // the end of the file is missing: point readers to the catalogue again
  let t = ''; for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode(...b.subarray(i, i + 32768));
  if (/trailer[\s\S]*\/Root|\/Type\s*\/XRef/.test(t)) return b; const at = t.search(/\/Type\s*\/Catalog/); if (at < 0) return b; const m = [...t.slice(0, at).matchAll(/(\d+)\s+(\d+)\s+obj/g)].at(-1); if (!m) return b;
  const size = Math.max(...[...t.matchAll(/(\d+)\s+\d+\s+obj/g)].map(x => +x[1])) + 1, end = new TextEncoder().encode(`\ntrailer\n<< /Size ${size} /Root ${m[1]} ${m[2]} R >>\nstartxref\n0\n%%EOF\n`), cut = t.lastIndexOf('endobj') + 6, out = new Uint8Array(cut + end.length); out.set(b.subarray(0, cut)); out.set(end, cut); return out;
}
P.repair = async (b, o, say) => { b = rootless(b); for (const fix of [async () => save(await load(b)), () => qpdf(['/in.pdf', '/out.pdf'], b)]) try { const r = await fix(), d = await view(r), n = d.numPages; d.destroy(); if (n) return r; } catch {} say('Rebuilding pages as pictures…'); const r = await flattenPages(b, { dpi: 170, q: 0.85 }, say); P.info = 'The structure was too damaged, so the pages were saved as pictures'; return r; };
P.noAnnots = async (b, o) => { const d = await load(b), { PDFName: N, PDFArray } = window.PDFLib; let n = 0; for (const p of d.getPages()) { const a = p.node.Annots(); if (!(a instanceof PDFArray)) continue; const keep = []; for (let i = 0; i < a.size(); i++) { const s = a.lookup(i)?.get?.(N.of('Subtype')); if ((o.links && s === N.of('Link')) || (o.forms && s === N.of('Widget'))) keep.push(a.get(i)); else n++; } p.node.set(N.of('Annots'), d.context.obj(keep)); } if (!n) throw new Note('There are no annotations to remove.'); P.info = `${n} annotation${n === 1 ? '' : 's'} removed`; return qpdf(['/in.pdf', '/out.pdf'], await save(d)); };
P.redact = async (f, marks, say) => { // marks: { page: [{x,y,w,h}] } as fractions of the visible page
  const src = await load(f.b), v = await view(f.b), out = await fresh(), { PDFName: N } = window.PDFLib;
  try { if (src.getForm().getFields().length) src.getForm().flatten(); } catch {}
  for (const i in marks) { const n = src.getPage(+i).node; for (const k of ['Contents', 'Resources', 'Annots', 'B', 'AA', 'Metadata', 'PieceInfo', 'Thumb', 'StructParents']) n.delete(N.of(k)); }
  const keep = src.getPageIndices().filter(i => !marks[i]), copied = await out.copyPages(src, keep);
  for (let i = 0; i < f.n; i++) {
    if (!marks[i]) { out.addPage(copied[keep.indexOf(i)]); continue; }
    say(`Page ${i + 1} of ${f.n}…`); const p = await v.getPage(i + 1), vp = p.getViewport({ scale: 1 }), c = await render(p, { dpi: 200 }), x = c.getContext('2d'); x.fillStyle = '#000'; for (const m of marks[i]) x.fillRect(Math.floor(m.x * c.width) - 1, Math.floor(m.y * c.height) - 1, Math.ceil(m.w * c.width) + 2, Math.ceil(m.h * c.height) + 2);
    const im = await out.embedJpg(await jpeg(c, 0.88)); out.addPage([vp.width, vp.height]).drawImage(im, { x: 0, y: 0, width: vp.width, height: vp.height });
  }
  v.destroy(); return save(out);
};
P.metaRead = async b => { const d = await load(b), g = k => { try { return d['get' + k]() || ''; } catch { return ''; } }; return { title: g('Title'), author: g('Author'), subject: g('Subject'), keywords: g('Keywords') }; };
P.meta = async (b, o) => { const d = await load(b), { PDFName: N } = window.PDFLib; d.catalog.delete(N.of('Metadata')); if (o.wipe) { delete d.context.trailerInfo.Info; return qpdf(['/in.pdf', '/out.pdf'], await save(d)); } d.setTitle(o.title || ''); d.setAuthor(o.author || ''); d.setSubject(o.subject || ''); d.setKeywords([o.keywords || '']); d.setModificationDate(new Date()); return qpdf(['/in.pdf', '/out.pdf'], await save(d)); };
P.renamed = async (f, o, i) => { const d = await view(f.b), m = (await d.getMetadata().catch(() => ({}))).info || {}, ls = await lines(await d.getPage(1)); d.destroy(); const head = ls.length ? ls.slice(0, 40).reduce((a, l) => l.size > a.size + 0.5 ? l : a).str : ''; const s = (o.pattern || '{name}').replace(/\{name\}/gi, base(f.name)).replace(/\{title\}/gi, m.Title || head || base(f.name)).replace(/\{heading\}/gi, head || base(f.name)).replace(/\{n\}/gi, i + 1).replace(/\{date\}/gi, new Date().toISOString().slice(0, 10)); return clean(s) || base(f.name); };

// ---------- bookmarks ----------
P.headings = async b => { const d = await view(b), all = []; for (let i = 1; i <= Math.min(d.numPages, 400); i++) for (const l of await lines(await d.getPage(i))) all.push({ ...l, p: i }); const old = await outline(d); d.destroy(); if (old.length) return old.map(x => `${x.i + 1} ${x.title}`).join('\n'); const body = bodySize(all); return all.filter(l => l.size > body * 1.2 && l.str.length > 2 && l.str.length < 90).slice(0, 200).map(l => `${l.p} ${l.str}`).join('\n'); };
P.bookmarks = async (b, o) => {
  const d = await load(b), { PDFName: N, PDFHexString, PDFNumber } = window.PDFLib, n = d.getPageCount(), L = (o.list || '').split('\n').map(s => s.trim()).filter(Boolean).map(s => { const m = s.match(/^(\d+)\s+(.+)$/); if (!m || +m[1] < 1 || +m[1] > n) throw new Note(`“${s.slice(0, 40)}” needs a page number from 1 to ${n} first, such as: 2 Introduction`); return [+m[1] - 1, m[2]]; });
  if (!L.length) throw new Note('Type at least one bookmark, such as: 1 Introduction');
  const root = d.context.nextRef(), refs = L.map(() => d.context.nextRef());
  L.forEach(([p, t], i) => d.context.assign(refs[i], d.context.obj({ Title: PDFHexString.fromText(t), Parent: root, Dest: [d.getPage(p).ref, N.of('XYZ'), null, null, null], ...(i ? { Prev: refs[i - 1] } : {}), ...(i < refs.length - 1 ? { Next: refs[i + 1] } : {}) })));
  d.context.assign(root, d.context.obj({ Type: 'Outlines', First: refs[0], Last: refs.at(-1), Count: PDFNumber.of(L.length) })); d.catalog.set(N.of('Outlines'), root); d.catalog.set(N.of('PageMode'), N.of('UseOutlines')); return save(d);
};

// ---------- convert from PDF ----------
P.images = async (f, o, say) => { const d = await view(f.b), out = [], mt = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[o.fmt]; for (let i = 1; i <= f.n; i++) { say(`Page ${i} of ${f.n}…`); const p = await d.getPage(i); out.push({ name: `${base(f.name)}-page-${pad(i, f.n)}.${o.fmt}`, blob: await toBlob(await render(p, { dpi: +o.dpi }), mt, 0.9) }); p.cleanup(); } d.destroy(); return out; };
P.extractImages = async (f, o, say) => {
  const d = await load(f.b), { PDFName: N, PDFRawStream } = window.PDFLib, all = d.context.enumerateIndirectObjects().filter(([, s]) => s instanceof PDFRawStream && s.dict.get(N.of('Subtype')) === N.of('Image')), sm = new Set(all.map(([, s]) => String(s.dict.get(N.of('SMask')) || ''))), out = [], todo = [], n0 = d.getPageCount(); let small = 0;
  for (const [ref, s] of all) { if (sm.has(String(ref))) continue; const m = imageInfo(d, s); if (m.mask) continue; if (Math.max(m.w, m.h) < +o.min) { small++; continue; } const name = `${base(f.name)}-image-${out.length + 1}`; if (m.f === '/DCTDecode' && !m.smask && m.n) out.push({ name: name + '.jpg', blob: new Blob([m.data], { type: 'image/jpeg' }) }); else { const slot = { name: name + '.png' }; out.push(slot); todo.push([slot, ref, m]); } }
  if (!out.length) throw new Note(small ? 'Only very small pictures were found. Lower the minimum size to get them.' : 'No pictures were found in this PDF.');
  if (todo.length) { for (const [, ref, m] of todo) { const p = d.addPage([m.w, m.h]); p.node.setXObject(N.of('Im'), ref); const L = window.PDFLib; p.pushOperators(L.pushGraphicsState(), L.concatTransformationMatrix(m.w, 0, 0, m.h, 0, 0), L.drawObject('Im'), L.popGraphicsState()); } const v = await view(await save(d)); for (const [i, [slot]] of todo.entries()) { say(`Picture ${i + 1} of ${todo.length}…`); slot.blob = await toBlob(await render(await v.getPage(n0 + i + 1), { dpi: 72, clear: true }), 'image/png'); } v.destroy(); }
  return out;
};
async function eachPage(f, say, fn) { const d = await view(f.b); let any = false; for (let i = 1; i <= f.n; i++) { say(`Page ${i} of ${f.n}…`); const p = await d.getPage(i), l = await lines(p); any ||= l.length > 0; await fn(l, p, i); p.cleanup(); } d.destroy(); if (!any) throw new Note('This PDF has no text to read. It is probably a scan: run “PDF OCR” first.'); }
P.toText = async (f, o, say) => { const t = []; await eachPage(f, say, l => { t.push(o.para ? paragraphs(l).map(p => p.str).join('\n\n') : l.map(x => x.str).join('\n')); }); return [{ name: base(f.name) + '.txt', blob: new Blob(['\ufeff' + t.join('\n\n')], { type: 'text/plain' }), text: t.join('\n\n') }]; };
const X = s => s.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const zipFile = async (files, type) => { await loadScript('lib/jszip.min.js'); const z = new JSZip(); for (const k in files) z.file(k, files[k]); return z.generateAsync({ type: 'blob', mimeType: type, compression: 'DEFLATE' }); };
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', CT = 'http://schemas.openxmlformats.org/package/2006/content-types', RL = 'http://schemas.openxmlformats.org/package/2006/relationships', OR = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
P.toWord = async (f, o, say) => {
  const pages = []; await eachPage(f, say, (l, p) => { const v = p.getViewport({ scale: 1 }); pages.push({ ps: paragraphs(l), body: bodySize(l), v }); });
  const body = pages.map((pg, i) => pg.ps.map(p => { const h = p.size > pg.body * 1.2, sz = Math.round(Math.min(p.size, 48) * 2); return `<w:p><w:pPr>${h ? '<w:keepNext/>' : ''}<w:spacing w:after="${h ? 120 : 140}"/></w:pPr><w:r><w:rPr>${h ? '<w:b/>' : ''}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${X(p.str)}</w:t></w:r></w:p>`; }).join('') + (i < pages.length - 1 ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : '')).join(''), v = pages[0].v, tw = x => Math.round(x * 20);
  const type = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  return [{ name: base(f.name) + '.docx', blob: await zipFile({ '[Content_Types].xml': `${XML}<Types xmlns="${CT}"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${type}.main+xml"/></Types>`, '_rels/.rels': `${XML}<Relationships xmlns="${RL}"><Relationship Id="rId1" Type="${OR}/officeDocument" Target="word/document.xml"/></Relationships>`, 'word/document.xml': `${XML}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="${tw(v.width)}" w:h="${tw(v.height)}"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>` }, type) }];
};
function table(ls) { // rows of cells, using the empty vertical gaps as column borders
  const rows = []; for (const l of [...ls].sort((a, b) => a.y - b.y)) { const r = rows.at(-1); if (r && Math.abs(r.y - l.y) < l.size * 0.45) r.items.push(...l.items); else rows.push({ y: l.y, size: l.size, items: [...l.items] }); }
  for (const r of rows) { r.segs = []; for (const i of r.items.filter(i => i.str.trim()).sort((a, b) => a.x - b.x)) { const s = r.segs.at(-1); if (s && i.x - s.e < i.size * 0.9) { s.str += (i.x - s.e > i.size * 0.18 && !/\s$/.test(s.str) ? ' ' : '') + i.str; s.e = i.x + i.w; } else r.segs.push({ x: i.x, e: i.x + i.w, str: i.str }); } }
  const iv = rows.filter(r => r.segs.length > 1).flatMap(r => r.segs.map(s => [s.x, s.e])).sort((a, b) => a[0] - b[0]), cols = []; for (const [a, b] of iv) { const c = cols.at(-1); if (c && a < c[1] + 1) c[1] = Math.max(c[1], b); else cols.push([a, b]); }
  return rows.map(r => { if (r.segs.length < 2 || !cols.length) return [r.segs.map(s => s.str.trim()).join(' ')]; const out = []; for (const s of r.segs) { let k = cols.findIndex(c => (s.x + s.e) / 2 <= c[1] + 1); if (k < 0) k = cols.length - 1; out[k] = (out[k] ? out[k] + ' ' : '') + s.str.trim(); } return Array.from(out, c => c || ''); });
}
const colName = i => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
P.toExcel = async (f, o, say) => {
  const sheets = []; await eachPage(f, say, l => { sheets.push(table(l)); });
  if (o.fmt === 'csv') { const q = c => /[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c; return [{ name: base(f.name) + '.csv', blob: new Blob(['\ufeff' + sheets.flat().map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' }) }]; }
  const all = o.one ? [sheets.flat()] : sheets, type = 'application/vnd.openxmlformats-officedocument.spreadsheetml', files = {}, num = c => { const s = c.replace(/,(?=\d{2,3}(\D|$))/g, ''); return /^-?\d{1,15}(\.\d+)?$/.test(s) && !/^-?0\d/.test(s) ? s : null; };
  all.forEach((rows, i) => { files[`xl/worksheets/sheet${i + 1}.xml`] = `${XML}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows.map((r, y) => `<row r="${y + 1}">${r.map((c, x) => { if (!c) return ''; const n = num(c), a = colName(x) + (y + 1); return n != null ? `<c r="${a}"><v>${n}</v></c>` : `<c r="${a}" t="inlineStr"><is><t xml:space="preserve">${X(c)}</t></is></c>`; }).join('')}</row>`).join('')}</sheetData></worksheet>`; });
  files['[Content_Types].xml'] = `${XML}<Types xmlns="${CT}"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}.sheet.main+xml"/>${all.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${type}.worksheet+xml"/>`).join('')}</Types>`;
  files['_rels/.rels'] = `${XML}<Relationships xmlns="${RL}"><Relationship Id="rId1" Type="${OR}/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
  files['xl/workbook.xml'] = `${XML}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${OR}"><sheets>${all.map((_, i) => `<sheet name="${o.one ? 'All pages' : 'Page ' + (i + 1)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`;
  files['xl/_rels/workbook.xml.rels'] = `${XML}<Relationships xmlns="${RL}">${all.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${OR}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}</Relationships>`;
  return [{ name: base(f.name) + '.xlsx', blob: await zipFile(files, type + '.sheet') }];
};
P.toPpt = async (f, o, say) => {
  await loadScript('lib/jszip.min.js'); await loadScript('lib/pptxgen.min.js'); const pp = new window.PptxGenJS(), d = await view(f.b), v0 = (await d.getPage(1)).getViewport({ scale: 1 }), W = v0.width / 72, H = v0.height / 72; pp.defineLayout({ name: 'PDF', width: W, height: H }); pp.layout = 'PDF';
  for (let i = 1; i <= f.n; i++) {
    say(`Page ${i} of ${f.n}…`); const p = await d.getPage(i), v = p.getViewport({ scale: 1 }), s = pp.addSlide();
    if (o.mode === 'text') { for (const q of await lines(p)) s.addText(q.str, { x: q.x / 72, y: (q.y - q.size) / 72, w: Math.max(q.w * 1.12, 20) / 72, h: q.size * 1.3 / 72, fontSize: Math.max(4, Math.round(q.size * 10) / 10), margin: 0, fontFace: 'Arial', wrap: false, valign: 'top' }); }
    else { const k = Math.min(W / v.width, H / v.height), w = v.width * k, h = v.height * k; s.addImage({ data: (await render(p, { dpi: 150 })).toDataURL('image/jpeg', 0.88), x: (W - w) / 2, y: (H - h) / 2, w, h }); }
  }
  d.destroy(); return [{ name: base(f.name) + '.pptx', blob: await pp.write({ outputType: 'blob' }) }];
};

// ---------- convert to PDF ----------
// Simple documents keep real text; other scripts and full web pages are drawn as pictures.
async function layout(html, o) {
  const doc = await fresh(), dom = new DOMParser().parseFromString(html, 'text/html'), [PW, PH] = PAPER[o.size || 'a4'], M = 56, W = PW - 2 * M; let pg = doc.addPage([PW, PH]), y = PH - M;
  const need = h => { if (y - h < M) { pg = doc.addPage([PW, PH]); y = PH - M; } }, S = +o.font || 11;
  const runs = (el, st = {}) => [...el.childNodes].flatMap(n => { if (n.nodeType === 3) return n.data.replace(/\s+/g, ' ').split(/(?<= )/).filter(Boolean).map(t => ({ t, ...st })); if (n.nodeType !== 1) return []; const g = n.tagName; if (g === 'BR') return [{ br: 1 }]; if (g === 'IMG') return [{ img: n.getAttribute('src') }]; if (/^(UL|OL|TABLE)$/.test(g)) return []; return runs(n, { b: st.b || /^(B|STRONG|TH)$/.test(g), i: st.i || /^(I|EM)$/.test(g) }); });
  const flow = async (rs, x0, w, size, gap, lead = 1.35) => { let ln = [], lw = 0; const flush = async () => { if (!ln.length) return; need(size * lead); y -= size * lead; const j = []; for (const r of ln) { const q = j.at(-1); if (q && !!q.b === !!r.b && !!q.i === !!r.i) { q.t += r.t; q.w += r.w; } else j.push({ ...r }); } let x = x0; for (const r of j) { await text(doc, pg, r.t.replace(/\s+$/, ''), { x, y: y + size * 0.3, size, bold: r.b, italic: r.i }); x += r.w; } ln = []; lw = 0; };
    for (const r of rs) { if (r.br) { if (!ln.length) { need(size); y -= size * lead; } await flush(); continue; } if (r.img) { await flush(); await picture(r.img, x0, w); continue; } if (!ln.length && !r.t.trim()) continue; r.w = (await font(doc, r.b, r.i)).widthOfTextAtSize(r.t, size); while (r.w > w && r.t.length > 1) { let k = Math.floor(r.t.length * w / r.w); const a = { ...r, t: r.t.slice(0, k) }; a.w = (await font(doc, r.b, r.i)).widthOfTextAtSize(a.t, size); await flush(); ln.push(a); await flush(); r.t = r.t.slice(k); r.w = (await font(doc, r.b, r.i)).widthOfTextAtSize(r.t, size); } if (lw + (await font(doc, r.b, r.i)).widthOfTextAtSize(r.t.trimEnd(), size) > w) await flush(); ln.push(r); lw += r.w; } await flush(); y -= gap; };
  const picture = async (src, x0, w) => { if (!/^data:/.test(src || '')) return; const bm = await createImageBitmap(await (await fetch(src)).blob()), c = mkCanvas(bm.width, bm.height); c.getContext('2d').drawImage(bm, 0, 0); const im = await doc.embedPng(await png(c)), k = Math.min(1, w / (im.width * 0.75), (PH - 2 * M) / (im.height * 0.75)) * 0.75; need(im.height * k + 6); y -= im.height * k + 6; pg.drawImage(im, { x: x0, y, width: im.width * k, height: im.height * k }); };
  const block = async (el, ind = 0) => { for (const n of el.childNodes) { if (n.nodeType === 3) { if (n.data.trim()) await flow([{ t: n.data.trim() }], M + ind, W - ind, S, 6); continue; } if (n.nodeType !== 1) continue; const g = n.tagName, h = g.match(/^H([1-6])$/);
    if (h) { const z = S * [2.1, 1.65, 1.35, 1.2, 1.1, 1][h[1] - 1]; if (y < PH - M) y -= z * 0.4; need(z * 3); await flow(runs(n, { b: true }), M, W, z, z * 0.35, 1.25); }
    else if (g === 'UL' || g === 'OL') { let k = 1; for (const li of n.children) { need(S * 1.35); const y0 = y - S * 1.35 + S * 0.3; await text(doc, pg, g === 'OL' ? k++ + '.' : '•', { x: M + ind + 4, y: y0, size: S }); await flow(runs(li), M + ind + 20, W - ind - 20, S, 3); for (const c of li.children) if (/^(UL|OL)$/.test(c.tagName)) await block({ childNodes: [c] }, ind + 18); } y -= 4; }
    else if (g === 'TABLE') { const rows = [...n.querySelectorAll('tr')], nc = Math.max(...rows.map(r => r.children.length), 1), cw = W / nc; for (const r of rows) { let top = y, low = y; const L = window.PDFLib; const est = Math.max(...await Promise.all([...r.children].map(async c => { const s = c.textContent.trim(); return Math.ceil((await font(doc)).widthOfTextAtSize(s, S * 0.92) / (cw - 12) + 0.2) * S * 1.3 + 8; }))); need(Math.min(est, PH - 2 * M)); top = low = y; const p0 = pg; for (const [i, c] of [...r.children].entries()) { y = top - 4; await flow(runs(c, { b: c.tagName === 'TH' }), M + i * cw + 6, cw - 12, S * 0.92, 2, 1.3); if (pg === p0) low = Math.min(low, y); } low -= 3; if (pg === p0) for (let i = 0; i < r.children.length; i++) pg.drawRectangle({ x: M + i * cw, y: low, width: cw, height: top - low, borderWidth: 0.6, borderColor: L.rgb(0.6, 0.6, 0.65) }); y = low; } y -= 10; }
    else if (g === 'HR') { need(500 * 2); }
    else if (/^(DIV|SECTION|ARTICLE|BODY|BLOCKQUOTE)$/.test(g) && n.querySelector('p,h1,h2,h3,ul,ol,table,div')) await block(n, ind);
    else await flow(runs(n), M + ind, W - ind, S, S * 0.6); } };
  await block(dom.body); if (o.title) doc.setTitle(o.title); return save(doc);
}
async function pageShot(html, o, say) { // whole web page → pages
  await loadScript('lib/html2canvas.min.js'); const [PW, PH] = PAPER[o.size || 'a4'], land = o.orient === 'l', pw = land ? PH : PW, ph = land ? PW : PH, m = (+o.margin || 0) * MM, vw = +o.width || 794, fr = document.createElement('iframe');
  fr.setAttribute('sandbox', 'allow-same-origin'); fr.style.cssText = `position:fixed;left:-20000px;top:0;width:${vw}px;height:1200px;border:0;background:#fff`; fr.srcdoc = html; document.body.append(fr);
  try {
    await new Promise(r => { fr.onload = r; setTimeout(r, 8000); }); await fr.contentDocument.fonts?.ready; const el = fr.contentDocument.documentElement; fr.style.height = el.scrollHeight + 'px'; say?.('Drawing the page…');
    let c; try { c = await html2canvas(fr.contentDocument.body, { scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff', windowWidth: vw, width: vw, height: el.scrollHeight }); } catch { throw new Note('This page uses styles that cannot be drawn here. Open it in your browser, press Ctrl+P and choose “Save as PDF”.'); }
    const doc = await fresh(), k = (pw - 2 * m) / c.width, step = Math.floor((ph - 2 * m) / k), x = c.getContext('2d', { willReadFrequently: true }); let y = 0;
    while (y < c.height - 4) { let h = Math.min(step, c.height - y); if (y + h < c.height) { const lim = Math.floor(step * 0.2), d = x.getImageData(0, y + h - lim, c.width, lim).data; for (let r = lim - 1; r > 0; r--) { let same = true; const s = r * c.width * 4; for (let i = 4; i < c.width * 4; i += 4) if (Math.abs(d[s + i] - d[s]) + Math.abs(d[s + i + 1] - d[s + 1]) + Math.abs(d[s + i + 2] - d[s + 2]) > 12) { same = false; break; } if (same) { h = h - lim + r; break; } } }
      const p = mkCanvas(c.width, h); p.getContext('2d').drawImage(c, 0, -y); const im = await doc.embedJpg(await jpeg(p, 0.9)); doc.addPage([pw, ph]).drawImage(im, { x: m, y: ph - m - h * k, width: c.width * k, height: h * k }); y += h; }
    return save(doc);
  } finally { fr.remove(); }
}
const plain = html => new DOMParser().parseFromString(html, 'text/html').body.textContent;
const CSSDOC = '<style>body{font:15px/1.5 "Google Sans","Noto Sans Devanagari",Arial,sans-serif;margin:0;color:#111}h1{font-size:30px}h2{font-size:23px}img{max-width:100%}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:4px 8px}</style>';
P.docPdf = async (html, o, say) => { if (!plain(html).trim() && !/<img/i.test(html)) throw new Note('There is no text to put in the PDF yet.'); return isLatin(plain(html).replace(/[\n\t\r]/g, ' ')) ? layout(html, o) : pageShot(CSSDOC + html, { ...o, margin: 18, width: 680 }, say); };
P.webPdf = async (html, o, say) => { if (!html?.trim()) throw new Note('Choose an HTML file, or paste the page code.'); return pageShot(html, o, say); };
P.word = async (b, o, say) => { await loadScript('lib/mammoth.min.js'); let r; try { r = await mammoth.convertToHtml({ arrayBuffer: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }); } catch { throw new Note('Only .docx files can be read. In Word, use “Save as” and choose .docx.'); } return P.docPdf(r.value, o, say); };

// ---------- OCR ----------
P.ocr = async (f, o, say) => {
  await loadScript('lib/ocr/tesseract.min.js'); const u = p => new URL('lib/ocr/' + p, location.href).href; let pageNo = 0, w;
  say('Loading the text reader…');
  try { w = await Tesseract.createWorker(o.lang.split('+'), 1, { workerPath: u('worker.min.js'), corePath: u('tesseract-core-simd-lstm.wasm.js'), langPath: u('').replace(/\/$/, ''), workerBlobURL: false, gzip: true, logger: m => { if (m.status === 'recognizing text') say(`Reading page ${pageNo} of ${f.n}… ${Math.round(m.progress * 100)}%`); } }); }
  catch (e) { console.error(e); throw new Note('The text reader could not be loaded. Check your connection and try again.'); }
  try {
    const d = await view(f.b), out = await load(f.b), t = [];
    for (let i = 1; i <= f.n; i++) {
      pageNo = i; const c = await render(await d.getPage(i), { dpi: 220 }), { data } = await w.recognize(c, { pdfTitle: base(f.name), pdfTextOnly: true }, { text: true, pdf: o.out !== 'txt' }); t.push(data.text);
      if (o.out !== 'txt' && data.pdf) { const s = await load(new Uint8Array(data.pdf)), p = out.getPage(i - 1), sp = s.getPage(0), fr = frame(sp), dst = frame(p); await place(out, p, sp, mul([dst.W / fr.W, 0, 0, dst.H / fr.H, 0, 0], dst.m)); }
    }
    d.destroy(); if (!t.join('').trim()) throw new Note('No text was found on these pages.'); const T = { name: base(f.name) + '.txt', blob: new Blob(['\ufeff' + t.join('\n\n')], { type: 'text/plain' }), text: t.join('\n\n') };
    return o.out === 'txt' ? [T] : [pdfOut(base(f.name) + '-searchable.pdf', await save(out)), T];
  } finally { w.terminate(); }
};

// ---------- compare ----------
P.words = (a, b) => { // longest common words
  const A = a.split(/\s+/).filter(Boolean), B = b.split(/\s+/).filter(Boolean); if (A.length * B.length > 9e6) return null; const n = B.length + 1, t = new Uint16Array((A.length + 1) * n); for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) t[i * n + j] = A[i] === B[j] ? t[(i + 1) * n + j + 1] + 1 : Math.max(t[(i + 1) * n + j], t[i * n + j + 1]);
  const out = []; const add = (k, w) => { const l = out.at(-1); if (l?.k === k) l.t += ' ' + w; else out.push({ k, t: w }); }; let i = 0, j = 0; while (i < A.length || j < B.length) { if (i < A.length && j < B.length && A[i] === B[j]) { add('=', A[i++]); j++; } else if (j >= B.length || (i < A.length && t[(i + 1) * n + j] >= t[i * n + j + 1])) add('-', A[i++]); else add('+', B[j++]); } return out;
};
P.diffPage = async (pa, pb) => {
  const W = 900, a = pa && await render(pa, { width: W }), b = pb && await render(pb, { width: W }); if (!a || !b) return { a, b, n: -1 };
  const h = Math.min(a.height, b.height), da = a.getContext('2d').getImageData(0, 0, W, h).data, xb = b.getContext('2d'), db = xb.getImageData(0, 0, W, h).data, C = 12, cols = Math.ceil(W / C), hit = new Set(); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 120) hit.add(Math.floor(y / C) * cols + Math.floor(x / C)); }
  for (const [c, col] of [[a, 'rgba(226,60,60,.28)'], [b, 'rgba(28,150,70,.28)']]) { const x = c.getContext('2d'); x.fillStyle = col; for (const k of hit) x.fillRect((k % cols) * C, Math.floor(k / cols) * C, C, C); }
  return { a, b, n: hit.size + (a.height !== b.height ? 1 : 0) };
};
})();
