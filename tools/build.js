// Builds the pebl site. Usage: node tools/build.js   (from the repo root)
// Edit onepage.src.html (content, shop script) and this file (page layouts, LOUD styles); never edit the generated .html/.css by hand.
const fs = require('fs'), path = require('path'), dir = process.argv[2] || path.join(__dirname, '..');
const src = fs.readFileSync(path.join(dir, 'onepage.src.html'), 'utf8');
const grab = re => { const m = src.match(re); if (!m) throw new Error('missing ' + re); return m[0]; };
const sec = id => grab(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`));

let css = grab(/<style>[\s\S]*?<\/style>/).replace(/<\/?style>/g, '').trim();
css += `
.links a.cur{text-decoration:underline;text-underline-offset:6px}
.links a:first-child.cur{text-decoration:none}
.phead{background:var(--wash);text-align:center}
.phead p{color:var(--soft);font-size:18px;max-width:600px;margin:14px auto 0}
.prose{max-width:760px}
.prose p{color:var(--soft);font-size:17px}
.prose h2{margin:40px 0 10px}
.vals{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:28px}
.vals div{background:var(--sage2);border-radius:20px;padding:24px}
.vals p{margin:6px 0 0;color:var(--soft)}
.more{margin-top:26px;text-align:center}
.revnote{font-size:12px;color:var(--soft);margin:18px 0 0;text-align:center}
.cform{display:grid;gap:14px;max-width:560px}
.cform label{display:grid;gap:6px;font-weight:700;font-size:14px}
.cform input,.cform textarea,.cform select{font:16px "DM Sans",sans-serif;padding:12px 14px;border:1.5px solid var(--line);border-radius:12px;background:#fff;color:var(--ink)}
.cgrid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:48px}
.cgrid aside{background:var(--wash);border-radius:20px;padding:26px;align-self:start}
.cgrid aside p{margin:4px 0;color:var(--soft)}
footer a{text-decoration:none;color:var(--soft);display:block;margin:2px 0}
footer a:hover{color:var(--ink)}
@media(max-width:960px){.vals,.cgrid{grid-template-columns:minmax(0,1fr)}}
`;

const pages = [['shop.html', 'Shop'], ['shop.html#how', 'How it works'], ['about.html', 'Our story'], ['faq.html', 'FAQ'], ['contact.html', 'Contact']];
const nav = cur => `<nav><div class="wrap">
  <div class="links">${pages.map(([h, t]) => `<a href="${h}"${h === cur ? ' class="cur" aria-current="page"' : ''}>${t}</a>`).join('')}</div>
  <a class="logo" href="index.html">pebl</a>
  <div class="right"><a class="bag" id="bagBtn" href="cart.html" style="text-decoration:none">Bag <b id="bagN">0</b></a></div>
</div></nav>`;
const bar = grab(/<div class="bar">[\s\S]*?<\/div>/);
const footer = `<footer class="band">
  <div><a class="logo" href="index.html" style="color:var(--ink)">pebl</a><p style="margin-top:10px">Toothpaste tablets, zero waste. Made for Canada.</p></div>
  <div><h3>Shop</h3><a href="shop.html">Triple Mint tablets</a><a href="shop.html#reviews">Reviews</a></div>
  <div><h3>Help</h3><a href="faq.html">FAQ</a><a href="faq.html#shipping">Shipping and returns</a><a href="faq.html#subs">Manage subscription</a></div>
  <div><h3>Company</h3><a href="about.html">Our story</a><a href="about.html#zero">Zero waste</a><a href="contact.html">Contact</a></div>
</footer>`;
const bagJs = `<script>try{document.getElementById("bagN").textContent=(JSON.parse(localStorage.getItem("pebl")||"{}").items||[]).reduce((n,x)=>n+x.qty,0)}catch(e){}</script>`;
const page = (file, title, cur, body, script = bagJs) => fs.writeFileSync(path.join(dir, file), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="pebl Triple Mint toothpaste tablets. Fluoride-free, in a glass jar with a metal lid. Zero plastic. Ships across Canada.">
<meta name="theme-color" content="#48f1ae">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230b0b0b'/%3E%3Ctext x='32' y='47' font-family='Arial,sans-serif' font-weight='800' font-size='46' text-anchor='middle' fill='%2348f1ae'%3Ep%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Anton&family=DM+Sans:wght@400;500;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="site.css">
</head>
<body>
${bar}
${nav(cur)}
${body}
${footer}
${script}
</body>
</html>
`);

// Reviews: drop the sample badges; keep one small disclosure line (concept site, not real customers).
let reviews = sec('reviews')
  .replace(/\s*<p class="sample">[\s\S]*?<\/p>/, '')
  .replace('<span class="tag">Sample</span><h2 style="margin-top:10px">', '<h2>')
  .replace('<br><span style="color:var(--soft);font-size:14px">Placeholder rating</span>', '<br><span style="color:var(--soft);font-size:14px">Triple Mint tablets</span>')
  .replace(/<span class="ok">Sample<\/span>/g, '')
  .replace(/<\/div>\s*<\/div><\/section>$/, `</div>\n  <p class="revnote">Concept site: these reviews are placeholders written for the design, not real customers.</p>\n</div></section>`);
const cards = reviews.match(/<article class="rv">[\s\S]*?<\/article>/g);
const reviewsHome = reviews.replace(/<div class="rgrid">[\s\S]*<\/div>\s*<p class="revnote">/, `<div class="rgrid">${cards.slice(0, 3).join('\n')}</div>\n  <p class="more"><a class="btn" href="shop.html#reviews">Read all reviews</a></p>\n  <p class="revnote">`).replace('id="reviews"', 'id="reviews-home"');

const fix = s => s.replace(/href="#shop"/g, 'href="shop.html"').replace(/href="#reviews"/g, 'href="#reviews"');
const close = fix(grab(/<section class="band close">[\s\S]*?<\/section>/));
const head = fix(grab(/<header class="hero"[\s\S]*?<\/header>/));
const trust = grab(/<div class="trust">[\s\S]*?<\/div>/), tick = grab(/<div class="tick"[\s\S]*?<\/div><\/div>/);
const rate = s => s.replace('4.8 &middot; sample reviews', '4.8 &middot; read reviews');

const P = [[2, 1, 120, 24], [4, 2, 240, 44], [6, 3, 360, 62]]; // [months, jars, tablets, one-time price]
const LOUD = "\n/* LOUD layer: triple mint mint + berry red, Anton headlines, sticker, offset shadows */\n:root{--ink:#0b0b0b;--soft:#3a3a3a;--mint:#48f1ae;--berry:#0b0b0b;--line:#06291c;--wash:#eafff4;--sage:#06291c;--sage2:#2bff9e;--btn:#06291c;--btnh:#ff2e56}\nh1,h2{font-family:Anton,Impact,sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.005em;line-height:.95}\nh1{font-size:clamp(48px,6vw,96px)}\nh2{font-size:clamp(38px,5vw,68px)}\nmark{background:var(--mint);color:var(--ink);padding:0 .1em;-webkit-box-decoration-break:clone;box-decoration-break:clone}\n.bar{background:var(--berry);color:#fff;font-weight:700;text-transform:uppercase;letter-spacing:.08em}\nnav{border-bottom:3px solid var(--ink)}\n.logo{font-weight:600}\n.btn{background:var(--mint)!important;color:var(--ink)!important;border:3px solid var(--ink);box-shadow:5px 5px 0 var(--ink);font-weight:700;text-transform:uppercase;letter-spacing:.04em;transition:transform .12s,box-shadow .12s}\n.btn:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--ink)}\n.btn:active{transform:translate(3px,3px);box-shadow:2px 2px 0 var(--ink)}\n.hero .copy>div{max-width:min(640px,50%)}\n.hero p{color:var(--ink)}\n.eyebrow{display:inline-block;background:var(--ink);color:var(--mint)!important;font:700 14px \"DM Sans\",sans-serif!important;text-transform:uppercase;letter-spacing:.12em;padding:6px 12px;margin:0 0 16px!important;transform:rotate(-2deg)}\n.sticker{position:absolute;right:max(6vw,20px);top:clamp(20px,4vw,56px);width:clamp(104px,11vw,150px);aspect-ratio:1;border-radius:50%;background:var(--berry);color:#fff;display:grid;place-content:center;text-align:center;font:700 13px/1.15 \"DM Sans\",sans-serif;text-transform:uppercase;text-decoration:none;border:3px solid var(--ink);box-shadow:4px 4px 0 var(--ink);transform:rotate(12deg);animation:wob 3s ease-in-out infinite}\n.sticker b{display:block;font:400 clamp(36px,3.8vw,52px)/1 Anton,Impact,sans-serif}\n@keyframes wob{50%{transform:rotate(4deg) scale(1.06)}}\n@media(prefers-reduced-motion:reduce){.sticker{animation:none}}\n.tick{background:var(--ink)!important;color:var(--mint)!important;border-block:3px solid var(--mint);transform:rotate(-1.2deg);margin:8px -2vw;position:relative;z-index:1}\n.tick span{font:400 clamp(20px,2.4vw,32px) Anton,Impact,sans-serif!important;text-transform:uppercase;letter-spacing:.02em}\n.tick span::after{content:\"\\2726\";color:var(--berry);margin-left:.8em}\n.trust span{font-weight:700}\n.plans a{border-width:2.5px}\n.plans a:hover{box-shadow:4px 4px 0 var(--ink);transform:translate(-2px,-2px)}\n.seg{border:2.5px solid var(--ink)}\n.seg input:checked+label{background:var(--mint)}\n.save{background:var(--berry)!important;color:#fff!important}\n.band.revs{background:var(--mint)}\n.band.revs mark{background:var(--ink);color:var(--mint)}\n.band.close{background:var(--ink);color:#fff}\n.band.close h2{color:var(--mint)}\n.band.close p{color:#cfe9dc}\n.stars{color:var(--berry)}\n@media(max-width:960px){.hero .copy>div{max-width:none}h1{line-height:1.02}}\n.hero{background:#48f1ae}.hero .copy{background:transparent}.hero h1{color:var(--ink)}.hero h1 mark{background:var(--ink);color:var(--mint)}.hero p{color:var(--ink)}.hero .eyebrow{background:var(--ink);color:var(--mint)!important}.hero .btn{background:var(--ink)!important;color:var(--mint)!important;box-shadow:5px 5px 0 #fff}.sticker{border-color:var(--mint);color:var(--mint)}.tick span::after{color:#fff}.logo{font:800 34px/1 \"DM Sans\",sans-serif;letter-spacing:-.05em}h3,summary,.parts b,.cmp th{font-weight:700}.plans b,.feat .from,.big,.tot,.row.big,.pr strong,.steps b{font-family:Anton,Impact,sans-serif;font-weight:400;letter-spacing:.01em}.phead{background:var(--mint)}.phead p{color:var(--ink)}.shots{background:var(--ink);padding-block:clamp(16px,3vw,40px)}.shots .wrap{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(12px,2vw,24px)}.shots figure{position:relative;margin:0;border-radius:24px;overflow:hidden;aspect-ratio:1}.shots img{width:100%;height:100%;object-fit:cover;transition:transform .6s}.shots figure:hover img{transform:scale(1.04)}.shots figcaption{position:absolute;left:clamp(16px,2.5vw,32px);bottom:clamp(16px,2.5vw,32px);font:400 clamp(30px,3.6vw,54px)/1 Anton,Impact,sans-serif;text-transform:uppercase;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.5)}.shots figcaption mark{text-shadow:none}@media(max-width:700px){.shots .wrap{grid-template-columns:minmax(0,1fr)}}@media(prefers-reduced-motion:reduce){.shots img{transition:none}}.feat .plans .every.one,.feat:has(#mOne:checked) .plans .every.sub{display:none}.feat:has(#mOne:checked) .plans .every.one{display:block}\n";
// HOME
page('index.html', 'pebl | Zero-waste toothpaste tablets', '', `${head}
${trust}
${tick}
<section class="band feat" id="buy"><div class="wrap">
  <img src="img/pebl-jarA.jpg" alt="pebl triple mint toothpaste tablets in a glass jar with a metal lid">
  <div>
    <p class="rate"><span class="stars" style="--p:100%" aria-hidden="true">★★★★★</span><a href="shop.html#reviews">4.8 &middot; read reviews</a></p>
    <h2>Triple Mint toothpaste tablets</h2>
    <div class="seg" role="radiogroup" aria-label="Purchase type"><input type="radio" name="mode" id="mSub" checked><label for="mSub">Subscribe <span class="save">Save 20%</span></label><input type="radio" name="mode" id="mOne"><label for="mOne">One-time</label></div>
    <div class="plans">${P.map(([m, j, t, one]) => `<a href="shop.html#shop"><span><b style="font-family:'DM Sans',sans-serif;font-size:16px;font-weight:700">${m} months &middot; ${j} jar${j > 1 ? 's' : ''}</b><small>${t} tablets${m === 6 ? ' &middot; best value' : ''}</small></span><span><b class="sub"><s>$${one}</s>$${Math.round(one * 0.8)}</b><b class="one">$${one}</b><span class="every sub blk">every ${m} months</span><span class="every one blk">one-time</span></span></a>`).join('')}</div>
    <a class="btn" href="shop.html#shop">Shop now</a>
    <p class="note" style="margin-top:12px"><span class="sub">Subscribe: a fresh jar ships on your schedule. Skip or cancel anytime. </span>Prices in CAD. Free shipping over $35.</p>
  </div>
</div></section>
<section class="band shots"><div class="wrap">
  <figure><img src="img/pebl-macro.jpg" alt="pebl triple mint tablets with fresh mint and ice in front of the jar" loading="lazy"><figcaption>Three mints.<br><mark>One chew.</mark></figcaption></figure>
  <figure><img src="img/pebl-bath.jpg" alt="pebl jar on a black terrazzo bathroom counter next to a toothbrush" loading="lazy"><figcaption>Looks better<br><mark>than a tube.</mark></figcaption></figure>
</div></section>
<section class="band"><div class="wrap">
  <h2>Better for your mouth. Better for the planet.</h2>
  <div class="vals">
    <div><h3>Clean, smooth teeth</h3><p>Hydroxyapatite and gentle polishers clean and polish without fluoride or SLS.</p></div>
    <div><h3>Nothing plastic</h3><p>Glass jar and brushed aluminum lid. Both recyclable, no plastic tube.</p></div>
    <div><h3>Triple Mint, done right</h3><p>Cool, a little sweet, properly fresh. Our one and only launch flavour.</p></div>
  </div>
  <p class="more"><a class="btn" href="shop.html">Shop triple mint</a></p>
</div></section>
${sec('compare')}
${reviewsHome}
${fix(sec('refill')).replace('</p>\n    <ul class="parts">', ' <a href="about.html#zero">More on zero waste</a></p>\n    <ul class="parts">')}
${close}`);

// SHOP (keeps the cart script and sticky bar)
const script = grab(/<script>[\s\S]*?<\/script>/).replace('$("bagBtn").onclick=', '$("bagBtn").onclick=e=>{e.preventDefault()};$("bagBtn").onclick=');
const shopScript = script.replace('$("bagBtn").onclick=e=>{e.preventDefault()};$("bagBtn").onclick=()=>{', '$("bagBtn").onclick=e=>{e.preventDefault();');
page('shop.html', 'Shop triple mint toothpaste tablets | pebl', 'shop.html', `${rate(sec('shop'))}
${tick}
${sec('how')}
${sec('inside')}
${reviews}
${close.replace('href="shop.html"', 'href="#shop"')}
${fix(grab(/<div class="sticky"[\s\S]*?<\/div><a[^>]*>[^<]*<\/a><\/div>/)).replace('href="shop.html"', 'href="#shop"')}`, shopScript);

// ABOUT
page('about.html', 'Our story | pebl', 'about.html', `<section class="band phead"><div class="wrap"><h1>Toothpaste shouldn't come in a tube you throw away</h1><p>pebl started with a bathroom bin full of empty, unrecyclable tubes and a simple question: why?</p></div></section>
<section class="band"><div class="wrap prose">
  <h2 style="margin-top:0">Why tablets</h2>
  <p>Most toothpaste tubes are a mix of plastic and aluminum layers that recycling programs can't separate. A tablet needs no tube at all. It's dry, so it travels well, doesn't leak and never gets stuck at airport security.</p>
  <h2>Why triple mint</h2>
  <p>Every toothpaste tastes like the same mint. We wanted one flavour done really well instead of five done okay. Triple Mint is cool, crisp, and actually tastes like something. More flavours will come, but only when they're just as good.</p>
  <h2>Why fluoride-free</h2>
  <p>Plenty of people want a fluoride-free option, so we built pebl around hydroxyapatite, a gentle mineral polish. If your dentist has recommended fluoride for you, follow their advice.</p>
</div></section>
${sec('refill').replace('id="refill"', 'id="zero"')}
<section class="band" style="background:var(--wash)"><div class="wrap">
  <h2>What we stand for</h2>
  <div class="vals">
    <div><h3>Zero waste, for real</h3><p>Every part of the pack is reusable, recyclable or compostable. No plastic, anywhere.</p></div>
    <div><h3>Short ingredient list</h3><p>Only ingredients that do a job. Vegan and not tested on animals.</p></div>
    <div><h3>Made for Canada</h3><p>Prices in CAD, shipping across Canada, and a fresh jar timed so you never run out.</p></div>
  </div>
</div></section>
${close}`);

// FAQ
const faq = sec('faq').replace('<h2 style="margin-bottom:16px">Questions</h2>', '<h2 style="margin-bottom:16px">Using pebl</h2>');
page('faq.html', 'FAQ | pebl', 'faq.html', `<section class="band phead"><div class="wrap"><h1>Questions</h1><p>Everything about tablets, jars, shipping and your subscription.</p></div></section>
${faq}
<section class="band faq" id="subs" style="padding-top:0"><div class="wrap">
  <h2 style="margin-bottom:16px">Subscriptions</h2>
  <details><summary>How does the subscription work?</summary><p>Pick 2, 4 or 6 months of tablets (1, 2 or 3 jars of 120). They ship on that schedule and you save 20% on every order.</p></details>
  <details><summary>Can I pause, skip or cancel?</summary><p>Yes, any time before your next ship date, from your account. No fees.</p></details>
  <details><summary>What do I do with empty jars?</summary><p>Recycle the glass jar and metal lid with your regular recycling, or reuse the jar around the house.</p></details>
</div></section>
<section class="band faq" id="shipping" style="padding-top:0"><div class="wrap">
  <h2 style="margin-bottom:16px">Shipping and returns</h2>
  <details><summary>Where do you ship?</summary><p>Everywhere in Canada. Shipping is free on orders over $35 and on your first subscription order.</p></details>
  <details><summary>How long does delivery take?</summary><p>Usually 2 to 6 business days depending on where you live.</p></details>
  <details><summary>What if I don't like it?</summary><p>Email us within 30 days for a full refund. Keep the jar.</p></details>
</div></section>
${close}`);

// CONTACT
page('contact.html', 'Contact | pebl', 'contact.html', `<section class="band phead"><div class="wrap"><h1>Say hi</h1><p>Questions about your order, your subscription or wholesale? We usually reply within one business day.</p></div></section>
<section class="band"><div class="wrap cgrid">
  <form class="cform" id="cform">
    <label>Name<input name="name" required autocomplete="name"></label>
    <label>Email<input name="email" type="email" required autocomplete="email"></label>
    <label>Topic<select name="topic"><option>My order</option><option>My subscription</option><option>Wholesale</option><option>Something else</option></select></label>
    <label>Message<textarea name="msg" rows="6" required></textarea></label>
    <button class="btn" type="submit" style="justify-self:start">Send message</button>
    <p class="toast" id="ctoast" role="status"></p>
  </form>
  <aside><h3>Reach us</h3><p>hello@pebl.example</p><p>1-555-010-0199</p><p>Toronto, Canada</p><h3 style="margin-top:20px">Hours</h3><p>Mon to Fri, 9 to 5 ET</p></aside>
</div></section>`, bagJs + `\n<script>document.getElementById("cform").onsubmit=e=>{e.preventDefault();document.getElementById("ctoast").textContent="Thanks! This is a concept site, so the form isn't connected yet."}</script>`);

// Shared cart helpers for cart + checkout (localStorage "pebl" = {size, items:[{m,tabs,plan,price,qty}]})
const cartLib = `const $=id=>document.getElementById(id);
const load=()=>{try{return JSON.parse(localStorage.getItem("pebl")||"{}")}catch(e){return{}}};
const save=st=>{try{localStorage.setItem("pebl",JSON.stringify(st))}catch(e){}};
const money=n=>"$"+n.toFixed(2);
const label=x=>x.plan==="trial"?"pebl Triple Mint try-it pack":"pebl Triple Mint, "+x.m+" months";
const sub2=x=>x.plan==="trial"?"14 tablets, 1 week":x.plan==="sub"?"Subscription, ships every "+x.m+" months, save 20%":"One-time purchase";
const subtotal=items=>items.reduce((n,x)=>n+x.price*x.qty,0);
const FREE=35;`;

css += `
.trial{margin:-6px 0 0;text-align:center;color:var(--soft);font-size:15px}
.trial img{width:56px;height:56px;border-radius:10px;object-fit:cover}
.trial small{display:block;color:var(--soft);font-size:13px}
.tlink{background:none;border:0;padding:6px 2px;min-height:44px;font:700 15px "DM Sans",sans-serif;color:var(--ink);text-decoration:underline;text-underline-offset:4px;cursor:pointer}
.tbtn{border:1.5px solid var(--ink);background:#fff;color:var(--ink);border-radius:99px;min-height:44px;padding:0 16px;font:700 14px "DM Sans",sans-serif;cursor:pointer;white-space:nowrap}
.tbtn:hover{background:var(--ink);color:#fff}
.tryit .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,4vw,56px);align-items:center}
.tryit img{border-radius:24px;width:100%;aspect-ratio:1;object-fit:cover}
.tryit p{color:var(--soft);font-size:17px}
.tryit .price{font:500 44px Fraunces,serif;color:var(--ink);margin:10px 0}
@media(max-width:960px){.tryit .wrap{grid-template-columns:minmax(0,1fr)}}
.feat .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,4vw,56px);align-items:center}
.feat img{border-radius:24px;width:100%;aspect-ratio:1;object-fit:cover}
.feat .from{font:500 40px Fraunces,serif;margin:12px 0 4px}
.feat .from s{font-size:22px;color:var(--soft);margin-right:8px}
.plans{display:grid;gap:10px;margin:14px 0 24px}
.seg{display:grid;grid-template-columns:1fr 1fr;background:var(--wash);border:1.5px solid var(--line);border-radius:99px;padding:4px;margin-top:18px}
.seg input{position:absolute;opacity:0;pointer-events:none}
.seg label{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;border-radius:99px;font-weight:700;font-size:15px;cursor:pointer;color:var(--soft);text-align:center;padding:0 10px}
.seg label .save{margin:0}
.seg input:checked+label{background:#fff;color:var(--ink);box-shadow:0 1px 6px rgba(34,48,42,.12)}
.seg input:focus-visible+label{outline:3px solid var(--sage);outline-offset:2px}
.feat .one,.feat:has(#mOne:checked) .sub{display:none}
.feat:has(#mOne:checked) .one{display:inline}
.feat:has(#mOne:checked) span.one.blk,.feat span.sub.blk{display:block}
.feat:has(#mOne:checked) span.sub.blk{display:none}
.plans .every{display:block;font:400 13px "DM Sans",sans-serif;color:var(--soft);text-align:right}
.plans a{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;border:1.5px solid var(--line);border-radius:14px;padding:14px 16px;text-decoration:none}
.plans a:hover{border-color:var(--ink)}
.plans small{display:block;color:var(--soft)}
.plans b{font:500 20px Fraunces,serif;white-space:nowrap}
.plans s{color:var(--soft);font-size:15px;margin-right:6px}
@media(max-width:960px){.feat .wrap{grid-template-columns:minmax(0,1fr)}}
.cartw{max-width:900px}
.line{display:grid;grid-template-columns:88px minmax(0,1fr) auto;gap:16px;align-items:center;padding:18px 0;border-bottom:1px solid var(--line)}
.line img{width:88px;height:88px;border-radius:12px;object-fit:cover}
.line small{display:block;color:var(--soft)}
.qty{display:inline-flex;align-items:center;border:1.5px solid var(--line);border-radius:99px;margin-top:8px}
.qty button{width:40px;height:40px;border:0;background:none;font-size:18px;cursor:pointer;color:var(--ink)}
.qty span{min-width:24px;text-align:center;font-weight:700}
.rm{background:none;border:0;color:var(--soft);text-decoration:underline;cursor:pointer;font:14px "DM Sans",sans-serif;margin-left:10px;min-height:40px}
.ship{background:var(--sage2);border-radius:14px;padding:14px 16px;margin:18px 0}
.ship i{display:block;height:8px;border-radius:9px;background:#fff;margin-top:8px;overflow:hidden}
.ship i::after{content:"";display:block;height:100%;width:var(--w);background:var(--sage);border-radius:9px}
.tot{display:flex;justify-content:space-between;font:500 22px Fraunces,serif;margin:18px 0 6px}
.co{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);min-height:100vh}
.co .l{padding:40px max(4vw,16px);display:grid;gap:22px;align-content:start;max-width:640px;justify-self:end;width:100%}
.co .r{background:var(--wash);border-left:1px solid var(--line);padding:40px max(4vw,16px)}
.co .r>div{max-width:440px}
.co h2{font-size:22px;margin-bottom:10px}
.fld{display:grid;gap:10px}
.fld .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
.fld input,.fld select{font:16px "DM Sans",sans-serif;padding:13px 14px;border:1.5px solid var(--line);border-radius:10px;background:#fff;color:var(--ink);width:100%}
.fld input[aria-invalid=true]{border-color:#c0392b}
.radio{display:flex;justify-content:space-between;align-items:center;gap:10px;border:1.5px solid var(--line);border-radius:10px;padding:14px;cursor:pointer}
.fld .radio input{width:auto;padding:0;margin:0 8px 0 0;accent-color:var(--ink);vertical-align:-2px}
.radio:has(input:checked){border-color:var(--ink);background:#fff}
.demo{border:1.5px dashed var(--sage);border-radius:10px;padding:16px;color:var(--soft);font-size:15px}
.sum{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:12px;align-items:center;margin-bottom:14px;font-size:14px}
.sum img{width:64px;height:64px;border-radius:10px;object-fit:cover;position:relative}
.sum small{display:block;color:var(--soft)}
.row{display:flex;justify-content:space-between;margin:8px 0;color:var(--soft)}
.row.big{font:500 22px Fraunces,serif;color:var(--ink);border-top:1px solid var(--line);padding-top:14px;margin-top:14px}
.err{color:#c0392b;font-size:14px;min-height:20px;margin:0}
.done{text-align:center;padding:60px 16px}
@media(max-width:860px){.co{grid-template-columns:minmax(0,1fr)}.co .r{order:-1;border-left:0;border-bottom:1px solid var(--line)}.co .l{justify-self:stretch}}
`;

// CART
page('cart.html', 'Your cart | pebl', '', `<section class="band"><div class="wrap cartw">
  <h1 style="font-size:clamp(34px,4vw,48px)">Your cart</h1>
  <div id="cart"></div>
</div></section>`, `<script>
${cartLib}
const st=load();st.items=st.items||[];
const draw=()=>{
  const it=st.items,n=it.reduce((a,x)=>a+x.qty,0),t=subtotal(it);
  $("bagN").textContent=n;save(st);
  if(!n){$("cart").innerHTML='<p style="color:var(--soft);font-size:18px;margin:24px 0">Your cart is empty.</p><a class="btn" href="shop.html">Shop triple mint</a>';return}
  const left=FREE-t;
  $("cart").innerHTML=it.map((x,i)=>'<div class="line"><img src="img/pebl-jarA.jpg" alt=""><div><b>'+label(x)+'</b><small>'+x.tabs+' tablets &middot; '+sub2(x)+'</small><span class="qty"><button data-a="-" data-i="'+i+'" aria-label="Decrease quantity">&minus;</button><span>'+x.qty+'</span><button data-a="+" data-i="'+i+'" aria-label="Increase quantity">+</button></span><button class="rm" data-a="x" data-i="'+i+'">Remove</button></div><b>'+money(x.price*x.qty)+'</b></div>').join("")
   +'<div class="ship">'+(left>0&&!it.every(x=>x.plan==="trial")?'You\\'re '+money(left)+' away from free shipping':'You\\'ve unlocked free shipping')+'<i style="--w:'+Math.min(100,t/FREE*100)+'%"></i></div>'
   +'<div class="tot"><span>Subtotal</span><span>'+money(t)+' CAD</span></div><p class="note">Taxes and shipping are calculated at checkout.</p>'
   +'<p style="margin-top:18px"><a class="btn" href="checkout.html" style="width:100%">Check out</a></p><p style="text-align:center"><a href="shop.html">Continue shopping</a></p>';
};
$("cart").addEventListener("click",e=>{const b=e.target.closest("button[data-a]");if(!b)return;const x=st.items[+b.dataset.i];
  if(b.dataset.a==="+")x.qty++;else if(b.dataset.a==="-")x.qty--;else x.qty=0;
  st.items=st.items.filter(y=>y.qty>0);draw()});
draw();
</script>`);

// CHECKOUT: Shopify-style layout. Demo only: there are no payment fields and nothing is sent anywhere.
const HST = { ON: 13, QC: 14.975, BC: 12, AB: 5, MB: 12, SK: 11, NS: 14, NB: 15, NL: 15, PE: 15, NT: 5, NU: 5, YT: 5 };
fs.writeFileSync(path.join(dir, 'checkout.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Checkout | pebl</title>
<meta name="description" content="pebl Triple Mint toothpaste tablets. Fluoride-free, in a glass jar with a metal lid. Zero plastic. Ships across Canada.">
<meta name="theme-color" content="#48f1ae">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230b0b0b'/%3E%3Ctext x='32' y='47' font-family='Arial,sans-serif' font-weight='800' font-size='46' text-anchor='middle' fill='%2348f1ae'%3Ep%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Anton&family=DM+Sans:wght@400;500;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="site.css">
</head>
<body>
<div id="app" class="co">
  <form class="l" id="f" novalidate>
    <div style="display:flex;justify-content:space-between;align-items:center"><a class="logo" href="index.html">pebl</a><a href="cart.html" style="font-size:14px">Back to cart</a></div>
    <div class="fld"><h2>Contact</h2><input name="email" type="email" placeholder="Email" required autocomplete="email"></div>
    <div class="fld"><h2>Delivery</h2>
      <select name="country" id="country"><option value="CA">Canada</option><option value="US">United States</option></select>
      <div class="two"><input name="first" placeholder="First name" required autocomplete="given-name"><input name="last" placeholder="Last name" required autocomplete="family-name"></div>
      <input name="addr" placeholder="Address" required autocomplete="address-line1">
      <div class="two"><input name="city" placeholder="City" required autocomplete="address-level2"><select name="prov" id="prov">${Object.keys(HST).map(p => `<option${p === 'ON' ? ' selected' : ''}>${p}</option>`).join('')}</select></div>
      <input name="zip" placeholder="Postal code" required autocomplete="postal-code">
    </div>
    <div class="fld"><h2>Shipping method</h2>
      <label class="radio"><span><input type="radio" name="ship" value="std" checked> Standard (3 to 6 business days)</span><b id="stdP"></b></label>
      <label class="radio"><span><input type="radio" name="ship" value="exp"> Express (1 to 3 business days)</span><b>$12.00</b></label>
    </div>
    <div class="fld"><h2>Payment</h2><div class="demo">This is a demo store. There are no payment fields and no money is taken. In a live Shopify store, Shopify Payments, Apple Pay and PayPal would appear here.</div></div>
    <p class="err" id="err" role="alert"></p>
    <button class="add" type="submit" id="pay">Place demo order</button>
  </form>
  <aside class="r"><div>
    <div id="lines"></div>
    <div class="row"><span>Subtotal</span><span id="st"></span></div>
    <div class="row"><span>Shipping</span><span id="sh"></span></div>
    <div class="row"><span id="taxL">Estimated taxes</span><span id="tx"></span></div>
    <div class="row big"><span>Total</span><span id="tt"></span></div>
  </div></aside>
</div>
<script>
${cartLib}
const HST=${JSON.stringify(HST)};
const st=load(),items=st.items||[];
if(!items.length)location.href="cart.html";
$("lines").innerHTML=items.map(x=>'<div class="sum"><img src="img/pebl-jarA.jpg" alt=""><div><b>'+label(x)+' &times; '+x.qty+'</b><small>'+sub2(x)+'</small></div><b>'+money(x.price*x.qty)+'</b></div>').join("");
const f=$("f");
const calc=()=>{
  const t=subtotal(items),ca=f.country.value==="CA",exp=f.ship.value==="exp";
  const onlyTrial=items.every(x=>x.plan==="trial");
  const ship=exp?12:(t>=FREE?0:onlyTrial?3:7);
  const rate=ca?HST[f.prov.value]/100:0;
  const tax=(t+ship)*rate;
  $("stdP").textContent=t>=FREE?"Free":onlyTrial?"$3.00":"$7.00";
  $("st").textContent=money(t);$("sh").textContent=ship?money(ship):"Free";
  $("taxL").textContent=ca?"GST/HST ("+f.prov.value+")":"Taxes (calculated by state)";
  $("tx").textContent=ca?money(tax):"—";
  $("tt").textContent=money(t+ship+tax)+" CAD";
  f.prov.style.visibility=ca?"visible":"hidden";
};
f.addEventListener("change",calc);
f.addEventListener("input",e=>e.target.removeAttribute("aria-invalid"));
f.onsubmit=e=>{e.preventDefault();
  const bad=[...f.querySelectorAll("[required]")].filter(i=>!i.checkValidity());
  bad.forEach(i=>i.setAttribute("aria-invalid","true"));
  if(bad.length){$("err").textContent="Fill in the highlighted fields.";bad[0].focus();return}
  const total=$("tt").textContent,name=f.first.value;
  save({size:st.size,items:[]});
  $("app").className="";$("app").innerHTML='<div class="done"><a class="logo" href="index.html">pebl</a><h1 style="margin-top:30px">Thanks, '+name.replace(/[<>&]/g,"")+'</h1><p style="color:var(--soft);font-size:18px">Demo order #1001 placed for '+total+'. Nothing was charged.</p><p><a class="btn" href="index.html">Back to pebl</a></p></div>';
};
calc();
</script>
</body>
</html>
`);

fs.writeFileSync(path.join(dir, 'site.css'), (css + LOUD).replace(/Fraunces,(Georgia,)?serif/g, '"DM Sans",sans-serif'));
// self-check: every page links the stylesheet and has no leftover one-page anchors to missing sections
for (const f of ['index.html', 'shop.html', 'about.html', 'faq.html', 'contact.html', 'cart.html', 'checkout.html']) {
  const h = fs.readFileSync(path.join(dir, f), 'utf8');
  if (!h.includes('site.css')) throw new Error(f + ' no css');
  if (/>Sample</.test(h)) throw new Error(f + ' still has sample tag');
  for (const [, id] of h.matchAll(/href="#([\w-]+)"/g)) if (!h.includes(`id="${id}"`)) throw new Error(`${f}: #${id} missing`);
}
console.log('built 5 pages');
