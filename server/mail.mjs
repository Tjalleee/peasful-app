// A small mail sender: one message over a safe line (SMTP with TLS, port 465). No packages needed.
import { connect } from 'node:tls';
import { randomUUID } from 'node:crypto';
const line = (v) => String(v).replace(/[\r\n]+/g, ' ').trim(), word = (v) => (/^[\x20-\x7e]*$/.test(v) ? line(v) : `=?UTF-8?B?${Buffer.from(line(v)).toString('base64')}?=`), wrap = (v) => Buffer.from(v).toString('base64').replace(/.{76}/g, '$&\r\n');
export const isMail = (v) => typeof v === 'string' && v.length <= 200 && /^[^\s@<>(),;:"\\[\]]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(v);

export function message({ from, to, subject, text, headers = {} }) {
  const host = /@([^>]+)/.exec(from)?.[1] ?? 'localhost';
  return [`From: ${line(from)}`, `To: ${line(to)}`, `Subject: ${word(subject)}`, `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`, `Message-ID: <${randomUUID()}@${host}>`, 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', ...Object.entries(headers).map(([k, v]) => `${k}: ${line(v)}`), '', wrap(text), ''].join('\r\n');
}
export function sendMail({ host, port = 465, user, password, from, to, ...rest }, open = connect) {
  if (!isMail(to)) return Promise.reject(new Error('bad address'));
  const bare = /<([^>]+)>/.exec(from)?.[1] ?? from;
  return new Promise((ok, bad) => {
    const s = open({ host, port, servername: host }), steps = [['220'], ['250', 'EHLO peasful'], ['334', 'AUTH LOGIN'], ['334', Buffer.from(user).toString('base64')], ['235', Buffer.from(password).toString('base64')], ['250', `MAIL FROM:<${bare}>`], ['250', `RCPT TO:<${to}>`], ['354', 'DATA'], ['250', `${message({ from, to, ...rest }).replace(/^\./gm, '..')}\r\n.`], ['221', 'QUIT']]; let i = 0, got = '';
    const stop = (e) => { s.destroy(); if (e) bad(e); else ok(); };
    s.setTimeout?.(20000, () => stop(new Error('mail server is silent'))); s.on('error', stop);
    s.on('data', (d) => { got += d; if (!/^\d{3} .*\r\n$/m.test(got.slice(got.lastIndexOf('\n', got.length - 2) + 1))) return; const code = got.slice(got.lastIndexOf('\n', got.length - 2) + 1).slice(0, 3); got = '';
      if (code !== steps[i][0]) { stop(new Error(`mail server said ${code}`)); return; } i++; if (i === steps.length) { stop(); return; } s.write(`${steps[i][1]}\r\n`); });
  });
}
