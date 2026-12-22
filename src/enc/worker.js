// Image encoder worker — libwebp and libavif (Apache-2.0 / BSD, via Squoosh / @jsquash, see LICENSE*.txt).
// Receives raw RGBA pixels, returns encoded bytes. Runs off the main thread so the page stays responsive.

const WEBP_DEFAULTS = {
  quality: 75, target_size: 0, target_PSNR: 0, method: 4, sns_strength: 50,
  filter_strength: 60, filter_sharpness: 0, filter_type: 1, partitions: 0,
  segments: 4, pass: 1, show_compressed: 0, preprocessing: 0, autofilter: 0,
  partition_limit: 0, alpha_compression: 1, alpha_filtering: 1, alpha_quality: 100,
  lossless: 0, exact: 0, image_hint: 0, emulate_jpeg_size: 0, thread_level: 0,
  low_memory: 0, near_lossless: 100, use_delta_palette: 0, use_sharp_yuv: 0,
};
const AVIF_DEFAULTS = {
  quality: 50, qualityAlpha: -1, denoiseLevel: 0, tileColsLog2: 0, tileRowsLog2: 0,
  speed: 6, subsample: 1, chromaDeltaQ: false, sharpness: 0, tune: 0,
  enableSharpYUV: false, bitDepth: 8, lossless: false,
};

function b64ToBytes(b64) {
  const bin = atob(b64), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function hasSimd() {
  try {
    return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]));
  } catch { return false; }
}

const mods = {};
function getModule(codec) {
  if (!mods[codec]) mods[codec] = (async () => {
    let pair;
    if (codec === 'avif') pair = [import('./avif_enc.js'), import('./wasm_avif.js')];
    else pair = hasSimd() ? [import('./webp_enc_simd.js'), import('./wasm_simd.js')] : [import('./webp_enc.js'), import('./wasm_base.js')];
    const [{ default: factory }, { default: b64 }] = await Promise.all(pair);
    return factory({ noInitialRun: true, wasmBinary: b64ToBytes(b64) });
  })();
  return mods[codec];
}

self.onmessage = async (e) => {
  const { id, type, codec = 'webp', data, width, height, options } = e.data;
  try {
    const mod = await getModule(codec);
    if (type === 'ping') { self.postMessage({ id, ok: true }); return; }
    let out;
    if (codec === 'avif') {
      const o = { ...AVIF_DEFAULTS, ...options };
      if (o.lossless) { o.quality = 100; o.qualityAlpha = -1; o.subsample = 3; }
      out = mod.encode(new Uint8Array(data), width, height, o);
    } else {
      out = mod.encode(new Uint8ClampedArray(data), width, height, { ...WEBP_DEFAULTS, ...options });
    }
    if (!out) throw new Error('Encoding error');
    const buf = out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
    self.postMessage({ id, ok: true, buf }, [buf]);
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err && err.message || err) });
  }
};
