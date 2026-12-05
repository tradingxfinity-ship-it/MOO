The presale window is the page's money machine: live round, countdown, price step, round progress, the amount calculator, buying-bonus tiers, the NFT upsell and the wallet action, in one bark panel.

**Provide:** round number and total rounds, listing price and multiple, current and next price, tokens sold, round hard cap and % filled, the countdown end time, the payment currency and network, the user's amount, wallet connection state, GOLD NFTs claimed.

**Behavior**
- Typing an amount updates *You receive* with a count-up and recalculates the bonus line (gift icon, `lime`).
- Bonus tiers ($250 +5% … $50,000 +50%) light up with **Charge-up** the moment the amount reaches them; the highest reached tier pulses. Tapping a tier fills that amount.
- The NFT banner has three states: $0 ("BUY $500 IN TOKENS → GET 1 NFT"), under $500 ("ADD $X MORE → GET 1 NFT"), $500+ ("YOU UNLOCK N GOLD NFTs"). When all 500 GOLD NFTs are gone, swap it for the staking banner at the same size.
- Disconnected: CONNECT WALLET (wallet blade). Connected: lime "BUY $MOO → 55% APR AUTO-STAKE". **Coin burst** fires only after the transaction confirms.
- Rounds 7–10 add a "RACE TO TGE" badge in the top row.

**Don't** hard-code prices, round numbers or the countdown. Don't animate the bonus line on every keystroke, only when the tier changes.
