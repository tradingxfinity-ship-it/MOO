# MOO.ARMY homepage

Static site: no build step. Open it through any static server, for example:

```bash
cd site && python3 -m http.server 8780
```

Then visit http://127.0.0.1:8780.

## Files
Concept: **The Booster Pack**. The site is a collectible card game: bonus levels are rarities, staking tiers run Bronze to Diamond, NFTs are legendary cards, the roadmap is a set of expansion packs, and every purchase opens a pack.

- `index.html`: the whole page in the brief's section order, plus the My Dashboard, Refer and Earn, Select Payment and pack-opening overlays.
- `css/booster.css`: the card-game visual system (card anatomy, holo foil, booster pack, every section).
- `js/moo.js`: motion helpers (`window.MooArmy`: countUp, tilt, burst, replay).
- `js/booster.js`: page behavior and the card builder. **All presale figures live in `CONFIG` at the top.**
- Bump the `?v=` number on the CSS/JS links in `index.html` after editing them, so browsers fetch the new files.
- `assets/`: web-optimized images from the Figma file.

## Before launch (needs a developer)
- `CONFIG.demo` is `true`: the wallet connection and purchases are simulated, and visitors see a "Demo" notice. Wire a real wallet library (e.g. wagmi/WalletConnect) and the presale contract, then set it to `false`.
- Replace `CONFIG` values with live contract/API data (round, prices, sold, % filled, round end time, GOLD NFTs claimed).
- "You pay" is treated as a USD amount. When ETH or BNB is selected, convert with a live price feed.
- Leaderboard rows are labeled "SAMPLE RANKINGS"; replace them with real data.
- Fill in the real links: audits, whitepaper, X, Telegram, Terms, Privacy, Cookies.
- Fonts: Bungee and Bungee Shade (display) with Inter (body), all from Google Fonts. Swap in brand font files if the client wants Bestoom kept.
