import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BLOCKS } from '../js/languages.js';
import { guessLanguage, inLang, loadLanguage, readBook, setLanguage, tr } from '../js/words.js';
import { animalWords } from '../js/cookbook.js';
import * as k from '../js/kitchen.js';
import { ALL, TOOLS, WORLD } from '../js/food.js';
import { LISTS } from '../js/ideas.js';
import { clean } from '../js/store.js';

const LANGS = ['es', 'fr'], books = Object.fromEntries(await Promise.all(LANGS.map(async (l) => [l, readBook((await import(`../js/text-${l}.js`)).default)])));
test('Spanish and French have every line, with the same marks and numbers', () => {
  const marks = (s) => (s.match(/#|\{\d?\}|<\/?\d>/g) ?? []).map((m) => m.replace(/\d(?=\})/, '')).sort().join(' '), digits = (s) => (s.replace(/(\d)[,.\s\u00a0\u202f](?=\d{3}(?!\d))/g, '$1').match(/\d+/g) ?? []).sort().join(' ');
  for (const l of LANGS) for (const [en] of BLOCKS) { const t = books[l][en]; assert.ok(t?.trim(), `${l}: ${en}`); assert.equal(marks(t), marks(en), t); if (!/billion/.test(en)) assert.equal(digits(t), digits(en), t); assert.ok(!/[<>](?!\/?\d>)(?!$)/.test(t.replace(/<\/?\d>/g, '')), t); }
});
test('the screen Today has no English left in Spanish and French', () => { for (const l of LANGS) for (const id of ['week', 'table']) for (const [en] of LISTS.find((x) => x.id === id).list) assert.ok(books[l][en], `${l}: ${en}`); });
test('every ingredient, tool and dish can be read in Spanish and French, warnings included', () => { for (const l of LANGS) for (const row of [...ALL, ...TOOLS].flatMap((x) => [x.name, x.tip]).concat(WORLD.flatMap((g) => g.list.map((d) => d.what)))) assert.ok(row[l] ?? books[l][row[0]], `${l}: ${row[0]}`); assert.match(books.es['Peel and always cook it well. Never eat it raw.'], /nunca cruda/); assert.match(books.fr['Dried: soak, throw the water away, then boil hard for 10 minutes before simmering.'], /jette l'eau.*10 minutes/); });
test('a language loads when it is chosen, and the app starts in the language of the phone', async () => {
  setLanguage('es'); assert.equal(tr('Today'), 'Today', 'still on its way'); for (const l of LANGS) { assert.equal(await loadLanguage(l), true); assert.equal(await loadLanguage(l), false); } assert.equal(await loadLanguage('nl'), false); assert.equal(await loadLanguage('constructor'), false);
  setLanguage('es'); assert.equal(tr('Today'), 'Hoy'); assert.equal(tr('December: kale, leeks.'), 'Diciembre: kale, puerros.'); setLanguage('fr'); assert.equal(tr('Today'), "Aujourd'hui"); assert.equal(inLang(['Vegetables', 'Groenten', 'Gemüse'], 'fr'), 'Légumes'); assert.equal(inLang(['x', 'y', 'z'], 'de'), 'z'); assert.equal(inLang(['No such row', 'y', 'z'], 'fr'), 'No such row'); setLanguage('en');
  assert.equal(guessLanguage(['fr-CA', 'en']), 'fr'); assert.equal(guessLanguage(['da', 'de-AT']), 'de'); assert.equal(guessLanguage(['__proto__', 'da']), 'en'); assert.equal(guessLanguage(undefined), 'en'); assert.equal(clean({ lang: 'fr' }).lang, 'fr'); assert.notEqual(clean({ lang: 'xx' }).lang, 'xx');
});
test('every language file is kept for offline use', () => { const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8'); for (const l of LANGS) assert.ok(sw.includes(`'text-${l}'`)); });
test('animal ingredients are found in Spanish and French, plants with the same words are not', () => {
  for (const x of ['200 ml leche', '100 g de mantequilla', '2 huevos', 'queso rallado', 'miel', 'pechuga de pollo', 'nata para cocinar', '1 lata de atún', '20 cl de crème', '50 g de beurre', '3 œufs', 'fromage râpé', '200 g de lardons', 'yaourt nature', 'filet de saumon', 'jambon', 'lait demi-écrémé', 'leche entera']) assert.ok(animalWords([x]).length, x);
  for (const x of ['400 ml leche de coco', 'leche de almendras', 'nata de avena', 'mantequilla de cacahuete', 'queso vegano', 'leche vegetal', 'yogur de soja', 'manteca de cacao', 'lait de coco', "lait d'avoine", "lait d'amande", 'beurre de cacahuète', 'beurre végétal', 'crème de soja', 'fromage végétal', 'yaourt au soja', 'sin huevo', 'sans beurre', 'crème de coco', 'lait végétal', 'champiñones', 'pois chiches', 'crema de cacahuete']) assert.deepEqual(animalWords([x]), [], x);
});
test('labels and pasted recipes in Spanish and French', () => {
  const a = (t) => k.readLabel(t).animal.length > 0;
  for (const t of ['azúcar, suero de leche', 'leche en polvo', 'clara de huevo', 'gelatina', 'cochinilla', 'manteca de cerdo', 'farine, lait en poudre', "blanc d'œuf", 'lactosérum', 'gélatine', "cire d'abeille", 'saindoux', 'beurre', 'queso', 'œufs']) assert.ok(a(t), t);
  for (const t of ['leche de coco', 'manteca de cacao', 'beurre de cacao', 'beurre de karité', 'lait de coco', 'Azúcar. Puede contener trazas de leche.', 'Sucre. Peut contenir des traces de lait.', 'bebida de avena', "boisson à l'avoine", 'sel, sucre']) assert.ok(!a(t), t);
  assert.ok(k.readLabel('harina de trigo, soja, avellanas').has.includes('gluten')); assert.ok(k.readLabel('farine de blé, noisettes').has.includes('nuts')); assert.ok(!k.readLabel('noix de coco, noix de muscade').has.includes('nuts')); assert.ok(!k.readLabel('nuez moscada').has.includes('nuts'));
  const es = k.readRecipe('Sopa de calabaza\nPara 4 personas\nIngredientes:\n1 calabaza\n2 cucharadas de aceite\nPreparación\nCorta la calabaza.\nCuece 20 minutos.'); assert.deepEqual([es.name, es.serves, es.items.length, es.steps.length], ['Sopa de calabaza', 4, 2, 2]);
  const fr = k.readRecipe("Soupe de potiron\nPour 4 personnes\nIngrédients\n1 potiron\n2 cuillères à soupe d'huile\nPréparation\nCoupe le potiron.\nFais cuire 20 minutes."); assert.deepEqual([fr.name, fr.serves, fr.items.length, fr.steps.length], ['Soupe de potiron', 4, 2, 2]);
  assert.equal(k.readLine('2 cucharadas de aceite').name, 'aceite'); assert.equal(k.readLine('1 boîte de tomates').name, 'tomates'); assert.equal(k.readLine('2 c. à s. de sucre').name, 'sucre'); assert.equal(k.readRecipe("Soupe\nTemps : 1 heure 10 min\nIngrédients\n1 potiron\nÉtapes\nCoupe.").min, 70);
});
