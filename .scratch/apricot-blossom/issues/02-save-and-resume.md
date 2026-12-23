# 02: Save the draw and resume it

**Spec:** `apricot-blossom/SPEC.md`, section 6, 2 (rule 6). Terms: `apricot-blossom/GLOSSARY.md`.

**What to build:** The host can close the browser or restart the laptop and carry on exactly where the draw stopped.

**Blocked by:** 01 (Shake the tree to draw a winner)

**Status:** resolved

- [x] Reopening the page restores winners, Current Prize, remaining quantities and language
- [x] The winner is saved when picked, before anything is shown on screen
- [x] After reopening, the last winner's name is in the blossom
- [x] Missing or damaged saved data starts a fresh draw instead of a broken page
- [x] Storage keys cannot clash with road-game's
