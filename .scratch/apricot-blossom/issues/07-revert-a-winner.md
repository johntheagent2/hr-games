# 07: Revert a winner

**Spec:** `apricot-blossom/SPEC.md`, section 3. Terms: `apricot-blossom/GLOSSARY.md`.

**What to build:** When a shake was a mistake or the winner is absent, the host takes the prize back and it can be drawn again.

**Blocked by:** 03 (Animate the shake and reveal), 06 (Lock the lists and start a new draw)

**Status:** resolved

- [x] A Revert last button is available after each shake, and clicking any winner's name offers the same choice
- [x] The host chooses Put back in the draw, Remove from the draw, or Cancel
- [x] Put back returns the person to the Pool; Remove keeps them out for the rest of the draw
- [x] The prize becomes available again and becomes the Current Prize; no replacement is drawn automatically
- [x] The reverted name leaves the winners panel, and the blossom if it is showing there
- [x] Reverting is not possible during a reveal
- [x] Lists stay locked even if every winner is reverted
- [x] Reverts survive reopening the page, and New draw brings removed people back
