# 01: Shake the tree to draw a winner

**Spec:** `apricot-blossom/SPEC.md`, section 1 (layout, rules 2-4), 2 (rules 1, 5, 7), 7. Terms: `apricot-blossom/GLOSSARY.md`.

**What to build:** The host opens the game and sees the tree with the two characters beneath it, the Current Prize panel on the left and the Winners panel on the right. Clicking the tree draws a random participant, shows the name in the large blossom, and adds them to the winners. The name appears at once; the animated reveal is a later ticket. Until setup exists, the game runs on built-in sample participants and prizes.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] Opens by double-clicking the page, with no server and no internet; fonts are bundled
- [x] Layout and look match the prototype at 1920x1080 and 1366x768, with the fixed title and an empty logo corner
- [x] The God of Wealth and the lucky cat stand still beneath the tree, clear of the panels and the name, at 16:9, 16:10 and 4:3
- [x] The left panel has no prize picture, and an 80-character prize name shows in full
- [x] Before the first shake the trunk shows only the hint
- [x] Every participant in the Pool has an equal chance, and a winner is never drawn again
- [x] Prizes are given from the lowest rank to the highest and down each rank's list, moving on when one runs out
- [x] Clicking a prize with some left makes it the Current Prize; when it runs out, the draw goes to the lowest rank with prizes left
- [x] Left panel shows the number left for each rank; right panel groups winners by rank, newest highlighted and scrolled into view
- [x] Names from "Mai" to "Tôn Nữ Hoàng Nguyễn Phước Diễm Quỳnh Trang" stay inside the blossom's round centre on up to three lines, with department/ID below in small text, from 1366x768 to 3840x2160
- [x] The name still fits after resizing the window or going full screen
- [x] Interface is Vietnamese by default and the VI/EN button switches all of it; full screen button works
- [x] Draw rules are separate from page code and covered by Node tests
