import QRCode from 'qrcode';
import { MAGIC_FLASHCARDS } from '../curriculum/flashcards.js';
import { playClick } from '../audio/sfx.js';

export function createFlashcardsModal(modalEl, { onOpenScanner } = {}) {
  let rendered = false;

  async function renderCards() {
    modalEl.innerHTML = `
      <div class="modal-card flashcards-modal-card" role="dialog" aria-modal="true" aria-label="الكروت السحرية للطباعة">
        <div class="modal-header no-print">
          <div class="modal-title-row">
            <span class="modal-icon">🃏</span>
            <h2>الكروت السحرية (A4)</h2>
          </div>
          <button class="modal-close-btn" type="button" data-close="true" aria-label="إغلاق">✖️</button>
        </div>

        <p class="cards-intro no-print">
          اطبع الصفحة دي (أو اعرضها على تابلت تاني)، وبعدين افتح الماسح ووجّه الكاميرا على أي كارت عشان يطلعلك مجسم 3D بيتحرك فوقه! ✨
        </p>

        <div class="cards-actions no-print">
          <button class="chunky-btn btn-yellow" type="button" id="print-cards-btn">🖨️ طباعة الكروت (A4)</button>
          <button class="chunky-btn btn-mint" type="button" id="open-scanner-from-modal-btn">📷 افتح الماسح الآن</button>
        </div>

        <div class="printable-cards-grid" id="printable-cards-grid"></div>
      </div>
    `;

    const grid = modalEl.querySelector('#printable-cards-grid');
    for (const card of MAGIC_FLASHCARDS) {
      let qrUrl = '';
      try {
        qrUrl = await QRCode.toDataURL(card.code, {
          width: 240,
          margin: 1,
          errorCorrectionLevel: 'M'
        });
      } catch {
        qrUrl = '';
      }

      const el = document.createElement('div');
      el.className = 'print-card';
      el.style.setProperty('--card-accent', card.accentColor);
      el.innerHTML = `
        <div class="print-card-top">
          <img class="print-card-art" src="${card.image}" alt="${card.nameAr}" />
          <div>
            <div class="print-card-ar">${card.nameAr}</div>
            <div class="print-card-en" dir="ltr">${card.nameEn}</div>
          </div>
        </div>
        ${qrUrl ? `<img class="print-card-qr" src="${qrUrl}" alt="QR ${card.nameEn}" />` : ''}
        <div class="print-card-code" dir="ltr">${card.code}</div>
      `;
      grid.appendChild(el);
    }

    modalEl.querySelector('[data-close="true"]')?.addEventListener('click', () => {
      playClick();
      close();
    });

    modalEl.querySelector('#print-cards-btn')?.addEventListener('click', () => {
      playClick();
      document.body.classList.add('printing-cards');
      window.print();
      setTimeout(() => document.body.classList.remove('printing-cards'), 600);
    });

    modalEl.querySelector('#open-scanner-from-modal-btn')?.addEventListener('click', () => {
      playClick();
      close();
      onOpenScanner?.();
    });

    rendered = true;
  }

  async function open() {
    modalEl.classList.remove('hidden');
    if (!rendered) {
      await renderCards();
    }
  }

  function close() {
    modalEl.classList.add('hidden');
  }

  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) close();
  });

  return { open, close };
}
