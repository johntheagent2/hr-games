# 03: Animate the shake and reveal

**Spec:** `apricot-blossom/SPEC.md`, section 1 (falling petals), 2 (rules 2-6, 8). Terms: `apricot-blossom/GLOSSARY.md`.

**What to build:** Clicking the tree becomes the show: the tree shakes, petals pour down, the characters join in, one large blossom falls onto the trunk, and the name appears with a burst of petals.

**Blocked by:** 02 (Save the draw and resume it)

**Status:** resolved

- [x] Petals fall gently at all times and pour down during a shake
- [x] The tree shakes for the Shaking Time, 3 seconds until ticket 09 adds the setting, and the name has appeared about 2.5 seconds after that
- [x] The highest rank shakes 3 seconds longer, with a more dramatic reveal
- [x] The shake looks natural at any length from 1 to 18 seconds, building up and then settling without a jump
- [x] The characters move gently when idle, rev and pump while the tree shakes, and jump when the name appears
- [x] The name appears once, with no flickering or cycling, and petals never cover it
- [x] The winner joins the right panel at the end of the reveal, and the blossom stays until the next shake
- [x] Clicks during a reveal, or within half a second after it, are ignored; rapid clicking draws one person and never shortens the reveal
- [x] Corner buttons fade out during the reveal and return afterwards
- [x] Closing the page mid-reveal and reopening it shows the same winner
- [x] Animation plays even when the operating system has animations turned off
- [x] Stays smooth at 1920x1080 (about 50 frames per second or better during a shake)
