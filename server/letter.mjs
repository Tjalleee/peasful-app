// The newsletter. Someone fills in an address, gets one mail with a link, and is only on the list after pressing the button behind it.
// The list is locked with a key that is not on the server: whoever breaks in finds no addresses. Idea and rules come from SunMoment.
import { createCipheriv, createDecipheriv, createHash, createHmac, createPublicKey, createPrivateKey, generateKeyPairSync, privateDecrypt, publicEncrypt, randomBytes, constants } from 'node:crypto';
import { isMail } from './mail.mjs';

const OAEP = { padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, LANGS = ['en', 'nl', 'de'], BITS = 15;
export const newLetterKeys = () => { const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 3072 }); return { pub: publicKey.export({ type: 'spki', format: 'der' }).toString('base64'), priv: privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64') }; };
export const openAddress = (priv, box) => JSON.parse(privateDecrypt({ key: createPrivateKey({ key: Buffer.from(priv, 'base64'), type: 'pkcs8', format: 'der' }), ...OAEP }, Buffer.from(box, 'base64')).toString());
// A small sum for the visitor's phone. One is nothing, a hundred thousand costs a spammer real time.
export const worked = (mail, at, n) => { const h = createHash('sha256').update(`${mail}|${at}|${n}`).digest(); return h.readUInt32BE(0) >>> (32 - BITS) === 0; };

const SAY = {
  en: { subject: 'One tap and you are on the list', text: (l) => `Hello,\n\nSomeone, hopefully you, asked for the Peasful newsletter at this address.\n\nYes, that was me:\n${l}\n\nNot you? Then do nothing. We don't keep your address.\n`, yes: 'Yes, put me on the list', done: 'You are on the list. Something tasty is coming.', bye: 'Take me off the list', gone: 'You are off the list. Good food to you.', old: 'This link has expired. Please sign up again.' },
  nl: { subject: 'Nog één tik en je staat op de lijst', text: (l) => `Hallo,\n\nIemand, hopelijk jij, vroeg de nieuwsbrief van Peasful aan voor dit adres.\n\nJa, dat was ik:\n${l}\n\nWas jij het niet? Doe dan niets. We bewaren je adres niet.\n`, yes: 'Ja, zet me op de lijst', done: 'Je staat op de lijst. Er komt iets lekkers aan.', bye: 'Haal me van de lijst', gone: 'Je staat niet meer op de lijst. Eet smakelijk.', old: 'Deze link is verlopen. Meld je opnieuw aan.' },
  de: { subject: 'Noch ein Tipp und du bist dabei', text: (l) => `Hallo,\n\njemand, hoffentlich du, hat für diese Adresse den Newsletter von Peasful bestellt.\n\nJa, das war ich:\n${l}\n\nWarst du es nicht? Dann mach nichts. Wir speichern deine Adresse nicht.\n`, yes: 'Ja, setzt mich auf die Liste', done: 'Du bist auf der Liste. Etwas Leckeres kommt.', bye: 'Nehmt mich von der Liste', gone: 'Du bist nicht mehr auf der Liste. Guten Appetit.', old: 'Dieser Link ist abgelaufen. Melde dich bitte neu an.' },
};
export function createLetter(db, { pub, secret, site, send, now = Date.now }) {
  const key = createHash('sha256').update(`letter|${secret}`).digest(), mark = (mail) => createHmac('sha256', key).update(mail).digest('hex'), sent = new Map();
  // The link itself holds the locked address, so nothing is stored before someone says yes.
  const seal = (v) => { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key, iv); return Buffer.concat([iv, c.update(JSON.stringify(v)), c.final(), c.getAuthTag()]).toString('base64url'); };
  const open = (t) => { try { const b = Buffer.from(String(t), 'base64url'), d = createDecipheriv('aes-256-gcm', key, b.subarray(0, 12)); d.setAuthTag(b.subarray(-16)); return JSON.parse(Buffer.concat([d.update(b.subarray(12, -16)), d.final()])); } catch { return null; } };
  const bye = (mail, lang) => `${site}/letter?t=${seal({ do: 'bye', mail, lang })}`;
  return {
    bye,
    async ask({ mail, lang, at, n, website }) {
      const to = String(mail ?? '').trim().toLowerCase(), l = LANGS.includes(lang) ? lang : 'en';
      if (website) return { ok: true }; // a field people don't see: only robots fill it in
      if (!isMail(to)) return { error: 'bad-mail' };
      if (!(Math.abs(now() - Number(at)) < 3600000) || !Number.isInteger(n) || !worked(to, at, n)) return { error: 'try-again' };
      // The same answer whether someone is on the list or not, so nobody can find out. At most one mail an hour.
      const m = mark(to); if (now() - (sent.get(m) ?? 0) < 3600000) return { ok: true }; if (sent.size > 5000) sent.clear(); sent.set(m, now());
      if (!db.get('SELECT 1 FROM letters WHERE mark = ?', m)) await send({ to, subject: SAY[l].subject, text: SAY[l].text(`${site}/letter?t=${seal({ do: 'yes', mail: to, lang: l, at: now() })}`) });
      return { ok: true };
    },
    // Opening the link shows a button. Mail programs that look at links in advance don't sign anyone up that way.
    look(t) { const v = open(t); return !v || (v.do === 'yes' && now() - v.at > 7 * 86400000) ? { lang: v?.lang ?? 'en', text: SAY[v?.lang ?? 'en'].old } : { lang: v.lang, button: SAY[v.lang][v.do], t }; },
    act(t) {
      const v = open(t); if (!v || (v.do === 'yes' && now() - v.at > 7 * 86400000)) return { lang: v?.lang ?? 'en', text: SAY[v?.lang ?? 'en'].old };
      const m = mark(v.mail);
      if (v.do === 'bye') { db.run('DELETE FROM letters WHERE mark = ?', m); return { lang: v.lang, text: SAY[v.lang].gone }; }
      const since = new Date(now()).toISOString().slice(0, 10), box = publicEncrypt({ key: createPublicKey({ key: Buffer.from(pub, 'base64'), type: 'spki', format: 'der' }), ...OAEP }, Buffer.from(JSON.stringify({ mail: v.mail, lang: v.lang, since, bye: '' }))).toString('base64');
      db.run('INSERT INTO letters(mark, box, created) VALUES(?, ?, ?) ON CONFLICT DO NOTHING', m, box, now()); return { lang: v.lang, text: SAY[v.lang].done };
    },
  };
}
