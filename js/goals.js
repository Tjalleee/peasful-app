// What a gift pays for, in the order we need it. Only amounts with a source or a real quote. '' means: we don't know yet.
// got: what came in for this goal, in euros. Update it from the bank, never as an estimate.
export const GOALS = [
  { id: 'found', name: 'The foundation', why: 'A notary writes down that Peasful can never be sold.', cost: '€500 to €1,500, once', src: 'https://ondernemersplein.overheid.nl/bedrijfsvoering/rechtsvormen-en-organisatie/de-stichting/', got: 0 },
  { id: 'server', name: 'The server and web addresses', why: 'So accounts, friends and the community can open.', cost: '', src: '', got: 0 },
  { id: 'safe', name: 'An outside security check', why: 'Someone who did not build this tries to break in. We publish what they find.', cost: '', src: '', got: 0 },
  { id: 'health', name: 'A dietitian', why: 'Every health text is read by someone who studied for it.', cost: '', src: '', got: 0 },
  { id: 'cooks', name: 'Test cooks', why: 'Groceries for people who cook every recipe and tell us what to change.', cost: '', src: '', got: 0 },
  { id: 'build', name: 'Building tools', why: 'The AI tools and people that build the app.', cost: '', src: '', got: 0 },
];
