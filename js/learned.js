// What other groups with the same goals do well, what we took from it, and small jobs that anyone can do for Peasful. An idea is free to use; we still name who we learned it from.
import { inLang } from './words.js';

const five = (l) => { const [en, nl, de, es, fr] = l.split('|'), row = [en, nl, de]; row.es = es; row.fr = fr; return row; };
// who | link | screen in the app, then what they do, and what we made of it, in English | Dutch | German | Spanish | French.
const TEXT = `
Challenge 22|https://www.challenge22.com/|plan-mentor
Every beginner gets a mentor, and a dietitian for health questions.|Elke beginner krijgt een mentor, en een diëtist voor vragen over gezondheid.|Alle, die anfangen, bekommen eine Begleitung und Fachleute für Gesundheitsfragen.|Cada principiante tiene un mentor, y dietistas para la salud.|Chaque débutant a un mentor, et des diététiciens pour la santé.
You can walk along with a beginner, with an end date.|Je kunt meelopen met een beginner, met een einddatum.|Du kannst jemanden am Anfang begleiten, mit Enddatum.|Puedes acompañar a alguien que empieza, con fecha final.|Tu peux accompagner un débutant, avec une date de fin.

Wissel 'ns Wat|https://www.wisselnswat.nl/|plan-day
They ask for one swap, not for a new life, and they never preach.|Ze vragen om één wissel, niet om een nieuw leven, en ze preken nooit.|Sie bitten um einen Tausch, nicht um ein neues Leben, und predigen nie.|Piden un solo cambio, no una vida nueva, y nunca sermonean.|Ils demandent un seul échange, pas une nouvelle vie, et ne font jamais la morale.
One fixed day, with one swap in a dish you already love.|Eén vaste dag, met één wissel in een gerecht dat je al lekker vindt.|Ein fester Tag mit einem Tausch in einem Lieblingsgericht.|Un día fijo, con un cambio en un plato que ya te gusta.|Un jour fixe, avec un échange dans un plat que tu aimes déjà.

Taste Before You Waste|https://www.tastebeforeyouwaste.org/|plan-left
They cook a weekly dinner from food that would be thrown away.|Ze koken elke week een diner van eten dat anders was weggegooid.|Sie kochen jede Woche ein Essen aus dem, was sonst weggeworfen würde.|Cocinan cada semana una cena con comida que se iba a tirar.|Ils cuisinent chaque semaine un dîner avec ce qui aurait été jeté.
A plan for it, and a new kind of event: cooking what is left.|Een plan ervoor, en een nieuw soort evenement: koken wat over is.|Ein Plan dafür und eine neue Art Veranstaltung: Kochen, was übrig ist.|Un plan para hacerlo, y un nuevo tipo de evento: cocinar lo que sobra.|Un plan pour le faire, et un nouveau type d'événement : cuisiner ce qui reste.

The Big Lunch|https://www.edenproject.com/mission/our-projects/the-big-lunch|plan-bigtable
Neighbours eat together outside, once a year, all on the same weekend.|Buren eten één keer per jaar samen buiten, allemaal in hetzelfde weekend.|Nachbarn essen einmal im Jahr zusammen draußen, alle am selben Wochenende.|Los vecinos comen juntos al aire libre una vez al año, todos el mismo fin de semana.|Des voisins mangent dehors ensemble une fois par an, tous le même week-end.
One long table for the street, with a card at every dish.|Eén lange tafel voor de straat, met een kaartje bij elk gerecht.|Ein langer Tisch für die Straße, mit einer Karte an jedem Gericht.|Una mesa larga para la calle, con una tarjeta en cada plato.|Une longue table pour la rue, avec une carte à chaque plat.

Plant-Based Universities|https://www.plantbaseduniversities.org/join|plan-campus
Students talk with the kitchen for months, and then let everyone vote.|Studenten praten maandenlang met de keuken, en laten dan iedereen stemmen.|Studierende sprechen monatelang mit der Küche und lassen dann alle abstimmen.|Los estudiantes hablan meses con la cocina, y luego votan todos.|Des étudiants parlent des mois avec la cuisine, puis tout le monde vote.
The steps for your own school, without shame for who eats differently.|De stappen voor je eigen school, zonder schaamte voor wie anders eet.|Die Schritte für deine Schule, ohne jemanden zu beschämen, der anders isst.|Los pasos para tu propia escuela, sin avergonzar a quien come distinto.|Les étapes pour ton école, sans faire honte à ceux qui mangent autrement.

Greener by Default|https://www.greenerbydefault.com/|plan-default
Plant food is what you get, and you can ask for something else.|Je krijgt plantaardig eten, en je kunt om iets anders vragen.|Man bekommt pflanzliches Essen und kann um etwas anderes bitten.|Te sirven comida vegetal, y puedes pedir otra cosa.|On te sert un repas végétal, et tu peux demander autre chose.
A plan to try that at one meeting or party.|Een plan om dat één keer te proberen bij een vergadering of feest.|Ein Plan, das bei einem Treffen oder Fest auszuprobieren.|Un plan para probarlo en una reunión o fiesta.|Un plan pour l'essayer lors d'une réunion ou d'une fête.

Farm Sanctuary|https://faunalytics.org/farm-sanctuary/|plan-meet
People come and meet the animals, and see someone instead of something.|Mensen komen de dieren ontmoeten, en zien iemand in plaats van iets.|Menschen begegnen den Tieren und sehen jemanden statt etwas.|La gente conoce a los animales, y ve a alguien en vez de algo.|Les gens rencontrent les animaux, et voient quelqu'un plutôt que quelque chose.
A plan to visit a sanctuary, and a kind of event for it.|Een plan om een opvang te bezoeken, en een soort evenement ervoor.|Ein Plan für den Besuch auf einem Lebenshof und eine Art Veranstaltung dafür.|Un plan para visitar un santuario, y un tipo de evento para ello.|Un plan pour visiter un refuge, et un type d'événement pour cela.

Kenniscentrum Immaterieel Erfgoed|https://www.immaterieelerfgoed.nl/|plan-home
They keep living traditions, together with the people who carry them.|Ze bewaren levende tradities, samen met de mensen die ze dragen.|Sie bewahren lebendige Traditionen, zusammen mit den Menschen, die sie tragen.|Conservan tradiciones vivas, junto con las personas que las llevan.|Ils gardent des traditions vivantes, avec les personnes qui les portent.
Write down a dish from home, with the name of who taught you.|Schrijf een gerecht van thuis op, met de naam van wie het je leerde.|Schreib ein Gericht von zu Hause auf, mit dem Namen, von wem du es hast.|Escribe un plato de casa, con el nombre de quien te lo enseñó.|Écris un plat de chez toi, avec le nom de qui te l'a appris.

Flockwork|https://flockwork.org/|small-jobs
They match small jobs for animals with people who have the skill.|Ze koppelen kleine klussen voor dieren aan mensen die het kunnen.|Sie bringen kleine Aufgaben für Tiere mit Menschen zusammen, die es können.|Unen pequeñas tareas por los animales con quien sabe hacerlas.|Ils relient de petites tâches pour les animaux à ceux qui savent les faire.
Small jobs for Peasful, many of them done in ten minutes.|Kleine klussen voor Peasful, veel ervan in tien minuten klaar.|Kleine Aufgaben für Peasful, viele in zehn Minuten erledigt.|Pequeñas tareas para Peasful, muchas de diez minutos.|De petites tâches pour Peasful, souvent dix minutes.

Open Food Facts|https://world.openfoodfacts.org/|lines
Anyone can add and correct, and the data belongs to everyone.|Iedereen kan toevoegen en verbeteren, en de gegevens zijn van iedereen.|Alle können ergänzen und verbessern, und die Daten gehören allen.|Cualquiera puede añadir y corregir, y los datos son de todos.|Chacun peut ajouter et corriger, et les données sont à tous.
Every ingredient and dish can be corrected, and others check it.|Elk ingrediënt en gerecht kan verbeterd worden, en anderen kijken het na.|Jede Zutat und jedes Gericht lässt sich verbessern, und andere prüfen es.|Cada ingrediente y plato se puede corregir, y otros lo revisan.|Chaque ingrédient et plat peut être corrigé, et d'autres vérifient.
`;
export const LEARNED = TEXT.trim().split(/\n\n+/).map((b) => { const [top, does, made] = b.split('\n'), [who, src, to] = top.split('|'); return { who, src, to, does: five(does), made: five(made) }; });
// name | who can do it | minutes | where to start.
export const JOBS = [
  ['Read one screen in your own language', 'Anyone who grew up with it', 10, 'help'], ['Cook one dish and say what went wrong', 'Anyone with a kitchen', 60, 'cook-world'], ['Check one wild plant', 'Someone who knows plants well', 10, 'wild'], ['Read one health answer and its source', 'A dietitian, doctor or nurse', 15, 'health'],
  ['Check what one ingredient may hold', 'Someone who knows allergies', 10, 'foods'], ['Use the app with a screen reader for a while', 'Someone who uses one every day', 20, 'for-everyone'], ['Say where a dish really comes from', 'Someone who grew up with it', 10, 'world'], ['Add a missing place to eat to OpenStreetMap', 'Anyone who likes to walk', 15, 'plan-map'],
];

export function createLearned({ h, lang }) {
  const say = (row) => h(inLang(row, lang()));
  const views = {
    learned() {
      return ['What we learned from others', `<a class="back" href="#change">Change</a><h1 tabindex="-1">What we learned from others</h1><p>Many people already work on the same hope. We looked at what they do well, and made something of it in our own way. They don't belong to us, and we don't speak for them.</p>
        ${LEARNED.map((x) => `<section class="card"><h2 translate="no"><a href="${h(x.src)}" target="_blank" rel="noreferrer">${h(x.who)}</a></h2><p translate="no">${say(x.does)}</p><p><b>In Peasful:</b> <span translate="no">${say(x.made)}</span></p><a class="back" href="#${x.to}">Go there</a></section>`).join('')}
        <section class="card"><h2>Do you know a group we should learn from?</h2><a class="plain" href="#help">Tell us</a></section>`, 'change'];
    },
    'small-jobs'() {
      return ['Small jobs', `<a class="back" href="#change">Change</a><h1 tabindex="-1">Small jobs for Peasful</h1><p>A computer helped to write this app, and it makes mistakes. You see things that it doesn't. Pick one job. One is enough.</p>
        ${JOBS.map(([what, who, min, to]) => `<section class="card"><h2>${what}</h2><p><span>${who}</span></p><p class="small">About ${min} minutes</p><a class="back" href="#${to}">Go there</a></section>`).join('')}
        <a class="main" href="#help">Tell us what you found</a><p class="small">We thank you by name if you like. For work that takes days we want to pay people, as soon as there is money.</p>`, 'change'];
    },
  };
  return { views };
}
