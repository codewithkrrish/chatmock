# ChatMock — Fake Chat Mockup Maker

I built ChatMock because I kept needing realistic chat screenshots for
mockups and thumbnails, and every tool I tried either watermarked the
export, wanted an account, or sent my screenshots to a server. This one
runs entirely in your browser: you type the conversation, pick the style,
and download a clean PNG.

Live site: https://chatmock-app.vercel.app

## What it does

- Two chat skins: a WhatsApp-style layout and an Instagram-DM-style layout,
  each with its own header, bubble colours, and presence line.
- Contact name plus an avatar photo (file picker, drag-and-drop, or paste).
  No photo? It draws an initial avatar from the name instead.
- Messages from either side, with custom timestamps. My messages carry
  WhatsApp-style read ticks (sent / delivered / read); their messages can
  carry a "Seen" marker or a heart reaction on the Instagram skin.
- Edit, delete, and reorder messages from the message list, or load a
  sample conversation to start from.
- Dark and light chat themes, six bubble colour presets, eight wallpapers
  (solid colours plus canvas-drawn dot, stripe, and grid patterns), font
  size control, and toggles for timestamps and the date divider.
- Phone-frame preview with a CSS-drawn frame and a canvas status bar.
  Export is a single PNG at 840 × 1720 — the exact same render function
  draws both the preview and the export, so there are no surprises.

## How it works

Three small modules, no build step, no dependencies:

- `js/state.js` — plain state plus the operations (add, edit, delete,
  reorder, tick changes, theme and platform switches).
- `js/render.js` — the only code that draws. `drawChat` renders the whole
  phone screen onto a canvas; the preview calls it at 1x, the export at 2x.
- `js/main.js` — DOM wiring only: it reads the controls, calls state
  operations, and re-renders.

Open `index.html` in any modern browser and it just works. No server,
no install, no network requests after the page loads.

## Honest limitations

- The preview canvas draws text itself, so very long messages get clipped
  if they run past the bottom of the phone screen — the export only holds
  what fits in the frame. Keep conversations short for a clean shot.
- Avatar photos stay in memory for the session only; reload the page and
  you will need to add the photo again. Nothing is saved anywhere.
- The chat skins are approximations drawn from memory of the apps, not
  pixel-perfect copies, and they will drift as the real apps change their
  designs.
- Text wrapping is a simple word-wrap on the canvas. It handles normal
  sentences well but can look rough with very long unbroken strings like
  URLs.

## Please use it responsibly

ChatMock is for parody, entertainment, mockups, and design work. Do not
use it to deceive anyone — a fake screenshot presented as real can cause
real harm, and that is not what this tool is for.

## License

MIT — see `LICENSE`.
