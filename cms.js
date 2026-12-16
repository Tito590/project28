(() => {
  const STORAGE_KEY = 'p28_cms_data';
  let cmsData = null;
  let activeArticleSlug = null;
  let activeRentalId = null;

  const toastEl = document.getElementById('cms-toast');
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

  function saveData(msg = 'Perubahan tersimpan & tersinkron ke website.') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cmsData));
    refreshOverview();
    refreshJsonPreview();
    showToast(msg);
  }

  async function loadInitialData() {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        cmsData = JSON.parse(stored);
        initUI();
        return;
      }
    } catch {}

    try {
      const res = await fetch('cms-data.json', { cache: 'no-store' });
      if (res.ok) {
        cmsData = await res.json();
        initUI();
        return;
      }
    } catch {}

    cmsData = { homepage: {}, articles: [], rentals: [] };
    initUI();
  }

  // Navigation & Sidebar
  const sidebar = document.getElementById('cms-sidebar');
  const menuToggle = document.getElementById('cms-menu-toggle');
  const navBtns = document.querySelectorAll('.cms-nav-btn[data-view]');
  const views = document.querySelectorAll('.cms-view');
  const viewTitle = document.getElementById('cms-view-title');
  const viewSub = document.getElementById('cms-view-sub');

  const VIEW_META = {
    overview: ['Overview Studio', 'Ringkasan konten website Project 28 & akses cepat editing.'],
    homepage: ['Homepage Editor', 'Perbarui teks Hero, Tentang & Visi Misi, Layanan, Tim, Testimoni, FAQ, dan Kontak.'],
    articles: ['Kelola Artikel', 'Buat artikel baru atau edit artikel teknis yang tampil di beranda dan index.'],
    rentals: ['Kelola Alat Sewa', 'Tambah unit alat baru atau perbarui fungsi, spesifikasi, dan panduan sewa.'],
    publish: ['Publish & Backup', 'Unduh cms-data.json untuk commit ke GitHub Pages atau impor cadangan JSON.']
  };

  function switchView(viewId) {
    navBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.view === viewId));
    views.forEach((v) => v.classList.toggle('is-active', v.id === `view-${viewId}`));
    if (VIEW_META[viewId]) {
      viewTitle.textContent = VIEW_META[viewId][0];
      viewSub.textContent = VIEW_META[viewId][1];
    }
    if (sidebar) sidebar.classList.remove('is-open');
  }

  if (menuToggle && sidebar) {
    menuToggle.addEventListener('click', () => sidebar.classList.toggle('is-open'));
  }

  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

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
    const kFaq = document.getElementById('kpi-faq');
    if (kArt) kArt.textContent = String((cmsData.articles || []).length);
    if (kRen) kRen.textContent = String((cmsData.rentals || []).length);
    if (kFaq) kFaq.textContent = String(((cmsData.homepage && cmsData.homepage.faq) || []).length);
  }

  function refreshJsonPreview() {
    const box = document.getElementById('cms-json-preview');
    if (box) box.value = JSON.stringify(cmsData, null, 2);
  }

  function populateHomepageForm() {
    const hp = cmsData.homepage || {};
    const hero = hp.hero || {};
    document.getElementById('hp-hero-meta').value = hero.meta || '';
    document.getElementById('hp-hero-title').value = hero.title || '';
    document.getElementById('hp-hero-cta').value = hero.ctaText || '';
    document.getElementById('hp-hero-href').value = hero.ctaHref || '';

    const tentang = hp.tentang || {};
    document.getElementById('hp-about-heading').value = tentang.heading || '';
    document.getElementById('hp-about-lead').value = tentang.lead || '';
    document.getElementById('hp-visi-title').value = tentang.visiTitle || '';
    document.getElementById('hp-misi-title').value = tentang.misiTitle || '';
    document.getElementById('hp-visi-text').value = tentang.visiText || '';
    document.getElementById('hp-misi-bullets').value = (tentang.misiBullets || []).join('\n');

    const svcWrap = document.getElementById('hp-layanan-fields');
    svcWrap.innerHTML = (hp.layanan || [])
      .map(
        (s, i) => `
        <div class="cms-card-group">
          <h3>Layanan #${i + 1}</h3>
          <div class="cms-form-grid">
            <div class="cms-field"><label class="cms-label">Judul</label><input class="cms-input" data-svc-title="${i}" value="${escapeAttr(s.title)}"></div>
            <div class="cms-field"><label class="cms-label">Gambar (.webp)</label><input class="cms-input" data-svc-img="${i}" value="${escapeAttr(s.img)}"></div>
            <div class="cms-field cms-field-full"><label class="cms-label">Deskripsi</label><textarea class="cms-textarea" data-svc-desc="${i}">${escapeHtml(s.desc)}</textarea></div>
          </div>
        </div>`
      )
      .join('');

    const timWrap = document.getElementById('hp-tim-fields');
    timWrap.innerHTML = (hp.tim || [])
      .map(
        (m, i) => `
        <div class="cms-card-group">
          <h3>Anggota Tim #${i + 1}</h3>
          <div class="cms-form-grid">
            <div class="cms-field"><label class="cms-label">Nama Lengkap</label><input class="cms-input" data-tim-name="${i}" value="${escapeAttr(m.name)}"></div>
            <div class="cms-field"><label class="cms-label">Jabatan</label><input class="cms-input" data-tim-role="${i}" value="${escapeAttr(m.role)}"></div>
            <div class="cms-field cms-field-full"><label class="cms-label">Foto (.webp)</label><input class="cms-input" data-tim-img="${i}" value="${escapeAttr(m.img)}"></div>
          </div>
        </div>`
      )
      .join('');

    const testWrap = document.getElementById('hp-testimoni-fields');
    testWrap.innerHTML = (hp.testimoni || [])
      .map(
        (t, i) => `
        <div class="cms-card-group">
          <h3>Testimoni #${i + 1}</h3>
          <div class="cms-form-grid">
            <div class="cms-field"><label class="cms-label">Nama / Klien</label><input class="cms-input" data-test-author="${i}" value="${escapeAttr(t.author)}"></div>
            <div class="cms-field"><label class="cms-label">Peran / Proyek</label><input class="cms-input" data-test-role="${i}" value="${escapeAttr(t.role)}"></div>
            <div class="cms-field cms-field-full"><label class="cms-label">Kutipan</label><textarea class="cms-textarea" data-test-quote="${i}">${escapeHtml(t.quote)}</textarea></div>
          </div>
        </div>`
      )
      .join('');

    const faqWrap = document.getElementById('hp-faq-fields');
    faqWrap.innerHTML = (hp.faq || [])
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
    document.getElementById('hp-prefooter-title').value = k.prefooterTitle || '';
    document.getElementById('hp-prefooter-sub').value = k.prefooterSub || '';
    document.getElementById('hp-office-addr').value = k.address || '';
    document.getElementById('hp-phone-disp').value = k.phoneDisplay || '';
    document.getElementById('hp-wa-num').value = k.waNumber || '';
  }

  function escapeHtml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function escapeAttr(s) {
    return escapeHtml(s).replace(/"/g, '&quot;');
  }

  function readHomepageForm() {
    const hp = cmsData.homepage || {};
    hp.hero = {
      meta: document.getElementById('hp-hero-meta').value.trim(),
      title: document.getElementById('hp-hero-title').value.trim(),
      ctaText: document.getElementById('hp-hero-cta').value.trim(),
      ctaHref: document.getElementById('hp-hero-href').value.trim() || '#tentang'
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
        .filter(Boolean)
    };
    hp.layanan = (hp.layanan || []).map((s, i) => ({
      title: document.querySelector(`[data-svc-title="${i}"]`).value.trim(),
      img: document.querySelector(`[data-svc-img="${i}"]`).value.trim(),
      desc: document.querySelector(`[data-svc-desc="${i}"]`).value.trim()
    }));
    hp.tim = (hp.tim || []).map((m, i) => ({
      ...m,
      name: document.querySelector(`[data-tim-name="${i}"]`).value.trim(),
      role: document.querySelector(`[data-tim-role="${i}"]`).value.trim(),
      img: document.querySelector(`[data-tim-img="${i}"]`).value.trim()
    }));
    hp.testimoni = (hp.testimoni || []).map((t, i) => ({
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
      prefooterTitle: document.getElementById('hp-prefooter-title').value.trim(),
      prefooterSub: document.getElementById('hp-prefooter-sub').value.trim(),
      address: document.getElementById('hp-office-addr').value.trim(),
      phoneDisplay: document.getElementById('hp-phone-disp').value.trim(),
      waNumber: document.getElementById('hp-wa-num').value.trim()
    };
    cmsData.homepage = hp;
  }

  document.getElementById('hp-form').addEventListener('submit', (e) => {
    e.preventDefault();
    readHomepageForm();
    saveData('Konten Homepage berhasil disimpan!');
  });

  // Articles Manager
  function renderArticleList(filter = '') {
    const listEl = document.getElementById('art-list');
    const q = filter.toLowerCase();
    const items = (cmsData.articles || []).filter(
      (a) => !q || a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)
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

  function loadArticleIntoForm(slug) {
    const art = (cmsData.articles || []).find((a) => a.slug === slug);
    if (!art) return;
    activeArticleSlug = art.slug;
    document.getElementById('art-editor-heading').textContent = 'Edit Artikel';
    document.getElementById('art-title').value = art.title || '';
    document.getElementById('art-slug').value = art.slug || '';
    document.getElementById('art-category').value = art.category || 'STANDAR TEKNIS';
    document.getElementById('art-kicker').value = art.kicker || '';
    document.getElementById('art-readtime').value = art.readtime || '4 Menit Baca';
    document.getElementById('art-img').value = art.img || 'assets/img/service_daq.webp';
    document.getElementById('art-lead').value = art.lead || '';
    const sec0 = (art.sections && art.sections[0]) || {};
    document.getElementById('art-sec-heading').value = sec0.heading || '';
    document.getElementById('art-paras').value = (sec0.paras || []).join('\n\n');
    document.getElementById('art-inline-img').value = (sec0.inlineImg && sec0.inlineImg.src) || '';
    document.getElementById('art-inline-cap').value = (sec0.inlineImg && sec0.inlineImg.caption) || '';
    document.getElementById('art-preview-link').href = `artikel-detail.html?slug=${encodeURIComponent(art.slug)}`;
    renderArticleList(document.getElementById('art-search').value);
  }

  function startNewArticle() {
    activeArticleSlug = null;
    document.getElementById('art-editor-heading').textContent = 'Buat Artikel Baru';
    document.getElementById('art-title').value = '';
    document.getElementById('art-slug').value = '';
    document.getElementById('art-category').value = 'STANDAR TEKNIS';
    document.getElementById('art-kicker').value = 'STANDAR TEKNIS · ARTIKEL BARU';
    document.getElementById('art-readtime').value = '4 Menit Baca';
    document.getElementById('art-img').value = 'assets/img/service_daq.webp';
    document.getElementById('art-lead').value = '';
    document.getElementById('art-sec-heading').value = 'Pembahasan Teknis';
    document.getElementById('art-paras').value = '';
    document.getElementById('art-inline-img').value = '';
    document.getElementById('art-inline-cap').value = '';
    renderArticleList(document.getElementById('art-search').value);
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
    const paras = document
      .getElementById('art-paras')
      .value.split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const inlineSrc = document.getElementById('art-inline-img').value.trim();
    const inlineCap = document.getElementById('art-inline-cap').value.trim();
    const newItem = {
      slug,
      category: document.getElementById('art-category').value,
      kicker: document.getElementById('art-kicker').value.trim() || document.getElementById('art-category').value,
      title: document.getElementById('art-title').value.trim(),
      lead: document.getElementById('art-lead').value.trim(),
      readtime: document.getElementById('art-readtime').value.trim() || '4 Menit Baca',
      img: document.getElementById('art-img').value.trim() || 'assets/img/service_daq.webp',
      sections: [
        {
          heading: document.getElementById('art-sec-heading').value.trim() || 'Pembahasan Teknis',
          paras: paras.length ? paras : [document.getElementById('art-lead').value.trim()],
          ...(inlineSrc ? { inlineImg: { src: inlineSrc, alt: document.getElementById('art-title').value.trim(), caption: inlineCap } } : {})
        }
      ]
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

  // Global Save, Export, Import, Reset
  document.getElementById('cms-global-save').addEventListener('click', () => {
    readHomepageForm();
    saveData('Semua perubahan berhasil disimpan!');
  });

  function exportJson() {
    const blob = new Blob([JSON.stringify(cmsData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cms-data.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('File cms-data.json diunduh.');
  }

  document.getElementById('btn-export-json').addEventListener('click', exportJson);
  document.getElementById('cms-quick-export').addEventListener('click', exportJson);

  document.getElementById('input-import-json').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        cmsData = JSON.parse(String(reader.result));
        initUI();
        saveData('Data JSON berhasil diimpor!');
      } catch {
        showToast('Format JSON tidak valid.');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('btn-reset-default').addEventListener('click', async () => {
    window.localStorage.removeItem(STORAGE_KEY);
    const res = await fetch('cms-data.json', { cache: 'no-store' });
    if (res.ok) cmsData = await res.json();
    initUI();
    showToast('Data dikembalikan ke default.');
  });

  function initUI() {
    populateHomepageForm();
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
    refreshOverview();
    refreshJsonPreview();
  }

  loadInitialData();
})();
