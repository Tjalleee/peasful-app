// Photos and share cards. Everything happens on the phone.
export async function smallPhoto(file, most = 380000) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' }), canvas = document.createElement('canvas');
  // Drawing the photo again leaves behind where, when and with what it was made.
  for (const [side, q] of [[1280, 0.82], [1280, 0.65], [960, 0.7], [720, 0.6], [480, 0.5]]) {
    const scale = Math.min(1, side / Math.max(img.width, img.height)); canvas.width = Math.max(1, Math.round(img.width * scale)); canvas.height = Math.max(1, Math.round(img.height * scale));
    const g = canvas.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); g.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', q));
    if (blob && blob.size <= most) return blob;
  }
  throw new Error('photo-big');
}
export const asText = (blob) => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = bad; r.readAsDataURL(blob); });

// A picture for Instagram, WhatsApp or anywhere else people already are. 4:5, large text, no tracking link.
export async function shareCard({ title, small, foot }) {
  await document.fonts?.ready;
  const c = document.createElement('canvas'), g = c.getContext('2d'), wrap = (text, width) => { const out = []; let line = ''; for (const w of text.split(/\s+/)) { if (line && g.measureText(`${line} ${w}`).width > width) { out.push(line); line = w; } else line = line ? `${line} ${w}` : w; } return [...out, line]; };
  c.width = 1080; c.height = 1350; g.fillStyle = '#16351F'; g.fillRect(0, 0, 1080, 1350);
  const pea = (x, y, r, on) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = on ? '#C5E86C' : '#4C8A3F'; g.fill(); };
  g.beginPath(); g.moveTo(90, 330); g.bezierCurveTo(300, 90, 780, 90, 990, 330); g.bezierCurveTo(780, 570, 300, 570, 90, 330); g.fillStyle = '#2F6430'; g.fill(); pea(330, 330, 72); pea(540, 330, 100, true); pea(750, 330, 72);
  let size = 124, rows; do { g.font = `700 ${size}px Bricolage, sans-serif`; rows = wrap(title, 900); size -= 8; } while ((rows.length > 4 || rows.some((r) => g.measureText(r).width > 900)) && size > 44);
  g.fillStyle = '#C5E86C'; let y = 720; for (const r of rows.slice(0, 6)) { g.fillText(r, 90, y); y += size * 1.12; }
  g.font = '400 46px Figtree, sans-serif'; g.fillStyle = '#fff'; y += 20; for (const r of wrap(small, 900).slice(0, 4)) { g.fillText(r, 90, y); y += 62; }
  g.font = '600 44px Figtree, sans-serif'; g.fillStyle = '#C5E86C'; g.fillText(foot, 90, 1270);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
