/* ChatMock render — the ONLY draw function.
   Both the on-screen phone preview and the PNG export call drawChat;
   export just uses a bigger canvas and a larger scale. Nothing else
   in the codebase draws a chat. */
import { getPreset, getWallpaper, initialOf } from './state.js';

export const PHONE_W = 420;
export const PHONE_H = 860;
export const EXPORT_SCALE = 2;

export function exportDimensions(scale = EXPORT_SCALE) {
  return { width: PHONE_W * scale, height: PHONE_H * scale };
}

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

export function wrapText(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

function drawCheck(ctx, x, y, size, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.5);
  ctx.lineTo(x + size * 0.4, y + size * 0.85);
  ctx.lineTo(x + size, y);
  ctx.stroke();
}

function drawTicks(ctx, x, y, size, tick) {
  if (!tick) return;
  const readColor = '#53BDEB';
  const plain = '#8696A0';
  if (tick === 'sent') {
    drawCheck(ctx, x, y, size, plain);
  } else {
    drawCheck(ctx, x, y, size, tick === 'read' ? readColor : plain);
    drawCheck(ctx, x + size * 0.55, y, size, tick === 'read' ? readColor : plain);
  }
}

function drawHeart(ctx, cx, cy, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.85);
  ctx.bezierCurveTo(cx - size * 1.1, cy, cx - size * 0.55, cy - size * 0.9, cx, cy - size * 0.3);
  ctx.bezierCurveTo(cx + size * 0.55, cy - size * 0.9, cx + size * 1.1, cy, cx, cy + size * 0.85);
  ctx.closePath();
  ctx.fill();
}

function bubbleFill(ctx, x, y, w, h, preset, side, isDark) {
  if (side === 'me' && preset.meGradient) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    preset.meGradient.forEach((c, i) => g.addColorStop(i / (preset.meGradient.length - 1), c));
    ctx.fillStyle = g;
  } else if (side === 'me') {
    ctx.fillStyle = preset.me;
  } else {
    ctx.fillStyle = isDark ? preset.themDark : preset.them;
    if (!isDark && preset.them === preset.themDark) ctx.fillStyle = preset.them;
  }
  rr(ctx, x, y, w, h, 14);
  ctx.fill();
}

function drawWallpaper(ctx, wp, w, h) {
  ctx.fillStyle = wp.color;
  ctx.fillRect(0, 0, w, h);
  if (wp.type === 'dots') {
    ctx.fillStyle = wp.pattern;
    for (let y = 14; y < h; y += 34) {
      for (let x = 14; x < w; x += 34) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (wp.type === 'stripes') {
    ctx.strokeStyle = wp.pattern;
    ctx.lineWidth = 10;
    for (let x = -h; x < w + h; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }
  } else if (wp.type === 'grid') {
    ctx.strokeStyle = wp.pattern;
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y <= h; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }
}

export function drawChat(ctx, state, opts = {}) {
  const scale = opts.scale || 1;
  const avatarImg = opts.avatarImg || null;
  const preset = getPreset(state);
  const wp = getWallpaper(state);
  const isDark = state.chatTheme === 'dark';
  const W = PHONE_W;
  const H = PHONE_H;
  const fontStack = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

  ctx.save();
  ctx.scale(scale, scale);

  /* Phone background + wallpaper over the chat area. */
  ctx.fillStyle = isDark ? '#0B141A' : '#FFFFFF';
  ctx.fillRect(0, 0, W, H);
  drawWallpaper(ctx, wp, W, H);

  /* Status bar. */
  ctx.fillStyle = isDark ? '#111B21' : '#F0F2F5';
  ctx.fillRect(0, 0, W, 28);
  ctx.fillStyle = isDark ? '#E9EDEF' : '#111B21';
  ctx.font = `600 13px ${fontStack}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.phoneTime || '21:47', 18, 15);
  ctx.textAlign = 'right';
  ctx.fillText('5G', W - 52, 15);
  ctx.strokeStyle = isDark ? '#E9EDEF' : '#111B21';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(W - 44, 9, 22, 11);
  ctx.fillStyle = isDark ? '#E9EDEF' : '#111B21';
  ctx.fillRect(W - 42, 11, 14, 7);
  ctx.fillRect(W - 20, 12, 2, 5);

  /* Header. */
  const headerBg = state.platform === 'instagram'
    ? (isDark ? '#000000' : '#FFFFFF')
    : (isDark ? '#202C33' : '#F0F2F5');
  ctx.fillStyle = headerBg;
  ctx.fillRect(0, 28, W, 64);
  /* Back chevron. */
  ctx.strokeStyle = isDark ? '#E9EDEF' : '#111B21';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 52); ctx.lineTo(12, 60); ctx.lineTo(20, 68);
  ctx.stroke();
  /* Avatar circle. */
  const ax = 48, ay = 60, ar = 19;
  if (avatarImg) {
    ctx.save();
    ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(avatarImg, ax - ar, ay - ar, ar * 2, ar * 2);
    ctx.restore();
  } else {
    ctx.fillStyle = preset.me || '#E5484D';
    ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 19px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.fillText(initialOf(state.contactName), ax, ay + 1);
  }
  /* Name + presence. */
  ctx.textAlign = 'left';
  ctx.fillStyle = isDark ? '#E9EDEF' : '#111B21';
  ctx.font = `600 16px ${fontStack}`;
  ctx.fillText(state.contactName || 'Contact', 76, 53);
  ctx.fillStyle = isDark ? '#8696A0' : '#667781';
  ctx.font = `400 12px ${fontStack}`;
  const presence = state.platform === 'instagram' ? 'Active now' : 'online';
  ctx.fillText(presence, 76, 71);
  /* Header action circles. */
  for (const cx of [W - 78, W - 38]) {
    ctx.strokeStyle = isDark ? '#8696A0' : '#667781';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, 60, 13, 0, Math.PI * 2); ctx.stroke();
  }

  /* Date divider. */
  let cursorY = 104;
  const chatTop = 92;
  const chatBottom = 796;
  if (state.showDateDivider) {
    const label = state.dateLabel || 'Today';
    ctx.font = `500 11px ${fontStack}`;
    const tw = ctx.measureText(label).width;
    const pw = tw + 24, ph = 22;
    ctx.fillStyle = isDark ? '#182229' : '#E8E8E8';
    rr(ctx, (W - pw) / 2, cursorY, pw, ph, 8);
    ctx.fill();
    ctx.fillStyle = isDark ? '#8696A0' : '#667781';
    ctx.textAlign = 'center';
    ctx.fillText(label, W / 2, cursorY + ph / 2 + 1);
    cursorY += ph + 10;
  }

  /* Messages. */
  const fontSize = state.fontSize || 15;
  const lineH = Math.round(fontSize * 1.35);
  const maxBubble = 300;
  for (const msg of state.messages) {
    ctx.font = `${fontSize}px ${fontStack}`;
    const padX = 12, padTop = 8, padBottom = 8;
    const textW = maxBubble - padX * 2;
    const lines = wrapText(ctx, msg.text, textW);
    const textBlockW = Math.min(maxBubble, Math.max(...lines.map((l) => ctx.measureText(l).width)) + padX * 2);
    const metaW = state.showTimestamps ? 62 : 0;
    const bubbleW = Math.min(maxBubble, Math.max(textBlockW, 64 + metaW));
    const bubbleH = padTop + lines.length * lineH + padBottom + (state.showTimestamps ? 4 : 0);
    if (cursorY + bubbleH > chatBottom) break;
    const bx = msg.side === 'me' ? W - 14 - bubbleW : 14;
    bubbleFill(ctx, bx, cursorY, bubbleW, bubbleH, preset, msg.side, isDark);
    const textColor = msg.side === 'me' ? preset.meText : (isDark ? preset.themText : '#111B21');
    ctx.fillStyle = textColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    lines.forEach((line, i) => {
      ctx.fillText(line, bx + padX, cursorY + padTop + lineH / 2 + i * lineH);
    });
    if (state.showTimestamps) {
      const metaY = cursorY + bubbleH - 12;
      ctx.font = `400 11px ${fontStack}`;
      ctx.fillStyle = msg.side === 'me' ? 'rgba(255,255,255,0.7)' : (isDark ? '#8696A0' : '#667781');
      if (msg.side === 'me') ctx.fillStyle = preset.meText === '#FFFFFF' || preset.meGradient ? 'rgba(255,255,255,0.75)' : 'rgba(0,0,0,0.55)';
      ctx.textAlign = 'right';
      ctx.fillText(msg.time, bx + bubbleW - padX - (msg.side === 'me' ? 34 : 0), metaY);
      if (msg.side === 'me') drawTicks(ctx, bx + bubbleW - padX - 30, metaY - 5, 9, msg.tick);
    }
    /* Instagram seen / heart markers under the bubble. */
    if (state.platform === 'instagram' && msg.side === 'me' && msg.tick === 'read') {
      /* Seen is shown as small text under the last read message only in the
         DOM list; on canvas the read ticks already carry it. */
    }
    if (msg.side === 'them' && msg.heart) {
      drawHeart(ctx, bx + bubbleW - 6, cursorY + bubbleH - 2, 9, '#FF3040');
    }
    if (state.platform === 'instagram' && msg.side === 'them' && msg.seen) {
      ctx.font = `400 11px ${fontStack}`;
      ctx.fillStyle = isDark ? '#8696A0' : '#667781';
      ctx.textAlign = 'left';
      ctx.fillText('Seen', bx + 4, cursorY + bubbleH + 10);
      cursorY += 14;
    }
    cursorY += bubbleH + 8;
  }

  /* Fake composer bar. */
  ctx.fillStyle = headerBg;
  ctx.fillRect(0, chatBottom, W, H - chatBottom);
  ctx.fillStyle = isDark ? '#2A3942' : '#FFFFFF';
  rr(ctx, 14, chatBottom + 10, W - 88, 44, 22);
  ctx.fill();
  ctx.fillStyle = isDark ? '#8696A0' : '#667781';
  ctx.font = `400 14px ${fontStack}`;
  ctx.textAlign = 'left';
  ctx.fillText('Message...', 28, chatBottom + 33);
  ctx.fillStyle = preset.me || '#E5484D';
  ctx.beginPath(); ctx.arc(W - 44, chatBottom + 32, 20, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W - 52, chatBottom + 32);
  ctx.lineTo(W - 38, chatBottom + 32);
  ctx.moveTo(W - 44, chatBottom + 26);
  ctx.lineTo(W - 38, chatBottom + 32);
  ctx.lineTo(W - 44, chatBottom + 38);
  ctx.stroke();

  ctx.restore();
}
