/* Plately translations: English, French and Arabic. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PlatelyI18n = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LANGS = {
    en: { name: 'English', dir: 'ltr', locale: 'en-GB' },
    fr: { name: 'Français', dir: 'ltr', locale: 'fr-FR' },
    ar: { name: 'العربية', dir: 'rtl', locale: 'ar-DZ' }
  };

  var STRINGS = {
    en: {
      tagline: 'Meals for the week, list for the shop',
      skipLink: 'Skip to content',
      navPlan: 'Plan', navRecipes: 'Recipes', navShop: 'Shopping',
      language: 'Language', toggleTheme: 'Switch light or dark', settings: 'Settings',

      prevWeek: 'Previous week', nextWeek: 'Next week', thisWeek: 'This week', today: 'Today',
      fillGaps: 'Fill the gaps', clearWeek: 'Clear week',
      filled: { one: 'Added {n} meal', other: 'Added {n} meals' },
      nothingToFill: 'Every meal this week is already planned.',
      weekCleared: 'Week cleared',
      breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner',
      addMeal: 'Add {meal}',
      mealsPlanned: { one: '{n} meal planned', other: '{n} meals planned' },
      planHint: 'Tap + on a day to plan a meal, or let Plately fill the gaps from your recipes. Drag a meal to move it.',
      needRecipes: 'Add a recipe first, or load the sample recipes.',
      servingsN: { one: '{n} serving', other: '{n} servings' },
      mealMenu: 'Meal options',

      pickTitle: '{meal}, {day}',
      searchRecipes: 'Search recipes',
      orNote: 'Or just write a note',
      notePh: 'Eating out, leftovers…',
      saveNote: 'Save note',
      servings: 'Servings',
      fewer: 'Fewer', more: 'More',
      remove: 'Remove', openRecipe: 'Open recipe', change: 'Change',
      noMatch: 'No recipe matches.',
      mealRemoved: 'Meal removed',

      newRecipe: 'New recipe',
      searchPh: 'Search by name, ingredient or tag',
      all: 'All', favourites: 'Favourites',
      minutes: '{n} min',
      recipesN: { one: '{n} recipe', other: '{n} recipes' },
      noRecipes: 'No recipes yet',
      noRecipesHint: 'Write down the dishes you cook often. Plately turns them into a week plan and a shopping list.',
      loadSamples: 'Load sample recipes',
      samplesLoaded: { one: 'Added {n} sample recipe', other: 'Added {n} sample recipes' },
      noResults: 'Nothing matches your search.',

      ingredients: 'Ingredients', steps: 'Steps', notes: 'Notes',
      cook: 'Start cooking', addToPlan: 'Add to plan', edit: 'Edit', duplicate: 'Duplicate', delete: 'Delete',
      favourite: 'Favourite', unfavourite: 'Remove from favourites',
      deleted: '"{name}" deleted', undo: 'Undo',
      metric: 'Grams and millilitres',
      copySuffix: '(copy)',
      plannedN: { one: 'Planned {n} time this week', other: 'Planned {n} times this week' },
      noIngredients: 'No ingredients yet.',
      noSteps: 'No steps yet.',

      addToPlanTitle: 'Add "{name}" to your plan',
      day: 'Day', meal: 'Meal',
      added: 'Added to {meal}, {day}',
      replaces: 'Replaces {name}',

      editRecipe: 'Edit recipe',
      name: 'Name', namePh: 'Grandma\'s chorba',
      icon: 'Icon',
      time: 'Time (minutes)',
      tags: 'Tags', tagsPh: 'dinner, quick, vegetarian',
      ingredientsHint: 'One per line, like "200 g flour" or "2 onions, chopped". Start a line with # for a heading.',
      stepsHint: 'One step per line.',
      notesPh: 'Tips, where the recipe came from…',
      readAs: 'How Plately reads your ingredients',
      readAsEmpty: 'Your ingredients will show here as Plately reads them.',
      noAmount: 'no amount',
      save: 'Save', cancel: 'Cancel', close: 'Close',
      nameRequired: 'Give the recipe a name.',
      saved: 'Recipe saved',

      stepOf: 'Step {n} of {total}',
      back: 'Back', next: 'Next', done: 'Done',
      awake: 'Your screen stays on while you cook.',
      showIngredients: 'Ingredients',

      shopFor: 'For {range}',
      itemsLeft: { one: '{n} item left', other: '{n} items left' },
      allBought: 'All bought. Enjoy your meals!',
      emptyShop: 'Your list is empty',
      emptyShopHint: 'Plan some meals for this week and the list builds itself, with amounts added up.',
      goPlan: 'Plan meals',
      addItemPh: 'Add something else, like dish soap',
      add: 'Add',
      copy: 'Copy', share: 'Share', copied: 'List copied', copyFailed: 'Could not copy the list',
      uncheckAll: 'Untick all',
      forRecipes: 'For {list}',
      plusSome: '+ a little',
      listTitle: 'Shopping list, {range}',
      cat_produce: 'Fruit and vegetables', cat_meat: 'Meat and fish', cat_dairy: 'Dairy and eggs', cat_bakery: 'Bread',
      cat_pantry: 'Pantry', cat_spices: 'Spices and herbs', cat_frozen: 'Frozen', cat_drinks: 'Drinks', cat_other: 'Other', cat_extra: 'Added by you',
      removeItem: 'Remove item',

      settingsTitle: 'Settings',
      weekStartsOn: 'Week starts on',
      planBreakfast: 'Plan breakfast too',
      defaultServings: 'Usual number of servings',
      metricDefault: 'Show cups and ounces in grams and millilitres',
      data: 'Your data',
      dataHint: 'Everything stays in this browser. Save a backup to keep it safe or move it to another device.',
      exportBtn: 'Save backup', importBtn: 'Restore backup',
      imported: 'Backup restored', importFailed: 'This file is not a Plately backup.',
      eraseAll: 'Erase everything',
      eraseConfirm: 'Erase all recipes, plans and lists? This cannot be undone.',
      erased: 'Everything erased',

      unit_mg: 'mg', unit_g: 'g', unit_kg: 'kg', unit_oz: 'oz', unit_lb: 'lb',
      unit_ml: 'ml', unit_cl: 'cl', unit_dl: 'dl', unit_l: 'l',
      unit_tsp: 'tsp', unit_tbsp: 'tbsp', unit_floz: 'fl oz',
      unit_cup: { one: 'cup', other: 'cups' },
      unit_pinch: { one: 'pinch', other: 'pinches' },
      unit_clove: { one: 'clove', other: 'cloves' },
      unit_can: { one: 'can', other: 'cans' },
      unit_slice: { one: 'slice', other: 'slices' },
      unit_bunch: { one: 'bunch', other: 'bunches' },
      unit_pack: { one: 'pack', other: 'packs' }
    },

    fr: {
      tagline: 'Les repas de la semaine, la liste de courses',
      skipLink: 'Aller au contenu',
      navPlan: 'Semaine', navRecipes: 'Recettes', navShop: 'Courses',
      language: 'Langue', toggleTheme: 'Passer en clair ou sombre', settings: 'Réglages',

      prevWeek: 'Semaine précédente', nextWeek: 'Semaine suivante', thisWeek: 'Cette semaine', today: 'Aujourd\'hui',
      fillGaps: 'Compléter', clearWeek: 'Vider la semaine',
      filled: { one: '{n} repas ajouté', other: '{n} repas ajoutés' },
      nothingToFill: 'Tous les repas de la semaine sont déjà prévus.',
      weekCleared: 'Semaine vidée',
      breakfast: 'Petit-déjeuner', lunch: 'Déjeuner', dinner: 'Dîner',
      addMeal: 'Ajouter : {meal}',
      mealsPlanned: { one: '{n} repas prévu', other: '{n} repas prévus' },
      planHint: 'Touchez + sur un jour pour prévoir un repas, ou laissez Plately compléter avec vos recettes. Glissez un repas pour le déplacer.',
      needRecipes: 'Ajoutez d\'abord une recette, ou chargez les recettes d\'exemple.',
      servingsN: { one: '{n} part', other: '{n} parts' },
      mealMenu: 'Options du repas',

      pickTitle: '{meal}, {day}',
      searchRecipes: 'Chercher une recette',
      orNote: 'Ou écrivez simplement une note',
      notePh: 'Au restaurant, restes…',
      saveNote: 'Enregistrer la note',
      servings: 'Parts',
      fewer: 'Moins', more: 'Plus',
      remove: 'Retirer', openRecipe: 'Ouvrir la recette', change: 'Changer',
      noMatch: 'Aucune recette ne correspond.',
      mealRemoved: 'Repas retiré',

      newRecipe: 'Nouvelle recette',
      searchPh: 'Chercher par nom, ingrédient ou étiquette',
      all: 'Toutes', favourites: 'Favoris',
      minutes: '{n} min',
      recipesN: { one: '{n} recette', other: '{n} recettes' },
      noRecipes: 'Pas encore de recettes',
      noRecipesHint: 'Notez les plats que vous cuisinez souvent. Plately en fait un menu de la semaine et une liste de courses.',
      loadSamples: 'Charger des recettes d\'exemple',
      samplesLoaded: { one: '{n} recette d\'exemple ajoutée', other: '{n} recettes d\'exemple ajoutées' },
      noResults: 'Rien ne correspond à votre recherche.',

      ingredients: 'Ingrédients', steps: 'Étapes', notes: 'Notes',
      cook: 'Commencer à cuisiner', addToPlan: 'Ajouter au menu', edit: 'Modifier', duplicate: 'Dupliquer', delete: 'Supprimer',
      favourite: 'Favori', unfavourite: 'Retirer des favoris',
      deleted: '« {name} » supprimée', undo: 'Annuler',
      metric: 'Grammes et millilitres',
      copySuffix: '(copie)',
      plannedN: { one: 'Prévue {n} fois cette semaine', other: 'Prévue {n} fois cette semaine' },
      noIngredients: 'Pas encore d\'ingrédients.',
      noSteps: 'Pas encore d\'étapes.',

      addToPlanTitle: 'Ajouter « {name} » au menu',
      day: 'Jour', meal: 'Repas',
      added: 'Ajoutée au {meal}, {day}',
      replaces: 'Remplace {name}',

      editRecipe: 'Modifier la recette',
      name: 'Nom', namePh: 'La chorba de grand-mère',
      icon: 'Icône',
      time: 'Durée (minutes)',
      tags: 'Étiquettes', tagsPh: 'dîner, rapide, végétarien',
      ingredientsHint: 'Un par ligne, comme « 200 g de farine » ou « 2 oignons, émincés ». Commencez une ligne par # pour un titre.',
      stepsHint: 'Une étape par ligne.',
      notesPh: 'Astuces, d\'où vient la recette…',
      readAs: 'Comment Plately lit vos ingrédients',
      readAsEmpty: 'Vos ingrédients s\'afficheront ici tels que Plately les lit.',
      noAmount: 'sans quantité',
      save: 'Enregistrer', cancel: 'Annuler', close: 'Fermer',
      nameRequired: 'Donnez un nom à la recette.',
      saved: 'Recette enregistrée',

      stepOf: 'Étape {n} sur {total}',
      back: 'Retour', next: 'Suivant', done: 'Terminé',
      awake: 'L\'écran reste allumé pendant que vous cuisinez.',
      showIngredients: 'Ingrédients',

      shopFor: 'Pour {range}',
      itemsLeft: { one: '{n} article restant', other: '{n} articles restants' },
      allBought: 'Tout est acheté. Bon appétit !',
      emptyShop: 'Votre liste est vide',
      emptyShopHint: 'Prévoyez des repas pour cette semaine et la liste se fait toute seule, avec les quantités additionnées.',
      goPlan: 'Prévoir les repas',
      addItemPh: 'Ajouter autre chose, comme du liquide vaisselle',
      add: 'Ajouter',
      copy: 'Copier', share: 'Partager', copied: 'Liste copiée', copyFailed: 'Impossible de copier la liste',
      uncheckAll: 'Tout décocher',
      forRecipes: 'Pour {list}',
      plusSome: '+ un peu',
      listTitle: 'Liste de courses, {range}',
      cat_produce: 'Fruits et légumes', cat_meat: 'Viande et poisson', cat_dairy: 'Produits laitiers et œufs', cat_bakery: 'Pain',
      cat_pantry: 'Épicerie', cat_spices: 'Épices et herbes', cat_frozen: 'Surgelés', cat_drinks: 'Boissons', cat_other: 'Autres', cat_extra: 'Ajoutés par vous',
      removeItem: 'Retirer l\'article',

      settingsTitle: 'Réglages',
      weekStartsOn: 'La semaine commence le',
      planBreakfast: 'Prévoir aussi le petit-déjeuner',
      defaultServings: 'Nombre de parts habituel',
      metricDefault: 'Afficher tasses et onces en grammes et millilitres',
      data: 'Vos données',
      dataHint: 'Tout reste dans ce navigateur. Enregistrez une sauvegarde pour la garder à l\'abri ou la passer sur un autre appareil.',
      exportBtn: 'Enregistrer une sauvegarde', importBtn: 'Restaurer une sauvegarde',
      imported: 'Sauvegarde restaurée', importFailed: 'Ce fichier n\'est pas une sauvegarde Plately.',
      eraseAll: 'Tout effacer',
      eraseConfirm: 'Effacer toutes les recettes, menus et listes ? C\'est définitif.',
      erased: 'Tout a été effacé',

      unit_mg: 'mg', unit_g: 'g', unit_kg: 'kg', unit_oz: 'oz', unit_lb: 'lb',
      unit_ml: 'ml', unit_cl: 'cl', unit_dl: 'dl', unit_l: 'l',
      unit_tsp: 'c. à café', unit_tbsp: 'c. à soupe', unit_floz: 'fl oz',
      unit_cup: { one: 'tasse', other: 'tasses' },
      unit_pinch: { one: 'pincée', other: 'pincées' },
      unit_clove: { one: 'gousse', other: 'gousses' },
      unit_can: { one: 'boîte', other: 'boîtes' },
      unit_slice: { one: 'tranche', other: 'tranches' },
      unit_bunch: { one: 'botte', other: 'bottes' },
      unit_pack: { one: 'sachet', other: 'sachets' }
    },

    ar: {
      tagline: 'وجبات الأسبوع وقائمة المشتريات',
      skipLink: 'انتقل إلى المحتوى',
      navPlan: 'الأسبوع', navRecipes: 'الوصفات', navShop: 'المشتريات',
      language: 'اللغة', toggleTheme: 'الوضع الفاتح أو الداكن', settings: 'الإعدادات',

      prevWeek: 'الأسبوع السابق', nextWeek: 'الأسبوع التالي', thisWeek: 'هذا الأسبوع', today: 'اليوم',
      fillGaps: 'املأ الفراغات', clearWeek: 'أفرغ الأسبوع',
      filled: { zero: 'لم تُضف أي وجبة', one: 'أُضيفت وجبة واحدة', two: 'أُضيفت وجبتان', few: 'أُضيفت {n} وجبات', many: 'أُضيفت {n} وجبة', other: 'أُضيفت {n} وجبة' },
      nothingToFill: 'كل وجبات هذا الأسبوع مخطط لها.',
      weekCleared: 'أُفرغ الأسبوع',
      breakfast: 'الفطور', lunch: 'الغداء', dinner: 'العشاء',
      addMeal: 'أضف {meal}',
      mealsPlanned: { zero: 'لا وجبات مخطط لها', one: 'وجبة واحدة مخطط لها', two: 'وجبتان مخطط لهما', few: '{n} وجبات مخطط لها', many: '{n} وجبة مخطط لها', other: '{n} وجبة مخطط لها' },
      planHint: 'اضغط + في أي يوم لتخطط وجبة، أو دع Plately يملأ الفراغات من وصفاتك. اسحب وجبة لتنقلها.',
      needRecipes: 'أضف وصفة أولًا، أو حمّل الوصفات النموذجية.',
      servingsN: { zero: '{n} حصة', one: 'حصة واحدة', two: 'حصتان', few: '{n} حصص', many: '{n} حصة', other: '{n} حصة' },
      mealMenu: 'خيارات الوجبة',

      pickTitle: '{meal}، {day}',
      searchRecipes: 'ابحث عن وصفة',
      orNote: 'أو اكتب ملاحظة فقط',
      notePh: 'خارج البيت، بقايا…',
      saveNote: 'احفظ الملاحظة',
      servings: 'الحصص',
      fewer: 'أقل', more: 'أكثر',
      remove: 'احذف', openRecipe: 'افتح الوصفة', change: 'غيّر',
      noMatch: 'لا توجد وصفة مطابقة.',
      mealRemoved: 'حُذفت الوجبة',

      newRecipe: 'وصفة جديدة',
      searchPh: 'ابحث بالاسم أو المكوّن أو الوسم',
      all: 'الكل', favourites: 'المفضلة',
      minutes: '{n} د',
      recipesN: { zero: 'لا وصفات', one: 'وصفة واحدة', two: 'وصفتان', few: '{n} وصفات', many: '{n} وصفة', other: '{n} وصفة' },
      noRecipes: 'لا وصفات بعد',
      noRecipesHint: 'دوّن الأطباق التي تطبخها كثيرًا، وسيحوّلها Plately إلى خطة أسبوعية وقائمة مشتريات.',
      loadSamples: 'حمّل وصفات نموذجية',
      samplesLoaded: { zero: 'لم تُضف وصفات', one: 'أُضيفت وصفة نموذجية واحدة', two: 'أُضيفت وصفتان نموذجيتان', few: 'أُضيفت {n} وصفات نموذجية', many: 'أُضيفت {n} وصفة نموذجية', other: 'أُضيفت {n} وصفة نموذجية' },
      noResults: 'لا شيء يطابق بحثك.',

      ingredients: 'المكوّنات', steps: 'الخطوات', notes: 'ملاحظات',
      cook: 'ابدأ الطبخ', addToPlan: 'أضف إلى الخطة', edit: 'عدّل', duplicate: 'انسخ', delete: 'احذف',
      favourite: 'مفضلة', unfavourite: 'أزل من المفضلة',
      deleted: 'حُذفت «{name}»', undo: 'تراجع',
      metric: 'غرامات وملليلترات',
      copySuffix: '(نسخة)',
      plannedN: { zero: 'غير مخطط لها هذا الأسبوع', one: 'مخطط لها مرة هذا الأسبوع', two: 'مخطط لها مرتين هذا الأسبوع', few: 'مخطط لها {n} مرات هذا الأسبوع', many: 'مخطط لها {n} مرة هذا الأسبوع', other: 'مخطط لها {n} مرة هذا الأسبوع' },
      noIngredients: 'لا مكوّنات بعد.',
      noSteps: 'لا خطوات بعد.',

      addToPlanTitle: 'أضف «{name}» إلى خطتك',
      day: 'اليوم', meal: 'الوجبة',
      added: 'أُضيفت إلى {meal}، {day}',
      replaces: 'تحل محل {name}',

      editRecipe: 'عدّل الوصفة',
      name: 'الاسم', namePh: 'شوربة الجدة',
      icon: 'الأيقونة',
      time: 'المدة (بالدقائق)',
      tags: 'الوسوم', tagsPh: 'عشاء، سريع، نباتي',
      ingredientsHint: 'مكوّن في كل سطر، مثل «200 غ دقيق» أو «2 بصل، مقطع». ابدأ السطر بـ # لعنوان فرعي.',
      stepsHint: 'خطوة في كل سطر.',
      notesPh: 'نصائح، مصدر الوصفة…',
      readAs: 'كيف يقرأ Plately مكوّناتك',
      readAsEmpty: 'ستظهر مكوّناتك هنا كما يقرأها Plately.',
      noAmount: 'دون كمية',
      save: 'احفظ', cancel: 'إلغاء', close: 'أغلق',
      nameRequired: 'أعطِ الوصفة اسمًا.',
      saved: 'حُفظت الوصفة',

      stepOf: 'الخطوة {n} من {total}',
      back: 'السابق', next: 'التالي', done: 'تم',
      awake: 'تبقى الشاشة مضاءة أثناء الطبخ.',
      showIngredients: 'المكوّنات',

      shopFor: 'من أجل {range}',
      itemsLeft: { zero: 'لم يبق شيء', one: 'بقي غرض واحد', two: 'بقي غرضان', few: 'بقيت {n} أغراض', many: 'بقي {n} غرضًا', other: 'بقي {n} غرض' },
      allBought: 'اشتريت كل شيء. بالهناء والشفاء!',
      emptyShop: 'قائمتك فارغة',
      emptyShopHint: 'خطط بعض الوجبات لهذا الأسبوع وستُبنى القائمة وحدها، مع جمع الكميات.',
      goPlan: 'خطط الوجبات',
      addItemPh: 'أضف شيئًا آخر، مثل سائل الأواني',
      add: 'أضف',
      copy: 'انسخ', share: 'شارك', copied: 'نُسخت القائمة', copyFailed: 'تعذّر نسخ القائمة',
      uncheckAll: 'ألغِ كل العلامات',
      forRecipes: 'من أجل {list}',
      plusSome: '+ قليلًا',
      listTitle: 'قائمة المشتريات، {range}',
      cat_produce: 'خضر وفواكه', cat_meat: 'لحوم وأسماك', cat_dairy: 'ألبان وبيض', cat_bakery: 'خبز',
      cat_pantry: 'مواد غذائية', cat_spices: 'توابل وأعشاب', cat_frozen: 'مجمدات', cat_drinks: 'مشروبات', cat_other: 'أخرى', cat_extra: 'أضفتها أنت',
      removeItem: 'احذف الغرض',

      settingsTitle: 'الإعدادات',
      weekStartsOn: 'يبدأ الأسبوع يوم',
      planBreakfast: 'خطط الفطور أيضًا',
      defaultServings: 'عدد الحصص المعتاد',
      metricDefault: 'اعرض الأكواب والأوقيات بالغرام والملليلتر',
      data: 'بياناتك',
      dataHint: 'كل شيء يبقى في هذا المتصفح. احفظ نسخة احتياطية لتحميها أو لتنقلها إلى جهاز آخر.',
      exportBtn: 'احفظ نسخة احتياطية', importBtn: 'استعد نسخة احتياطية',
      imported: 'استُعيدت النسخة الاحتياطية', importFailed: 'هذا الملف ليس نسخة احتياطية من Plately.',
      eraseAll: 'امسح كل شيء',
      eraseConfirm: 'مسح كل الوصفات والخطط والقوائم؟ لا يمكن التراجع عن ذلك.',
      erased: 'مُسح كل شيء',

      unit_mg: 'ملغ', unit_g: 'غ', unit_kg: 'كغ', unit_oz: 'أوقية', unit_lb: 'رطل',
      unit_ml: 'مل', unit_cl: 'سل', unit_dl: 'دل', unit_l: 'ل',
      unit_tsp: { one: 'ملعقة صغيرة', two: 'ملعقتان صغيرتان', few: 'ملاعق صغيرة', other: 'ملعقة صغيرة' },
      unit_tbsp: { one: 'ملعقة كبيرة', two: 'ملعقتان كبيرتان', few: 'ملاعق كبيرة', other: 'ملعقة كبيرة' },
      unit_floz: 'أوقية سائلة',
      unit_cup: { one: 'كوب', two: 'كوبان', few: 'أكواب', other: 'كوب' },
      unit_pinch: { one: 'رشة', two: 'رشتان', few: 'رشات', other: 'رشة' },
      unit_clove: { one: 'فص', two: 'فصان', few: 'فصوص', other: 'فص' },
      unit_can: { one: 'علبة', two: 'علبتان', few: 'علب', other: 'علبة' },
      unit_slice: { one: 'شريحة', two: 'شريحتان', few: 'شرائح', other: 'شريحة' },
      unit_bunch: { one: 'حزمة', two: 'حزمتان', few: 'حزم', other: 'حزمة' },
      unit_pack: { one: 'كيس', two: 'كيسان', few: 'أكياس', other: 'كيس' }
    }
  };

  function plural(lang, forms, n) {
    if (typeof forms === 'string') return forms;
    var rule = 'other';
    try { rule = new Intl.PluralRules(LANGS[lang] ? LANGS[lang].locale : 'en').select(n); } catch (e) {}
    if (lang === 'ar' && n === 0 && forms.zero) rule = 'zero';
    return forms[rule] != null ? forms[rule] : forms.other;
  }

  function fill(s, vars) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; });
  }

  function translator(lang) {
    var table = STRINGS[lang] || STRINGS.en;
    return function t(key, vars) {
      var v = table[key] != null ? table[key] : STRINGS.en[key];
      if (v == null) return key;
      if (typeof v === 'object') v = plural(lang, v, vars && vars.n != null ? Number(vars.n) : 1);
      return fill(v, vars);
    };
  }

  // A unit's word for an amount: "cup" for 1, "cups" for 1.5.
  function unitLabel(lang, unit, qty) {
    if (!unit) return '';
    var table = STRINGS[lang] || STRINGS.en;
    var v = table['unit_' + unit];
    if (v == null) return unit;
    if (typeof v === 'string') return v;
    var n = qty == null ? 1 : qty;
    if (lang !== 'ar' && n > 1) return v.other;
    if (lang !== 'ar') return v.one;
    var whole = Math.round(n);
    if (Math.abs(n - whole) > 0.01) return v.other;
    return plural(lang, v, whole);
  }

  function detect(list) {
    var langs = (list || []).map(function (l) { return String(l).slice(0, 2).toLowerCase(); });
    for (var i = 0; i < langs.length; i++) if (STRINGS[langs[i]]) return langs[i];
    return 'en';
  }

  return { LANGS: LANGS, STRINGS: STRINGS, translator: translator, unitLabel: unitLabel, plural: plural, detect: detect };
});
