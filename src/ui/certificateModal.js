import {
  getActiveProfile,
  updateActiveProfile,
  getTotalStars,
  getDailyQuestStatus
} from '../state/store.js';
import { playClick, playCoin } from '../audio/sfx.js';
import { trackSpecialEvent } from '../state/telemetry.js';

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawStar(ctx, cx, cy, outerR, innerR, fillColor) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#26213D';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

export function createCertificateModal(modalEl, { onProfileUpdated } = {}) {
  let cachedImages = null;
  let lastMeta = { stageTitleAr: 'مغامرة الكاميرا الذكية', stars: 3, isBoss: false };

  async function ensureAssets() {
    if (cachedImages) return cachedImages;
    const [icon, mascot, chest] = await Promise.all([
      loadImage('./assets/img/app-icon-192.png'),
      loadImage('./assets/img/mascot-happy.png'),
      loadImage('./assets/img/treasure-open.png')
    ]);
    cachedImages = { icon, mascot, chest };
    return cachedImages;
  }

  async function drawCertificate() {
    const canvas = modalEl.querySelector('#cert-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
      await document.fonts?.ready;
    } catch {
      // Ignore
    }
    const assets = await ensureAssets();
    const profile = getActiveProfile();
    const totalStars = getTotalStars();
    const { streakDays } = getDailyQuestStatus();
    const W = 1080;
    const H = 1350;

    // Outer sunlit sky gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#7ed3ff');
    bg.addColorStop(0.55, '#d8f3ff');
    bg.addColorStop(1, '#fff3c4');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle polka texture
    ctx.fillStyle = 'rgba(38, 33, 61, 0.045)';
    for (let y = 30; y < H; y += 54) {
      for (let x = 30; x < W; x += 54) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Cream inner certificate card
    ctx.save();
    drawRoundedRect(ctx, 56, 62, W - 112, H - 124, 54);
    ctx.fillStyle = '#fffdf5';
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#26213D';
    ctx.stroke();

    // Dashed inner gold frame
    drawRoundedRect(ctx, 88, 94, W - 176, H - 188, 38);
    ctx.lineWidth = 6;
    ctx.setLineDash([18, 12]);
    ctx.strokeStyle = '#f4b900';
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Top app icon
    if (assets.icon) {
      ctx.save();
      drawRoundedRect(ctx, W / 2 - 74, 120, 148, 148, 34);
      ctx.clip();
      ctx.drawImage(assets.icon, W / 2 - 74, 120, 148, 148);
      ctx.restore();
      ctx.save();
      drawRoundedRect(ctx, W / 2 - 74, 120, 148, 148, 34);
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#26213D';
      ctx.stroke();
      ctx.restore();
    }

    // Golden title ribbon
    ctx.save();
    drawRoundedRect(ctx, 130, 302, W - 260, 108, 34);
    ctx.fillStyle = '#ffd23f';
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#26213D';
    ctx.stroke();
    ctx.restore();

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#26213D';
    ctx.font = '800 62px "Baloo Bhaijaan 2", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText('شهادة تفوّق الأبطال', W / 2, 358);

    // Subtitle
    ctx.fillStyle = '#564f70';
    ctx.font = '700 40px "Baloo Bhaijaan 2", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText('تُمنح بكل فخر إلى البطل:', W / 2, 472);

    // Child name pill
    ctx.save();
    drawRoundedRect(ctx, 160, 518, W - 320, 122, 34);
    ctx.fillStyle = '#e7f5ff';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#3a86ff';
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#1847a6';
    ctx.font = '800 72px "Baloo Bhaijaan 2", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(profile.name, W / 2, 582);

    // Achievement line
    const achieveLine = lastMeta.isBoss
      ? 'هزم وحش الأرقام بجدارة وشجاعة!'
      : `أتمّ بنجاح: ${lastMeta.stageTitleAr}`;
    ctx.fillStyle = '#26213D';
    ctx.font = '800 44px "Baloo Bhaijaan 2", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(achieveLine, W / 2, 704);

    // 3 big stars
    const earned = Math.max(1, Math.min(3, Number(lastMeta.stars) || 3));
    drawStar(ctx, W / 2 - 140, 804, 58, 28, earned >= 1 ? '#ffd23f' : '#e2e8f0');
    drawStar(ctx, W / 2, 782, 70, 34, earned >= 2 ? '#ffd23f' : '#e2e8f0');
    drawStar(ctx, W / 2 + 140, 804, 58, 28, earned >= 3 ? '#ffd23f' : '#e2e8f0');

    // Stats pills
    const pillY = 898;
    ctx.save();
    drawRoundedRect(ctx, 150, pillY, 360, 78, 26);
    ctx.fillStyle = '#fff3bf';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#26213D';
    ctx.stroke();

    drawRoundedRect(ctx, 570, pillY, 360, 78, 26);
    ctx.fillStyle = '#ffe8cc';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#26213D';
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#26213D';
    ctx.font = '800 36px "Baloo Bhaijaan 2", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(`النجوم: ${totalStars} ⭐`, 330, pillY + 41);
    ctx.fillText(`الحماس: ${Math.max(1, streakDays)} يوم 🔥`, 750, pillY + 41);

    // Mascot + Open Treasure Chest (cleanly above footer)
    if (assets.mascot) {
      ctx.drawImage(assets.mascot, 150, 990, 155, 155);
    }
    if (assets.chest) {
      ctx.drawImage(assets.chest, W - 305, 990, 155, 155);
    }

    // Bottom brand footer
    ctx.direction = 'rtl';
    ctx.fillStyle = '#564f70';
    ctx.font = '800 32px "Baloo Bhaijaan 2", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText('مغامرة الكاميرا الذكية • دروس عمرو ومليكة', W / 2, 1188);

    ctx.direction = 'ltr';
    ctx.fillStyle = '#1b998b';
    ctx.font = '700 26px "Baloo Bhaijaan 2", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText('amr-malika.web.app', W / 2, 1232);
  }

  function downloadCanvas(canvas, childName) {
    const safeFile = String(childName || 'hero').replace(/[^\w\u0600-\u06FF-]+/g, '-');
    const a = document.createElement('a');
    a.download = `shahada-${safeFile}.png`;
    a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function render() {
    const active = getActiveProfile();
    modalEl.innerHTML = `
      <div class="modal-card cert-modal-card" role="dialog" aria-modal="true" aria-label="شهادة البطل">
        <div class="modal-header">
          <div class="modal-title-row">
            <span class="modal-icon">🏅</span>
            <h2>شهادة البطل</h2>
          </div>
          <button class="modal-close-btn" type="button" data-close="true" aria-label="إغلاق">✖️</button>
        </div>

        <div class="cert-name-row">
          <input id="cert-name-input" class="profile-input" type="text" maxlength="16" value="${active.name}" placeholder="اسم الطفل" />
          <button id="cert-update-name-btn" class="mini-chunky btn-teal" type="button">تحديث الاسم</button>
        </div>

        <div class="cert-canvas-wrap">
          <canvas id="cert-canvas" width="1080" height="1350"></canvas>
        </div>

        <p id="cert-status" class="cert-status hidden"></p>

        <div class="cert-actions">
          <button id="cert-download-btn" class="chunky-btn btn-yellow" type="button">📥 حفظ الشهادة (PNG)</button>
          <button id="cert-share-btn" class="chunky-btn btn-mint" type="button">📤 مشاركة الشهادة</button>
        </div>
      </div>
    `;

    modalEl.querySelector('[data-close="true"]')?.addEventListener('click', () => {
      playClick();
      close();
    });

    const inputEl = modalEl.querySelector('#cert-name-input');
    const statusEl = modalEl.querySelector('#cert-status');
    const showStatus = (msg) => {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.classList.remove('hidden');
    };

    modalEl.querySelector('#cert-update-name-btn')?.addEventListener('click', () => {
      playClick();
      updateActiveProfile(inputEl?.value);
      onProfileUpdated?.();
      drawCertificate();
      showStatus('تم تحديث الاسم في الشهادة! ✨');
    });

    modalEl.querySelector('#cert-download-btn')?.addEventListener('click', () => {
      const canvas = modalEl.querySelector('#cert-canvas');
      if (!canvas) return;
      playCoin();
      downloadCanvas(canvas, getActiveProfile().name);
      trackSpecialEvent('cert_export');
      showStatus('تم حفظ الشهادة على جهازك! 🎉');
    });

    modalEl.querySelector('#cert-share-btn')?.addEventListener('click', async () => {
      const canvas = modalEl.querySelector('#cert-canvas');
      if (!canvas) return;
      playCoin();
      const childName = getActiveProfile().name;
      try {
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (blob && navigator.share) {
          const file = new File([blob], 'kids-ar-certificate.png', { type: 'image/png' });
          if (!navigator.canShare || navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: 'شهادة بطل مغامرة الكاميرا الذكية',
              text: `شاهدوا شهادة البطل ${childName} في لعبة مغامرة الكاميرا الذكية! 🌟`
            });
            trackSpecialEvent('cert_export');
            showStatus('تمت مشاركة الشهادة بنجاح! 🎉');
            return;
          }
        }
      } catch {
        // User cancelled or share unsupported — fall back to download
      }
      downloadCanvas(canvas, childName);
      showStatus('تم حفظ الصورة عشان تشاركها بسهولة على واتساب أو فيسبوك! 🎉');
    });

    await drawCertificate();
  }

  function open(meta = {}) {
    lastMeta = {
      stageTitleAr: meta.stageTitleAr || 'مغامرة الكاميرا الذكية',
      stars: meta.stars ?? 3,
      isBoss: Boolean(meta.isBoss)
    };
    modalEl.classList.remove('hidden');
    render();
  }

  function close() {
    modalEl.classList.add('hidden');
  }

  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) close();
  });

  return { open, close };
}
