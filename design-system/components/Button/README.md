Five buttons, each with one job.

- **Wallet blade** (`moo-btn--wallet`): CONNECT WALLET only. Slanted blue, shine on hover, drops onto its ledge when pressed.
- **Gold** (`moo-btn--gold`): the primary buy action outside the presale window (GRAB $MOO →). Foil sweep idle; arrow nudges on hover.
- **Lime** (`moo-btn--lime`): the go action on dark panels (BUY $MOO, JOIN THE $MOO PRESALE →).
- **Wood plank** (`moo-btn--wood`): secondary destinations that open pop-ups (MY DASHBOARD, REFER AND EARN). Hangs from ropes and swings on hover.
- **Locked** (`moo-btn--locked`): visible but unavailable (STAKE AFTER TGE, CLAIM $MOO). Use `aria-disabled`, keep it focusable, answer clicks with **Denied**.

Every button has a visible `signal-yellow` focus ring. One gold or lime button per view.
