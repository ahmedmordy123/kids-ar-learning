import { SHOP_CATALOG, getState, getCoins, buyOrEquipItem } from '../state/store.js';
import { renderMascotSvg } from './mascot.js';
import { playClick, playCoin, playWrong } from '../audio/sfx.js';

const CATEGORY_LABELS = [
  { key: 'hat', title: '🎩 قبعات بندق' },
  { key: 'blaster', title: '🚀 أشكال مدفع النجوم' },
  { key: 'balloon', title: '🎈 أشكال البالونات' }
];

export function createShopModal(modalEl, { onChange } = {}) {
  function render() {
    const state = getState();
    const coins = getCoins();

    const sectionsHtml = CATEGORY_LABELS.map((cat) => {
      const items = SHOP_CATALOG.filter((item) => item.category === cat.key);
      const cardsHtml = items
        .map((item) => {
          const unlocked = state.unlockedItems.includes(item.id);
          const equipped = state.equipped[item.category] === item.id;
          let btnLabel = `اشتري 🪙 ${item.price}`;
          let btnClass = 'shop-buy-btn';
          if (equipped) {
            btnLabel = 'مُفعَّل ✅';
            btnClass = 'shop-buy-btn equipped';
          } else if (unlocked) {
            btnLabel = 'استخدم';
            btnClass = 'shop-buy-btn use';
          } else if (coins < item.price) {
            btnClass = 'shop-buy-btn locked';
          }

          return `
            <div class="shop-item-card${equipped ? ' is-equipped' : ''}">
              <div class="shop-item-icon">${item.icon}</div>
              <div class="shop-item-name">${item.labelAr}</div>
              <button class="${btnClass}" type="button" data-item-id="${item.id}">${btnLabel}</button>
            </div>
          `;
        })
        .join('');

      return `
        <div class="shop-section">
          <h3 class="shop-section-title">${cat.title}</h3>
          <div class="shop-items-grid">${cardsHtml}</div>
        </div>
      `;
    }).join('');

    modalEl.innerHTML = `
      <div class="modal-card shop-card" role="dialog" aria-modal="true" aria-label="متجر النجوم">
        <div class="modal-header">
          <div class="modal-title-row">
            <span class="modal-icon">🛍️</span>
            <h2>متجر النجوم</h2>
          </div>
          <div class="coins-pill">🪙 <span>${coins}</span></div>
          <button class="modal-close-btn" type="button" data-close="true" aria-label="إغلاق">✖️</button>
        </div>

        <div class="shop-mascot-preview">
          ${renderMascotSvg(state.equipped.hat, 'happy')}
          <div>
            <strong>بندق جاهز يتشيك!</strong>
            <p>اجمع عملات النجوم من الإجابات الصح وافتح جوائز جديدة!</p>
          </div>
        </div>

        <div class="shop-scroll">${sectionsHtml}</div>
      </div>
    `;

    modalEl.querySelector('[data-close="true"]')?.addEventListener('click', () => {
      playClick();
      close();
    });

    modalEl.querySelectorAll('[data-item-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = buyOrEquipItem(btn.dataset.itemId);
        if (res.ok) {
          if (res.action === 'bought') playCoin();
          else playClick();
          render();
          onChange?.(res);
        } else {
          playWrong();
        }
      });
    });
  }

  function open() {
    render();
    modalEl.classList.remove('hidden');
  }

  function close() {
    modalEl.classList.add('hidden');
  }

  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) close();
  });

  return { open, close, render };
}
