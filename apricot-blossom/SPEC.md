# Apricot Blossom: spec

Status: approved 2026-12-23, revised the same day after feedback on the prototype. Terms in **bold** are defined in [GLOSSARY.md](./GLOSSARY.md).
Visual reference: [prototype/index.html](./prototype/index.html). It is throwaway code: copy the look, not the structure.

## Purpose

A lucky draw for a Tết / year-end party. One host clicks on a laptop while everyone watches a 16:9 projector or TV.

## 1. Draw screen

Layout, following the prototype:

- **Tree** in the centre, with petals always falling gently. The canopy is a rounded dome with an irregular outline and sky at its sides, its top cropped by the screen. It is mostly yellow blossom, with clusters of green leaves (about 15-20%) and dark branches showing through. The trunk is slim with spreading roots, so the name blossom is wider than the trunk and hangs in front of it.
- **Characters** on the ground between the panels: the God of Wealth on a teal motorbike carrying a gold ingot, left of the trunk, and a muscular lucky cat holding a coin, right of it. They are original drawings in the game's flat style, not copies of the reference poster. They never cover the name or sit behind a panel; on narrower screens they shrink to fit.
- **Left panel, Current Prize**: rank, prize name and "2 of 3 left", with no picture. The prize name uses the full panel width and wraps onto as many lines as it needs. Below it, all ranks, highest first, with the number left. The current rank is highlighted and lists its prizes; finished ranks are dimmed. This list scrolls when it is too long for the panel.
- **Right panel, Winners**: grouped by rank, highest first, newest first within a rank. Each row shows name, department/ID and prize. The newest winner is highlighted and scrolled into view.
- **Top**: fixed title "Hái Lộc Đầu Xuân" in the centre, fixed logo on the left, small buttons on the right for setup, VI/EN and full screen. The buttons fade out during a shake.

Rules:

1. Before the first shake the trunk is empty apart from the hint "Nhấn vào cây để rung".
2. The draw goes from the lowest rank to the highest and, within a rank, down its prize list. It moves on by itself when a prize runs out, always to the lowest rank that still has prizes.
3. The host can click any prize that has some left to make it the **Current Prize**.
4. Ranks with no prizes are not shown.

## 2. Shake

1. Clicking the tree picks one **Participant** from the **Pool**, each with an equal chance.
2. The **Reveal** starts with the tree shaking and petals pouring down for the **Shaking Time**. Then, over about 2.5 seconds, one large blossom falls and settles in front of the trunk, and the name appears with a burst of petals. Names never flicker or cycle. Petals never cover the name.
3. For the highest rank the tree shakes 3 seconds longer and the reveal is more dramatic.
4. The winner joins the right panel at the end of the reveal. The blossom stays until the next shake.
5. Clicks are debounced: anything clicked during a reveal, or within half a second after it, is ignored. One shake can never draw two people. A reveal cannot be skipped or cut short, however long the shaking time.
6. The result is saved when the person is picked, not when the reveal ends, so closing the browser mid-reveal cannot change the winner.
7. The name always fits the round centre of the blossom at every screen size, on up to three lines, with department/ID in small text below it. Text is as large as the centre allows, and fewer lines are preferred when the size is similar. If it would become too small to read across the room, the blossom grows by up to 20%; only then does the text shrink further. The fit is redone when the window size changes or the font finishes loading.
8. The characters move gently when idle. While the tree shakes, the motorbike revs and bounces and the cat pumps its arm. Both jump when the name appears.

## 3. Revert

1. After each shake a "Revert last" button is available. Clicking any name in the right panel does the same for that winner.
2. The host chooses one of:
   - **Put back in the draw**: the person returns to the **Pool**.
   - **Remove from the draw**: the person cannot be drawn again until a new draw starts.
   - **Cancel**.
3. The prize becomes available again and becomes the **Current Prize**. No replacement is drawn until the host shakes.
4. Reverting is not available during a reveal.

## 4. Setup screen

**Participants**
- Paste into a box, one person per line. An optional second column, as copied from Excel, is the department or employee ID.
- Or load a `.csv` or `.txt` file.
- Blank lines are ignored. A first line that is only a column heading ("Họ tên", "Họ và tên", "Tên", "Name", "Full name") is skipped.
- A live count is shown. Rows that match exactly in both columns trigger a warning and are kept.

**Ranks and prizes**
- Add, rename, reorder and delete ranks. Add, edit, reorder and delete prizes, each with a name and a quantity from 1 to 999.
- Starts with five empty ranks: Giải Đặc Biệt, Giải Nhất, Giải Nhì, Giải Ba, Giải Khuyến Khích.
- Or insert a whole list: paste it into a box that a button opens (with Insert and Cancel), or load a `.csv` or `.txt` file, read as for Participants.
- The columns are Rank, prize name, quantity; further columns and blank rows are ignored. A first row whose first cell is "Hạng giải", "Hạng", "Tên hạng", "Rank" or "Rank name", in any case, is skipped as a heading.
- The first Rank listed is the highest. An empty rank cell means the Rank above. A row with only a Rank starts it. Rows naming the same Rank (in any case) go together. Prizes before any Rank go into one first Rank with an empty name.
- A row with a missing name or a missing or wrong quantity is still inserted, with the field marked; a missing quantity is not taken as 1.
- Prizes with the same name in one Rank (in any case, whatever their quantities), listed or typed, are all kept and trigger a warning, which does not block.
- An inserted list replaces all Ranks and Prizes, after a confirmation if there is any Prize, and the Current Prize starts over at the lowest Rank.
- A list without any Prize, or a file that is not text, changes nothing and shows a message. The box keeps its text when a list is refused or declined, closes after an insert, and is closed and emptied on leaving setup.

**Shaking time**: a slider from 1 to 15 whole seconds, 3 by default. Can be changed at any time between shakes, including after the lists lock.

**Animation**: on by default even when the operating system has animations turned off, with a switch to turn it off. When off, the name appears at once, whatever the shaking time, no petals fall and the characters stay still.

**Setup file**
- "Save setup to file" and "Load setup from file" carry participants, prizes and shaking time between computers.
- Loading replaces the current lists after a confirmation. If the shaking time is missing or not a whole number from 1 to 15, 3 is used. A file that cannot be read shows an error and changes nothing.

```json
{
  "shakingSeconds": 3,
  "participants": [{ "name": "Nguyễn Văn An", "id": "Bếp" }, { "name": "Lê Văn Hùng" }],
  "ranks": [
    { "name": "Giải Nhất", "prizes": [{ "name": "Tivi 55 inch", "quantity": 1 }] }
  ]
}
```

Ranks are listed highest first.

**Starting and locking**
- Starting needs at least one participant and one prize. More prizes than participants shows a warning but does not block.
- Until the first shake the host can move freely between setup and the tree. From the first shake, participants, ranks and prizes are view-only, and loading a setup file and inserting a prize list are unavailable.
- "New draw" clears winners and removed people, unlocks the lists and keeps them, after a confirmation.

## 5. End of the draw

1. When the last prize is given, the name stays up briefly, then a full-screen winners board appears, grouped by rank. It has "Download results" and "Back to the tree".
2. If the **Pool** is empty while prizes remain, shaking stops and a message says why.
3. "Download results" is also available in setup at any time after the first shake. It produces a CSV that opens in Excel with Vietnamese text intact: rank, prize, name, department/ID, time. Reverted winners are not included.

## 6. Saving

Lists, shaking time, animation switch, language, current prize, winners and removed people are saved in the browser after every change. Reopening the page resumes where it stopped.

## 7. Technical

- Plain HTML, CSS and JavaScript with no build step or dependencies. Works offline by double-clicking `index.html`, so no modules or `fetch`. Fonts are bundled.
- Self-contained in `apricot-blossom/`, sharing no code with `road-game`. Storage keys use their own prefix.
- Follows `road-game`'s file layout. All draw rules live in one file with no page code, tested with Node.
- Vietnamese by default, with an English switch for the interface. Names the host types are shown as typed.
- Smooth at 1920×1080 on an ordinary laptop, and works with 1,000 participants.

## Not included

- Sound and a mute button, until sound files are supplied
- Editing lists after the first shake
- Bringing back someone who was removed, other than by starting a new draw
- Custom title or logo
- Pictures of prizes
- Keyboard shortcuts and presentation clickers
- Drawing several winners in one shake
- Other art styles (woodblock print and gold lacquer were tried and dropped)
- Skipping or shortening a reveal while it runs
- Phone layout

## Still needed

- The logo file. Until it arrives, that corner stays empty.
- Sound files, later.
