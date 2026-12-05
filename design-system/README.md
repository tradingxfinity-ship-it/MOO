MOO.ARMY is a meme coin that is growing up: a herd of muscle-bound cartoon cows running a digital-first real-world-assets (RWA) business. The look is a night pasture lit by gold. Loud and funny on the surface, careful and transparent underneath. Build every screen so it is fun to touch and never misleading about money.

## Voice and copy

- **Shout in headings, speak plainly in body.** Headings and buttons are ALL CAPS in `ui` or `display` ("BUY $MOO IN PRESALE", "STAKE $MOO. RISE THROUGH THE RANKS."). Body copy is sentence case in `body`.
- **Write the ticker as `$MOO`**, always with the dollar sign. Write the project as **MOO.ARMY** (with the dot) in copy and **MOO ARMY** in the logo lockup only.
- **Herd vocabulary, used lightly:** herd, bull, stampede, ranks, barn. One pun per section at most ("Even bulls need a backup plan — and maybe a protein shake!" is the ceiling).
- **Money copy is exact and hedged.** Say "planned", "target", "potential" wherever the brief does: "APYs are planned targets, not guaranteed returns." Never promise returns, never say "guaranteed". Every staking, NFT and listing block carries its fine print in `fine`.
- **Numbers:** US formatting (`$1,000`, `200,000 $MOO`), percentages with no space (`+7.5%`), prices to four decimals (`$0.0050`).
- **No emoji in UI.** Icons are line icons (below). The one sanctioned emoji is the 🐂 in tokenomics copy.

## Color

- The ground is always `field-900` fading to `field-950`, with a warm `harvest` glow at the horizon (`.moo-ground`). Never a flat color, never white.
- Money that is going up is `lime`: prices, `+%` pills, bonus lines, APR.
- The single most important figure or link on screen gets `signal-yellow` (WIN $50K, the progress fill, sold counts). One per view.
- The presale window, pop-ups and anything you can buy with live inside **bark**: `bark` body, `bark-deep` wells, `gold` labels, a 2px `gold` inner rim.
- `wallet-blue` is reserved for CONNECT WALLET. `live-red` is reserved for LIVE and round-ending states.
- Staking tiers each own one hue: `tier-bronze`, `tier-silver`, `tier-gold`, `tier-platinum`, `tier-diamond`. Use the tier hue for its rank label, APY numeral and card rim, nothing else.
- Text: `ink` on every dark ground; `ink-muted` for secondary text; `ink-on-bright` on `lime`, `gold` and `signal-yellow` fills. `sage` (idle nav) only at 22px and above.

## Type

- **`display`** (Luckiest Guy, standing in for the brand's 3D lettering): hero headlines, section headings, big stats. Section headings use `section`; the hero uses `hero` with one of the extrusions `.moo-extrude--silver`, `--gold`, `--green`, in that order (THE FIRST / BULLISH / RWA).
- **`ui`** (Bangers, standing in for **Bestoom Bold**): buttons, nav, prices, the presale headline, tier names. Letter-spacing 0.04–0.05em.
- **`body`** (Inter, the brand's own body face): everything you read.
- Above a section heading, put an `eyebrow` in `gold` ("PRESALE GUIDE", "STAKING").
- Font files for Bestoom and Coolvetica were not supplied. Until they are, Bangers and Luckiest Guy hold their places; swap the `ui` and `display` stacks in `tokens.json` when the files arrive.

## Surfaces, shape, depth

- Panels: `radius-lg`, bark gradient, `shadow-drop`. Wells: `radius-md`, `bark-deep`, inset shadow. Pills and progress bars: `radius-pill`.
- Buttons have **a solid ledge, not a blur** (`shadow-press`): they sit on a 5–6px lip and drop onto it when pressed. Pressing removes the ledge.
- Physical props beat flat UI: wood planks for secondary nav, steel dog tags for exchanges, a gold ticket for the NFT, emerald grenades for bonus tiers. Use the asset, never redraw it.
- Spacing steps: `space-3` inside the presale window, `space-6` panel padding, `space-8` between cards, `space-24` between sections.

## Motion

Everything lands with weight. Bulls are heavy: things drop, overshoot and settle. Money glints. Locked things refuse with a shake. See the **Motion** card for every move running live.

- Three curves: `ease-stomp` for anything that lands, `ease-herd` for fills and sweeps, `ease-snap` for tabs and shakes.
- Four durations: `dur-quick` for hover and press, `dur-base` for state changes, `dur-slow` for entrances, `dur-epic` for fills and count-ups.
- Named moves and where they belong:
  - **Stampede**: hero and section headings, once per page view.
  - **Foil sweep** (idle): gold buttons and the GOLD ticket.
  - **Hype stripes** (idle): every progress bar.
  - **Charge-up**: a bonus tier the moment the amount reaches it.
  - **Coin flip**: the $MOO coin, idle and on click.
  - **Tilt & glare**: NFT tickets and tier cards follow the pointer.
  - **Swing**: hanging props (dog tags, planks, the WIN tab) on hover.
  - **Denied**: locked controls on click.
  - **Tick**: countdown digits.
  - **Count-up**: stats on first view.
  - **Coin burst**: only after a confirmed purchase, never on load and never on a plain click.
- Rules: at most one idle loop per component. Entrances run once. Everything is readable before it animates; nothing starts at `opacity: 0` and waits for scroll. Under `prefers-reduced-motion` every animation collapses to its end state (built into `bundle.css`; `MooArmy.reducedMotion` for scripts).

## Imagery

- Characters are cut-out cartoon cows with thick outlines. Use the **Hero** trio (farmer, soldier, miner) as the RWA cast. The older military cows in **Characters** stay in their sections (staking chef, FAQ thinker, footer flexer).
- Put characters on the ground, not in boxes; let them break panel edges and float (`moo-float`).
- The four **Sections / roadmap-phase** badges and the About table image are the brief's ready-to-use art; show them whole and uncropped.
- Exchange logos only ever appear stamped on dog tags with "potential targets" fine print.

## Iconography

- Line icons in the Lucide style: 2.4px stroke, round caps and joins, `currentColor` (wallet, lock, gift, arrow-right, chevron-down, layout-dashboard, arrow-left-right, loader-circle).
- Icon tiles in wood buttons sit on an emerald disc.
- Crypto coins (USDT, USDC, ETH, BNB) use the 3D dark coin art in **Crypto**, with the network shown as a small badge on the lower right of the payment coin.

## Building with this system

- Load `components/bundle.css` and `components/bundle.js`, wrap the page in `.moo` and sections in `.moo-ground`.
- `window.MooArmy` gives you `stampede(el)`, `countUp(el, to)`, `tilt(el)`, `burst(host, x, y)`, `replay(el, cls)` and `reveal(els, cb)`.
- The presale window's figures in the preview are the brief's example values (Round 1/10, $0.0050 → $0.0065, 70% filled). Wire them to the contract; never hard-code them.
