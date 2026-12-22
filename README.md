<div align="center">

<img src="docs/social.png" alt="Convertly: smaller images, same quality, nothing uploaded" width="760">

# Your images never needed to be uploaded.

**50 PDF tools, plus everything for images and GIFs, inside your browser.**<br>
No upload. No sign-up. No watermark. No daily limit.

### [Try it now →](https://harshaltiwari-build.github.io/convertly/)

[![MIT licence](https://img.shields.io/badge/licence-MIT-4a2be1)](LICENSE)
[![Deploy](https://github.com/harshaltiwari-build/convertly/actions/workflows/pages.yml/badge.svg)](https://github.com/harshaltiwari-build/convertly/actions/workflows/pages.yml)
[![Stars](https://img.shields.io/github/stars/harshaltiwari-build/convertly?color=4a2be1)](https://github.com/harshaltiwari-build/convertly/stargazers)

![Convertly converting files, comparing the result and removing a background](docs/demo.gif)

</div>

## Why it exists

To make a picture smaller, most converter sites ask you to send it to their server first. That includes your passport scan, your client's unreleased product and your family photos.

Browsers can do that work themselves now. So Convertly does: open the page, drop your files, download the result. Install it as an app and it converts images offline too.

## What that looks like

Measured with the “Same quality” setting:

| File | Before | After | Change |
|---|---|---|---|
| Screenshot (PNG) | 34.6 KB | **4.2 KB** | every pixel identical |
| Product photo (PNG) | 666 KB | **315 KB** | every pixel identical |
| Photo (JPG) | 87 KB | **69 KB** | looks the same |

You don't have to take the label's word for it. After a lossless conversion, Convertly opens the new file and compares it with your original, pixel by pixel.

## Everything in one tab

| | |
|---|---|
| 🔄 **Convert** | PNG, JPG, WebP, HEIC, GIF, SVG, AVIF, BMP and PDF pages to WebP, PNG, JPG or AVIF |
| 📉 **Hit a file size** | “Under 100 KB” for that upload form. Type the number, get the best quality that fits |
| ✂️ **Remove backgrounds** | An AI model that runs on your device |
| 📐 **Resize** | One-tap sizes for Instagram, YouTube, WhatsApp, Amazon and link previews |
| 🎨 **Edit** | Crop, rotate, adjust, sharpen, add a watermark |
| 📄 **PDF** | 50 tools, listed below |
| 🎬 **Video** | Clip to GIF or animated WebP, GIF to MP4 |
| ⭐ **Favicons** | Every size your site needs, plus the code |
| 📍 **Strip metadata** | See the GPS location hidden in a photo. It is gone from every file you make |
| 🌏 **English and हिन्दी** | Light and dark, phone and desktop |

### The PDF tools

| | |
|---|---|
| **Merge and split** | Merge, alternate & mix, rearrange, split by page, bookmark, text or size, split in half, extract pages |
| **Edit and sign** | Edit, change text, fill & sign, create forms, redact, watermark, page numbers, header & footer, Bates numbers, bookmarks, metadata |
| **Change pages** | Remove, rotate, crop, resize, flip, pages per sheet, overlay |
| **Convert** | PDF to Word, Excel, PowerPoint, text and images; images, Word and HTML to PDF; create from scratch; extract images |
| **Protect** | AES-256 password, unlock with your password, flatten |
| **Improve and check** | Compress, OCR in English and Hindi, compare, deskew, grayscale, repair, web optimize, remove annotations, rename, workflows |

Redaction really removes the text: marked pages are rebuilt as pictures, so there is nothing left under the black box to copy.

## Run your own copy

You need Python 3. There are no packages to install.

```sh
git clone https://github.com/harshaltiwari-build/convertly
cd convertly
python3 build.py
python3 -m http.server 8000 --directory dist
```

The first build downloads about 150 MB of open-source encoders and models, and checks each one against a fixed checksum. After that, `dist/` is a plain static site you can host anywhere.

<details>
<summary><b>Host it on your own domain</b></summary>

Build with your address to add canonical links, `sitemap.xml` and `robots.txt`:

```sh
python3 build.py --site https://example.com
```

On a fork, open **Settings → Pages** and set the source to **GitHub Actions**. Every push to `main` then deploys the site.

Analytics are off. To turn them on for your copy, add an ID in `src/js/config.js`.
</details>

<details>
<summary><b>How it works</b></summary>

| Path | What it does |
|---|---|
| `src/js/app.js` | Converting, resizing, editing, images to PDF, favicons |
| `src/js/extras.js` | Video, per-file format, install |
| `src/js/pdf-core.js` | The PDF engine: one function per tool |
| `src/js/pdf-ui.js` | PDF tool screens, page picker, editor, workflows |
| `src/js/i18n.js` | Hindi |
| `src/enc/worker.js` | Runs libwebp and libavif (WebAssembly) off the main thread |
| `build.py`, `pages_pdf.py`, `seo.py` | Create the site and one page per tool, with its title, description and links |
| `vendor.py` | Downloads and verifies the libraries |

There is no framework and no bundler. Lossless pixels are read through WebGL, because a 2D canvas rounds semi-transparent colours.
</details>

## Honest limits

- Background removal downloads about 47 MB the first time you use it. It can struggle with logos and busy scenes, and warns you when a cut-out looks doubtful.
- PDF to Word keeps text and headings, not the exact layout. Word to PDF is for simple documents.
- A website cannot open another website for you, so “Webpage to PDF” takes an HTML file or pasted code, not a link.
- Signatures are pictures of your signature, not certificate-based digital signatures.
- OCR makes mistakes on faint or handwritten pages.
- Reading animated GIFs needs Chrome, Edge or a recent Firefox.
- The page loads its fonts from Google Fonts. Your files stay on your device.

## Help it grow

- ⭐ **Star it** if it saved you an upload. That is how other people find it.
- 🐛 [Report a bug or ask for a feature](https://github.com/harshaltiwari-build/convertly/issues)
- 🌍 Add your language: copy the Hindi list in `src/js/i18n.js` and open a pull request

## Licence

Created by **Harshal Tiwari**. [MIT licence](LICENSE): use it, change it, ship it. The libraries keep their own licences, listed in [THIRD_PARTY.md](THIRD_PARTY.md).
