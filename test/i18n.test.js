'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('../i18n.js');
const fs = require('node:fs');
const path = require('node:path');

const langs = Object.keys(I.LANGS);
const placeholders = (v) => [...new Set((JSON.stringify(v).match(/\{\w+\}/g) || []).filter((p) => p !== '{n}'))].sort();

test('every language has every key, with the same placeholders', () => {
  const en = I.STRINGS.en;
  for (const lang of langs) {
    for (const key of Object.keys(en)) {
      assert.ok(I.STRINGS[lang][key] != null, `${lang} is missing ${key}`);
      assert.deepEqual(placeholders(I.STRINGS[lang][key]), placeholders(en[key]), `${lang}.${key} placeholders`);
    }
    for (const key of Object.keys(I.STRINGS[lang])) assert.ok(en[key] != null, `${lang} has an extra key ${key}`);
  }
});

test('every key used in the page and the app exists', () => {
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const keys = new Set();
  for (const m of html.matchAll(/data-i18n(?:-aria|-ph)?="(\w+)"/g)) keys.add(m[1]);
  for (const m of js.matchAll(/\bt\('(\w+)'/g)) keys.add(m[1]);
  for (const c of ['produce', 'meat', 'dairy', 'bakery', 'pantry', 'spices', 'frozen', 'drinks', 'other', 'extra']) keys.add('cat_' + c);
  for (const s of ['breakfast', 'lunch', 'dinner']) keys.add(s);
  for (const k of keys) if (!k.endsWith('_')) assert.ok(I.STRINGS.en[k] != null, `missing key ${k}`);
});

test('plural forms', () => {
  const en = I.translator('en');
  assert.equal(en('recipesN', { n: 1 }), '1 recipe');
  assert.equal(en('recipesN', { n: 4 }), '4 recipes');
  const fr = I.translator('fr');
  assert.equal(fr('mealsPlanned', { n: 0 }), '0 repas prévu');
  assert.equal(fr('mealsPlanned', { n: 3 }), '3 repas prévus');
  const ar = I.translator('ar');
  assert.equal(ar('recipesN', { n: 0 }), 'لا وصفات');
  assert.equal(ar('recipesN', { n: 1 }), 'وصفة واحدة');
  assert.equal(ar('recipesN', { n: 2 }), 'وصفتان');
  assert.equal(ar('recipesN', { n: 5 }), '5 وصفات');
  assert.equal(ar('recipesN', { n: 11 }), '11 وصفة');
  assert.equal(ar('recipesN', { n: 100 }), '100 وصفة');
});

test('unit words follow the amount', () => {
  assert.equal(I.unitLabel('en', 'cup', 1), 'cup');
  assert.equal(I.unitLabel('en', 'cup', 1.5), 'cups');
  assert.equal(I.unitLabel('en', 'cup', 0.5), 'cup');
  assert.equal(I.unitLabel('en', 'g', 300), 'g');
  assert.equal(I.unitLabel('fr', 'tbsp', 2), 'c. à soupe');
  assert.equal(I.unitLabel('fr', 'clove', 3), 'gousses');
  assert.equal(I.unitLabel('ar', 'tbsp', 2), 'ملعقتان كبيرتان');
  assert.equal(I.unitLabel('ar', 'tbsp', 3), 'ملاعق كبيرة');
  assert.equal(I.unitLabel('ar', 'tbsp', 1.5), 'ملعقة كبيرة');
  assert.equal(I.unitLabel('ar', 'g', 200), 'غ');
  assert.equal(I.unitLabel('en', '', 2), '');
});

test('placeholders are filled and unknown keys fall back', () => {
  const fr = I.translator('fr');
  assert.equal(fr('stepOf', { n: 2, total: 5 }), 'Étape 2 sur 5');
  assert.equal(fr('nope'), 'nope');
  assert.equal(I.detect(['ar-DZ', 'fr']), 'ar');
  assert.equal(I.detect(['de-DE', 'fr-FR']), 'fr');
  assert.equal(I.detect([]), 'en');
});
