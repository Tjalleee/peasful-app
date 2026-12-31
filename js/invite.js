// Ideas for a challenge, and dates for the calendar. Both are plain links or files, without a server.
import { KINDS, LENGTHS } from './challenge.js';
import { text } from './store.js';

// "#try-waste-7" or "#try-own-14-Bake our own bread". It only fills in the form. Nobody joins anything.
export const encodeIdea = ({ kind, days, own }) => `try-${kind}-${days}${kind === 'own' ? `-${encodeURIComponent(own)}` : ''}`;
export function decodeIdea(hash) {
  const m = /^try-([a-z]+)-(\d+)(?:-(.*))?$/s.exec(hash), own = text(m?.[3] ?? '', 60);
  if (!m || !Object.hasOwn(KINDS, m[1]) || !LENGTHS.includes(Number(m[2])) || (m[1] === 'own' && !own)) return null;
  return { kind: m[1], days: Number(m[2]), own: m[1] === 'own' ? own : '' };
}

const safe = (v) => String(v).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
// Lines in a calendar file hold 75 bytes at most.
const fold = (line) => { let out = '', n = 0; for (const c of line) { const b = new TextEncoder().encode(c).length; if (n + b > 73) { out += '\r\n '; n = 1; } out += c; n += b; } return out; };
// A ring at the same time every day of a challenge, from the phone's own calendar.
export function reminderFile({ id, title, start, days, time }, now = new Date()) {
  const [y, m, d] = start.split('-').map(Number), [hour, min] = time.split(':').map(Number), stamp = (x) => x.toISOString().replace(/[-:]|\.\d+/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Peasful//EN', 'BEGIN:VEVENT', `UID:${id}-daily@peasful`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(new Date(Date.UTC(y, m - 1, d, hour, min))).slice(0, -1)}`, 'DURATION:PT10M', `RRULE:FREQ=DAILY;COUNT=${days}`,
    `SUMMARY:${safe(title)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', `DESCRIPTION:${safe(title)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
export function calendarFile(t, now = new Date()) {
  const [y, m, d] = t.date.split('-').map(Number), [hour, min] = t.time.split(':').map(Number), end = new Date(Date.UTC(y, m - 1, d, hour + 2, min));
  const stamp = (x) => x.toISOString().replace(/[-:]|\.\d+/g, '');
  // No time zone on purpose: 19:00 stays 19:00 where the table is.
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Peasful//EN', 'BEGIN:VEVENT', `UID:${t.id}@peasful`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(new Date(Date.UTC(y, m - 1, d, hour, min))).slice(0, -1)}`, `DTEND:${stamp(end).slice(0, -1)}`,
    `SUMMARY:${safe(`${t.dish}, with ${t.by}`)}`, `LOCATION:${safe(t.area)}`, 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}

// Several things in one calendar file: meals of a week, or something to eat or harvest. Without a time it takes the whole day.
export function eventsFile(list, now = new Date()) {
  const stamp = (x) => x.toISOString().replace(/[-:]|\.\d+/g, ''), one = ({ id, date, time, title }) => { const [y, m, d] = date.split('-').map(Number), [hour, min] = (time ?? '').split(':').map(Number), at = stamp(new Date(Date.UTC(y, m - 1, d, hour || 0, min || 0))).slice(0, -1); return ['BEGIN:VEVENT', `UID:${id}@peasful`, `DTSTAMP:${stamp(now)}`, ...(time ? [`DTSTART:${at}`, 'DURATION:PT1H'] : [`DTSTART;VALUE=DATE:${at.slice(0, 8)}`]), `SUMMARY:${safe(title)}`, 'END:VEVENT']; };
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Peasful//EN', ...list.flatMap(one), 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
