/* Draw screen: the two panels and the wiring between engine and scene. */
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var engine = ABEngine.load(ABStorage.load('draw')) || new ABEngine({ participants: [], ranks: ABEngine.newRanks() });
  I18n.set(ABStorage.load('lang'));
  var t = I18n.t, unsaved = false;

  /** Call after every change to the Draw or the language, before touching the page. */
  function save() {
    var draw = ABStorage.save('draw', engine.serialize()), lang = ABStorage.save('lang', I18n.lang());
    unsaved = !(draw && lang);
  }

  function el(tag, text, cls) {
    var e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }

  /* ---------- left panel ---------- */
  function renderCurrent() {
    var cur = engine.s.current, box = $('#now');
    // before the first Shake nothing has been given: no prize to show means none is set up yet
    if (!cur) { box.replaceChildren.apply(box, engine.s.locked ? [el('b', t('all_given'))] : []); return; }
    var rank = engine.s.ranks[cur.rank], p = rank.prizes[cur.prize];
    box.replaceChildren(el('b', rank.name), el('strong', p.name));
    // a quantity half typed in setup has no count to show
    if (typeof p.quantity === 'number') box.append(el('span', t('left', { n: engine.left(cur.rank, cur.prize), total: p.quantity })));
  }

  function choice(label, left, rank, prizeIndex, cls) {
    var b = el('button', undefined, cls);
    b.type = 'button';
    b.disabled = !left;
    b.dataset.rank = rank;
    if (prizeIndex !== undefined) b.dataset.prize = prizeIndex;
    b.append(el('span', label), el('span', left || (engine.s.locked ? '✓' : '–'))); // ✓: all given
    return b;
  }

  function renderRanks() {
    var cur = engine.s.current, list = $('#ranks'), scroll = list.scrollTop;
    list.replaceChildren();
    engine.s.ranks.forEach(function (rank, r) {
      if (!rank.prizes.length) return;
      var li = el('li'), on = cur && cur.rank === r;
      li.append(choice(rank.name, engine.leftInRank(r), r));
      if (on) {
        li.className = 'on';
        rank.prizes.forEach(function (p, i) {
          var b = choice(p.name, engine.left(r, i), r, i, cur.prize === i ? 'sub cur' : 'sub');
          if (cur.prize === i) b.setAttribute('aria-current', 'true');
          li.append(b);
        });
      }
      list.append(li);
    });
    list.scrollTop = scroll; // keep the host's scroll position
    showCurrent();
  }

  /** Scrolls the Ranks only as far as needed to show the Current Prize. */
  function showCurrent() {
    var current = $('#ranks .cur');
    if (current) current.scrollIntoView({ block: 'nearest' });
  }

  function showNewest() {
    var list = $('#list'), newest = list.querySelector('.new');
    if (newest) list.scrollTop = Math.max(0, newest.offsetTop - list.offsetTop - 60);
  }

  /* ---------- right panel ---------- */
  function renderWinners() {
    var list = $('#list'), winners = engine.s.winners, last = winners[winners.length - 1];
    list.replaceChildren();
    engine.s.ranks.forEach(function (rank, r) {
      var mine = winners.filter(function (w) { return w.rank === r; }).reverse();
      if (!mine.length) return;
      list.append(el('h3', rank.name));
      mine.forEach(function (w) {
        var who = engine.s.participants[w.participant], row = el('p');
        var name = el('b'), pick = el('button', who.name);
        pick.type = 'button';
        pick.title = t('revert_name');
        pick.dataset.participant = w.participant;
        name.append(pick);
        row.append(name);
        if (who.id) row.append(el('small', who.id));
        row.append(el('small', rank.prizes[w.prize].name));
        if (w === last) row.className = 'new';
        list.append(row);
      });
    });
    showNewest();
  }

  /* ---------- Revert ---------- */
  function askRevert(participant) {
    var w = engine.s.winners.filter(function (x) { return x.participant === participant; })[0];
    if (!w) return;
    var who = engine.s.participants[participant];
    function revert(remove) {
      var shown = engine.inBlossom();
      if (!engine.revert(participant, remove)) return;
      if (shown && shown.participant === participant) {
        ABReveal.takeDown();
      }
      save();
      render();
    }
    ABDialog.ask(t('confirm_revert', { name: who.id ? who.name + ' (' + who.id + ')' : who.name, prize: engine.s.ranks[w.rank].prizes[w.prize].name }), [
      { label: t('put_back'), run: function () { revert(false); } },
      { label: t('remove'), run: function () { revert(true); } }
    ]);
  }

  function render() {
    var missing = ABSetup.missingText();
    document.documentElement.lang = I18n.lang();
    $('#prize h2').textContent = t('current_prize');
    $('#winners h2').textContent = t('winners');
    $('#prize').setAttribute('aria-label', t('current_prize'));
    $('#winners').setAttribute('aria-label', t('winners'));
    $('#hint').textContent = missing || t(!engine.s.current ? 'all_given' : engine.pool().length ? 'hint' : 'pool_empty');
    $('#shake').setAttribute('aria-label', t('hint'));
    $('#shake').disabled = !engine.canShake();
    $('#c-lang').textContent = t('other_lang');
    $('#unsaved').textContent = t('not_saved');
    $('#unsaved').hidden = !unsaved;
    [['#c-setup', 'setup'], ['#c-lang', 'switch_lang'], ['#c-full', 'fullscreen']].forEach(function (b) {
      $(b[0]).title = t(b[1]);
      $(b[0]).setAttribute('aria-label', t(b[1]));
    });
    renderCurrent();
    renderRanks();
    renderWinners();
    $('#revert').textContent = t('revert_last');
    $('#revert').hidden = !engine.s.winners.length;
    ABSetup.render();
    ABResults.render();
  }

  /* ---------- wiring ---------- */
  /** What lies under setup or the winners board is out of reach of keyboard and screen reader. */
  function covered() {
    var setup = !$('#setup').hidden, board = !$('#board').hidden;
    ['#shake', '#prize', '#winners', '#r-open', '#revert'].forEach(function (s) { $(s).inert = setup || board; });
    $('#board').inert = setup;
  }

  // Separate steps: the engine picks (state is final), it is saved, then the Reveal shows the name and,
  // when it ends, renders the Winner into the panel.
  $('#shake').addEventListener('click', function () {
    var winner = engine.shake();
    if (!winner) return;
    save();
    $('#unsaved').hidden = !unsaved; // cannot wait for the end of the Reveal
    ABReveal.play(engine.s.participants[winner.participant], { highest: winner.rank === engine.highestRank(), done: render });
  });
  $('#ranks').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var prizeIndex = b.dataset.prize === undefined ? undefined : +b.dataset.prize;
    if (engine.select(+b.dataset.rank, prizeIndex)) { save(); render(); }
  });
  $('#list').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) askRevert(+b.dataset.participant);
  });
  $('#revert').addEventListener('click', function () {
    var last = engine.s.winners[engine.s.winners.length - 1];
    if (last) askRevert(last.participant);
  });
  ABSetup.init({ engine: engine, changed: function () { save(); render(); }, covered: covered });
  ABResults.init({ engine: engine, covered: covered });
  $('#c-setup').addEventListener('click', ABSetup.toggle);
  $('#c-lang').addEventListener('click', function () { I18n.toggle(); save(); render(); });
  $('#c-full').addEventListener('click', function () {
    var done = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    done.catch(function () { /* the browser refused; nothing to do */ });
  });

  save(); // a fresh Draw is kept from the start, and blocked storage shows at once
  ABScene.paint();
  var last = engine.inBlossom();
  if (last) ABScene.show(engine.s.participants[last.participant]); // the blossom stays until the next Shake
  render();
  if (engine.missing().length) ABSetup.toggle(); // nothing to draw from yet: open on setup
  /** Sizes the screen. The text changes size with it, which can scroll things out of sight. */
  function size() {
    ABScene.size();
    showCurrent();
    showNewest();
  }
  size();
  new ResizeObserver(size).observe($('#stage'));
  document.fonts.addEventListener('loadingdone', size); // refit the name in the real font
})();
