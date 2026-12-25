function getHatSvg(hatId) {
  switch (hatId) {
    case 'hat-crown':
      return `<g transform="translate(22,2)"><polygon points="6,26 10,6 22,18 32,2 42,18 54,6 58,26" fill="#ffd43b" stroke="#e6a900" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="18" r="3" fill="#ff6b6b"/><circle cx="18" cy="21" r="2.2" fill="#22b8cf"/><circle cx="46" cy="21" r="2.2" fill="#22b8cf"/></g>`;
    case 'hat-wizard':
      return `<g transform="translate(16,-2)"><ellipse cx="38" cy="28" rx="28" ry="6" fill="#5f3dc4"/><polygon points="18,28 40,2 56,28" fill="#845ef7" stroke="#5f3dc4" stroke-width="2"/><text x="34" y="21" font-size="11" fill="#ffd43b">★</text></g>`;
    case 'hat-glasses':
      return `<g><rect x="24" y="42" width="22" height="14" rx="5" fill="#1e293b" stroke="#ffd43b" stroke-width="2"/><rect x="54" y="42" width="22" height="14" rx="5" fill="#1e293b" stroke="#ffd43b" stroke-width="2"/><line x1="46" y1="48" x2="54" y2="48" stroke="#ffd43b" stroke-width="3"/><line x1="27" y1="46" x2="34" y2="52" stroke="rgba(255,255,255,0.45)" stroke-width="2"/><line x1="57" y1="46" x2="64" y2="52" stroke="rgba(255,255,255,0.45)" stroke-width="2"/></g>`;
    case 'hat-headphones':
      return `<g><path d="M18,52 C18,20 82,20 82,52" fill="none" stroke="#ff6b6b" stroke-width="6" stroke-linecap="round"/><rect x="12" y="44" width="12" height="22" rx="6" fill="#ffd43b" stroke="#e6a900" stroke-width="2"/><rect x="76" y="44" width="12" height="22" rx="6" fill="#ffd43b" stroke="#e6a900" stroke-width="2"/></g>`;
    default:
      return `<g><line x1="50" y1="16" x2="50" y2="28" stroke="#0c8599" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="12" r="6" fill="#ffd43b" stroke="#e6a900" stroke-width="2"/></g>`;
  }
}

function getEyesSvg(mood) {
  if (mood === 'happy' || mood === 'celebrate') {
    return `<path d="M31,50 Q37,43 43,50" fill="none" stroke="#22b8cf" stroke-width="4" stroke-linecap="round"/><path d="M57,50 Q63,43 69,50" fill="none" stroke="#22b8cf" stroke-width="4" stroke-linecap="round"/>`;
  }
  if (mood === 'thinking') {
    return `<circle cx="37" cy="48" r="5" fill="#ffd43b"/><circle cx="63" cy="48" r="5" fill="#ffd43b"/>`;
  }
  return `<circle cx="37" cy="49" r="5.5" fill="#66d9e8"/><circle cx="63" cy="49" r="5.5" fill="#66d9e8"/><circle cx="35.5" cy="47.5" r="2" fill="#fff"/><circle cx="61.5" cy="47.5" r="2" fill="#fff"/>`;
}

function getMouthSvg(mood) {
  if (mood === 'celebrate') {
    return `<path d="M39,60 Q50,74 61,60 Z" fill="#51cf66"/>`;
  }
  if (mood === 'happy') {
    return `<path d="M40,61 Q50,70 60,61" fill="none" stroke="#51cf66" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  if (mood === 'thinking') {
    return `<path d="M43,64 Q50,60 57,64" fill="none" stroke="#ffd43b" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  return `<path d="M43,61 Q50,66 57,61" fill="none" stroke="#a5f3fc" stroke-width="3.2" stroke-linecap="round"/>`;
}

export function renderMascotSvg(hatId = 'hat-none', mood = 'idle') {
  const hatBehind = hatId === 'hat-glasses' ? '' : getHatSvg(hatId);
  const hatFront = hatId === 'hat-glasses' ? getHatSvg(hatId) : '';
  return `
    <svg viewBox="0 0 100 100" class="mascot-svg mood-${mood}" aria-hidden="true">
      <rect x="20" y="26" width="60" height="52" rx="18" fill="#ffffff" stroke="#22b8cf" stroke-width="4.5"/>
      <rect x="28" y="34" width="44" height="36" rx="12" fill="#1e293b"/>
      <circle cx="29" cy="56" r="4" fill="#ff8787" opacity="0.55"/>
      <circle cx="71" cy="56" r="4" fill="#ff8787" opacity="0.55"/>
      ${getEyesSvg(mood)}
      ${getMouthSvg(mood)}
      ${hatFront}
      ${hatBehind}
      <rect x="34" y="80" width="32" height="14" rx="7" fill="#22b8cf"/>
      <circle cx="50" cy="87" r="3.5" fill="#ffd43b"/>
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
