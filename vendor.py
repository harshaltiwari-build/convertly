"""Downloads the open-source libraries Convertly uses, checks them, and places them in the built site.

Every version is pinned and every download is checked against its SHA-256. Files are cached in .cache/.
"""
import base64, gzip, hashlib, io, pathlib, re, sys, tarfile, urllib.request

NPM = 'https://registry.npmjs.org/'
SOURCES = {
    'webp': (NPM + '@jsquash/webp/-/webp-1.5.0.tgz', 'b543cb1fc17e99c31e992a71d70da570d1bc1871ce3a88440df067e5b2e6ee9e'),
    'avif': (NPM + '@jsquash/avif/-/avif-2.1.1.tgz', 'b6c6204b63f9cb17aac7d6ee92b8a4aeba2403dccd49ffc9a93b778923049b5b'),
    'heic2any': (NPM + 'heic2any/-/heic2any-0.0.4.tgz', '510dbabc44f5940689b1779fff552584a1c4df434c0cc83c3be3258b2ace1995'),
    'pdfjs': (NPM + 'pdfjs-dist/-/pdfjs-dist-3.11.174.tgz', '11402926f38e7d5c71e63f4c3fdcfcb9172afd5bd202900994cecfa8ee7a98c4'),
    'ort': (NPM + 'onnxruntime-web/-/onnxruntime-web-1.17.3.tgz', '030e82b5f637a4246d83597a011822353b7f7db683958c27c12f9d33643879bd'),
    'upng': (NPM + 'upng-js/-/upng-js-2.1.0.tgz', 'f9aba5cb21db38a737c5ca21ce4274432b24f365bf1eab0375bd41871c1aeffc'),
    'pako': (NPM + 'pako/-/pako-1.0.11.tgz', '0d4028dc0352a740c30cbfd772917f2744986d42bfa0b06ec7642bffe7ad3941'),
    'gifenc': (NPM + 'gifenc/-/gifenc-1.0.3.tgz', '29470c10132cd66ecac3b4da025b57ab9ec35df6e40215947f22eb2f14a128d4'),
    'jszip': (NPM + 'jszip/-/jszip-3.10.1.tgz', '5117f4a2a645aeb307bf3b829c575ad58135cc97e75291e594532ab5b5b21b23'),
    'pdf-lib': (NPM + 'pdf-lib/-/pdf-lib-1.17.1.tgz', 'a7cc1eaf12e41e612a7be581162a63b18118aefc01e90f6a1f35347b1f324a1c'),
    'qpdf': (NPM + '@neslinesli93/qpdf-wasm/-/qpdf-wasm-0.3.1.tgz', 'bdb7c4a6b55a096771c738c2410387a8cd55dccbcaa0cd4762337c88896e8728'),
    'tesseract': (NPM + 'tesseract.js/-/tesseract.js-7.0.0.tgz', '9a93bf51c3387f945d10a24bf8b3a4bf2e45c7c7161b8242aafbaf9d3c4b606a'),
    'tesseract-core': (NPM + 'tesseract.js-core/-/tesseract.js-core-7.0.0.tgz', 'ba584355515eaff877552022853c0e71f2cb70466e759d1d6940484929718ee0'),
    'ocr-eng': (NPM + '@tesseract.js-data/eng/-/eng-1.0.0.tgz', 'c9bddf2e2f0a214ac7918f3f4a3caf45e09ce8674fe26662ae7787ac8927f7bb'),
    'ocr-hin': (NPM + '@tesseract.js-data/hin/-/hin-1.0.0.tgz', '42993832c06b5ccf7d98c6197b8d5cc6e1ebd8d71af07be453a8f28e0322c9b8'),
    'html2canvas': (NPM + 'html2canvas/-/html2canvas-1.4.1.tgz', '542536a762933dadf7605b275ae096a31734ab3cf488069b7d75523c309f5b12'),
    'mammoth': (NPM + 'mammoth/-/mammoth-1.13.1.tgz', '1cd9a789b525f3e1ea57a1d3a0f7362170378dc784762d728d6e4a4ea7ac1395'),
    'pptxgenjs': (NPM + 'pptxgenjs/-/pptxgenjs-4.0.1.tgz', '305e8870cc03c4402efb99d4a62cb73f611af64998b8988915d6c65b7fe7a5f0'),
    'silueta': ('https://github.com/danielgatis/rembg/releases/download/v0.0.0/silueta.onnx', '75da6c8d2f8096ec743d071951be73b4a8bc7b3e51d9a6625d63644f90ffeedb'),
}
# output path: (source, path inside the package)
COPY = {
    'enc/webp_enc.js': ('webp', 'codec/enc/webp_enc.js'),
    'enc/webp_enc_simd.js': ('webp', 'codec/enc/webp_enc_simd.js'),
    'enc/avif_enc.js': ('avif', 'codec/enc/avif_enc.js'),
    'lib/heic2any.min.js': ('heic2any', 'dist/heic2any.min.js'),
    'lib/pdf.min.js': ('pdfjs', 'build/pdf.min.js'),
    'lib/pdf.worker.min.js': ('pdfjs', 'build/pdf.worker.min.js'),
    'lib/ort/ort.wasm.min.js': ('ort', 'dist/ort.wasm.min.js'),
    'lib/ort/ort-wasm-simd.wasm': ('ort', 'dist/ort-wasm-simd.wasm'),
    'lib/UPNG.js': ('upng', 'UPNG.js'),
    'lib/pako.min.js': ('pako', 'dist/pako.min.js'),
    'lib/jszip.min.js': ('jszip', 'dist/jszip.min.js'),
    'lib/pdf-lib.min.js': ('pdf-lib', 'dist/pdf-lib.min.js'),
    'lib/qpdf.js': ('qpdf', 'dist/qpdf.js'),
    'lib/html2canvas.min.js': ('html2canvas', 'dist/html2canvas.min.js'),
    'lib/mammoth.min.js': ('mammoth', 'mammoth.browser.min.js'),
    'lib/pptxgen.min.js': ('pptxgenjs', 'dist/pptxgen.min.js'),
    'lib/ocr/tesseract.min.js': ('tesseract', 'dist/tesseract.min.js'),
    'lib/ocr/worker.min.js': ('tesseract', 'dist/worker.min.js'),
    'lib/ocr/tesseract-core-simd-lstm.wasm.js': ('tesseract-core', 'tesseract-core-simd-lstm.wasm.js'),
    'lib/ocr/eng.traineddata.gz': ('ocr-eng', '4.0.0_best_int/eng.traineddata.gz'),
    'lib/ocr/hin.traineddata.gz': ('ocr-hin', '4.0.0_best_int/hin.traineddata.gz'),
}
# WebAssembly stored as Base64 modules, so it also loads where fetching .wasm is blocked
WASM = {
    'enc/wasm_base.js': ('webp', 'codec/enc/webp_enc.wasm'),
    'enc/wasm_simd.js': ('webp', 'codec/enc/webp_enc_simd.wasm'),
    'enc/wasm_avif.js': ('avif', 'codec/enc/avif_enc.wasm'),
    'lib/qpdf-wasm.js': ('qpdf', 'dist/qpdf.wasm'),
}
MODEL_PART = 12_000_000  # bytes per part; js/app.js expects three parts


def get(name, cache):
    url, want = SOURCES[name]
    f = cache / f'{name}{pathlib.PurePosixPath(url).suffix}'
    if not f.exists():
        print('downloading', name)
        with urllib.request.urlopen(url, timeout=300) as r:
            f.write_bytes(r.read())
    data = f.read_bytes()
    if hashlib.sha256(data).hexdigest() != want:
        f.unlink()
        sys.exit(f'{name}: checksum does not match, stopping')
    return data


def install(out, root):
    cache = root / '.cache'
    cache.mkdir(exist_ok=True)
    data = {n: get(n, cache) for n in SOURCES}
    tars = {n: tarfile.open(fileobj=io.BytesIO(d)) for n, d in data.items() if n != 'silueta'}
    read = lambda s, p: tars[s].extractfile('package/' + p).read()

    def put(path, content):
        f = out / path
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(content)

    for path, (s, p) in COPY.items():
        put(path, read(s, p))
    for path, (s, p) in WASM.items():
        put(path, b'export default "' + base64.b64encode(read(s, p)) + b'";\n')
    put('lib/gifenc.esm.js', re.sub(rb'//# sourceMappingURL.*\n?', b'', read('gifenc', 'dist/gifenc.esm.js')))
    model = gzip.compress(data['silueta'], 9, mtime=0)
    for i in range(0, len(model), MODEL_PART):
        n = i // MODEL_PART
        put(f'lib/silueta-{n + 1}.js', f'(window.CUTOUT_PARTS||={{}})[{n}]="'.encode() + base64.b64encode(model[i:i + MODEL_PART]) + b'";\n')
