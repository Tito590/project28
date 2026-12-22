(() => {
  const STORAGE_KEY = 'p28_cms_data';
  const AUTH_KEY = 'p28_cms_auth';
  let cmsData = null;

  const loginGate = document.getElementById('cms-login-gate');
  const appOuter = document.getElementById('cms-app-outer');
  const loginForm = document.getElementById('cms-login-form');
  const loginError = document.getElementById('login-error');
  const loginPass = document.getElementById('login-pass');
  const togglePassBtn = document.getElementById('btn-toggle-pass');
  const logoutBtn = document.getElementById('cms-logout-btn');

  function setAuthenticated(authed) {
    if (loginGate) loginGate.hidden = authed;
    if (appOuter) appOuter.hidden = !authed;
    if (authed) {
      window.sessionStorage.setItem(AUTH_KEY, '1');
      if (!cmsData) loadInitialData();
    } else {
      window.sessionStorage.removeItem(AUTH_KEY);
    }
  }

  if (togglePassBtn && loginPass) {
    togglePassBtn.addEventListener('click', () => {
      const show = loginPass.type === 'password';
      loginPass.type = show ? 'text' : 'password';
      togglePassBtn.textContent = show ? 'Tutup' : 'Lihat';
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (loginError) loginError.hidden = true;
      loginPass.value = '';
      setAuthenticated(true);
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      setAuthenticated(false);
    });
  }
  let activeArticleSlug = null;
  let activeRentalId = null;
  let activeLayananSlug = null;
  let activePinId = null;
  let savedSelectionRange = null;

  const toastEl = document.getElementById('cms-toast');
  const rteEditor = document.getElementById('art-rich-editor');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-show'), 2600);
  }

  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'item';
  }

  function escapeHtml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function escapeAttr(s) {
    return escapeHtml(s).replace(/"/g, '&quot;');
  }

  // Interactive Grid Cropper Modal (3x3 Rule-of-Thirds Grid locked to target standard dimensions)
  const cropModal = document.getElementById('cms-crop-modal');
  const cropFrame = document.getElementById('crop-frame');
  const cropImg = document.getElementById('crop-img');
  const cropZoom = document.getElementById('crop-zoom');
  const cropZoomVal = document.getElementById('crop-zoom-val');
  const cropSub = document.getElementById('crop-modal-sub');
  const cropApplyBtn = document.getElementById('crop-apply-btn');
  const cropCancelBtn = document.getElementById('crop-cancel-btn');

  let cropState = { w: 1280, h: 720, scale: 1, baseScale: 1, offX: 0, offY: 0, dragging: false, sx: 0, sy: 0, resolver: null };

  function updateCropTransform() {
    const s = cropState.baseScale * cropState.scale;
    cropImg.style.transform = `translate(calc(-50% + ${cropState.offX}px), calc(-50% + ${cropState.offY}px)) scale(${s})`;
    if (cropZoomVal) cropZoomVal.textContent = `${Math.round(cropState.scale * 100)}%`;
  }

  function openCropModalForFile(file, targetW = 1280, targetH = 720, label = '') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file'));
      reader.onload = () => {
        cropImg.onload = () => {
          const maxBoxW = Math.min(440, window.innerWidth - 96);
          const ratio = targetW / targetH;
          let frameW = maxBoxW;
          let frameH = frameW / ratio;
          if (frameH > 320) {
            frameH = 320;
            frameW = frameH * ratio;
          }
          cropFrame.style.width = `${Math.round(frameW)}px`;
          cropFrame.style.height = `${Math.round(frameH)}px`;

          const baseScale = Math.max(frameW / cropImg.naturalWidth, frameH / cropImg.naturalHeight);
          cropState = {
            w: targetW,
            h: targetH,
            frameW,
            frameH,
            scale: 1,
            baseScale,
            offX: 0,
            offY: 0,
            dragging: false,
            sx: 0,
            sy: 0,
            resolver: resolve
          };
          cropZoom.value = '1';
          if (cropSub) cropSub.textContent = `Ukuran standar: ${targetW}×${targetH} px · Geser & atur zoom di dalam grid 3×3.`;
          updateCropTransform();
          cropModal.hidden = false;
        };
        cropImg.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  if (cropFrame) {
    cropFrame.addEventListener('pointerdown', (e) => {
      cropState.dragging = true;
      cropState.sx = e.clientX - cropState.offX;
      cropState.sy = e.clientY - cropState.offY;
    });
    window.addEventListener('pointermove', (e) => {
      if (!cropState.dragging) return;
      cropState.offX = e.clientX - cropState.sx;
      cropState.offY = e.clientY - cropState.sy;
      updateCropTransform();
    });
    window.addEventListener('pointerup', () => { cropState.dragging = false; });
  }

  if (cropZoom) {
    cropZoom.addEventListener('input', () => {
      cropState.scale = Number.parseFloat(cropZoom.value) || 1;
      updateCropTransform();
    });
  }

  if (cropCancelBtn) {
    cropCancelBtn.addEventListener('click', () => {
      cropModal.hidden = true;
      cropState.resolver = null;
    });
  }

  if (cropApplyBtn) {
    cropApplyBtn.addEventListener('click', () => {
      const canvas = document.createElement('canvas');
      canvas.width = cropState.w;
      canvas.height = cropState.h;
      const ctx = canvas.getContext('2d');
      const s = cropState.baseScale * cropState.scale;
      const scaleToOut = cropState.w / cropState.frameW;
      const drawW = cropImg.naturalWidth * s * scaleToOut;
      const drawH = cropImg.naturalHeight * s * scaleToOut;
      const drawX = cropState.w / 2 + cropState.offX * scaleToOut - drawW / 2;
      const drawY = cropState.h / 2 + cropState.offY * scaleToOut - drawH / 2;
      ctx.drawImage(cropImg, drawX, drawY, drawW, drawH);
      const out = canvas.toDataURL('image/webp', 0.86);
      const done = cropState.resolver;
      cropModal.hidden = true;
      cropState.resolver = null;
      if (done) done(out);
    });
  }

  function fileToWebpDataUrl(file, maxWidth = 1000, quality = 0.84) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('File gambar tidak valid'));
        img.onload = () => {
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/webp', quality));
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  function sectionsToHtml(art) {
    if (art.contentHtml && art.contentHtml.trim()) return art.contentHtml;
    const parts = [];
    (art.sections || []).forEach((sec) => {
      if (sec.heading) parts.push(`<h3>${escapeHtml(sec.heading)}</h3>`);
      (sec.paras || []).forEach((p) => parts.push(`<p>${escapeHtml(p)}</p>`));
      if (sec.inlineImg && sec.inlineImg.src) {
        parts.push(
          `<figure class="ad-inline-figure"><img src="${escapeAttr(sec.inlineImg.src)}" alt="${escapeAttr(sec.inlineImg.alt || '')}"><figcaption>${escapeHtml(sec.inlineImg.caption || '')}</figcaption></figure>`
        );
      }
    });
    return parts.join('');
  }

  function saveData(msg = 'Perubahan tersimpan & tersinkron ke website.') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cmsData));
    refreshOverview();
    showToast(msg);
  }

  function cloneDefault() {
    const base = window.P28_CMS_DEFAULT || { homepage: {}, articles: [], rentals: [], mapPins: [] };
    return JSON.parse(JSON.stringify(base));
  }

  function mergeWithDefault(stored) {
    const def = cloneDefault();
    if (!stored || typeof stored !== 'object') return def;
    const hp = { ...(def.homepage || {}), ...(stored.homepage || {}) };
    hp.hero = { ...(def.homepage.hero || {}), ...(hp.hero || {}) };
    hp.tentang = { ...(def.homepage.tentang || {}), ...(hp.tentang || {}) };
    if (!Array.isArray(hp.tentang.sliderImages) || !hp.tentang.sliderImages.length) {
      hp.tentang.sliderImages = (def.homepage.tentang && def.homepage.tentang.sliderImages) || [];
    }
    hp.kontak = { ...(def.homepage.kontak || {}), ...(hp.kontak || {}) };
    ['layanan', 'alurLayanan', 'proyekSlides', 'testimoni', 'tim', 'partners', 'faq'].forEach((k) => {
      if (!Array.isArray(hp[k]) || !hp[k].length) hp[k] = def.homepage[k] || [];
    });
    return {
      homepage: hp,
      articles: Array.isArray(stored.articles) && stored.articles.length ? stored.articles : def.articles,
      rentals: Array.isArray(stored.rentals) && stored.rentals.length ? stored.rentals : def.rentals,
      mapPins: Array.isArray(stored.mapPins) && stored.mapPins.length ? stored.mapPins : def.mapPins
    };
  }

  async function loadInitialData() {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        cmsData = mergeWithDefault(JSON.parse(stored));
        initUI();
        return;
      }
    } catch {}

    try {
      const res = await fetch('cms-data.json', { cache: 'no-store' });
      if (res.ok) {
        cmsData = mergeWithDefault(await res.json());
        initUI();
        return;
      }
    } catch {}

    cmsData = cloneDefault();
    initUI();
  }

  // Navigation & Chrome Search
  const sidebar = document.getElementById('cms-sidebar');
  const menuToggle = document.getElementById('cms-menu-toggle');
  const navBtns = document.querySelectorAll('.lm-nav-btn[data-view]');
  const views = document.querySelectorAll('.cms-view');
  const viewTitle = document.getElementById('cms-view-title');
  const viewSub = document.getElementById('cms-view-sub');

  const VIEW_META = {
    overview: ['Overview Studio', 'Ringkasan konten website Project 28 & akses cepat editing.'],
    homepage: ['Homepage Editor', 'Perbarui Hero, Tentang & Visi Misi, Alur, Proyek, Tim, Partners, Testimoni, FAQ & Kontak.'],
    layanan: ['Kelola Layanan', 'Tambah/edit layanan dan centang maksimal 3 layanan untuk tampil di Beranda.'],
    articles: ['Artikel', 'Tulis dan kelola artikel teknis yang tampil di beranda dan halaman artikel.'],
    rentals: ['Kelola Alat Sewa', 'Tambah unit alat baru atau perbarui fungsi, spesifikasi, foto, dan panduan sewa.'],
    mappins: ['Peta Proyek Indonesia', 'Tambah, ubah koordinat, foto, atau keterangan titik proyek pada peta Indonesia.']
  };

  function switchView(viewId) {
    navBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.view === viewId));
    views.forEach((v) => v.classList.toggle('is-active', v.id === `view-${viewId}`));
    if (VIEW_META[viewId]) {
      viewTitle.textContent = VIEW_META[viewId][0];
      viewSub.textContent = VIEW_META[viewId][1];
    }
    if (viewId === 'mappins') {
      window.setTimeout(() => ensurePinMap(), 60);
    }
    if (sidebar) sidebar.classList.remove('is-open');
  }

  if (menuToggle && sidebar) {
    menuToggle.addEventListener('click', () => sidebar.classList.toggle('is-open'));
  }

  navBtns.forEach((btn) => btn.addEventListener('click', () => switchView(btn.dataset.view)));

  document.querySelectorAll('[data-jump-view]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.jumpView));
  });

  document.querySelectorAll('[data-jump-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.jumpAction === 'new-article') {
        switchView('articles');
        startNewArticle();
      } else if (btn.dataset.jumpAction === 'new-rental') {
        switchView('rentals');
        startNewRental();
      }
    });
  });

  const globalSearch = document.getElementById('cms-global-search');
  if (globalSearch) {
    globalSearch.addEventListener('input', (e) => {
      const q = e.target.value.trim();
      if (!q) return;
      switchView('articles');
      const artSearch = document.getElementById('art-search');
      if (artSearch) artSearch.value = q;
      renderArticleList(q);
    });
  }

  // Homepage Sub-tabs
  const hpTabs = document.querySelectorAll('.cms-subtab[data-hp-tab]');
  const hpPanels = document.querySelectorAll('.cms-subpanel[data-hp-panel]');
  hpTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const t = tab.dataset.hpTab;
      hpTabs.forEach((x) => x.classList.toggle('is-active', x.dataset.hpTab === t));
      hpPanels.forEach((p) => p.classList.toggle('is-active', p.dataset.hpPanel === t));
    });
  });

  function refreshOverview() {
    const kArt = document.getElementById('kpi-articles');
    const kRen = document.getElementById('kpi-rentals');
    const kPins = document.getElementById('kpi-pins');
    if (kArt) kArt.textContent = String((cmsData.articles || []).length);
    if (kRen) kRen.textContent = String((cmsData.rentals || []).length);
    if (kPins) kPins.textContent = String((cmsData.mapPins || []).length);
  }

  function imgUploadField(label, attrName, idx, val, sizeHint = '', targetW = 1280, targetH = 720) {
    const safeVal = escapeAttr(val || 'assets/img/hero_bridge_arch.webp');
    return `
      <div class="cms-field cms-field-full">
        <div class="cms-label-row">
          <label class="cms-label">${label}</label>
          ${sizeHint ? `<span class="cms-size-hint">Ukuran Ideal: ${escapeHtml(sizeHint)}</span>` : ''}
        </div>
        <div class="cms-input-row">
          <img class="cms-img-preview" src="${safeVal}" alt="" data-prev-attr="${attrName}" data-prev-idx="${idx}">
          <input class="cms-input" ${attrName}="${idx}" value="${escapeAttr(val)}">
          <label class="lm-btn" style="flex-shrink:0;">
            Upload
            <input type="file" accept="image/*" class="hp-img-upload" data-target-attr="${attrName}" data-target-idx="${idx}" data-w="${targetW}" data-h="${targetH}" hidden>
          </label>
        </div>
      </div>`;
  }

  function populateHomepageForm() {
    const hp = cmsData.homepage || {};
    const hero = hp.hero || {};
    document.getElementById('hp-hero-meta').value = hero.meta || '';
    document.getElementById('hp-hero-title').value = hero.title || '';
    document.getElementById('hp-hero-cta').value = hero.ctaText || '';
    document.getElementById('hp-hero-href').value = hero.ctaHref || '';
    const heroPoster = hero.posterSrc || 'assets/img/hero_bridge_arch.webp';
    document.getElementById('hp-hero-poster').value = heroPoster;
    document.getElementById('prev-hp-hero-poster').src = heroPoster;

    const tentang = hp.tentang || {};
    document.getElementById('hp-about-heading').value = tentang.heading || '';
    document.getElementById('hp-about-lead').value = tentang.lead || '';
    document.getElementById('hp-visi-title').value = tentang.visiTitle || '';
    document.getElementById('hp-misi-title').value = tentang.misiTitle || '';
    document.getElementById('hp-visi-text').value = tentang.visiText || '';
    document.getElementById('hp-misi-bullets').value = (tentang.misiBullets || []).join('\n');

    document.getElementById('hp-slider-fields').innerHTML = `
      <div class="cms-card-group">
        <h3>Gambar Slider 3D Tentang Project 28</h3>
        <div class="cms-form-grid">
          ${(tentang.sliderImages || []).map((src, i) => imgUploadField(`Slide #${i + 1}`, 'data-slider-img', i, src, '260×370 px (7:10 Portrait)', 520, 740)).join('')}
        </div>
      </div>`;

    document.getElementById('hp-alur-fields').innerHTML = (hp.alurLayanan || [])
      .map(
        (a, i) => `
        <div class="cms-card-group">
          <h3>Tahap #${i + 1}</h3>
          <div class="cms-form-grid">
            <div class="cms-field"><label class="cms-label">Kicker</label><input class="cms-input" data-alur-kicker="${i}" value="${escapeAttr(a.kicker)}"></div>
            <div class="cms-field"><label class="cms-label">Judul Tahap</label><input class="cms-input" data-alur-title="${i}" value="${escapeAttr(a.title)}"></div>
            ${imgUploadField('Gambar Tahap (.webp)', 'data-alur-img', i, a.img, '480×270 px (16:9)', 960, 540)}
            <div class="cms-field cms-field-full"><label class="cms-label">Deskripsi</label><textarea class="cms-textarea" data-alur-desc="${i}">${escapeHtml(a.desc)}</textarea></div>
          </div>
        </div>`
      )
      .join('');

    document.getElementById('hp-proyek-fields').innerHTML = (hp.proyekSlides || [])
      .map(
        (p, i) => `
        <div class="cms-card-group">
          <h3>Slide Proyek #${i + 1}</h3>
          <div class="cms-form-grid">
            <div class="cms-field"><label class="cms-label">Nomor</label><input class="cms-input" data-prj-num="${i}" value="${escapeAttr(p.num)}"></div>
            <div class="cms-field"><label class="cms-label">Judul Proyek</label><input class="cms-input" data-prj-title="${i}" value="${escapeAttr(p.title)}"></div>
            ${imgUploadField('Gambar Full (.webp)', 'data-prj-img', i, p.img, '1440×900 px (16:10 Landscape)', 1440, 900)}
            <div class="cms-field cms-field-full"><label class="cms-label">Deskripsi</label><textarea class="cms-textarea" data-prj-desc="${i}">${escapeHtml(p.desc)}</textarea></div>
          </div>
        </div>`
      )
      .join('');

    document.getElementById('hp-partners-fields').innerHTML = (hp.partners || [])
      .map(
        (pt, i) => `
        <div class="cms-card-group">
          <h3>Partner #${i + 1}</h3>
          <div class="cms-form-grid">
            <div class="cms-field cms-field-full"><label class="cms-label">Nama Perusahaan</label><input class="cms-input" data-prt-name="${i}" value="${escapeAttr(pt.name)}"></div>
            ${imgUploadField('Logo Partner (.svg / .webp)', 'data-prt-logo', i, pt.logo, '240×80 px (3:1 Transparan)', 480, 160)}
          </div>
        </div>`
      )
      .join('');

    document.getElementById('hp-tim-fields').innerHTML = (hp.tim || [])
      .map(
        (m, i) => `
        <div class="cms-card-group">
          <h3>Anggota Tim #${i + 1}</h3>
          <div class="cms-form-grid">
            <div class="cms-field"><label class="cms-label">Nama Lengkap</label><input class="cms-input" data-tim-name="${i}" value="${escapeAttr(m.name)}"></div>
            <div class="cms-field"><label class="cms-label">Jabatan</label><input class="cms-input" data-tim-role="${i}" value="${escapeAttr(m.role)}"></div>
            ${imgUploadField('Foto Profil (.webp)', 'data-tim-img', i, m.img, '1080×1320 px (4:5 Portrait)', 1080, 1320)}
          </div>
        </div>`
      )
      .join('');

    function renderTestimoniFields() {
      const list = hp.testimoni || [];
      document.getElementById('hp-testimoni-fields').innerHTML = `
        <div class="cms-editor-head" style="margin-top: 18px;">
          <h2>Testimoni Slider (${list.length}/10)</h2>
          <button type="button" class="lm-btn lm-btn-accent" id="btn-add-testimoni"${list.length >= 10 ? ' disabled' : ''}>+ Tambah Testimoni</button>
        </div>
        ${list
          .map(
            (t, i) => `
            <div class="cms-card-group">
              <div class="cms-list-head" style="margin-bottom:8px;">
                <h3 style="margin:0;">Testimoni #${i + 1}</h3>
                <button type="button" class="lm-btn lm-btn-danger" data-del-testi="${i}" style="min-height:30px;padding:4px 10px;font-size:0.74rem;">Hapus</button>
              </div>
              <div class="cms-form-grid">
                <div class="cms-field"><label class="cms-label">Nama / Klien</label><input class="cms-input" data-test-author="${i}" value="${escapeAttr(t.author)}"></div>
                <div class="cms-field"><label class="cms-label">Peran / Proyek</label><input class="cms-input" data-test-role="${i}" value="${escapeAttr(t.role)}"></div>
                <div class="cms-field cms-field-full"><label class="cms-label">Kutipan</label><textarea class="cms-textarea" data-test-quote="${i}">${escapeHtml(t.quote)}</textarea></div>
              </div>
            </div>`
          )
          .join('')}`;

      const addBtn = document.getElementById('btn-add-testimoni');
      if (addBtn) {
        addBtn.onclick = () => {
          hp.testimoni = hp.testimoni || [];
          if (hp.testimoni.length >= 10) return;
          hp.testimoni.push({ author: 'Klien Baru', role: 'Proyek Struktur', quote: 'Tuliskan testimoni klien di sini.' });
          renderTestimoniFields();
        };
      }
      document.querySelectorAll('[data-del-testi]').forEach((btn) => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.delTesti);
          if ((hp.testimoni || []).length <= 1) return;
          hp.testimoni.splice(idx, 1);
          renderTestimoniFields();
        };
      });
    }
    renderTestimoniFields();

    document.getElementById('hp-faq-fields').innerHTML = (hp.faq || [])
      .map(
        (f, i) => `
        <div class="cms-card-group">
          <h3>FAQ #${i + 1}</h3>
          <div class="cms-form-grid">
            <div class="cms-field cms-field-full"><label class="cms-label">Pertanyaan</label><input class="cms-input" data-faq-q="${i}" value="${escapeAttr(f.q)}"></div>
            <div class="cms-field cms-field-full"><label class="cms-label">Jawaban</label><textarea class="cms-textarea" data-faq-a="${i}">${escapeHtml(f.a)}</textarea></div>
          </div>
        </div>`
      )
      .join('');

    const k = hp.kontak || {};
    const logoSrc = k.logoSrc || 'assets/img/logo_persada_wide.webp';
    const preBg = k.prefooterBg || 'assets/img/hero_minimalist_arch.webp';
    const fThumb = k.footerThumb || 'assets/img/hero_bridge_arch.webp';
    document.getElementById('hp-logo-src').value = logoSrc;
    document.getElementById('prev-hp-logo-src').src = logoSrc;
    document.getElementById('hp-prefooter-title').value = k.prefooterTitle || '';
    document.getElementById('hp-prefooter-sub').value = k.prefooterSub || '';
    document.getElementById('hp-prefooter-bg').value = preBg;
    document.getElementById('prev-hp-prefooter-bg').src = preBg;
    document.getElementById('hp-footer-thumb').value = fThumb;
    document.getElementById('prev-hp-footer-thumb').src = fThumb;
    document.getElementById('hp-office-addr').value = k.address || '';
    document.getElementById('hp-phone-disp').value = k.phoneDisplay || '';
    document.getElementById('hp-wa-num').value = k.waNumber || '';
  }

  function readHomepageForm() {
    const hp = cmsData.homepage || {};
    hp.hero = {
      meta: document.getElementById('hp-hero-meta').value.trim(),
      title: document.getElementById('hp-hero-title').value.trim(),
      ctaText: document.getElementById('hp-hero-cta').value.trim(),
      ctaHref: document.getElementById('hp-hero-href').value.trim() || '#tentang',
      posterSrc: document.getElementById('hp-hero-poster').value.trim() || 'assets/img/hero_bridge_arch.webp'
    };
    hp.tentang = {
      ...(hp.tentang || {}),
      heading: document.getElementById('hp-about-heading').value.trim(),
      lead: document.getElementById('hp-about-lead').value.trim(),
      visiTitle: document.getElementById('hp-visi-title').value.trim(),
      misiTitle: document.getElementById('hp-misi-title').value.trim(),
      visiText: document.getElementById('hp-visi-text').value.trim(),
      misiBullets: document
        .getElementById('hp-misi-bullets')
        .value.split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      sliderImages: Array.from(document.querySelectorAll('[data-slider-img]')).map((el) => el.value.trim()).filter(Boolean)
    };
    hp.alurLayanan = (hp.alurLayanan || []).map((a, i) => ({
      kicker: document.querySelector(`[data-alur-kicker="${i}"]`).value.trim(),
      title: document.querySelector(`[data-alur-title="${i}"]`).value.trim(),
      img: document.querySelector(`[data-alur-img="${i}"]`).value.trim(),
      desc: document.querySelector(`[data-alur-desc="${i}"]`).value.trim()
    }));
    hp.proyekSlides = (hp.proyekSlides || []).map((p, i) => ({
      num: document.querySelector(`[data-prj-num="${i}"]`).value.trim(),
      title: document.querySelector(`[data-prj-title="${i}"]`).value.trim(),
      img: document.querySelector(`[data-prj-img="${i}"]`).value.trim(),
      desc: document.querySelector(`[data-prj-desc="${i}"]`).value.trim()
    }));
    hp.partners = (hp.partners || []).map((pt, i) => ({
      name: document.querySelector(`[data-prt-name="${i}"]`).value.trim(),
      logo: document.querySelector(`[data-prt-logo="${i}"]`).value.trim()
    }));
    hp.tim = (hp.tim || []).map((m, i) => ({
      ...m,
      name: document.querySelector(`[data-tim-name="${i}"]`).value.trim(),
      role: document.querySelector(`[data-tim-role="${i}"]`).value.trim(),
      img: document.querySelector(`[data-tim-img="${i}"]`).value.trim()
    }));
    hp.testimoni = Array.from(document.querySelectorAll('[data-test-author]')).map((_, i) => ({
      author: document.querySelector(`[data-test-author="${i}"]`).value.trim(),
      role: document.querySelector(`[data-test-role="${i}"]`).value.trim(),
      quote: document.querySelector(`[data-test-quote="${i}"]`).value.trim()
    }));
    hp.faq = (hp.faq || []).map((f, i) => ({
      q: document.querySelector(`[data-faq-q="${i}"]`).value.trim(),
      a: document.querySelector(`[data-faq-a="${i}"]`).value.trim()
    }));
    hp.kontak = {
      ...(hp.kontak || {}),
      logoSrc: document.getElementById('hp-logo-src').value.trim() || 'assets/img/logo_persada_wide.webp',
      prefooterTitle: document.getElementById('hp-prefooter-title').value.trim(),
      prefooterSub: document.getElementById('hp-prefooter-sub').value.trim(),
      prefooterBg: document.getElementById('hp-prefooter-bg').value.trim() || 'assets/img/hero_minimalist_arch.webp',
      footerThumb: document.getElementById('hp-footer-thumb').value.trim() || 'assets/img/hero_bridge_arch.webp',
      address: document.getElementById('hp-office-addr').value.trim(),
      phoneDisplay: document.getElementById('hp-phone-disp').value.trim(),
      waNumber: document.getElementById('hp-wa-num').value.trim()
    };
    cmsData.homepage = hp;
  }

  const STATIC_DIMS = {
    'hp-hero-poster': [1280, 720],
    'hp-logo-src': [486, 150],
    'hp-prefooter-bg': [1440, 460],
    'hp-footer-thumb': [420, 300]
  };

  document.getElementById('hp-form').addEventListener('change', async (e) => {
    const input = e.target;
    if (!input.classList) return;
    if (input.classList.contains('hp-img-upload')) {
      const file = input.files && input.files[0];
      if (!file) return;
      const attr = input.dataset.targetAttr;
      const idx = input.dataset.targetIdx;
      const w = Number(input.dataset.w) || 1280;
      const h = Number(input.dataset.h) || 720;
      const targetInput = document.querySelector(`[${attr}="${idx}"]`);
      const prevImg = document.querySelector(`[data-prev-attr="${attr}"][data-prev-idx="${idx}"]`);
      if (targetInput) {
        const dataUrl = await openCropModalForFile(file, w, h);
        targetInput.value = dataUrl;
        if (prevImg) prevImg.src = dataUrl;
        showToast('Gambar dicrop sesuai grid standar & siap disimpan!');
      }
      input.value = '';
    } else if (input.classList.contains('hp-static-upload')) {
      const file = input.files && input.files[0];
      if (!file) return;
      const targetId = input.dataset.targetId;
      const [w, h] = STATIC_DIMS[targetId] || [1280, 720];
      const targetInput = document.getElementById(targetId);
      const prevImg = document.getElementById(input.dataset.previewId);
      if (targetInput) {
        const dataUrl = await openCropModalForFile(file, w, h);
        targetInput.value = dataUrl;
        if (prevImg) prevImg.src = dataUrl;
        showToast('Gambar dicrop sesuai grid standar & siap disimpan!');
      }
      input.value = '';
    }
  });

  document.getElementById('hp-form').addEventListener('submit', (e) => {
    e.preventDefault();
    readHomepageForm();
    saveData('Konten Homepage berhasil disimpan!');
  });

  // Rich Text Editor Toolbar Wiring
  function saveSelection() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && rteEditor.contains(sel.anchorNode)) {
      savedSelectionRange = sel.getRangeAt(0).cloneRange();
    }
  }

  function restoreSelection() {
    rteEditor.focus();
    if (savedSelectionRange) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(savedSelectionRange);
    }
  }

  if (rteEditor) {
    rteEditor.addEventListener('keyup', saveSelection);
    rteEditor.addEventListener('mouseup', saveSelection);
    rteEditor.addEventListener('blur', saveSelection);
  }

  document.querySelectorAll('.rte-btn[data-cmd]').forEach((btn) => {
    btn.addEventListener('mousedown', (e) => e.preventDefault());
    btn.addEventListener('click', () => {
      rteEditor.focus();
      document.execCommand(btn.dataset.cmd, false, null);
      saveSelection();
    });
  });

  document.querySelectorAll('.rte-btn[data-block]').forEach((btn) => {
    btn.addEventListener('mousedown', (e) => e.preventDefault());
    btn.addEventListener('click', () => {
      rteEditor.focus();
      document.execCommand('formatBlock', false, btn.dataset.block);
      saveSelection();
    });
  });

  const linkBtn = document.getElementById('rte-link-btn');
  if (linkBtn) {
    linkBtn.addEventListener('click', () => {
      restoreSelection();
      const url = window.prompt('Masukkan URL tujuan tautan:', 'https://');
      if (url && /^https?:\/\//i.test(url)) {
        document.execCommand('createLink', false, url);
      }
    });
  }

  function insertFigureAtCursor(src, captionText = '') {
    restoreSelection();
    const html = `<figure class="ad-inline-figure"><img src="${escapeAttr(src)}" alt="${escapeAttr(captionText || 'Ilustrasi artikel Project 28')}"><figcaption>${escapeHtml(captionText || 'Dokumentasi teknis Project 28')}</figcaption></figure><p><br></p>`;
    document.execCommand('insertHTML', false, html);
    saveSelection();
  }

  const rteImgUpload = document.getElementById('rte-img-upload');
  if (rteImgUpload) {
    rteImgUpload.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const dataUrl = await openCropModalForFile(file, 960, 540);
        const cap = window.prompt('Keterangan gambar (opsional):', file.name.replace(/\.[^.]+$/, '')) || '';
        insertFigureAtCursor(dataUrl, cap);
        showToast('Gambar dicrop sesuai grid & disisipkan di tengah artikel!');
      } catch {
        showToast('Gagal memproses gambar.');
      }
      e.target.value = '';
    });
  }

  const rteImgUrlBtn = document.getElementById('rte-img-url-btn');
  if (rteImgUrlBtn) {
    rteImgUrlBtn.addEventListener('click', () => {
      const url = window.prompt('Masukkan path/URL gambar:', 'assets/img/field_sensor_bridge.webp');
      if (url) {
        const cap = window.prompt('Keterangan gambar (opsional):', 'Dokumentasi Project 28') || '';
        insertFigureAtCursor(url.trim(), cap);
      }
    });
  }

  const artCoverUpload = document.getElementById('art-cover-upload');
  if (artCoverUpload) {
    artCoverUpload.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const dataUrl = await openCropModalForFile(file, 900, 600);
      document.getElementById('art-img').value = dataUrl;
      showToast('Cover artikel dicrop sesuai standar 3:2!');
      e.target.value = '';
    });
  }

  const renImgUpload = document.getElementById('ren-img-upload');
  if (renImgUpload) {
    renImgUpload.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const dataUrl = await openCropModalForFile(file, 640, 800);
      document.getElementById('ren-img').value = dataUrl;
      showToast('Foto alat sewa dicrop sesuai standar 4:5!');
      e.target.value = '';
    });
  }

  // Layanan Manager (Dedicated Left Sidebar View, Max 3 Checked for Homepage)
  function getLayananList() {
    cmsData.homepage = cmsData.homepage || {};
    cmsData.homepage.layanan = cmsData.homepage.layanan || [];
    return cmsData.homepage.layanan;
  }

  function updateLayananHomeCount() {
    const list = getLayananList();
    const count = list.filter((s) => s.showOnHome !== false).length;
    const badge = document.getElementById('layanan-home-count');
    if (badge) badge.textContent = `${count}/3`;
  }

  function renderLayananList() {
    const listEl = document.getElementById('layanan-list');
    if (!listEl) return;
    const list = getLayananList();
    updateLayananHomeCount();
    listEl.innerHTML = list
      .map((s) => {
        const checked = s.showOnHome !== false;
        return `
        <div class="cms-item-row${s.slug === activeLayananSlug ? ' is-active' : ''}" data-lay-wrap="${escapeAttr(s.slug)}">
          <input type="checkbox" class="layanan-home-chk" data-lay-chk="${escapeAttr(s.slug)}" ${checked ? 'checked' : ''} title="Tampil di Beranda (Maks 3)" aria-label="Tampilkan ${escapeAttr(s.title)} di Beranda">
          <img class="cms-item-thumb" src="${escapeAttr(s.img)}" alt="">
          <button type="button" class="cms-item-meta" data-lay-slug="${escapeAttr(s.slug)}" style="border:0;background:transparent;padding:0;text-align:left;cursor:pointer;color:inherit;">
            <span class="cms-item-title">${escapeHtml(s.title)}</span>
            <span class="cms-item-sub">${checked ? 'Tampil di Beranda' : 'Hanya di Katalog'}</span>
          </button>
        </div>`;
      })
      .join('');

    listEl.querySelectorAll('[data-lay-slug]').forEach((btn) => {
      btn.addEventListener('click', () => loadLayananIntoForm(btn.dataset.laySlug));
    });
    listEl.querySelectorAll('.layanan-home-chk').forEach((chk) => {
      chk.addEventListener('change', () => {
        const listNow = getLayananList();
        const target = listNow.find((x) => x.slug === chk.dataset.layChk);
        if (!target) return;
        const currentChecked = listNow.filter((x) => x.showOnHome !== false).length;
        if (chk.checked && currentChecked >= 3) {
          chk.checked = false;
          showToast('Maksimal hanya 3 layanan yang bisa tampil di Beranda.');
          return;
        }
        target.showOnHome = chk.checked;
        if (activeLayananSlug === target.slug) {
          document.getElementById('layanan-show-home').checked = chk.checked;
        }
        renderLayananList();
        saveData('Pilihan layanan Beranda diperbarui!');
      });
    });
  }

  function loadLayananIntoForm(slug) {
    const s = getLayananList().find((x) => x.slug === slug);
    if (!s) return;
    activeLayananSlug = s.slug;
    document.getElementById('layanan-editor-heading').textContent = 'Edit Layanan';
    document.getElementById('layanan-show-home').checked = s.showOnHome !== false;
    document.getElementById('layanan-title').value = s.title || '';
    document.getElementById('layanan-slug').value = s.slug || '';
    document.getElementById('layanan-kicker').value = s.kicker || '';
    document.getElementById('layanan-duration').value = s.duration || '';
    const imgVal = s.img || 'assets/img/field_sensor_bridge.webp';
    document.getElementById('layanan-img').value = imgVal;
    document.getElementById('prev-layanan-img').src = imgVal;
    document.getElementById('layanan-desc').value = s.desc || '';
    document.getElementById('layanan-standards').value = (s.standards || []).join('\n');
    document.getElementById('layanan-deliverables').value = (s.deliverables || []).join('\n');
    document.getElementById('layanan-dheading').value = s.detailHeading || '';
    document.getElementById('layanan-dparas').value = (s.detailParas || []).join('\n\n');
    document.getElementById('layanan-preview-link').href = `layanan-detail.html?layanan=${encodeURIComponent(s.slug)}`;
    renderLayananList();
  }

  function startNewLayanan() {
    activeLayananSlug = null;
    document.getElementById('layanan-editor-heading').textContent = 'Tambah Layanan Baru';
    const checkedCount = getLayananList().filter((x) => x.showOnHome !== false).length;
    document.getElementById('layanan-show-home').checked = checkedCount < 3;
    document.getElementById('layanan-title').value = '';
    document.getElementById('layanan-slug').value = '';
    document.getElementById('layanan-kicker').value = 'LAYANAN BARU · PROJECT 28';
    document.getElementById('layanan-duration').value = '1–2 Hari Lapangan';
    document.getElementById('layanan-img').value = 'assets/img/field_sensor_bridge.webp';
    document.getElementById('prev-layanan-img').src = 'assets/img/field_sensor_bridge.webp';
    document.getElementById('layanan-desc').value = '';
    document.getElementById('layanan-standards').value = 'DIN 4150-3 (PPV)\nISO 2631';
    document.getElementById('layanan-deliverables').value = 'Laporan teknis resmi\nSpektrum FFT & rekomendasi';
    document.getElementById('layanan-dheading').value = 'Ruang Lingkup & Metodologi';
    document.getElementById('layanan-dparas').value = '';
    renderLayananList();
  }

  const layTitleInput = document.getElementById('layanan-title');
  if (layTitleInput) {
    layTitleInput.addEventListener('input', (e) => {
      if (!activeLayananSlug) document.getElementById('layanan-slug').value = slugify(e.target.value);
    });
  }
  const btnNewLay = document.getElementById('btn-new-layanan');
  if (btnNewLay) btnNewLay.addEventListener('click', startNewLayanan);

  const layImgUpload = document.getElementById('layanan-img-upload');
  if (layImgUpload) {
    layImgUpload.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const dataUrl = await openCropModalForFile(file, 840, 630);
      document.getElementById('layanan-img').value = dataUrl;
      document.getElementById('prev-layanan-img').src = dataUrl;
      showToast('Gambar layanan dicrop sesuai standar 4:3!');
      e.target.value = '';
    });
  }

  const layForm = document.getElementById('layanan-form');
  if (layForm) {
    layForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const list = getLayananList();
      const slug = slugify(document.getElementById('layanan-slug').value || document.getElementById('layanan-title').value);
      const wantHome = document.getElementById('layanan-show-home').checked;
      const otherChecked = list.filter((x) => x.slug !== activeLayananSlug && x.showOnHome !== false).length;
      const showOnHome = wantHome && otherChecked < 3;
      if (wantHome && otherChecked >= 3) {
        document.getElementById('layanan-show-home').checked = false;
        showToast('Maksimal 3 layanan di Beranda. Layanan disimpan ke Katalog.');
      }
      const newItem = {
        slug,
        showOnHome,
        kicker: document.getElementById('layanan-kicker').value.trim(),
        title: document.getElementById('layanan-title').value.trim(),
        duration: document.getElementById('layanan-duration').value.trim(),
        img: document.getElementById('layanan-img').value.trim() || 'assets/img/field_sensor_bridge.webp',
        desc: document.getElementById('layanan-desc').value.trim(),
        standards: document.getElementById('layanan-standards').value.split('\n').map((x) => x.trim()).filter(Boolean),
        deliverables: document.getElementById('layanan-deliverables').value.split('\n').map((x) => x.trim()).filter(Boolean),
        detailHeading: document.getElementById('layanan-dheading').value.trim(),
        detailParas: document.getElementById('layanan-dparas').value.split(/\n+/).map((x) => x.trim()).filter(Boolean)
      };
      const idx = list.findIndex((x) => x.slug === (activeLayananSlug || slug));
      if (idx >= 0) list[idx] = newItem;
      else list.push(newItem);
      activeLayananSlug = slug;
      loadLayananIntoForm(slug);
      saveData(`Layanan "${newItem.title}" berhasil disimpan!`);
    });
  }

  const btnDelLay = document.getElementById('btn-delete-layanan');
  if (btnDelLay) {
    btnDelLay.addEventListener('click', () => {
      const list = getLayananList();
      if (!activeLayananSlug || list.length <= 1) {
        showToast('Minimal harus ada 1 layanan tersisa.');
        return;
      }
      cmsData.homepage.layanan = list.filter((x) => x.slug !== activeLayananSlug);
      activeLayananSlug = cmsData.homepage.layanan[0].slug;
      loadLayananIntoForm(activeLayananSlug);
      saveData('Layanan dihapus.');
    });
  }

  // Articles Manager
  function renderArticleList(filter = '') {
    const listEl = document.getElementById('art-list');
    const q = filter.toLowerCase();
    const items = (cmsData.articles || []).filter(
      (a) => !q || a.title.toLowerCase().includes(q) || (a.category || '').toLowerCase().includes(q)
    );
    listEl.innerHTML = items
      .map(
        (a) => `
        <button type="button" class="cms-item-row${a.slug === activeArticleSlug ? ' is-active' : ''}" data-art-slug="${escapeAttr(a.slug)}">
          <img class="cms-item-thumb" src="${escapeAttr(a.img)}" alt="">
          <span class="cms-item-meta">
            <span class="cms-item-title">${escapeHtml(a.title)}</span>
            <span class="cms-item-sub">${escapeHtml(a.category)} · ${escapeHtml(a.readtime)}</span>
          </span>
        </button>`
      )
      .join('');

    listEl.querySelectorAll('[data-art-slug]').forEach((btn) => {
      btn.addEventListener('click', () => loadArticleIntoForm(btn.dataset.artSlug));
    });
  }

  const DEFAULT_ART_CATEGORIES = ['STANDAR TEKNIS', 'TELEMETRI', 'METODE', 'INSTRUMENTASI'];

  function getArticleCategories() {
    const set = new Set(DEFAULT_ART_CATEGORIES);
    if (Array.isArray(cmsData && cmsData.articleCategories)) {
      cmsData.articleCategories.forEach((c) => {
        const clean = String(c || '').trim();
        if (clean) set.add(clean);
      });
    }
    if (Array.isArray(cmsData && cmsData.articles)) {
      cmsData.articles.forEach((a) => {
        const clean = String((a && a.category) || '').trim();
        if (clean) set.add(clean);
      });
    }
    return Array.from(set);
  }

  function renderCategoryOptions(selectedVal) {
    const sel = document.getElementById('art-category');
    if (!sel) return;
    const cats = getArticleCategories();
    const target = (selectedVal || sel.value || cats[0]).trim();
    if (target && !cats.some((c) => c.toLowerCase() === target.toLowerCase())) {
      cats.push(target);
    }
    sel.innerHTML = '';
    cats.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      sel.appendChild(opt);
    });
    const matched = cats.find((c) => c.toLowerCase() === target.toLowerCase());
    sel.value = matched || cats[0];
  }

  function loadArticleIntoForm(slug) {
    const art = (cmsData.articles || []).find((a) => a.slug === slug);
    if (!art) return;
    activeArticleSlug = art.slug;
    document.getElementById('art-editor-heading').textContent = 'Edit Artikel';
    document.getElementById('art-title').value = art.title || '';
    document.getElementById('art-slug').value = art.slug || '';
    renderCategoryOptions(art.category || 'STANDAR TEKNIS');
    document.getElementById('art-kicker').value = art.kicker || '';
    document.getElementById('art-readtime').value = art.readtime || '4 Menit Baca';
    document.getElementById('art-img').value = art.img || 'assets/img/service_daq.webp';
    document.getElementById('art-lead').value = art.lead || '';
    rteEditor.innerHTML = sectionsToHtml(art);
    document.getElementById('art-preview-link').href = `artikel-detail.html?slug=${encodeURIComponent(art.slug)}`;
    renderArticleList(document.getElementById('art-search').value);
  }

  function startNewArticle() {
    activeArticleSlug = null;
    document.getElementById('art-editor-heading').textContent = 'Buat Artikel Baru';
    document.getElementById('art-title').value = '';
    document.getElementById('art-slug').value = '';
    renderCategoryOptions('STANDAR TEKNIS');
    document.getElementById('art-kicker').value = 'STANDAR TEKNIS · ARTIKEL BARU';
    document.getElementById('art-readtime').value = '4 Menit Baca';
    document.getElementById('art-img').value = 'assets/img/service_daq.webp';
    document.getElementById('art-lead').value = '';
    rteEditor.innerHTML = '';
    renderArticleList(document.getElementById('art-search').value);
  }

  const addCatBtn = document.getElementById('btn-add-art-category');
  const newCatInput = document.getElementById('art-new-category');
  if (addCatBtn && newCatInput) {
    addCatBtn.addEventListener('click', () => {
      const raw = newCatInput.value.trim();
      if (!raw) {
        showToast('Masukkan nama kategori baru terlebih dahulu.');
        newCatInput.focus();
        return;
      }
      if (!Array.isArray(cmsData.articleCategories)) {
        cmsData.articleCategories = getArticleCategories();
      }
      const existing = cmsData.articleCategories.find((c) => c.toLowerCase() === raw.toLowerCase());
      const chosen = existing || raw;
      if (!existing) {
        cmsData.articleCategories.push(chosen);
      }
      renderCategoryOptions(chosen);
      newCatInput.value = '';
      saveData(`Kategori "${chosen}" siap digunakan.`);
    });
  }

  document.getElementById('art-title').addEventListener('input', (e) => {
    if (!activeArticleSlug) {
      document.getElementById('art-slug').value = slugify(e.target.value);
    }
  });

  document.getElementById('btn-new-article').addEventListener('click', startNewArticle);
  document.getElementById('art-search').addEventListener('input', (e) => renderArticleList(e.target.value));

  document.getElementById('art-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const slug = slugify(document.getElementById('art-slug').value || document.getElementById('art-title').value);
    const contentHtml = rteEditor.innerHTML.trim() || `<p>${escapeHtml(document.getElementById('art-lead').value.trim())}</p>`;
    const category = document.getElementById('art-category').value || 'STANDAR TEKNIS';
    const newItem = {
      slug,
      category,
      kicker: document.getElementById('art-kicker').value.trim() || category,
      title: document.getElementById('art-title').value.trim(),
      lead: document.getElementById('art-lead').value.trim(),
      readtime: document.getElementById('art-readtime').value.trim() || '4 Menit Baca',
      img: document.getElementById('art-img').value.trim() || 'assets/img/service_daq.webp',
      contentHtml
    };

    const idx = (cmsData.articles || []).findIndex((a) => a.slug === (activeArticleSlug || slug));
    if (idx >= 0) {
      cmsData.articles[idx] = newItem;
    } else {
      cmsData.articles.unshift(newItem);
    }
    activeArticleSlug = slug;
    renderArticleList(document.getElementById('art-search').value);
    loadArticleIntoForm(slug);
    saveData(`Artikel "${newItem.title}" berhasil disimpan!`);
  });

  document.getElementById('btn-delete-article').addEventListener('click', () => {
    if (!activeArticleSlug || (cmsData.articles || []).length <= 1) {
      showToast('Minimal harus ada 1 artikel tersisa.');
      return;
    }
    cmsData.articles = cmsData.articles.filter((a) => a.slug !== activeArticleSlug);
    activeArticleSlug = cmsData.articles[0].slug;
    renderArticleList();
    loadArticleIntoForm(activeArticleSlug);
    saveData('Artikel dihapus.');
  });

  // Rentals Manager
  function renderRentalList() {
    const listEl = document.getElementById('rental-list');
    listEl.innerHTML = (cmsData.rentals || [])
      .map(
        (u) => `
        <button type="button" class="cms-item-row${u.id === activeRentalId ? ' is-active' : ''}" data-ren-id="${escapeAttr(u.id)}">
          <img class="cms-item-thumb" src="${escapeAttr(u.img)}" alt="">
          <span class="cms-item-meta">
            <span class="cms-item-title">${escapeHtml(u.title)}</span>
            <span class="cms-item-sub">${escapeHtml(u.price || u.kicker)}</span>
          </span>
        </button>`
      )
      .join('');
    listEl.querySelectorAll('[data-ren-id]').forEach((btn) => {
      btn.addEventListener('click', () => loadRentalIntoForm(btn.dataset.renId));
    });
  }

  function loadRentalIntoForm(id) {
    const u = (cmsData.rentals || []).find((x) => x.id === id);
    if (!u) return;
    activeRentalId = u.id;
    document.getElementById('rental-editor-heading').textContent = 'Edit Alat Sewa';
    document.getElementById('ren-title').value = u.title || '';
    document.getElementById('ren-id').value = u.id || '';
    document.getElementById('ren-price').value = u.price || '';
    document.getElementById('ren-kicker').value = u.kicker || '';
    document.getElementById('ren-img').value = u.img || 'assets/img/gallery_arch_5.webp';
    document.getElementById('ren-summary').value = u.summary || '';
    document.getElementById('ren-fungsi').value = u.fungsi || '';
    document.getElementById('ren-specs').value = (u.specs || []).join('\n');
    document.getElementById('ren-steps').value = (u.steps || []).join('\n');
    document.getElementById('rental-preview-link').href = `sewa-detail.html?alat=${encodeURIComponent(u.id)}`;
    renderRentalList();
  }

  function startNewRental() {
    activeRentalId = null;
    document.getElementById('rental-editor-heading').textContent = 'Tambah Alat Sewa Baru';
    document.getElementById('ren-title').value = '';
    document.getElementById('ren-id').value = '';
    document.getElementById('ren-price').value = 'Mulai Rp 15 Juta';
    document.getElementById('ren-kicker').value = 'UNIT BARU · PROJECT 28';
    document.getElementById('ren-img').value = 'assets/img/gallery_arch_5.webp';
    document.getElementById('ren-summary').value = '';
    document.getElementById('ren-fungsi').value = '';
    document.getElementById('ren-specs').value = '';
    document.getElementById('ren-steps').value = '';
    renderRentalList();
  }

  document.getElementById('ren-title').addEventListener('input', (e) => {
    if (!activeRentalId) {
      document.getElementById('ren-id').value = slugify(e.target.value);
    }
  });

  document.getElementById('btn-new-rental').addEventListener('click', startNewRental);

  document.getElementById('rental-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = slugify(document.getElementById('ren-id').value || document.getElementById('ren-title').value);
    const newItem = {
      id,
      kicker: document.getElementById('ren-kicker').value.trim() || 'PERANGKAT SEWA',
      title: document.getElementById('ren-title').value.trim(),
      summary: document.getElementById('ren-summary').value.trim(),
      img: document.getElementById('ren-img').value.trim() || 'assets/img/gallery_arch_5.webp',
      price: document.getElementById('ren-price').value.trim() || 'Hubungi Tim',
      fungsi: document.getElementById('ren-fungsi').value.trim(),
      specs: document.getElementById('ren-specs').value.split('\n').map((s) => s.trim()).filter(Boolean),
      steps: document.getElementById('ren-steps').value.split('\n').map((s) => s.trim()).filter(Boolean)
    };
    const idx = (cmsData.rentals || []).findIndex((u) => u.id === (activeRentalId || id));
    if (idx >= 0) {
      cmsData.rentals[idx] = newItem;
    } else {
      cmsData.rentals.push(newItem);
    }
    activeRentalId = id;
    renderRentalList();
    loadRentalIntoForm(id);
    saveData(`Unit "${newItem.title}" berhasil disimpan!`);
  });

  document.getElementById('btn-delete-rental').addEventListener('click', () => {
    if (!activeRentalId || (cmsData.rentals || []).length <= 1) {
      showToast('Minimal harus ada 1 unit sewa tersisa.');
      return;
    }
    cmsData.rentals = cmsData.rentals.filter((u) => u.id !== activeRentalId);
    activeRentalId = cmsData.rentals[0].id;
    renderRentalList();
    loadRentalIntoForm(activeRentalId);
    saveData('Unit alat sewa dihapus.');
  });

  // Map Pins Manager + Interactive Click-to-Pin Indonesia Map
  let cmsPinMap = null;
  let cmsActiveMarker = null;
  let cmsPinLayerGroup = null;

  const ID_CITY_PRESETS = {
    jakarta: [-6.2088, 106.8456],
    bandung: [-6.9175, 107.6191],
    semarang: [-6.9667, 110.4167],
    yogyakarta: [-7.7956, 110.3695],
    jogja: [-7.7956, 110.3695],
    surabaya: [-7.2575, 112.7521],
    malang: [-7.9666, 112.6326],
    bali: [-8.4095, 115.1889],
    denpasar: [-8.6705, 115.2126],
    medan: [3.5952, 98.6722],
    palembang: [-2.9761, 104.7754],
    pekanbaru: [0.5071, 101.4478],
    padang: [-0.9471, 100.4172],
    lampung: [-5.4292, 105.261],
    balikpapan: [-1.2379, 116.8529],
    samarinda: [-0.5022, 117.1536],
    banjarmasin: [-3.3194, 114.5908],
    pontianak: [-0.0263, 109.3425],
    makassar: [-5.1477, 119.4327],
    manado: [1.4748, 124.8421],
    ambon: [-3.6954, 128.1814],
    jayapura: [-2.5916, 140.669]
  };

  function setPinCoords(lat, lng, pan = false) {
    const la = Number(lat);
    const ln = Number(lng);
    if (!Number.isFinite(la) || !Number.isFinite(ln)) return;
    document.getElementById('pin-lat').value = la.toFixed(5);
    document.getElementById('pin-lng').value = ln.toFixed(5);
    if (cmsActiveMarker) {
      cmsActiveMarker.setLatLng([la, ln]);
    }
    if (pan && cmsPinMap) {
      cmsPinMap.setView([la, ln], Math.max(cmsPinMap.getZoom(), 7));
    }
  }

  function renderMapPinsOverlay() {
    if (!cmsPinMap || !cmsPinLayerGroup || typeof window.L === 'undefined') return;
    cmsPinLayerGroup.clearLayers();
    (cmsData.mapPins || []).forEach((p) => {
      const m = window.L.circleMarker([Number(p.lat), Number(p.lng)], {
        radius: p.id === activePinId ? 8 : 6,
        color: '#0f172a',
        weight: 2,
        fillColor: p.id === activePinId ? '#f5b700' : '#0ea5e9',
        fillOpacity: 0.9
      });
      m.bindTooltip(p.title);
      m.on('click', () => loadPinIntoForm(p.id));
      m.addTo(cmsPinLayerGroup);
    });
  }

  function ensurePinMap() {
    const mapEl = document.getElementById('cms-pin-map');
    if (!mapEl || typeof window.L === 'undefined') return;
    if (!cmsPinMap) {
      const indonesiaBounds = window.L.latLngBounds([-11.5, 94.5], [6.5, 141.5]);
      cmsPinMap = window.L.map(mapEl, {
        maxBounds: indonesiaBounds,
        maxBoundsViscosity: 0.9,
        minZoom: 4,
        maxZoom: 16
      });
      window.L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
        maxZoom: 18,
        attribution: '&copy; Google Maps'
      }).addTo(cmsPinMap);
      cmsPinMap.fitBounds([[-10.2, 95.2], [5.8, 140.8]]);
      cmsPinLayerGroup = window.L.layerGroup().addTo(cmsPinMap);

      const lat0 = Number.parseFloat(document.getElementById('pin-lat').value) || -6.2;
      const lng0 = Number.parseFloat(document.getElementById('pin-lng').value) || 106.8;
      cmsActiveMarker = window.L.marker([lat0, lng0], { draggable: true }).addTo(cmsPinMap);
      cmsActiveMarker.on('dragend', () => {
        const pos = cmsActiveMarker.getLatLng();
        setPinCoords(pos.lat, pos.lng, false);
        showToast('Titik lokasi pin diperbarui.');
      });
      cmsPinMap.on('click', (e) => {
        setPinCoords(e.latlng.lat, e.latlng.lng, false);
        showToast('Titik lokasi dipilih dari peta!');
      });
    }
    cmsPinMap.invalidateSize();
    renderMapPinsOverlay();
    const curLat = Number.parseFloat(document.getElementById('pin-lat').value);
    const curLng = Number.parseFloat(document.getElementById('pin-lng').value);
    if (Number.isFinite(curLat) && Number.isFinite(curLng)) {
      setPinCoords(curLat, curLng, false);
    }
  }

  const pinSearchBtn = document.getElementById('btn-pin-city-search');
  if (pinSearchBtn) {
    pinSearchBtn.addEventListener('click', async () => {
      const q = (document.getElementById('pin-city-search').value || '').trim().toLowerCase();
      if (!q) return;
      ensurePinMap();
      const presetKey = Object.keys(ID_CITY_PRESETS)
        .sort((a, b) => b.length - a.length)
        .find((k) => q.includes(k));
      if (presetKey) {
        const [la, ln] = ID_CITY_PRESETS[presetKey];
        setPinCoords(la, ln, true);
        showToast(`Lokasi dipindah ke ${presetKey.toUpperCase()}. Klik peta untuk presisi.`);
        return;
      }
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?countrycodes=id&format=json&limit=1&q=${encodeURIComponent(q)}`);
        const items = await res.json();
        if (items && items[0]) {
          setPinCoords(items[0].lat, items[0].lon, true);
          showToast(`Lokasi "${items[0].display_name.split(',')[0]}" dipilih.`);
          return;
        }
      } catch {}
      showToast('Kota tidak ditemukan. Silakan klik langsung di peta Indonesia.');
    });
  }

  function renderPinList() {
    const listEl = document.getElementById('pin-list');
    if (!listEl) return;
    listEl.innerHTML = (cmsData.mapPins || [])
      .map(
        (p) => `
        <button type="button" class="cms-item-row${p.id === activePinId ? ' is-active' : ''}" data-pin-id="${escapeAttr(p.id)}">
          <img class="cms-item-thumb" src="${escapeAttr(p.img)}" alt="">
          <span class="cms-item-meta">
            <span class="cms-item-title">${escapeHtml(p.title)}</span>
            <span class="cms-item-sub">${escapeHtml(p.meta)}</span>
          </span>
        </button>`
      )
      .join('');
    listEl.querySelectorAll('[data-pin-id]').forEach((btn) => {
      btn.addEventListener('click', () => loadPinIntoForm(btn.dataset.pinId));
    });
  }

  function loadPinIntoForm(id) {
    const p = (cmsData.mapPins || []).find((x) => x.id === id);
    if (!p) return;
    activePinId = p.id;
    document.getElementById('pin-editor-heading').textContent = 'Edit Pin Proyek';
    document.getElementById('pin-title').value = p.title || '';
    document.getElementById('pin-id').value = p.id || '';
    document.getElementById('pin-meta').value = p.meta || '';
    document.getElementById('pin-lat').value = p.lat ?? -6.2;
    document.getElementById('pin-lng').value = p.lng ?? 106.8;
    document.getElementById('pin-img').value = p.img || 'assets/img/asset_1.webp';
    document.getElementById('pin-desc').value = p.desc || '';
    setPinCoords(p.lat ?? -6.2, p.lng ?? 106.8, true);
    renderPinList();
    renderMapPinsOverlay();
  }

  function startNewPin() {
    activePinId = null;
    document.getElementById('pin-editor-heading').textContent = 'Tambah Pin Peta Baru (Klik Peta)';
    document.getElementById('pin-title').value = '';
    document.getElementById('pin-id').value = '';
    document.getElementById('pin-meta').value = 'PROYEK BARU · INDONESIA';
    setPinCoords(-2.5, 118.0, false);
    if (cmsPinMap) cmsPinMap.fitBounds([[-10.2, 95.2], [5.8, 140.8]]);
    document.getElementById('pin-img').value = 'assets/img/asset_1.webp';
    document.getElementById('pin-desc').value = '';
    renderPinList();
    renderMapPinsOverlay();
  }

  const pinTitleInput = document.getElementById('pin-title');
  if (pinTitleInput) {
    pinTitleInput.addEventListener('input', (e) => {
      if (!activePinId) document.getElementById('pin-id').value = slugify(e.target.value);
    });
  }
  const btnNewPin = document.getElementById('btn-new-pin');
  if (btnNewPin) btnNewPin.addEventListener('click', startNewPin);

  const pinImgUpload = document.getElementById('pin-img-upload');
  if (pinImgUpload) {
    pinImgUpload.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      document.getElementById('pin-img').value = await openCropModalForFile(file, 640, 400);
      showToast('Foto pin peta dicrop sesuai standar 16:10!');
      e.target.value = '';
    });
  }

  const pinForm = document.getElementById('pin-form');
  if (pinForm) {
    pinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = slugify(document.getElementById('pin-id').value || document.getElementById('pin-title').value);
      const newItem = {
        id,
        lat: Number.parseFloat(document.getElementById('pin-lat').value),
        lng: Number.parseFloat(document.getElementById('pin-lng').value),
        meta: document.getElementById('pin-meta').value.trim(),
        title: document.getElementById('pin-title').value.trim(),
        desc: document.getElementById('pin-desc').value.trim(),
        img: document.getElementById('pin-img').value.trim() || 'assets/img/asset_1.webp'
      };
      cmsData.mapPins = cmsData.mapPins || [];
      const idx = cmsData.mapPins.findIndex((p) => p.id === (activePinId || id));
      if (idx >= 0) cmsData.mapPins[idx] = newItem;
      else cmsData.mapPins.push(newItem);
      activePinId = id;
      renderPinList();
      loadPinIntoForm(id);
      saveData(`Pin "${newItem.title}" berhasil disimpan!`);
    });
  }

  const btnDeletePin = document.getElementById('btn-delete-pin');
  if (btnDeletePin) {
    btnDeletePin.addEventListener('click', () => {
      if (!activePinId || (cmsData.mapPins || []).length <= 1) {
        showToast('Minimal harus ada 1 pin peta.');
        return;
      }
      cmsData.mapPins = cmsData.mapPins.filter((p) => p.id !== activePinId);
      activePinId = cmsData.mapPins[0].id;
      renderPinList();
      loadPinIntoForm(activePinId);
      saveData('Pin peta dihapus.');
    });
  }

  // Global Save
  document.getElementById('cms-global-save').addEventListener('click', () => {
    readHomepageForm();
    saveData('Semua perubahan berhasil disimpan!');
  });

  function initUI() {
    populateHomepageForm();
    if (cmsData.homepage && cmsData.homepage.layanan && cmsData.homepage.layanan.length) {
      activeLayananSlug = cmsData.homepage.layanan[0].slug || 'sensor-vibrasi';
      loadLayananIntoForm(activeLayananSlug);
    }
    if (cmsData.articles && cmsData.articles.length) {
      activeArticleSlug = cmsData.articles[0].slug;
      renderArticleList();
      loadArticleIntoForm(activeArticleSlug);
    }
    if (cmsData.rentals && cmsData.rentals.length) {
      activeRentalId = cmsData.rentals[0].id;
      renderRentalList();
      loadRentalIntoForm(activeRentalId);
    }
    if (cmsData.mapPins && cmsData.mapPins.length) {
      activePinId = cmsData.mapPins[0].id;
      renderPinList();
      loadPinIntoForm(activePinId);
    }
    refreshOverview();
  }

  if (window.sessionStorage.getItem(AUTH_KEY) === '1') {
    setAuthenticated(true);
  } else {
    setAuthenticated(false);
  }
})();
