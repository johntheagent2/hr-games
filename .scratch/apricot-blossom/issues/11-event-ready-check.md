# 11: Check it is ready for the event

**Spec:** `apricot-blossom/SPEC.md`, section 7, and the whole spec. Terms: `apricot-blossom/GLOSSARY.md`.

**What to build:** The finished game is proven under event conditions, and a host who has never seen it can run it from the README.

**Blocked by:** 07 (Revert a winner), 08 (Finish with a winners board and download results), 10 (Move a setup between computers)

**Status:** resolved

- [x] A full draw with 1,000 participants and 100 prizes finishes with no repeated winner and no slowdown
- [x] The full path works offline in Chrome and Edge: load setup, draw, revert, close and resume, finish, download results
- [x] That path works in both languages, and with animation on and off
- [x] Text on the draw screen is readable at 1366x768, 1920x1080 and 3840x2160 with long names, long prize names and ten ranks
- [x] A README covers running the game, preparing lists, the setup file format, and where the logo file goes
- [x] All tests pass
