# 06: Lock the lists and start a new draw

**Spec:** `apricot-blossom/SPEC.md`, section 4 (Starting and locking). Terms: `apricot-blossom/GLOSSARY.md`.

**What to build:** Once the first shake happens the lists cannot change, so the draw is fair. The host can start over without retyping anything.

**Blocked by:** 05 (Set up ranks and prizes)

**Status:** resolved

- [x] Before the first shake, setup is fully editable
- [x] From the first shake, participants, ranks and prizes are view-only, with a short note saying why
- [x] The lock survives reopening the page
- [x] New draw asks for confirmation, then clears winners, unlocks the lists and keeps them
- [x] Cancelling the confirmation changes nothing
