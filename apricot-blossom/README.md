# Hái Lộc Đầu Xuân (Apricot Blossom)

A lucky draw for a Tết or year-end party, played on one shared screen (a projector or TV). The host clicks a yellow apricot
blossom tree, and each shake gives one prize to a randomly drawn person.
Plain HTML/CSS/JS: no build step, no dependencies, works offline.

**Two things to know before the event**

- **The draw is kept in one browser on one computer.** Another browser, another computer, a private window, or clearing the
  browsing data does not have it. Run the event in the same normal (not private) window type, in the same browser, from start to end.
- **Use one tab at a time.** Two tabs do not follow each other, and each overwrites what the other saved, so winners can be lost
  and the same person drawn again.

## Run

Double-click `index.html` in Chrome or Edge. Nothing needs to be installed and no internet is needed.

Connect the projector, open the page and press the full screen button (top right). Next to it are the setup button and the
**VI / EN** language button. The interface is in Vietnamese until you switch it. What you type (names, ranks, prizes) is shown
as typed in both languages.

The page opens on the setup screen while there is nothing to draw from.

## 1. Prepare the list in Excel

One person per row: the name in the first column and, if you like, the department or employee ID in the second. The ID is what
tells two people with the same name apart. Then use either way:

- **Copy and paste:** select the two columns in Excel, copy, and paste into the **Participants** box.
- **Load a file:** in Excel use *Save As* → **CSV UTF-8** or **Unicode Text** (`.txt`), then **Open a .csv or .txt file**.
  Do not use the plain "CSV" type: it damages Vietnamese letters.

Blank lines are ignored, and so is a first line that is only a heading such as "Họ tên", "Tên" or "Full name". Columns after the
second are ignored. A row with an ID but no name is skipped, and the screen says how many. Check the count under the box. Rows that are exactly the same in both columns are warned about but kept: each
of them can win.

## 2. Set the prizes

The setup screen starts with five empty ranks (Giải Đặc Biệt to Giải Khuyến Khích), **highest at the top**. Add prizes to a rank,
each with a name and a quantity from 1 to 999. Ranks can be renamed, moved, added and deleted. A rank with no prizes is not shown.

Prizes with the same name in one rank, listed or typed, are all kept, and the setup screen warns about them without stopping the draw.

At the bottom of the setup screen:

- **Shaking time:** how long the tree shakes, 1 to 15 seconds (3 unless changed). The highest rank shakes 3 seconds longer. After the
  shaking, the blossom takes about 2.5 seconds more to fall and show the name. You can change this at any time between shakes.
- **Animation:** on by default. Turn it off to show each name at once, with no petals and still characters.

### Insert a prize list

To fill in all ranks and prizes at once, prepare three columns in Excel: **rank, prize, quantity**, in that order, with the
**highest rank first**:

| Hạng giải | Giải | Số lượng |
|---|---|---|
| Giải Nhất | Tivi 55 inch | 1 |
| Giải Nhì | Xe đạp | 2 |
| | Nồi chiên không dầu | 3 |

This gives Giải Nhất with one prize and Giải Nhì with two. Then use either way:

- **Copy and paste:** copy the columns in Excel, press **Paste a list**, paste into the box and press **Insert**.
- **Load a file:** in Excel use *Save As* → **CSV UTF-8** or **Unicode Text** (`.txt`), then press
  **Open a .csv or .txt file** in the **Ranks and prizes** section. An `.xlsx` workbook cannot be opened.

How the list is read:

- An empty rank cell means the rank of the row above. A row with only a rank starts that rank. Rows naming the same rank go together.
- A first row of headings is skipped when its first cell is "Hạng giải", "Hạng", "Tên hạng", "Rank" or "Rank name".
  Columns after the third are ignored.
- A row with a mistake (no prize name, or a quantity that is missing or not a whole number from 1 to 999) is inserted with the
  field marked. The draw cannot start until you fix it.
- The list **replaces all ranks and prizes**, including the five a new setup starts with. You are asked first if there are
  prizes already. A list without any prize changes nothing.

## 3. Move the setup to the event laptop

1. On your own computer, press **Save setup**. A file called `Draw setup.json` (or `Thiet lap boc tham.json` in Vietnamese) is downloaded.
2. Copy that file, and this whole folder, to the event laptop.
3. Open `index.html` there, press **Load setup**, choose the file and confirm.

The file holds the participants, ranks, prizes and shaking time. It does not hold winners, the language or the animation switch.

## 4. Run the draw

1. Press **Back to the tree**. The draw starts with the first prize of the lowest rank.
2. **Click the tree.** It shakes, a blossom falls and shows the winner, who then joins the list on the right. Clicks during this time
   are ignored.
3. Click again for the next winner. When a prize runs out, the draw moves on by itself to the lowest rank that still has prizes.
   To give a different prize, click it in the list on the left.

From the first shake, the participants, ranks and prizes can only be viewed. Check them before you start.

After the last prize, a board with all winners appears. **Back to the tree** closes it, and **Show the winners board** brings it back.
If everyone has won or been removed while prizes remain, a message says so and the tree stops shaking.

### Absent winners

Press **Revert last**, or click any name in the winners list, then choose:

- **Put back in the draw:** the person can be drawn again.
- **Remove from the draw:** the person cannot be drawn again until a new draw starts. Use this for someone who is absent.

The prize becomes the current one again. Shake to give it to someone else. A removed person cannot be brought back without
starting a new draw.

### If the browser closes

Open `index.html` again in the same browser. The draw continues where it stopped. A winner is saved the moment you click the tree,
so closing the page while the tree shakes does not change who won.

**A power cut or a browser crash is different.** The browser writes to disk when it chooses, so the latest winners can be missing
afterwards, including ones drawn well over a few seconds earlier. Keep the laptop plugged in, and press **Download results** (in
setup) after each rank, so there is a record. If winners are missing after a crash, they cannot be typed back in, and the game
will treat those people as not yet drawn: if one of them is drawn again, use **Remove from the draw**, and compare the prizes left
with what was really handed out.

If a message says that progress is not being saved, do not close or reload the page.

## 5. Results file

**Download results** is on the winners board, and in setup from the first shake on. The file lists rank, prize, name,
department/ID and time, and opens in Excel with Vietnamese text intact. Reverted winners are not in it; with every winner
reverted it holds the headings only. Download it before
starting a new draw.

## 6. New draw

In setup, **New draw** clears the winners and removed people after a confirmation, and keeps the participants, ranks, prizes and
settings. Use it after a rehearsal, before the real event.

## Setup file format

```json
{
  "shakingSeconds": 3,
  "participants": [{ "name": "Nguyễn Văn An", "id": "Bếp" }, { "name": "Lê Văn Hùng" }],
  "ranks": [
    { "name": "Giải Nhất", "prizes": [{ "name": "Tivi 55 inch", "quantity": 1 }] }
  ]
}
```

Ranks are listed highest first. `id` is optional. `quantity` is a whole number from 1 to 999. Names cannot be empty.
If `shakingSeconds` is missing or not a whole number from 1 to 15, 3 is used. A file that cannot be read changes nothing.

## Logo

Put your logo at `assets/img/logo.png`, replacing the transparent placeholder, and reload. It appears in the top left corner.
A PNG with a transparent background looks best.

## Not tested

- Opening the results file, or saving the participant list, in an Excel set to a Vietnamese region.
- Pressing Escape in full screen while a question (such as a revert) is open.

## Files

```
index.html, css/styles.css
js/engine.js         draw rules only (no DOM), testable in Node
js/participants.js   reads pasted lists, .csv and .txt files
js/prizes.js         reads a prize list: ranks, prizes, quantities
js/setupfile.js      reads and writes the setup file
js/setup.js          setup screen
js/ui.js             draw screen and wiring
js/scene.js          tree, characters, name blossom
js/reveal.js         shake, petals, timing
js/results.js        winners board and results file
js/dialog.js, js/i18n.js, js/storage.js
assets/              fonts (with their licences) and logo
test/engine.test.js  node test/engine.test.js
```

## Tests

```
node test/engine.test.js
```
