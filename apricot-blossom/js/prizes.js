/*
 * The prize list as text: pasted rows, .csv and .txt files, with the columns Rank, prize name, quantity.
 * No DOM code. Works in the browser (window.ABPrizes) and in Node (module.exports) for tests.
 */
(function (root) {
  'use strict';

  var node = typeof module !== 'undefined' && module.exports;
  var Engine = node ? require('./engine.js') : root.ABEngine;
  var Participants = node ? require('./participants.js') : root.ABParticipants;

  var HEADINGS = ['hạng giải', 'hạng', 'tên hạng', 'rank', 'rank name'];

  /** The Ranks the list describes, highest first, or null if it holds no Prize. format as for Participants. */
  function read(text, format) {
    var ranks = [], byName = new Map(), current = null, count = 0;

    /** The Rank of this name, in any case; a new one goes after those already listed. */
    function rank(name) {
      var key = name.toLowerCase();
      if (!byName.has(key)) {
        byName.set(key, { name: name, prizes: [] });
        ranks.push(byName.get(key));
      }
      return byName.get(key);
    }

    Participants.rows(text, format)
      .map(function (cells) { return [cells[0], cells[1] || '', cells[2] || '']; })
      .filter(function (cells) { return cells.join(''); })
      .forEach(function (cells, i) {
        if (!i && HEADINGS.indexOf(cells[0].toLowerCase()) >= 0) return;
        if (cells[0]) current = rank(cells[0]);
        if (!cells[1] && !cells[2]) return; // a Rank on a row of its own
        if (!current) current = rank('');
        current.prizes.push({ name: cells[1], quantity: Engine.quantity(cells[2]) });
        count++;
      });
    return count ? ranks : null;
  }

  var api = { read: read };
  if (node) module.exports = api;
  else root.ABPrizes = api;
})(typeof window !== 'undefined' ? window : globalThis);
