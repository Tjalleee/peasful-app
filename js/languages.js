// Puts English, Dutch and German together. Spanish and French load on their own, see words.js. The words themselves are in the text-*.js files.
import app from './text-app.js';
import people from './text-people.js';
import fresh from './text-new.js';
import kitchen from './text-kitchen.js';

// Short words, on one line each: English, Dutch, German.
const WORDS = `peas,erwten,Erbsen;bread,brood,Brot;celery,bleekselderij,Sellerie;onion,ui,Zwiebel;pasta,pasta,Pasta;pea,erwten,Erbsen;rice,rijst,Reis;walnut,walnoten,Walnüsse;beans,bonen,Bohnen;chickpeas,kikkererwten,Kichererbsen;oats,havermout,Haferflocken;indian,indiaas,indisch;mexican,mexicaans,mexikanisch;asian,aziatisch,asiatisch;middle eastern,midden-oosters,nahöstlich;african,afrikaans,afrikanisch;italian,italiaans,italienisch;raw,rauw,roh;grill,grill,grill;soup,soep,suppe;breakfast,ontbijt,frühstück;baking,bakken,backen;quick,snel,schnell;for a crowd,voor een groep,für viele;first dish,eerste gerecht,erstes gericht;gluten-free,glutenvrij,glutenfrei`;

const rows = (s) => s.split(';').map((x) => x.split(','));
export const BLOCKS = [...`${app.trim()}\n\n${people.trim()}\n\n${fresh.trim()}\n\n${kitchen.trim()}`.split(/\n\n+/).map((b) => b.split('\n')), ...rows(WORDS)];
const book = (i) => Object.fromEntries(BLOCKS.map((b) => [b[0], b[i]]));
export const nl = book(1);
export const de = book(2);
