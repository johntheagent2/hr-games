# 04: Enter the participant list

**Spec:** `apricot-blossom/SPEC.md`, section 4 (Participants). Terms: `apricot-blossom/GLOSSARY.md`.

**What to build:** The host opens a setup screen, pastes the staff list from Excel or loads a file, and runs the draw with those people. This ticket creates the setup screen that later tickets add to.

**Blocked by:** 02 (Save the draw and resume it)

**Status:** resolved

- [x] The setup button opens setup, and the host can return to the tree
- [x] Pasting one person per line works, with an optional second column from Excel as department/ID
- [x] Loading a .csv or .txt file works, with Vietnamese names intact
- [x] Blank lines are ignored, and a first line that is only a column heading listed in the spec is skipped
- [x] A live count is shown
- [x] Rows matching exactly in both columns trigger a warning and are kept
- [x] The draw cannot start with no participants
- [x] The list is still there after reopening the page
