# 10: Move a setup between computers

**Spec:** `apricot-blossom/SPEC.md`, section 4 (Setup file). Terms: `apricot-blossom/GLOSSARY.md`.

**What to build:** The host prepares the draw on one computer, saves it to a file, and loads it on the event laptop.

**Blocked by:** 06 (Lock the lists and start a new draw), 09 (Set the shaking time and turn animation off)

**Status:** resolved

- [x] Save setup to file downloads participants, ranks with prizes, and shaking time, in the format shown in the spec
- [x] Load setup from file asks for confirmation, then replaces the current lists and shaking time
- [x] A file saved on one browser loads on another with identical lists, in the same order
- [x] A missing or invalid shaking time gives 3 seconds
- [x] An unreadable or invalid file shows an error and changes nothing
- [x] Loading is unavailable once the lists are locked
