# pebl

Concept site for pebl Triple Mint toothpaste tablets (glass jar, metal lid, zero plastic).
No real store: cart and checkout are a demo and take no payment.

## Where the site lives

- **Main project (both brothers edit here):** the claude.ai artifact
  https://claude.ai/artifact/LDwC6GnohYMCCQk7UNPjY8
  Each of you prompts your own Claude to change it; refresh the link to see each other's changes.
- **Public mirror:** https://brandonpreziuso-ux.github.io/pebl/
  This repo is a copy of the artifact. It is refreshed on request ("update GitHub"), and every push to `main` redeploys it automatically.

## Files

Plain static site: `index.html`, `shop.html`, `about.html`, `faq.html`, `contact.html`, `cart.html`, `checkout.html`, `site.css`, photos in `img/`.

Preview locally:

```
node tools/serve.js . 5173
```

Then open http://localhost:5173
