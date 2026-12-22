// Hindi interface. Matches the English text on screen and swaps it; file names and typed text are left alone.
(() => {
'use strict';
const HI = {
'Smaller images. Same quality. Nothing uploaded.':'छोटी इमेज। वही क्वालिटी। कुछ भी अपलोड नहीं।',
'Convert, resize, edit, name and package images — right in your browser.':'इमेज कन्वर्ट, रीसाइज़ और एडिट करें, नाम दें — सीधे अपने ब्राउज़र में।',
'Private · no uploads · no limits':'प्राइवेट · कोई अपलोड नहीं · कोई सीमा नहीं',
'Free image converter and editor':'मुफ़्त इमेज कन्वर्टर और एडिटर',
'Created by':'निर्माता:','Free and open source: star it on GitHub':'मुफ़्त और ओपन सोर्स: GitHub पर स्टार दें',
'Install app':'ऐप इंस्टॉल करें','Appearance':'थीम','☀ Light':'☀ लाइट','☾ Dark':'☾ डार्क','Light':'लाइट','Dark':'डार्क','Auto':'ऑटो','Language':'भाषा','Accent colour':'मुख्य रंग',
'Convert':'कन्वर्ट','Resize':'रीसाइज़','& compress':'और कंप्रेस','Edit':'एडिट','& names':'और नाम','Favicon':'फ़ेविकॉन','Video':'वीडियो',
'Drop images, PDFs or videos here':'इमेज, PDF या वीडियो यहाँ छोड़ें','Tap to add images':'इमेज जोड़ने के लिए टैप करें','or click to browse · paste works too':'या क्लिक करके चुनें · पेस्ट भी कर सकते हैं','Photos, screenshots, PDFs or files':'फ़ोटो, स्क्रीनशॉट, PDF या फ़ाइलें',
'Choose the output format.':'आउटपुट फ़ॉर्मैट चुनें।','Same':'वही','WebP mode':'WebP मोड','Same quality':'वही क्वालिटी','Smart · smaller file':'स्मार्ट · छोटी फ़ाइल','Pixel-perfect':'हूबहू','Lossless only':'सिर्फ़ लॉसलेस','Smallest file':'सबसे छोटी फ़ाइल','Pick quality':'क्वालिटी चुनें',
'Compression effort':'कंप्रेशन का स्तर','Normal · fast':'सामान्य · तेज़','Max · slower':'अधिकतम · धीमा','PNG mode':'PNG मोड','Lossless':'लॉसलेस','Optimised, identical pixels':'ऑप्टिमाइज़्ड, वही पिक्सेल','Reduce colours':'रंग घटाएँ','TinyPNG-style, much smaller':'TinyPNG जैसा, काफ़ी छोटी','Colours':'रंग',
'256 colours (best)':'256 रंग (सबसे अच्छा)','128 colours':'128 रंग','64 colours':'64 रंग','32 colours (smallest)':'32 रंग (सबसे छोटी)','Quality':'क्वालिटी','Small':'कम','Balanced':'संतुलित','High':'ज़्यादा',
'Background for transparent areas':'पारदर्शी हिस्सों का बैकग्राउंड',"JPG has no transparency, so it's filled with this colour.":'JPG में पारदर्शिता नहीं होती, इसलिए यह रंग भरा जाता है।','Keep GIF animation (animated WebP)':'GIF का एनिमेशन रखें (एनिमेटेड WebP)',
'Resize & compress':'रीसाइज़ और कंप्रेस','Pick a preset or set your own size. Leave empty to keep the original.':'प्रीसेट चुनें या अपना साइज़ डालें। मूल साइज़ रखने के लिए खाली छोड़ें।','Presets':'प्रीसेट','Width (px)':'चौड़ाई (px)','Height (px)':'ऊँचाई (px)','When both are set':'जब दोनों दिए हों','Fit inside':'अंदर फ़िट','Fill & crop':'भरें और काटें','Pad':'किनारा जोड़ें','Stretch':'खींचें','Padding colour':'किनारे का रंग','Transparent':'पारदर्शी','Or scale by':'या प्रतिशत से घटाएँ',"Don't enlarge small images":'छोटी इमेज को बड़ा न करें','Target file size':'लक्ष्य फ़ाइल साइज़','optional, KB per image':'वैकल्पिक, KB प्रति इमेज','e.g. 100':'जैसे 100',
'Finds the highest quality that fits, using lossy WebP, JPG or AVIF, or fewer colours for PNG.':'इस साइज़ में आने वाली सबसे अच्छी क्वालिटी खोजता है: लॉसी WebP, JPG या AVIF से, और PNG में रंग घटाकर।',
'Amazon product':'Amazon प्रोडक्ट','Instagram post':'Instagram पोस्ट','Instagram / Meta ad':'Instagram / Meta विज्ञापन','Story / Reel':'स्टोरी / रील','YouTube thumbnail':'YouTube थंबनेल','Blog / link preview':'ब्लॉग / लिंक प्रीव्यू','Web, max 1600 wide':'वेब, अधिकतम 1600 चौड़ी','Original size':'मूल साइज़',
'Applies to every image. Preview shows the first one.':'हर इमेज पर लागू होता है। प्रीव्यू में पहली इमेज दिखती है।','Add an image to see a preview':'प्रीव्यू देखने के लिए इमेज जोड़ें','Rotate, flip & crop':'घुमाएँ, पलटें और काटें','Mirror':'मिरर','Flip vertical':'ऊपर-नीचे पलटें','Crop to ratio':'अनुपात में काटें','centred · fine-tune per file with Crop':'बीच से · हर फ़ाइल को अलग काट सकते हैं','No crop':'न काटें','1:1 square':'1:1 चौकोर','4:5 Instagram portrait':'4:5 Instagram पोर्ट्रेट','16:9 widescreen':'16:9 वाइडस्क्रीन','9:16 story / reel':'9:16 स्टोरी / रील','3:2 photo':'3:2 फ़ोटो','1.91:1 link preview':'1.91:1 लिंक प्रीव्यू','Reset individual crops':'अलग-अलग क्रॉप हटाएँ',
'Adjust':'एडजस्ट','Reset':'रीसेट','Brightness':'ब्राइटनेस','Contrast':'कंट्रास्ट','Saturation':'सैचुरेशन','Sharpen':'शार्प करें','Background':'बैकग्राउंड','Keep':'रखें','Remove':'हटाएँ','White':'सफ़ेद','Colour':'रंग','New background colour':'नया बैकग्राउंड रंग',
'AI cut-out of the main subject, on your device. The first use downloads a 47 MB model once. Works best on products and people.':'AI आपके डिवाइस पर ही मुख्य विषय को काटकर अलग करता है। पहली बार 47 MB का मॉडल डाउनलोड होता है। प्रोडक्ट और लोगों की फ़ोटो पर सबसे अच्छा काम करता है।',
'Watermark':'वॉटरमार्क','None':'नहीं','Text':'टेक्स्ट','Logo':'लोगो','Logo image':'लोगो इमेज','PNG with transparency works best':'पारदर्शी PNG सबसे अच्छा रहता है','Choose logo…':'लोगो चुनें…','No logo chosen':'कोई लोगो नहीं चुना','Position':'जगह','Bottom right':'नीचे दाएँ','Bottom left':'नीचे बाएँ','Top right':'ऊपर दाएँ','Top left':'ऊपर बाएँ','Centre':'बीच में','Bottom centre':'नीचे बीच में','Tiled across image':'पूरी इमेज पर','Size':'साइज़','Opacity':'अपारदर्शिता',
'SEO & names':'SEO और नाम','Name files for Google and write alt text. Edit any name in the list below.':'Google के लिए फ़ाइलों को नाम दें और alt टेक्स्ट लिखें। नीचे सूची में कोई भी नाम बदलें।','What are these images?':'ये इमेज किस चीज़ की हैं?','optional, helps the AI':'वैकल्पिक, AI की मदद करता है','Suggest names & alt text with AI':'AI से नाम और alt टेक्स्ट पाएँ','Stop':'रोकें',
'This is the only tool that sends images off your device: Claude looks at a small copy of each one. Uses your own Claude account.':'सिर्फ़ यही टूल इमेज को आपके डिवाइस से बाहर भेजता है: Claude हर इमेज की छोटी कॉपी देखता है। आपका अपना Claude अकाउंट इस्तेमाल होता है।','AI naming works when Convertly is opened inside the Claude app.':'AI से नाम तभी मिलते हैं जब Convertly, Claude ऐप के अंदर खुला हो।',
'Bulk rename':'एक साथ नाम बदलें','Name pattern':'नाम का पैटर्न','Start number':'शुरुआती नंबर','Use AI names':'AI वाले नाम लें','Original':'मूल','Use on your website':'अपनी वेबसाइट पर लगाएँ','Copy <img> tags with alt text':'alt टेक्स्ट के साथ <img> टैग कॉपी करें','Privacy':'प्राइवेसी',
'Camera details, dates and GPS location are':'कैमरे की जानकारी, तारीख और GPS लोकेशन','removed':'हटा दी जाती है','from every file Convertly makes. Tap':'— Convertly की बनाई हर फ़ाइल से। मूल फ़ाइल में क्या है, यह देखने के लिए','on a file to see what your original contains.':'दबाएँ।',
'Make a PDF from images, or shrink one you have.':'इमेज से PDF बनाएँ, या अपनी PDF छोटी करें।','Images → PDF':'इमेज → PDF','Compress a PDF':'PDF छोटी करें','Choose PDF…':'PDF चुनें…','No PDF chosen':'कोई PDF नहीं चुनी','Size and sharpness':'साइज़ और स्पष्टता','Smallest':'सबसे छोटी','Sharper':'ज़्यादा साफ़','Compress PDF':'PDF कंप्रेस करें','Download':'डाउनलोड',
'Best for scans. Every page becomes a picture, so text can no longer be selected or searched, and links stop working.':'स्कैन की गई PDF के लिए सबसे अच्छा। हर पेज एक तस्वीर बन जाता है, इसलिए टेक्स्ट चुना या खोजा नहीं जा सकेगा और लिंक काम नहीं करेंगे।',
'One page per image, in the order below. Edits apply.':'हर इमेज का एक पेज, नीचे दिए क्रम में। एडिट लागू होते हैं।','Page size':'पेज साइज़','Fit to image':'इमेज के बराबर','Orientation':'दिशा','Portrait':'खड़ा','Landscape':'आड़ा','Margin':'मार्जिन','Large':'ज़्यादा','Image quality':'इमेज क्वालिटी','File name':'फ़ाइल का नाम',
'Favicon generator':'फ़ेविकॉन जनरेटर','Every icon size a website needs, from one image. Edits apply.':'एक इमेज से वेबसाइट के लिए ज़रूरी हर आइकन साइज़। एडिट लागू होते हैं।','Image to use':'कौन सी इमेज','Add an image first':'पहले इमेज जोड़ें','Padding':'किनारे की जगह','Rounded':'गोलाई','Site name':'साइट का नाम','for the web app manifest':'वेब ऐप मैनिफ़ेस्ट के लिए','Paste into your <head>':'अपने <head> में पेस्ट करें','Copy code':'कोड कॉपी करें','Used for the favicon':'फ़ेविकॉन के लिए चुनी गई','Use for favicon':'फ़ेविकॉन के लिए चुनें',
'Video & GIF':'वीडियो और GIF','Turn a video into a GIF or animated WebP, or a GIF into a video.':'वीडियो को GIF या एनिमेटेड WebP में, या GIF को वीडियो में बदलें।','Choose video or GIF…':'वीडियो या GIF चुनें…','Nothing chosen yet':'अभी कुछ नहीं चुना','Make':'क्या बनाना है','Animated WebP':'एनिमेटेड WebP','Start (seconds)':'शुरू (सेकंड)','End (seconds)':'अंत (सेकंड)','Frames per second':'फ़्रेम प्रति सेकंड','5 (smallest)':'5 (सबसे छोटी)','10 (balanced)':'10 (संतुलित)','15 (smoother)':'15 (ज़्यादा स्मूद)','20 (largest)':'20 (सबसे बड़ी)','Width':'चौड़ाई','Create':'बनाएँ',
'Choose 30 seconds or less':'30 सेकंड या उससे कम चुनें','The end time must be after the start time':'अंत का समय शुरू के समय के बाद होना चाहिए','Stopped':'रोक दिया गया',"This browser can't play this video":'यह ब्राउज़र इस वीडियो को नहीं चला सकता',"This browser can't make MP4, so the video is WebM.":'यह ब्राउज़र MP4 नहीं बना सकता, इसलिए वीडियो WebM में है।',
'Images':'इमेज','Original → output':'मूल → नई','Space saved':'बचत','Size change':'साइज़ में बदलाव','Your files':'आपकी फ़ाइलें','Pages':'पेज','File names & alt text':'फ़ाइल के नाम और alt टेक्स्ट','Clear all':'सब हटाएँ','Download all (.zip)':'सब डाउनलोड करें (.zip)','Download all with these names':'इन नामों से सब डाउनलोड करें','Download favicon pack (.zip)':'फ़ेविकॉन पैक डाउनलोड करें (.zip)','Download all':'सब डाउनलोड','Download pack':'पैक डाउनलोड','Create PDF':'PDF बनाएँ','Ready to make a PDF':'PDF बनाने के लिए तैयार','Favicon pack':'फ़ेविकॉन पैक','No images yet — add some above to get started.':'अभी कोई इमेज नहीं — शुरू करने के लिए ऊपर जोड़ें।','Working…':'काम चल रहा है…',
'✓ Identical pixels':'✓ हूबहू पिक्सेल','✓ Looks identical':'✓ देखने में वही','Edited':'एडिटेड','⚠ Unclear cut-out: check this one':'⚠ कट-आउट साफ़ नहीं है: इसे जाँच लें','Enlarged, may look soft':'बड़ी की गई, धुंधली लग सकती है','Custom crop':'अलग क्रॉप','Photo? Try “Smallest file”, JPG or AVIF':'फ़ोटो है? “सबसे छोटी फ़ाइल”, JPG या AVIF आज़माएँ','Your pipeline:':'क्या होगा:',
'Compare before / after':'पहले / बाद में देखें','Crop & rotate':'काटें और घुमाएँ','Format for this file…':'इस फ़ाइल का फ़ॉर्मैट…','File info & metadata':'फ़ाइल की जानकारी','Copy as Base64':'Base64 में कॉपी करें','Crop':'क्रॉप','Free':'मुक्त','Cancel':'रद्द करें','Apply':'लागू करें','Compare':'तुलना','Converted':'नई','Zoom 100%':'100% ज़ूम','Fit to screen':'स्क्रीन में फ़िट','Done':'हो गया','File info':'फ़ाइल की जानकारी','Copy':'कॉपी','Format for this file':'इस फ़ाइल का फ़ॉर्मैट','Same as the other files':'बाकी फ़ाइलों जैसा','WebP, same quality':'WebP, वही क्वालिटी','WebP, smaller':'WebP, छोटी','PNG, lossless':'PNG, लॉसलेस','PNG, fewer colours':'PNG, कम रंग',
'Copied to clipboard':'कॉपी हो गया','Copied':'कॉपी हो गया','Building ZIP…':'ZIP बन रही है…','Opening HEIC photo…':'HEIC फ़ोटो खुल रही है…','Please add images, PDFs or videos.':'कृपया इमेज, PDF या वीडियो जोड़ें।',
'Keeps the quality and shrinks every file: graphics and screenshots stay pixel-identical, photos use a visually identical setting.':'क्वालिटी वही रखकर फ़ाइल छोटी करता है: ग्राफ़िक्स और स्क्रीनशॉट हूबहू रहते हैं, फ़ोटो देखने में वैसी ही रहती हैं।','Always pixel-identical. Great for PNG graphics, but JPG photos usually get bigger.':'हर पिक्सेल वही। PNG ग्राफ़िक्स के लिए बढ़िया, पर JPG फ़ोटो अक्सर बड़ी हो जाती हैं।','Smallest WebP with a small, usually invisible quality trade-off. Best for photos.':'सबसे छोटी WebP, क्वालिटी में मामूली कमी जो अक्सर दिखती नहीं। फ़ोटो के लिए सबसे अच्छा।','Re-compressed PNG with exactly the same pixels.':'बिल्कुल वही पिक्सेल, दोबारा कंप्रेस की गई PNG।','Merges similar colours — often 60–80% smaller. Great for graphics, not photos.':'मिलते-जुलते रंग मिलाता है — अक्सर 60–80% छोटी। ग्राफ़िक्स के लिए बढ़िया, फ़ोटो के लिए नहीं।','Universal format for photos. No transparency.':'फ़ोटो के लिए हर जगह चलने वाला फ़ॉर्मैट। पारदर्शिता नहीं।','The smallest files for photos. Slower to create; works in all modern browsers.':'फ़ोटो की सबसे छोटी फ़ाइलें। बनने में धीमा; सभी नए ब्राउज़र में चलता है।','Each file keeps its format. Use with resize, edit or a target size.':'हर फ़ाइल का फ़ॉर्मैट वही रहता है। रीसाइज़, एडिट या लक्ष्य साइज़ के साथ इस्तेमाल करें।',
'More free tools':'और मुफ़्त टूल','All tools':'सभी टूल','Questions':'सवाल-जवाब',
};
const RULES = [
  [/^(\d+) of (\d+) ready$/, '$2 में से $1 तैयार'], [/^(\d+) pages?$/, '$1 पेज'], [/^Page (\d+)$/, 'पेज $1'], [/^Page (\d+) of (\d+)…$/, 'पेज $1 / $2…'],
  [/^Create PDF \((\d+) pages?\)$/, 'PDF बनाएँ ($1 पेज)'], [/^Frame (\d+) of (\d+)…$/, 'फ़्रेम $1 / $2…'], [/^(\+\d+)% larger$/, '$1% बड़ी'], [/^▶ (\d+) frames$/, '▶ $1 फ़्रेम'],
  [/^Own setting: (.+)$/, 'अलग सेटिंग: $1'], [/^Building PDF… page (\d+) of (\d+)$/, 'PDF बन रही है… पेज $1 / $2'], [/^PDF ready · (.+)$/, 'PDF तैयार · $1'],
];
let lang = 'en';
try { lang = localStorage.getItem('convertly:lang') || 'en'; } catch {}
const orig = new WeakMap(); // text node → { en, hi }
const norm = s => s.replace(/[\s\u00a0]+/g, ' ').trim();
function hindi(t) { if (Object.hasOwn(HI, t)) return HI[t]; for (const [r, to] of RULES) if (r.test(t)) return t.replace(r, to); return null; }
const SKIP = '.name,.nm,script,style,textarea,pre,#infoKv dd,#favSrc,#cropTitle,[data-noi18n]';
function node(n) {
  const k = orig.get(n);
  if (k && n.data === k.hi) return;
  const key = norm(n.data); if (!key || n.parentElement?.closest(SKIP)) return;
  const h = hindi(key); if (h == null) return;
  const hi = n.data.match(/^\s*/)[0] + h + n.data.match(/\s*$/)[0];
  orig.set(n, { en: n.data, hi }); n.data = hi;
}
function walk(root) {
  if (root.nodeType === 3) return node(root);
  if (root.nodeType !== 1) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) node(w.currentNode);
}
function restore() { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, k = orig.get(n); if (k && n.data === k.hi) n.data = k.en; } }
const mo = new MutationObserver(l => { for (const m of l) { if (m.type === 'characterData') node(m.target); else m.addedNodes.forEach(walk); } });
function apply() {
  document.documentElement.lang = lang;
  document.getElementById(lang === 'hi' ? 'lgHi' : 'lgEn').checked = true;
  mo.disconnect();
  if (lang === 'hi') { walk(document.body); mo.observe(document.body, { childList: true, subtree: true, characterData: true }); } else restore();
}
document.querySelectorAll('input[name=cvLang]').forEach(r => r.addEventListener('change', () => { lang = r.value; try { localStorage.setItem('convertly:lang', lang); } catch {} apply(); }));
apply();
})();
