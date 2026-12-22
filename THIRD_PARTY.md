# Third-party software

Convertly's own code is under the MIT License. `vendor.py` downloads the projects below when you build the site. They belong to their authors and keep their own licences.

| Files | Project | Licence |
|---|---|---|
| `dist/enc/webp_*`, `dist/enc/wasm_simd.js`, `dist/enc/wasm_base.js` | [jSquash](https://github.com/jamsinclair/jSquash) / [Squoosh](https://github.com/GoogleChromeLabs/squoosh), containing [libwebp](https://chromium.googlesource.com/webm/libwebp) | Apache-2.0; libwebp is BSD-3-Clause |
| `dist/enc/avif_enc.js`, `dist/enc/wasm_avif.js` | jSquash / Squoosh, containing [libavif](https://github.com/AOMediaCodec/libavif) and [libaom](https://aomedia.googlesource.com/aom/) | Apache-2.0; libavif and libaom are BSD-2-Clause |
| `dist/lib/heic2any.min.js` | [heic2any](https://github.com/alexcorvi/heic2any), containing [libheif](https://github.com/strukturag/libheif) | MIT; libheif is LGPL-3.0 |
| `dist/lib/pdf*.js` | [PDF.js](https://github.com/mozilla/pdf.js) | Apache-2.0 |
| `dist/lib/ort/` | [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) | MIT |
| `dist/lib/silueta-*.js` | Silueta, a compact [U²-Net](https://github.com/xuebinqin/U-2-Net) model distributed by [rembg](https://github.com/danielgatis/rembg). Stored compressed, as Base64, in parts | U²-Net is Apache-2.0; rembg is MIT |
| `dist/lib/UPNG.js` | [UPNG.js](https://github.com/photopea/UPNG.js) | MIT |
| `dist/lib/pako.min.js` | [pako](https://github.com/nodeca/pako) | MIT and Zlib |
| `dist/lib/jszip.min.js` | [JSZip](https://github.com/Stuk/jszip) | MIT (dual-licensed MIT / GPL-3.0) |
| `dist/lib/pdf-lib.min.js` | [pdf-lib](https://github.com/Hopding/pdf-lib) | MIT |
| `dist/lib/qpdf.js`, `dist/lib/qpdf-wasm.js` | [qpdf-wasm](https://www.npmjs.com/package/@neslinesli93/qpdf-wasm), containing [qpdf](https://github.com/qpdf/qpdf) | ISC; qpdf is Apache-2.0 |
| `dist/lib/ocr/` | [Tesseract.js](https://github.com/naptha/tesseract.js), containing [Tesseract](https://github.com/tesseract-ocr/tesseract) and its English and Hindi data | Apache-2.0 |
| `dist/lib/html2canvas.min.js` | [html2canvas](https://github.com/niklasvh/html2canvas) | MIT |
| `dist/lib/mammoth.min.js` | [Mammoth](https://github.com/mwilliamson/mammoth.js) | BSD-2-Clause |
| `dist/lib/pptxgen.min.js` | [PptxGenJS](https://github.com/gitbrend/PptxGenJS) | MIT |
| `dist/lib/gifenc.esm.js` | [gifenc](https://github.com/mattdesl/gifenc) | MIT |

Licence texts are in [`licenses/`](licenses).
