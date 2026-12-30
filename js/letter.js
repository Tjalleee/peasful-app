// Turns a person's own words into a letter. They edit it and send it themselves.
const T = {
  en: {
    name: 'English', subject: 'Make vegetables affordable',
    open: 'Dear representative,', lead: 'I am writing to you as someone who lives in your area.',
    ask: 'I would like to ask you to support:', end: 'I would be glad to hear where you stand on this.', bye: 'Kind regards,',
    veg: 'no VAT on fruit, vegetables, beans and lentils',
    tax: 'a higher tax on meat, dairy and eggs, brought in step by step, with support for farmers who want to switch',
    fair: 'using that money to help households on low incomes',
    animals: 'Better lives for farmed animals',
    cages: 'an end to cages for farmed animals, starting with the proposal on poultry that the European Commission made in December 2026',
    switch: 'support for farmers who want to move from keeping animals to growing plants',
    meals: 'a good plant-based meal every day in schools, hospitals and public canteens',
  },
  de: {
    name: 'Deutsch', subject: 'Gemüse bezahlbar machen',
    open: 'Sehr geehrte Damen und Herren,', lead: 'ich schreibe Ihnen als Bürgerin oder Bürger aus Ihrem Wahlkreis.',
    ask: 'Ich bitte Sie, sich für Folgendes einzusetzen:', end: 'Ich freue mich, wenn Sie mir Ihre Haltung dazu mitteilen.', bye: 'Mit freundlichen Grüßen',
    veg: 'keine Mehrwertsteuer auf Obst, Gemüse, Bohnen und Linsen',
    tax: 'eine schrittweise höhere Steuer auf Fleisch, Milchprodukte und Eier, mit Unterstützung für Höfe, die umstellen möchten',
    fair: 'die Verwendung dieser Einnahmen, um Haushalte mit wenig Geld zu entlasten',
    animals: 'Ein besseres Leben für Tiere in der Landwirtschaft',
    cages: 'ein Ende der Käfighaltung, beginnend mit dem Vorschlag der Europäischen Kommission zu Geflügel vom Dezember 2026',
    switch: 'Unterstützung für Höfe, die von der Tierhaltung auf den Anbau von Pflanzen umstellen möchten',
    meals: 'täglich ein gutes pflanzliches Essen in Schulen, Krankenhäusern und öffentlichen Kantinen',
  },
  nl: {
    name: 'Nederlands', subject: 'Maak groente betaalbaar',
    open: 'Geachte volksvertegenwoordiger,', lead: 'Ik schrijf u als inwoner van uw gebied.',
    ask: 'Ik wil u vragen om u in te zetten voor:', end: 'Ik hoor graag hoe u hierover denkt.', bye: 'Met vriendelijke groet,',
    veg: 'geen btw op groente, fruit, bonen en linzen',
    tax: 'een stapsgewijs hogere belasting op vlees, zuivel en eieren, met steun voor boeren die willen omschakelen',
    fair: 'het gebruik van dat geld om huishoudens met een laag inkomen te helpen',
    animals: 'Een beter leven voor dieren in de landbouw',
    cages: 'een einde aan kooien voor dieren in de landbouw, te beginnen met het voorstel over pluimvee dat de Europese Commissie in december 2026 deed',
    switch: 'steun voor boeren die willen overstappen van dieren naar plantaardige teelt',
    meals: 'elke dag een goede plantaardige maaltijd in scholen, ziekenhuizen en openbare kantines',
  },
};
export const LANGUAGES = Object.entries(T).map(([code, t]) => [code, t.name]);
export const ASKS = [
  ['veg', 'No VAT on fruit, vegetables and beans'],
  ['tax', 'Higher tax on meat, dairy and eggs'],
  ['fair', 'Money back for low-income households'],
];
export const ANIMAL_ASKS = [
  ['cages', 'An end to cages (for the European Union)'],
  ['switch', 'Help for farmers who want to switch to plants'],
  ['meals', 'Good plant-based meals in schools and hospitals'],
];

export function writeLetter({ lang, why, asks, name, topic }) {
  const t = T[lang] ?? T.en;
  const list = (topic === 'animals' ? ANIMAL_ASKS : ASKS).filter(([k]) => asks.includes(k)).map(([k]) => `- ${t[k]}`).join('\n');
  return { subject: topic === 'animals' ? t.animals : t.subject, body: [t.open, t.lead, why.trim(), `${t.ask}\n${list}`, t.end, `${t.bye}\n${name}`.trim()].join('\n\n') };
}
