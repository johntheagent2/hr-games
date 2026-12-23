/*
 * Apricot Blossom - draw rules. No DOM code: one plain JSON state + actions.
 * Works in the browser (window.ABEngine) and in Node (module.exports) for tests.
 *
 * Participants are referred to by index (identical rows are allowed). Ranks are highest first.
 */
(function (root) {
  'use strict';

  /** Whole number in 0..n-1, each equally likely, from a source of random 32-bit words. */
  function uniform(n, word) {
    var limit = 4294967296 - (4294967296 % n), x;
    do { x = word(); } while (x >= limit); // the leftover words would favour small results
    return x % n;
  }
  function cryptoBelow(n) {
    var buf = new Uint32Array(1);
    return uniform(n, function () { return root.crypto.getRandomValues(buf)[0]; });
  }

  /** opts: { participants: [{name, id?}], ranks: [{name, prizes: [{name, quantity}]}], rng(n) -> 0..n-1, now() } */
  function Engine(opts) {
    this.rng = opts.rng || cryptoBelow;
    this.now = opts.now || Date.now;
    this.s = JSON.parse(JSON.stringify({ participants: opts.participants, ranks: opts.ranks }));
    for (var key in FIELDS) this.s[key] = FIELDS[key].initial();
    for (var name in SETTINGS) this.s[name] = SETTINGS[name]();
    this.s.current = this.nextPrize(); // {rank, prize} or null
  }

  var VERSION = 1; // of the saved record

  function isText(v) { return typeof v === 'string'; }
  function isObject(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function isListOf(v, ok) { return Array.isArray(v) && v.every(ok); }
  function isIndex(v, list) { return Number.isInteger(v) && v >= 0 && v < list.length; }

  function isParticipant(p) { return isObject(p) && isText(p.name) && (p.id === undefined || isText(p.id)); }
  function isQuantity(q) { return Number.isInteger(q) && q >= 1 && q <= 999; }
  /** The quantity typed as `text`: the number, or the text itself while it is not a whole number from 1 to 999. */
  function quantity(text) { var q = /^\s*\d+\s*$/.test(text) ? Number(text) : 0; return isQuantity(q) ? q : text; }
  // a quantity still being typed is saved as its text, so the rest of the setup survives closing the page
  function isPrize(p) { return isObject(p) && isText(p.name) && (isQuantity(p.quantity) || (isText(p.quantity) && quantity(p.quantity) === p.quantity)); }
  function isRank(r) { return isObject(r) && isText(r.name) && isListOf(r.prizes, isPrize); }
  function isNamed(x) { return typeof x.name === 'string' && !!x.name.trim(); }
  /** No empty name and no quantity still to fix. */
  function complete(ranks) {
    return ranks.every(function (r) { return isNamed(r) && r.prizes.every(function (p) { return isNamed(p) && isQuantity(p.quantity); }); });
  }
  function isPrizeRef(c, s) { return isObject(c) && isIndex(c.rank, s.ranks) && isIndex(c.prize, s.ranks[c.rank].prizes); }

  /** Winners point into the lists, nobody wins twice and no prize is given more often than it exists. */
  function areWinners(winners, s) {
    var won = {}, given = {};
    return isListOf(winners, function (w) {
      if (!isPrizeRef(w, s) || !isIndex(w.participant, s.participants) || !Number.isFinite(w.time)) return false;
      var key = w.rank + '.' + w.prize;
      given[key] = (given[key] || 0) + 1;
      var q = s.ranks[w.rank].prizes[w.prize].quantity;
      if (won[w.participant] || !isQuantity(q) || given[key] > q) return false;
      won[w.participant] = true;
      return true;
    });
  }

  /** Participant indexes, each once, none of them a Winner. */
  function areRemoved(removed, s) {
    var seen = {};
    s.winners.forEach(function (w) { seen[w.participant] = true; });
    return isListOf(removed, function (i) {
      if (!isIndex(i, s.participants) || seen[i]) return false;
      return (seen[i] = true);
    });
  }
  function isFlag(v) { return typeof v === 'boolean'; }

  /*
   * Saved fields besides the two lists and the Current Prize. A new one goes here: `initial` is its value
   * in a new Draw or in a record saved without it, `valid(value, state)` rejects a damaged record.
   * New draw puts every one of them back to `initial`.
   */
  var FIELDS = {
    winners: { initial: function () { return []; }, valid: areWinners }, // in draw order: {participant, rank, prize, time}
    removed: { initial: function () { return []; }, valid: areRemoved }, // indexes taken out of the Draw by a Revert
    // the last Winner was reverted, so no name is in the blossom
    blossomEmpty: { initial: function () { return false; }, valid: isFlag },
    // from the first Shake the lists cannot change; its own flag, as Winners can all be reverted
    locked: { initial: function () { return false; }, valid: isFlag },
    // the host picked the Current Prize, so editing a name or quantity leaves it where it is
    chosen: { initial: function () { return false; }, valid: isFlag }
  };

  /*
   * The host's settings, saved with the Draw but no part of it: never locked, and kept by New draw.
   * Each takes any value and returns it if it is allowed, or else the default.
   */
  var SETTINGS = {
    shakingSeconds: function (v) { return Number.isInteger(v) && v >= 1 && v <= 15 ? v : 3; },
    animate: function (v) { return typeof v === 'boolean' ? v : true; }
  };

  Engine.prototype.setShakingSeconds = function (v) { this.s.shakingSeconds = SETTINGS.shakingSeconds(v); };
  Engine.prototype.setAnimate = function (v) { this.s.animate = SETTINGS.animate(v); };

  /** The whole state as text, for saving. */
  Engine.prototype.serialize = function () { return JSON.stringify({ version: VERSION, state: this.s }); };

  /** The Draw saved by serialize(), or null if there is none or anything in it is invalid. opts: { rng, now } */
  Engine.load = function (text, opts) {
    try {
      var record = JSON.parse(text);
      var state = record.state;
      if (record.version !== VERSION || !isListOf(state.participants, isParticipant) || !isListOf(state.ranks, isRank)) return null;
      var engine = new Engine({ participants: state.participants, ranks: state.ranks, rng: opts && opts.rng, now: opts && opts.now });
      var s = engine.s;
      for (var key in FIELDS) {
        if (state[key] === undefined) continue;
        if (!FIELDS[key].valid(state[key], s)) return null;
        s[key] = state[key];
      }
      for (var name in SETTINGS) s[name] = SETTINGS[name](state[name]);
      if (s.winners.length) s.locked = true; // also a record saved before there was a lock
      var cur = state.current;
      // a chosen prize whose quantity is half typed has none left for now, and is still the choice
      var keep = isPrizeRef(cur, s) && (engine.left(cur.rank, cur.prize) > 0 || (s.chosen && !s.locked));
      s.current = keep ? { rank: cur.rank, prize: cur.prize } : engine.nextPrize();
      return engine;
    } catch (e) { return null; } // not JSON, or not shaped like a record
  };

  /** Starts over with the same lists: no Winners, unlocked, the Current Prize back at the start. */
  Engine.prototype.newDraw = function () {
    for (var key in FIELDS) this.s[key] = FIELDS[key].initial();
    this.s.current = this.nextPrize();
  };

  /** Replaces the Participants; false, changing nothing, once locked: Winners point into the list. */
  Engine.prototype.setParticipants = function (list) {
    if (this.s.locked) return false;
    this.s.participants = JSON.parse(JSON.stringify(list));
    return true;
  };

  /**
   * Replaces the ranks and prizes with a list of another shape (a Rank or prize added, deleted or moved, or a
   * setup file): the Current Prize starts over and the host's choice is forgotten. False, changing nothing,
   * once locked. For changed names and quantities alone, use editRanks.
   */
  Engine.prototype.setRanks = function (list) {
    if (this.s.locked) return false;
    this.s.ranks = JSON.parse(JSON.stringify(list));
    this.s.chosen = false;
    this.s.current = this.nextPrize();
    return true;
  };

  /**
   * Replaces the ranks and prizes with the same ones under other names or quantities: a Current Prize the host
   * chose stays, even while its quantity is half typed (no Shake is possible then); without a choice it is
   * still the lowest Rank's. False, changing nothing, once locked.
   */
  Engine.prototype.editRanks = function (list) {
    if (this.s.locked) return false;
    this.s.ranks = JSON.parse(JSON.stringify(list));
    if (!this.s.chosen) this.s.current = this.nextPrize();
    return true;
  };

  /** The ranks of a new list, highest first. */
  Engine.newRanks = function () {
    return ['Giải Đặc Biệt', 'Giải Nhất', 'Giải Nhì', 'Giải Ba', 'Giải Khuyến Khích'].map(function (name) { return { name: name, prizes: [] }; });
  };

  Engine.prototype.left = function (rank, prize) {
    var given = this.s.winners.filter(function (w) { return w.rank === rank && w.prize === prize; }).length;
    var q = this.s.ranks[rank].prizes[prize].quantity;
    return isQuantity(q) ? q - given : 0;
  };

  /** How many prizes the list holds, counting valid quantities only. */
  Engine.prototype.total = function () {
    return this.s.ranks.reduce(function (sum, r) {
      return r.prizes.reduce(function (n, p) { return n + (isQuantity(p.quantity) ? p.quantity : 0); }, sum);
    }, 0);
  };

  /**
   * What the Draw still lacks before its first Shake: 'participants', 'prizes' and/or 'fields' (an empty
   * name or a quantity to fix). Empty once it can start, and for good once it has.
   */
  Engine.prototype.missing = function () {
    var s = this.s, out = [];
    if (s.locked) return out;
    if (!s.participants.length) out.push('participants');
    if (!s.ranks.some(function (r) { return r.prizes.length; })) out.push('prizes');
    if (!complete(s.ranks)) out.push('fields');
    return out;
  };

  Engine.prototype.leftInRank = function (rank) {
    var self = this;
    return this.s.ranks[rank].prizes.reduce(function (sum, _, p) { return sum + self.left(rank, p); }, 0);
  };

  /** First prize of a Rank with some left, or -1. */
  Engine.prototype.firstIn = function (rank) {
    for (var p = 0; p < this.s.ranks[rank].prizes.length; p++) if (this.left(rank, p) > 0) return p;
    return -1;
  };

  /** The first Rank listed with any prizes, given or not; -1 if there is none. */
  Engine.prototype.highestRank = function () {
    for (var r = 0; r < this.s.ranks.length; r++) if (this.s.ranks[r].prizes.length) return r;
    return -1;
  };

  /** Where the draw goes by itself: the lowest Rank that has prizes left. */
  Engine.prototype.nextPrize = function () {
    for (var r = this.s.ranks.length - 1; r >= 0; r--) {
      var p = this.firstIn(r);
      if (p >= 0) return { rank: r, prize: p };
    }
    return null;
  };

  /** The host picks the Current Prize; without a prize index, the Rank's first one with some left. */
  Engine.prototype.select = function (rank, prize) {
    if (prize === undefined) prize = this.firstIn(rank);
    if (prize < 0 || this.left(rank, prize) <= 0) return false;
    this.s.current = { rank: rank, prize: prize };
    this.s.chosen = true;
    return true;
  };

  /** Indexes of the Participants who can still be drawn. */
  Engine.prototype.pool = function () {
    var out = {};
    this.s.winners.forEach(function (w) { out[w.participant] = true; });
    this.s.removed.forEach(function (i) { out[i] = true; });
    var list = [];
    for (var i = 0; i < this.s.participants.length; i++) if (!out[i]) list.push(i);
    return list;
  };

  /** There is a Current Prize, someone in the Pool, and nothing is missing. */
  Engine.prototype.canShake = function () { return !!this.s.current && this.pool().length > 0 && !this.missing().length; };

  /** Picks a Winner for the Current Prize; the state is final when this returns. Null if nothing can be drawn. */
  Engine.prototype.shake = function () {
    if (!this.canShake()) return null;
    var cur = this.s.current, pool = this.pool();
    var winner = { participant: pool[this.rng(pool.length)], rank: cur.rank, prize: cur.prize, time: this.now() };
    this.s.winners.push(winner);
    this.s.locked = true;
    this.s.blossomEmpty = false;
    if (this.left(cur.rank, cur.prize) <= 0) this.s.current = this.nextPrize();
    return winner;
  };

  /**
   * Takes the prize back from the Winner who is Participant `participant`; it becomes the Current Prize.
   * With `remove` that person cannot be drawn again in this Draw. False if they are not a Winner.
   */
  Engine.prototype.revert = function (participant, remove) {
    var winners = this.s.winners;
    for (var i = 0; i < winners.length; i++) {
      var w = winners[i];
      if (w.participant !== participant) continue;
      if (i === winners.length - 1) this.s.blossomEmpty = true;
      winners.splice(i, 1);
      if (remove) this.s.removed.push(participant);
      this.s.current = { rank: w.rank, prize: w.prize };
      return true;
    }
    return false;
  };

  /** The Winner whose name is in the blossom, or null. */
  Engine.prototype.inBlossom = function () {
    return this.s.blossomEmpty ? null : this.s.winners[this.s.winners.length - 1] || null;
  };

  Engine.uniform = uniform;
  Engine.quantity = quantity;
  Engine.complete = complete;
  Engine.shakingSeconds = SETTINGS.shakingSeconds;
  if (typeof module !== 'undefined' && module.exports) module.exports = Engine;
  else root.ABEngine = Engine;
})(typeof window !== 'undefined' ? window : globalThis);
