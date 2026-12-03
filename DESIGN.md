# DESIGN.md - Pantau Sendangmulyo

- **Mode**: Operate / Read (Civic Budget Transparency & Kelurahan Admin Simulation)
- **Visual World**: One tinted civic neutral canvas (`#F5F6F8`), calm tinted utility surface (`#ECEEF2`), bright white product sheets (`#FFFFFF`), `8%` hairlines (`rgba(21, 24, 28, 0.08)`), zero glows, and one brand accent from Semarang's civic identity: **Semarang Maroon** (`#8B1E2B`, hover `#6E1621`, subtle wash `rgba(139, 30, 43, 0.08)`).
- **Typography**: Single font family `Public Sans` (`400`, `500`), headings at weight `500` (display budget figures at `400`), sentence case, `font-variant-numeric: tabular-nums`, prose max `70ch`.
- **Spacing & Radii**: Strict `4, 8, 12, 16, 24, 32, 48, 64, 96` px scale; `16px` card/sheet radius and `8px` button/input/tag radius.
- **Buttons & Motion**: Strictly one `.btn-primary` per screen + quiet `.btn-secondary`; interaction-only transitions using one ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`, `160ms`).
- **Bright Product Moment**: White elevated Civic Budget Ledger (`.ledger-band`) + per-bidang allocation SVG chart standing out on the `#F5F6F8` tinted canvas.
