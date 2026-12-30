/* ==========================================================================
   CEMNT INTERACTIVE EDITION — Cinema Motion, Theme Switch, Drink Lab & Tour
   Uses real high-res photography + Lenis + GSAP ScrollTrigger (graceful fallback)
   ========================================================================== */

(function () {
  const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE_POINTER = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. DAY / NIGHT ARCHITECTURAL THEME SWITCH (08:00 AM ⇄ 11:00 PM)
     ------------------------------------------------------------------------ */
  const htmlEl = document.documentElement;
  const savedTheme = localStorage.getItem('cemnt-theme') || 'day';
  htmlEl.setAttribute('data-theme', savedTheme);

  function syncThemeButtons() {
    const isNight = htmlEl.getAttribute('data-theme') === 'night';
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      const label = btn.querySelector('.theme-toggle__label');
      if (label) label.textContent = isNight ? '23:00 Night' : '08:00 Day';
      btn.setAttribute('aria-pressed', String(isNight));
    });
  }

  document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = htmlEl.getAttribute('data-theme') === 'night' ? 'day' : 'night';
      htmlEl.setAttribute('data-theme', next);
      localStorage.setItem('cemnt-theme', next);
      syncThemeButtons();
    });
  });
  syncThemeButtons();

  /* ------------------------------------------------------------------------
     2. CINEMA PRELOADER CURTAIN (Plays once per session, ultra-fast)
     ------------------------------------------------------------------------ */
  const curtain = document.getElementById('cemntCurtain');
  if (curtain) {
    if (REDUCED || sessionStorage.getItem('cemnt-intro-played') === '1') {
      curtain.classList.add('is-hidden');
    } else {
      sessionStorage.setItem('cemnt-intro-played', '1');
      if (window.gsap) {
        const tl = window.gsap.timeline({
          onComplete: () => curtain.classList.add('is-hidden')
        });
        tl.to(curtain.querySelector('.curtain__logo'), { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out' })
          .to(curtain.querySelector('.curtain__bar span'), { scaleX: 1, duration: 0.55, ease: 'power2.inOut' }, '-=0.18')
          .to(curtain, { scaleY: 0, duration: 0.62, ease: 'power4.inOut' }, '+=0.08');
      } else {
        setTimeout(() => curtain.classList.add('is-hidden'), 650);
      }
    }
  }

  /* ------------------------------------------------------------------------
     3. LENIS SMOOTH INERTIA SCROLL + GSAP SCROLLTRIGGER CHOREOGRAPHY
     ------------------------------------------------------------------------ */
  if (!REDUCED && window.Lenis) {
    const lenis = new window.Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      smoothTouch: false
    });
    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  if (!REDUCED && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    // Subtle hero parallax & ambient word drift
    const heroWord = document.querySelector('.hero__ambient-word');
    if (heroWord) {
      window.gsap.to(heroWord, {
        yPercent: -24,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }
    const heroLogo = document.querySelector('.hero__center');
    if (heroLogo) {
      window.gsap.to(heroLogo, {
        yPercent: 22,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }

    // Scroll-scrubbed kinetic typography lines
    document.querySelectorAll('[data-kinetic]').forEach((row) => {
      const dir = Number(row.dataset.kinetic || 1);
      window.gsap.fromTo(
        row,
        { xPercent: dir > 0 ? -8 : 2 },
        {
          xPercent: dir > 0 ? 4 : -10,
          ease: 'none',
          scrollTrigger: {
            trigger: '.kinetic-band',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6
          }
        }
      );
    });

    // Subtle image parallax on About split & closing banner
    document.querySelectorAll('.about-split__media img, .closing-banner__bg').forEach((img) => {
      window.gsap.fromTo(
        img,
        { scale: 1.1, yPercent: -5 },
        {
          scale: 1.0,
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: img.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    });
  }

  /* ------------------------------------------------------------------------
     4. INTERACTIVE ARCHITECTURAL HOTSPOT TOUR (Real Photos + Cobalt Pins)
     ------------------------------------------------------------------------ */
  const tourTabs = document.querySelectorAll('[data-tour-zone]');
  if (tourTabs.length) {
    const ZONES = {
      bar: {
        eyebrow: '01 / Ground Floor',
        title: 'The Concrete Brew Bar',
        desc: 'Poured-concrete counter built for precision—single-origin V60 pour-overs, slow-dripped Vietnamese phin coffees, and hand-whisked ceremonial matcha.',
        bestHour: '08:00 – 11:30 AM',
        seating: 'Bar + Bench',
        ctaLabel: 'Explore Menu',
        ctaHref: 'menu.html',
        hints: {
          '1': 'La Marzocco-style matte espresso bar dialing in daily single-origin lots.',
          '2': 'Dedicated V60 & Vietnamese phin station poured over crystal clear ice.'
        }
      },
      spiral: {
        eyebrow: '02 / Centerpiece',
        title: 'The Blue Spiral Staircase',
        desc: 'Our sculptural #0049AF cobalt steel spiral cuts straight through board-formed raw concrete walls—flooded with diagonal sunlight all morning.',
        bestHour: '09:30 AM – 01:00 PM',
        seating: 'Mezzanine Access',
        ctaLabel: 'Read Our Story',
        ctaHref: 'about.html',
        hints: {
          '1': 'Custom powder-coated cobalt steel spiral linking main bar to upper level.',
          '2': 'Natural north-east window grid casting crisp architectural shadows.'
        }
      },
      rooftop: {
        eyebrow: '03 / Upper Deck',
        title: 'Rooftop & Focus Room',
        desc: 'Step upstairs for sunlit communal concrete tables framed by blue steel windows, lush greenery, and a quiet setup built for pitches and meetings.',
        bestHour: '04:30 – 09:00 PM',
        seating: 'Groups & Meetings',
        ctaLabel: 'Reserve Setup',
        ctaHref: 'contact.html?inquiry=meeting',
        hints: {
          '1': 'Monolithic concrete table suited for founder syncs and presentations.',
          '2': 'Floor-to-ceiling cobalt steel framing opening toward rooftop greenery.'
        }
      },
      night: {
        eyebrow: '04 / After Dark',
        title: 'Vinyl & SCORCH Sessions',
        desc: 'When the sun drops, raw concrete transforms under cobalt architectural washes—hosting intimate listening nights, pop-ups, and community takeovers.',
        bestHour: '07:00 PM – 12:00 AM',
        seating: 'Standing + Lounge',
        ctaLabel: 'See Events',
        ctaHref: 'events.html',
        hints: {
          '1': 'Raw poured concrete DJ booth hosting vinyl & indie listening sessions.',
          '2': 'Cobalt architectural wall wash lighting up BNR Hills evenings.'
        }
      }
    };

    const slides = document.querySelectorAll('.tour-slide');
    const titleEl = document.getElementById('tourTitle');
    const eyeEl = document.getElementById('tourEyebrow');
    const descEl = document.getElementById('tourDesc');
    const hourEl = document.getElementById('tourHour');
    const seatEl = document.getElementById('tourSeat');
    const ctaEl = document.getElementById('tourCta');
    const hintEl = document.getElementById('tourHint');

    function setZone(key) {
      const z = ZONES[key];
      if (!z) return;
      tourTabs.forEach(t => t.classList.toggle('is-active', t.dataset.tourZone === key));
      slides.forEach(s => s.classList.toggle('is-active', s.dataset.zone === key));
      if (eyeEl) eyeEl.textContent = z.eyebrow;
      if (titleEl) titleEl.textContent = z.title;
      if (descEl) descEl.textContent = z.desc;
      if (hourEl) hourEl.textContent = z.bestHour;
      if (seatEl) seatEl.textContent = z.seating;
      if (ctaEl) {
        ctaEl.textContent = z.ctaLabel;
        ctaEl.href = z.ctaHref;
      }
      if (hintEl) hintEl.textContent = z.hints['1'];
      document.querySelectorAll('.hotspot').forEach(p => {
        p.classList.toggle('is-active', p.dataset.zone === key && p.dataset.pin === '1');
      });
    }

    tourTabs.forEach(tab => tab.addEventListener('click', () => setZone(tab.dataset.tourZone)));
    document.querySelectorAll('.hotspot').forEach(pin => {
      pin.addEventListener('click', () => {
        const z = ZONES[pin.dataset.zone];
        if (!z) return;
        document.querySelectorAll(`.hotspot[data-zone="${pin.dataset.zone}"]`).forEach(p => {
          p.classList.toggle('is-active', p === pin);
        });
        if (hintEl) hintEl.textContent = z.hints[pin.dataset.pin] || '';
      });
    });

    setZone('bar');
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE "FIND YOUR POUR" DRINK LAB (Real Photography Matchmaker)
     ------------------------------------------------------------------------ */
  const labResult = document.getElementById('labResult');
  if (labResult) {
    const state = { vibe: 'focus', temp: 'iced', boost: 'coffee' };

    const MATCHES = {
      coldbrew: {
        name: '18-Hour Black Cold Brew',
        price: '₹240',
        badge: 'Zero-Rush Focus',
        image: 'assets/images/menu-coldbrew.jpg',
        desc: 'Steeped slow for eighteen hours and served over a single block of crystal-clear ice. Clean cacao notes, zero harshness.',
        bars: { Body: 78, Sweetness: 18, Brightness: 64, Kick: 92 }
      },
      vietnamese: {
        name: 'Vietnamese Phin Iced Coffee',
        price: '₹270',
        badge: 'Crowd Bestseller',
        image: 'assets/images/menu-vietnamese.jpg',
        desc: 'Bold dark-roast extraction slow-dripped over silky sweetened condensed milk and dense clear ice.',
        bars: { Body: 95, Sweetness: 76, Brightness: 38, Kick: 90 }
      },
      matcha: {
        name: 'Ceremonial Matcha Latte',
        price: '₹320',
        badge: 'Calm Focus',
        image: 'assets/images/menu-matcha-cloud.jpg',
        desc: 'First-harvest Uji matcha whisked to order and swirled over cold milk—sustained energy with zero espresso jitter.',
        bars: { Body: 70, Sweetness: 36, Brightness: 72, Kick: 62 }
      },
      strawberry: {
        name: 'Strawberry Matcha Layered',
        price: '₹340',
        badge: 'Seasonal Drop',
        image: 'assets/images/menu-strawberry-matcha.jpg',
        desc: 'Ruby house strawberry compote layered beneath chilled milk and bright emerald ceremonial matcha.',
        bars: { Body: 68, Sweetness: 74, Brightness: 86, Kick: 58 }
      },
      croissant: {
        name: 'Cultured Butter Croissant + Pour-Over',
        price: '₹470',
        badge: 'Morning Ritual',
        image: 'assets/images/menu-croissant.jpg',
        desc: 'Three-day fermented golden lamination paired with a clean single-origin V60 for unhurried mornings.',
        bars: { Body: 82, Sweetness: 44, Brightness: 68, Kick: 54 }
      },
      tartine: {
        name: 'Sourdough Avocado Tartine',
        price: '₹360',
        badge: 'Reset Plate',
        image: 'assets/images/menu-sourdough.jpg',
        desc: 'Country sourdough with smashed avocado, poached egg, microgreens, and chili oil—built for long afternoons.',
        bars: { Body: 88, Sweetness: 14, Brightness: 78, Kick: 25 }
      }
    };

    function pickDrink() {
      if (state.boost === 'matcha') {
        return state.vibe === 'sweet' ? MATCHES.strawberry : MATCHES.matcha;
      }
      if (state.boost === 'functional') {
        return state.vibe === 'reset' ? MATCHES.tartine : state.vibe === 'sweet' ? MATCHES.strawberry : MATCHES.croissant;
      }
      // coffee
      if (state.vibe === 'sweet' || state.vibe === 'night') return MATCHES.vietnamese;
      if (state.temp === 'hot') return MATCHES.croissant;
      return state.vibe === 'focus' ? MATCHES.coldbrew : MATCHES.vietnamese;
    }

    function renderMatch() {
      const m = pickDrink();
      labResult.classList.add('is-updating');
      setTimeout(() => {
        document.getElementById('labImg').src = m.image;
        document.getElementById('labImg').alt = m.name;
        document.getElementById('labBadge').textContent = m.badge;
        document.getElementById('labTitle').textContent = m.name;
        document.getElementById('labPrice').textContent = m.price;
        document.getElementById('labDesc').textContent = m.desc;

        const barsWrap = document.getElementById('labBars');
        barsWrap.innerHTML = Object.entries(m.bars).map(([k, v]) => `
          <div class="lab-bar">
            <div class="lab-bar__top"><span>${k}</span><span>${v}%</span></div>
            <div class="lab-bar__track"><div class="lab-bar__fill" style="width:${v}%"></div></div>
          </div>
        `).join('');

        const wa = document.getElementById('labWhatsApp');
        if (wa) {
          wa.href = `https://wa.me/918019047383?text=${encodeURIComponent(`Hi CEMNT! My Drink Lab match is "${m.name}" (${m.price}).`)}`;
        }
        labResult.classList.remove('is-updating');
      }, 140);
    }

    document.querySelectorAll('[data-lab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const group = btn.dataset.lab;
        state[group] = btn.dataset.value;
        document.querySelectorAll(`[data-lab="${group}"]`).forEach(b => b.classList.toggle('is-active', b === btn));
        renderMatch();
      });
    });

    renderMatch();
  }

  /* ------------------------------------------------------------------------
     6. 2.5D REAL-PHOTO PERSPECTIVE TILT & SPECULAR GLARE (Desktop fine pointer)
     ------------------------------------------------------------------------ */
  if (FINE_POINTER && !REDUCED) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      if (!card.querySelector('.tilt-glare')) {
        const glare = document.createElement('div');
        glare.className = 'tilt-glare';
        card.appendChild(glare);
      }
      const glare = card.querySelector('.tilt-glare');
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rotY = (px - 0.5) * 9;
        const rotX = (0.5 - py) * 7;
        card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.01,1.01,1.01)`;
        if (glare) {
          glare.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.28), transparent 60%)`;
        }
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. EDITORIAL HOVER-REVEAL MENU LIST (menu.html)
     ------------------------------------------------------------------------ */
  const edList = document.getElementById('editorialList');
  if (edList && window.CEMNT_DATA) {
    const items = window.CEMNT_DATA.menuItems.slice(0, 6);
    const pImg = document.getElementById('edPrevImg');
    const pName = document.getElementById('edPrevName');
    const pDesc = document.getElementById('edPrevDesc');
    const pNotes = document.getElementById('edPrevNotes');

    edList.innerHTML = items.map((it, idx) => `
      <button type="button" class="editorial-row ${idx === 0 ? 'is-preview' : ''}" data-ed-idx="${idx}" data-cursor="VIEW">
        <span class="editorial-row__idx">0${idx + 1}</span>
        <span>
          <span class="editorial-row__name">${it.name}</span>
          <span class="editorial-row__sub">${it.unit} · ${it.notes}</span>
        </span>
        <span class="editorial-row__price">${it.price}</span>
      </button>
    `).join('');

    function preview(i) {
      const it = items[i];
      if (!it || !pImg) return;
      edList.querySelectorAll('.editorial-row').forEach((r, idx) => r.classList.toggle('is-preview', idx === i));
      pImg.style.opacity = '0.45';
      setTimeout(() => {
        pImg.src = it.image;
        pImg.alt = it.name;
        pName.textContent = `${it.name} — ${it.price}`;
        pDesc.textContent = it.description;
        pNotes.textContent = it.notes;
        pImg.style.opacity = '1';
      }, 110);
    }

    edList.querySelectorAll('.editorial-row').forEach(btn => {
      const idx = Number(btn.dataset.edIdx);
      btn.addEventListener('pointerenter', () => preview(idx));
      btn.addEventListener('click', () => {
        const it = items[idx];
        const cardMatch = document.querySelector(`[data-item-id="${it.id}"]`);
        if (cardMatch) cardMatch.click();
      });
    });

    preview(0);
  }

  /* ------------------------------------------------------------------------
     8. GLOSSY CSS 3D FLIP IDENTITY CARD (about.html)
     ------------------------------------------------------------------------ */
  const idCard = document.getElementById('cemntIdCard');
  if (idCard) {
    idCard.addEventListener('click', () => idCard.classList.toggle('is-flipped'));
    idCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        idCard.classList.toggle('is-flipped');
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. CUSTOM MAGNETIC CURSOR PILL (Desktop fine pointer only)
     ------------------------------------------------------------------------ */
  if (FINE_POINTER && !REDUCED) {
    const cursor = document.createElement('div');
    cursor.className = 'cursor-pill';
    document.body.appendChild(cursor);

    let cx = -100, cy = -100, tx = -100, ty = -100;
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') {
        cursor.classList.remove('is-visible');
        return;
      }
      tx = e.clientX;
      ty = e.clientY;
      cursor.classList.add('is-visible');
    });
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));

    function tick() {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      cursor.style.left = `${cx}px`;
      cursor.style.top = `${cy}px`;
      requestAnimationFrame(tick);
    }
    tick();

    document.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target.closest('[data-cursor], .bento-card, .reel-card, .menu-card');
      if (target) {
        const label = target.dataset.cursor || (target.classList.contains('reel-card') ? 'EXPAND' : 'EXPLORE');
        cursor.textContent = label;
        cursor.classList.add('is-expanded');
      } else {
        cursor.textContent = '';
        cursor.classList.remove('is-expanded');
      }
    });
  }
})();
