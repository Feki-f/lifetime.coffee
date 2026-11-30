(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Kyiv time ---------- */
  function kyiv() {
    try {
      var p = {};
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Kyiv', weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { d: days[p.weekday], h: +p.hour % 24, m: +p.minute, s: +p.second };
    } catch (e) {
      var n = new Date();
      return { d: n.getDay(), h: n.getHours(), m: n.getMinutes(), s: n.getSeconds() };
    }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- Header ---------- */
  var top = $('.top');
  function onScroll() { top.classList.toggle('is-scrolled', window.scrollY > 30); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var burger = $('#burger'), nav = $('#nav');
  function setNav(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });

  /* ---------- Clock ---------- */
  var ticks = $('#ticks');
  for (var i = 0; i < 60; i++) {
    var big = i % 5 === 0;
    var a = i * 6 * Math.PI / 180;
    var r1 = big ? 130 : 136, r2 = 144;
    var l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('x1', 200 + r1 * Math.sin(a)); l.setAttribute('y1', 200 - r1 * Math.cos(a));
    l.setAttribute('x2', 200 + r2 * Math.sin(a)); l.setAttribute('y2', 200 - r2 * Math.cos(a));
    if (big) l.setAttribute('class', 'big');
    ticks.appendChild(l);
  }
  var hH = $('#hHand'), mH = $('#mHand'), sH = $('#sHand'), mini = $('#miniTime');
  function tick() {
    var t = kyiv();
    hH.style.transform = 'rotate(' + ((t.h % 12) * 30 + t.m * .5) + 'deg)';
    mH.style.transform = 'rotate(' + (t.m * 6 + t.s * .1) + 'deg)';
    sH.style.transform = 'rotate(' + (t.s * 6) + 'deg)';
    mini.textContent = pad(t.h) + ':' + pad(t.m);
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Open status + timeline ---------- */
  var sticker = $('#sticker');
  function status() {
    var t = kyiv();
    var now = t.h * 60 + t.m;
    var open = t.d === 0 ? 540 : 480, close = 1260;
    var isOpen = now >= open && now < close;
    sticker.classList.toggle('is-closed', !isOpen);
    if (isOpen) {
      sticker.innerHTML = '<b>Відчинено</b><span>до 21:00</span>';
    } else {
      var nextDay = now >= close ? (t.d + 1) % 7 : t.d;
      sticker.innerHTML = '<b>Зачинено</b><span>відкриємось о ' + (nextDay === 0 ? '9:00' : '8:00') + '</span>';
    }
    // timeline (8:00 → 21:00)
    var p = Math.max(0, Math.min(1, (now - 480) / (close - 480)));
    $('#trackFill').style.width = (p * 100) + '%';
    $('#trackNow').style.left = (p * 100) + '%';
    $('#trackNowLabel').textContent = isOpen ? 'ви тут · ' + pad(t.h) + ':' + pad(t.m) : (now < open ? 'скоро відчинимось' : 'вже зачинено');
    // flap board today
    $$('.flap-row').forEach(function (row) {
      row.classList.toggle('is-today', row.getAttribute('data-days').split(',').map(Number).indexOf(t.d) !== -1);
    });
  }

  /* ---------- Manifesto word reveal ---------- */
  var mText = $('#manifestoText');
  var gold = ['душу', 'післясмак.', 'якісною', 'смачною.', 'затишку,'];
  mText.innerHTML = mText.textContent.trim().split(/\s+/).map(function (w) {
    return '<span class="w' + (gold.indexOf(w) !== -1 ? ' gold' : '') + '">' + w + '</span>';
  }).join(' ');
  var words = $$('.w', mText);
  function manifesto() {
    var r = mText.getBoundingClientRect();
    var vh = window.innerHeight;
    var p = (vh * .85 - r.top) / (r.height + vh * .35);
    var n = reduce ? words.length : Math.round(Math.max(0, Math.min(1, p)) * words.length);
    words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
  }
  window.addEventListener('scroll', manifesto, { passive: true });
  window.addEventListener('resize', manifesto);
  manifesto();

  /* ---------- Menu receipt ---------- */
  var MENU = [
    { name: 'КЛАСИКА', items: [
      ['ЕСПРЕСО', 'щільний, з довгим післясмаком'],
      ['ДОПІО', 'подвійна доза бадьорості'],
      ['АМЕРИКАНО', 'чистий смак зерна'],
      ['ФІЛЬТР', 'м\'який, з фруктовими нотами']
    ]},
    { name: 'З МОЛОКОМ', items: [
      ['КАПУЧИНО', 'еспресо + шовкова пінка'],
      ['ЛАТЕ', 'ніжний, можна з сиропом'],
      ['ФЛЕТ ВАЙТ', 'подвійний еспресо, мікропіна'],
      ['РАФ', 'вершковий, оксамитовий'],
      ['КАКАО', 'тепло без кофеїну']
    ]},
    { name: 'ХОЛОДНЕ', items: [
      ['АЙС ЛАТЕ', 'еспресо, молоко, лід, сироп*'],
      ['ЕСПРЕСО-ТОНІК', 'яскравий і цитрусовий'],
      ['АЙС МАТЧА', 'зелений чай + молоко + лід'],
      ['ЛИМОНАДИ', 'сезонні смаки']
    ]},
    { name: 'ЧАЙ', items: [
      ['ЛИСТОВИЙ ЧАЙ', 'чорний · зелений · трав\'яний'],
      ['АВТОРСЬКІ ЧАЇ', 'фрукти, ягоди, прянощі'],
      ['МАТЧА ЛАТЕ', 'вершкова, трав\'яниста']
    ]},
    { name: 'СОЛОДКЕ', items: [
      ['КРУАСАН', 'хрусткий, маслянистий'],
      ['СІНАБОН', 'кориця та ніжний крем'],
      ['ТОРТИК', 'на будь-який смак'],
      ['ШОКОЛАД + ВИШНЯ', 'оболонка й ніжна начинка']
    ]}
  ];
  var list = $('#receiptItems'), cat = $('#receiptCat'), tabs = $$('.cats button');
  var receiptNo = 1;
  function render(idx) {
    var c = MENU[idx];
    cat.textContent = '— ' + c.name + ' —';
    list.innerHTML = c.items.map(function (it, i) {
      return '<li style="animation-delay:' + (i * 70) + 'ms"><b>' + it[0] + '<i>×1</i></b><span>' + it[1] + '</span></li>';
    }).join('');
    var t = kyiv();
    $('#receiptDate').textContent = 'ЧЕК № ' + ('000' + receiptNo++).slice(-4) + ' · ' + pad(t.h) + ':' + pad(t.m);
    tabs.forEach(function (b, i) { b.setAttribute('aria-selected', String(i === idx)); b.tabIndex = i === idx ? 0 : -1; });
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { render(i); });
    b.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var n = (i + d + tabs.length) % tabs.length;
      tabs[n].focus(); render(n);
    });
  });
  render(0);

  /* ---------- Split-flap board ---------- */
  var CHARS = ' 0123456789:-АБВГДЕЖЗИІКЛМНОПРСТУФХЦЧШЮЯ';
  $$('.flap-row').forEach(function (row) {
    var text = row.getAttribute('data-text');
    row.innerHTML = '';
    text.split('').forEach(function (ch) {
      var s = document.createElement('span');
      s.className = 'flap' + (ch === ' ' ? ' blank' : '');
      s.setAttribute('aria-hidden', 'true');
      s.dataset.ch = ch;
      s.textContent = ch === ' ' ? '' : ch;
      row.appendChild(s);
    });
  });
  function flip(row) {
    if (reduce) return;
    $$('.flap:not(.blank)', row).forEach(function (f, i) {
      var target = f.dataset.ch, steps = 6 + i % 5, k = 0;
      var timer = setInterval(function () {
        if (k++ >= steps) { f.textContent = target; clearInterval(timer); return; }
        f.textContent = CHARS[Math.floor(Math.random() * CHARS.length)];
      }, 55);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var stops = $$('.stops li');
  stops.forEach(function (el, i) { el.classList.add('rv'); el.style.transitionDelay = i * 120 + 'ms'; });
  function showTrack() {
    stops.forEach(function (el) { el.classList.add('in'); });
    // on narrow screens the timeline scrolls sideways: bring "now" into view
    var tr = $('#track');
    if (tr.scrollWidth > tr.clientWidth) {
      setTimeout(function () {
        var line = $('.track__line');
        var p = parseFloat($('#trackNow').style.left) / 100 || 0;
        tr.scrollTo({ left: Math.max(0, line.offsetLeft + p * line.offsetWidth - tr.clientWidth / 2), behavior: 'smooth' });
      }, 600);
    }
  }
  var targets = $$('.note, .key-card, .receipt-wrap, .day__head, .keys__head, .notes__head, .visit__info, .manifesto__sign');
  targets.forEach(function (el) { el.classList.add('rv'); });
  var trackStarted = false;
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        if (el.id === 'track') { if (!trackStarted) { trackStarted = true; status(); showTrack(); } }
        else if (el.id === 'flap') { $$('.flap-row', el).forEach(flip); }
        else { el.classList.add('in'); }
        io.unobserve(el);
      });
    }, { threshold: .15 });
    targets.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el); });
    io.observe($('#track'));
    io.observe($('#flap'));
    // sticker needs status right away
    var t0 = kyiv(), now0 = t0.h * 60 + t0.m, open0 = t0.d === 0 ? 540 : 480;
    sticker.classList.toggle('is-closed', !(now0 >= open0 && now0 < 1260));
    statusSticker();
  } else {
    targets.forEach(function (el) { el.classList.add('in'); });
    status();
    showTrack();
  }
  function statusSticker() {
    // update sticker + board without moving the timeline before it is visible
    var fill = $('#trackFill').style.width, left = $('#trackNow').style.left;
    status();
    if (!trackStarted) { $('#trackFill').style.width = fill || '0%'; $('#trackNow').style.left = left || '0%'; }
  }
  setInterval(function () { trackStarted ? status() : statusSticker(); }, 30000);

  $('#year').textContent = new Date().getFullYear();
})();
