const INK = '#26213D';

function wrapSvg(inner, { viewBox = '0 0 32 32', cls = 'ui-ico' } = {}) {
  return `<svg viewBox="${viewBox}" class="${cls}" aria-hidden="true" focusable="false">${inner}</svg>`;
}

const ICONS = {
  camera: `<rect x="4" y="9" width="24" height="17" rx="5" fill="#4CC9F0" stroke="${INK}" stroke-width="2.4"/><path d="M10 9l2-4h8l2 4" fill="#FFD23F" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="16" cy="17.5" r="5" fill="#FFFDF5" stroke="${INK}" stroke-width="2.4"/><circle cx="16" cy="17.5" r="2.2" fill="#3A86FF"/>`,
  coin: `<circle cx="16" cy="16" r="12" fill="#FFD23F" stroke="${INK}" stroke-width="2.4"/><circle cx="16" cy="16" r="8" fill="#FFB703" stroke="${INK}" stroke-width="1.6"/><path d="M16 10l1.6 3.5 3.8.5-2.8 2.6.7 3.8L16 18.5l-3.3 1.9.7-3.8-2.8-2.6 3.8-.5z" fill="#FFFDF5" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`,
  star: `<path d="M16 3.5l3.7 7.6 8.3 1.2-6 5.8 1.4 8.2L16 22.4l-7.4 3.9 1.4-8.2-6-5.8 8.3-1.2z" fill="#FFD23F" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>`,
  starEmpty: `<path d="M16 3.5l3.7 7.6 8.3 1.2-6 5.8 1.4 8.2L16 22.4l-7.4 3.9 1.4-8.2-6-5.8 8.3-1.2z" fill="#E8E4D8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
  home: `<path d="M5 15L16 5l11 10v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V15z" fill="#FFFDF5" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M3 16L16 4l13 12" fill="none" stroke="#FF7847" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 16L16 4l13 12" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="12.5" y="18" width="7" height="10" rx="2" fill="#3A86FF" stroke="${INK}" stroke-width="2.2"/>`,
  target: `<circle cx="16" cy="16" r="12" fill="#FF5C8A" stroke="${INK}" stroke-width="2.4"/><circle cx="16" cy="16" r="7.5" fill="#FFFDF5" stroke="${INK}" stroke-width="2"/><circle cx="16" cy="16" r="3.5" fill="#FF5C8A" stroke="${INK}" stroke-width="1.8"/>`,
  soundOn: `<path d="M5 12h5l7-5v18l-7-5H5z" fill="#FFD23F" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M21 11.5a6.5 6.5 0 0 1 0 9" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M24.2 8.2a11 11 0 0 1 0 15.6" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
  soundOff: `<path d="M5 12h5l7-5v18l-7-5H5z" fill="#C9C5BA" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M21 12l7 8M28 12l-7 8" stroke="#FF5C8A" stroke-width="2.8" stroke-linecap="round"/>`,
  musicOn: `<path d="M12 22V8l13-3v14" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="22.5" r="4" fill="#FF7847" stroke="${INK}" stroke-width="2.3"/><circle cx="22.5" cy="19.5" r="4" fill="#4CC9F0" stroke="${INK}" stroke-width="2.3"/>`,
  musicOff: `<path d="M12 22V8l13-3v14" fill="none" stroke="#9A96A8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="22.5" r="4" fill="#C9C5BA" stroke="${INK}" stroke-width="2.2"/><circle cx="22.5" cy="19.5" r="4" fill="#C9C5BA" stroke="${INK}" stroke-width="2.2"/><line x1="4" y1="4" x2="28" y2="28" stroke="#FF5C8A" stroke-width="2.8" stroke-linecap="round"/>`,
  parent: `<circle cx="11.5" cy="11" r="4.5" fill="#4CC9F0" stroke="${INK}" stroke-width="2.2"/><path d="M4.5 25a7 7 0 0 1 14 0" fill="#4CC9F0" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><circle cx="21.5" cy="13.5" r="3.8" fill="#FF7847" stroke="${INK}" stroke-width="2.2"/><path d="M16.5 25a5.2 5.2 0 0 1 10.5 0" fill="#FF7847" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`,
  hand: `<path d="M11 16V7.5a2 2 0 0 1 4 0V14m0-8a2 2 0 0 1 4 0v8m0-5.5a2 2 0 0 1 4 0V16c0 5.5-3.2 10-8.5 10C9.5 26 7 22 6 18.2l-1.5-4.3a2 2 0 0 1 3.7-1.4L10.5 16" fill="#FFD23F" stroke="${INK}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`,
  flip: `<path d="M7 14a9 9 0 0 1 15.5-6.2L25 10" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><path d="M25 5v5h-5" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 18a9 9 0 0 1-15.5 6.2L7 22" fill="none" stroke="#3A86FF" stroke-width="2.5" stroke-linecap="round"/><path d="M7 27v-5h5" fill="none" stroke="#3A86FF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  swords: `<path d="M6 26l14-14 4-6-6 4L4 24z" fill="#E8F1FF" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M26 26L12 12 8 6l6 4 14 14z" fill="#FFE6EC" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M5 21l6 6M27 21l-6 6" stroke="#FFD23F" stroke-width="3.2" stroke-linecap="round"/>`,
  cards: `<rect x="5" y="7" width="15" height="20" rx="3.5" fill="#4CC9F0" stroke="${INK}" stroke-width="2.3" transform="rotate(-8 12 17)"/><rect x="11" y="5" width="16" height="21" rx="3.5" fill="#FFFDF5" stroke="${INK}" stroke-width="2.3" transform="rotate(6 19 15)"/><path d="M19 11.5l1.3 2.7 3 .4-2.2 2 .6 3-2.7-1.5-2.7 1.5.6-3-2.2-2 3-.4z" fill="#FF7847" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`,
  shop: `<path d="M6 12h20l-2 15H8z" fill="#FF7847" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M4 12l2-7h20l2 7z" fill="#FFD23F" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><rect x="12" y="18" width="8" height="9" rx="2" fill="#FFFDF5" stroke="${INK}" stroke-width="2"/>`,
  printer: `<rect x="8" y="4" width="16" height="8" rx="2" fill="#FFFDF5" stroke="${INK}" stroke-width="2.3"/><rect x="4" y="11" width="24" height="12" rx="4" fill="#4CC9F0" stroke="${INK}" stroke-width="2.3"/><rect x="9" y="19" width="14" height="9" rx="2" fill="#FFFDF5" stroke="${INK}" stroke-width="2.3"/><circle cx="23" cy="15" r="1.6" fill="#FFD23F"/>`,
  play: `<path d="M9 6.5l17 9.5L9 25.5z" fill="#FFFDF5" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`,
  trophy: `<path d="M9 5h14v7a7 7 0 0 1-14 0z" fill="#FFD23F" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M9 8H5a4 4 0 0 0 4 5M23 8h4a4 4 0 0 1-4 5" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><rect x="14" y="19" width="4" height="5" fill="#FFB703" stroke="${INK}" stroke-width="2"/><rect x="10" y="24" width="12" height="4" rx="2" fill="#FF7847" stroke="${INK}" stroke-width="2.2"/>`,
  shield: `<path d="M16 3l11 4.5v8.2c0 6.5-4.7 11.2-11 13.3C9.7 26.9 5 22.2 5 15.7V7.5z" fill="#2EC4B6" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/><path d="M16 7l6.5 2.7v5.8c0 4.3-2.9 7.6-6.5 9" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="2" stroke-linecap="round"/>`,
  shieldEmpty: `<path d="M16 3l11 4.5v8.2c0 6.5-4.7 11.2-11 13.3C9.7 26.9 5 22.2 5 15.7V7.5z" fill="#E8E4D8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
  screen: `<rect x="4" y="6" width="24" height="16" rx="4" fill="#FFFDF5" stroke="${INK}" stroke-width="2.4"/><rect x="7.5" y="9.5" width="17" height="9" rx="2" fill="#7ED3FF"/><path d="M12 26h8M16 22v4" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`,
  sparkle: `<path d="M16 4l2.8 8.2L27 15l-8.2 2.8L16 26l-2.8-8.2L5 15l8.2-2.8z" fill="#FFD23F" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`,
  bolt: `<path d="M18 3L7 17h8l-2 12 12-15h-8z" fill="#FFD23F" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>`,
  lock: `<rect x="7" y="14" width="18" height="13" rx="4" fill="#FFD23F" stroke="${INK}" stroke-width="2.3"/><path d="M11 14v-3.5a5 5 0 0 1 10 0V14" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`,
  gift: `<rect x="5" y="13" width="22" height="14" rx="3" fill="#FF5C8A" stroke="${INK}" stroke-width="2.3"/><rect x="3" y="9" width="26" height="5" rx="2" fill="#FFD23F" stroke="${INK}" stroke-width="2.3"/><rect x="14" y="9" width="4" height="18" fill="#FFD23F" stroke="${INK}" stroke-width="1.8"/>`
};

export function iconSvg(name, cls = 'ui-ico') {
  const inner = ICONS[name] || ICONS.star;
  return wrapSvg(inner, { cls });
}

export function hydrateIcons(root = document) {
  root.querySelectorAll('[data-ico]').forEach((el) => {
    const name = el.getAttribute('data-ico');
    const cls = el.getAttribute('data-ico-cls') || 'ui-ico';
    if (name) el.innerHTML = iconSvg(name, cls);
  });
}

const STAGE_ART = {
  'g1-math': `<path d="M16 4c-5.5 0-9.5 4.2-9.5 9.8 0 5.3 4.2 10.2 9.5 10.2s9.5-4.9 9.5-10.2C25.5 8.2 21.5 4 16 4z" fill="#FF5C8A" stroke="${INK}" stroke-width="2.4"/><ellipse cx="12.5" cy="10" rx="2.3" ry="3.8" fill="rgba(255,255,255,0.55)" transform="rotate(-18 12.5 10)"/><path d="M16 24l-2 3h4z" fill="#FF5C8A" stroke="${INK}" stroke-width="2"/><path d="M16 27c0 2-2 2.5-1 4" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,
  'g1-shapes': `<polygon points="16,4 27,10 27,22 16,28 5,22 5,10" fill="#4CC9F0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M5 10l11 6 11-6M16 16v12" fill="none" stroke="${INK}" stroke-width="2.2"/><circle cx="11.5" cy="18.5" r="1.7" fill="${INK}"/><circle cx="20.5" cy="18.5" r="1.7" fill="${INK}"/>`,
  'g1-arabic': `<rect x="4" y="4" width="24" height="24" rx="7" fill="#FFFDF5" stroke="${INK}" stroke-width="2.5"/><text x="16" y="22.5" text-anchor="middle" font-family="Baloo Bhaijaan 2, Tahoma" font-weight="800" font-size="19" fill="#2EC4B6">أ</text>`,
  'g1-english': `<circle cx="16" cy="18" r="9.5" fill="#FF595E" stroke="${INK}" stroke-width="2.4"/><path d="M16 8.5c0-3 1.5-4.5 3-5" fill="none" stroke="#6B4423" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="20" cy="8.5" rx="4.5" ry="2.5" fill="#6BD467" stroke="${INK}" stroke-width="2" transform="rotate(-22 20 8.5)"/>`,
  'g2-math': `<rect x="4" y="4" width="11" height="11" rx="3.5" fill="#FFD23F" stroke="${INK}" stroke-width="2.2"/><rect x="17" y="4" width="11" height="11" rx="3.5" fill="#4CC9F0" stroke="${INK}" stroke-width="2.2"/><rect x="4" y="17" width="11" height="11" rx="3.5" fill="#6BD467" stroke="${INK}" stroke-width="2.2"/><rect x="17" y="17" width="11" height="11" rx="3.5" fill="#FF7847" stroke="${INK}" stroke-width="2.2"/><path d="M9.5 7v5M7 9.5h5M20 9.5h5M7 22.5h5M20 20l5 5M25 20l-5 5" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`,
  'g2-multiply': `<path d="M16 3.5l3.7 7.6 8.3 1.2-6 5.8 1.4 8.2L16 22.4l-7.4 3.9 1.4-8.2-6-5.8 8.3-1.2z" fill="#FFD23F" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/><path d="M13 13l6 6M19 13l-6 6" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
  'g2-english': `<rect x="4" y="5" width="24" height="22" rx="7" fill="#FFFDF5" stroke="${INK}" stroke-width="2.4"/><text x="16" y="21" text-anchor="middle" font-family="Baloo Bhaijaan 2, Tahoma" font-weight="800" font-size="13" fill="#FF7847">ABC</text>`,
  'g3-math': `<path d="M16 3c5 4 7 10 7 16H9c0-6 2-12 7-16z" fill="#FFFDF5" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/><path d="M16 3c2.5 2.5 4 5.5 4.8 8H11.2c.8-2.5 2.3-5.5 4.8-8z" fill="#FF5C8A" stroke="${INK}" stroke-width="2"/><circle cx="16" cy="14" r="3" fill="#4CC9F0" stroke="${INK}" stroke-width="2"/><path d="M12 19l-3 5h5M20 19l3 5h-5" fill="#FF7847" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M14 23l2 6 2-6z" fill="#FFD23F" stroke="${INK}" stroke-width="1.8"/>`,
  'g3-science': `<ellipse cx="16" cy="16" rx="13" ry="4.5" fill="none" stroke="#FFD23F" stroke-width="3.6" transform="rotate(-20 16 16)"/><circle cx="16" cy="16" r="8" fill="#4CC9F0" stroke="${INK}" stroke-width="2.4"/><ellipse cx="16" cy="16" rx="13" ry="4.5" fill="none" stroke="${INK}" stroke-width="1.8" stroke-dasharray="18 22" transform="rotate(-20 16 16)"/>`,
  'g3-english': ICONS.trophy
};

export function stageIconSvg(stageId) {
  const inner = STAGE_ART[stageId] || ICONS.star;
  return wrapSvg(inner, { cls: 'stage-svg-ico' });
}

export function renderStarsSvg(earned = 0, total = 3, cls = 'star-svg') {
  let out = '';
  for (let i = 0; i < total; i += 1) {
    out += iconSvg(i < earned ? 'star' : 'starEmpty', cls);
  }
  return out;
}

export function renderShieldsSvg(count = 5, max = 5, cls = 'shield-svg') {
  let out = '';
  for (let i = 0; i < max; i += 1) {
    out += iconSvg(i < count ? 'shield' : 'shieldEmpty', cls);
  }
  return out;
}
