# 09: Set the shaking time and turn animation off

**Spec:** `apricot-blossom/SPEC.md`, section 4 (Shaking time, Animation). Terms: `apricot-blossom/GLOSSARY.md`.

**What to build:** The host chooses in setup how long the tree shakes, and can turn animation off.

**Blocked by:** 03 (Animate the shake and reveal), 04 (Enter the participant list)

**Status:** resolved

- [x] Setup has a shaking time slider from 1 to 15 whole seconds, 3 by default, with the value shown
- [x] The next reveal uses the chosen time, and the highest rank adds 3 seconds
- [x] With animation off, the name appears at once, no petals fall and the characters stay still
- [x] Both can be changed at any time between shakes, including after the lists lock, without affecting the draw
- [x] Both choices are still set after reopening the page
