// Twenty challenges to do with someone, chosen from a longer list on 1 January 2027. New ones come from people.
// days|English|Dutch|German|Spanish|French. At most 60 characters, because the goal travels in the invitation.
// Rules: no fasting, no counting, nothing that costs a lot, and always possible to skip a day.
import { inLang } from './words.js';
const five = (l) => { const [en, nl, de, es, fr] = l; return Object.assign([en, nl, de], { es, fr }); };
export const FUN = `
=With someone|Samen|Zusammen|Con alguien|À deux
3|Cook the same dish, each at home, on a call|Hetzelfde koken, elk thuis, al bellend|Dasselbe kochen, jeder zu Hause, am Telefon|Cocinar lo mismo, cada cual en casa, por teléfono|Cuisiner le même plat, chacun chez soi, au téléphone
7|One picks the vegetable, the other the dish|De een kiest de groente, de ander het gerecht|Einer wählt das Gemüse, der andere das Gericht|Uno elige la verdura, el otro el plato|L'un choisit le légume, l'autre le plat
3|Cook without speaking|Koken zonder te praten|Kochen, ohne zu reden|Cocinar sin hablar|Cuisiner sans parler
30|Eat together once a week|Eén keer per week samen eten|Einmal pro Woche zusammen essen|Comer juntos una vez por semana|Manger ensemble une fois par semaine
=Play with your food|Spelen met eten|Mit Essen spielen|Jugar con la comida|Jouer avec la nourriture
3|Blind taste test: three kinds of hummus|Blind proeven: drie soorten hummus|Blindverkostung: drei Sorten Hummus|Cata a ciegas: tres tipos de hummus|Dégustation à l'aveugle : trois sortes de houmous
3|Make a portrait of each other from vegetables|Elkaars portret maken van groente|Euch gegenseitig aus Gemüse porträtieren|Haceros un retrato con verduras|Faire le portrait de l'autre en légumes
3|Name every dish like a fancy restaurant|Elk gerecht een chique naam geven|Jedem Gericht einen feinen Namen geben|Poner a cada plato un nombre de restaurante fino|Donner à chaque plat un nom de grand restaurant
7|A different colour on the plate each day|Elke dag een andere kleur op je bord|Jeden Tag eine andere Farbe auf dem Teller|Cada día un color distinto en el plato|Chaque jour une autre couleur dans l'assiette
=Around the world|De wereld rond|Um die Welt|La vuelta al mundo|Le tour du monde
7|Seven dinners from seven countries|Zeven keer avondeten uit zeven landen|Sieben Abendessen aus sieben Ländern|Siete cenas de siete países|Sept dîners de sept pays
3|Pick a country with your eyes closed and cook it|Prik met je ogen dicht een land en kook het|Blind ein Land wählen und so kochen|Elegir un país a ciegas y cocinar algo de allí|Choisir un pays les yeux fermés et le cuisiner
7|Cook to music from where the dish is from|Koken op muziek uit het land van het gerecht|Zur Musik aus dem Land des Gerichts kochen|Cocinar con música del país del plato|Cuisiner sur la musique du pays du plat
3|Ask someone for a recipe from their home|Iemand om een recept van thuis vragen|Jemanden nach einem Rezept von zu Hause fragen|Pedir a alguien una receta de su casa|Demander à quelqu'un une recette de chez lui
=Make something|Iets maken|Etwas machen|Hacer algo|Fabriquer quelque chose
3|Bake bread|Brood bakken|Brot backen|Hacer pan|Faire du pain
3|Fold dumplings together|Samen deegkussentjes vouwen|Zusammen Teigtaschen falten|Hacer empanadillas juntos|Plier des raviolis ensemble
3|Make a dish with only five ingredients|Een gerecht maken met maar vijf ingrediënten|Ein Gericht mit nur fünf Zutaten|Un plato con solo cinco ingredientes|Un plat avec seulement cinq ingrédients
3|Cook a dish a grandparent made, with plants|Een gerecht van opa of oma koken, met planten|Ein Gericht von Oma oder Opa kochen, mit Pflanzen|Cocinar un plato de los abuelos, con plantas|Cuisiner un plat de grand-parent, avec des plantes
=Make someone happy|Iemand blij maken|Jemandem Freude machen|Alegrar a alguien|Faire plaisir
3|Invite a neighbour for soup|Een buur uitnodigen voor soep|Nachbarn auf eine Suppe einladen|Invitar a un vecino a sopa|Inviter un voisin à manger une soupe
3|Cook double and give half away|Dubbel koken en de helft weggeven|Doppelt kochen und die Hälfte verschenken|Cocinar el doble y regalar la mitad|Cuisiner le double et en donner la moitié
3|Bring something to share on Monday|Op maandag iets meenemen om te delen|Am Montag etwas zum Teilen mitbringen|Llevar algo para compartir el lunes|Apporter quelque chose à partager lundi
3|Write a cook a thank-you note|Een kok een bedankbriefje schrijven|Einem Koch einen Dankeszettel schreiben|Escribir una nota de gracias a quien cocina|Écrire un mot de merci à un cuisinier
`.trim().split('\n').reduce((out, l) => { const p = l.split('|'); if (l[0] === '=') out.push({ name: five([p[0].slice(1), ...p.slice(1)]), list: [] }); else out.at(-1).list.push({ days: Number(p[0]), goal: five(p.slice(1)) }); return out; }, []);
export const goalOf = (x, lang) => inLang(x.goal, lang);
