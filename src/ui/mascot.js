const INK = '#26213D';

// Flip to true once custom PNGs are placed in public/assets/img/mascot-*.png
const USE_CUSTOM_MASCOT_PNG = false;

function getHatSvg(hatId) {
  switch (hatId) {
    case 'hat-crown':
      return `<g transform="translate(22,2)"><polygon points="6,26 10,6 22,18 32,2 42,18 54,6 58,26" fill="#FFD23F" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="18" r="3" fill="#FF5C8A"/><circle cx="18" cy="21" r="2.2" fill="#2EC4B6"/><circle cx="46" cy="21" r="2.2" fill="#2EC4B6"/></g>`;
    case 'hat-wizard':
      return `<g transform="translate(16,-2)"><ellipse cx="38" cy="28" rx="28" ry="6" fill="#3A86FF" stroke="${INK}" stroke-width="2.6"/><polygon points="18,28 40,2 56,28" fill="#4CC9F0" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M36 12l1.6 3.2 3.5.5-2.5 2.4.6 3.4-3.2-1.7-3.2 1.7.6-3.4-2.5-2.4 3.5-.5z" fill="#FFD23F"/></g>`;
    case 'hat-glasses':
      return `<g><rect x="24" y="42" width="22" height="14" rx="5" fill="#26213D" stroke="#FFD23F" stroke-width="2.5"/><rect x="54" y="42" width="22" height="14" rx="5" fill="#26213D" stroke="#FFD23F" stroke-width="2.5"/><line x1="46" y1="48" x2="54" y2="48" stroke="#FFD23F" stroke-width="3"/><line x1="27" y1="46" x2="34" y2="52" stroke="rgba(255,255,255,0.45)" stroke-width="2"/></g>`;
    case 'hat-headphones':
      return `<g><path d="M18,52 C18,20 82,20 82,52" fill="none" stroke="#FF7847" stroke-width="7" stroke-linecap="round"/><path d="M18,52 C18,20 82,20 82,52" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><rect x="11" y="44" width="13" height="22" rx="6" fill="#FFD23F" stroke="${INK}" stroke-width="2.8"/><rect x="76" y="44" width="13" height="22" rx="6" fill="#FFD23F" stroke="${INK}" stroke-width="2.8"/></g>`;
    default:
      return `<g><line x1="50" y1="16" x2="50" y2="27" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="12" r="6.5" fill="#FFD23F" stroke="${INK}" stroke-width="2.8"/></g>`;
  }
}

function getEyesSvg(mood) {
  if (mood === 'happy' || mood === 'celebrate') {
    return `<path d="M31,50 Q37,43 43,50" fill="none" stroke="#4CC9F0" stroke-width="4.2" stroke-linecap="round"/><path d="M57,50 Q63,43 69,50" fill="none" stroke="#4CC9F0" stroke-width="4.2" stroke-linecap="round"/>`;
  }
  if (mood === 'thinking') {
    return `<circle cx="37" cy="48" r="5" fill="#FFD23F"/><circle cx="63" cy="48" r="5" fill="#FFD23F"/>`;
  }
  return `<circle cx="37" cy="49" r="5.5" fill="#4CC9F0"/><circle cx="63" cy="49" r="5.5" fill="#4CC9F0"/><circle cx="35.5" cy="47.5" r="2.1" fill="#FFFDF5"/><circle cx="61.5" cy="47.5" r="2.1" fill="#FFFDF5"/>`;
}

function getMouthSvg(mood) {
  if (mood === 'celebrate') {
    return `<path d="M39,60 Q50,74 61,60 Z" fill="#6BD467"/>`;
  }
  if (mood === 'happy') {
    return `<path d="M40,61 Q50,70 60,61" fill="none" stroke="#6BD467" stroke-width="3.8" stroke-linecap="round"/>`;
  }
  if (mood === 'thinking') {
    return `<path d="M43,64 Q50,60 57,64" fill="none" stroke="#FFD23F" stroke-width="3.6" stroke-linecap="round"/>`;
  }
  return `<path d="M43,61 Q50,66 57,61" fill="none" stroke="#7ED3FF" stroke-width="3.4" stroke-linecap="round"/>`;
}

export function renderMascotSvg(hatId = 'hat-none', mood = 'idle') {
  if (USE_CUSTOM_MASCOT_PNG) {
    const file = mood === 'happy' || mood === 'celebrate' ? 'mascot-happy.png' : mood === 'thinking' ? 'mascot-thinking.png' : 'mascot-idle.png';
    return `<img src="./assets/img/${file}" class="mascot-svg mood-${mood}" alt="بندق" />`;
  }
  const hatBehind = hatId === 'hat-glasses' ? '' : getHatSvg(hatId);
  const hatFront = hatId === 'hat-glasses' ? getHatSvg(hatId) : '';
  return `
    <svg viewBox="0 0 100 100" class="mascot-svg mood-${mood}" aria-hidden="true">
      <rect x="20" y="26" width="60" height="52" rx="18" fill="#FFFDF5" stroke="${INK}" stroke-width="4.5"/>
      <rect x="28" y="34" width="44" height="36" rx="12" fill="${INK}"/>
      <circle cx="29" cy="56" r="4.5" fill="#FF7847" opacity="0.6"/>
      <circle cx="71" cy="56" r="4.5" fill="#FF7847" opacity="0.6"/>
      ${getEyesSvg(mood)}
      ${getMouthSvg(mood)}
      ${hatFront}
      ${hatBehind}
      <rect x="33" y="79" width="34" height="15" rx="7.5" fill="#4CC9F0" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="50" cy="86.5" r="3.6" fill="#FFD23F" stroke="${INK}" stroke-width="1.8"/>
    </svg>
  `;
}

export function createMascotWidget(containerEl) {
  let currentHat = 'hat-none';
  let currentMood = 'idle';
  let currentMessage = '';

  function paint() {
    if (!containerEl) return;
    containerEl.innerHTML = `
      <div class="mascot-wrap">
        ${currentMessage ? `<div class="mascot-bubble">${currentMessage}</div>` : ''}
        <div class="mascot-avatar">${renderMascotSvg(currentHat, currentMood)}</div>
      </div>
    `;
  }

  return {
    setHat(hatId) {
      currentHat = hatId || 'hat-none';
      paint();
    },
    setMood(mood, message = '') {
      currentMood = mood || 'idle';
      currentMessage = message;
      paint();
    },
    clearMessage() {
      currentMessage = '';
      paint();
    }
  };
}
