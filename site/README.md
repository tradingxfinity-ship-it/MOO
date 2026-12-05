# MOO.ARMY homepage

Static site: no build step. Open it through any static server, for example:

```bash
cd site && python3 -m http.server 8780
```

Then visit http://127.0.0.1:8780.

## Files
- `index.html`: the whole page, in the brief's section order, plus the My Dashboard, Refer and Earn and Select Payment pop-ups.
- `css/moo.css`: the design system (tokens, buttons, motion keyframes). Same as `design-system/components/bundle.css`.
- `css/site.css`: page layout and section styles.
- `js/moo.js`: motion helpers (`window.MooArmy`: stampede, countUp, tilt, burst, replay).
- `js/site.js`: page behavior. **All presale figures live in `CONFIG` at the top.**
- `assets/`: web-optimized images from the Figma file.

## Before launch (needs a developer)
- `CONFIG.demo` is `true`: the wallet connection and purchases are simulated, and visitors see a "Demo" notice. Wire a real wallet library (e.g. wagmi/WalletConnect) and the presale contract, then set it to `false`.
- Replace `CONFIG` values with live contract/API data (round, prices, sold, % filled, round end time, GOLD NFTs claimed).
- "You pay" is treated as a USD amount. When ETH or BNB is selected, convert with a live price feed.
- Leaderboard rows are labeled "SAMPLE RANKINGS"; replace them with real data.
- Fill in the real links: audits, whitepaper, X, Telegram, Terms, Privacy, Cookies.
- Font stand-ins: Bangers (for Bestoom) and Luckiest Guy. Swap in the brand font files when available.
