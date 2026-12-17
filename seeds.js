/* Plately sample recipes, so a new user can try the planner straight away. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PlatelySeeds = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var BASE = [
    { id: 'sample-shakshuka', emoji: '🍳', servings: 2, time: 25 },
    { id: 'sample-chorba', emoji: '🍲', servings: 4, time: 60 },
    { id: 'sample-lentils', emoji: '🥣', servings: 4, time: 40 },
    { id: 'sample-couscous', emoji: '🥘', servings: 6, time: 90 },
    { id: 'sample-pasta', emoji: '🍝', servings: 2, time: 20 },
    { id: 'sample-oats', emoji: '🥞', servings: 1, time: 5 }
  ];

  var TEXT = {
    en: [
      { name: 'Shakshuka', tags: ['breakfast', 'vegetarian', 'quick'],
        ingredients: '2 tbsp olive oil\n1 onion, chopped\n1 red pepper, sliced\n2 cloves garlic, minced\n1 tsp cumin\n1 tsp paprika\n400 g tomatoes, chopped\n4 eggs\nsalt to taste\nFresh parsley',
        steps: 'Warm the oil in a pan and soften the onion and pepper for 5 minutes.\nAdd the garlic and spices and stir for a minute.\nAdd the tomatoes, season and simmer for 10 minutes until thick.\nMake four hollows, crack in the eggs, cover and cook until the whites set.\nScatter parsley and serve with bread.' },
      { name: 'Chorba frik', tags: ['soup', 'Algerian', 'Ramadan'],
        ingredients: '400 g lamb, cut in small pieces\n1 onion, grated\n2 tomatoes, grated\n2 tbsp tomato paste\n1 bunch coriander\n150 g frik\n100 g chickpeas, soaked overnight\n2 tbsp olive oil\n1 tsp ras el hanout\n1/2 tsp cinnamon\nsalt and black pepper\n2 l water',
        steps: 'Brown the lamb with the oil, onion and spices in a large pot.\nAdd the tomatoes, tomato paste and half the coriander, then cook for 5 minutes.\nPour in the water, add the chickpeas and simmer for 40 minutes.\nRinse the frik, add it and cook for 20 more minutes, stirring now and then.\nFinish with the rest of the coriander and a squeeze of lemon.' },
      { name: 'Red lentil soup', tags: ['soup', 'vegetarian', 'budget'],
        ingredients: '250 g red lentils\n1 onion, chopped\n2 carrots, diced\n2 cloves garlic\n1 tbsp tomato paste\n1 tsp cumin\n1 l vegetable stock\n2 tbsp olive oil\n1 lemon',
        steps: 'Soften the onion and carrots in the oil for 6 minutes.\nAdd the garlic, cumin and tomato paste and stir for a minute.\nAdd the rinsed lentils and the stock and simmer for 20 minutes.\nBlend until smooth and season with salt and lemon juice.' },
      { name: 'Chicken couscous', tags: ['dinner', 'Algerian', 'family'],
        ingredients: '1 kg chicken pieces\n500 g couscous\n2 onions, quartered\n3 carrots\n2 courgettes\n1 turnip\n200 g chickpeas, cooked\n2 tomatoes\n1 tbsp tomato paste\n1 tsp ras el hanout\n1/2 tsp turmeric\n3 tbsp olive oil\n30 g butter\nsalt and black pepper',
        steps: 'Brown the chicken with the oil, onions and spices in the bottom of a couscoussier.\nAdd the tomatoes, tomato paste and 2 litres of water and bring to a boil.\nAdd the carrots and turnip and cook for 25 minutes, then the courgettes and chickpeas for 15 more.\nSteam the couscous over the broth three times, rubbing it with butter and a little salted water each time.\nServe the couscous with the vegetables, the chicken and a bowl of broth.' },
      { name: 'Garlic tomato pasta', tags: ['dinner', 'quick', 'vegetarian'],
        ingredients: '200 g spaghetti\n3 tbsp olive oil\n3 cloves garlic, sliced\n250 g cherry tomatoes, halved\n1 pinch chili flakes\n40 g parmesan\nFresh basil',
        steps: 'Cook the pasta in salted water until just tender.\nMeanwhile, warm the oil with the garlic and chili until the garlic turns golden.\nAdd the tomatoes and cook until they burst.\nToss in the pasta with a splash of its water, then the parmesan and basil.' },
      { name: 'Overnight oats', tags: ['breakfast', 'quick'],
        ingredients: '1/2 cup oats\n1/2 cup milk\n3 tbsp yogurt\n1 tsp honey\n1 banana\n1 tbsp almonds',
        steps: 'Mix the oats, milk, yogurt and honey in a jar.\nClose it and leave it in the fridge overnight.\nIn the morning, top with sliced banana and almonds.' }
    ],
    fr: [
      { name: 'Chakchouka', tags: ['petit-déjeuner', 'végétarien', 'rapide'],
        ingredients: '2 c. à soupe d\'huile d\'olive\n1 oignon, émincé\n1 poivron rouge, en lanières\n2 gousses d\'ail, hachées\n1 c. à café de cumin\n1 c. à café de paprika\n400 g de tomates, concassées\n4 œufs\nsel au goût\nPersil frais',
        steps: 'Faites chauffer l\'huile et faites revenir l\'oignon et le poivron 5 minutes.\nAjoutez l\'ail et les épices et remuez une minute.\nAjoutez les tomates, salez et laissez mijoter 10 minutes.\nCreusez quatre puits, cassez-y les œufs, couvrez et laissez cuire jusqu\'à ce que les blancs prennent.\nParsemez de persil et servez avec du pain.' },
      { name: 'Chorba frik', tags: ['soupe', 'algérien', 'Ramadan'],
        ingredients: '400 g d\'agneau, en petits morceaux\n1 oignon, râpé\n2 tomates, râpées\n2 c. à soupe de concentré de tomate\n1 botte de coriandre\n150 g de frik\n100 g de pois chiches, trempés la veille\n2 c. à soupe d\'huile d\'olive\n1 c. à café de ras el hanout\n1/2 c. à café de cannelle\nsel et poivre noir\n2 l d\'eau',
        steps: 'Faites revenir l\'agneau avec l\'huile, l\'oignon et les épices dans une grande marmite.\nAjoutez les tomates, le concentré et la moitié de la coriandre, puis laissez cuire 5 minutes.\nVersez l\'eau, ajoutez les pois chiches et laissez mijoter 40 minutes.\nRincez le frik, ajoutez-le et laissez cuire encore 20 minutes en remuant de temps en temps.\nTerminez avec le reste de la coriandre et un filet de citron.' },
      { name: 'Soupe de lentilles corail', tags: ['soupe', 'végétarien', 'petit budget'],
        ingredients: '250 g de lentilles corail\n1 oignon, émincé\n2 carottes, en dés\n2 gousses d\'ail\n1 c. à soupe de concentré de tomate\n1 c. à café de cumin\n1 l de bouillon de légumes\n2 c. à soupe d\'huile d\'olive\n1 citron',
        steps: 'Faites revenir l\'oignon et les carottes dans l\'huile 6 minutes.\nAjoutez l\'ail, le cumin et le concentré et remuez une minute.\nAjoutez les lentilles rincées et le bouillon et laissez mijoter 20 minutes.\nMixez, puis salez et ajoutez le jus de citron.' },
      { name: 'Couscous au poulet', tags: ['dîner', 'algérien', 'famille'],
        ingredients: '1 kg de morceaux de poulet\n500 g de couscous\n2 oignons, en quartiers\n3 carottes\n2 courgettes\n1 navet\n200 g de pois chiches, cuits\n2 tomates\n1 c. à soupe de concentré de tomate\n1 c. à café de ras el hanout\n1/2 c. à café de curcuma\n3 c. à soupe d\'huile d\'olive\n30 g de beurre\nsel et poivre noir',
        steps: 'Faites dorer le poulet avec l\'huile, les oignons et les épices au fond du couscoussier.\nAjoutez les tomates, le concentré et 2 litres d\'eau et portez à ébullition.\nAjoutez les carottes et le navet pour 25 minutes, puis les courgettes et les pois chiches pour 15 minutes.\nFaites cuire le couscous à la vapeur trois fois, en le travaillant à chaque fois avec du beurre et un peu d\'eau salée.\nServez le couscous avec les légumes, le poulet et un bol de bouillon.' },
      { name: 'Pâtes à l\'ail et aux tomates', tags: ['dîner', 'rapide', 'végétarien'],
        ingredients: '200 g de spaghetti\n3 c. à soupe d\'huile d\'olive\n3 gousses d\'ail, émincées\n250 g de tomates cerises, coupées en deux\n1 pincée de piment\n40 g de parmesan\nBasilic frais',
        steps: 'Faites cuire les pâtes dans de l\'eau salée, al dente.\nPendant ce temps, chauffez l\'huile avec l\'ail et le piment jusqu\'à ce que l\'ail dore.\nAjoutez les tomates et laissez-les éclater.\nMélangez avec les pâtes et un peu d\'eau de cuisson, puis le parmesan et le basilic.' },
      { name: 'Porridge de la veille', tags: ['petit-déjeuner', 'rapide'],
        ingredients: '1/2 tasse de flocons d\'avoine\n1/2 tasse de lait\n3 c. à soupe de yaourt\n1 c. à café de miel\n1 banane\n1 c. à soupe d\'amandes',
        steps: 'Mélangez l\'avoine, le lait, le yaourt et le miel dans un bocal.\nFermez et laissez au frigo toute la nuit.\nLe matin, ajoutez la banane en rondelles et les amandes.' }
    ],
    ar: [
      { name: 'شكشوكة', tags: ['فطور', 'نباتي', 'سريع'],
        ingredients: '2 ملعقة كبيرة زيت زيتون\n1 بصلة، مقطعة\n1 فلفل أحمر، شرائح\n2 فص ثوم، مهروس\n1 ملعقة صغيرة كمون\n1 ملعقة صغيرة فلفل أحمر حلو\n400 غ طماطم، مقطعة\n4 بيضات\nملح حسب الذوق\nبقدونس طازج',
        steps: 'سخّن الزيت وقلّب البصل والفلفل 5 دقائق.\nأضف الثوم والتوابل وقلّب دقيقة.\nأضف الطماطم والملح واتركها تنضج 10 دقائق حتى تتكاثف.\nاصنع أربع حفر واكسر فيها البيض، غطّ واتركه حتى يتماسك البياض.\nرشّ البقدونس وقدّمها مع الخبز.' },
      { name: 'شوربة فريك', tags: ['شوربة', 'جزائري', 'رمضان'],
        ingredients: '400 غ لحم غنم، قطع صغيرة\n1 بصلة، مبشورة\n2 طماطم، مبشورة\n2 ملعقة كبيرة معجون طماطم\n1 حزمة كزبرة\n150 غ فريك\n100 غ حمص، منقوع من الليلة\n2 ملعقة كبيرة زيت زيتون\n1 ملعقة صغيرة راس الحانوت\n1/2 ملعقة صغيرة قرفة\nملح وفلفل أسود\n2 ل ماء',
        steps: 'حمّر اللحم مع الزيت والبصل والتوابل في قدر كبير.\nأضف الطماطم والمعجون ونصف الكزبرة واتركها 5 دقائق.\nأضف الماء والحمص واتركها تغلي على نار هادئة 40 دقيقة.\nاغسل الفريك وأضفه واتركه 20 دقيقة أخرى مع التحريك من حين لآخر.\nأضف باقي الكزبرة وقليلًا من الليمون.' },
      { name: 'شوربة عدس أحمر', tags: ['شوربة', 'نباتي', 'اقتصادي'],
        ingredients: '250 غ عدس أحمر\n1 بصلة، مقطعة\n2 جزر، مكعبات\n2 فص ثوم\n1 ملعقة كبيرة معجون طماطم\n1 ملعقة صغيرة كمون\n1 ل مرق خضار\n2 ملعقة كبيرة زيت زيتون\n1 ليمون',
        steps: 'قلّب البصل والجزر في الزيت 6 دقائق.\nأضف الثوم والكمون والمعجون وقلّب دقيقة.\nأضف العدس المغسول والمرق واتركها 20 دقيقة.\nاخلطها حتى تنعم وأضف الملح وعصير الليمون.' },
      { name: 'كسكس بالدجاج', tags: ['عشاء', 'جزائري', 'عائلي'],
        ingredients: '1 كغ قطع دجاج\n500 غ كسكس\n2 بصل، أرباع\n3 جزر\n2 كوسة\n1 لفت\n200 غ حمص، مطبوخ\n2 طماطم\n1 ملعقة كبيرة معجون طماطم\n1 ملعقة صغيرة راس الحانوت\n1/2 ملعقة صغيرة كركم\n3 ملعقة كبيرة زيت زيتون\n30 غ زبدة\nملح وفلفل أسود',
        steps: 'حمّر الدجاج مع الزيت والبصل والتوابل في أسفل الكسكاس.\nأضف الطماطم والمعجون ولترين من الماء واتركه يغلي.\nأضف الجزر واللفت 25 دقيقة، ثم الكوسة والحمص 15 دقيقة.\nفوّر الكسكس فوق المرق ثلاث مرات، وافركه في كل مرة بالزبدة وقليل من الماء المملح.\nقدّم الكسكس مع الخضر والدجاج وصحن من المرق.' },
      { name: 'معكرونة بالثوم والطماطم', tags: ['عشاء', 'سريع', 'نباتي'],
        ingredients: '200 غ سباغيتي\n3 ملعقة كبيرة زيت زيتون\n3 فص ثوم، شرائح\n250 غ طماطم كرزية، أنصاف\n1 رشة فلفل حار مجروش\n40 غ جبن بارميزان\nريحان طازج',
        steps: 'اسلق المعكرونة في ماء مملح حتى تنضج.\nفي الأثناء، سخّن الزيت مع الثوم والفلفل حتى يذهب لون الثوم.\nأضف الطماطم واتركها حتى تتفتح.\nاخلط المعكرونة مع قليل من ماء سلقها، ثم الجبن والريحان.' },
      { name: 'شوفان الليل', tags: ['فطور', 'سريع'],
        ingredients: '1/2 كوب شوفان\n1/2 كوب حليب\n3 ملعقة كبيرة زبادي\n1 ملعقة صغيرة عسل\n1 موزة\n1 ملعقة كبيرة لوز',
        steps: 'اخلط الشوفان والحليب والزبادي والعسل في برطمان.\nأغلقه واتركه في الثلاجة طوال الليل.\nفي الصباح، أضف شرائح الموز واللوز.' }
    ]
  };

  function samples(lang, now) {
    var list = TEXT[lang] || TEXT.en;
    now = now || Date.now();
    return BASE.map(function (b, i) {
      var t = list[i];
      return { id: b.id, name: t.name, emoji: b.emoji, servings: b.servings, time: b.time, tags: t.tags.slice(),
        ingredients: t.ingredients, steps: t.steps, notes: '', fav: false, created: now + i, updated: now + i };
    });
  }

  return { samples: samples, TEXT: TEXT };
});
