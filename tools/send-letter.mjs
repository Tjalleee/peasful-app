// Sends the newsletter from your own computer. The key that opens the list never has to be on the server.
//   node tools/send-letter.mjs letter.txt list.txt           shows what would go out, sends nothing
//   node tools/send-letter.mjs letter.txt list.txt --send    sends it, and picks up where it stopped if you run it again
// letter.txt has one part per language: a line "[en] The subject", then the text. list.txt comes from "node server/main.mjs letter-list".
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { createLetter, openAddress } from '../server/letter.mjs';
import { isMail, sendMail } from '../server/mail.mjs';

export function parts(text) {
  const out = {}; for (const m of `\n${text.replace(/\r/g, '')}`.split(/\n(?=\[(?:en|nl|de)\] )/)) { const g = /^\[(en|nl|de)\] (.+)\n([^]*)$/.exec(m); if (g && g[3].trim()) out[g[1]] = { subject: g[2].trim(), text: g[3].trim() }; }
  return out;
}
const WHY = { en: ['You get this because you signed up for the Peasful newsletter.', 'Take me off the list'], nl: ['Je krijgt dit omdat je je hebt aangemeld voor de nieuwsbrief van Peasful.', 'Haal me van de lijst'], de: ['Du bekommst das, weil du den Newsletter von Peasful bestellt hast.', 'Nehmt mich von der Liste'] };
export function prepare({ letter, list, priv, secret, site, sender }) {
  const say = parts(letter); if (!say.en) throw new Error('The letter needs at least an English part: [en] Subject');
  if (!sender || sender.length < 10) throw new Error('Set SENDER to the name and postal address of who sends this. The law asks for it.');
  if (!site?.startsWith('https://') || !secret) throw new Error('SITE and LETTER_SECRET are needed for the goodbye link.');
  const { bye } = createLetter(null, { secret, site }), seen = new Set(), out = [];
  for (const box of list.split('\n').map((x) => x.trim()).filter(Boolean)) {
    const p = openAddress(priv, box); if (!isMail(p.mail) || seen.has(p.mail)) continue; seen.add(p.mail);
    const l = say[p.lang] ? p.lang : 'en', link = bye(p.mail, p.lang), [why, off] = WHY[l];
    out.push({ to: p.mail, lang: l, subject: say[l].subject, text: `${say[l].text}\n\n--\n${why}\n${off}: ${link}\n${sender}\n`, headers: { 'List-Unsubscribe': `<${link.replace('/letter?', '/api/letter/act?')}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } });
  }
  return out;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [letterFile, listFile, go] = process.argv.slice(2), e = process.env;
  try {
    const letter = readFileSync(letterFile, 'utf8'), mails = prepare({ letter, list: readFileSync(listFile, 'utf8'), priv: e.LETTER_PRIVATE, secret: e.LETTER_SECRET, site: e.SITE, sender: e.SENDER });
    const id = createHash('sha256').update(letter).digest('hex').slice(0, 10), log = `${letterFile}.${id}.sent`, mark = (m) => createHash('sha256').update(`${e.LETTER_SECRET}|${m}`).digest('hex').slice(0, 24);
    const done = new Set(existsSync(log) ? readFileSync(log, 'utf8').split('\n') : []), todo = mails.filter((m) => !done.has(mark(m.to)));
    console.log(`${mails.length} people on the list, ${todo.length} still to go: ${['en', 'nl', 'de'].map((l) => `${todo.filter((m) => m.lang === l).length} ${l}`).join(', ')}.`);
    if (go !== '--send') { if (todo[0]) console.log(`\nExample:\nSubject: ${todo[0].subject}\n\n${todo[0].text}`); console.log('Nothing was sent. Add --send when it is right.'); }
    else { let bad = 0; for (const m of todo) { try { await sendMail({ host: e.MAIL_HOST, port: Number(e.MAIL_PORT || 465), user: e.MAIL_USER, password: e.MAIL_PASSWORD, from: e.MAIL_FROM, ...m }); appendFileSync(log, `${mark(m.to)}\n`); } catch (x) { bad++; console.error(`One was not sent: ${x.message}`); if (bad > 4) { console.error('Too many went wrong. Stopped.'); break; } } await new Promise((r) => setTimeout(r, 500)); } console.log('Ready.'); }
  } catch (x) { console.error(x.message); process.exitCode = 1; }
}
