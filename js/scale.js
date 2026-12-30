// Scales ingredient lines that people typed themselves: "200 g lentils", "1½ onions", "2-3 cloves".
const FRACTIONS = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };
const N = String.raw`\d+\s*[½¼¾⅓⅔]|[½¼¾⅓⅔]|\d+\s*/\s*\d+|\d+(?:[.,]\d+)?`;
// Not a quantity: "5-spice", "70% chocolate", "00 flour".
const LINE = new RegExp(String.raw`^(${N})(?:\s*[-–]\s*(${N}))?(?![-–%\d.,/])(\s*)(.*)$`, 'su');

function value(s) {
  const f = /^(\d*)\s*([½¼¾⅓⅔])$/.exec(s);
  if (f) return Number(f[1] || 0) + FRACTIONS[f[2]];
  const d = /^(\d+)\s*\/\s*(\d+)$/.exec(s);
  if (d) return Number(d[2]) ? d[1] / d[2] : 0;
  return Number(s.replace(',', '.'));
}
function show(n) {
  if (n >= 20) return String(Math.round(n / 5) * 5);
  const near = Math.round(n * 4) / 4, whole = Math.floor(near), rest = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[near - whole] ?? '';
  return near ? `${whole || ''}${rest}` : '¼';
}

export function scaleLine(line, factor) {
  const m = LINE.exec(line);
  if (!m || factor === 1) return line;
  const from = value(m[1]), to = m[2] === undefined ? null : value(m[2]);
  if (!from || (to !== null && !to)) return line;
  return `${show(from * factor)}${to ? `-${show(to * factor)}` : ''}${m[3]}${m[4]}`;
}
