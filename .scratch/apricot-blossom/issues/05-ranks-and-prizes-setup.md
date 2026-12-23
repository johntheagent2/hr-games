# 05: Set up ranks and prizes

**Spec:** `apricot-blossom/SPEC.md`, section 4 (Ranks and prizes; Starting and locking, first point). Terms: `apricot-blossom/GLOSSARY.md`.

**What to build:** The host builds the prize list in setup, and the draw uses it in place of the sample prizes.

**Blocked by:** 04 (Enter the participant list)

**Status:** resolved

- [x] Starts with the five empty ranks named in the spec
- [x] Ranks can be added, renamed, reordered and deleted
- [x] Prizes can be added, edited, reordered and deleted within a rank, with a name and a whole quantity from 1 to 999
- [x] Invalid quantities and empty names show what to fix
- [x] The draw cannot start without at least one prize
- [x] More prizes than participants shows a warning but does not block starting
- [x] Ranks with no prizes do not appear on the draw screen
- [x] The built-in sample lists are gone; first use opens on setup
- [x] Ranks and prizes are still there after reopening the page
