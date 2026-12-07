# pebl

Concept site for pebl Triple Mint toothpaste tablets (glass jar, metal lid, zero plastic).
No real store: cart and checkout are a demo and take no payment.

## Edit

- Content and the shop script: `onepage.src.html`
- Page layouts and the loud black + neon mint styles: `tools/build.js`
- Photos: `img/`

The `.html` pages and `site.css` are generated. Don't edit them by hand; rebuild instead:

```
node tools/build.js
```

## Preview

```
node tools/serve.js . 5173
```

Then open http://localhost:5173

## Working together

Pull before you start, commit small changes, push when done:

```
git pull
node tools/build.js
git add -A
git commit -m "what you changed"
git push
```
