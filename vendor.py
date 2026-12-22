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
}
# WebAssembly stored as Base64 modules, so it also loads where fetching .wasm is blocked
WASM = {
    'enc/wasm_base.js': ('webp', 'codec/enc/webp_enc.wasm'),
    'enc/wasm_simd.js': ('webp', 'codec/enc/webp_enc_simd.wasm'),
    'enc/wasm_avif.js': ('avif', 'codec/enc/avif_enc.wasm'),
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
