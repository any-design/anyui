import { createRequire } from 'node:module';

// Bundle only the icons shown in the demos. A slow CDN must not leave
// navigation, close buttons, or the selected state of a control invisible.
const load = createRequire(import.meta.url);
export const demoIcons = Object.entries({
  eva: ['alert-circle-fill'],
  fluent: ['info-24-filled'],
  ic: ['outline-expand-more', 'round-check', 'round-check-circle', 'round-close', 'round-keyboard-arrow-down'],
  iconoir: ['file-not-found', 'trash'],
  mdi: ['github'],
  ph: ['caret-up-bold', 'code-bold', 'drop-bold', 'list-bold', 'moon-bold', 'square-half-bold', 'sun-bold', 'warning-fill'],
  quill: ['loading-spin'],
  ri: [
    'arrow-left-s-line', 'arrow-right-line', 'arrow-right-s-line', 'check-line', 'download-line',
    'edit-line', 'file-copy-line', 'flask-line', 'inbox-line', 'loader-4-line', 'search-2-line', 'search-line',
  ],
  'si-glyph': ['checked', 'circle-error'],
  uil: ['angle-left', 'angle-right', 'angle-right-b', 'archive', 'bell', 'book-open', 'copy', 'edit', 'setting', 'shield-exclamation', 'sync', 'trash-alt'],
}).map(([prefix, names]) => {
  const { width, height, icons } = load(`@iconify-json/${prefix}/icons.json`);
  const { author, license, name } = load(`@iconify-json/${prefix}/info.json`);
  return {
    prefix, width, height, info: { author, license, name },
    icons: Object.fromEntries(names.map((id) => {
      if (!icons[id]) throw new Error(`Missing demo icon ${prefix}:${id}`);
      return [id, icons[id]];
    })),
  };
});
