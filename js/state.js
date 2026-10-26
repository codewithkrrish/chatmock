/* ChatMock state — pure state + operations, no DOM, no canvas.
   main.js wires the DOM; render.js is the only code that draws. */

export const PLATFORMS = ['whatsapp', 'instagram'];
export const TICK_STATES = ['sent', 'delivered', 'read'];
export const CHAT_THEMES = ['dark', 'light'];

export const BUBBLE_PRESETS = [
  { id: 'wa-green', name: 'WhatsApp Green', me: '#005C4B', meText: '#E7FFDB', meDark: '#005C4B', them: '#202C33', themText: '#E9EDEF', themDark: '#202C33' },
  { id: 'ig-gradient', name: 'Instagram Gradient', meGradient: ['#833AB4', '#FD1D1D', '#FCB045'], meText: '#FFFFFF', meDark: '#3797F0', them: '#262626', themText: '#F5F5F7', themDark: '#262626' },
  { id: 'midnight', name: 'Midnight Blue', me: '#1D4ED8', meText: '#FFFFFF', meDark: '#1D4ED8', them: '#1F2937', themText: '#F5F5F7', themDark: '#1F2937' },
  { id: 'crimson', name: 'Crimson', me: '#E5484D', meText: '#FFFFFF', meDark: '#E5484D', them: '#23232E', themText: '#F5F5F7', themDark: '#23232E' },
  { id: 'charcoal', name: 'Charcoal', me: '#3F3F46', meText: '#FFFFFF', meDark: '#3F3F46', them: '#18181B', themText: '#F5F5F7', themDark: '#18181B' },
  { id: 'rose', name: 'Rose', me: '#BE185D', meText: '#FFF1F2', meDark: '#BE185D', them: '#3B0764', themText: '#F5F5F7', themDark: '#3B0764' },
];

export const WALLPAPERS = [
  { id: 'wa-doodle', name: 'WhatsApp Doodle (dark)', type: 'dots', color: '#0B141A', pattern: '#1A2B34' },
  { id: 'wa-light', name: 'WhatsApp Classic (light)', type: 'dots', color: '#ECE5DD', pattern: '#D9D2C7' },
  { id: 'ig-dark', name: 'Instagram Dark', type: 'solid', color: '#000000', pattern: null },
  { id: 'ig-light', name: 'Instagram Light', type: 'solid', color: '#FFFFFF', pattern: null },
  { id: 'midnight-solid', name: 'Midnight', type: 'solid', color: '#111827', pattern: null },
  { id: 'stripes', name: 'Diagonal Stripes', type: 'stripes', color: '#0B141A', pattern: '#16232C' },
  { id: 'grid', name: 'Grid', type: 'grid', color: '#121218', pattern: '#23232E' },
  { id: 'blush', name: 'Blush', type: 'solid', color: '#FFF1F2', pattern: null },
];

export function createState() {
  return {
    nextId: 1,
    platform: 'whatsapp',
    chatTheme: 'dark',
    contactName: 'Alex Morgan',
    avatarDataUrl: null,
    phoneTime: '21:47',
    messages: [],
    presetId: 'wa-green',
    fontSize: 15,
    showTimestamps: true,
    showDateDivider: true,
    wallpaperId: 'wa-doodle',
    dateLabel: 'Today',
  };
}

export function getPreset(state) {
  return BUBBLE_PRESETS.find((p) => p.id === state.presetId) || BUBBLE_PRESETS[0];
}

export function getWallpaper(state) {
  return WALLPAPERS.find((w) => w.id === state.wallpaperId) || WALLPAPERS[0];
}

export function nowTime() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function isValidTime(t) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(t || '');
}

export function addMessage(state, { side, text, time, tick, seen, heart }) {
  const clean = String(text || '').trim();
  if (!clean) return null;
  const msg = {
    id: state.nextId,
    side: side === 'them' ? 'them' : 'me',
    text: clean,
    time: isValidTime(time) ? time : nowTime(),
    tick: null,
    seen: false,
    heart: false,
  };
  if (msg.side === 'me') {
    msg.tick = TICK_STATES.includes(tick) ? tick : 'sent';
  } else {
    msg.seen = !!seen;
    msg.heart = !!heart;
  }
  state.nextId += 1;
  state.messages.push(msg);
  return msg;
}

export function editMessage(state, id, newText) {
  const clean = String(newText || '').trim();
  if (!clean) return false;
  const msg = state.messages.find((m) => m.id === id);
  if (!msg) return false;
  msg.text = clean;
  return true;
}

export function deleteMessage(state, id) {
  const idx = state.messages.findIndex((m) => m.id === id);
  if (idx === -1) return false;
  state.messages.splice(idx, 1);
  return true;
}

export function moveMessage(state, id, dir) {
  const idx = state.messages.findIndex((m) => m.id === id);
  if (idx === -1) return false;
  const swap = dir === 'up' ? idx - 1 : idx + 1;
  if (swap < 0 || swap >= state.messages.length) return false;
  const tmp = state.messages[idx];
  state.messages[idx] = state.messages[swap];
  state.messages[swap] = tmp;
  return true;
}

export function clearMessages(state) {
  state.messages = [];
}

export function setTick(state, id, tick) {
  const msg = state.messages.find((m) => m.id === id);
  if (!msg || msg.side !== 'me') return false;
  if (!TICK_STATES.includes(tick)) return false;
  msg.tick = tick;
  return true;
}

export function setPlatform(state, platform) {
  if (!PLATFORMS.includes(platform)) return false;
  state.platform = platform;
  return true;
}

export function setChatTheme(state, theme) {
  if (!CHAT_THEMES.includes(theme)) return false;
  state.chatTheme = theme;
  return true;
}

export function setPreset(state, presetId) {
  if (!BUBBLE_PRESETS.some((p) => p.id === presetId)) return false;
  state.presetId = presetId;
  return true;
}

export function setWallpaper(state, wallpaperId) {
  if (!WALLPAPERS.some((w) => w.id === wallpaperId)) return false;
  state.wallpaperId = wallpaperId;
  return true;
}

export function setFontSize(state, size) {
  const n = Number(size);
  if (!Number.isFinite(n)) return false;
  state.fontSize = Math.min(20, Math.max(12, Math.round(n)));
  return true;
}

export function loadSample(state) {
  clearMessages(state);
  const convo = [
    { side: 'them', text: 'Hey! Did you see the photos from last night?', time: '21:12' },
    { side: 'me', text: 'Yes! The sunset ones are unreal.', time: '21:13', tick: 'read' },
    { side: 'me', text: 'We need to go back there this weekend.', time: '21:13', tick: 'read' },
    { side: 'them', text: 'I am in. Saturday morning?', time: '21:15' },
    { side: 'me', text: 'Perfect. I will bring the camera this time.', time: '21:16', tick: 'delivered' },
    { side: 'them', text: 'And coffee. Do not forget the coffee.', time: '21:17', heart: false },
    { side: 'me', text: 'Deal. See you at 8.', time: '21:18', tick: 'sent' },
  ];
  for (const m of convo) addMessage(state, m);
  return state.messages.length;
}

export function initialOf(name) {
  const clean = String(name || '').trim();
  return clean ? clean.charAt(0).toUpperCase() : '?';
}
