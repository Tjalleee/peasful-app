// "Make my dish vegan": type a dish you love, and get real recipes that come closest. We only match words; people wrote the recipes.
import { animalWords } from './cookbook.js';
import { RECIPES, byId, hasWords } from './recipes.js';

const five = (l) => { const [en, nl, de, es, fr] = l.split(','); return Object.assign([en, nl, de], { es, fr }); };
// name in five languages | words people type | recipes, closest first
const TABLE = `
Lasagne,Lasagne,Lasagne,Lasaña,Lasagnes|lasag|lasañ|fr-lasagnes-au-tofu
Spaghetti bolognese,Spaghetti bolognese,Spaghetti Bolognese,Espaguetis a la boloñesa,Spaghettis bolognaise|bologn|boloñ|ragù|mince|gehakt|hackfleisch|picada|hachée|de-spaghetti-bolognese-vegan fr-sauce-bolognaise-vegetale-au-soja de-veganer-bobotie-sudafrikanischer-hackauflauf
Burger,Burger,Burger,Hamburguesa,Burger|burger|hamburg|steak|patty|fr-hamburger-au-tofu en-seitan-burger fr-mini-burger-vegetal-de-haricots-tarbais en-spelt-burger en-bulgur-burgers
Mac and cheese,Macaroni met kaas,Käsenudeln,Macarrones con queso,Gratin de macaronis|mac and|macaron|käsenud|gratin|en-macaroni-and-cheese-vegan fr-gratin-de-pates-sauce-blanche
Scrambled eggs,Roerei,Rührei,Huevos revueltos,Œufs brouillés|scrambl|roerei|rührei|revuelto|brouill|egg|eggs|ei|eieren|eier|huevo|huevos|œuf|œufs|oeuf|oeufs|en-tofu-scramble-ii en-chickpea-omelette
Omelette,Omelet,Omelett,Tortilla de huevo,Omelette|omelet|en-chickpea-omelette en-tofu-scramble-ii
Quiche,Quiche,Quiche,Quiche,Quiche|quiche|fr-quiche-aux-olives
Sausages,Worstjes,Bratwurst,Salchichas,Saucisses|sausage|worst|wurst|würst|salchich|chorizo|saucis|hot dog|hotdog|merguez|en-seitan-bratwurst en-vegan-paprika-bratwurst en-falafel-seitan-bratwurst
Meatballs,Gehaktballen,Frikadellen,Albóndigas,Boulettes de viande|meatball|gehaktbal|frikadel|albóndig|albondig|boulette|köfte|kofta|kofte|fr-boulettes-de-lentilles fr-kofte-de-lentilles-corail-mercimek-koftesi fr-boulettes-aux-noix-de-cajou fr-boulettes-de-noix-en-ragout
Döner and kebab,Döner en kebab,Döner und Kebab,Döner y kebab,Döner et kebab|döner|doner|kebab|kebap|shoarma|shawarma|gyros|de-doner-im-fladenbrot fr-kibbe-vegetalien
Stew,Stoofpot,Eintopf,Guiso,Ragoût|stew|stoof|stoverij|eintopf|gulasch|goulash|goelasj|guiso|estofado|ragout|ragoût|bourguignon|pot-au-feu|pot au feu|beef|rund|rind|ternera|bœuf|boeuf|fr-pot-au-feu-vegetalien en-soy-lentil-vegetable-stew en-vegetable-stew-and-dumplings fr-ragout-de-soja fr-mafe-vegan
Fricassee,Ragout,Frikassee,Fricasé,Fricassée|fricas|frikass|^ragout$|vol-au-vent|blanquette|chicken|kip|huhn|hähnchen|pollo|poulet|de-schnelles-pilz-frikassee en-tofu-saltado fr-colombo-de-legumes-au-tofu-et-noix en-rice-with-tofu-and-nuts
Curry,Curry,Curry,Curry,Curry|curry|kerrie|korma|tikka|masala|butter chicken|rendang|en-cholley-chickpea-curry fr-curry-de-butternut-navet-et-pois-chiches de-linsen-dal fr-colombo-de-legumes-au-tofu-et-noix en-potato-chickpea-curry
Noodles,Noedels,Nudeln,Fideos,Nouilles|noodle|noedel|nudel|nudeln|fideos|nouille|pad thai|bami|ramen|mihoen|chow mein|en-pan-fried-shanghai-noodles fr-wok-de-nouilles-au-brocoli fr-nouilles-aux-champignons-parfumes
Pea soup,Erwtensoep,Erbsensuppe,Sopa de guisantes,Soupe aux pois|pea soup|erwtensoep|snert|erbsensuppe|sopa de guisantes|soupe aux pois|en-double-pea-soup
Chili,Chili,Chili,Chili,Chili|chili con|chilli con|chili sin|^chili$|en-chili-vegan fr-chili-con-tofu-aux-champignons en-bean-chili de-vegane-burritos
Shepherd's pie,Jachtschotel,Kartoffelauflauf,Pastel de carne,Hachis parmentier|shepherd|cottage pie|jachtschotel|auflauf|pastel de|hachis|parmentier|ovenschotel|fr-parmentier-au-tofu de-veganer-bobotie-sudafrikanischer-hackauflauf
Moussaka,Moussaka,Moussaka,Musaca,Moussaka|moussaka|musaka|musaca|fr-moussaka-de-pommes-de-terre
Paella,Paella,Paella,Paella,Paella|paella|fr-paella-vegetalienne
Pizza,Pizza,Pizza,Pizza,Pizza|pizza|calzone|fr-pizza-vegetalienne fr-pizza-au-tofu-et-aux-champignons fr-pizza-calzone-aux-aubergines
Cheese,Kaas,Käse,Queso,Fromage|cheese|kaas|käse|queso|fromage|cheddar|fondue|en-imitation-cheese-vegan de-vegane-quesadillas-vom-grill fr-bechamel-vegetalienne
Bacon,Spek,Speck,Beicon,Lardons|bacon|spek|speck|beicon|bacón|lardon|ham|schinken|jamón|jambon|en-tofu-bacon-vegan
Pâté,Paté,Pastete,Paté,Pâté|pâté|paté|pastete|leverworst|leberwurst|foie gras|terrine|fr-pate-vegetal fr-pate-aux-champignons-et-tofu fr-pate-vegetal-aux-lentilles en-vegan-pate
Roast,Gebraad,Braten,Asado,Rôti|roast|rollade|gebraad|braten|asado|rôti|roti|fr-roti-vegetarien
Sushi,Sushi,Sushi,Sushi,Sushi|sushi|maki|onigiri|en-stewed-vegan-maki fr-onigiri en-sushi-rice
Mayonnaise,Mayonaise,Mayonnaise,Mayonesa,Mayonnaise|mayo|mayon|aioli|aïoli|alioli|fr-soyannaise fr-aioli-vegetal
Bechamel sauce,Bechamelsaus,Béchamelsoße,Bechamel,Béchamel|bechamel|béchamel|white sauce|witte saus|cream sauce|roomsaus|fr-bechamel-vegetalienne
Pancakes,Pannenkoeken,Pfannkuchen,Tortitas,Crêpes|pancake|pannenkoek|pfannkuchen|tortitas|crêpe|crepe|eierkuchen|fr-pancake-vegetalien-rapide fr-pate-a-crepes-vegetale en-whole-wheat-pancakes-vegan
Waffles,Wafels,Waffeln,Gofres,Gaufres|waffle|wafel|waffel|gofre|gaufre|de-waffeln
Chocolate mousse,Chocolademousse,Schokoladenmousse,Mousse de chocolate,Mousse au chocolat|mousse|en-chocolate-mousse-vegan en-chocolate-mousse-cake-vegan
Cake,Taart,Kuchen,Tarta,Gâteau|cake|taart|kuchen|torte|tarta|gâteau|gateau|brownie|en-wacky-cake fr-cake-nature en-chocolate-cake-with-coconut-topping-vegan fr-gateau-caremique-au-cacao
Meringue,Meringue,Baiser,Merengue,Meringue|meringue|baiser|merengue|schuimpje|en-lemon-meringue-pie-vegan
Cookies,Koekjes,Kekse,Galletas,Cookies|cookie|koekje|kekse|galleta|biscuit|fr-cookies-vegetaliens en-oatmeal-cookies-ii fr-biscuits-doux-aux-noix
Caramel,Karamel,Karamell,Caramelo,Caramel|karamel|caramel|dulce de leche|en-imitation-caramel-sauce-vegan en-vanilla-coconut-caramel
Croissants,Croissants,Croissants,Cruasanes,Croissants|croissant|cruas|fr-croissants-fourres de-franzbrotchen
Ice cream,IJs,Eis,Helado,Glace|ice cream|ijs|eis|eiscreme|helado|glace|sorbet|fr-sorbet-de-fraises fr-granite-bananes-ananas
Fish sauce,Vissaus,Fischsoße,Salsa de pescado,Nuoc-mâm|fish sauce|vissaus|fischsoße|salsa de pescado|nuoc|en-fish-sauce-vegan
`;
export const DISHES = TABLE.trim().split('\n').map((l) => { const p = l.split('|'); return { name: five(p[0]), words: p.slice(1, -1), ids: p.at(-1).split(' ') }; });
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Short words must stand alone ("ei", "ham"), longer ones may be part of a word ("kaassaus").
const hit = (w, t) => (w.startsWith('^') ? new RegExp(w, 'iu').test(t) : new RegExp(w.length < 5 ? `(?<!\\p{L})${esc(w)}(?!\\p{L})` : esc(w), 'iu').test(t));
const LINK = new Set('with and the met en de het van mit und der die das con y el la los las a al au aux avec et le les du des in op auf on my mijn mein mi mon'.split(' '));
const is = (d, q) => [...d.name, d.name.es, d.name.fr].some((x) => x.toLowerCase() === q) ? 1 : 0;
// The name of a dish counts for more than what is in it: lasagne with mince is still lasagne.
// Known dishes first, in the order they are typed. Then recipes with the rest of the words, without what comes from an animal.
export function closest(text, names, ok = () => true) {
  const q = text.trim().toLowerCase(); if (q.length < 2) return [];
  const known = DISHES.map((d) => ({ d, n: Math.max(0, ...d.words.filter((w) => hit(w, q)).map((w) => (animalWords([w]).length ? w.length / 100 : w.length))) })).filter((x) => x.n).sort((a, b) => b.n - a.n || is(b.d, q) - is(a.d, q)).slice(0, 3).flatMap((x) => x.d.ids.map(byId));
  const gone = new Set(animalWords([q]).flatMap((w) => w.toLowerCase().split(/\s+/))), rest = q.split(/[^\p{L}-]+/u).filter((w) => w.length > 2 && !gone.has(w) && !LINK.has(w));
  const every = rest.length ? RECIPES.filter((r) => hasWords(r, rest.join(' '), names)) : [];
  // Nothing with all the words? Then something with one of them.
  const all = every.length || known.length ? every : RECIPES.filter((r) => rest.some((w) => w.length > 3 && hasWords(r, w, names)));
  return [...new Set([...known, ...all])].filter((r) => r && ok(r)).slice(0, 12);
}
