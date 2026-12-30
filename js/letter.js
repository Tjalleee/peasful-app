// Turns a person's own words into a letter. They edit it and send it themselves.
const T = {
  en: {
    name: 'English', subject: 'Make vegetables affordable',
    open: 'Dear representative,', lead: 'I am writing to you as someone who lives in your area.',
    ask: 'I would like to ask you to support:', end: 'I would be glad to hear where you stand on this.', bye: 'Kind regards,',
    veg: 'no VAT on fruit, vegetables, beans and lentils',
    tax: 'a higher tax on meat, dairy and eggs, brought in step by step, with support for farmers who want to switch',
    fair: 'using that money to help households on low incomes',
  },
  de: {
    name: 'Deutsch', subject: 'Gemüse bezahlbar machen',
    open: 'Sehr geehrte Damen und Herren,', lead: 'ich schreibe Ihnen als Bürgerin oder Bürger aus Ihrem Wahlkreis.',
    ask: 'Ich bitte Sie, sich für Folgendes einzusetzen:', end: 'Ich freue mich, wenn Sie mir Ihre Haltung dazu mitteilen.', bye: 'Mit freundlichen Grüßen',
    veg: 'keine Mehrwertsteuer auf Obst, Gemüse, Bohnen und Linsen',
    tax: 'eine schrittweise höhere Steuer auf Fleisch, Milchprodukte und Eier, mit Unterstützung für Höfe, die umstellen möchten',
    fair: 'die Verwendung dieser Einnahmen, um Haushalte mit wenig Geld zu entlasten',
  },
  nl: {
    name: 'Nederlands', subject: 'Maak groente betaalbaar',
    open: 'Geachte volksvertegenwoordiger,', lead: 'Ik schrijf u als inwoner van uw gebied.',
    ask: 'Ik wil u vragen om u in te zetten voor:', end: 'Ik hoor graag hoe u hierover denkt.', bye: 'Met vriendelijke groet,',
    veg: 'geen btw op groente, fruit, bonen en linzen',
    tax: 'een stapsgewijs hogere belasting op vlees, zuivel en eieren, met steun voor boeren die willen omschakelen',
    fair: 'het gebruik van dat geld om huishoudens met een laag inkomen te helpen',
  },
};
export const LANGUAGES = Object.entries(T).map(([code, t]) => [code, t.name]);
export const ASKS = [
  ['veg', 'No VAT on fruit, vegetables and beans'],
  ['tax', 'Higher tax on meat, dairy and eggs'],
  ['fair', 'Money back for low-income households'],
];

export function writeLetter({ lang, why, asks, name }) {
  const t = T[lang] ?? T.en;
  const list = ASKS.filter(([k]) => asks.includes(k)).map(([k]) => `- ${t[k]}`).join('\n');
  return { subject: t.subject, body: [t.open, t.lead, why.trim(), `${t.ask}\n${list}`, t.end, `${t.bye}\n${name}`.trim()].join('\n\n') };
}
