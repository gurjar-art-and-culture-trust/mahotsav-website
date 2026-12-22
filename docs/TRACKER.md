# Site tracker

Work that is parked, in draft or waiting on someone. Update this file when an item moves.

## Draft sections (in the code, hidden from the site)

| Section                                                                                                                       | Hidden since | How to turn it back on                                                                                            | Waiting on                                       |
| ----------------------------------------------------------------------------------------------------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Legacy timeline, "गुर्जर ब्लॉग्स · हमारी विरासत, हमारी कहानियाँ" (`src/components/Legacy.astro`, data in `src/data/timeline.json`) | 22 Dec 2026  | In `src/pages/index.astro` set `showLegacy = true`; add `'legacy'` back to `SECTIONS` in `tests/e2e/home.spec.ts` | Decide whether to bring it back and in what form |

Notes for the Legacy timeline:

- It sits between Join and Location, and no nav or footer link points to it, so hiding it leaves no broken link.
- Its styles stay in `src/styles/base.css` and `src/styles/theme.css` (the "Legacy" blocks), so it comes back looking the same.
- Before bringing it back: the 2025 card has no photo, and the timeline has two 2023 cards (Kranti Yatra and Gurjar Mahotsav).
