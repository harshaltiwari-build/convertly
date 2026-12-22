"""Builds the site: copies src/ to dist/ and writes one page per tool. --site adds canonical links, sitemap.xml and robots.txt."""
from datetime import date
import json, re, html, argparse, pathlib, shutil
import vendor
ap=argparse.ArgumentParser(description='Build Convertly into dist/')
ap.add_argument('--out',default='dist'); ap.add_argument('--site',default='',help='public address, e.g. https://example.com')
a=ap.parse_args()
root=pathlib.Path(__file__).resolve().parent; out=pathlib.Path(a.out)
shutil.copytree(root/'src',out,dirs_exist_ok=True); shutil.copytree(root/'licenses',out/'licenses',dirs_exist_ok=True)
vendor.install(out,root)
src=(root/'src'/'index.html').read_text(encoding='utf-8')
E=html.escape
# slug, H1, meta description, preset, intro, [steps], [(q, a)]
P=[
('png-to-webp','PNG to WebP converter','Convert PNG to WebP free in your browser. Keep every pixel and transparency, with smaller files. No upload, no sign-up.',{'tab':'convert','check':['fWebp','wSmart'],'from':'PNG'},
 'WebP stores the same picture in less space than PNG. Lossless WebP keeps every pixel and the transparent background, which makes it a good fit for logos, icons and screenshots on a website.',
 ['Drop in your PNG files.','Leave WebP on “Same quality”, or choose “Smallest file” for photos.','Download one file, or all of them as a ZIP.'],
 [('Will my PNG lose quality?','Not with “Pixel-perfect”: the WebP decodes to the same pixels. “Same quality” uses lossless first, and only switches to a very high quality setting when lossless would be bigger than your original.'),('Does WebP keep a transparent background?','Yes. WebP supports full transparency in both lossless and lossy modes.')]),
('jpg-to-webp','JPG to WebP converter','Convert JPG photos to WebP free, on your own device. Smaller files that look the same, in batches.',{'tab':'convert','check':['fWebp','wSmart'],'from':'JPG'},
 'JPG photos are already compressed, so a pixel-perfect copy is usually bigger. This converter uses a high quality WebP setting instead, which looks the same and normally takes less space.',
 ['Drop in your JPG photos.','Keep “Same quality”, or pick “Smallest file” and set the quality yourself.','Compare before and after with the ⇆ button, then download.'],
 [('How much smaller will my photos be?','It depends on how hard the JPG was already compressed. High quality photos from a camera shrink a lot; photos already saved for the web shrink less. The size of each file is shown before you download.'),('Why did “Pixel-perfect” make my JPG bigger?','Lossless WebP has to store every JPG artefact exactly. For photos, use “Same quality” or “Smallest file”.')]),
('webp-to-png','WebP to PNG converter','Convert WebP images to PNG free. Lossless, with transparency, for programs that cannot open WebP.',{'tab':'convert','check':['fPng','pLossless'],'from':'WebP'},
 'Some design programs, printers and upload forms still refuse WebP. PNG opens everywhere and keeps transparency, so it is the safe choice when you need to edit the picture.',
 ['Drop in your WebP files.','PNG is already selected, in lossless mode.','Download the PNG files.'],
 [('Why is the PNG larger than the WebP?','PNG compresses less efficiently. The picture is the same, it just takes more space. “Reduce colours” makes graphics much smaller.'),('What happens to an animated WebP?','PNG holds a single picture, so only the first frame is saved.')]),
('webp-to-jpg','WebP to JPG converter','Turn WebP images into JPG free, in your browser. Choose the quality and the background colour.',{'tab':'convert','check':['fJpg'],'from':'WebP'},
 'Saved a picture from a website and got a .webp file you cannot use? JPG opens in every phone, printer, office program and upload form.',
 ['Drop in your WebP files.','Set the quality. 80 to 92 suits most photos.','Pick a background colour if the picture has transparent areas, then download.'],
 [('What happens to transparent areas?','JPG has no transparency, so they are filled with the colour you choose. White is the default.'),('Which quality should I use?','80 is a good balance. Use 92 for printing or if you will edit the picture again.')]),
('heic-to-jpg','HEIC to JPG converter','Convert iPhone HEIC photos to JPG free. Nothing is uploaded, and location data is removed.',{'tab':'convert','check':['fJpg'],'from':'HEIC'},
 'iPhones save photos as HEIC, which many Windows programs and websites cannot open. This converter reads the photo on your own device, so private pictures never leave it.',
 ['Choose your HEIC photos, or drop them in.','Set the JPG quality.','Download the photos one by one or as a ZIP.'],
 [('Is the GPS location kept?','No. Camera details, dates and GPS location are left out of every file Convertly makes. Open “File info” on a photo to see its size and format.'),('Can my iPhone save JPG in the first place?','Yes. In the iPhone camera settings, choose the “Most Compatible” format. New photos are then saved as JPG.')]),
('png-to-jpg','PNG to JPG converter','Convert PNG to JPG free, with your choice of quality and background colour. Works in batches.',{'tab':'convert','check':['fJpg'],'from':'PNG'},
 'A photo saved as PNG can be many times larger than it needs to be. JPG is made for photos and is accepted by practically every website and form.',
 ['Drop in your PNG files.','Choose the quality and the colour for transparent areas.','Download the JPG files.'],
 [('Should I convert a logo to JPG?','Usually not. JPG blurs sharp edges and drops transparency. Keep logos as PNG or lossless WebP.'),('Can I reach an exact file size?','Yes. Open the Resize tab and type a target size in KB. Convertly finds the best quality that fits.')]),
('jpg-to-png','JPG to PNG converter','Convert JPG to PNG free in your browser. Good before editing, so the picture is not compressed again.',{'tab':'convert','check':['fPng','pLossless'],'from':'JPG'},
 'Every time a JPG is saved again it loses a little detail. Converting to PNG first stops that, which helps when you plan to edit a picture several times.',
 ['Drop in your JPG files.','PNG is already selected.','Download the PNG files.'],
 [('Does PNG improve the quality of a JPG?','No. Detail that JPG already removed cannot come back. PNG only stops further loss.'),('Will the background become transparent?','No. Converting never changes the background. To cut out the subject, use the separate “Remove image backgrounds” page.')]),
('avif-to-jpg','AVIF to JPG converter','Convert AVIF images to JPG free, on your device, so they open in any program.',{'tab':'convert','check':['fJpg'],'from':'AVIF'},
 'AVIF files are very small, but many editors and upload forms do not accept them yet. JPG is the format that works everywhere.',
 ['Drop in your AVIF files.','Set the quality.','Download the JPG files.'],
 [('My browser cannot open the file. Why?','Reading AVIF needs a browser that supports it, such as a current Chrome, Edge, Firefox or Safari. Update the browser and try again.'),('Will the JPG be larger?','Almost always, because AVIF compresses photos better than JPG.')]),
('png-to-avif','PNG to AVIF converter','Convert PNG to AVIF free in your browser for the smallest photo files on your website.',{'tab':'convert','check':['fAvif'],'from':'PNG'},
 'AVIF is one of the most efficient formats for photos on the web and it supports transparency. It takes longer to create than WebP, so allow a few seconds for large pictures.',
 ['Drop in your PNG files.','Adjust the quality if you need to.','Download the AVIF files.'],
 [('AVIF or WebP: which is better?','AVIF usually gives smaller photos. WebP is faster to create, is supported by more programs and has the better lossless mode for graphics.'),('Is this conversion lossless?','No, AVIF is saved with a quality setting. For identical pixels, use lossless WebP or PNG.')]),
('gif-to-webp','GIF to WebP converter','Convert animated GIF to animated WebP free. Keeps every frame, usually with a smaller file.',{'tab':'convert','check':['fWebp','wSmart'],'from':'GIF'},
 'Animated WebP plays like a GIF but supports millions of colours and usually takes less space, so pages with animations load faster.',
 ['Drop in your GIF.','Leave “Keep GIF animation” ticked.','Download the animated WebP.'],
 [('Which browsers can convert the animation?','Chrome, Edge and recent Firefox. Other browsers convert the first frame only.'),('Can I turn the GIF into a video instead?','Yes. Open the Video tab, choose the GIF and pick MP4.')]),
('pdf-to-jpg','PDF to JPG converter','Turn PDF pages into JPG images free. Every page becomes a picture, and the PDF stays on your device.',{'tab':'convert','check':['fJpg'],'from':'PDF'},
 'Drop in a PDF and each page appears as its own picture, ready for WhatsApp, a slide or a website. Contracts and other private documents are read on your own device.',
 ['Drop in your PDF.','Wait until every page appears in the list.','Download the pages as JPG files in a ZIP.'],
 [('How many pages can I convert?','Up to 100 pages of each PDF.'),('Can I get PNG or WebP instead?','Yes. Choose another format above. PNG keeps small text sharpest.')]),
('jpg-to-pdf','JPG to PDF converter','Combine JPG, PNG and iPhone photos into one PDF free. Set the order, page size and margins.',{'tab':'pdf','pdf':'images','from':'JPG'},
 'Put photos of documents, receipts or homework into a single PDF that is easy to send. Each picture gets its own page.',
 ['Add your pictures.','Put them in order with the arrows, and choose A4, US Letter or the size of the image.','Press “Create PDF”.'],
 [('Can I mix JPG, PNG and HEIC?','Yes. Any image Convertly can open can go into the same PDF.'),('Can I crop or rotate a page first?','Yes. Use the crop button beside a page, or the Edit tab for all of them.')]),
('compress-image','Compress images to a target size','Compress JPG, PNG and WebP images to a size in KB, free, for forms and websites.',{'tab':'resize','check':['fJpg'],'focus':'target'},
 'Online forms often ask for a photo under 50 KB or 100 KB. Type the limit and Convertly looks for the highest quality that fits.',
 ['Add your images.','Type the limit under “Target file size”.','Download the result. The final size is shown beside each file.'],
 [('What if the target cannot be reached?','You get the smallest version possible and a note. Lower the width as well, then it will usually fit.'),('Which format is used?','JPG on this page, because most forms ask for it. Change it in the Convert tab.')]),
('resize-image','Resize images online','Resize images free for Amazon, Instagram, YouTube and WhatsApp, or to any width and height.',{'tab':'resize','check':['fKeep']},
 'Pick a ready-made size for a shop or social network, or type your own. Pictures can be fitted, cropped to fill, or padded with a colour so nothing is cut off.',
 ['Add your images.','Choose a preset, or type a width and height.','Download them all as a ZIP.'],
 [('Will the picture be stretched?','Only if you choose “Stretch”. The other options keep the proportions.'),('What does “Pad” do?','It keeps the whole picture and adds a border in your colour, which suits product photos on white.')]),
('remove-background','Remove image backgrounds','Remove the background from product photos and portraits free. The AI runs on your device.',{'tab':'edit','check':['bgClear','fPng','pLossless']},
 'The background is removed by a small AI model that runs inside your browser, so your photos are not sent anywhere. It works best with one clear subject, such as a product or a person.',
 ['Add a photo. The first time, a 47 MB model is downloaded.','Choose “Remove”, “White” or “Colour” under Background.','Download the cut-out as a transparent PNG.'],
 [('Why did it cut away part of my logo?','The model looks for objects and people. Flat logos, text and drawings often confuse it.'),('Can I put the product on a white background?','Yes. Choose “White”, and use the Amazon preset in the Resize tab for the size.')]),
('favicon-generator','Favicon generator','Make a favicon.ico, Apple touch icon and app icons from one image, free, with the code to paste.',{'tab':'favicon'},
 'A website needs its icon in several sizes. Add one square picture and get the full pack with the lines of code for your page.',
 ['Add your logo.','Set the padding, rounding and background.','Download the ZIP, upload the files to your site and paste the code into the head.'],
 [('Which picture works best?','A simple square mark of at least 512 × 512 pixels. Long names are unreadable at 16 pixels.'),('What is in the pack?','A favicon.ico with three sizes, five PNG icons, a web manifest and the HTML code.')]),
('video-to-gif','Video to GIF converter','Turn a clip into a GIF or animated WebP free. Choose the start, end, size and frame rate.',{'tab':'video','check':['vidGif'],'from':'MP4'},
 'Cut a short moment out of a video and share it as a GIF. The video is read on your own device, so there is no upload to wait for.',
 ['Choose a video your browser can play, such as MP4.','Set the start and end, up to 30 seconds.','Press “Create”, then download.'],
 [('Why is my GIF so large?','GIF is an old format that compresses video poorly. Use a shorter clip, a smaller width or 5 to 10 frames per second, or choose animated WebP.'),('Does the GIF have sound?','No. Neither GIF nor animated WebP can hold sound.')]),
('compress-pdf','Compress PDF','Make a PDF smaller free, without uploading it. Keeps the text selectable.',{'tab':'pdf','pdf':'compress','from':'PDF'},
 'Scanned documents and PDFs full of photos can often be made much smaller for email. The pictures inside are shrunk and the words stay selectable, all on your own device.',
 ['Choose the PDF.','Pick Smallest, Balanced, Sharper or No quality loss.','Compare the sizes and download.'],
 [('Can I still select the text afterwards?','Yes, with “Keep text”. The other method turns every page into a picture, which suits heavy scans, but then text can no longer be selected.'),('Why did my PDF not get smaller?','PDFs that are mostly text are already compact. Convertly tells you when there is nothing to gain.')]),
]
from pages_pdf import PDF_PAGES, IMAGE_PAGES
from seo import M
P=[(s,n,M[s][1],*rest) for s,n,_,*rest in P+IMAGE_PAGES+PDF_PAGES]
NAME={p[0]:p[1] for p in P}
assert set(M)==set(NAME), set(M)^set(NAME)
isPdf={p[0]:p[3]['tab']=='pdf' or p[0]=='pdf-to-jpg' for p in P}
AI_NOTE='' if a.site else ' The only exception is the optional AI naming tool, which sends a small copy of each image to Claude when you press its button.'
COMMON=[('Are my files uploaded?','No. The work happens in your browser on your own device.'+AI_NOTE),('Is it free?','Yes. There is no sign-up, no watermark and no daily limit.')]
CSS='''<style>
.seo{max-width:1140px;margin:28px auto 0;padding:0 20px}
.seo h2{font-size:24px;margin:32px 0 12px}.seo p,.seo li{max-width:68ch}.seo ol{padding-left:22px;margin:0}.seo li{margin:6px 0}
.seo details{border-top:1px solid var(--line);padding:14px 0}.seo details:last-of-type{border-bottom:1px solid var(--line)}.seo summary{font-weight:500;cursor:pointer}.seo details p{margin:8px 0 0;color:var(--mute)}
.more{display:flex;flex-wrap:wrap;gap:8px}.more a{padding:10px 14px;border:1px solid var(--line);border-radius:12px;color:var(--ink);text-decoration:none;font-size:15px}.more a:hover{border-color:var(--pri);color:var(--pri)}

.crumb{font-size:14px;color:var(--mute);margin-bottom:18px}.crumb a{color:var(--pri);text-decoration:none}
.rel{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}.seo .rel li{margin:0;max-width:none}.rel a{display:block;height:100%;padding:14px 16px;border:1px solid var(--line);border-radius:14px;color:var(--ink);text-decoration:none}.rel a:hover{border-color:var(--pri)}.rel b{display:block;font-weight:500}.rel span{font-size:14px;color:var(--mute)}
@media(max-width:600px){.seo{padding:0 16px}}
</style>
'''
how=lambda n: 'How to '+n[0].lower()+n[1:] if re.match(r'(Merge|Alternate|Split|Edit|Sign|Create|Redact|Add|Delete|Extract|Rearrange|Rotate|Crop|Resize|Flip|Print|Password protect|Unlock|Flatten|Compress|Compare|Deskew|Convert|Repair|Web optimize|Remove|Rename)',n) else 'How it works'
short=lambda h:h if h=='PDF converter' else h.replace(' converter','').replace(' online','').replace(' to a target size','')
def more(cur):
    group=lambda t,ps: f'<h2>{t}</h2>\n<nav class="more" aria-label="{t}">'+''.join(f'<a href="{p[0]}.html">{E(short(p[1]))}</a>' for p in ps if p[0]!=cur)+'</nav>'
    img=[p for p in P if p[3]['tab']!='pdf']; pdf=[p for p in P if p[3]['tab']=='pdf']; a,b=('PDF tools',pdf),('Image and video tools',img)
    first=cur and any(p[0]==cur for p in pdf); return ('<p><a href="./">All tools</a></p>' if cur else '')+''.join(group(*x) for x in ((a,b) if first else (b,a)))
def head(t,title,desc,slug,faq=()):
    base=a.site.rstrip('/'); url=base+'/'+(slug+'.html' if slug else ''); og=lambda k,v: f'<meta property="og:{k}" content="{E(v)}">'
    m=[f'<title>{E(title)}</title>',f'<meta name="description" content="{E(desc)}">',og('title',title),og('description',desc),og('type','website'),og('site_name','Convertly'),og('locale','en_IN'),
       f'<meta name="twitter:title" content="{E(title)}">',f'<meta name="twitter:description" content="{E(desc)}">']
    if a.site: m+=['<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">',f'<link rel="canonical" href="{E(url)}">',og('url',url),og('image',base+'/img/social.png'),og('image:width','1280'),og('image:height','640'),og('image:alt','Convertly: your files never need to be uploaded'),'<meta name="twitter:card" content="summary_large_image">',f'<meta name="twitter:image" content="{E(base)}/img/social.png">']
    t=re.sub(r'<title>.*?</title>',lambda _:'\n'.join(m),t,count=1)
    app={'@type':'WebApplication','name':NAME.get(slug,'Convertly'),'description':desc,'applicationCategory':'BusinessApplication' if isPdf.get(slug) else 'MultimediaApplication','operatingSystem':'Any','browserRequirements':'Requires JavaScript','isAccessibleForFree':True,'inLanguage':['en','hi'],'author':{'@type':'Person','name':'Harshal Tiwari','url':'https://github.com/harshaltiwari-build'},'license':'https://opensource.org/licenses/MIT','offers':{'@type':'Offer','price':'0','priceCurrency':'INR'}}
    g=[app]
    if a.site:
        app['@id']=url+'#app'; app['url']=url; app['image']=base+'/img/social.png'
        if slug: g.append({'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':n,'item':u} for i,(n,u) in enumerate([('Convertly',base+'/'),('PDF tools' if isPdf[slug] else 'Image and video tools',base+'/#'+('pdf' if isPdf[slug] else 'convert')),(NAME[slug],url)])]})
        else: g.append({'@type':'WebSite','@id':base+'/#site','name':'Convertly','url':base+'/','inLanguage':['en','hi']})
    if faq: g.append({'@type':'FAQPage','mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':x}} for q,x in faq]})
    ld=json.dumps({'@context':'https://schema.org','@graph':g},ensure_ascii=False).replace('<','\\u003c')
    pages={p[3]['pdf']:p[0] for p in P if p[3].get('pdf')}
    return t.replace('</head>','<script type="application/ld+json">'+ld+'</script>\n</head>',1).replace('<script src="js/app.js">',f'<script>window.CV_PAGES={json.dumps(pages)}</script>\n<script src="js/app.js">',1)
def h1(t,text): return t.replace('</a>\n  <p><b>Smaller images.',f'</a>\n  <h1>{E(text)}</h1>\n  <p><b>Smaller images.',1)
def lead(t,desc): return re.sub(r'<p><b>Smaller images\..*?</p>',lambda _:f'<p>{E(desc)}</p>',t,count=1,flags=re.S)
def crumb(slug): return f'<nav class="crumb" aria-label="Breadcrumb"><a href="./">Convertly</a> › <a href="./#{"pdf" if isPdf[slug] else "convert"}">{"PDF tools" if isPdf[slug] else "Image and video tools"}</a> › <span aria-current="page">{E(NAME[slug])}</span></nav>'
def related(slug): return '<h2>Related tools</h2>\n<ul class="rel">'+''.join(f'<li><a href="{x}.html"><b>{E(NAME[x])}</b><span>{E(M[x][1].split(". ")[0].rstrip("."))}.</span></a></li>' for x in M[slug][2].split())+'</ul>\n'
def put(t,sec):
    assert '<footer>' in t; i=t.index('<footer>'); return t[:i]+CSS+'<section class="seo">\n'+sec+'\n</section>\n'+t[i:]
out.mkdir(exist_ok=True,parents=True)
home=h1(head(src,'Convertly: free image and PDF tools','Convert and compress images, remove backgrounds, and merge, split, edit, sign, OCR and protect PDFs. Free, in your browser, with nothing uploaded.',''),'Free image and PDF tools')
(out/'index.html').write_text(put(home,more('')).replace('<title>Convertly: free image and PDF tools</title>','<title>Convertly</title>' if not a.site else '<title>Convertly: free image and PDF tools</title>'),encoding='utf-8')
for slug,name,desc,preset,intro,steps,faq in P:
    t=lead(h1(head(src,M[slug][0]+' | Convertly',desc,slug,faq+COMMON),name),desc)
    t=t.replace('<body>',f'<body data-preset="{E(json.dumps(preset,ensure_ascii=False))}">',1)
    t=re.sub(r'<meta name="claude:search" content="[^"]*">',f'<meta name="claude:search" content="{E(desc)}">',t,count=1)
    sec=crumb(slug)+f'<p>{E(intro)}</p>\n<h2>{E(how(name))}</h2>\n<ol>'+''.join(f'<li>{E(s)}</li>' for s in steps)+'</ol>\n<h2>Questions</h2>\n'+''.join(f'<details><summary>{E(q)}</summary><p>{E(x)}</p></details>\n' for q,x in faq+COMMON)+related(slug)+more(slug)
    (out/f'{slug}.html').write_text(put(t,sec),encoding='utf-8')
if a.site:
    s=a.site.rstrip('/')
    (out/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{s}/{x}</loc><lastmod>{date.today()}</lastmod></url>\n' for x in ['']+[p[0]+'.html' for p in P])+'</urlset>\n',encoding='utf-8')
    n=head(src,'Page not found | Convertly','This page does not exist. Find 50 PDF tools and free image tools on Convertly.','').replace('index,follow,max-image-preview:large,max-snippet:-1','noindex').replace('<link rel="canonical" href="'+s+'/">','')
    (out/'404.html').write_text(re.sub(r'<head>',f'<head><base href="{s}/">',n,count=1) if '<head>' in n else n,encoding='utf-8')
    (out/'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {s}/sitemap.xml\n',encoding='utf-8')
# A version on each script address: a page and its scripts always come from the same build
import hashlib
ver=lambda m: f'src="{m[1]}?v={hashlib.sha256((out/m[1]).read_bytes()).hexdigest()[:10]}"'
for f in out.glob('*.html'): f.write_text(re.sub(r'src="(js/[\w-]+\.js)"',ver,f.read_text(encoding='utf-8')),encoding='utf-8')
print(len(P),'pages')
