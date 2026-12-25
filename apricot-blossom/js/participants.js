/*
 * The participant list as text: pasted lines, .csv and .txt files. No DOM code.
 * Works in the browser (window.ABParticipants) and in Node (module.exports) for tests.
 */
(function (root) {
  'use strict';

  var HEADINGS = ['họ tên', 'họ và tên', 'tên', 'name', 'full name'];

  /** The text of a file's bytes (UTF-8, or UTF-16 with a BOM), or null if they are not text. */
  function decode(bytes) {
    var b = new Uint8Array(bytes), encoding = 'utf-8';
    if ((b[0] === 0xff && b[1] === 0xfe) || (b[0] === 0xfe && b[1] === 0xff)) {
      encoding = 'utf-16le';
      if (b[0] === 0xfe) { // big-endian: swap each pair
        b = new Uint8Array(b);
        for (var i = 0; i + 1 < b.length; i += 2) { var x = b[i]; b[i] = b[i + 1]; b[i + 1] = x; }
      }
    }
    try {
      var text = new TextDecoder(encoding, { fatal: true }).decode(b); // drops the BOM
      return /[\x00-\x08\x0e-\x1f]/.test(text) ? null : text;
    } catch (e) { return null; }
  }

  /**
   * Rows of cells. A cell may be quoted, as in CSV and as Excel copies one holding a line break;
   * a quote that does not wrap the whole cell is ordinary text.
   */
  function table(text, delimiter) {
    var d = delimiter === '\t' ? '\\t' : delimiter;
    var quoted = new RegExp('[ \\u00a0]*"([^"]*(?:""[^"]*)*)"[ \\u00a0]*(?=' + d + '|[\\r\\n]|$)', 'y');
    var plain = new RegExp('[^' + d + '\\r\\n]*', 'y');
    var end = /\r\n|\r|\n/y;
    var rows = [], row = [], at = 0, m;
    for (;;) {
      quoted.lastIndex = at;
      if ((m = quoted.exec(text))) { row.push(m[1].replace(/""/g, '"')); at = quoted.lastIndex; }
      else { plain.lastIndex = at; row.push(plain.exec(text)[0]); at = plain.lastIndex; }
      if (text[at] === delimiter) { at++; continue; }
      rows.push(row);
      row = [];
      end.lastIndex = at;
      if (!end.exec(text)) return rows;
      at = end.lastIndex;
    }
  }

  /** CSV is written with tabs, commas or semicolons; Excel's choice depends on the computer's region. */
  function csvTable(text) {
    function split(rows) { return rows.filter(function (r) { return r.length > 1; }).length; }
    var tabs = table(text, '\t');
    if (split(tabs)) return tabs;
    var commas = table(text, ','), semicolons = table(text, ';');
    // a tie goes to semicolons: a comma-separated file would have quoted a name holding a comma
    return split(semicolons) && split(semicolons) >= split(commas) ? semicolons : commas;
  }

  function clean(cell) { return (cell || '').replace(/\s+/g, ' ').trim().normalize('NFC'); }

  /**
   * The rows of a list, every cell cleaned, rows with nothing in them left out. format 'csv' for a .csv file;
   * otherwise (pasted text, .txt) only a tab separates the columns. Headings are left in.
   */
  function rows(text, format) {
    text = text.replace(/^\uFEFF/, '');
    return (format === 'csv' ? csvTable(text) : table(text, '\t'))
      .map(function (row) { return row.map(clean); })
      .filter(function (cells) { return cells.some(Boolean); });
  }

  /**
   * { list: [{name, id?}], nameless: rows skipped for having an ID but no name } from text, by rows(), so a
   * name with a comma stays whole outside a .csv file. Columns after the second are ignored.
   */
  function read(text, format) {
    var list = [], nameless = 0;
    rows(text, format).forEach(function (cells, i) {
      if (!i && HEADINGS.indexOf(cells[0].toLowerCase()) >= 0) return;
      if (!cells[0]) { if (cells[1]) nameless++; return; }
      list.push(cells[1] ? { name: cells[0], id: cells[1] } : { name: cells[0] });
    });
    return { list: list, nameless: nameless };
  }

  /** The participants of read(). */
  function parse(text, format) { return read(text, format).list; }

  /** The list as text for the paste box; parse() reads it back unchanged. */
  function toText(list) {
    function cell(v) { return v.charAt(0) === '"' ? '"' + v.replace(/"/g, '""') + '"' : v; }
    return list.map(function (p) { return p.id ? cell(p.name) + '\t' + cell(p.id) : cell(p.name); }).join('\n');
  }

  /** The rows that are in the list more than once with both columns the same, each given once. */
  function repeated(list) {
    var seen = new Map(), out = [];
    list.forEach(function (p) {
      var key = p.name + '\t' + (p.id || ''), count = (seen.get(key) || 0) + 1;
      seen.set(key, count);
      if (count === 2) out.push(p);
    });
    return out;
  }

  var api = { clean: clean, decode: decode, rows: rows, read: read, parse: parse, toText: toText, repeated: repeated };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ABParticipants = api;
})(typeof window !== 'undefined' ? window : globalThis);
