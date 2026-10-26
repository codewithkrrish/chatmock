/* ChatMock wiring — DOM only. All state ops live in state.js, all
   drawing lives in render.js (drawChat). */
import {
  createState, addMessage, editMessage, deleteMessage, moveMessage,
  clearMessages, setTick, setPlatform, setChatTheme, setPreset,
  setWallpaper, setFontSize, loadSample, nowTime, isValidTime,
  BUBBLE_PRESETS, WALLPAPERS, TICK_STATES,
} from './state.js';
import { drawChat, exportDimensions, PHONE_W, PHONE_H } from './render.js';

const $ = (id) => document.getElementById(id);
const state = createState();
let editingId = null;
let avatarImg = null;

const previewCanvas = $('previewCanvas');
previewCanvas.width = PHONE_W;
previewCanvas.height = PHONE_H;

function fillSelects() {
  const presetSel = $('presetSelect');
  presetSel.innerHTML = '';
  for (const p of BUBBLE_PRESETS) {
    const o = document.createElement('option');
    o.value = p.id; o.textContent = p.name; presetSel.appendChild(o);
  }
  presetSel.value = state.presetId;
  const wpSel = $('wallpaperSelect');
  wpSel.innerHTML = '';
  for (const w of WALLPAPERS) {
    const o = document.createElement('option');
    o.value = w.id; o.textContent = w.name; wpSel.appendChild(o);
  }
  wpSel.value = state.wallpaperId;
}

function renderPreview() {
  const ctx = previewCanvas.getContext('2d');
  ctx.clearRect(0, 0, PHONE_W, PHONE_H);
  drawChat(ctx, state, { avatarImg });
}

function tickLabel(msg) {
  if (msg.side !== 'me') return msg.heart ? 'Hearted' : (msg.seen ? 'Seen' : '');
  return { sent: 'Sent', delivered: 'Delivered', read: 'Read' }[msg.tick] || '';
}

function renderList() {
  const list = $('messageList');
  list.innerHTML = '';
  if (!state.messages.length) {
    const empty = document.createElement('p');
    empty.className = 'muted';
    empty.textContent = 'No messages yet. Add one below, or load the sample conversation.';
    list.appendChild(empty);
    return;
  }
  state.messages.forEach((msg, i) => {
    const row = document.createElement('div');
    row.className = 'msg-row';
    const meta = document.createElement('div');
    meta.className = 'msg-meta';
    meta.textContent = `${i + 1}. ${msg.side === 'me' ? 'Me' : 'Them'} · ${msg.time}${tickLabel(msg) ? ' · ' + tickLabel(msg) : ''}`;
    const text = document.createElement('div');
    text.className = 'msg-text';
    text.textContent = msg.text;
    const actions = document.createElement('div');
    actions.className = 'row-actions';
    const mkBtn = (label, fn) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label; b.addEventListener('click', fn);
      actions.appendChild(b);
    };
    mkBtn('Edit', () => startEdit(msg));
    mkBtn('Delete', () => { deleteMessage(state, msg.id); refresh(); });
    mkBtn('Up', () => { moveMessage(state, msg.id, 'up'); refresh(); });
    mkBtn('Down', () => { moveMessage(state, msg.id, 'down'); refresh(); });
    if (msg.side === 'me') {
      const tickSel = document.createElement('select');
      tickSel.setAttribute('aria-label', 'Read status');
      for (const t of TICK_STATES) {
        const o = document.createElement('option');
        o.value = t; o.textContent = t.charAt(0).toUpperCase() + t.slice(1); tickSel.appendChild(o);
      }
      tickSel.value = msg.tick || 'sent';
      tickSel.addEventListener('change', () => { setTick(state, msg.id, tickSel.value); refresh(); });
      actions.appendChild(tickSel);
    }
    row.appendChild(meta);
    row.appendChild(text);
    row.appendChild(actions);
    list.appendChild(row);
  });
}

function refresh() {
  renderList();
  renderPreview();
  $('statusText').textContent = `${state.messages.length} message${state.messages.length === 1 ? '' : 's'} · ${state.platform === 'whatsapp' ? 'WhatsApp style' : 'Instagram style'} · ${state.chatTheme} chat theme`;
}

function startEdit(msg) {
  editingId = msg.id;
  $('msgText').value = msg.text;
  $('msgTime').value = msg.time;
  document.querySelector(`input[name="msgSide"][value="${msg.side}"]`).checked = true;
  $('sendBtn').textContent = 'Save edit';
  $('cancelEditBtn').style.display = '';
  $('msgText').focus();
  syncComposerOptions();
}

function cancelEdit() {
  editingId = null;
  $('msgText').value = '';
  $('sendBtn').textContent = 'Add message';
  $('cancelEditBtn').style.display = 'none';
}

function syncComposerOptions() {
  const side = document.querySelector('input[name="msgSide"]:checked').value;
  $('tickRow').style.display = side === 'me' ? '' : 'none';
  $('themRow').style.display = side === 'them' ? '' : 'none';
}

function setAvatarFromFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const reader = new FileReader();
  reader.onload = () => {
    state.avatarDataUrl = reader.result;
    const img = new Image();
    img.onload = () => { avatarImg = img; refresh(); };
    img.src = reader.result;
    $('avatarStatus').textContent = 'Custom photo set. The initial avatar is used if the photo fails to load.';
  };
  reader.readAsDataURL(file);
}

/* --- Controls --- */
fillSelects();

$('contactName').addEventListener('input', (e) => { state.contactName = e.target.value; refresh(); });
$('phoneTime').addEventListener('input', (e) => {
  if (isValidTime(e.target.value)) { state.phoneTime = e.target.value; refresh(); }
});
$('platformWa').addEventListener('click', () => { setPlatform(state, 'whatsapp'); syncPlatformButtons(); refresh(); });
$('platformIg').addEventListener('click', () => { setPlatform(state, 'instagram'); syncPlatformButtons(); refresh(); });
function syncPlatformButtons() {
  $('platformWa').classList.toggle('active', state.platform === 'whatsapp');
  $('platformIg').classList.toggle('active', state.platform === 'instagram');
}
syncPlatformButtons();

$('themeDark').addEventListener('click', () => { setChatTheme(state, 'dark'); syncThemeButtons(); refresh(); });
$('themeLight').addEventListener('click', () => { setChatTheme(state, 'light'); syncThemeButtons(); refresh(); });
function syncThemeButtons() {
  $('themeDark').classList.toggle('active', state.chatTheme === 'dark');
  $('themeLight').classList.toggle('active', state.chatTheme === 'light');
}
syncThemeButtons();

$('presetSelect').addEventListener('change', (e) => { setPreset(state, e.target.value); refresh(); });
$('wallpaperSelect').addEventListener('change', (e) => { setWallpaper(state, e.target.value); refresh(); });
$('fontSize').addEventListener('input', (e) => {
  setFontSize(state, e.target.value);
  $('fontSizeVal').textContent = `${state.fontSize}px`;
  refresh();
});
$('showTimestamps').addEventListener('change', (e) => { state.showTimestamps = e.target.checked; refresh(); });
$('showDateDivider').addEventListener('change', (e) => { state.showDateDivider = e.target.checked; refresh(); });
$('dateLabel').addEventListener('input', (e) => { state.dateLabel = e.target.value; refresh(); });

/* --- Avatar intake: file input, drag-drop, paste --- */
$('avatarFile').addEventListener('change', (e) => {
  if (e.target.files[0]) setAvatarFromFile(e.target.files[0]);
});
const dropZone = $('avatarDrop');
dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag'));
dropZone.addEventListener('drop', (e) => {
  e.preventDefault(); dropZone.classList.remove('drag');
  if (e.dataTransfer.files[0]) setAvatarFromFile(e.dataTransfer.files[0]);
});
document.addEventListener('paste', (e) => {
  const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'));
  if (item) setAvatarFromFile(item.getAsFile());
});
$('clearAvatarBtn').addEventListener('click', () => {
  state.avatarDataUrl = null; avatarImg = null;
  $('avatarStatus').textContent = 'Using the generated initial avatar.';
  refresh();
});

/* --- Composer --- */
document.querySelectorAll('input[name="msgSide"]').forEach((r) => r.addEventListener('change', syncComposerOptions));
syncComposerOptions();
$('nowBtn').addEventListener('click', () => { $('msgTime').value = nowTime(); });
$('sendBtn').addEventListener('click', () => {
  const text = $('msgText').value;
  const side = document.querySelector('input[name="msgSide"]:checked').value;
  const time = $('msgTime').value || nowTime();
  if (editingId !== null) {
    if (editMessage(state, editingId, text)) {
      const msg = state.messages.find((m) => m.id === editingId);
      if (msg) {
        msg.time = isValidTime(time) ? time : msg.time;
        msg.side = side;
      }
    }
    cancelEdit();
  } else {
    const msg = addMessage(state, {
      side, text, time,
      tick: $('tickSelect').value,
      seen: $('seenCheck').checked,
      heart: $('heartCheck').checked,
    });
    if (msg) $('msgText').value = '';
  }
  refresh();
});
$('cancelEditBtn').addEventListener('click', cancelEdit);
$('msgText').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('sendBtn').click(); }
});

/* --- Conversation actions --- */
$('sampleBtn').addEventListener('click', () => {
  const n = loadSample(state);
  cancelEdit();
  refresh();
  $('statusText').textContent = `Sample conversation loaded (${n} messages). Edit anything, then export.`;
});
$('clearBtn').addEventListener('click', () => { clearMessages(state); cancelEdit(); refresh(); });

/* --- Export --- */
$('exportBtn').addEventListener('click', () => {
  const { width, height } = exportDimensions();
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawChat(ctx, state, { scale: 2, avatarImg });
  canvas.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'chatmock.png';
    a.click();
    URL.revokeObjectURL(a.href);
  }, 'image/png');
});

refresh();
