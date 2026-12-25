/*
 * Setup screen: titled sections over the draw screen: Participants, then Ranks and Prizes; a later section
 * is one more <section> in index.html, filled in by render(). Under them, slim strips: the settings of the
 * Reveal, and actions on the Draw itself. The corner buttons stay usable above it.
 */
(function (root) {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var engine, changed, covered, fileError = null;
  var badSetup = false; // the last setup file chosen could not be read
  var nameless = 0; // rows the last paste or load skipped for having no name
  var prizesError = null; // why the last prize list was refused
  var shown = null; // the ranks the fields were built from, as JSON
  var errors = 0; // for unique ids

  function isOpen() { return !$('#setup').hidden; }

  function show(open) {
    $('#setup').hidden = !open;
    if (!open) { // text that was not inserted is discarded
      pasteBox(false);
      prizesError = null;
    }
    covered();
  }

  /** Names the first five repeated entries, each { name, detail }, or hides the warning if there are none. */
  function warnRepeated(element, key, entries) {
    var names = entries.slice(0, 5).map(function (e) { return e.detail ? e.name + ' (' + e.detail + ')' : e.name; }).join(', ');
    element.hidden = !entries.length;
    element.textContent = entries.length ? I18n.t(key, { names: names + (entries.length > 5 ? ', …' : '') }) : '';
  }

  /** The count and the warnings under the box, from the list the Draw holds. */
  function status() {
    var t = I18n.t, list = engine.s.participants;
    $('#p-count').textContent = t(list.length === 1 ? 'count_one' : 'count', { n: list.length });
    warnRepeated($('#p-repeated'), 'repeated',
      ABParticipants.repeated(list).map(function (p) { return { name: p.name, detail: p.id }; }));
    $('#p-nameless').hidden = !nameless;
    $('#p-nameless').textContent = nameless ? t(nameless === 1 ? 'nameless_one' : 'nameless', { n: nameless }) : '';
    $('#p-error').hidden = !fileError;
    $('#p-error').textContent = fileError ? t(fileError) : '';
  }

  /* ---------- files ---------- */

  /**
   * Calls done with the text of a chosen file, the format its name says, and whether the read itself failed.
   * text is null if the read failed or the bytes are not text.
   */
  function readFile(file, done) {
    var format = /\.csv$/i.test(file.name) ? 'csv' : 'text';
    file.arrayBuffer().then(function (bytes) { done(ABParticipants.decode(bytes), format, false); },
      function () { done(null, format, true); });
  }

  /* ---------- ranks and prizes ---------- */
  function ranks() { return JSON.parse(JSON.stringify(engine.s.ranks)); }

  function el(tag, cls) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    return e;
  }

  function button(cls, action, symbol) {
    var b = el('button', cls);
    b.type = 'button';
    b.dataset.action = action;
    b.textContent = symbol;
    return b;
  }

  /** A text field with its message beside it. kind: 'rank', 'prize' or 'qty'. */
  function field(kind, value) {
    var box = el('div', 'field ' + kind), input = el('input'), error = el('small', 'error');
    input.type = 'text';
    input.value = value;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.dataset.kind = kind;
    if (kind === 'qty') input.inputMode = 'numeric';
    error.id = 'r-error-' + (++errors);
    input.setAttribute('aria-describedby', error.id);
    box.append(input, error);
    return box;
  }
  function tools(line) {
    line.append(button('move', 'up', '↑'), button('move', 'down', '↓'), button('move', 'delete', '✕'));
    return line;
  }

  /** The fields for the list the Draw holds. Typing never rebuilds them, so the caret stays put. */
  function build() {
    var list = $('#r-list'), scroll = list.scrollTop;
    list.replaceChildren.apply(list, engine.s.ranks.map(function (rank, r) {
      var group = el('div', 'group'), head = el('div', 'line');
      group.dataset.rank = r;
      head.append(field('rank', rank.name));
      group.append(tools(head));
      rank.prizes.forEach(function (prize, p) {
        var line = el('div', 'line prize-line');
        line.dataset.prize = p;
        line.append(field('prize', prize.name), field('qty', String(prize.quantity)));
        group.append(tools(line));
      });
      group.append(button('add', 'add', ''));
      return group;
    }));
    list.scrollTop = scroll;
    shown = JSON.stringify(engine.s.ranks);
  }

  /** The words, messages and button states around the fields, updated in place. */
  function annotate(locked) {
    var t = I18n.t;
    function name(e, key) { e.setAttribute('aria-label', t(key)); e.title = t(key); }
    $('#r-list').querySelectorAll('.line').forEach(function (line) {
      var r = +line.parentNode.dataset.rank, p = line.dataset.prize, isPrize = p !== undefined;
      var list = isPrize ? engine.s.ranks[r].prizes : engine.s.ranks, at = isPrize ? +p : r;
      line.querySelectorAll('input').forEach(function (input) {
        var kind = input.dataset.kind, error = input.nextSibling, key = null;
        if (kind === 'qty') { if (typeof list[at].quantity !== 'number') key = 'bad_quantity'; }
        else if (!list[at].name.trim()) key = 'empty_name';
        input.readOnly = locked;
        input.setAttribute('aria-label', t(kind + '_name'));
        input.placeholder = t(kind + '_name');
        input.setAttribute('aria-invalid', !!key);
        error.hidden = !key;
        error.textContent = key ? t(key) : '';
      });
      line.querySelectorAll('button').forEach(function (b) {
        var action = b.dataset.action;
        name(b, (isPrize ? 'prize_' : 'rank_') + action);
        b.disabled = locked || (action === 'up' && at === 0) || (action === 'down' && at === list.length - 1);
      });
    });
    $('#r-list').querySelectorAll('.add').forEach(function (b) { b.textContent = t('add_prize'); b.disabled = locked; });
  }

  function renderRanks(locked) {
    var t = I18n.t, total = engine.total(), people = engine.s.participants.length;
    $('#r-title').textContent = t('ranks');
    $('#r-help').textContent = t(locked ? 'ranks_locked' : 'ranks_help');
    $('#r-add').textContent = t('add_rank');
    $('#r-add').disabled = locked;
    $('#r-paste').textContent = t('paste_list');
    $('#r-paste').disabled = locked;
    $('#r-load').textContent = t('load_file');
    $('#r-load').disabled = locked;
    $('#r-text').setAttribute('aria-label', t('prize_list'));
    $('#r-insert').textContent = t('insert');
    $('#r-cancel').textContent = t('cancel');
    $('#r-error').hidden = !prizesError;
    $('#r-error').textContent = prizesError ? t(prizesError) : '';
    if (JSON.stringify(engine.s.ranks) !== shown) build();
    annotate(locked);
    warnRepeated($('#r-repeated'), 'repeated_prizes',
      ABPrizes.repeated(engine.s.ranks).map(function (p) { return { name: p.prize, detail: p.rank }; }));
    var more = people > 0 && total > people;
    $('#r-more').hidden = !more;
    $('#r-more').textContent = more ? t('more_prizes', { prizes: total, people: people }) : '';
  }

  /** edit: only a name or quantity differs, so the host's Current Prize stays. */
  function applyRanks(list, edit) {
    if (!(edit ? engine.editRanks(list) : engine.setRanks(list))) return;
    changed();
  }

  function type(input) {
    var list = ranks(), line = input.closest('.line'), r = +line.parentNode.dataset.rank, p = line.dataset.prize;
    var item = p === undefined ? list[r] : list[r].prizes[+p];
    if (input.dataset.kind === 'qty') item.quantity = ABEngine.quantity(input.value);
    else item.name = input.value;
    shown = JSON.stringify(list); // the fields already say this
    applyRanks(list, true);
  }

  /** Put the keyboard back after the fields were rebuilt. */
  function focus(r, p, selector) {
    var group = $('#r-list').children[r];
    var line = group && (p === undefined ? group.firstChild : group.querySelector('[data-prize="' + p + '"]'));
    var target = line && line.querySelector(selector);
    if (target && target.disabled) target = line.querySelector('[data-action]:not(:disabled)');
    (target || (group && group.querySelector('.add')) || $('#r-add')).focus();
  }

  function act(b) {
    var list = ranks(), action = b.dataset.action, group = b.closest('.group'), line = b.closest('.line');
    var r = +group.dataset.rank, p = line && line.dataset.prize !== undefined ? +line.dataset.prize : undefined;
    var items = p === undefined && action !== 'add' ? list : list[r].prizes, at = p === undefined ? r : p;
    if (action === 'add') {
      at = items.push({ name: '', quantity: 1 }) - 1;
      applyRanks(list);
      focus(r, at, 'input');
      return;
    }
    function change() {
      if (action === 'delete') items.splice(at, 1);
      else {
        var to = at + (action === 'up' ? -1 : 1);
        items.splice(to, 0, items.splice(at, 1)[0]);
        at = to;
      }
      applyRanks(list);
      var next = action === 'delete' ? Math.min(at, items.length - 1) : at;
      if (p === undefined) focus(next, undefined, '[data-action="' + action + '"]');
      else focus(r, next, '[data-action="' + action + '"]');
    }
    if (action === 'delete' && p === undefined && list[r].prizes.length) {
      ABDialog.ask(I18n.t('confirm_delete_rank', { name: list[r].name, n: list[r].prizes.length }),
        [{ label: I18n.t('delete'), run: change }]);
    } else change();
  }

  /* ---------- a prize list ---------- */

  /** Opens or closes the paste box; either way it is left empty. */
  function pasteBox(open) {
    $('#r-box').hidden = !open;
    $('#r-text').value = '';
    $('#r-paste').setAttribute('aria-expanded', open);
  }

  /** Replaces all Ranks and Prizes with those of the list. text is null for a file that could not be read. */
  function insertPrizes(text, format, opener) {
    var list = text === null ? null : ABPrizes.read(text, format);
    prizesError = text === null ? 'bad_file' : list ? null : 'no_prizes';
    render();
    if (!list) return;
    function replace() {
      if (!engine.setRanks(list)) return; // locked meanwhile
      pasteBox(false);
      changed();
      ($('#r-list [aria-invalid="true"]') || opener).focus();
    }
    if (!engine.s.ranks.some(function (r) { return r.prizes.length; })) replace();
    else ABDialog.ask(I18n.t('confirm_insert'), [{ label: I18n.t('replace'), run: replace }]);
  }

  function loadPrizes(file) {
    readFile(file, function (text, format) { insertPrizes(text, format, $('#r-load')); });
  }

  function newDraw() {
    ABDialog.ask(I18n.t('confirm_new_draw'), [{ label: I18n.t('new_draw'), run: function () {
      engine.newDraw();
      ABReveal.takeDown();
      changed();
      $('#s-back').focus(); // New draw itself is off again
    } }]);
  }

  /** The settings of the Reveal. They stay open to change after the lists lock. */
  function renderReveal() {
    var t = I18n.t, time = t('seconds', { n: engine.s.shakingSeconds });
    $('#s-reveal-title').textContent = t('reveal');
    $('#s-time-label').textContent = t('shaking_time');
    $('#s-time').value = engine.s.shakingSeconds;
    $('#s-time').setAttribute('aria-valuetext', time);
    $('#s-seconds').textContent = time;
    $('#s-animate-label').textContent = t('animation');
    $('#s-animate').checked = engine.s.animate;
  }

  /** Hand the settings the Draw holds to the Reveal. */
  function applyReveal() {
    ABReveal.set({ seconds: engine.s.shakingSeconds, animate: engine.s.animate });
  }

  function changeReveal() {
    applyReveal();
    changed();
  }

  /* ---------- the setup file ---------- */

  function renderSetupFile(locked) {
    var t = I18n.t, blocked = !ABEngine.complete(engine.s.ranks);
    [['#s-save', 'save_setup'], ['#s-open', 'open_setup']].forEach(function (b) {
      $(b[0]).textContent = t(b[1]);
      $(b[0]).title = t(b[1] + '_title');
    });
    $('#s-save').disabled = blocked;
    $('#s-open').disabled = locked;
    $('#s-blocked').hidden = !blocked;
    $('#s-blocked').textContent = blocked ? t('save_blocked') : '';
    $('#s-error').hidden = !badSetup;
    $('#s-error').textContent = badSetup ? t('bad_setup') : '';
  }

  function saveSetup() {
    var text = ABSetupFile.write(engine.s);
    if (text === null) return;
    ABStorage.download(I18n.t('setup_file') + '.json', text, 'application/json');
  }

  /** Everything in the file is checked before the host is asked, then replaced in one step. */
  function openSetup(file) {
    readFile(file, function (text) {
      var setup = text === null ? null : ABSetupFile.read(text);
      badSetup = !setup;
      render();
      if (!setup) return;
      ABDialog.ask(I18n.t('confirm_open_setup'), [{ label: I18n.t('replace'), run: function () {
        if (!engine.setParticipants(setup.participants)) return; // locked meanwhile
        engine.setRanks(setup.ranks);
        engine.setShakingSeconds(setup.shakingSeconds);
        fileError = null;
        prizesError = null;
        nameless = 0;
        fill();
        changeReveal();
      } }]);
    });
  }

  /** What the Draw still lacks, as a sentence; '' if nothing. */
  function missingText() {
    var missing = engine.missing(), t = I18n.t;
    return missing.length ? t('missing', { what: missing.map(function (m) { return t('missing_' + m); }).join(', ') }) : '';
  }

  function render() {
    if (!isOpen()) return;
    var t = I18n.t, locked = engine.s.locked;
    $('#setup').setAttribute('aria-label', t('setup'));
    $('#setup h2').textContent = t('setup');
    $('#s-back').textContent = t('back');
    $('#p-title').textContent = t('participants');
    $('#p-help').textContent = t(locked ? 'list_locked' : 'paste_help');
    $('#p-text').setAttribute('aria-label', t('participants'));
    $('#p-text').readOnly = locked;
    $('#p-load').textContent = t('load_file');
    $('#p-load').disabled = locked;
    status();
    renderRanks(locked);
    renderReveal();
    $('#s-draw-title').textContent = t('draw');
    $('#s-new').textContent = t('new_draw');
    $('#s-new').disabled = !locked;
    renderSetupFile(locked);
    var missing = missingText();
    $('#s-missing').hidden = !missing;
    $('#s-missing').textContent = missing;
  }

  /** The box keeps what the host typed unless it no longer says what the list holds. */
  function fill() {
    var box = $('#p-text');
    if (JSON.stringify(ABParticipants.parse(box.value)) !== JSON.stringify(engine.s.participants)) {
      box.value = ABParticipants.toText(engine.s.participants);
    }
  }

  function apply(list) {
    if (!engine.setParticipants(list)) return false;
    changed();
    return true;
  }

  function load(file) {
    readFile(file, function (text, format, failed) {
      if (failed) { fileError = 'bad_file'; render(); return; } // the note on nameless rows stays
      var read = ABParticipants.read(text || '', format), list = read.list;
      fileError = text === null ? 'bad_file' : list.length ? null : 'no_names';
      nameless = read.nameless;
      if (!fileError && apply(list)) $('#p-text').value = ABParticipants.toText(list);
      render();
    });
  }

  root.ABSetup = {
    /** options: { engine, changed() - call after the list has changed, covered() - after opening or closing } */
    init: function (options) {
      engine = options.engine;
      changed = options.changed;
      covered = options.covered;
      applyReveal();
      $('#s-time').addEventListener('input', function () { engine.setShakingSeconds(Number(this.value)); changeReveal(); });
      $('#s-animate').addEventListener('change', function () { engine.setAnimate(this.checked); changeReveal(); });
      $('#p-text').addEventListener('input', function () {
        fileError = null;
        var read = ABParticipants.read(this.value);
        nameless = read.nameless;
        apply(read.list);
        status();
      });
      $('#r-list').addEventListener('input', function (e) { type(e.target); });
      $('#r-list').addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (b) act(b);
      });
      $('#r-add').addEventListener('click', function () {
        var list = ranks();
        list.push({ name: '', prizes: [] });
        applyRanks(list);
        focus(list.length - 1, undefined, 'input');
      });
      $('#r-paste').addEventListener('click', function () {
        if ($('#r-box').hidden) {
          pasteBox(true);
          prizesError = null;
          render();
        }
        $('#r-text').focus();
      });
      $('#r-text').addEventListener('input', function () {
        prizesError = null;
        render();
      });
      $('#r-insert').addEventListener('click', function () { insertPrizes($('#r-text').value, 'text', $('#r-paste')); });
      $('#r-cancel').addEventListener('click', function () {
        pasteBox(false);
        prizesError = null;
        render();
        $('#r-paste').focus();
      });
      $('#r-load').addEventListener('click', function () { $('#r-file').click(); });
      $('#r-file').addEventListener('change', function () {
        if (this.files[0]) loadPrizes(this.files[0]);
        this.value = ''; // so the same file can be chosen again
      });
      $('#s-new').addEventListener('click', newDraw);
      $('#s-save').addEventListener('click', saveSetup);
      $('#s-open').addEventListener('click', function () { $('#s-file').click(); });
      $('#s-file').addEventListener('change', function () {
        if (this.files[0]) openSetup(this.files[0]);
        this.value = ''; // so the same file can be chosen again
      });
      $('#p-load').addEventListener('click', function () { $('#p-file').click(); });
      $('#p-file').addEventListener('change', function () {
        if (this.files[0]) load(this.files[0]);
        this.value = ''; // so the same file can be chosen again
      });
      $('#s-back').addEventListener('click', function () { show(false); $('#c-setup').focus(); });
    },
    /** Opens the screen, or closes it if it is open. */
    toggle: function () {
      var open = !isOpen();
      fileError = null;
      badSetup = false;
      show(open);
      if (open) { fill(); render(); }
    },
    missingText: missingText,
    render: render
  };
})(window);
