/*
 * The setup file: Participants, Ranks with their Prizes and the Shaking Time, as JSON to carry between
 * computers. No DOM code. Works in the browser (window.ABSetupFile) and in Node (module.exports) for tests.
 */
(function (root) {
  'use strict';

  var node = typeof module !== 'undefined' && module.exports;
  var Engine = node ? require('./engine.js') : root.ABEngine;
  var Participants = node ? require('./participants.js') : root.ABParticipants;

  function isObject(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

  /** A participant with the name and ID tidied as in a pasted list, or null if it has no usable name. */
  function participant(p) {
    if (!isObject(p) || typeof p.name !== 'string' || (p.id != null && typeof p.id !== 'string')) return null;
    var name = Participants.clean(p.name), id = Participants.clean(p.id);
    if (!name) return null;
    return id ? { name: name, id: id } : { name: name };
  }

  /** The keys a Rank has in the file, or null if it is not shaped like one. */
  function rank(r) {
    if (!isObject(r) || !Array.isArray(r.prizes) || !r.prizes.every(isObject)) return null;
    return { name: r.name, prizes: r.prizes.map(function (p) { return { name: p.name, quantity: p.quantity }; }) };
  }

  /** { shakingSeconds, participants, ranks } from a file's text, or null if it is not a valid setup. */
  function read(text) {
    var data;
    try { data = JSON.parse(text.replace(/^\uFEFF/, '')); } catch (e) { return null; }
    if (!isObject(data) || !Array.isArray(data.participants) || !Array.isArray(data.ranks)) return null;
    var participants = data.participants.map(participant), ranks = data.ranks.map(rank);
    if (participants.indexOf(null) >= 0 || ranks.indexOf(null) >= 0 || !Engine.complete(ranks)) return null;
    return { shakingSeconds: Engine.shakingSeconds(data.shakingSeconds), participants: participants, ranks: ranks };
  }

  /** The file for the engine's state, or null while a name or quantity would make read() refuse it. */
  function write(state) {
    if (!Engine.complete(state.ranks)) return null;
    return JSON.stringify({ shakingSeconds: state.shakingSeconds, participants: state.participants, ranks: state.ranks }, null, 2);
  }

  var api = { read: read, write: write };
  if (node) module.exports = api;
  else root.ABSetupFile = api;
})(typeof window !== 'undefined' ? window : globalThis);
