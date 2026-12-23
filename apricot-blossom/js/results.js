/*
 * The end of the Draw: the full-screen winners board and the results file.
 * The file's contents are built without DOM code, and exported for Node to test (module.exports).
 */
(function (root) {
  'use strict';

  /* ---------- the results file ---------- */

  /** Winners as listed: highest Rank first, then in draw order. */
  function ordered(winners) {
    return winners.map(function (w, i) { return [w, i]; })
      .sort(function (a, b) { return a[0].rank - b[0].rank || a[1] - b[1]; })
      .map(function (pair) { return pair[0]; });
  }

  /** Local time as YYYY-MM-DD HH:mm:ss. */
  function stamp(ms) {
    var d = new Date(ms);
    function two(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' +
      two(d.getHours()) + ':' + two(d.getMinutes()) + ':' + two(d.getSeconds());
  }

  /*
   * A leading tab makes Excel keep a cell as plain text: it shows what was typed and runs no formula.
   * Cells starting with a digit get one too: Excel would cut the zero from the ID 0142, make a date of
   * 3-5, and show the time as ####### until its column is widened.
   */
  function cell(v) {
    if (/^[=+\-@\t\r\d]/.test(v)) v = '\t' + v;
    return /[",;\t\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }

  /** state: the engine's; headings: rank, prize, name, department/ID, time. Tab-separated, quoted as RFC 4180. */
  function csv(state, headings) {
    var rows = [headings].concat(ordered(state.winners).map(function (w) {
      var rank = state.ranks[w.rank], who = state.participants[w.participant];
      return [rank.name, rank.prizes[w.prize].name, who.name, who.id || '', stamp(w.time)];
    }));
    return rows.map(function (row) { return row.map(cell).join('\t') + '\r\n'; }).join('');
  }

  /*
   * UTF-16LE with a byte order mark. Excel splits such a file at the tabs whatever the computer's list
   * separator is (";" in a Vietnamese region), and reads the Vietnamese. A UTF-8 file is split only at
   * that separator, and a "sep=" line makes Excel read UTF-8 as ANSI.
   */
  function encode(text) {
    var all = '\uFEFF' + text, bytes = new Uint8Array(all.length * 2);
    for (var i = 0; i < all.length; i++) {
      var code = all.charCodeAt(i);
      bytes[i * 2] = code & 0xff;
      bytes[i * 2 + 1] = code >> 8;
    }
    return bytes;
  }

  var api = { csv: csv, encode: encode };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  /* ---------- the winners board ---------- */

  var DELAY = 4000; // the last name stays up this long
  var MIN = 20;     // px: the smallest name; a board that needs less scrolls

  var $ = function (s) { return document.querySelector(s); };
  var engine, covered, timer = 0;
  var phase; // undefined before the first render, then 'drawing', 'waiting', 'open' or 'closed'

  function el(tag, text) {
    var e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function show(open) {
    $('#board').hidden = !open;
    covered();
  }

  function download() {
    var t = I18n.t, headings = ['col_rank', 'col_prize', 'col_name', 'col_id', 'col_time'].map(function (k) { return t(k); });
    ABStorage.download(t('results_file') + ' ' + stamp(Date.now()).slice(0, 10) + '.csv', encode(csv(engine.s, headings)), 'text/csv');
  }

  /** Rank by Rank, highest first, with the Winners of each prize under its name. */
  function list() {
    var items = [];
    engine.s.ranks.forEach(function (rank, r) {
      var mine = engine.s.winners.filter(function (w) { return w.rank === r; });
      if (!mine.length) return;
      items.push(el('h3', rank.name));
      rank.prizes.forEach(function (prize, p) {
        var got = mine.filter(function (w) { return w.prize === p; });
        if (!got.length) return;
        items.push(el('h4', prize.name));
        got.forEach(function (w) {
          var who = engine.s.participants[w.participant], row = el('p');
          row.append(el('b', who.name));
          if (who.id) row.append(el('small', who.id));
          items.push(row);
        });
      });
    });
    $('#b-cols').replaceChildren.apply($('#b-cols'), items);
  }

  /** Columns and the largest text that show every Winner without scrolling, if any size from MIN up does. */
  function fit() {
    if ($('#board').hidden) return;
    var body = $('#b-body'), cols = $('#b-cols');
    function set(columns, size) { cols.style.columnCount = columns; cols.style.fontSize = size + 'px'; }
    function whole() { // no word is wider than its column
      return Array.prototype.every.call(cols.children, function (e) { return e.scrollWidth <= e.clientWidth + 1; });
    }
    function fits() { return body.scrollHeight <= body.clientHeight && whole(); }
    var max = Math.max(MIN, Math.round(body.clientHeight * 0.085)), best = null, scrolling = 1;
    cols.classList.add('measuring'); // words stay unbroken while sizes are tried
    for (var n = 1; n <= 6; n++) {
      set(n, MIN);
      if (n <= 4 && whole()) scrolling = n;
      if (!fits()) continue;
      var lo = MIN, hi = max + 1;
      while (hi - lo > 1) {
        var mid = (lo + hi) >> 1;
        set(n, mid);
        if (fits()) lo = mid; else hi = mid;
      }
      if (!best || lo > best.size) best = { columns: n, size: lo };
    }
    cols.classList.remove('measuring');
    if (best) set(best.columns, best.size); else set(scrolling, MIN);
  }

  function draw() {
    var t = I18n.t;
    $('#board').setAttribute('aria-label', t('winners'));
    $('#b-title').textContent = t('winners');
    $('#b-download').textContent = t('download');
    $('#b-back').textContent = t('back');
    list();
    fit();
  }

  /** The wait is over. Not while a question is open (a Revert): closing it starts the wait again. */
  function due() {
    if (!$('#ask').open) open();
  }

  function open() {
    phase = 'open';
    show(true);
    render();
  }

  /** Call after every change to the Draw or the language. The board follows from the Draw. */
  function render() {
    var t = I18n.t, winners = engine.s.winners.length > 0, over = winners && !engine.s.current;
    $('#s-download').hidden = !engine.s.locked; // from the first Shake, even with every Winner reverted
    $('#s-download').textContent = t('download');
    $('#r-open').textContent = t('show_board');
    if (!over) {
      clearTimeout(timer);
      phase = 'drawing';
      show(false);
    } else if (!phase) { // reopened after the last prize
      return open();
    } else if (phase === 'drawing') {
      phase = 'waiting';
      timer = setTimeout(due, DELAY);
    }
    $('#r-open').hidden = phase !== 'closed';
    $('#hint').hidden = phase === 'closed'; // the button takes its place
    if (phase === 'open') draw();
  }

  root.ABResults = {
    csv: csv,
    encode: encode,
    /** options: { engine, covered() - call after the board has opened or closed } */
    init: function (options) {
      engine = options.engine;
      covered = options.covered;
      $('#b-download').addEventListener('click', download);
      $('#s-download').addEventListener('click', download);
      $('#b-back').addEventListener('click', function () { phase = 'closed'; show(false); render(); });
      $('#r-open').addEventListener('click', open);
      $('#ask').addEventListener('close', function () { // after a Revert the phase is no longer 'waiting'
        if (phase !== 'waiting') return;
        clearTimeout(timer);
        timer = setTimeout(due, DELAY);
      });
      new ResizeObserver(fit).observe($('#b-body'));
      document.fonts.addEventListener('loadingdone', fit);
    },
    render: render
  };
})(typeof window !== 'undefined' ? window : globalThis);
