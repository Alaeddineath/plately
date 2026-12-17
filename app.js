/* Plately app: wires the page to the core functions. */
(function () {
  'use strict';

  var C = window.PlatelyCore;
  var I = window.PlatelyI18n;
  var Seeds = window.PlatelySeeds;

  var DATA_KEY = 'plately.v1.data';
  var PREFS_KEY = 'plately.v1.prefs';

  /* ---------- State ---------- */

  var store = (function () {
    try { localStorage.setItem('plately.test', '1'); localStorage.removeItem('plately.test'); return localStorage; } catch (e) { return null; }
  })();
  function load(key) { try { return JSON.parse(store && store.getItem(key) || 'null'); } catch (e) { return null; } }

  var firstRun = !load(DATA_KEY);
  var data = C.sanitizeData(load(DATA_KEY));
  var prefs = load(PREFS_KEY) || {};
  if (!I.STRINGS[prefs.lang]) prefs.lang = I.detect(navigator.languages || [navigator.language]);
  if (['plan', 'recipes', 'shop'].indexOf(prefs.view) < 0) prefs.view = 'plan';

  if (firstRun) data.recipes = Seeds.samples(prefs.lang).map(C.sanitizeRecipe).filter(Boolean);

  var t = I.translator(prefs.lang);
  var ui = { start: thisWeekStart(), tag: 'all', search: '', rv: null, pick: null, cook: null, editId: null, editEmoji: C.EMOJI[0] };

  function save() { if (store) try { store.setItem(DATA_KEY, JSON.stringify(data)); } catch (e) {} }
  function savePrefs() { if (store) try { store.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {} }
  function snapshot() { return JSON.parse(JSON.stringify(data)); }
  function restore(snap) { data = C.sanitizeData(snap); save(); renderAll(); }

  /* ---------- Helpers ---------- */

  var $ = function (id) { return document.getElementById(id); };
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'text') n.textContent = v;
      else if (k === 'class') n.className = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function icon(name) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#i-' + name);
    svg.appendChild(use);
    return svg;
  }
  function locale() { return I.LANGS[prefs.lang].locale; }
  function slots() { return data.settings.breakfast ? C.SLOTS : ['lunch', 'dinner']; }
  function thisWeekStart() { return C.weekStart(new Date(), data.settings.weekStart); }
  function recipeById(id) { for (var i = 0; i < data.recipes.length; i++) if (data.recipes[i].id === id) return data.recipes[i]; return null; }
  function hueOf(id) { var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return [18, 145, 32, 200, 340, 95, 265, 8, 175, 45][h % 10]; }
  function dayName(d, style) { return new Intl.DateTimeFormat(locale(), { weekday: style || 'long' }).format(d); }
  function dayDate(d) { return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short' }).format(d); }
  function longDay(d) { return new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long' }).format(d); }
  function rangeLabel(start) {
    var end = C.addDays(start, 6);
    var f = new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short' });
    return f.format(start) + ' – ' + f.format(end);
  }
  function sameDay(a, b) { return C.dateKey(a) === C.dateKey(b); }
  function qtyText(row) {
    if (row.qty == null) return '';
    var q = C.formatQty(row.qty, row.unit, locale());
    var u = row.unit ? I.unitLabel(prefs.lang, row.unit, row.qty) : '';
    return u ? q + ' ' + u : q;
  }

  /* ---------- Toast ---------- */

  var toastTimer = null;
  var toastUndo = null;
  function toast(text, undo) {
    $('toastText').textContent = text;
    toastUndo = undo || null;
    $('toastUndo').hidden = !undo;
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { $('toast').hidden = true; toastUndo = null; }, undo ? 6000 : 3000);
  }
  $('toastUndo').addEventListener('click', function () {
    if (toastUndo) toastUndo();
    toastUndo = null;
    $('toast').hidden = true;
  });

  /* ---------- Language and theme ---------- */

  function applyI18n() {
    t = I.translator(prefs.lang);
    var L = I.LANGS[prefs.lang];
    document.documentElement.lang = prefs.lang;
    document.documentElement.dir = L.dir;
    document.querySelectorAll('[data-i18n]').forEach(function (n) { n.textContent = t(n.dataset.i18n); });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (n) { n.setAttribute('aria-label', t(n.dataset.i18nAria)); n.title = t(n.dataset.i18nAria); });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (n) { n.placeholder = t(n.dataset.i18nPh); });
    var sel = $('langSelect');
    sel.textContent = '';
    Object.keys(I.LANGS).forEach(function (k) { sel.appendChild(el('option', { value: k, text: I.LANGS[k].name, selected: k === prefs.lang })); });
    var ws = $('sWeekStart');
    ws.textContent = '';
    [1, 6, 0].forEach(function (d) {
      var ref = C.addDays(new Date(2026, 0, 4), d); // Jan 4 2026 is a Sunday
      ws.appendChild(el('option', { value: String(d), text: dayName(ref), selected: d === data.settings.weekStart }));
    });
  }

  function currentTheme() {
    var set = document.documentElement.dataset.theme;
    if (set) return set;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function paintThemeIcon() {
    var use = $('themeBtn').querySelector('use');
    use.setAttribute('href', currentTheme() === 'dark' ? '#i-sun' : '#i-moon');
  }

  $('langSelect').addEventListener('change', function (e) { prefs.lang = e.target.value; savePrefs(); applyI18n(); renderAll(); });
  $('themeBtn').addEventListener('click', function () {
    prefs.theme = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = prefs.theme;
    savePrefs();
    paintThemeIcon();
  });

  /* ---------- Views ---------- */

  function showView(v) {
    prefs.view = v;
    savePrefs();
    document.querySelectorAll('.tab').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.view === v)); });
    ['plan', 'recipes', 'shop'].forEach(function (k) { $('view-' + k).hidden = k !== v; });
    render();
  }
  document.querySelectorAll('.tab').forEach(function (b) { b.addEventListener('click', function () { showView(b.dataset.view); }); });

  function render() {
    if (prefs.view === 'plan') renderPlan();
    if (prefs.view === 'recipes') renderRecipes();
    if (prefs.view === 'shop') renderShop();
    renderBadge();
  }
  function renderAll() { renderPlan(); renderRecipes(); renderShop(); renderBadge(); if (ui.rv && $('recipeDialog').open) renderRecipeView(); }

  /* ---------- Stepper ---------- */

  function stepper(host, value, min, max, onChange) {
    host.textContent = '';
    var out = el('output', { text: String(value), 'aria-live': 'polite' });
    function set(v) { value = Math.min(max, Math.max(min, v)); out.textContent = String(value); minus.disabled = value <= min; plus.disabled = value >= max; onChange(value); }
    var minus = el('button', { type: 'button', class: 'icon-btn sm', 'aria-label': t('fewer'), onclick: function () { set(value - 1); } }, [icon('minus')]);
    var plus = el('button', { type: 'button', class: 'icon-btn sm', 'aria-label': t('more'), onclick: function () { set(value + 1); } }, [icon('plus')]);
    minus.disabled = value <= min; plus.disabled = value >= max;
    host.appendChild(minus); host.appendChild(el('span', { class: 'stepper-val' }, [icon('user'), out])); host.appendChild(plus);
  }

  /* ---------- Plan ---------- */

  function countMeals(start) { return C.planEntriesForWeek(data.plan, start, slots()).length; }

  function renderPlan() {
    var start = ui.start;
    var current = sameDay(start, thisWeekStart());
    $('weekTitle').textContent = current ? t('thisWeek') : rangeLabel(start);
    var n = countMeals(start);
    $('weekSub').textContent = (current ? rangeLabel(start) + ' · ' : '') + t('mealsPlanned', { n: n });
    $('todayBtn').hidden = current;
    var hint = $('planHint');
    hint.hidden = n > 0 && data.recipes.length > 0;
    hint.textContent = data.recipes.length ? t('planHint') : t('needRecipes');

    var grid = $('weekGrid');
    grid.textContent = '';
    var today = new Date();
    C.weekDays(start).forEach(function (d) {
      var key = C.dateKey(d);
      var isToday = sameDay(d, today);
      var day = el('article', { class: 'day' + (isToday ? ' today' : '') + (d < C.addDays(today, -1) && !isToday ? ' past' : '') });
      day.appendChild(el('header', { class: 'day-head' }, [
        el('span', { class: 'day-name', text: dayName(d) }),
        el('span', { class: 'day-date', text: dayDate(d) }),
        isToday ? el('span', { class: 'pill', text: t('today') }) : null
      ]));
      slots().forEach(function (slot) {
        var entry = data.plan[key] && data.plan[key][slot];
        var cell = el('div', { class: 'slot', 'data-date': key, 'data-slot': slot });
        cell.appendChild(el('span', { class: 'slot-label', text: t(slot) }));
        if (entry) cell.appendChild(mealChip(key, slot, entry));
        else cell.appendChild(el('button', { class: 'add-slot', 'aria-label': t('addMeal', { meal: t(slot).toLowerCase() }) + ', ' + longDay(d), onclick: function () { openPick(key, slot); } }, [icon('plus')]));
        cell.addEventListener('dragover', function (e) { e.preventDefault(); cell.classList.add('drop'); });
        cell.addEventListener('dragleave', function () { cell.classList.remove('drop'); });
        cell.addEventListener('drop', function (e) {
          e.preventDefault();
          cell.classList.remove('drop');
          var from = (e.dataTransfer.getData('text/plain') || '').split('|');
          if (from.length === 2) moveMeal(from[0], from[1], key, slot);
        });
        day.appendChild(cell);
      });
      grid.appendChild(day);
    });
  }

  function mealChip(key, slot, entry) {
    var r = entry.r ? recipeById(entry.r) : null;
    var chip;
    if (r) {
      chip = el('button', { class: 'meal', style: '--h:' + hueOf(r.id), draggable: 'true' }, [
        el('span', { class: 'meal-emoji', text: r.emoji, 'aria-hidden': 'true' }),
        el('span', { class: 'meal-text' }, [el('span', { class: 'meal-name', text: r.name }), el('span', { class: 'meal-sub', text: t('servingsN', { n: entry.s }) })])
      ]);
    } else {
      chip = el('button', { class: 'meal note', draggable: 'true' }, [el('span', { class: 'meal-text' }, [el('span', { class: 'meal-name', text: entry.t || '' })])]);
    }
    chip.setAttribute('aria-label', t(slot) + ': ' + (r ? r.name + ', ' + t('servingsN', { n: entry.s }) : entry.t) + '. ' + t('mealMenu'));
    chip.addEventListener('click', function () { openPick(key, slot); });
    chip.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', key + '|' + slot); e.dataTransfer.effectAllowed = 'move'; chip.classList.add('dragging'); });
    chip.addEventListener('dragend', function () { chip.classList.remove('dragging'); });
    return chip;
  }

  function setEntry(key, slot, entry) {
    if (entry) { data.plan[key] = data.plan[key] || {}; data.plan[key][slot] = entry; }
    else if (data.plan[key]) { delete data.plan[key][slot]; if (!Object.keys(data.plan[key]).length) delete data.plan[key]; }
  }

  // Dropping on a filled slot swaps the two meals.
  function moveMeal(fromKey, fromSlot, toKey, toSlot) {
    if (fromKey === toKey && fromSlot === toSlot) return;
    var a = data.plan[fromKey] && data.plan[fromKey][fromSlot];
    if (!a) return;
    var b = data.plan[toKey] && data.plan[toKey][toSlot];
    setEntry(toKey, toSlot, a);
    setEntry(fromKey, fromSlot, b || null);
    save();
    render();
  }

  $('prevWeek').addEventListener('click', function () { ui.start = C.addDays(ui.start, -7); render(); });
  $('nextWeek').addEventListener('click', function () { ui.start = C.addDays(ui.start, 7); render(); });
  $('todayBtn').addEventListener('click', function () { ui.start = thisWeekStart(); render(); });
  $('fillBtn').addEventListener('click', function () {
    if (!data.recipes.length) { toast(t('needRecipes')); showView('recipes'); return; }
    var snap = snapshot();
    var res = C.suggestFill(data.plan, data.recipes, ui.start, slots(), data.settings.servings);
    if (!res.added) { toast(t('nothingToFill')); return; }
    data.plan = res.plan;
    save();
    render();
    toast(t('filled', { n: res.added }), function () { restore(snap); });
  });
  $('clearWeekBtn').addEventListener('click', function () {
    if (!countMeals(ui.start) && !C.weekDays(ui.start).some(function (d) { return data.plan[C.dateKey(d)]; })) return;
    var snap = snapshot();
    C.weekDays(ui.start).forEach(function (d) { delete data.plan[C.dateKey(d)]; });
    save();
    render();
    toast(t('weekCleared'), function () { restore(snap); });
  });

  /* ---------- Pick a meal ---------- */

  function openPick(key, slot) {
    var entry = data.plan[key] && data.plan[key][slot];
    ui.pick = { key: key, slot: slot, servings: entry && entry.s ? entry.s : data.settings.servings };
    $('pickTitle').textContent = t('pickTitle', { meal: t(slot), day: longDay(C.parseKey(key)) });
    $('pickSearch').value = '';
    $('pickNote').value = entry && entry.t ? entry.t : '';
    $('pickFoot').hidden = !entry;
    $('pickOpen').hidden = !(entry && entry.r);
    stepper($('pickServings'), ui.pick.servings, 1, 48, function (v) {
      ui.pick.servings = v;
      var cur = data.plan[key] && data.plan[key][slot];
      if (cur && cur.r) { cur.s = v; save(); render(); }
    });
    renderPickList();
    $('pickDialog').showModal();
    if (!entry) setTimeout(function () { $('pickSearch').focus(); }, 30);
  }

  function sortedRecipes() {
    return data.recipes.slice().sort(function (a, b) { return (b.fav - a.fav) || a.name.localeCompare(b.name, locale()); });
  }

  function matches(r, q) {
    if (!q) return true;
    var hay = C.nameKey(r.name + ' ' + r.tags.join(' ') + ' ' + r.ingredients);
    return C.nameKey(q).split(' ').every(function (w) { return hay.indexOf(w) >= 0; });
  }

  function renderPickList() {
    var list = $('pickList');
    list.textContent = '';
    var q = $('pickSearch').value.trim();
    var cur = data.plan[ui.pick.key] && data.plan[ui.pick.key][ui.pick.slot];
    var shown = sortedRecipes().filter(function (r) { return matches(r, q); });
    if (!data.recipes.length) { list.appendChild(el('p', { class: 'muted pad', text: t('needRecipes') })); return; }
    if (!shown.length) { list.appendChild(el('p', { class: 'muted pad', text: t('noMatch') })); return; }
    shown.forEach(function (r) {
      var on = cur && cur.r === r.id;
      list.appendChild(el('button', { type: 'button', class: 'pick-item' + (on ? ' on' : ''), style: '--h:' + hueOf(r.id), 'aria-pressed': String(!!on), onclick: function () {
        setEntry(ui.pick.key, ui.pick.slot, { r: r.id, s: ui.pick.servings });
        save();
        $('pickDialog').close();
        render();
      } }, [
        el('span', { class: 'meal-emoji', text: r.emoji, 'aria-hidden': 'true' }),
        el('span', { class: 'pick-name', text: r.name }),
        r.time ? el('span', { class: 'muted small', text: t('minutes', { n: r.time }) }) : null,
        on ? icon('check') : null
      ]));
    });
  }
  $('pickSearch').addEventListener('input', renderPickList);
  $('pickSearch').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); var first = $('pickList').querySelector('.pick-item'); if (first) first.click(); }
  });
  $('pickNoteBtn').addEventListener('click', saveNote);
  $('pickNote').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); saveNote(); } });
  function saveNote() {
    var v = $('pickNote').value.trim();
    if (!v) { $('pickNote').focus(); return; }
    setEntry(ui.pick.key, ui.pick.slot, { t: v.slice(0, 80) });
    save();
    $('pickDialog').close();
    render();
  }
  $('pickRemove').addEventListener('click', function () {
    var snap = snapshot();
    setEntry(ui.pick.key, ui.pick.slot, null);
    save();
    $('pickDialog').close();
    render();
    toast(t('mealRemoved'), function () { restore(snap); });
  });
  $('pickOpen').addEventListener('click', function () {
    var cur = data.plan[ui.pick.key] && data.plan[ui.pick.key][ui.pick.slot];
    $('pickDialog').close();
    if (cur && cur.r) openRecipe(cur.r, cur.s);
  });

  /* ---------- Recipes ---------- */

  function tagCounts() {
    var counts = {};
    data.recipes.forEach(function (r) { r.tags.forEach(function (tg) { var k = tg.toLowerCase(); counts[k] = counts[k] || { name: tg, n: 0 }; counts[k].n++; }); });
    return Object.keys(counts).map(function (k) { return counts[k]; }).sort(function (a, b) { return b.n - a.n || a.name.localeCompare(b.name); });
  }

  function renderRecipes() {
    var row = $('tagRow');
    row.textContent = '';
    var chips = [{ id: 'all', label: t('all') }];
    if (data.recipes.some(function (r) { return r.fav; })) chips.push({ id: 'fav', label: t('favourites') });
    tagCounts().slice(0, 14).forEach(function (tg) { chips.push({ id: 'tag:' + tg.name.toLowerCase(), label: tg.name }); });
    if (!chips.some(function (c) { return c.id === ui.tag; })) ui.tag = 'all';
    chips.forEach(function (c) {
      row.appendChild(el('button', { class: 'chip', 'aria-pressed': String(ui.tag === c.id), text: c.label, onclick: function () { ui.tag = c.id; renderRecipes(); } }));
    });
    row.hidden = !data.recipes.length;

    var q = ui.search;
    var list = sortedRecipes().filter(function (r) {
      if (ui.tag === 'fav' && !r.fav) return false;
      if (ui.tag.indexOf('tag:') === 0 && !r.tags.some(function (tg) { return tg.toLowerCase() === ui.tag.slice(4); })) return false;
      return matches(r, q);
    });
    var grid = $('recipeGrid');
    grid.textContent = '';
    $('recipesEmpty').hidden = data.recipes.length > 0;
    $('recipeCount').textContent = data.recipes.length ? (list.length ? t('recipesN', { n: list.length }) : t('noResults')) : '';
    list.forEach(function (r) {
      var n = C.ingredientRows(r.ingredients).filter(function (x) { return x.heading == null; }).length;
      grid.appendChild(el('button', { class: 'recipe-card', style: '--h:' + hueOf(r.id), onclick: function () { openRecipe(r.id); } }, [
        el('span', { class: 'card-art' }, [el('span', { class: 'card-emoji', text: r.emoji, 'aria-hidden': 'true' }), r.fav ? el('span', { class: 'card-fav', 'aria-label': t('favourite') }, [icon('heart-f')]) : null]),
        el('span', { class: 'card-body' }, [
          el('span', { class: 'card-name', text: r.name }),
          el('span', { class: 'card-meta' }, [
            r.time ? el('span', null, [icon('clock'), t('minutes', { n: r.time })]) : null,
            el('span', null, [icon('user'), String(r.servings)]),
            el('span', { text: t('ingredients') + ' · ' + n })
          ]),
          r.tags.length ? el('span', { class: 'tags' }, r.tags.slice(0, 3).map(function (tg) { return el('span', { class: 'tag', text: tg }); })) : null
        ])
      ]));
    });
  }
  $('recipeSearch').addEventListener('input', function (e) { ui.search = e.target.value.trim(); renderRecipes(); });
  $('newRecipeBtn').addEventListener('click', function () { openEditor(null); });
  $('emptyNewBtn').addEventListener('click', function () { openEditor(null); });
  $('samplesBtn').addEventListener('click', loadSamples);
  $('samplesBtn2').addEventListener('click', function () { loadSamples(); $('settingsDialog').close(); });

  function loadSamples() {
    var have = {};
    data.recipes.forEach(function (r) { have[r.id] = true; });
    var add = Seeds.samples(prefs.lang).filter(function (r) { return !have[r.id]; }).map(C.sanitizeRecipe).filter(Boolean);
    data.recipes = data.recipes.concat(add);
    save();
    renderAll();
    toast(t('samplesLoaded', { n: add.length }));
  }

  /* ---------- Recipe view ---------- */

  function openRecipe(id, servings) {
    var r = recipeById(id);
    if (!r) return;
    ui.rv = { id: id, servings: servings || r.servings, metric: data.settings.metric, ticked: {} };
    renderRecipeView();
    if (!$('recipeDialog').open) $('recipeDialog').showModal();
    $('recipeDialog').scrollTop = 0;
  }

  function scaledRows(r, servings, metric) {
    var f = servings / (r.servings || 1);
    return C.ingredientRows(r.ingredients).map(function (row) { return C.scaleRow(row, f, metric); });
  }

  function renderRecipeView() {
    var r = recipeById(ui.rv.id);
    if (!r) { $('recipeDialog').close(); return; }
    $('rvHero').style.setProperty('--h', hueOf(r.id));
    $('rvEmoji').textContent = r.emoji;
    $('rvName').textContent = r.name;
    var planned = C.planEntriesForWeek(data.plan, thisWeekStart(), C.SLOTS).filter(function (p) { return p.entry.r === r.id; }).length;
    var meta = [];
    if (r.time) meta.push(t('minutes', { n: r.time }));
    if (planned) meta.push(t('plannedN', { n: planned }));
    $('rvMeta').textContent = meta.join(' · ');
    var tags = $('rvTags');
    tags.textContent = '';
    r.tags.forEach(function (tg) { tags.appendChild(el('span', { class: 'tag', text: tg })); });
    var fav = $('rvFav');
    fav.querySelector('use').setAttribute('href', r.fav ? '#i-heart-f' : '#i-heart');
    fav.classList.toggle('on', r.fav);
    fav.setAttribute('aria-pressed', String(r.fav));
    fav.setAttribute('aria-label', r.fav ? t('unfavourite') : t('favourite'));
    fav.title = fav.getAttribute('aria-label');

    stepper($('rvServings'), ui.rv.servings, 1, 48, function (v) { ui.rv.servings = v; renderIngredients(r); });
    $('rvMetric').checked = ui.rv.metric;
    renderIngredients(r);

    var steps = $('rvSteps');
    steps.textContent = '';
    var lines = C.parseLines(r.steps);
    if (!lines.length) steps.appendChild(el('li', { class: 'muted', text: t('noSteps') }));
    lines.forEach(function (s) { steps.appendChild(el('li', { text: s })); });
    $('rvNotesWrap').hidden = !r.notes;
    $('rvNotes').textContent = r.notes;
  }

  function renderIngredients(r) {
    var ul = $('rvIngredients');
    ul.textContent = '';
    var rows = scaledRows(r, ui.rv.servings, ui.rv.metric);
    if (!rows.length) ul.appendChild(el('li', { class: 'muted', text: t('noIngredients') }));
    rows.forEach(function (row, i) {
      if (row.heading != null) { ul.appendChild(el('li', { class: 'ing-heading', text: row.heading })); return; }
      var id = 'ing-' + i;
      var cb = el('input', { type: 'checkbox', id: id, checked: !!ui.rv.ticked[i] });
      cb.addEventListener('change', function () { ui.rv.ticked[i] = cb.checked; li.classList.toggle('done', cb.checked); });
      var li = el('li', { class: ui.rv.ticked[i] ? 'done' : '' }, [
        cb,
        el('label', { for: id }, [
          row.qty != null ? el('strong', { class: 'qty', text: qtyText(row) }) : null,
          row.qty != null ? ' ' : null,
          el('span', { text: row.name }),
          row.note ? el('span', { class: 'muted', text: ' · ' + row.note }) : null
        ])
      ]);
      ul.appendChild(li);
    });
  }

  $('rvMetric').addEventListener('change', function (e) { ui.rv.metric = e.target.checked; renderIngredients(recipeById(ui.rv.id)); });
  $('rvClose').addEventListener('click', function () { $('recipeDialog').close(); });
  $('rvFav').addEventListener('click', function () {
    var r = recipeById(ui.rv.id);
    r.fav = !r.fav;
    save();
    renderRecipeView();
    renderRecipes();
  });
  $('rvEdit').addEventListener('click', function () { $('recipeDialog').close(); openEditor(ui.rv.id); });
  $('rvDup').addEventListener('click', function () {
    var r = recipeById(ui.rv.id);
    var now = Date.now();
    var copy = Object.assign({}, r, { id: C.uid(), name: (r.name + ' ' + t('copySuffix')).slice(0, 120), fav: false, created: now, updated: now });
    data.recipes.push(copy);
    save();
    renderRecipes();
    openRecipe(copy.id);
  });
  $('rvDelete').addEventListener('click', function () {
    var r = recipeById(ui.rv.id);
    var snap = snapshot();
    data.recipes = data.recipes.filter(function (x) { return x.id !== r.id; });
    data = C.sanitizeData(data); // drops plan entries that pointed to it
    save();
    $('recipeDialog').close();
    renderAll();
    toast(t('deleted', { name: r.name }), function () { restore(snap); });
  });
  $('rvPlan').addEventListener('click', function () { openPlanDialog(ui.rv.id); });
  $('rvCook').addEventListener('click', function () { openCook(ui.rv.id); });

  /* ---------- Add to plan ---------- */

  function openPlanDialog(id) {
    var r = recipeById(id);
    ui.planAdd = { id: id, servings: ui.rv && ui.rv.id === id ? ui.rv.servings : data.settings.servings };
    $('planTitle').textContent = t('addToPlanTitle', { name: r.name });
    var daySel = $('planDay');
    daySel.textContent = '';
    var today = new Date();
    for (var i = 0; i < 14; i++) {
      var d = C.addDays(today, i);
      daySel.appendChild(el('option', { value: C.dateKey(d), text: (i === 0 ? t('today') + ', ' : '') + longDay(d) }));
    }
    var slotSel = $('planSlot');
    slotSel.textContent = '';
    var hour = today.getHours();
    var guess = hour < 10 && data.settings.breakfast ? 'breakfast' : hour < 15 ? 'lunch' : 'dinner';
    slots().forEach(function (s) { slotSel.appendChild(el('option', { value: s, text: t(s), selected: s === guess })); });
    stepper($('planServings'), ui.planAdd.servings, 1, 48, function (v) { ui.planAdd.servings = v; });
    updateReplaces();
    $('planDialog').showModal();
  }
  function updateReplaces() {
    var cur = data.plan[$('planDay').value] && data.plan[$('planDay').value][$('planSlot').value];
    var name = cur ? (cur.r ? (recipeById(cur.r) || {}).name : cur.t) : '';
    $('planReplaces').textContent = name ? t('replaces', { name: name }) : '';
  }
  $('planDay').addEventListener('change', updateReplaces);
  $('planSlot').addEventListener('change', updateReplaces);
  $('planDialog').addEventListener('close', function () {
    if ($('planDialog').returnValue !== 'ok') return;
    var key = $('planDay').value;
    var slot = $('planSlot').value;
    setEntry(key, slot, { r: ui.planAdd.id, s: ui.planAdd.servings });
    save();
    renderAll();
    toast(t('added', { meal: t(slot).toLowerCase(), day: longDay(C.parseKey(key)) }));
  });

  /* ---------- Editor ---------- */

  function openEditor(id) {
    var r = id ? recipeById(id) : null;
    ui.editId = r ? r.id : null;
    ui.editEmoji = r ? r.emoji : C.EMOJI[data.recipes.length % C.EMOJI.length];
    $('editTitle').textContent = r ? t('editRecipe') : t('newRecipe');
    $('fName').value = r ? r.name : '';
    $('fServings').value = r ? r.servings : data.settings.servings;
    $('fTime').value = r && r.time ? r.time : '';
    $('fTags').value = r ? r.tags.join(', ') : '';
    $('fIngredients').value = r ? r.ingredients : '';
    $('fSteps').value = r ? r.steps : '';
    $('fNotes').value = r ? r.notes : '';
    $('fNameErr').hidden = true;
    renderEmojiPick();
    renderPreview();
    $('editDialog').showModal();
    setTimeout(function () { $('fName').focus(); }, 30);
  }

  function renderEmojiPick() {
    var box = $('fEmoji');
    box.textContent = '';
    C.EMOJI.forEach(function (e) {
      box.appendChild(el('button', { type: 'button', role: 'radio', 'aria-checked': String(e === ui.editEmoji), class: 'emoji-opt', text: e, onclick: function () { ui.editEmoji = e; renderEmojiPick(); } }));
    });
  }

  function renderPreview() {
    var ul = $('fPreview');
    ul.textContent = '';
    var rows = C.ingredientRows($('fIngredients').value);
    if (!rows.length) { ul.appendChild(el('li', { class: 'muted', text: t('readAsEmpty') })); return; }
    rows.forEach(function (row) {
      if (row.heading != null) { ul.appendChild(el('li', { class: 'ing-heading', text: row.heading })); return; }
      ul.appendChild(el('li', null, [
        row.qty != null ? el('span', { class: 'qchip', text: qtyText(row) }) : el('span', { class: 'qchip none', text: t('noAmount') }),
        el('span', { class: 'pname', text: row.name }),
        row.note ? el('span', { class: 'muted small', text: row.note }) : null,
        el('span', { class: 'cat', text: t('cat_' + C.categorize(row.name)) })
      ]));
    });
  }
  $('fIngredients').addEventListener('input', renderPreview);
  $('editClose').addEventListener('click', function () { $('editDialog').close(); });
  $('editCancel').addEventListener('click', function () { $('editDialog').close(); });
  $('editForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('fName').value.trim();
    if (!name) { $('fNameErr').hidden = false; $('fName').focus(); return; }
    var now = Date.now();
    var old = ui.editId ? recipeById(ui.editId) : null;
    var r = C.sanitizeRecipe({
      id: old ? old.id : C.uid(),
      name: name,
      emoji: ui.editEmoji,
      servings: $('fServings').value || data.settings.servings,
      time: $('fTime').value || 0,
      tags: $('fTags').value.split(/[,،]/).map(function (s) { return s.trim(); }).filter(Boolean).filter(function (v, i, a) { return a.indexOf(v) === i; }),
      ingredients: $('fIngredients').value.trim(),
      steps: $('fSteps').value.trim(),
      notes: $('fNotes').value.trim(),
      fav: old ? old.fav : false,
      created: old ? old.created : now,
      updated: now
    });
    if (old) data.recipes[data.recipes.indexOf(old)] = r; else data.recipes.push(r);
    save();
    $('editDialog').close();
    renderAll();
    toast(t('saved'));
    openRecipe(r.id);
  });

  /* ---------- Cook mode ---------- */

  var wakeLock = null;
  function openCook(id) {
    var r = recipeById(id);
    var steps = C.parseLines(r.steps);
    ui.cook = { id: id, i: 0, steps: steps.length ? steps : [t('noSteps')] };
    $('ckEmoji').textContent = r.emoji;
    $('ckName').textContent = r.name;
    var ing = $('ckIngredients');
    ing.textContent = '';
    scaledRows(r, ui.rv ? ui.rv.servings : r.servings, ui.rv ? ui.rv.metric : data.settings.metric).forEach(function (row) {
      if (row.heading != null) ing.appendChild(el('li', { class: 'ing-heading', text: row.heading }));
      else ing.appendChild(el('li', null, [row.qty != null ? el('strong', { text: qtyText(row) + ' ' }) : null, row.name]));
    });
    ing.hidden = true;
    $('ckIngBtn').setAttribute('aria-expanded', 'false');
    $('recipeDialog').close();
    $('cookDialog').showModal();
    renderCook();
    $('ckAwake').hidden = true;
    if (navigator.wakeLock && navigator.wakeLock.request) {
      navigator.wakeLock.request('screen').then(function (l) { wakeLock = l; $('ckAwake').hidden = false; }).catch(function () {});
    }
  }
  function renderCook() {
    var c = ui.cook;
    $('ckCount').textContent = t('stepOf', { n: c.i + 1, total: c.steps.length });
    $('ckStep').textContent = c.steps[c.i];
    var dots = $('ckDots');
    dots.textContent = '';
    c.steps.forEach(function (_, i) { dots.appendChild(el('span', { class: i < c.i ? 'past' : i === c.i ? 'now' : '' })); });
    $('ckPrev').disabled = c.i === 0;
    $('ckNext').textContent = c.i === c.steps.length - 1 ? t('done') : t('next');
  }
  function cookStep(d) {
    var c = ui.cook;
    if (c.i + d >= c.steps.length) { $('cookDialog').close(); return; }
    c.i = Math.max(0, c.i + d);
    renderCook();
  }
  $('ckNext').addEventListener('click', function () { cookStep(1); });
  $('ckPrev').addEventListener('click', function () { cookStep(-1); });
  $('ckClose').addEventListener('click', function () { $('cookDialog').close(); });
  $('ckIngBtn').addEventListener('click', function () {
    var ing = $('ckIngredients');
    ing.hidden = !ing.hidden;
    $('ckIngBtn').setAttribute('aria-expanded', String(!ing.hidden));
  });
  $('cookDialog').addEventListener('keydown', function (e) {
    var rtl = document.documentElement.dir === 'rtl';
    if (e.key === 'ArrowRight') { e.preventDefault(); cookStep(rtl ? -1 : 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); cookStep(rtl ? 1 : -1); }
  });
  $('cookDialog').addEventListener('close', function () {
    if (wakeLock) { wakeLock.release().catch(function () {}); wakeLock = null; }
    if (ui.cook) openRecipe(ui.cook.id, ui.rv && ui.rv.id === ui.cook.id ? ui.rv.servings : null);
    ui.cook = null;
  });

  /* ---------- Shopping ---------- */

  function shopState(start) {
    var k = C.dateKey(start);
    data.shop[k] = data.shop[k] || { checked: {}, extras: [] };
    return data.shop[k];
  }
  function shopItems(start) { return C.buildShopping(data.plan, data.recipes, start, slots()); }

  function itemLine(it) {
    var q = it.qty != null ? qtyText(it) : '';
    return (q ? q + ' ' : '') + it.name + (it.some ? ' ' + t('plusSome') : '');
  }

  function shopCounts(start) {
    var st = data.shop[C.dateKey(start)] || { checked: {}, extras: [] };
    var items = shopItems(start);
    var total = items.length + st.extras.length;
    var done = items.filter(function (i) { return st.checked[i.key]; }).length + st.extras.filter(function (x) { return x.done; }).length;
    return { total: total, done: done, items: items, st: st };
  }

  function renderBadge() {
    var c = shopCounts(thisWeekStart());
    var left = c.total - c.done;
    $('shopBadge').hidden = !left;
    $('shopBadge').textContent = left > 99 ? '99+' : String(left);
  }

  function renderShop() {
    var start = ui.start;
    var c = shopCounts(start);
    var st = c.st;
    $('shopRange').textContent = t('shopFor', { range: sameDay(start, thisWeekStart()) ? t('thisWeek').toLowerCase() + ' (' + rangeLabel(start) + ')' : rangeLabel(start) });
    var left = c.total - c.done;
    $('shopLeft').textContent = c.total ? (left ? t('itemsLeft', { n: left }) : t('allBought')) : '';
    $('shopBar').style.width = c.total ? (100 * c.done / c.total) + '%' : '0';
    $('shopEmpty').hidden = c.total > 0;
    $('uncheckBtn').hidden = !c.done;
    $('copyBtn').hidden = !c.total;
    $('shareBtn').hidden = !c.total || !navigator.share;

    var host = $('shopList');
    host.textContent = '';
    C.groupByCategory(c.items).forEach(function (g) {
      var items = g.items.slice().sort(function (a, b) { return (st.checked[a.key] ? 1 : 0) - (st.checked[b.key] ? 1 : 0); });
      var ul = el('ul', { class: 'shop-items' });
      items.forEach(function (it) {
        var id = 'si-' + it.key.replace(/[^\w-]/g, function (ch) { return ch.charCodeAt(0).toString(36); });
        var cb = el('input', { type: 'checkbox', id: id, checked: !!st.checked[it.key] });
        cb.addEventListener('change', function () {
          var s = shopState(start);
          if (cb.checked) s.checked[it.key] = true; else delete s.checked[it.key];
          save();
          renderShop();
          renderBadge();
        });
        ul.appendChild(el('li', { class: st.checked[it.key] ? 'done' : '' }, [
          cb,
          el('label', { for: id }, [
            el('span', { class: 'check', 'aria-hidden': 'true' }, [icon('check')]),
            el('span', { class: 'si-text' }, [
              el('span', { class: 'si-main' }, [it.qty != null ? el('strong', { text: qtyText(it) }) : null, el('span', { text: it.name }), it.some ? el('span', { class: 'muted small', text: t('plusSome') }) : null]),
              el('span', { class: 'si-for', text: t('forRecipes', { list: it.recipes.join(', ') }) })
            ])
          ])
        ]));
      });
      host.appendChild(el('section', { class: 'shop-group cat-' + g.category }, [el('h3', { text: t('cat_' + g.category) }), ul]));
    });
    if (st.extras.length) {
      var ul = el('ul', { class: 'shop-items' });
      st.extras.slice().sort(function (a, b) { return a.done - b.done; }).forEach(function (x) {
        var id = 'sx-' + x.id;
        var cb = el('input', { type: 'checkbox', id: id, checked: x.done });
        cb.addEventListener('change', function () { x.done = cb.checked; save(); renderShop(); renderBadge(); });
        ul.appendChild(el('li', { class: x.done ? 'done' : '' }, [
          cb,
          el('label', { for: id }, [el('span', { class: 'check', 'aria-hidden': 'true' }, [icon('check')]), el('span', { class: 'si-text' }, [el('span', { class: 'si-main' }, [el('span', { text: x.text })])])]),
          el('button', { class: 'icon-btn sm', 'aria-label': t('removeItem') + ': ' + x.text, onclick: function () {
            var s = shopState(start);
            s.extras = s.extras.filter(function (y) { return y.id !== x.id; });
            save(); renderShop(); renderBadge();
          } }, [icon('x')])
        ]));
      });
      host.appendChild(el('section', { class: 'shop-group cat-extra' }, [el('h3', { text: t('cat_extra') }), ul]));
    }
  }

  $('addItemForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('addItemInput').value.trim();
    if (!v) return;
    shopState(ui.start).extras.push({ id: C.uid(), text: v.slice(0, 120), done: false });
    $('addItemInput').value = '';
    save();
    renderShop();
    renderBadge();
  });
  $('shopPrev').addEventListener('click', function () { ui.start = C.addDays(ui.start, -7); renderShop(); });
  $('shopNext').addEventListener('click', function () { ui.start = C.addDays(ui.start, 7); renderShop(); });
  $('goPlanBtn').addEventListener('click', function () { showView('plan'); });
  $('uncheckBtn').addEventListener('click', function () {
    var s = shopState(ui.start);
    s.checked = {};
    s.extras.forEach(function (x) { x.done = false; });
    save(); renderShop(); renderBadge();
  });

  function listText() {
    var c = shopCounts(ui.start);
    var lines = [t('listTitle', { range: rangeLabel(ui.start) }), ''];
    C.groupByCategory(c.items).forEach(function (g) {
      var left = g.items.filter(function (i) { return !c.st.checked[i.key]; });
      if (!left.length) return;
      lines.push(t('cat_' + g.category));
      left.forEach(function (i) { lines.push('- ' + itemLine(i)); });
      lines.push('');
    });
    var ex = c.st.extras.filter(function (x) { return !x.done; });
    if (ex.length) { lines.push(t('cat_extra')); ex.forEach(function (x) { lines.push('- ' + x.text); }); }
    return lines.join('\n').trim();
  }
  $('copyBtn').addEventListener('click', function () {
    var text = listText();
    var done = function () { toast(t('copied')); };
    var fallback = function () {
      var ta = el('textarea', { style: 'position:fixed;opacity:0' });
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      ta.remove();
      toast(ok ? t('copied') : t('copyFailed'));
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  });
  $('shareBtn').addEventListener('click', function () {
    if (navigator.share) navigator.share({ title: 'Plately', text: listText() }).catch(function () {});
  });

  /* ---------- Settings ---------- */

  $('settingsBtn').addEventListener('click', function () {
    $('sWeekStart').value = String(data.settings.weekStart);
    $('sBreakfast').checked = data.settings.breakfast;
    $('sMetric').checked = data.settings.metric;
    stepper($('sServings'), data.settings.servings, 1, 24, function (v) { data.settings.servings = v; save(); });
    $('settingsDialog').showModal();
  });
  $('sWeekStart').addEventListener('change', function (e) {
    var wasCurrent = sameDay(ui.start, thisWeekStart());
    var oldStart = ui.start;
    data.settings.weekStart = Number(e.target.value);
    ui.start = wasCurrent ? thisWeekStart() : C.weekStart(oldStart, data.settings.weekStart);
    save();
    renderAll();
  });
  $('sBreakfast').addEventListener('change', function (e) { data.settings.breakfast = e.target.checked; save(); renderAll(); });
  $('sMetric').addEventListener('change', function (e) { data.settings.metric = e.target.checked; save(); });

  $('exportBtn').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(Object.assign({ app: 'plately' }, data), null, 2)], { type: 'application/json' });
    var a = el('a', { href: URL.createObjectURL(blob), download: 'plately-backup-' + C.dateKey(new Date()) + '.json' });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  $('importBtn').addEventListener('click', function () { $('importFile').click(); });
  $('importFile').addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var parsed;
      try { parsed = JSON.parse(reader.result); } catch (err) { parsed = null; }
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.recipes)) { toast(t('importFailed')); return; }
      var snap = snapshot();
      data = C.sanitizeData(parsed);
      save();
      ui.start = thisWeekStart();
      $('settingsDialog').close();
      applyI18n();
      renderAll();
      toast(t('imported'), function () { restore(snap); });
    };
    reader.readAsText(file);
  });
  $('eraseBtn').addEventListener('click', function () {
    if (!window.confirm(t('eraseConfirm'))) return;
    var snap = snapshot();
    data = C.sanitizeData({ settings: data.settings });
    save();
    $('settingsDialog').close();
    renderAll();
    toast(t('erased'), function () { restore(snap); });
  });

  /* ---------- Keyboard ---------- */

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('dialog[open]')) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.key === '/') { e.preventDefault(); showView('recipes'); $('recipeSearch').focus(); }
    else if (e.key === 'n') { e.preventDefault(); openEditor(null); }
    else if (e.key === '1') showView('plan');
    else if (e.key === '2') showView('recipes');
    else if (e.key === '3') showView('shop');
  });

  // Close a sheet by clicking the dimmed area around it.
  document.querySelectorAll('dialog.sheet').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
  });

  // When the day changes while the page is open, keep "this week" right.
  var lastDay = C.dateKey(new Date());
  setInterval(function () {
    var now = C.dateKey(new Date());
    if (now === lastDay) return;
    var wasCurrent = C.dateKey(ui.start) === C.dateKey(C.weekStart(C.parseKey(lastDay), data.settings.weekStart));
    lastDay = now;
    if (wasCurrent) ui.start = thisWeekStart();
    renderAll();
  }, 60000);

  /* ---------- Start ---------- */

  if (firstRun) save();
  savePrefs();
  applyI18n();
  paintThemeIcon();
  showView(prefs.view);
  renderAll();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
