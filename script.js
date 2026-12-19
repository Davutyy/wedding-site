// v2.0 - Orijinal Gecikmeli Animasyonlar, Canvas 3D Perspektif Gölge ve Form Doğrulama
document.addEventListener('DOMContentLoaded', () => {
  // 1. Yumuşak Kaydırma (Smooth Scroll)
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // 2. Mobil Menü Modalı
  const mobileModal = document.getElementById('mobile-modal');
  const openMenuBtn = document.getElementById('open-mobile-menu');
  const closeMenuBtn = document.getElementById('close-mobile-menu');

  const toggleModal = (open) => {
    if (!mobileModal) return;
    mobileModal.classList.toggle('is-open', open);
    mobileModal.setAttribute('aria-hidden', String(!open));
  };

  openMenuBtn?.addEventListener('click', () => toggleModal(true));
  closeMenuBtn?.addEventListener('click', () => toggleModal(false));
  document.querySelectorAll('.mobile-nav-link').forEach((a) => {
    a.addEventListener('click', () => toggleModal(false));
  });

  // 3. Orijinal Sitedeki Birebir Gecikmeli Görünme Sistemi (appear)
  const appearObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = Number(el.dataset.delay || 0);
        el.style.transitionDelay = `${delay}ms`;
        requestAnimationFrame(() => el.classList.add('is-visible'));
        obs.unobserve(el);
      });
    },
    { threshold: 0.08 }
  );

  document.querySelectorAll('.appear-item').forEach((el) => {
    appearObserver.observe(el);
  });

  // 4. Dosya Seçimi Etiket Güncelleme
  const fileInput = document.getElementById('f-photo');
  const fileLabelText = document.getElementById('file-label-text');
  fileInput?.addEventListener('change', () => {
    if (fileInput.files && fileInput.files.length > 0) {
      fileLabelText.textContent = fileInput.files[0].name;
    } else {
      fileLabelText.textContent = 'ファイルを選択';
    }
  });

  // 5. RSVP Form Doğrulama
  const rsvpForm = document.getElementById('rsvp-form');
  const feedbackEl = document.getElementById('form-feedback');

  rsvpForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    feedbackEl.className = 'form-feedback';

    if (!rsvpForm.checkValidity()) {
      feedbackEl.textContent = '必須項目（出席の可否・招待元・お名前・ふりがな・メールアドレス・性別・備考）をすべてご入力ください。';
      feedbackEl.classList.add('is-error');
      return;
    }

    const sei = rsvpForm.querySelector('#f-sei').value.trim();
    const mei = rsvpForm.querySelector('#f-mei').value.trim();
    feedbackEl.textContent = `${sei} ${mei} 様、ご回答ありがとうございます。送信が完了しました。`;
    feedbackEl.classList.add('is-success');
    rsvpForm.reset();
    if (fileLabelText) fileLabelText.textContent = 'ファイルを選択';
  });

  // 6. Bride & Groom Bölümü İçin Orijinal Canvas 3D Perspektif Gölge Efekti
  initPerspectiveShadows();
});

function initPerspectiveShadows() {
  const SECTIONS = [
    {
      sectionId: 'yuri-shadow-section',
      photoIds: ['yuri-photo-1', 'yuri-photo-2', 'yuri-photo-3', 'yuri-photo-4']
    },
    {
      sectionId: 'tomoro-shadow-section',
      photoIds: ['tomoro-photo-1', 'tomoro-photo-2', 'tomoro-photo-3', 'tomoro-photo-4']
    }
  ];

  const FACE_COLOR = '#EDEDED';
  const states = [];

  SECTIONS.forEach((cfg) => {
    const section = document.getElementById(cfg.sectionId);
    if (!section) return;
    const photos = cfg.photoIds.map((id) => document.getElementById(id)).filter(Boolean);
    if (photos.length !== 4) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'perspective-canvas-overlay';
    canvas.setAttribute('aria-hidden', 'true');
    section.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    states.push({ section, photos, canvas, ctx });
  });

  if (!states.length) return;

  const drawFace = (ctx, pts) => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.fillStyle = FACE_COLOR;
    ctx.fill();
  };

  const renderAll = () => {
    const vh = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    states.forEach((st) => {
      const sRect = st.section.getBoundingClientRect();
      const w = st.section.clientWidth;
      const h = st.section.clientHeight;
      if (w <= 0 || h <= 0) return;

      if (st.canvas.width !== Math.round(w * dpr) || st.canvas.height !== Math.round(h * dpr)) {
        st.canvas.width = Math.round(w * dpr);
        st.canvas.height = Math.round(h * dpr);
      }

      const ctx = st.ctx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const vpX = w * 0.5;
      const baseY = h * 0.5;
      const vpY = Math.max(0, Math.min(h, baseY + (vh / 2 - sRect.top - baseY) * 0.18 + 60));

      const rects = st.photos.map((p) => {
        const r = p.getBoundingClientRect();
        return {
          left: r.left - sRect.left,
          top: r.top - sRect.top,
          right: r.right - sRect.left,
          bottom: r.bottom - sRect.top,
          width: r.width,
          height: r.height,
          cx: r.left - sRect.left + r.width / 2,
          cy: r.top - sRect.top + r.height / 2
        };
      });

      rects.forEach((r) => {
        const dist = Math.hypot(vpX - r.cx, vpY - r.cy);
        if (dist < 1) return;
        const ratio = Math.min(Math.max(0, dist - 52), 520) / dist;

        const proj = (x, y) => ({
          x: x + (vpX - x) * ratio,
          y: y + (vpY - y) * ratio
        });

        const tl = { x: r.left, y: r.top };
        const tr = { x: r.right, y: r.top };
        const br = { x: r.right, y: r.bottom };
        const bl = { x: r.left, y: r.bottom };

        const ptl = proj(tl.x, tl.y);
        const ptr = proj(tr.x, tr.y);
        const pbr = proj(br.x, br.y);
        const pbl = proj(bl.x, bl.y);

        if (r.cx < vpX) drawFace(ctx, [tr, br, pbr, ptr]);
        else drawFace(ctx, [tl, bl, pbl, ptl]);

        if (r.cy < vpY) drawFace(ctx, [bl, br, pbr, pbl]);
        else drawFace(ctx, [tl, tr, ptr, ptl]);
      });

      rects.forEach((r) => ctx.clearRect(r.left, r.top, r.width, r.height));
    });
  };

  let ticking = false;
  const onScrollOrResize = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      renderAll();
      ticking = false;
    });
  };

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize, { passive: true });
  window.addEventListener('load', renderAll);
  renderAll();
}