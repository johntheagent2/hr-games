# 08: Finish with a winners board and download results

**Spec:** `apricot-blossom/SPEC.md`, section 5. Terms: `apricot-blossom/GLOSSARY.md`.

**What to build:** After the last prize the audience sees all the winners together, and the host can take the results away as a file.

**Blocked by:** 04 (Enter the participant list)

**Status:** resolved

- [x] After the last prize the name stays up briefly, then a full-screen winners board appears, grouped by rank, highest first
- [x] The board has Download results and Back to the tree
- [x] The board stays readable with 50 winners
- [x] If the Pool is empty while prizes remain, shaking stops and a message says why
- [x] Download results is also in setup after the first shake
- [x] The CSV has rank, prize, name, department/ID and time, and opens in Excel with Vietnamese text intact
- [x] Names containing commas, quotes or a leading =, +, - or @ appear as plain text in Excel
- [x] Only current winners are included
