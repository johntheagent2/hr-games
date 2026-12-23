/*
 * The in-page confirmation box. A native confirm() would throw the browser out of full screen.
 * showModal() keeps the page behind out of reach and lets Escape cancel.
 */
(function (root) {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };

  function button(label, run) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', function () {
      $('#ask').close(); // first, so run() can move the keyboard focus
      if (run) run();
    });
    return b;
  }

  root.ABDialog = {
    /** Asks `message` with one button per choice ({label, run}), after Cancel, which has the focus. */
    ask: function (message, choices) {
      var cancel = button(I18n.t('cancel'));
      $('#ask-text').textContent = message;
      $('#ask-buttons').replaceChildren.apply($('#ask-buttons'),
        [cancel].concat(choices.map(function (c) { return button(c.label, c.run); })));
      $('#ask').showModal();
      cancel.focus();
    }
  };
})(window);
