'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const Seeds = require('../seeds.js');

const p = (s) => C.parseIngredient(s);
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test('reads amounts, units and names in English', () => {
  assert.deepEqual(p('2 eggs'), { raw: '2 eggs', qty: 2, unit: '', name: 'eggs', note: '' });
  assert.equal(p('200g flour').unit, 'g');
  assert.equal(p('200g flour').name, 'flour');
  assert.equal(p('1/2 cup milk').qty, 0.5);
  assert.equal(p('1 1/2 tbsp olive oil').qty, 1.5);
  assert.equal(p('1½ cups water').qty, 1.5);
  assert.equal(p('1½ cups water').unit, 'cup');
  assert.equal(p('2 cloves garlic, minced').unit, 'clove');
  assert.equal(p('2 cloves garlic, minced').note, 'minced');
  assert.equal(p('1 can (400 g) chickpeas').note, '400 g');
  assert.equal(p('1 can (400 g) chickpeas').name, 'chickpeas');
  assert.equal(p('an onion').qty, 1);
  assert.equal(p('- 3 carrots').qty, 3);
});

test('reads French and Arabic lines', () => {
  const f = p('200 g de farine');
  assert.equal(f.qty, 200); assert.equal(f.unit, 'g'); assert.equal(f.name, 'farine');
  assert.equal(p('2,5 kg pommes de terre').qty, 2.5);
  assert.equal(p("3 gousses d'ail").unit, 'clove');
  assert.equal(p("3 gousses d'ail").name, 'ail');
  assert.equal(p("2 c. à soupe d’huile d’olive").unit, 'tbsp');
  assert.equal(p('4 c.à.s sucre').unit, 'tbsp');
  assert.equal(p('1 c. à café de cumin').unit, 'tsp');
  const a = p('٢ ملعقة كبيرة زيت زيتون');
  assert.equal(a.qty, 2); assert.equal(a.unit, 'tbsp'); assert.equal(a.name, 'زيت زيتون');
  assert.equal(p('500 غ لحم غنم').unit, 'g');
  assert.equal(p('1 لتر ماء').unit, 'l');
});

test('a single-letter unit never eats the start of a word', () => {
  assert.equal(p('2 ليمون').unit, '');
  assert.equal(p('2 ليمون').name, 'ليمون');
  assert.equal(p('1 lemon').unit, '');
  assert.equal(p('2 garlic bulbs').unit, '');
  assert.equal(p('3 large eggs').name, 'large eggs');
});

test('ranges take the larger amount, and "to taste" has none', () => {
  assert.equal(p('2-3 tomatoes, diced').qty, 3);
  assert.equal(p('2 to 3 tomatoes').qty, 3);
  assert.equal(p('2 à 3 tomates').qty, 3);
  const s = p('salt to taste');
  assert.equal(s.qty, null); assert.equal(s.name, 'salt'); assert.equal(s.note, 'to taste');
  assert.equal(p('ملح حسب الذوق').name, 'ملح');
  assert.equal(p('a pinch of salt').unit, 'pinch');
  assert.equal(p('a pinch of salt').qty, 1);
});

test('odd input stays readable', () => {
  assert.equal(p('').name, '');
  assert.equal(p('   ').name, '');
  assert.equal(p('200 g').name, '200 g');
  assert.equal(p('200 g').qty, null);
  assert.equal(p('1/0 cup sugar').qty, null);
  assert.equal(p(null).raw, '');
});

test('headings and blank lines in an ingredient list', () => {
  const rows = C.ingredientRows('# Sauce\n2 tomatoes\n\n# Pasta\n200 g spaghetti');
  assert.equal(rows.length, 4);
  assert.equal(rows[0].heading, 'Sauce');
  assert.equal(rows[3].unit, 'g');
  assert.deepEqual(C.parseLines('Step one\n\n  Step two  \n# not a step'), ['Step one', 'Step two']);
});

test('names match across plurals, accents and Arabic spellings', () => {
  assert.equal(C.nameKey('Tomatoes'), C.nameKey('tomato'));
  assert.equal(C.nameKey('eggs'), C.nameKey('Egg'));
  assert.equal(C.nameKey('cherries'), C.nameKey('cherry'));
  assert.equal(C.nameKey('pommes de terre'), C.nameKey('pomme de terre'));
  assert.equal(C.nameKey('Œufs'), C.nameKey('oeuf'));
  assert.equal(C.nameKey('crème'), C.nameKey('creme'));
  assert.equal(C.nameKey('بصلة'), C.nameKey('بصل'));
  assert.equal(C.nameKey('البصل'), C.nameKey('بصل'));
  assert.equal(C.nameKey('بيضات'), C.nameKey('بيض'));
  assert.equal(C.nameKey('huile d’olive'), C.nameKey("huile d'olive"));
  assert.notEqual(C.nameKey('glass'), C.nameKey('glas'));
});

test('ingredients land in the right aisle', () => {
  const cases = {
    tomatoes: 'produce', 'red pepper': 'produce', 'black pepper': 'spices', 'salt and black pepper': 'spices',
    'chicken breast': 'meat', 'chicken stock': 'pantry', 'bouillon de poulet': 'pantry', 'pois chiches': 'pantry',
    œufs: 'dairy', 'olive oil': 'pantry', 'ras el hanout': 'spices', 'فلفل أحمر حلو': 'spices', 'فلفل أحمر': 'produce',
    'عدس أحمر': 'pantry', 'كزبرة': 'produce', baguette: 'bakery', 'frozen peas': 'frozen', 'orange juice': 'drinks', 'dish soap': 'other'
  };
  for (const [name, cat] of Object.entries(cases)) assert.equal(C.categorize(name), cat, name);
});

test('numbers read the way a cook writes them', () => {
  assert.equal(C.formatQty(1.5, 'cup'), '1½');
  assert.equal(C.formatQty(0.25, 'tsp'), '¼');
  assert.equal(C.formatQty(2 / 3, 'cup'), '⅔');
  assert.equal(C.formatQty(1.8, 'cup'), '1¾');
  assert.equal(C.formatQty(0.98, ''), '1');
  assert.equal(C.formatQty(3, ''), '3');
  assert.equal(C.formatQty(333.3, 'g'), '335');
  assert.equal(C.formatQty(12.4, 'g'), '12');
  assert.equal(C.formatQty(2.5, 'g'), '2.5');
  assert.equal(C.formatQty(1.25, 'kg'), '1.25');
  assert.equal(C.formatQty(1.25, 'kg', 'fr-FR'), '1,25');
  assert.equal(C.formatQty(null, 'g'), '');
});

test('scaling a recipe line, with metric conversion', () => {
  const row = p('200 g flour');
  assert.equal(C.scaleRow(row, 2).qty, 400);
  const big = C.scaleRow(p('600 g flour'), 2);
  assert.equal(big.unit, 'kg'); close(big.qty, 1.2);
  const cup = C.scaleRow(p('1 cup milk'), 1, true);
  assert.equal(cup.unit, 'ml'); close(cup.qty, 240);
  const spoon = C.scaleRow(p('1 tbsp oil'), 2, true);
  assert.equal(spoon.unit, 'tbsp'); assert.equal(spoon.qty, 2);
  const lb = C.scaleRow(p('1 lb beef'), 1, true);
  assert.equal(lb.unit, 'g');
  const none = C.scaleRow(p('salt to taste'), 3);
  assert.equal(none.qty, null);
  assert.equal(C.scaleRow({ heading: 'Sauce' }, 2).heading, 'Sauce');
});

test('weeks start on the day you choose', () => {
  const thu = new Date(2026, 11, 17);
  assert.equal(C.dateKey(C.weekStart(thu, 1)), '2026-12-14');
  assert.equal(C.dateKey(C.weekStart(thu, 6)), '2026-12-12');
  assert.equal(C.dateKey(C.weekStart(thu, 0)), '2026-12-13');
  assert.equal(C.dateKey(C.weekStart(new Date(2026, 11, 14), 1)), '2026-12-14');
  const days = C.weekDays(new Date(2026, 11, 28));
  assert.equal(C.dateKey(days[6]), '2027-01-03');
  assert.equal(C.dateKey(C.parseKey('2027-03-29')), '2027-03-29');
});

const recipes = [
  { id: 'a', name: 'Soup', servings: 4, ingredients: '1 onion\n200 g lentils\n1 tbsp oil\n1 l water\nsalt' },
  { id: 'b', name: 'Salad', servings: 2, ingredients: '2 onions, sliced\n100 g lentils\n2 tbsp oil\n1 tsp oil\nsalt to taste\n# Dressing\n1 lemon' }
];
const start = new Date(2026, 11, 14);

test('the shopping list adds up the week', () => {
  const plan = {
    '2026-12-14': { lunch: { r: 'a', s: 4 }, dinner: { r: 'b', s: 4 } },
    '2026-12-16': { dinner: { r: 'a', s: 8 } },
    '2026-12-21': { dinner: { r: 'a', s: 4 } }, // next week: left out
    '2026-12-15': { lunch: { t: 'Eating out' } }
  };
  const items = C.buildShopping(plan, recipes, start, ['lunch', 'dinner']);
  const by = Object.fromEntries(items.map((i) => [i.name, i]));
  assert.equal(by.onions.qty, 1 + 4 + 2); // soup 1, salad x2 = 4, soup x2 = 2
  assert.equal(by.lentils.qty, 200 + 200 + 400);
  assert.equal(by.lentils.unit, 'g');
  assert.equal(by.oil.unit, 'tbsp'); // 15 + 60 + 10 + 30 ml, under half a cup
  close(by.oil.qty, 115 / 15);
  assert.equal(by.salt.qty, null);
  assert.equal(by.lemon.qty, 2);
  assert.ok(!items.some((i) => /water/.test(i.name)), 'tap water stays off the list');
  assert.deepEqual(by.onions.recipes, ['Soup', 'Salad']);
});

test('big amounts switch to kilos and litres, counts round up', () => {
  const plan = { '2026-12-14': { dinner: { r: 'a', s: 24 } } };
  const items = C.buildShopping(plan, recipes, start, ['dinner']);
  const lentils = items.find((i) => i.name === 'lentils');
  assert.equal(lentils.unit, 'kg'); close(lentils.qty, 1.2);
  const half = C.buildShopping({ '2026-12-14': { dinner: { r: 'a', s: 2 } } }, recipes, start, ['dinner']);
  assert.equal(half.find((i) => i.name === 'onion').qty, 1);
});

test('mixed units of the same kind merge, other kinds stay apart', () => {
  const rs = [{ id: 'x', name: 'X', servings: 1, ingredients: '1 kg tomatoes\n500 g tomatoes\n3 tomatoes\n1 cup milk\n250 ml milk' }];
  const items = C.buildShopping({ '2026-12-14': { lunch: { r: 'x', s: 1 } } }, rs, start, ['lunch']);
  const tomatoes = items.filter((i) => C.nameKey(i.name) === 'tomato');
  assert.equal(tomatoes.length, 2);
  const kg = tomatoes.find((i) => i.unit === 'kg');
  close(kg.qty, 1.5);
  const milk = items.find((i) => i.name === 'milk');
  assert.equal(milk.unit, 'ml'); close(milk.qty, 490);
});

test('a recipe that is gone, or a slot that is hidden, adds nothing', () => {
  const plan = { '2026-12-14': { lunch: { r: 'gone', s: 2 }, breakfast: { r: 'a', s: 4 } } };
  assert.deepEqual(C.buildShopping(plan, recipes, start, ['lunch', 'dinner']), []);
  assert.equal(C.buildShopping(plan, recipes, start, C.SLOTS).length, 4);
});

test('shopping groups follow the aisle order', () => {
  const groups = C.groupByCategory([{ category: 'spices' }, { category: 'produce' }, { category: 'spices' }]);
  assert.deepEqual(groups.map((g) => g.category), ['produce', 'spices']);
  assert.equal(groups[1].items.length, 2);
});

test('filling the gaps spreads recipes out and keeps what is planned', () => {
  let i = 0;
  const rand = () => (i++ % 7) / 7;
  const plan = { '2026-12-14': { lunch: { t: 'Out' } } };
  const res = C.suggestFill(plan, recipes, start, ['lunch', 'dinner'], 3, rand);
  assert.equal(res.added, 13);
  assert.deepEqual(res.plan['2026-12-14'].lunch, { t: 'Out' });
  const counts = {};
  C.planEntriesForWeek(res.plan, start, ['lunch', 'dinner']).forEach((e) => { if (e.entry.r) counts[e.entry.r] = (counts[e.entry.r] || 0) + 1; });
  assert.ok(Math.abs(counts.a - counts.b) <= 1);
  assert.equal(res.plan['2026-12-20'].dinner.s, 3);
  assert.equal(plan['2026-12-14'].dinner, undefined, 'the old plan is not changed');
  assert.equal(C.suggestFill(res.plan, recipes, start, ['lunch', 'dinner'], 3).added, 0);
  assert.equal(C.suggestFill({}, [], start, ['lunch'], 2).added, 0);
});

test('backups are checked before they are used', () => {
  const d = C.sanitizeData({
    recipes: [
      { id: 'r1', name: '  Soup ', servings: 999, time: -5, emoji: '💣', tags: ['a', 7, ' b '], ingredients: 5 },
      { id: 'r1', name: 'Duplicate' },
      { name: 'No id' },
      'nope'
    ],
    plan: {
      '2026-12-14': { lunch: { r: 'r1', s: 0 }, dinner: { r: 'missing' }, breakfast: { t: '  Out ' }, brunch: { t: 'x' } },
      'not-a-date': { lunch: { t: 'x' } },
      '2026-12-15': { lunch: {} }
    },
    shop: { '2026-12-14': { checked: { 'onion|count': true, bad: 'yes' }, extras: [{ text: ' Soap ' }, { text: '' }, null] }, junk: 1 },
    settings: { weekStart: 3, breakfast: 'yes', servings: 0, metric: true }
  });
  assert.equal(d.recipes.length, 1);
  const r = d.recipes[0];
  assert.equal(r.name, 'Soup'); assert.equal(r.servings, 48); assert.equal(r.time, 0); assert.equal(r.emoji, C.EMOJI[0]);
  assert.deepEqual(r.tags, ['a', 'b']); assert.equal(r.ingredients, '');
  assert.deepEqual(d.plan, { '2026-12-14': { lunch: { r: 'r1', s: 1 }, breakfast: { t: 'Out' } } });
  assert.deepEqual(d.shop['2026-12-14'].checked, { 'onion|count': true });
  assert.equal(d.shop['2026-12-14'].extras.length, 1);
  assert.equal(d.shop['2026-12-14'].extras[0].text, 'Soap');
  assert.equal(d.shop.junk, undefined);
  assert.deepEqual(d.settings, { weekStart: 1, breakfast: false, servings: 1, metric: true });
  assert.deepEqual(C.sanitizeData(null), { version: 1, recipes: [], plan: {}, shop: {}, settings: C.DEFAULT_SETTINGS });
});

test('sample recipes are valid in every language and every line is understood', () => {
  for (const lang of ['en', 'fr', 'ar']) {
    const rs = Seeds.samples(lang);
    assert.equal(rs.length, 6);
    rs.forEach((r) => {
      assert.deepEqual(C.sanitizeRecipe(r), r, `${lang} ${r.id}`);
      C.ingredientRows(r.ingredients).forEach((row) => {
        assert.ok(row.name && row.name.length < 40, `${lang} ${r.id}: "${row.raw}"`);
        assert.ok(!/^\d/.test(row.name), `${lang} ${r.id}: amount left in name "${row.raw}"`);
      });
      assert.ok(C.parseLines(r.steps).length >= 3);
    });
    const plan = {};
    C.weekDays(start).forEach((d, i) => { plan[C.dateKey(d)] = { lunch: { r: rs[i % 6].id, s: 4 }, dinner: { r: rs[(i + 3) % 6].id, s: 2 } }; });
    const items = C.buildShopping(plan, rs, start, ['lunch', 'dinner']);
    assert.ok(items.length > 25, `${lang}: ${items.length} items`);
    const other = items.filter((i) => i.category === 'other').map((i) => i.name);
    assert.ok(other.length <= 2, `${lang}: too many uncategorised: ${other.join(', ')}`);
  }
});
