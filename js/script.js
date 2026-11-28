/* ============================================================
   LUMIÈRE — демо-сайт · вся интерактивность (vanilla JS)
   ============================================================ */
(() => {
  'use strict';

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Фиктивные ссылки (#) не должны прыгать к началу ---------- */
  $$('a[href="#"]').forEach(a =>
    a.addEventListener('click', e => e.preventDefault())
  );

  /* ---------- Шапка: фон, прогресс-бар, активный пункт меню ---------- */
  const header  = $('.header');
  const bar     = $('.progress i');
  const toTop   = $('#toTop');
  const navLinks = $$('.nav a');
  const sections = navLinks
    .map(a => document.getElementById(a.getAttribute('href').slice(1)))
    .filter(Boolean);

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    toTop.classList.toggle('is-visible', y > 700);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';

    let current = null;
    for (const s of sections) {
      if (y >= s.offsetTop - 140) current = s.id;
    }
    navLinks.forEach(a =>
      a.classList.toggle('is-active', current === a.getAttribute('href').slice(1))
    );
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  );

  /* ---------- Мобильное меню ---------- */
  const burger = $('#burger');
  const mmenu  = $('#mobileMenu');

  const setMenu = open => {
    burger.classList.toggle('is-open', open);
    mmenu.classList.toggle('is-open', open);
    mmenu.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.classList.toggle('menu-open', open);
  };
  burger.addEventListener('click', () => setMenu(!mmenu.classList.contains('is-open')));
  $$('.mmenu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mmenu.classList.contains('is-open')) setMenu(false);
  });

  /* ---------- Появление блоков при скролле ---------- */
  const io = new IntersectionObserver(entries => {
    for (const en of entries) {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        io.unobserve(en.target);
      }
    }
  }, { threshold: .12, rootMargin: '0px 0px -40px' });
  $$('[data-reveal]').forEach(el => io.observe(el));

  /* ---------- Анимация цифр ---------- */
  const formatNum = (v, dec) =>
    dec > 0
      ? v.toFixed(dec).replace('.', ',')
      : Math.round(v).toLocaleString('ru-RU');

  const animateCount = el => {
    const target  = parseFloat(el.dataset.count);
    const dec     = parseInt(el.dataset.decimals || '0', 10);
    const suffix  = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = formatNum(target, dec) + suffix; return; }
    const t0 = performance.now();
    const dur = 1500;
    const tick = now => {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatNum(target * eased, dec) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const countIO = new IntersectionObserver(entries => {
    for (const en of entries) {
      if (en.isIntersecting) {
        animateCount(en.target);
        countIO.unobserve(en.target);
      }
    }
  }, { threshold: .6 });
  $$('[data-count]').forEach(el => countIO.observe(el));

  /* ---------- Фильтр работ ---------- */
  const filterBtns = $$('.filter');
  const works = $$('.work');
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.toggle('is-active', b === btn));
    const f = btn.dataset.filter;
    works.forEach(w => {
      const show = f === 'all' || w.dataset.cat === f;
      w.classList.toggle('is-hidden', !show);
      w.classList.remove('is-shown');
      if (show) {
        requestAnimationFrame(() =>
          requestAnimationFrame(() => w.classList.add('is-shown'))
        );
      }
    });
  }));

  /* ---------- Лайтбокс ---------- */
  const lb     = $('#lightbox');
  const lbImg  = $('#lbImg');
  const lbCap  = $('#lbCap');

  const openLb = (work) => {
    const img = $('img', work);
    const cap = $('figcaption', work);
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.innerHTML = cap ? cap.innerHTML : '';
    lb.hidden = false;
    document.body.classList.add('menu-open');
    requestAnimationFrame(() => lb.classList.add('is-open'));
    $('#lbClose').focus();
  };
  const closeLb = () => {
    lb.classList.remove('is-open');
    document.body.classList.remove('menu-open');
    setTimeout(() => { lb.hidden = true; }, 350);
  };
  works.forEach(w =>
    w.addEventListener('click', () => openLb(w))
  );
  $('#lbClose').addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !lb.hidden) closeLb();
  });

  /* ---------- Табы прайса ---------- */
  const tabs = $$('.tab');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    $$('.tab__panel').forEach(p => {
      const active = p.dataset.panel === tab.dataset.tab;
      p.classList.toggle('is-active', active);
      p.hidden = !active;
    });
  }));

  /* ---------- Слайдер отзывов ---------- */
  const slider = $('.slider');
  const track  = $('#revTrack');
  const slides = $$('.rev', track);
  const dotsBox = $('#revDots');
  const GAP = 24;
  let index = 0;
  let perView = 1;
  let timer = null;

  const getPerView = () =>
    window.innerWidth >= 1024 ? 3 : window.innerWidth >= 680 ? 2 : 1;

  const layout = () => {
    perView = getPerView();
    const w = track.clientWidth;
    const slideW = (w - GAP * (perView - 1)) / perView;
    slides.forEach(s => { s.style.width = slideW + 'px'; });
    const maxIndex = Math.max(slides.length - perView, 0);
    index = Math.min(index, maxIndex);
    renderDots(maxIndex);
    update();
  };

  const maxIndex = () => Math.max(slides.length - perView, 0);

  const renderDots = (n) => {
    dotsBox.innerHTML = '';
    for (let i = 0; i <= n; i++) {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'dot' + (i === index ? ' is-active' : '');
      d.setAttribute('aria-label', `Слайд ${i + 1}`);
      d.addEventListener('click', () => { go(i); restart(); });
      dotsBox.appendChild(d);
    }
  };

  const update = () => {
    const slideW = slides[0].getBoundingClientRect().width;
    track.style.transform = `translateX(${index * (slideW + GAP) * -1}px)`;
    $$('.dot', dotsBox).forEach((d, i) =>
      d.classList.toggle('is-active', i === index)
    );
  };

  const go = i => {
    index = Math.max(0, Math.min(i, maxIndex()));
    update();
  };

  $('#revPrev').addEventListener('click', () => { go(index - 1); restart(); });
  $('#revNext').addEventListener('click', () => { go(index + 1); restart(); });

  /* Автопрокрутка */
  const start = () => {
    if (reduceMotion) return;
    stop();
    timer = setInterval(() => {
      go(index >= maxIndex() ? 0 : index + 1);
    }, 6000);
  };
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  const restart = () => { stop(); start(); };
  slider.addEventListener('mouseenter', stop);
  slider.addEventListener('mouseleave', start);
  slider.addEventListener('focusin', stop);
  slider.addEventListener('focusout', start);
  document.addEventListener('visibilitychange', () =>
    document.hidden ? stop() : start()
  );

  /* Свайп */
  let startX = null;
  track.addEventListener('pointerdown', e => { startX = e.clientX; stop(); });
  track.addEventListener('pointerup', e => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
    startX = null;
    start();
  });
  track.addEventListener('pointercancel', () => { startX = null; start(); });

  let resizeT;
  window.addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(layout, 150);
  });
  layout();
  start();

  /* ---------- Маска и валидация телефона ---------- */
  const phone = $('#fphone');
  phone.addEventListener('input', () => {
    let d = phone.value.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (d.startsWith('9')) d = '7' + d;
    d = d.slice(0, 11);
    let out = '';
    if (d.length) out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 5) out += ') ' + d.slice(4, 7);
    if (d.length >= 8) out += '-' + d.slice(7, 9);
    if (d.length >= 10) out += '-' + d.slice(9, 11);
    phone.value = out;
  });

  /* ---------- Форма записи (демо) ---------- */
  const form   = $('#bookingForm');
  const btn    = $('#formBtn');
  const done   = $('#formDone');

  const mark = (input, bad) =>
    input.closest('.field').classList.toggle('is-error', bad);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name  = $('#fname');
    const agree = $('#fagree');

    const nameBad = name.value.trim().length < 2;
    const digits  = phone.value.replace(/\D/g, '');
    const phoneBad = digits.length < 11;
    const agreeBad = !agree.checked;

    mark(name, nameBad);
    mark(phone, phoneBad);
    agree.closest('.check').classList.toggle('is-error', agreeBad);
    if (agreeBad) {
      mark(agree, false);
      agree.closest('.check').classList.add('is-error');
    }

    if (nameBad || phoneBad || agreeBad) {
      const firstErr = $('.field.is-error input, .check.is-error input');
      firstErr && firstErr.focus();
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Отправляем…';
    setTimeout(() => {
      done.hidden = false;
      btn.textContent = 'Отправить заявку';
      btn.disabled = false;
    }, 900);
  });

  ['fname', 'fphone'].forEach(id => {
    const el = $('#' + id);
    el.addEventListener('input', () => el.closest('.field').classList.remove('is-error'));
  });
  $('#fagree').addEventListener('change', e =>
    e.target.closest('.check').classList.remove('is-error')
  );

  $('#formReset').addEventListener('click', () => {
    done.hidden = true;
    form.reset();
    $('#fname').focus();
  });

  /* ---------- Год в подвале ---------- */
  $('#year').textContent = new Date().getFullYear();
})();
