<p align="center"><img src="docs/banner.svg" alt="Plately, a weekly meal planner" width="100%"></p>

# Plately

A weekly meal planner with a recipe box and a shopping list that writes itself. Keep your recipes, put them on the days you'll cook them, and Plately adds up every ingredient for the week, converts the units, and sorts the list by aisle so one trip to the shop covers it all.

No account, no server, no tracking. Everything stays in your browser and it works offline.

## Features

- **Week planner.** Lunch and dinner for every day (breakfast too if you want it), with servings per meal. Drag a meal to another day to move it, or onto another meal to swap them. Write a note like "eating out" in any slot.
- **Fill the gaps.** One tap fills the empty slots of the week with the recipes you've cooked least, so the week stays varied. Undo puts it back.
- **Recipe box.** Write ingredients the way you'd say them, one per line: `2 tbsp olive oil`, `1½ cups flour`, `3 cloves garlic, crushed`, `salt to taste`. A live preview shows how Plately reads each line and which aisle it goes in. Tags, favourites, search (by name, tag or ingredient), duplicate, and `# headings` to split ingredients into parts.
- **Scaling and units.** Change the servings and every amount scales, with readable fractions (½, ⅓, ¼). Switch to metric to turn cups and spoons into grams and millilitres.
- **Shopping list.** Built from the week's plan: the same ingredient from different recipes is merged (`2 onions` + `1 onion` → `3 onions`), small spoons become cups, grams become kilos, and each item shows which recipes need it. Grouped by aisle, with a progress bar, ticks that stay put, your own extra items, and copy or share as plain text.
- **Cook mode.** One big step at a time, with the ingredients a tap away. The screen stays on while you cook (where the browser allows it).
- **Three languages.** English, French and Arabic, with a full right-to-left layout and proper Arabic plurals. The ingredient reader understands units and number words in all three, including Arabic digits (`٢ ملعقة كبيرة زيت زيتون`).
- **Starter recipes.** Six recipes to try it out (shakshuka, chorba frik, red lentil soup, chicken couscous, garlic tomato pasta, overnight oats), in your language.
- **Your week, your way.** Start the week on Monday, Saturday or Sunday, and pick your default servings.
- **Light and dark.** Follows your system, or pick one.
- **Undo** for deleting a recipe, clearing a week, removing a meal or erasing everything.
- **Backup and restore** as a JSON file.
- **Installable** as an app (PWA), and works with no connection. Prints cleanly too.

## Keyboard

| Key | Action |
| --- | --- |
| 1, 2, 3 | Plan, Recipes, Shopping |
| / | Search recipes |
| N | New recipe |
| ← → | Previous or next step in cook mode |

## Run it

It's plain HTML, CSS and JavaScript with no build step and no dependencies.

```bash
git clone https://github.com/Alaeddineath/plately.git
cd plately
python3 -m http.server 8000
```

Then open http://localhost:8000. You can also open `index.html` straight from disk; only the offline install needs a web server.

To put it online, turn on GitHub Pages for the `main` branch in the repository settings.

## Tests

```bash
npm test
```

The tests use Node's built-in test runner (Node 18 or newer) and cover the ingredient reader (English, French and Arabic, fractions, ranges, "to taste", odd input), name matching across plurals and accents, aisle sorting, number formatting, scaling and metric conversion, weeks that start on different days, building and merging the shopping list, "fill the gaps", data checks for backups, the sample recipes, and the translations (every key in every language, matching placeholders, Arabic plural forms).

## Files

| File | What it does |
| --- | --- |
| `core.js` | Ingredient reader, units, scaling, weeks, shopping list and data checks. Pure functions, no DOM. |
| `i18n.js` | English, French and Arabic text. |
| `seeds.js` | The six starter recipes in three languages. |
| `app.js` | The interface. |
| `styles.css` | Layout and themes. |
| `sw.js` | Service worker for offline use. |

## Privacy

Plately stores your recipes, plans and shopping ticks in your browser's local storage. Nothing is sent anywhere. Use **Settings → Save backup** to keep a copy or move it to another device.

## License

MIT
