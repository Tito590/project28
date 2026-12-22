(() => {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 3D Perspective Vibration Telemetry Loading Screen
  const preloader = document.getElementById('p28-preloader');
  const preCanvas = document.getElementById('preloader-3d-canvas');
  const preBar = document.getElementById('preloader-bar-fill');
  const prePct = document.getElementById('preloader-pct');

  if (preloader) {
    let rafPre = 0;
    const hidePreloader = () => {
      if (preBar) preBar.style.width = '100%';
      if (prePct) prePct.textContent = '100%';
      preloader.classList.add('is-done');
      if (rafPre) window.cancelAnimationFrame(rafPre);
    };

    if (reducedMotionQuery.matches) {
      hidePreloader();
    } else {
      const start = performance.now();
      const durationMs = 780;
      const ctxPre = preCanvas && preCanvas.getContext('2d');

      function drawPreloader3D(now) {
        const elapsed = now - start;
        const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
        if (preBar) preBar.style.width = `${pct}%`;
        if (prePct) prePct.textContent = `${String(pct).padStart(2, '0')}%`;

        if (ctxPre && preCanvas) {
          const w = preCanvas.width;
          const h = preCanvas.height;
          const t = elapsed * 0.0055;
          ctxPre.clearRect(0, 0, w, h);

          // 5 layered perspective depth curves (3D modal vibration mesh)
          const layers = 5;
          for (let l = layers - 1; l >= 0; l -= 1) {
            const depth = l / (layers - 1);
            const yBase = h * (0.38 + depth * 0.28);
            const scaleX = 0.72 + (1 - depth) * 0.28;
            ctxPre.beginPath();
            ctxPre.lineWidth = l === 0 ? 1.8 : 1;
            ctxPre.strokeStyle = l === 0 ? '#f5b700' : `rgba(255,255,255,${(0.32 - depth * 0.22).toFixed(2)})`;

            for (let i = 0; i <= 48; i += 1) {
              const u = i / 48;
              const px = w * 0.5 + (u - 0.5) * w * scaleX;
              const env = Math.sin(u * Math.PI);
              const py = yBase + Math.sin(u * 14 - t + l * 0.65) * 18 * env * (1 - depth * 0.35);
              if (i === 0) ctxPre.moveTo(px, py);
              else ctxPre.lineTo(px, py);
            }
            ctxPre.stroke();
          }
        }

        if (elapsed < durationMs) {
          rafPre = window.requestAnimationFrame(drawPreloader3D);
        } else {
          hidePreloader();
        }
      }
      rafPre = window.requestAnimationFrame(drawPreloader3D);
    }
  }

  // 0. Locomotive Scroll v5 + Hero Video Reduced Motion
  let locoScroll = null;
  const heroVideo = document.getElementById('hero-video');
  if (reducedMotionQuery.matches && heroVideo) {
    heroVideo.pause();
  }

  if (!reducedMotionQuery.matches && typeof window.LocomotiveScroll === 'function') {
    try {
      locoScroll = new window.LocomotiveScroll({
        lenisOptions: {
          lerp: 0.085,
          duration: 1.1,
          smoothWheel: true
        }
      });
    } catch {
      locoScroll = null;
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;
      e.preventDefault();
      if (locoScroll && typeof locoScroll.scrollTo === 'function') {
        locoScroll.scrollTo(targetEl, { offset: -86 });
      } else {
        targetEl.scrollIntoView({ behavior: reducedMotionQuery.matches ? 'auto' : 'smooth' });
      }
    });
  });

  // 1. Header scroll state & mobile drawer
  const header = document.getElementById('site-header');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 48);
  }

  let drawerCloseTimer = null;

  function setDrawerOpen(isOpen) {
    if (!menuBtn || !mobileDrawer) return;
    if (drawerCloseTimer) {
      window.clearTimeout(drawerCloseTimer);
      drawerCloseTimer = null;
    }
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    menuBtn.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    if (isOpen) {
      mobileDrawer.hidden = false;
      window.requestAnimationFrame(() => {
        mobileDrawer.classList.add('is-open');
      });
    } else {
      mobileDrawer.classList.remove('is-open');
      drawerCloseTimer = window.setTimeout(() => {
        if (menuBtn.getAttribute('aria-expanded') !== 'true') {
          mobileDrawer.hidden = true;
        }
      }, 260);
    }
  }

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', () => {
      const next = menuBtn.getAttribute('aria-expanded') !== 'true';
      setDrawerOpen(next);
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  // 1b. Tentang Project 28 / Visi & Misi Tab Switcher
  const aboutTabs = document.querySelectorAll('.about-tab[data-about-tab]');
  const aboutPanels = document.querySelectorAll('.about-tab-panel[data-about-panel]');
  aboutTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.aboutTab;
      aboutTabs.forEach((t) => {
        const active = t.dataset.aboutTab === target;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      aboutPanels.forEach((panel) => {
        const active = panel.dataset.aboutPanel === target;
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
      });
    });
  });

  // 2. Bildora Word-by-Word Blur Appear Animation
  // 2. Bildora Word-by-Word Blur Reveal (di-split pada section 7 sebelum IntersectionObserver)

  // 3. Exact Bildora 3D Concave Auto-Rotating Cylinder Slider
  const cylViewport = document.getElementById('cylinder-viewport');
  const cylRotator = document.getElementById('cylinder-rotator');
  let cylAngle = 0;
  let isDragging = false;
  let isPointerDown = false;
  let isHoveringCyl = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartAngle = 0;

  function stepCylinder() {
    if (cylRotator && !reducedMotionQuery.matches) {
      if (!isDragging && !isHoveringCyl) {
        cylAngle = (cylAngle + 0.14) % 360;
      }
      cylRotator.style.transform = `rotateY(${cylAngle.toFixed(2)}deg)`;
      window.requestAnimationFrame(stepCylinder);
    }
  }

  if (cylViewport && cylRotator) {
    if (!reducedMotionQuery.matches) window.requestAnimationFrame(stepCylinder);
    cylViewport.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') isHoveringCyl = true;
    });
    cylViewport.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') isHoveringCyl = false;
      isPointerDown = false;
      isDragging = false;
    });
    cylViewport.addEventListener('pointerdown', (e) => {
      isPointerDown = true;
      isDragging = e.pointerType === 'mouse';
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartAngle = cylAngle;
    });
    window.addEventListener('pointermove', (e) => {
      if (!isPointerDown) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (!isDragging) {
        // On touch: only pause & swipe when horizontal gesture exceeds vertical scroll
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          isDragging = true;
        } else {
          return;
        }
      }
      cylAngle = dragStartAngle + dx * 0.18;
      cylRotator.style.transform = `rotateY(${cylAngle.toFixed(2)}deg)`;
    });
    const endCylSwipe = () => {
      isPointerDown = false;
      isDragging = false;
      isHoveringCyl = false;
    };
    window.addEventListener('pointerup', endCylSwipe);
    window.addEventListener('pointercancel', endCylSwipe);
  }

  // 4. Live Moving Accelerometer Waveform Canvas
  const waveCanvas = document.getElementById('accel-wave-canvas');
  if (waveCanvas && waveCanvas.getContext) {
    const ctx = waveCanvas.getContext('2d');
    let waveTime = 0;

    function drawWave() {
      const w = waveCanvas.width;
      const h = waveCanvas.height;
      const mid = h / 2;
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255, 75, 24, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(w, mid);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(5, 5, 5, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const u = x / w;
        const burst = Math.exp(-Math.pow((u - ((waveTime * 0.22) % 1)) * 5.2, 2)) + 0.15;
        const y = mid + Math.sin(u * 38 - waveTime * 7.5) * 9 * burst;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.strokeStyle = '#f5b700';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const u = x / w;
        const burstCenter = (waveTime * 0.22) % 1;
        const env = Math.exp(-Math.pow((u - burstCenter) * 4.8, 2)) + 0.12;
        const val = Math.sin(u * 52 - waveTime * 11) * Math.cos(u * 15 + waveTime * 2.4);
        const y = mid + val * 20 * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      if (!reducedMotionQuery.matches) {
        waveTime += 0.032;
        window.requestAnimationFrame(drawWave);
      }
    }

    drawWave();
  }

  // 5. Whole Indonesia Google Maps + Modal Popup Outside Map (Zero Scrollbar)
  const PROJECT_PINS = [
    {
      id: 'palembang',
      coords: [-2.9919, 104.7634],
      meta: 'PROYEK TERDOKUMENTASI · PALEMBANG (2021)',
      title: 'Pengujian Getaran Jembatan Ampera',
      desc: 'Pekerjaan: Dynamic loading test menggunakan jaringan sensor akselerometer untuk identifikasi frekuensi natural dan mode shape melalui metode OMA dan EMA.',
      img: 'assets/img/asset_1.webp'
    },
    {
      id: 'jambi',
      coords: [-1.6101, 103.6131],
      meta: 'PROTOTIPE WILAYAH · JAMBI',
      title: 'Prototipe Monitoring Getaran Infrastruktur Jambi',
      desc: 'Cakupan prototipe: Pemantauan getaran struktur jembatan dan bangunan layanan publik menggunakan node sensor akselerometer tri-axial.',
      img: 'assets/img/field_sensor_bridge.webp'
    },
    {
      id: 'pangkalpinang',
      coords: [-2.1316, 106.1169],
      meta: 'PROTOTIPE WILAYAH · PANGKALPINANG',
      title: 'Prototipe Assessment Struktur Pangkalpinang',
      desc: 'Cakupan prototipe: Pengujian respons dinamis bangunan bertingkat dan fasilitas pelabuhan dengan standar evaluasi getaran DIN 4150-3.',
      img: 'assets/img/service_bridge.webp'
    },
    {
      id: 'bsd',
      coords: [-6.3024, 106.6522],
      meta: 'PROYEK TERDOKUMENTASI · TANGERANG (2024)',
      title: 'Pengujian Statik & Dinamis Jembatan BSD',
      desc: 'Pekerjaan: Pengukuran lendutan, regangan, dan respons getaran struktur atas jembatan akibat beban kendaraan terhadap standar kelayakan.',
      img: 'assets/img/asset_3.webp'
    },
    {
      id: 'jogja',
      coords: [-7.7956, 110.3695],
      meta: 'PROTOTIPE WILAYAH · YOGYAKARTA',
      title: 'Prototipe Uji Getaran Struktur Yogyakarta',
      desc: 'Cakupan prototipe: Assessment getaran gedung dan struktur sensitif menggunakan sensor akselerometer presisi tinggi.',
      img: 'assets/img/hero_minimalist_arch.webp'
    },
    {
      id: 'surabaya',
      coords: [-7.2575, 112.7521],
      meta: 'PROTOTIPE WILAYAH · SURABAYA',
      title: 'Prototipe Pemantauan Getaran Surabaya',
      desc: 'Cakupan prototipe: Pengujian getaran gedung bertingkat, fasilitas industri, dan jalan layang perkotaan berbasis akuisisi multi-channel.',
      img: 'assets/img/gallery_arch_1.webp'
    },
    {
      id: 'malang',
      coords: [-7.9585, 112.7124],
      meta: 'KANTOR PUSAT & LAB · KABUPATEN MALANG',
      title: 'Workshop PT Persada Muda Berkarya (Pakis)',
      desc: 'Pusat riset, perakitan hardware sensor akselerometer, firmware akuisisi, dan kalibrasi peralatan uji getaran Project 28.',
      img: 'assets/img/team_field_engineers.webp'
    },
    {
      id: 'pamekasan',
      coords: [-7.1613, 113.4825],
      meta: 'PROTOTIPE WILAYAH · PAMEKASAN',
      title: 'Prototipe Assessment Bangunan Pamekasan',
      desc: 'Cakupan prototipe: Pengukuran getaran struktur bangunan di Madura lengkap dengan analisis spektrum frekuensi dan presentasi hasil.',
      img: 'assets/img/service_daq.webp'
    },
    {
      id: 'kalimantan',
      coords: [-1.2379, 116.8529],
      meta: 'PROTOTIPE WILAYAH · KALIMANTAN',
      title: 'Prototipe Pemantauan Struktur Kalimantan',
      desc: 'Cakupan prototipe: Monitoring getaran struktur jembatan dan fasilitas energi menggunakan sistem telemetri SHMS.',
      img: 'assets/img/gallery_arch_2.webp'
    },
    {
      id: 'sulawesi',
      coords: [-5.1477, 119.4327],
      meta: 'PROTOTIPE WILAYAH · SULAWESI',
      title: 'Prototipe Monitoring Infrastruktur Sulawesi',
      desc: 'Cakupan prototipe: Assessment jembatan dan bangunan komersial menggunakan jaringan sensor akselerometer portabel.',
      img: 'assets/img/gallery_arch_4.webp'
    },
    {
      id: 'papua',
      coords: [-2.5916, 140.669],
      meta: 'PROTOTIPE WILAYAH · PAPUA',
      title: 'Prototipe Assessment Struktur Papua',
      desc: 'Cakupan prototipe: Pengambilan data getaran dan evaluasi kelayakan struktur jembatan bentang panjang serta bangunan vital.',
      img: 'assets/img/service_construction.webp'
    }
  ];

  const mapEl = document.getElementById('indonesia-map');
  const mapModal = document.getElementById('map-popup-modal');
  const mapModalImg = document.getElementById('map-modal-img');
  const mapModalMeta = document.getElementById('map-modal-meta');
  const mapModalTitle = document.getElementById('map-modal-title');
  const mapModalDesc = document.getElementById('map-modal-desc');
  const mapModalClose = document.getElementById('map-modal-close');
  const markerButtons = [];
  let lastMapFocus = null;

  function openMapModal(pinData) {
    if (!mapModal) return;
    lastMapFocus = document.activeElement;
    if (mapModalImg) {
      mapModalImg.src = pinData.img;
      mapModalImg.alt = pinData.title;
    }
    if (mapModalMeta) mapModalMeta.textContent = pinData.meta;
    if (mapModalTitle) mapModalTitle.textContent = pinData.title;
    if (mapModalDesc) mapModalDesc.textContent = pinData.desc;
    mapModal.hidden = false;
    markerButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.pinId === pinData.id);
    });
    if (mapModalClose) mapModalClose.focus();
  }

  function closeMapModal() {
    if (!mapModal || mapModal.hidden) return;
    mapModal.hidden = true;
    markerButtons.forEach((btn) => btn.classList.remove('is-active'));
    if (lastMapFocus && typeof lastMapFocus.focus === 'function') lastMapFocus.focus();
  }

  if (mapModalClose) mapModalClose.addEventListener('click', closeMapModal);
  if (mapModal) {
    mapModal.addEventListener('click', (e) => {
      if (e.target === mapModal) closeMapModal();
    });
  }

  if (mapEl && typeof window.L !== 'undefined') {
    const indonesiaBounds = window.L.latLngBounds([-11.5, 94.5], [6.5, 141.5]);
    const isMobileMap = window.innerWidth < 860 || (window.L.Browser && window.L.Browser.mobile);
    const map = window.L.map(mapEl, {
      scrollWheelZoom: false,
      dragging: !isMobileMap,
      tap: !isMobileMap,
      maxBounds: indonesiaBounds,
      maxBoundsViscosity: 0.95,
      minZoom: 4,
      maxZoom: 16,
      attributionControl: true
    });

    window.L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      maxZoom: 18,
      attribution: '&copy; Google Maps'
    }).addTo(map);

    map.fitBounds([[-10.2, 95.2], [5.8, 140.8]]);

    const activePins = (window.P28_CMS_DATA && Array.isArray(window.P28_CMS_DATA.mapPins) && window.P28_CMS_DATA.mapPins.length)
      ? window.P28_CMS_DATA.mapPins.map((p) => ({ ...p, coords: p.coords || [Number(p.lat), Number(p.lng)] }))
      : PROJECT_PINS;

    activePins.forEach((pin) => {
      const icon = window.L.divIcon({
        className: 'p28-leaflet-pin-wrap',
        html: `<button type="button" class="p28-pin-btn" data-pin-id="${pin.id}" aria-label="Lihat detail ${pin.title}"></button>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      const marker = window.L.marker(pin.coords, { icon }).addTo(map);
      marker.on('click', () => openMapModal(pin));
      const el = marker.getElement();
      const btn = el ? el.querySelector('.p28-pin-btn') : null;
      if (btn) markerButtons.push(btn);
    });
  }

  const officeMapEl = document.getElementById('office-leaflet-map');
  if (officeMapEl && typeof window.L !== 'undefined') {
    const officeCoords = [-7.9585, 112.7124];
    const isMobileOfficeMap = window.innerWidth < 860 || (window.L.Browser && window.L.Browser.mobile);
    const officeMap = window.L.map(officeMapEl, {
      center: officeCoords,
      zoom: 15,
      scrollWheelZoom: false,
      dragging: !isMobileOfficeMap,
      tap: !isMobileOfficeMap,
      attributionControl: true
    });
    window.L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      maxZoom: 18,
      attribution: '&copy; Google Maps'
    }).addTo(officeMap);
    const officeIcon = window.L.divIcon({
      className: 'p28-leaflet-pin-wrap',
      html: '<span class="p28-office-pin" aria-hidden="true"></span>',
      iconSize: [22, 22],
      iconAnchor: [11, 11]
    });
    window.L.marker(officeCoords, { icon: officeIcon })
      .addTo(officeMap)
      .bindPopup('<strong>PT Persada Muda Berkarya</strong><br>Pakis, Kab. Malang');
  }

  // 6. Pinned Scroll-Driven Full-Bleed Image Swap ("Proyek & Metodologi")
  // Pinned stays locked in place while only the image/text changes as user scrolls
  const vpOuter = document.getElementById('vprojects-track-outer');
  const vpSlides = Array.from(document.querySelectorAll('.vp-slide'));
  let activeVp = 0;

  function setVpSlide(nextIdx) {
    if (vpSlides.length === 0) return;
    const clamped = Math.max(0, Math.min(vpSlides.length - 1, nextIdx));
    if (clamped === activeVp && vpSlides[clamped].classList.contains('is-active')) return;
    activeVp = clamped;
    vpSlides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === activeVp);
    });
  }

  function updateVpOnScroll() {
    if (!vpOuter || vpSlides.length === 0) return;
    const rect = vpOuter.getBoundingClientRect();
    const scrollable = Math.max(1, vpOuter.offsetHeight - window.innerHeight);
    if (window.innerWidth >= 960) {
      if (rect.top > 0) {
        setVpSlide(0);
      } else if (rect.bottom <= window.innerHeight) {
        setVpSlide(vpSlides.length - 1);
      } else {
        const progress = Math.max(0, Math.min(0.9999, -rect.top / scrollable));
        setVpSlide(Math.floor(progress * vpSlides.length));
      }
    }
  }

  if (vpSlides.length > 0) setVpSlide(0);

  // 7. Timeline Progress & Blur/Reveal IntersectionObserver
  const timelineWrapper = document.getElementById('timeline-wrapper');
  const timelineProgress = document.getElementById('timeline-progress');
  const timelineItems = document.querySelectorAll('[data-timeline-item]');

  function updateTimelineProgress() {
    if (!timelineWrapper || !timelineProgress) return;
    const rect = timelineWrapper.getBoundingClientRect();
    const mid = window.innerHeight * 0.58;
    const ratio = Math.max(0, Math.min(1, (mid - rect.top) / Math.max(1, rect.height)));
    timelineProgress.style.height = `${(ratio * 100).toFixed(1)}%`;
    timelineItems.forEach((item) => {
      item.classList.toggle('is-active', item.getBoundingClientRect().top <= mid);
    });
  }

  function splitBlurWords(root) {
    const isHeading = /^H[1-3]$/.test(root.tagName);
    const stepMs = isHeading ? 75 : 28;
    const maxDelayMs = isHeading ? 800 : 520;
    let idx = 0;

    function walk(node) {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const text = child.nodeValue || '';
          if (!text.trim()) return;
          const frag = document.createDocumentFragment();
          const parts = text.split(/(\s+)/);
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(' '));
            } else {
              const span = document.createElement('span');
              span.className = 'blur-word';
              span.style.setProperty('--word-delay', `${Math.min(idx * stepMs, maxDelayMs)}ms`);
              span.textContent = part;
              frag.appendChild(span);
              idx += 1;
            }
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
          walk(child);
        }
      });
    }

    walk(root);
  }

  const blurNodes = document.querySelectorAll('.blur-reveal');
  const isMobileMotion = window.innerWidth < 860;
  if (!reducedMotionQuery.matches) {
    blurNodes.forEach((el) => {
      // On mobile, keep 1 single GPU layer per heading/paragraph (no per-word DOM split) for 60fps
      if (isMobileMotion) return;
      el.classList.add('is-word-split');
      splitBlurWords(el);
    });
  }

  const revealNodes = document.querySelectorAll('.reveal-up, .blur-reveal');
  if ('IntersectionObserver' in window && !reducedMotionQuery.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealNodes.forEach((el) => observer.observe(el));
  } else {
    revealNodes.forEach((el) => el.classList.add('is-visible'));
  }

  window.addEventListener('scroll', () => {
    updateHeaderState();
    updateTimelineProgress();
    updateVpOnScroll();
  }, { passive: true });
  updateHeaderState();
  updateTimelineProgress();
  updateVpOnScroll();

  // 8. Hansford Sensors Vibration Calculator + DIN 4150-3 Threshold Evaluation
  const calcForm = document.getElementById('calc-form');
  const calcHz = document.getElementById('calc-hz');
  const calcCpm = document.getElementById('calc-cpm');
  const calcCat = document.getElementById('calc-cat');
  const calcAccG = document.getElementById('calc-acc-g');
  const calcAccSmall = document.getElementById('calc-acc-mms2');
  const calcAccLarge = document.getElementById('calc-acc-ms2');
  const calcVelSmall = document.getElementById('calc-vel-mms');
  const calcVelLarge = document.getElementById('calc-vel-ms');
  const calcDispSmall = document.getElementById('calc-disp-um');
  const calcDispLarge = document.getElementById('calc-disp-mm');
  const unitMetricBtn = document.getElementById('unit-metric');
  const unitImperialBtn = document.getElementById('unit-imperial');
  const calcError = document.getElementById('calc-error');
  const outPpv = document.getElementById('out-ppv');
  const outRatio = document.getElementById('out-ratio');
  const outPpvMobile = document.getElementById('out-ppv-mobile');
  const outRatioMobile = document.getElementById('out-ratio-mobile');
  const outBadge = document.getElementById('out-status-badge');
  const outStatusDesc = document.getElementById('out-status-desc');
  const calcReset = document.getElementById('calc-reset');

  const lblAccSmall = document.getElementById('lbl-acc-small');
  const lblAccLarge = document.getElementById('lbl-acc-large');
  const lblVelSmall = document.getElementById('lbl-vel-small');
  const lblVelLarge = document.getElementById('lbl-vel-large');
  const lblDispSmall = document.getElementById('lbl-disp-small');
  const lblDispLarge = document.getElementById('lbl-disp-large');

  const G_SI = 9.8067; // Hansford Sensors standard gravity factor
  const IN_PER_MM = 0.03937007874;
  const FT_PER_M = 3.28084;
  const MILS_PER_MM = 39.37007874;

  const DIN_LIMITS = {
    commercial: { limit: 20, label: 'Gedung Industri & Komersial' },
    residential: { limit: 5, label: 'Gedung Hunian & Perkantoran' },
    heritage: { limit: 3, label: 'Struktur Sensitif / Cagar Budaya' }
  };

  let calcUnit = 'metric';
  let stateFreqHz = 8;
  let stateAccG = 0.15 / G_SI;

  function fmtVal(n, decimals) {
    if (!Number.isFinite(n)) return '0';
    if (typeof decimals === 'number') return n.toFixed(decimals);
    const abs = Math.abs(n);
    if (abs === 0) return '0';
    if (abs >= 100) return n.toFixed(1);
    if (abs >= 1) return n.toFixed(2);
    if (abs >= 0.01) return n.toFixed(3);
    return n.toFixed(4);
  }

  function renderUnitLabels() {
    const isImp = calcUnit === 'imperial';
    if (lblAccSmall) lblAccSmall.textContent = isImp ? 'in/sec²' : 'mm/sec²';
    if (lblAccLarge) lblAccLarge.textContent = isImp ? 'ft/sec²' : 'm/sec²';
    if (lblVelSmall) lblVelSmall.textContent = isImp ? 'in/sec' : 'mm/sec';
    if (lblVelLarge) lblVelLarge.textContent = isImp ? 'ft/sec' : 'm/sec';
    if (lblDispSmall) lblDispSmall.textContent = isImp ? 'mils (thou)' : 'µm';
    if (lblDispLarge) lblDispLarge.textContent = isImp ? 'in' : 'mm';
    if (unitMetricBtn) {
      unitMetricBtn.classList.toggle('is-active', !isImp);
      unitMetricBtn.setAttribute('aria-pressed', String(!isImp));
    }
    if (unitImperialBtn) {
      unitImperialBtn.classList.toggle('is-active', isImp);
      unitImperialBtn.setAttribute('aria-pressed', String(isImp));
    }
  }

  function renderCalcOutputs(skipField) {
    if (!calcError) return;
    if (!Number.isFinite(stateFreqHz) || stateFreqHz <= 0 || !Number.isFinite(stateAccG) || stateAccG < 0) {
      calcError.textContent = 'Masukkan frekuensi > 0 Hz (atau > 0 CPM) dan amplitudo >= 0.';
      calcError.hidden = false;
      return;
    }
    calcError.hidden = true;

    const omega = 2 * Math.PI * stateFreqHz;
    const accMmS2 = stateAccG * 9806.7;
    const accMS2 = stateAccG * G_SI;
    const velMmS = accMmS2 / omega;
    const velMS = velMmS / 1000;
    const dispMm = accMmS2 / (omega * omega);
    const dispUm = dispMm * 1000;

    if (skipField !== 'hz' && calcHz) calcHz.value = fmtVal(stateFreqHz, stateFreqHz % 1 === 0 ? 0 : 2);
    if (skipField !== 'cpm' && calcCpm) calcCpm.value = fmtVal(stateFreqHz * 60, 0);

    if (skipField !== 'acc_g' && calcAccG) calcAccG.value = fmtVal(stateAccG);

    if (calcUnit === 'metric') {
      if (skipField !== 'acc_small' && calcAccSmall) calcAccSmall.value = fmtVal(accMmS2);
      if (skipField !== 'acc_large' && calcAccLarge) calcAccLarge.value = fmtVal(accMS2);
      if (skipField !== 'vel_small' && calcVelSmall) calcVelSmall.value = fmtVal(velMmS);
      if (skipField !== 'vel_large' && calcVelLarge) calcVelLarge.value = fmtVal(velMS);
      if (skipField !== 'disp_small' && calcDispSmall) calcDispSmall.value = fmtVal(dispUm);
      if (skipField !== 'disp_large' && calcDispLarge) calcDispLarge.value = fmtVal(dispMm);
    } else {
      if (skipField !== 'acc_small' && calcAccSmall) calcAccSmall.value = fmtVal(accMmS2 * IN_PER_MM);
      if (skipField !== 'acc_large' && calcAccLarge) calcAccLarge.value = fmtVal(accMS2 * FT_PER_M);
      if (skipField !== 'vel_small' && calcVelSmall) calcVelSmall.value = fmtVal(velMmS * IN_PER_MM);
      if (skipField !== 'vel_large' && calcVelLarge) calcVelLarge.value = fmtVal(velMS * FT_PER_M);
      if (skipField !== 'disp_small' && calcDispSmall) calcDispSmall.value = fmtVal(dispMm * MILS_PER_MM);
      if (skipField !== 'disp_large' && calcDispLarge) calcDispLarge.value = fmtVal(dispMm * IN_PER_MM);
    }

    const catInfo = (calcCat && DIN_LIMITS[calcCat.value]) || DIN_LIMITS.commercial;
    const ratioPct = (velMmS / catInfo.limit) * 100;

    if (outPpv) outPpv.textContent = `${velMmS.toFixed(2)} mm/s`;
    if (outRatio) outRatio.textContent = `${ratioPct.toFixed(1)}%`;
    if (outPpvMobile) outPpvMobile.textContent = `${velMmS.toFixed(2)} mm/s`;
    if (outRatioMobile) outRatioMobile.textContent = `${ratioPct.toFixed(1)}%`;

    if (outBadge && outStatusDesc) {
      outBadge.className = 'status-badge';
      if (ratioPct < 60) {
        outBadge.classList.add('status-safe');
        outBadge.textContent = 'AMAN DI BAWAH BATAS';
        outStatusDesc.textContent = `Di bawah batas indikasi awal ${catInfo.limit} mm/s (${catInfo.label}).`;
      } else if (ratioPct <= 100) {
        outBadge.classList.add('status-warn');
        outBadge.textContent = 'MENDEKATI AMBANG BATAS';
        outStatusDesc.textContent = `Mencapai ${ratioPct.toFixed(1)}% dari batas ${catInfo.limit} mm/s (${catInfo.label}).`;
      } else {
        outBadge.classList.add('status-danger');
        outBadge.textContent = 'MELEBIHI AMBANG BATAS';
        outStatusDesc.textContent = `Melampaui batas ${catInfo.limit} mm/s (${catInfo.label}). Disarankan assessment lapangan.`;
      }
    }
  }

  function solveFromField(fieldKey, rawVal) {
    const val = Number.parseFloat(rawVal);
    if (!Number.isFinite(val) || val < 0) {
      calcError.textContent = 'Nilai getaran harus berupa angka non-negatif (>= 0).';
      calcError.hidden = false;
      return;
    }
    if (!Number.isFinite(stateFreqHz) || stateFreqHz <= 0) {
      calcError.textContent = 'Masukkan frekuensi > 0 Hz terlebih dahulu.';
      calcError.hidden = false;
      return;
    }
    const omega = 2 * Math.PI * stateFreqHz;
    const isImp = calcUnit === 'imperial';

    if (fieldKey === 'acc_g') {
      stateAccG = val;
    } else if (fieldKey === 'acc_small') {
      stateAccG = (isImp ? val / IN_PER_MM : val) / 9806.7;
    } else if (fieldKey === 'acc_large') {
      stateAccG = (isImp ? val / FT_PER_M : val) / G_SI;
    } else if (fieldKey === 'vel_small') {
      const velMmS = isImp ? val / IN_PER_MM : val;
      stateAccG = (velMmS * omega) / 9806.7;
    } else if (fieldKey === 'vel_large') {
      const velMmS = isImp ? (val / FT_PER_M) * 1000 : val * 1000;
      stateAccG = (velMmS * omega) / 9806.7;
    } else if (fieldKey === 'disp_small') {
      const dispMm = isImp ? val / MILS_PER_MM : val / 1000;
      stateAccG = (dispMm * omega * omega) / 9806.7;
    } else if (fieldKey === 'disp_large') {
      const dispMm = isImp ? val / IN_PER_MM : val;
      stateAccG = (dispMm * omega * omega) / 9806.7;
    }
    renderCalcOutputs(fieldKey);
  }

  if (calcForm) {
    if (calcHz) {
      calcHz.addEventListener('input', () => {
        const hz = Number.parseFloat(calcHz.value);
        if (!Number.isFinite(hz) || hz <= 0) {
          calcError.textContent = 'Frekuensi harus > 0 Hz.';
          calcError.hidden = false;
          return;
        }
        stateFreqHz = hz;
        renderCalcOutputs('hz');
      });
    }

    if (calcCpm) {
      calcCpm.addEventListener('input', () => {
        const cpm = Number.parseFloat(calcCpm.value);
        if (!Number.isFinite(cpm) || cpm <= 0) {
          calcError.textContent = 'CPM harus > 0.';
          calcError.hidden = false;
          return;
        }
        stateFreqHz = cpm / 60;
        renderCalcOutputs('cpm');
      });
    }

    document.querySelectorAll('[data-calc-field]').forEach((inputEl) => {
      inputEl.addEventListener('input', () => {
        solveFromField(inputEl.dataset.calcField, inputEl.value);
      });
    });

    if (calcCat) calcCat.addEventListener('change', () => renderCalcOutputs());

    [unitMetricBtn, unitImperialBtn].forEach((tabBtn) => {
      if (!tabBtn) return;
      tabBtn.addEventListener('click', () => {
        calcUnit = tabBtn.dataset.unit === 'imperial' ? 'imperial' : 'metric';
        renderUnitLabels();
        renderCalcOutputs();
      });
    });

    calcForm.addEventListener('submit', (e) => {
      e.preventDefault();
      renderCalcOutputs();
    });

    document.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        stateAccG = Number.parseFloat(btn.dataset.g || '0.0153');
        stateFreqHz = Number.parseFloat(btn.dataset.freq || '8');
        if (calcCat && btn.dataset.cat) calcCat.value = btn.dataset.cat;
        renderCalcOutputs();
      });
    });

    if (calcReset) {
      calcReset.addEventListener('click', () => {
        calcUnit = 'metric';
        stateFreqHz = 8;
        stateAccG = 0.15 / G_SI;
        if (calcCat) calcCat.value = 'commercial';
        renderUnitLabels();
        renderCalcOutputs();
      });
    }

    renderUnitLabels();
    renderCalcOutputs();
  }

  // Mobile Calculator Parameter Tabs (Acceleration / Velocity / Displacement)
  const calcMobileTabs = document.querySelectorAll('.calc-mobile-tab[data-calc-tab]');
  const calcParamPanels = document.querySelectorAll('.calc-param-col[data-calc-panel]');
  calcMobileTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.calcTab;
      calcMobileTabs.forEach((t) => {
        const active = t.dataset.calcTab === target;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      calcParamPanels.forEach((panel) => {
        panel.classList.toggle('is-mobile-active', panel.dataset.calcPanel === target);
      });
    });
  });

  // 9. iNEXT Meet the People Switcher (3 tim inti)
  const PEOPLE_DATA = {
    rauzan: {
      img: 'assets/img/team_rauzan_portrait.webp',
      alt: 'Rauzan Fikri M., S.T., M.T.',
      company: 'Project 28',
      role: 'CEO & Hardware Design'
    },
    pandy: {
      img: 'assets/img/team_pandy_portrait.webp',
      alt: 'Pandy Aldrige S.',
      company: 'Project 28',
      role: 'Embedded Programming Lead'
    },
    yoga: {
      img: 'assets/img/team_yoga_portrait.webp',
      alt: 'Yoga Saputra H.K.',
      company: 'Project 28',
      role: 'Software Development & SHMS'
    }
  };
  const inextPhoto = document.getElementById('inext-photo');
  const inextCompany = document.getElementById('inext-company');
  const inextRole = document.getElementById('inext-role');
  const inextBtns = document.querySelectorAll('.inext-name-btn[data-person]');
  function selectPerson(key) {
    const item = PEOPLE_DATA[key];
    if (!item || !inextPhoto) return;
    inextPhoto.src = item.img;
    inextPhoto.alt = item.alt;
    if (inextCompany) inextCompany.textContent = item.company;
    if (inextRole) inextRole.textContent = item.role;
    inextBtns.forEach((b) => {
      const active = b.dataset.person === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
  }
  inextBtns.forEach((btn) => {
    btn.addEventListener('mouseenter', () => selectPerson(btn.dataset.person));
    btn.addEventListener('focus', () => selectPerson(btn.dataset.person));
    btn.addEventListener('click', () => selectPerson(btn.dataset.person));
  });

  // Mobile iNEXT-style vertical scroll-revealed cards (1 card reveals per scroll step)
  const mobilePeopleCards = document.querySelectorAll('.inext-mobile-card');
  if (mobilePeopleCards.length && 'IntersectionObserver' in window) {
    const peopleObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            peopleObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.22 }
    );
    mobilePeopleCards.forEach((card) => peopleObserver.observe(card));
  } else {
    mobilePeopleCards.forEach((card) => card.classList.add('is-revealed'));
  }

  // 10. Inext-style FAQ Accordion
  document.querySelectorAll('.faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const panel = item ? item.querySelector('.faq-panel') : null;
      if (!item || !panel) return;
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!isOpen));
      item.classList.toggle('is-open', !isOpen);
      panel.hidden = isOpen;
    });
  });

  // 11. Testimonial Slider (supports up to 10+ items, auto-slide, prev/next, dots, swipe)
  function initTestimonialSlider() {
    const track = document.getElementById('testimonial-track');
    const viewport = document.getElementById('testimonial-viewport');
    const dotsWrap = document.getElementById('testimonial-dots');
    const counterEl = document.getElementById('testimonial-counter');
    const prevBtn = document.getElementById('testi-prev');
    const nextBtn = document.getElementById('testi-next');
    if (!track || !viewport) return;

    let currentIdx = 0;
    let autoTimer = null;
    let swipeStartX = 0;

    function perView() {
      if (window.innerWidth >= 960) return 3;
      if (window.innerWidth >= 680) return 2;
      return 1;
    }

    function maxIndex() {
      return Math.max(0, track.children.length - perView());
    }

    function renderDots() {
      if (!dotsWrap) return;
      const totalStops = maxIndex() + 1;
      dotsWrap.innerHTML = '';
      for (let i = 0; i < totalStops; i += 1) {
        const d = document.createElement('button');
        d.type = 'button';
        d.className = `testimonial-dot${i === currentIdx ? ' is-active' : ''}`;
        d.setAttribute('aria-label', `Testimoni halaman ${i + 1}`);
        d.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(d);
      }
    }

    function goTo(idx) {
      const m = maxIndex();
      currentIdx = idx < 0 ? m : idx > m ? 0 : idx;
      const card = track.children[currentIdx];
      const offset = card ? card.offsetLeft : 0;
      track.style.transform = `translate3d(-${offset}px, 0, 0)`;
      if (counterEl) {
        const total = track.children.length;
        counterEl.textContent = `${String(currentIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      }
      if (dotsWrap) {
        Array.from(dotsWrap.children).forEach((d, i) => d.classList.toggle('is-active', i === currentIdx));
      }
    }

    function startAuto() {
      window.clearInterval(autoTimer);
      if (!reducedMotionQuery.matches && maxIndex() > 0) {
        autoTimer = window.setInterval(() => goTo(currentIdx + 1), 4500);
      }
    }

    if (prevBtn) prevBtn.onclick = () => { goTo(currentIdx - 1); startAuto(); };
    if (nextBtn) nextBtn.onclick = () => { goTo(currentIdx + 1); startAuto(); };
    viewport.onpointerdown = (e) => { swipeStartX = e.clientX; };
    viewport.onpointerup = (e) => {
      const dx = e.clientX - swipeStartX;
      if (Math.abs(dx) > 40) {
        goTo(currentIdx + (dx < 0 ? 1 : -1));
        startAuto();
      }
    };
    viewport.onmouseenter = () => window.clearInterval(autoTimer);
    viewport.onmouseleave = startAuto;

    renderDots();
    goTo(0);
    startAuto();
    window.addEventListener('resize', () => {
      renderDots();
      goTo(Math.min(currentIdx, maxIndex()));
    }, { passive: true });
  }

  initTestimonialSlider();
  window.P28_INIT_TESTIMONIAL_SLIDER = initTestimonialSlider;

  // 10. Article Modal (fallback)
  const ARTICLES = {
    ppv: {
      kicker: 'STANDAR TEKNIS · PARAMETER GETARAN',
      title: 'Memahami Ambang Batas Getaran DIN 4150-3',
      paragraphs: [
        'Sensor akselerometer mengukur percepatan getaran (m/s2), sedangkan standar keamanan bangunan DIN 4150-3 menggunakan kecepatan partikel puncak atau Peak Particle Velocity (PPV) dalam mm/s.',
        'Hubungan harmonik mengonversi percepatan puncak a dan frekuensi dominan f menjadi PPV = (a / (2 x pi x f)) x 1000. Getaran berfrekuensi rendah pada percepatan yang sama menghasilkan PPV serta perpindahan yang lebih besar.',
        'Dengan sensor tri-axial dan analisis spektrum FFT, tim engineer mengevaluasi keamanan struktur gedung, jembatan, hingga rumah tinggal secara objektif.'
      ]
    },
    shms: {
      kicker: 'ANALISIS & TELEMETRI · SHMS',
      title: 'Protokol Komunikasi Nirkabel untuk Monitoring Jembatan',
      paragraphs: [
        'Pemantauan struktur jembatan memerlukan transmisi data yang stabil antara node sensor dan server analitik. Project 28 memadukan IEEE 802.11 (Wi-Fi) untuk throughput waveform tinggi, Zigbee (IEEE 802.15.4) untuk jaringan lokal, dan LoRa untuk jarak jauh berdaya rendah.',
        'Pemilihan protokol disesuaikan dengan sampling rate, panjang bentang jembatan, serta ketersediaan catu daya di lokasi pengujian.'
      ]
    },
    ujivibrasi: {
      kicker: 'METODE · PENGUJIAN',
      title: 'Pengujian Vibrasi pada Struktur Bangunan',
      paragraphs: [
        'Getaran berlebih atau tidak terkontrol dapat menjadi indikasi masalah struktural, keausan material, atau kesalahan desain.',
        'Pada gedung dan jembatan, pengujian getaran mengevaluasi perilaku struktur terhadap beban dinamis seperti lalu lintas, angin, dan aktivitas manusia. Data yang diperoleh dipakai untuk mengidentifikasi frekuensi alami, rasio redaman, serta perubahan karakteristik struktur akibat kerusakan atau penuaan.'
      ]
    },
    vibrationmeter: {
      kicker: 'INSTRUMEN · ALAT UKUR',
      title: 'Vibration Meter: Alat Penting Mengukur Getaran',
      paragraphs: [
        'Vibration meter membaca tiga parameter: akselerasi (m/s² atau g), kecepatan (mm/s), dan perpindahan (µm).',
        'Akselerasi peka pada frekuensi tinggi seperti kerusakan bantalan mesin, kecepatan dipakai untuk standar keamanan struktur seperti DIN 4150-3, dan perpindahan relevan untuk getaran frekuensi rendah seperti goyangan gedung tinggi.'
      ]
    }
  };

  const modal = document.getElementById('article-modal');
  const modalKicker = document.getElementById('modal-kicker');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');
  let lastFocusedEl = null;

  function openArticleModal(key) {
    const item = ARTICLES[key];
    if (!modal || !item) return;
    lastFocusedEl = document.activeElement;
    if (modalKicker) modalKicker.textContent = item.kicker;
    if (modalTitle) modalTitle.textContent = item.title;
    if (modalBody) {
      modalBody.replaceChildren(
        ...item.paragraphs.map((text) => {
          const p = document.createElement('p');
          p.textContent = text;
          return p;
        })
      );
    }
    modal.hidden = false;
    if (modalClose) modalClose.focus();
  }

  function closeArticleModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
  }

  document.querySelectorAll('.btn-article-link[data-article]').forEach((btn) => {
    btn.addEventListener('click', () => openArticleModal(btn.dataset.article));
  });
  if (modalClose) modalClose.addEventListener('click', closeArticleModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeArticleModal(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeArticleModal();
      closeMapModal();
      setDrawerOpen(false);
    }
  });
})();
