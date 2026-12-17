/* Plately core: ingredient parsing, units, scaling, the week plan and the shopping list.
   Pure functions with no DOM, so they run in the browser and in Node tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PlatelyCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- Units ---------- */

  // dim: what the unit measures. base: how many base units (g or ml) one of it is.
  var UNITS = {
    mg: { dim: 'mass', base: 0.001, sys: 'metric' },
    g: { dim: 'mass', base: 1, sys: 'metric' },
    kg: { dim: 'mass', base: 1000, sys: 'metric' },
    oz: { dim: 'mass', base: 28.3495, sys: 'imperial' },
    lb: { dim: 'mass', base: 453.592, sys: 'imperial' },
    ml: { dim: 'volume', base: 1, sys: 'metric' },
    cl: { dim: 'volume', base: 10, sys: 'metric' },
    dl: { dim: 'volume', base: 100, sys: 'metric' },
    l: { dim: 'volume', base: 1000, sys: 'metric' },
    tsp: { dim: 'volume', base: 5, sys: 'spoon' },
    tbsp: { dim: 'volume', base: 15, sys: 'spoon' },
    cup: { dim: 'volume', base: 240, sys: 'spoon' },
    floz: { dim: 'volume', base: 29.5735, sys: 'imperial' },
    pinch: { dim: 'pinch', base: 1 },
    clove: { dim: 'clove', base: 1 },
    can: { dim: 'can', base: 1 },
    slice: { dim: 'slice', base: 1 },
    bunch: { dim: 'bunch', base: 1 },
    pack: { dim: 'pack', base: 1 },
    '': { dim: 'count', base: 1 }
  };

  // Words people write for each unit, in English, French and Arabic.
  var ALIASES = {
    mg: ['mg', 'milligram', 'milligrams', 'milligramme', 'milligrammes', 'ملغ'],
    g: ['g', 'gr', 'gram', 'grams', 'gramme', 'grammes', 'غ', 'غرام', 'غرامات', 'جرام', 'جم'],
    kg: ['kg', 'kgs', 'kilo', 'kilos', 'kilogram', 'kilograms', 'kilogramme', 'kilogrammes', 'كغ', 'كلغ', 'كيلو', 'كيلوغرام'],
    oz: ['oz', 'ounce', 'ounces', 'once', 'onces', 'أوقية'],
    lb: ['lb', 'lbs', 'pound', 'pounds', 'livre', 'livres', 'رطل'],
    ml: ['ml', 'millilitre', 'millilitres', 'milliliter', 'milliliters', 'مل', 'ملل'],
    cl: ['cl', 'centilitre', 'centilitres'],
    dl: ['dl', 'décilitre', 'décilitres', 'decilitre'],
    l: ['l', 'litre', 'litres', 'liter', 'liters', 'لتر', 'لترات', 'ل'],
    tsp: ['tsp', 'tsps', 'teaspoon', 'teaspoons', 'c. à café', 'c.à.c', 'c.à.c.', 'càc', 'cac', 'cc', 'c. à c.', 'cuillère à café', 'cuillères à café', 'cuillère à thé', 'ملعقة صغيرة', 'ملاعق صغيرة', 'م.ص'],
    tbsp: ['tbsp', 'tbsps', 'tbs', 'tablespoon', 'tablespoons', 'c. à soupe', 'c.à.s', 'c.à.s.', 'càs', 'cas', 'cs', 'c. à s.', 'cuillère à soupe', 'cuillères à soupe', 'ملعقة كبيرة', 'ملاعق كبيرة', 'م.ك'],
    cup: ['cup', 'cups', 'tasse', 'tasses', 'كوب', 'أكواب', 'اكواب', 'كأس'],
    floz: ['fl oz', 'fl. oz', 'fluid ounce', 'fluid ounces'],
    pinch: ['pinch', 'pinches', 'pincée', 'pincées', 'رشة', 'قليل'],
    clove: ['clove', 'cloves', 'gousse', 'gousses', 'فص', 'فصوص', 'فصين'],
    can: ['can', 'cans', 'tin', 'tins', 'boîte', 'boîtes', 'boite', 'boites', 'conserve', 'علبة', 'علب'],
    slice: ['slice', 'slices', 'tranche', 'tranches', 'شريحة', 'شرائح'],
    bunch: ['bunch', 'bunches', 'botte', 'bottes', 'bouquet', 'bouquets', 'حزمة', 'ربطة', 'باقة'],
    pack: ['pack', 'packs', 'packet', 'packets', 'sachet', 'sachets', 'paquet', 'paquets', 'كيس', 'ظرف', 'باكو']
  };

  var ALIAS_LIST = [];
  Object.keys(ALIASES).forEach(function (unit) {
    ALIASES[unit].forEach(function (a) { ALIAS_LIST.push({ alias: a.toLowerCase(), unit: unit }); });
  });
  ALIAS_LIST.sort(function (a, b) { return b.alias.length - a.alias.length; });

  /* ---------- Numbers ---------- */

  var FRACTIONS = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875, '⅕': 0.2 };
  var FRAC_CHARS = '½¼¾⅓⅔⅛⅜⅝⅞⅕';

  // Turn Arabic-Indic and Persian digits into 0-9, and the Arabic decimal comma into a dot.
  function westernDigits(s) {
    return String(s)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/\u066B/g, '.')
      .replace(/\u2044/g, '/');
  }

  var NUM = '(?:\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:[.,]\\d+)?\\s*[' + FRAC_CHARS + ']|\\d+(?:[.,]\\d+)?|[' + FRAC_CHARS + '])';
  var QTY_RE = new RegExp('^\\s*(' + NUM + ')(?:\\s*(?:-|–|—|to|à|a|ou|or|إلى|الى|او|أو)\\s*(' + NUM + '))?');

  function numberValue(tok) {
    tok = tok.trim();
    var m;
    if ((m = tok.match(/^(\d+)\s+(\d+)\/(\d+)$/))) return +m[1] + (+m[3] ? +m[2] / +m[3] : 0);
    if ((m = tok.match(/^(\d+)\/(\d+)$/))) return +m[2] ? +m[1] / +m[2] : NaN;
    var last = tok.charAt(tok.length - 1);
    if (FRACTIONS[last] != null) {
      var whole = tok.slice(0, -1).trim();
      return (whole ? parseFloat(whole.replace(',', '.')) : 0) + FRACTIONS[last];
    }
    return parseFloat(tok.replace(',', '.'));
  }

  /* ---------- Ingredient lines ---------- */

  function isBoundary(ch) { return ch === '' || /[\s.,;:()\/]/.test(ch) || /\d/.test(ch); }

  function readUnit(rest) {
    var low = rest.toLowerCase();
    for (var i = 0; i < ALIAS_LIST.length; i++) {
      var a = ALIAS_LIST[i].alias;
      if (low.indexOf(a) === 0) {
        var after = low.charAt(a.length);
        // A single letter alias (g, l) must stand alone; "l" must not eat "lemons".
        if (isBoundary(after) || (a.charAt(a.length - 1) === '.' )) {
          var r = rest.slice(a.length);
          if (r.charAt(0) === '.' && !/^\.\d/.test(r)) r = r.slice(1);
          return { unit: ALIAS_LIST[i].unit, rest: r };
        }
      }
    }
    return null;
  }

  var LEAD_WORDS = /^(?:of|de|d'|d’|du|de la|des|من)\s*/i;
  var ONE_WORDS = /^(?:a|an|one|un|une|واحد|واحدة)\s+/i;
  var TO_TASTE = /\s*,?\s*(?:to taste|as needed|au goût|selon le goût|à volonté|حسب الذوق|حسب الرغبة)\s*$/i;

  function parseIngredient(line) {
    var raw = String(line == null ? '' : line).replace(/\s+/g, ' ').trim();
    var out = { raw: raw, qty: null, unit: '', name: '', note: '' };
    if (!raw) return out;
    var s = westernDigits(raw).replace(/^[-*•·–]\s*/, '');
    var m = s.match(QTY_RE);
    if (m) {
      var a = numberValue(m[1]);
      var b = m[2] ? numberValue(m[2]) : null;
      if (isFinite(a)) {
        out.qty = b != null && isFinite(b) && b > a ? b : a;
        s = s.slice(m[0].length);
      }
    } else {
      var one = s.match(ONE_WORDS);
      if (one) {
        var rest1 = s.slice(one[0].length);
        out.qty = 1;
        s = rest1;
      }
    }
    s = s.replace(/^\s+/, '');
    var u = readUnit(s);
    if (u && (out.qty != null || u.unit === 'pinch')) {
      out.unit = u.unit;
      if (out.qty == null) out.qty = 1;
      s = u.rest;
    }
    s = s.replace(/^\s+/, '').replace(LEAD_WORDS, '');
    var note = '';
    var t = s.match(TO_TASTE);
    if (t) { note = t[0].replace(/^\s*,?\s*/, ''); s = s.slice(0, t.index); }
    var paren = s.match(/\s*\(([^)]*)\)\s*/);
    if (paren) { note = joinNote(paren[1].trim(), note); s = (s.slice(0, paren.index) + ' ' + s.slice(paren.index + paren[0].length)).trim(); }
    var comma = s.search(/[,،;]/);
    if (comma > 0) { note = joinNote(s.slice(comma + 1).trim(), note); s = s.slice(0, comma); }
    out.name = s.trim();
    out.note = note;
    if (!out.name) { out.name = raw; out.qty = null; out.unit = ''; out.note = ''; }
    return out;
  }
  function joinNote(a, b) { return [a, b].filter(Boolean).join(', '); }

  function parseLines(text) {
    return String(text || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean)
      .filter(function (l) { return !/^#/.test(l); });
  }

  // Lines that start with "#" are section headings, like "# For the sauce".
  function ingredientRows(text) {
    return String(text || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      if (/^#/.test(l)) return { heading: l.replace(/^#+\s*/, '') };
      return parseIngredient(l);
    });
  }

  /* ---------- Names and grouping ---------- */

  function singular(w) {
    if (w.length < 4) return w;
    if (/ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (/(oes|ches|shes|xes|sses)$/.test(w)) return w.slice(0, -2);
    if (/eaux$/.test(w)) return w.slice(0, -1);
    if (/[^su]s$/.test(w)) return w.slice(0, -1);
    return w;
  }

  function nameKey(name) {
    var s = String(name || '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’`]/g, "'")
      .normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى(?=\s|$)/g, 'ي')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
    return s.split(' ').map(function (w) {
      if (/[\u0600-\u06FF]/.test(w)) {
        if (/^ال/.test(w) && w.length > 4) w = w.slice(2);
        if (/ات$/.test(w) && w.length > 4) w = w.slice(0, -2);
        else if (/ه$/.test(w) && w.length > 3) w = w.slice(0, -1);
        return w;
      }
      return singular(w);
    }).join(' ');
  }

  var CATEGORIES = ['produce', 'meat', 'dairy', 'bakery', 'pantry', 'spices', 'frozen', 'drinks', 'other'];
  var CAT_WORDS = {
    produce: 'tomato onion garlic potato carrot pepper lettuce salad spinach lemon lime apple banana orange herb parsley coriander cilantro mint basil zucchini courgette eggplant aubergine cucumber avocado mushroom celery cabbage broccoli cauliflower ginger leek pea bean turnip chili fruit berry strawberry grape pear peach date olive scallion shallot beet pumpkin squash radish fennel thyme rosemary dill ' +
      'tomate oignon ail pomme carotte poivron laitue salade epinard citron pomme banane orange persil coriandre menthe basilic courgette aubergine concombre avocat champignon celeri chou brocoli gingembre poireau navet haricot piment fruit fraise raisin poire peche datte olive echalote betterave potiron courge radis fenouil thym romarin aneth ' +
      'طماطم بصل ثوم بطاطا بطاطس جزر فلفل خس سلطه سبانخ ليمون تفاح موز برتقال بقدونس معدنوس كزبره نعناع ريحان كوسه باذنجان خيار افوكادو فطر كرفس ملفوف بروكلي زنجبيل كراث لفت بازلاء جلبان لوبيا فاكهه فراوله عنب اجاص خوخ تمر زيتون شمندر قرع فجل شبت زعتر',
    meat: 'chicken beef lamb mutton veal pork turkey meat mince sausage merguez fish salmon tuna shrimp prawn sardine cod bacon ham steak ' +
      'poulet boeuf agneau mouton veau porc dinde viande saucisse merguez poisson saumon thon crevette sardine cabillaud lardon jambon steak ' +
      'دجاج لحم بقري غنم خروف عجل مفروم كفته نقانق مرقاز سمك سلمون تونه جمبري قمرون سردين',
    dairy: 'milk butter cheese cream yogurt yoghurt egg mozzarella parmesan feta ricotta ' +
      'lait beurre fromage creme yaourt oeuf mozzarella parmesan feta ricotta ' +
      'حليب زبده جبن جبنه قشده كريمه زبادي ياغورت بيض لبن رايب',
    bakery: 'bread baguette pita tortilla bun roll croissant ' +
      'pain baguette galette brioche croissant ' +
      'خبز كسره مطلوع خميره',
    pantry: 'flour sugar rice pasta spaghetti noodle oil vinegar couscous lentil chickpea semolina oat honey jam stock broth tomato paste sauce can tin canned bean nut almond walnut peanut raisin chocolate cocoa yeast soda vermicelli frik barley quinoa breadcrumb mustard mayonnaise ketchup soy ' +
      'farine sucre riz pate spaghetti nouille huile vinaigre couscous lentille pois chiche semoule avoine miel confiture bouillon concentre sauce noix amande arachide chocolat cacao levure vermicelle frik orge quinoa chapelure moutarde mayonnaise ' +
      'دقيق فرينه سكر ارز رز معكرونه سباغيتي عجائن زيت خل كسكس عدس حمص سميد شوفان عسل مربي مرق معجون صلصه لوز جوز زبيب شوكولا كاكاو شعيريه فريك شعير',
    spices: 'salt pepper cumin paprika cinnamon turmeric curry spice harissa oregano nutmeg clove saffron vanilla caraway ' +
      'sel poivre cumin paprika cannelle curcuma curry epice harissa origan laurier muscade girofle safran vanille carvi ' +
      'ملح كمون قرفه كركم كاري بهارات هريسه اوريجانو قرنفل زعفران فانيلا كروياء',
    frozen: 'frozen surgele glace مجمد مثلجات',
    drinks: 'water juice coffee tea soda wine beer sparkling ' +
      'eau jus cafe the boisson ' +
      'ماء مياه عصير قهوه شاي مشروب'
  };
  var CAT_INDEX = null;
  function catIndex() {
    if (CAT_INDEX) return CAT_INDEX;
    CAT_INDEX = [];
    Object.keys(CAT_WORDS).forEach(function (cat) {
      CAT_WORDS[cat].split(/\s+/).filter(Boolean).forEach(function (w) { CAT_INDEX.push({ w: nameKey(w), cat: cat }); });
    });
    return CAT_INDEX;
  }

  // Phrases first ("black pepper" is a spice, "pepper" alone is a vegetable unless known).
  var CAT_PHRASES = [
    ['black pepper', 'spices'], ['poivre noir', 'spices'], ['فلفل اسود', 'spices'],
    ['tomato paste', 'pantry'], ['concentre de tomate', 'pantry'], ['معجون طماطم', 'pantry'],
    ['chili flake', 'spices'], ['ras el hanout', 'spices'], ['olive oil', 'pantry'], ["huile d'olive", 'pantry'], ['زيت زيتون', 'pantry'],
    ['ice cream', 'frozen'], ['pois chiches', 'pantry'], ['pois chiche', 'pantry'], ['pomme de terre', 'produce'], ['sweet potato', 'produce'], ['green bean', 'produce'],
    ['baking powder', 'pantry'], ['levure chimique', 'pantry'], ['bay leaf', 'spices'], ['bay leaves', 'spices'], ['feuille de laurier', 'spices'], ['ground beef', 'meat'], ['viande hachee', 'meat'],
    ['ras hanout', 'spices'], ['راس الحانوت', 'spices'], ['ورق الغار', 'spices'], ['جوزه الطيب', 'spices'], ['فلفل احمر حلو', 'spices'], ['فلفل حار', 'spices'],
    ['فول سوداني', 'pantry'], ['ديك رومي', 'meat'], ['raisin sec', 'pantry'], ['petit pois', 'produce'], ['haricot vert', 'produce'], ['baking soda', 'pantry'],
    ['coconut milk', 'pantry'], ['lait de coco', 'pantry'], ['حليب جوز الهند', 'pantry']
  ];

  function categorize(name) {
    var key = nameKey(name);
    if (!key) return 'other';
    var padded = ' ' + key + ' ';
    for (var p = 0; p < CAT_PHRASES.length; p++) {
      if (padded.indexOf(' ' + nameKey(CAT_PHRASES[p][0]) + ' ') >= 0) return CAT_PHRASES[p][1];
    }
    var words = key.split(' ');
    // "Frozen peas" belong in the freezer aisle, whatever they are.
    if (words.some(function (w) { return w === 'frozen' || w === 'surgele' || w === 'مجمد'; })) return 'frozen';
    var idx = catIndex();
    // The last word usually carries the meaning in English ("chicken stock" is stock),
    // the first one in French and Arabic ("bouillon de poulet"). Try both ends, then the rest.
    var ofForm = words.some(function (w) { return w === 'de' || w === 'du' || w === 'd' || w === 'a' || w === 'au'; });
    var order = (ofForm ? [words[0], words[words.length - 1]] : [words[words.length - 1], words[0]]).concat(words);
    for (var i = 0; i < order.length; i++) {
      for (var j = 0; j < idx.length; j++) if (idx[j].w === order[i]) return idx[j].cat;
    }
    return 'other';
  }

  /* ---------- Quantities and formatting ---------- */

  function toBase(qty, unit) { var u = UNITS[unit] || UNITS['']; return qty * u.base; }

  // Pick a readable unit for an amount in base units, keeping to the system the recipe used.
  function bestUnit(baseQty, dim, sys) {
    if (dim === 'mass') {
      if (sys === 'imperial') return baseQty >= 453.592 ? 'lb' : 'oz';
      return baseQty >= 1000 ? 'kg' : 'g';
    }
    if (dim === 'volume') {
      if (sys === 'spoon') return baseQty >= 120 ? 'cup' : baseQty >= 15 ? 'tbsp' : 'tsp';
      if (sys === 'imperial') return 'floz';
      return baseQty >= 1000 ? 'l' : 'ml';
    }
    return null;
  }

  function fromBase(baseQty, unit) { return baseQty / (UNITS[unit] || UNITS['']).base; }

  var NICE = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
  var FRACTION_UNITS = { tsp: 1, tbsp: 1, cup: 1, '': 1, pinch: 1, clove: 1, can: 1, slice: 1, bunch: 1, pack: 1, lb: 1, oz: 1 };

  // A number a cook can read: "1½" cups, "250" g, "1.25" kg.
  function formatQty(q, unit, locale) {
    if (q == null || !isFinite(q)) return '';
    var dec = (locale && /^(fr|ar)/.test(locale)) ? ',' : '.';
    if (FRACTION_UNITS[unit] && q < 20) {
      var whole = Math.floor(q);
      var frac = q - whole;
      for (var i = 0; i < NICE.length; i++) {
        if (Math.abs(frac - NICE[i][0]) < 0.04) {
          var w = whole + (NICE[i][0] === 1 ? 1 : 0);
          var f = NICE[i][1];
          if (!w && !f) break;
          return (w ? String(w) : '') + f;
        }
      }
      // Cooks measure in quarters, so 1.8 cups reads as 1¾.
      var quarters = Math.round(q * 4) / 4;
      if (quarters > 0 && Math.abs(quarters - q) / q < 0.12) return formatQty(quarters, unit, locale);
      return trimDec(q, 1, dec);
    }
    if (unit === 'g' || unit === 'ml' || unit === 'mg') {
      if (q >= 100) return String(Math.round(q / 5) * 5);
      if (q >= 10) return String(Math.round(q));
      return trimDec(q, 1, dec);
    }
    return trimDec(q, q >= 10 ? 1 : 2, dec);
  }
  function trimDec(q, places, dec) {
    var s = q.toFixed(places).replace(/\.?0+$/, '');
    if (s === '' || s === '-0') s = '0';
    return dec === ',' ? s.replace('.', ',') : s;
  }

  // Scale one parsed line. Optionally switch spoons, cups and imperial units to grams and millilitres.
  function scaleRow(row, factor, metric) {
    if (row.heading != null || row.qty == null) return Object.assign({}, row);
    var qty = row.qty * factor;
    var unit = row.unit;
    var u = UNITS[unit] || UNITS[''];
    if (metric && (u.sys === 'spoon' || u.sys === 'imperial') && !(unit === 'tsp' || unit === 'tbsp')) {
      var base = toBase(qty, unit);
      unit = bestUnit(base, u.dim, 'metric');
      qty = fromBase(base, unit);
    } else if ((u.dim === 'mass' || u.dim === 'volume') && u.sys === 'metric') {
      // 1200 g reads better as 1.2 kg, 0.4 kg as 400 g.
      var b = toBase(qty, unit);
      var better = bestUnit(b, u.dim, 'metric');
      if ((unit === 'g' || unit === 'kg' || unit === 'ml' || unit === 'l')) { unit = better; qty = fromBase(b, unit); }
    }
    return Object.assign({}, row, { qty: qty, unit: unit });
  }

  /* ---------- Dates and the week plan ---------- */

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseKey(k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; }
  function weekStart(d, startDay) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var diff = (x.getDay() - startDay + 7) % 7;
    return addDays(x, -diff);
  }
  function weekDays(start) { var out = []; for (var i = 0; i < 7; i++) out.push(addDays(start, i)); return out; }

  var SLOTS = ['breakfast', 'lunch', 'dinner'];

  function planEntriesForWeek(plan, start, slots) {
    var out = [];
    weekDays(start).forEach(function (d) {
      var day = plan[dateKey(d)];
      if (!day) return;
      (slots || SLOTS).forEach(function (slot) { if (day[slot]) out.push({ date: dateKey(d), slot: slot, entry: day[slot] }); });
    });
    return out;
  }

  /* ---------- Shopping list ---------- */

  // Add up every ingredient the week's meals need. Same name and same kind of unit merge into one line.
  // Tap water is in the recipe but not on the list.
  var SKIP = ['water', 'warm water', 'hot water', 'cold water', 'boiling water', 'eau', 'eau chaude', 'eau tiede', 'eau froide', 'eau bouillante', 'ماء', 'مياه', 'ماء دافئ', 'ماء ساخن', 'ماء بارد', 'ماء مغلي'];
  var SKIP_KEYS = null;
  function skipOnList(name) {
    if (!SKIP_KEYS) { SKIP_KEYS = {}; SKIP.forEach(function (w) { SKIP_KEYS[nameKey(w)] = true; }); }
    return !!SKIP_KEYS[nameKey(name)];
  }

  function buildShopping(plan, recipes, start, slots) {
    var byId = {};
    recipes.forEach(function (r) { byId[r.id] = r; });
    var items = {};
    var order = [];
    planEntriesForWeek(plan, start, slots).forEach(function (pe) {
      var e = pe.entry;
      var r = e && e.r && byId[e.r];
      if (!r) return;
      var factor = (e.s || r.servings) / (r.servings || 1);
      ingredientRows(r.ingredients).forEach(function (row) {
        if (row.heading != null || !row.name || skipOnList(row.name)) return;
        var u = UNITS[row.unit] || UNITS[''];
        var key = nameKey(row.name) + '|' + u.dim;
        var it = items[key];
        if (!it) {
          it = items[key] = { key: key, name: row.name, names: [], dim: u.dim, unit: row.unit, sys: u.sys || null, base: 0, some: false, recipes: [], category: categorize(row.name) };
          order.push(key);
        }
        if (row.qty == null) it.some = true;
        else it.base += toBase(row.qty * factor, row.unit);
        if (it.sys && u.sys && it.sys !== u.sys) it.sys = 'metric';
        if (it.names.indexOf(row.name) < 0) it.names.push(row.name);
        if (it.recipes.indexOf(r.name) < 0) it.recipes.push(r.name);
      });
    });
    return order.map(function (k) {
      var it = items[k];
      var unit = it.unit;
      var qty = null;
      if (it.base > 0) {
        if (it.dim === 'mass' || it.dim === 'volume') unit = bestUnit(it.base, it.dim, it.sys);
        qty = fromBase(it.base, unit);
        // You can't buy half an onion: round up things that are counted.
        if (it.dim !== 'mass' && it.dim !== 'volume') qty = Math.ceil(qty - 0.01);
      }
      return { key: it.key, name: pickName(it.names, it.dim === 'count' && qty != null && qty > 1), qty: qty, unit: qty == null ? '' : unit, some: it.some && qty != null, category: it.category, recipes: it.recipes };
    });
  }

  // "2 onions" reads better than "2 onion": prefer the plural spelling someone wrote, when there is one.
  function pickName(names, many) {
    var plural = names.filter(function (n) { return nameKey(n) !== plainKey(n); });
    var single = names.filter(function (n) { return nameKey(n) === plainKey(n); });
    if (many && plural.length) return plural[0];
    if (!many && single.length) return single[0];
    return names[0];
  }
  function plainKey(n) {
    return String(n).toLowerCase().replace(/œ/g, 'oe').replace(/[’`]/g, "'").normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى(?=\s|$)/g, 'ي').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  }

  function groupByCategory(items) {
    var groups = {};
    items.forEach(function (it) { (groups[it.category] = groups[it.category] || []).push(it); });
    return CATEGORIES.filter(function (c) { return groups[c]; }).map(function (c) { return { category: c, items: groups[c] }; });
  }

  /* ---------- Data checks ---------- */

  var DEFAULT_SETTINGS = { weekStart: 1, breakfast: false, servings: 2, metric: false };
  var EMOJI = ['🍲', '🥘', '🍝', '🥗', '🍳', '🌮', '🍛', '🍜', '🥙', '🍕', '🍔', '🐟', '🍗', '🥩', '🍰', '🥞', '🥣', '🫓', '🍚', '🧆'];

  function clampInt(v, lo, hi, def) { v = Math.round(Number(v)); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def; }
  function str(v, max) { return typeof v === 'string' ? v.slice(0, max) : ''; }

  function sanitizeSettings(s) {
    s = s && typeof s === 'object' ? s : {};
    return {
      weekStart: [0, 1, 6].indexOf(s.weekStart) >= 0 ? s.weekStart : DEFAULT_SETTINGS.weekStart,
      breakfast: s.breakfast === true,
      servings: clampInt(s.servings, 1, 24, DEFAULT_SETTINGS.servings),
      metric: s.metric === true
    };
  }

  function sanitizeRecipe(r) {
    if (!r || typeof r !== 'object') return null;
    var name = str(r.name, 120).trim();
    var id = str(r.id, 40);
    if (!name || !id) return null;
    return {
      id: id,
      name: name,
      emoji: EMOJI.indexOf(r.emoji) >= 0 ? r.emoji : EMOJI[0],
      servings: clampInt(r.servings, 1, 48, 2),
      time: clampInt(r.time, 0, 1440, 0),
      tags: Array.isArray(r.tags) ? r.tags.map(function (t) { return str(t, 30).trim(); }).filter(Boolean).slice(0, 12) : [],
      ingredients: str(r.ingredients, 8000),
      steps: str(r.steps, 16000),
      notes: str(r.notes, 4000),
      fav: r.fav === true,
      created: clampInt(r.created, 0, 4102444800000, 0),
      updated: clampInt(r.updated, 0, 4102444800000, 0)
    };
  }

  function sanitizeEntry(e, ids) {
    if (!e || typeof e !== 'object') return null;
    if (typeof e.r === 'string' && ids[e.r]) return { r: e.r, s: clampInt(e.s, 1, 48, 2) };
    var t = str(e.t, 80).trim();
    return t ? { t: t } : null;
  }

  function sanitizeData(d) {
    d = d && typeof d === 'object' ? d : {};
    var recipes = [];
    var ids = {};
    (Array.isArray(d.recipes) ? d.recipes : []).forEach(function (r) {
      var c = sanitizeRecipe(r);
      if (c && !ids[c.id]) { ids[c.id] = true; recipes.push(c); }
    });
    var plan = {};
    var p = d.plan && typeof d.plan === 'object' ? d.plan : {};
    Object.keys(p).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !p[k] || typeof p[k] !== 'object') return;
      var day = {};
      SLOTS.forEach(function (s) { var e = sanitizeEntry(p[k][s], ids); if (e) day[s] = e; });
      if (Object.keys(day).length) plan[k] = day;
    });
    var shop = {};
    var sh = d.shop && typeof d.shop === 'object' ? d.shop : {};
    Object.keys(sh).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !sh[k] || typeof sh[k] !== 'object') return;
      var checked = {};
      var c = sh[k].checked && typeof sh[k].checked === 'object' ? sh[k].checked : {};
      Object.keys(c).slice(0, 2000).forEach(function (ik) { if (c[ik] === true) checked[ik.slice(0, 200)] = true; });
      var extras = (Array.isArray(sh[k].extras) ? sh[k].extras : []).map(function (x) {
        if (!x || typeof x !== 'object') return null;
        var text = str(x.text, 120).trim();
        return text ? { id: str(x.id, 40) || uid(), text: text, done: x.done === true } : null;
      }).filter(Boolean).slice(0, 300);
      shop[k] = { checked: checked, extras: extras };
    });
    return { version: 1, recipes: recipes, plan: plan, shop: shop, settings: sanitizeSettings(d.settings) };
  }

  var counter = 0;
  function uid() { counter = (counter + 1) % 1e6; return Date.now().toString(36) + Math.random().toString(36).slice(2, 7) + counter.toString(36); }

  // Fill empty slots with recipes, trying not to repeat one in the same week.
  function suggestFill(plan, recipes, start, slots, servings, rand) {
    rand = rand || Math.random;
    if (!recipes.length) return { plan: plan, added: 0 };
    var next = JSON.parse(JSON.stringify(plan));
    var used = {};
    planEntriesForWeek(plan, start, slots).forEach(function (pe) { if (pe.entry.r) used[pe.entry.r] = (used[pe.entry.r] || 0) + 1; });
    var added = 0;
    weekDays(start).forEach(function (d) {
      var k = dateKey(d);
      slots.forEach(function (slot) {
        if (next[k] && next[k][slot]) return;
        var min = Infinity;
        recipes.forEach(function (r) { min = Math.min(min, used[r.id] || 0); });
        var pool = recipes.filter(function (r) { return (used[r.id] || 0) === min; });
        var pick = pool[Math.floor(rand() * pool.length) % pool.length];
        next[k] = next[k] || {};
        next[k][slot] = { r: pick.id, s: servings };
        used[pick.id] = (used[pick.id] || 0) + 1;
        added++;
      });
    });
    return { plan: next, added: added };
  }

  return {
    UNITS: UNITS, CATEGORIES: CATEGORIES, SLOTS: SLOTS, EMOJI: EMOJI, DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    westernDigits: westernDigits, parseIngredient: parseIngredient, ingredientRows: ingredientRows, parseLines: parseLines,
    nameKey: nameKey, categorize: categorize, formatQty: formatQty, scaleRow: scaleRow, toBase: toBase, bestUnit: bestUnit, fromBase: fromBase,
    dateKey: dateKey, parseKey: parseKey, addDays: addDays, weekStart: weekStart, weekDays: weekDays,
    planEntriesForWeek: planEntriesForWeek, skipOnList: skipOnList, buildShopping: buildShopping, groupByCategory: groupByCategory,
    sanitizeSettings: sanitizeSettings, sanitizeRecipe: sanitizeRecipe, sanitizeData: sanitizeData, suggestFill: suggestFill, uid: uid
  };
});
