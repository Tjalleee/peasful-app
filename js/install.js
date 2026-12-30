// Which steps to show first. Only used on this device, never stored or sent.
export const DEVICES = {
  ios: ['iPhone and iPad', ['Open this page in Safari.', 'Tap the Share button.', 'Tap Add to Home Screen, then Add.', 'Open Peasful from your Home Screen and start there. It keeps its own data, apart from Safari.']],
  android: ['Android', ['Open this page in Chrome, Firefox, Edge or Samsung Internet.', 'Open the browser menu.', 'Tap Install or Add to Home screen.']],
  mac: ['Mac', ['Safari (macOS Sonoma or newer): choose File, then Add to Dock.', 'Chrome or Edge: press the install icon in the address bar.']],
  windows: ['Windows', ['Open this page in Edge or Chrome.', 'Press the install icon in the address bar.']],
  linux: ['Linux and Chromebook', ['Open this page in Chrome, Chromium or Edge.', 'Press the install icon in the address bar.', 'With Firefox, keep it as a bookmark. It works the same, also offline.']],
};
export function deviceOf(agent = '', touch = 0) {
  if (/iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && touch > 1)) return 'ios'; // iPads say they are a Mac
  if (/Android/.test(agent)) return 'android';
  if (/Macintosh/.test(agent)) return 'mac';
  if (/Windows/.test(agent)) return 'windows';
  return /Linux|CrOS|X11/.test(agent) ? 'linux' : '';
}
