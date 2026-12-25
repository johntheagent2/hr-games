// Run with: node apricot-blossom/test/engine.test.js
const assert = require('assert');
const Engine = require('../js/engine.js');

const people = n => Array.from({ length: n }, (_, i) => ({ name: 'P' + i }));
// highest rank first
const ranks = () => [
  { name: 'Nhất', prizes: [{ name: 'Tivi', quantity: 1 }] },
  { name: 'Nhì', prizes: [{ name: 'Robot', quantity: 1 }, { name: 'Nồi', quantity: 2 }] },
  { name: 'Khuyến Khích', prizes: [{ name: 'Phiếu', quantity: 2 }] }
];
const make = opts => new Engine(Object.assign({ participants: people(10), ranks: ranks(), rng: () => 0, now: () => 1000 }, opts));
let n = 0;
function test(name, fn) { fn(); n++; console.log('ok -', name); }

test('a shake gives one unit of the Current Prize to a Participant from the Pool', () => {
  const e = make();
  assert.deepStrictEqual(e.shake(), { participant: 0, rank: 2, prize: 0, time: 1000 });
  assert.deepStrictEqual(e.s.winners, [{ participant: 0, rank: 2, prize: 0, time: 1000 }]);
  assert.strictEqual(e.left(2, 0), 1);
});

test('the rng chooses among exactly the Pool, so a Winner is never drawn again', () => {
  const sizes = [];
  const e = make({ participants: people(4), rng: k => { sizes.push(k); return k - 1; } });
  const got = [e.shake(), e.shake(), e.shake(), e.shake()].map(w => w.participant);
  assert.deepStrictEqual(got, [3, 2, 1, 0]);
  assert.deepStrictEqual(sizes, [4, 3, 2, 1]);
  assert.strictEqual(e.shake(), null);
  assert.strictEqual(e.s.winners.length, 4);
});

test('identical rows are separate Participants', () => {
  const e = make({ participants: [{ name: 'An' }, { name: 'An' }] });
  assert.deepStrictEqual([e.shake().participant, e.shake().participant], [0, 1]);
});

const cur = e => e.s.current;

test('the draw goes from the lowest Rank to the highest, down each prize list', () => {
  const e = make();
  const given = [];
  let w;
  while ((w = e.shake())) given.push(w.rank + '.' + w.prize);
  assert.deepStrictEqual(given, ['2.0', '2.0', '1.0', '1.1', '1.1', '0.0']);
  assert.strictEqual(cur(e), null);
});

test('Ranks with no prizes are passed over', () => {
  const e = make({ ranks: [{ name: 'A', prizes: [{ name: 'x', quantity: 1 }] }, { name: 'B', prizes: [] }] });
  assert.deepStrictEqual(cur(e), { rank: 0, prize: 0 });
  e.shake();
  assert.strictEqual(cur(e), null);
  assert.strictEqual(make({ ranks: [{ name: 'B', prizes: [] }] }).shake(), null);
});

test('the host can choose any prize with some left, or a Rank for its first one', () => {
  const e = make();
  assert.strictEqual(e.select(1, 1), true);
  assert.deepStrictEqual(cur(e), { rank: 1, prize: 1 });
  e.shake();
  assert.deepStrictEqual(cur(e), { rank: 1, prize: 1 }, 'stays while some are left');
  assert.strictEqual(e.select(1), true);
  assert.deepStrictEqual(cur(e), { rank: 1, prize: 0 });
  assert.strictEqual(e.select(0), true);
  e.shake();
  assert.strictEqual(e.select(0), false);
  assert.strictEqual(e.select(0, 0), false);
});

test('when a prize runs out the draw moves to the lowest Rank with prizes left, even from a higher one', () => {
  const e = make();
  e.select(0, 0);
  e.shake();
  assert.deepStrictEqual(cur(e), { rank: 2, prize: 0 });
  e.select(1, 0);
  e.shake();
  assert.deepStrictEqual(cur(e), { rank: 2, prize: 0 });
});

test('left counts per prize and per Rank', () => {
  const e = make();
  assert.strictEqual(e.leftInRank(1), 3);
  e.select(1, 1);
  e.shake();
  assert.strictEqual(e.left(1, 1), 1);
  assert.strictEqual(e.leftInRank(1), 2);
});

test('the default rng is unbiased: words above the last full multiple are thrown away', () => {
  const words = [0xffffffff, 0xfffffffd];
  assert.strictEqual(Engine.uniform(3, () => words.shift()), 0xfffffffd % 3);
  assert.strictEqual(words.length, 0);
  const seen = new Set();
  for (let i = 0; i < 200; i++) seen.add(make({ rng: undefined, participants: people(3) }).shake().participant);
  assert.deepStrictEqual([...seen].sort(), [0, 1, 2]);
});

/* ---------- saving ---------- */
const load = text => Engine.load(text, { rng: () => 0, now: () => 2000 });

test('a saved Draw comes back as it was, with a format version, and carries on', () => {
  const e = make({ participants: [{ name: 'An', id: 'Bếp' }, { name: 'An', id: 'Bếp' }, { name: 'Bình' }] });
  e.select(1, 1);
  e.shake();
  const text = e.serialize();
  assert.strictEqual(JSON.parse(text).version, 1);
  const back = load(text);
  assert.deepStrictEqual(back.s, e.s);
  assert.deepStrictEqual(back.shake(), { participant: 1, rank: 1, prize: 1, time: 2000 });
});

// a saved record with two Winners, changed by `edit`
const saved = edit => {
  const e = make();
  e.shake();
  e.shake();
  const record = JSON.parse(e.serialize());
  if (edit) edit(record.state, record);
  return JSON.stringify(record);
};

test('nothing saved, broken text or another format version loads as nothing', () => {
  assert.ok(load(saved()));
  const text = saved();
  [null, '', 'null', '7', '{}', '[]', 'hello', text.slice(0, -1), text.slice(0, 40),
    saved((s, r) => { r.version = 2; }), saved((s, r) => { delete r.version; }), saved((s, r) => { r.state = null; })
  ].forEach(bad => assert.strictEqual(load(bad), null, String(bad)));
});

test('a record with a wrong type anywhere is invalid', () => {
  [
    s => { s.participants = {}; }, s => { delete s.participants; }, s => { s.participants[3] = null; },
    s => { s.participants[3] = 'An'; }, s => { s.participants[3].name = 5; }, s => { s.participants[3].id = 5; },
    s => { s.ranks = 'x'; }, s => { delete s.ranks; }, s => { s.ranks[0] = null; }, s => { s.ranks[0].name = 1; },
    s => { s.ranks[0].prizes = {}; }, s => { s.ranks[0].prizes[0] = null; }, s => { s.ranks[0].prizes[0].name = null; },
    s => { s.ranks[0].prizes[0].quantity = '1'; }, s => { s.ranks[0].prizes[0].quantity = 0; },
    s => { s.ranks[0].prizes[0].quantity = 1.5; }, s => { s.ranks[0].prizes[0].quantity = 1000; },
    s => { s.winners = {}; }, s => { s.winners = null; }, s => { s.winners[0] = null; }, s => { s.winners[0].time = 'now'; },
    s => { s.winners[0].participant = '0'; }, s => { s.winners[0].rank = '2'; }, s => { s.winners[0].prize = null; }
  ].forEach(edit => assert.strictEqual(load(saved(edit)), null, String(edit)));
});

test('a Winner pointing outside the lists, a second win or too many Winners of a prize is invalid', () => {
  [
    s => { s.winners[0].participant = 10; }, s => { s.winners[0].participant = -1; }, s => { s.winners[0].participant = 0.5; },
    s => { s.winners[0].rank = 3; }, s => { s.winners[0].rank = -1; }, s => { s.winners[0].prize = 1; },
    s => { s.winners[0].prize = -1; }, s => { s.winners[1].participant = s.winners[0].participant; },
    s => { s.winners.push({ participant: 5, rank: 2, prize: 0, time: 1 }); }
  ].forEach(edit => assert.strictEqual(load(saved(edit)), null, String(edit)));
});

test('a missing or unusable Current Prize is worked out again', () => {
  // both units of the lowest Rank's prize are given, so the draw is at the next Rank up
  [undefined, null, 'x', {}, { rank: 2, prize: 0 }, { rank: 9, prize: 0 }, { rank: 1, prize: 9 }, { rank: '1', prize: 0 }, { rank: 1 }]
    .forEach(current => assert.deepStrictEqual(load(saved(s => { s.current = current; })).s.current, { rank: 1, prize: 0 }, JSON.stringify(current)));
  assert.deepStrictEqual(load(saved(s => { s.current = { rank: 0, prize: 0 }; })).s.current, { rank: 0, prize: 0 }, 'a good one is kept');
});

test('a field the record does not have gets its default', () => {
  const e = load(saved(s => { delete s.winners; delete s.current; }));
  assert.deepStrictEqual(e.s.winners, []);
  assert.deepStrictEqual(e.s.current, { rank: 2, prize: 0 });
});

/* ---------- reading the participant list ---------- */
const P = require('../js/participants.js');
const rows = (text, format) => P.parse(text, format).map(p => p.id === undefined ? [p.name] : [p.name, p.id]);

test('pasted text: one person per line, only a tab starts the department/ID', () => {
  assert.deepStrictEqual(rows('Trần Thị Mai\tKế toán\r\nNguyễn, Văn A; Jr\nLê Văn Hùng\tBếp\tthừa\r'),
    [['Trần Thị Mai', 'Kế toán'], ['Nguyễn, Văn A; Jr'], ['Lê Văn Hùng', 'Bếp']]);
});

test('blank lines, a BOM, extra spaces and rows with no name are left out; names are NFC', () => {
  assert.deepStrictEqual(rows('\uFEFF\n  Lê   Văn\u00a0Hùng  \t  Bếp \n   \n\t\n\tNV01\nHu\u0300ng\t'), [['Lê Văn Hùng', 'Bếp'], ['Hùng']]);
  assert.deepStrictEqual(rows(''), []);
});

test('a first line that is only a column heading is skipped, in any case or composition', () => {
  ['Họ tên', 'Họ và tên', 'Tên', 'Name', 'Full name', '  HỌ VÀ TÊN ', 'Họ tên'.normalize('NFD'), 'full NAME'].forEach(h =>
    assert.deepStrictEqual(rows('\n  \n' + h + '\tPhòng\nAn'), [['An']], h));
  assert.deepStrictEqual(rows('An\nName'), [['An'], ['Name']], 'only the first line');
  assert.deepStrictEqual(rows('Name\nName'), [['Name']], 'only one');
  assert.deepStrictEqual(rows('Tên Lửa\nAn'), [['Tên Lửa'], ['An']], 'the whole cell must match');
});

test('cells Excel quoted for a line break or quotes are unquoted; other quotes are text', () => {
  assert.deepStrictEqual(rows('"Lê Văn\nHùng"\t"Bếp ""nóng"""\n"Tí" Nguyễn\t5"\n"Lẻ\nAn'),
    [['Lê Văn Hùng', 'Bếp "nóng"'], ['"Tí" Nguyễn', '5"'], ['"Lẻ'], ['An']]);
});

test('CSV: commas or semicolons with quotes, or tabs', () => {
  const want = [['Nguyễn, An', 'Bếp'], ['Bình "Bo"'], ['Chi', 'NV;1,2']];
  assert.deepStrictEqual(rows('\uFEFFHọ tên,Phòng\r\n"Nguyễn, An", Bếp ,x\r\n"Bình ""Bo""",\r\n,\r\nChi,"NV;1,2"\r\n', 'csv'), want);
  assert.deepStrictEqual(rows('Họ tên;Phòng\nNguyễn, An;Bếp\nBình "Bo";\n;\nChi;"NV;1,2"', 'csv'), want);
  assert.deepStrictEqual(rows('Nguyễn, An\tBếp\nBình "Bo"\nChi\tNV;1,2', 'csv'), want);
  assert.deepStrictEqual(rows('An\nBình', 'csv'), [['An'], ['Bình']]);
});

test('files: UTF-8 with or without a BOM, UTF-16 with one; anything else is not text', () => {
  const text = 'Đặng Thu Hà\tNhân sự\r\n';
  const le = Buffer.from('\uFEFF' + text, 'utf16le');
  [Buffer.from(text), Buffer.from('\uFEFF' + text), le, Buffer.from(le).swap16()].forEach(b => assert.strictEqual(P.decode(b), text));
  [[0x41, 0xe9, 0x0a], [0x50, 0x4b, 3, 4, 0, 0], [0xff, 0xfe, 0x41], [0x41, 0, 0x42, 0]]
    .forEach(b => assert.strictEqual(P.decode(Uint8Array.from(b)), null, String(b)));
});

test('a list written back as text reads the same', () => {
  const list = [{ name: '"Tí"', id: 'Bếp' }, { name: 'An' }, { name: 'An' }, { name: 'B "c"', id: '"' }];
  assert.deepStrictEqual(P.parse(P.toText(list)), list);
});

test('rows matching exactly in both columns are found', () => {
  const list = P.parse('An\tBếp\nAn\nAn\tBếp\nan\tBếp\nAn\tBếp\nAn');
  assert.deepStrictEqual(P.repeated(list), [{ name: 'An', id: 'Bếp' }, { name: 'An' }]);
  assert.deepStrictEqual(P.repeated([{ name: 'A', id: 'B' }, { name: 'A B' }]), []);
});

test('the participant list can be replaced until there is a Winner', () => {
  const e = make();
  const list = [{ name: 'An' }, { name: 'Bình', id: 'Bếp' }];
  assert.strictEqual(e.setParticipants(list), true);
  assert.deepStrictEqual(e.s.participants, list);
  assert.notStrictEqual(e.s.participants[0], list[0]);
  assert.deepStrictEqual(e.pool(), [0, 1]);
  assert.strictEqual(e.setParticipants([]), true);
  assert.strictEqual(e.shake(), null, 'nothing to draw with no Participants');
  e.setParticipants(list);
  e.shake();
  assert.strictEqual(e.setParticipants([{ name: 'Chi' }]), false);
  assert.deepStrictEqual(e.s.participants, list);
});

/* ---------- setting up ranks and prizes ---------- */
test('a new list has the five ranks of the spec, highest first, each with no prizes', () => {
  assert.deepStrictEqual(Engine.newRanks(), ['Giải Đặc Biệt', 'Giải Nhất', 'Giải Nhì', 'Giải Ba', 'Giải Khuyến Khích']
    .map(name => ({ name, prizes: [] })));
});

test('replacing the ranks moves the Current Prize to the first of the lowest Rank, until there is a Winner', () => {
  const e = make();
  e.select(0, 0);
  const list = ranks();
  list.reverse();
  assert.strictEqual(e.setRanks(list), true);
  assert.deepStrictEqual(e.s.ranks, list);
  assert.notStrictEqual(e.s.ranks[0], list[0]);
  assert.deepStrictEqual(cur(e), { rank: 2, prize: 0 });
  assert.strictEqual(e.s.ranks[2].prizes[0].name, 'Tivi');
  e.shake();
  assert.strictEqual(e.setRanks(ranks()), false);
  assert.deepStrictEqual(e.s.ranks, list);
});

// as typed in setup: the same lists with one name or quantity changed
const edited = change => { const list = ranks(); change(list); return list; };

test('editing a name or quantity keeps the Current Prize the host chose', () => {
  const e = make();
  e.select(0, 0);
  assert.strictEqual(e.editRanks(edited(l => { l[0].prizes[0].name = 'Tivi 65'; })), true);
  assert.strictEqual(e.s.ranks[0].prizes[0].name, 'Tivi 65');
  assert.deepStrictEqual(cur(e), { rank: 0, prize: 0 });
  e.editRanks(edited(l => { l[2].name = 'KK'; l[0].prizes[0].quantity = 5; }));
  assert.deepStrictEqual(cur(e), { rank: 0, prize: 0 });
  e.shake();
  assert.strictEqual(e.editRanks(ranks()), false, 'locked');
});

test('the chosen Current Prize survives a half-typed quantity, also saved and reopened', () => {
  const e = make();
  e.select(1, 1);
  ['', '0', '1000'].forEach(typed => {
    e.editRanks(edited(l => { l[1].prizes[1].quantity = typed; }));
    assert.deepStrictEqual(cur(e), { rank: 1, prize: 1 }, typed);
    const back = load(e.serialize());
    assert.deepStrictEqual(back.s, e.s);
    assert.strictEqual(back.shake(), null);
  });
  const back = load(e.serialize());
  back.editRanks(edited(l => { l[1].prizes[1].quantity = 3; }));
  assert.deepStrictEqual(cur(back), { rank: 1, prize: 1 });
});

test('until the host chooses, editing leaves the draw at the lowest Rank with prizes', () => {
  const e = make();
  e.editRanks(edited(l => { l[2].prizes[0].quantity = ''; }));
  assert.deepStrictEqual(cur(e), { rank: 1, prize: 0 });
  e.editRanks(ranks());
  assert.deepStrictEqual(cur(e), { rank: 2, prize: 0 });
});

test('a new shape of the ranks, or a New draw, forgets the host\'s choice', () => {
  const e = make();
  e.select(0, 0);
  e.setRanks(ranks());
  e.editRanks(edited(l => { l[2].prizes[0].quantity = ''; }));
  assert.deepStrictEqual(cur(e), { rank: 1, prize: 0 });
  e.select(0, 0);
  e.newDraw();
  e.editRanks(edited(l => { l[2].prizes[0].quantity = ''; }));
  assert.deepStrictEqual(cur(e), { rank: 1, prize: 0 });
});

test('rows with an ID but no name are skipped and counted', () => {
  assert.deepStrictEqual(P.read('Họ tên\tMã\n\tNV01\nAn\n \t \n\tNV02\n'), { list: [{ name: 'An' }], nameless: 2 });
  assert.deepStrictEqual(P.read('An,NV1\n,NV2\n,', 'csv'), { list: [{ name: 'An', id: 'NV1' }], nameless: 1 });
});

test('a quantity is a whole number from 1 to 999; anything else is kept as typed', () => {
  [['1', 1], ['999', 999], [' 12 ', 12], ['007', 7]].forEach(([text, q]) => assert.strictEqual(Engine.quantity(text), q, text));
  ['', ' ', '0', '1000', '-1', '1.5', '2,5', '1e2', 'ba', '0x10'].forEach(text => assert.strictEqual(Engine.quantity(text), text));
});

const one = (name, quantity, rank = 'Nhất') => [{ name: rank, prizes: [{ name, quantity }] }];

test('a Draw cannot start, and refuses a Shake, without a Participant, a prize or a complete list', () => {
  const missing = opts => make(opts).missing();
  assert.deepStrictEqual(missing(), []);
  assert.deepStrictEqual(missing({ participants: [], ranks: Engine.newRanks() }), ['participants', 'prizes']);
  assert.deepStrictEqual(missing({ ranks: [] }), ['prizes']);
  [one('', 1), one('  ', 1), one('Tivi', 1, ''), one('Tivi', ''), one('Tivi', '1000'), ranks().concat({ name: ' ', prizes: [] })]
    .forEach(list => {
      const e = make({ ranks: list });
      assert.deepStrictEqual(e.missing(), ['fields'], JSON.stringify(list));
      assert.strictEqual(e.shake(), null);
      assert.strictEqual(e.s.winners.length, 0);
    });
});

test('a Shake is possible only with a Current Prize, someone in the Pool and nothing missing', () => {
  assert.strictEqual(make().canShake(), true);
  [{ participants: [] }, { ranks: [] }, { ranks: one('', 1) }].forEach(o => assert.strictEqual(make(o).canShake(), false, JSON.stringify(o)));
  const e = make({ participants: people(1) });
  e.shake();
  assert.strictEqual(e.canShake(), false, 'Pool empty');
});

test('a record saved without the empty-blossom flag shows the last Winner', () => {
  const back = load(saved(s => { delete s.blossomEmpty; s.bare = true; }));
  assert.strictEqual(back.s.blossomEmpty, false);
  assert.strictEqual(back.inBlossom(), back.s.winners[1]);
});

test('a quantity not yet valid counts no prizes', () => {
  const e = make({ ranks: [{ name: 'A', prizes: [{ name: 'x', quantity: 3 }, { name: 'y', quantity: '1000' }] }] });
  assert.strictEqual(e.left(0, 1), 0);
  assert.strictEqual(e.leftInRank(0), 3);
  assert.strictEqual(e.total(), 3);
  assert.strictEqual(make().total(), 6);
});

test('a half-typed prize saved mid-edit loses nothing when the page is opened again', () => {
  ['', '0', '1000', '1.5', 'ba'].forEach(typed => {
    const e = make({ participants: [{ name: 'An', id: 'Bếp' }, { name: 'Bình' }], ranks: ranks() });
    const list = ranks();
    list[0].prizes.push({ name: '', quantity: Engine.quantity(typed) });
    e.setRanks(list);
    const back = load(e.serialize());
    assert.ok(back, typed);
    assert.deepStrictEqual(back.s, e.s);
  });
});

test('a Winner of a prize whose quantity is not valid is a damaged record', () => {
  assert.strictEqual(load(saved(s => { s.ranks[2].prizes[0].quantity = 'ba'; })), null);
});

/* ---------- locking and starting over ---------- */
test('the first Shake locks the lists, and they stay locked with no Winners left', () => {
  const e = make();
  assert.strictEqual(e.s.locked, false);
  assert.strictEqual(e.setRanks(ranks()), true);
  e.shake();
  assert.strictEqual(e.s.locked, true);
  e.s.winners = []; // as after every Winner is reverted
  const back = load(e.serialize());
  assert.strictEqual(back.s.locked, true);
  assert.strictEqual(back.setParticipants(people(2)), false);
  assert.strictEqual(back.setRanks(Engine.newRanks()), false);
  assert.deepStrictEqual(back.s.participants, people(10));
  assert.deepStrictEqual(back.s.ranks, ranks());
  assert.deepStrictEqual(back.missing(), []);
});

test('a Shake that draws nobody does not lock', () => {
  const e = make({ participants: [] });
  e.shake();
  assert.strictEqual(e.s.locked, false);
});

test('a record with Winners is locked even without the flag; a flag that is not true or false is invalid', () => {
  assert.strictEqual(load(saved(s => { delete s.locked; })).s.locked, true);
  assert.strictEqual(load(saved(s => { s.locked = false; })).s.locked, true);
  [null, 1, 'true'].forEach(v => assert.strictEqual(load(saved(s => { s.locked = v; })), null, String(v)));
});

test('New draw clears the Winners and the lock, keeps the lists and starts the Current Prize over', () => {
  const e = make();
  e.select(0, 0);
  e.shake();
  e.shake();
  e.select(1, 1);
  e.newDraw();
  assert.deepStrictEqual(e.s.winners, []);
  assert.strictEqual(e.s.locked, false);
  assert.deepStrictEqual(cur(e), { rank: 2, prize: 0 });
  assert.deepStrictEqual(e.s.participants, people(10));
  assert.deepStrictEqual(e.s.ranks, ranks());
  assert.strictEqual(e.pool().length, 10);
  assert.deepStrictEqual(load(e.serialize()).s, e.s);
  assert.strictEqual(e.setParticipants(people(2)), true);
  assert.strictEqual(e.setRanks(Engine.newRanks()), true);
});

/* ---------- reverting ---------- */
test('a Revert gives the prize back, makes it the Current Prize, and the person returns to the Pool', () => {
  const e = make({ participants: people(3) });
  e.select(1, 1);
  e.shake();
  e.select(0, 0);
  assert.strictEqual(e.revert(0, false), true);
  assert.deepStrictEqual(e.s.winners, []);
  assert.strictEqual(e.left(1, 1), 2);
  assert.deepStrictEqual(cur(e), { rank: 1, prize: 1 });
  assert.deepStrictEqual(e.pool(), [0, 1, 2]);
  assert.strictEqual(e.s.locked, true);
  assert.strictEqual(e.revert(0, false), false, 'not a Winner any more');
});

test('a person removed by a Revert stays out of the Pool, also after saving, until a New draw', () => {
  const e = make({ participants: people(3) });
  e.shake();
  e.shake();
  e.revert(0, true);
  assert.deepStrictEqual(e.s.winners.map(w => w.participant), [1]);
  assert.deepStrictEqual(e.pool(), [0 + 2]);
  const back = load(e.serialize());
  assert.deepStrictEqual(back.s, e.s);
  assert.deepStrictEqual(back.pool(), [2]);
  back.newDraw();
  assert.deepStrictEqual(back.pool(), [0, 1, 2]);
});

test('an ended draw opens again on a Revert', () => {
  const e = make();
  while (e.shake());
  assert.strictEqual(cur(e), null);
  e.revert(0, false);
  assert.deepStrictEqual(cur(e), { rank: 2, prize: 0 });
  assert.strictEqual(e.shake().participant, 0);
});

test('the blossom holds the last Shake\'s Winner until that Winner is reverted, also after saving', () => {
  const e = make();
  assert.strictEqual(e.inBlossom(), null);
  e.shake(); e.shake(); e.shake();
  e.revert(0, false);
  assert.strictEqual(e.inBlossom().participant, 2, 'an older Revert leaves it');
  e.revert(2, false);
  assert.strictEqual(e.inBlossom(), null);
  assert.strictEqual(load(e.serialize()).inBlossom(), null);
  e.shake();
  assert.strictEqual(e.inBlossom().participant, 0);
  e.revert(0, false);
  e.newDraw();
  e.shake();
  assert.strictEqual(e.inBlossom().participant, 0);
});

test('a damaged list of removed people is invalid', () => {
  [s => { s.removed = {}; }, s => { s.removed = [10]; }, s => { s.removed = ['1']; }, s => { s.removed = [5, 5]; },
    s => { s.removed = [s.winners[0].participant]; }, s => { s.blossomEmpty = 1; }
  ].forEach(edit => assert.strictEqual(load(saved(edit)), null, String(edit)));
  assert.deepStrictEqual(load(saved(s => { delete s.removed; delete s.blossomEmpty; })).s.removed, []);
});

/* ---------- results ---------- */
const R = require('../js/results.js');
const HEAD = ['Hạng', 'Giải', 'Họ tên', 'Phòng ban', 'Thời gian'];
const at = (h, m, s) => new Date(2026, 0, 5, h, m, s).getTime(); // local time
const results = (participants, winners) => R.csv({ participants, ranks: ranks(), winners }, HEAD);
const lines = (...rows) => rows.map(r => r + '\r\n').join('');

test('results: highest Rank first, then draw order, with local times and Vietnamese headings', () => {
  const people3 = [{ name: 'Đặng Thu Hà', id: 'Nhân sự' }, { name: 'An' }, { name: 'Bình' }];
  assert.strictEqual(results(people3, [
    { participant: 2, rank: 2, prize: 0, time: at(9, 5, 7) },
    { participant: 0, rank: 0, prize: 0, time: at(19, 0, 0) },
    { participant: 1, rank: 2, prize: 0, time: at(19, 1, 0) }
  ]), lines('Hạng\tGiải\tHọ tên\tPhòng ban\tThời gian',
    'Nhất\tTivi\tĐặng Thu Hà\tNhân sự\t"\t2026-01-05 19:00:00"',
    'Khuyến Khích\tPhiếu\tBình\t\t"\t2026-01-05 09:05:07"',
    'Khuyến Khích\tPhiếu\tAn\t\t"\t2026-01-05 19:01:00"'));
});

const cells = (name, id) => results([{ name, id }], [{ participant: 0, rank: 0, prize: 0, time: at(1, 2, 3) }])
  .split('Nhất\tTivi\t')[1].slice(0, -'\t"\t2026-01-05 01:02:03"\r\n'.length);

test('results: cells holding a separator, a quote or a line break are quoted, quotes doubled', () => {
  assert.strictEqual(cells('Nguyễn, An; Jr', 'a\tb'), '"Nguyễn, An; Jr"\t"a\tb"');
  assert.strictEqual(cells('Bình "Bo"', 'x\r\ny'), '"Bình ""Bo"""\t"x\r\ny"');
});

test('results: a cell Excel would run as a formula, or read as a number or date, gets a tab in front', () => {
  ['=1+1', '+84 912', '-An', '@SUM(A1)', '\t=1', '\r=1'].forEach(v => assert.strictEqual(cells(v, v), '"\t' + v + '"\t"\t' + v + '"', v));
  assert.strictEqual(cells('=HYPERLINK("x")'), '"\t=HYPERLINK(""x"")"\t');
  ['0142', '123456789012345', '3-5'].forEach(id => assert.strictEqual(cells('An', id), 'An\t"\t' + id + '"'));
  assert.strictEqual(cells('An-Bình', 'NV0142'), 'An-Bình\tNV0142');
});

test('results: the file is UTF-16 with a byte order mark, which Excel splits into columns in any region', () => {
  const bytes = Buffer.from(R.encode('Đỗ\t😀\r\n'));
  assert.deepStrictEqual([...bytes.subarray(0, 2)], [0xff, 0xfe]);
  assert.strictEqual(bytes.subarray(2).toString('utf16le'), 'Đỗ\t😀\r\n');
});

test('the highest Rank is the first one listed that has prizes', () => {
  assert.strictEqual(make().highestRank(), 0);
  const e = make({ ranks: [{ name: 'Trống', prizes: [] }].concat(ranks()) });
  assert.strictEqual(e.highestRank(), 1);
  e.shake(); e.shake(); e.shake(); e.shake(); e.shake(); e.shake();
  assert.strictEqual(e.highestRank(), 1, 'it stays the highest once its prizes are gone');
});

test('the Shaking Time is 3 and animation is on until the host changes them, locked or not', () => {
  const e = make();
  assert.deepStrictEqual([e.s.shakingSeconds, e.s.animate], [3, true]);
  e.shake();
  e.setShakingSeconds(15);
  e.setAnimate(false);
  assert.deepStrictEqual([e.s.shakingSeconds, e.s.animate], [15, false]);
  assert.strictEqual(e.s.winners.length, 1);
});

test('a Shaking Time that is not a whole number from 1 to 15 becomes 3', () => {
  const e = make();
  for (const good of [1, 15]) { e.setShakingSeconds(good); assert.strictEqual(e.s.shakingSeconds, good); }
  for (const bad of [0, 16, 2.5, -1, '5', null, undefined, NaN]) {
    e.setShakingSeconds(9);
    e.setShakingSeconds(bad);
    assert.strictEqual(e.s.shakingSeconds, 3, String(bad));
  }
});

test('the settings are saved with the Draw, and a bad saved one is replaced without losing the Draw', () => {
  const e = make();
  e.shake();
  e.setShakingSeconds(7);
  e.setAnimate(false);
  const back = Engine.load(e.serialize());
  assert.deepStrictEqual([back.s.shakingSeconds, back.s.animate], [7, false]);
  const record = JSON.parse(e.serialize());
  record.state.shakingSeconds = 99;
  record.state.animate = 'no';
  const mended = Engine.load(JSON.stringify(record));
  assert.deepStrictEqual([mended.s.shakingSeconds, mended.s.animate, mended.s.winners.length], [3, true, 1]);
  delete record.state.shakingSeconds;
  delete record.state.animate;
  const old = Engine.load(JSON.stringify(record));
  assert.deepStrictEqual([old.s.shakingSeconds, old.s.animate], [3, true]);
});

test('New draw keeps the Shaking Time and the animation switch', () => {
  const e = make();
  e.setShakingSeconds(12);
  e.setAnimate(false);
  e.shake();
  e.newDraw();
  assert.deepStrictEqual([e.s.shakingSeconds, e.s.animate, e.s.winners.length], [12, false, 0]);
});

const SetupFile = require('../js/setupfile.js');

const setup = () => ({
  shakingSeconds: 7,
  participants: [{ name: 'Nguyễn Văn An', id: 'Bếp' }, { name: 'Lê Văn Hùng' }, { name: 'Lê Văn Hùng' }],
  ranks: [{ name: 'Giải Nhất', prizes: [{ name: 'Tivi 55 inch', quantity: 1 }, { name: 'Nồi', quantity: 999 }] }, { name: 'Giải Nhì', prizes: [] }]
});

test('a setup file holds the Shaking Time, Participants and Ranks, and nothing of the Draw', () => {
  const e = make(setup());
  e.setShakingSeconds(7);
  e.setAnimate(false);
  e.shake();
  const text = SetupFile.write(e.s);
  assert.deepStrictEqual(JSON.parse(text), setup());
  assert.deepStrictEqual(SetupFile.read(text), setup());
});

test('reading ignores unknown keys and a byte order mark, and tidies names as a pasted list does', () => {
  const data = { shakingSeconds: 5, animate: false, lang: 'en', participants: [{ name: '  Le\u0302   Va\u0306n\tAn ', id: '  ', age: 3 }, { name: 'B', id: ' Kho ' }],
    ranks: [{ name: 'R', colour: 'x', prizes: [{ name: 'p', quantity: 2, picture: 'y' }] }] };
  assert.deepStrictEqual(SetupFile.read('\uFEFF' + JSON.stringify(data)), { shakingSeconds: 5,
    participants: [{ name: 'Lê Văn An' }, { name: 'B', id: 'Kho' }], ranks: [{ name: 'R', prizes: [{ name: 'p', quantity: 2 }] }] });
});

test('lists saved half finished load', () => {
  const data = { shakingSeconds: 3, participants: [], ranks: [{ name: 'R', prizes: [] }] };
  assert.deepStrictEqual(SetupFile.read(JSON.stringify(data)), data);
});

test('a missing or invalid Shaking Time in a file gives 3', () => {
  for (const bad of [undefined, 0, 16, 2.5, '7', null]) {
    const data = Object.assign(setup(), { shakingSeconds: bad });
    assert.strictEqual(SetupFile.read(JSON.stringify(data)).shakingSeconds, 3, String(bad));
  }
});

test('an unreadable or invalid file is refused', () => {
  const bad = (change) => { const d = setup(); change(d); return JSON.stringify(d); };
  const files = ['', 'not json', '{', 'null', '[]', '3', '"x"', '{}',
    bad(d => delete d.participants), bad(d => delete d.ranks), bad(d => { d.participants = {}; }), bad(d => { d.ranks = 'x'; }),
    bad(d => { d.participants.push(null); }), bad(d => { d.participants.push('An'); }), bad(d => { d.participants.push({}); }),
    bad(d => { d.participants.push({ name: ' ' }); }), bad(d => { d.participants.push({ name: 5 }); }), bad(d => { d.participants.push({ name: 'A', id: 5 }); }),
    bad(d => { d.ranks.push(null); }), bad(d => { d.ranks[0].name = ' '; }), bad(d => { delete d.ranks[0].name; }),
    bad(d => { delete d.ranks[0].prizes; }), bad(d => { d.ranks[0].prizes = {}; }), bad(d => { d.ranks[0].prizes.push(null); }),
    bad(d => { d.ranks[0].prizes[0].name = ''; })]
    .concat([undefined, 0, 1000, 1.5, -1, '3', null].map(q => bad(d => { d.ranks[0].prizes[0].quantity = q; })));
  for (const text of files) assert.strictEqual(SetupFile.read(text), null, text);
});

test('no file is written while a name is empty or a quantity is not finished, since it could not be loaded', () => {
  const half = [r => { r[0].name = ' '; }, r => { r[0].prizes[0].name = ''; }, r => { r[0].prizes[0].quantity = ''; }, r => { r[0].prizes[0].quantity = '1000'; }];
  for (const change of half) {
    const d = setup();
    change(d.ranks);
    assert.strictEqual(SetupFile.write(make(d).s), null);
  }
});

test('1,000 Participants keep their order through a setup file', () => {
  const list = Array.from({ length: 1000 }, (_, i) => ({ name: 'Người ' + (i * 7919 % 1000), id: 'NV' + i }));
  assert.deepStrictEqual(SetupFile.read(SetupFile.write(make({ participants: list }).s)).participants, list);
});

const Prizes = require('../js/prizes.js');
const rank = (name, ...prizes) => ({ name, prizes: prizes.map(([name, quantity]) => ({ name, quantity })) });
// the example of the spec
const example = [rank('Giải Nhất', ['Tivi 55 inch', 1]), rank('Giải Nhì', ['Xe đạp', 2], ['Nồi chiên không dầu', 3])];
const exampleRows = [['Giải Nhất', 'Tivi 55 inch', '1'], ['Giải Nhì', 'Xe đạp', '2'], ['', 'Nồi chiên không dầu', '3']];
const joined = (rows, d) => rows.map(r => r.join(d)).join('\r\n');
// the same rows as pasted text and as .csv with each separator
const reads = (rows, expected) => {
  assert.deepStrictEqual(Prizes.read(joined(rows, '\t')), expected);
  for (const d of [',', ';', '\t']) assert.deepStrictEqual(Prizes.read(joined(rows, d), 'csv'), expected, 'csv ' + JSON.stringify(d));
};

test('a prize list gives its Ranks, highest first, and an empty rank cell means the Rank above', () => {
  reads(exampleRows, example);
});

test('a row with a Rank and nothing else starts it without a Prize', () => {
  reads([['Giải Nhất', '', ''], ['', 'Tivi', '1'], ['Giải Nhì', '', ''], ['Giải Ba', 'Nồi', '2']],
    [rank('Giải Nhất', ['Tivi', 1]), rank('Giải Nhì'), rank('Giải Ba', ['Nồi', 2])]);
});

test('rows naming the same Rank go together, in any case, keeping the first spelling and the order of the list', () => {
  reads([['Giải Nhất', 'Tivi', '1'], ['Giải Nhì', 'Nồi', '1'], ['GIẢI NHẤT', 'Loa', '1'], ['', 'Quạt', '1']],
    [rank('Giải Nhất', ['Tivi', 1], ['Loa', 1], ['Quạt', 1]), rank('Giải Nhì', ['Nồi', 1])]);
});

test('Prizes listed before any Rank go into a first Rank with no name', () => {
  reads([['', 'Tivi', '1'], ['', 'Loa', '2'], ['Giải Nhì', 'Nồi', '1']],
    [rank('', ['Tivi', 1], ['Loa', 2]), rank('Giải Nhì', ['Nồi', 1])]);
});

test('a first row of headings is skipped, in any case or composition, and only that one', () => {
  for (const word of ['Hạng giải', 'HẠNG', 'Tên hạng'.normalize('NFD'), 'rank', 'Rank Name']) {
    reads([['', '', ''], [word, 'Giải', 'Số lượng'], ...exampleRows], example);
  }
  reads([['Hạng', 'Giải', 'Số lượng'], ['Rank', 'Tivi', '1']], [rank('Rank', ['Tivi', 1])]);
  reads([['Rank A', 'Tivi', '1']], [rank('Rank A', ['Tivi', 1])]);
  reads([['A', 'Tivi', '1'], ['Rank', 'Loa', '1']], [rank('A', ['Tivi', 1]), rank('Rank', ['Loa', 1])]);
});

test('columns after the third are cut first, so a row with text only there is blank', () => {
  reads([['', '', '', 'Danh sách'], ['Hạng', 'Giải', 'SL', 'Ghi chú'], ['A', 'Tivi', '1', 'x'], ['', '', '', 'y']],
    [rank('A', ['Tivi', 1])]);
});

test('a missing name or a bad quantity still gives a Prize, the quantity as written and never taken as 1', () => {
  reads([['A', 'a', ''], ['', 'b', '0'], ['', 'c', '1000'], ['', 'd', '1.5'], ['', 'e', 'ba'], ['', '', '2']],
    [rank('A', ['a', ''], ['b', '0'], ['c', '1000'], ['d', '1.5'], ['e', 'ba'], ['', 2])]);
  assert.deepStrictEqual(Prizes.read('A\tTivi'), [rank('A', ['Tivi', ''])]);
});

test('quoted cells, extra spaces and decomposed letters read the same', () => {
  assert.deepStrictEqual(Prizes.read(' Giải   Nhì \t"Xe ""đạp"""\t 2 \nGIẢI NHÌ\t"Nồi\nchiên"\t3'.normalize('NFD')),
    [rank('Giải Nhì', ['Xe "đạp"', 2], ['Nồi chiên', 3])]);
  assert.deepStrictEqual(Prizes.read('\uFEFF"Nhất","Tivi, 55 inch, đen","1"', 'csv'), [rank('Nhất', ['Tivi, 55 inch, đen', 1])]);
});

test('a comma inside a pasted name stays part of the name', () => {
  assert.deepStrictEqual(Prizes.read('Nhất\tNồi, chảo\t1'), [rank('Nhất', ['Nồi, chảo', 1])]);
});

test('a list without any Prize gives nothing', () => {
  for (const text of ['', ' \n\t\t\n', 'Hạng giải\tGiải\tSố lượng', 'Giải Nhất\nGiải Nhì', '\t\t\tghi chú']) {
    assert.strictEqual(Prizes.read(text), null, JSON.stringify(text));
    assert.strictEqual(Prizes.read(text, 'csv'), null, JSON.stringify(text));
  }
});

test('a list with mistakes replaces the Ranks, and is saved and loaded without loss', () => {
  const list = Prizes.read('\tTivi\nNhất\t\t0\nNhì\tLoa\t1000\nBa\tQuạt\t1.5\n\tNồi\tba\nTư');
  const e = make();
  assert.strictEqual(e.setRanks(list), true);
  assert.deepStrictEqual(e.s.ranks, list);
  assert.deepStrictEqual(load(e.serialize()).s, e.s);
});

test('Prizes of the same name in one Rank are repeated, whatever their quantity, case, spaces or composition', () => {
  const xe = 'Xe đạp';
  for (const other of [xe, 'XE ĐẠP', '  Xe   đạp ', xe.normalize('NFD')]) {
    const list = [rank(' Giải  Nhì ', [' Xe  đạp', 1], ['Loa', 1], [other, 5])];
    assert.deepStrictEqual(Prizes.repeated(list), [{ rank: 'Giải Nhì', prize: xe }], JSON.stringify(other));
  }
});

test('a repeated name is given once per Rank, in the order of the setup, and two Ranks are not compared', () => {
  const list = [
    rank('Nhất', ['Loa', 1], ['Quạt', 1], ['quạt', 2], ['Loa', 1], ['LOA', 1]),
    rank('', ['Xe', 1], ['Xe', 1]),
    rank('Nhì', ['Tivi', 1]),
    rank('Nhì', ['Tivi', 1])
  ];
  assert.deepStrictEqual(Prizes.repeated(list),
    [{ rank: 'Nhất', prize: 'Loa' }, { rank: 'Nhất', prize: 'Quạt' }, { rank: '', prize: 'Xe' }]);
});

test('Prizes without a name are not compared, and Ranks with nothing twice give nothing', () => {
  assert.deepStrictEqual(Prizes.repeated([rank('Nhất', ['', 1], ['', 1], ['  ', 2], ['Loa', 1]), rank('Nhì', ['Loa', 1])]), []);
  assert.deepStrictEqual(Prizes.repeated([rank('Nhất')]), []);
  assert.deepStrictEqual(Prizes.repeated([]), []);
});

test('a repeated row of a list is kept as two Prizes with their own quantities, and named', () => {
  const list = Prizes.read('Nhì\tXe đạp\t2\n\txe đạp\t3');
  assert.deepStrictEqual(list, [rank('Nhì', ['Xe đạp', 2], ['xe đạp', 3])]);
  assert.deepStrictEqual(Prizes.repeated(list), [{ rank: 'Nhì', prize: 'Xe đạp' }]);
});

console.log('\n' + n + ' tests passed');
