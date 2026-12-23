/* Keeping things: a localStorage wrapper for text values, which never throws (storage can be full or blocked),
 * and downloading a file. */
(function (root) {
  'use strict';

  var PREFIX = 'apricotBlossom.';

  root.ABStorage = {
    /** The saved text, or null. */
    load: function (key) {
      try { return localStorage.getItem(PREFIX + key); } catch (e) { return null; }
    },
    /** False if the value could not be saved. */
    save: function (key, value) {
      try { localStorage.setItem(PREFIX + key, value); return true; } catch (e) { return false; }
    },
    /** Downloads `data` (text or bytes) as a file called `name`. */
    download: function (name, data, type) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([data], { type: type }));
      a.download = name;
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 10000);
    }
  };
})(window);
