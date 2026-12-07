# pebl site: rules for Claude

Two people (brothers) edit this repo at the same time, each with their own Claude. Keep it conflict-free:

- **Start every session with `git pull`.** Finish every change with `node tools/build.js`, a quick check, then `git add -A && git commit -m "<what changed>" && git push`. Small commits, push often. If the push is rejected, `git pull --rebase`, rebuild, push again.
- **Edit only the sources:** `onepage.src.html` (content, shop script) and `tools/build.js` (page layouts, the LOUD style layer). The `.html` pages and `site.css` are generated and not in git; GitHub Actions rebuilds and deploys them on every push to `main`.
- **Preview:** `node tools/build.js && node tools/serve.js . 5173`, then open http://localhost:5173.
- **Brand:** loud black `#0b0b0b` + neon mint `#48f1ae`, Anton all-caps headlines, DM Sans body, chunky buttons with offset shadows. One flavour: **Triple Mint**. Glass jar, metal lid, zero plastic, 120 tablets per jar, Canada, prices in CAD. No berries or cherries in imagery.
- **Honesty:** no real store. Cart and checkout are a demo that takes no payment; never add real card fields. Reviews are placeholders and must keep the line saying so; never add "Verified buyer" labels.
- New photos go in `img/` and must be added to the allow-list in `.gitignore`.
