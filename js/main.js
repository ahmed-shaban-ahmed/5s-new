/* 5S concept 2 — site behaviour (vanilla JS, no dependencies) */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* footer year */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* desktop dropdowns */
  $$('.has-dd').forEach(function (li) {
    var b = li.querySelector('button');
    var set = function (on) { li.classList.toggle('open', on); b.setAttribute('aria-expanded', String(on)); };
    b.addEventListener('click', function (e) { e.stopPropagation(); var on = !li.classList.contains('open'); $$('.has-dd.open').forEach(function (o) { if (o !== li) { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); } }); set(on); });
    li.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) set(true); });
    li.addEventListener('mouseleave', function () { if (window.matchMedia('(hover:hover)').matches) set(false); });
    li.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); b.focus(); } });
  });
  document.addEventListener('click', function () { $$('.has-dd.open').forEach(function (o) { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); }); });

  /* mobile menu */
  var mBtn = $('.menu-btn'), mMenu = $('#m-menu');
  if (mBtn && mMenu) {
    var closeM = function () { mMenu.hidden = true; mBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; mBtn.focus(); };
    mBtn.addEventListener('click', function () { mMenu.hidden = false; mBtn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; var c = $('.m-close', mMenu); if (c) c.focus(); });
    $('.m-close', mMenu).addEventListener('click', closeM);
    mMenu.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeM(); });
    $$('a', mMenu).forEach(function (a) { a.addEventListener('click', function () { if (a.getAttribute('href').indexOf('#') > -1) closeM(); }); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1160 && !mMenu.hidden) closeM(); });
  }

  /* generic slider (home hero + project page) */
  function slider(root, slideSel, dotSel, prevSel, nextSel, auto, thumbSel) {
    var slides = $$(slideSel, root), dots = $$(dotSel, root), thumbs = thumbSel ? $$(thumbSel, document) : [];
    if (slides.length < 2) return;
    var i = 0, timer = null;
    var go = function (n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        var on = k === i; s.classList.toggle('is-on', on); s.setAttribute('aria-hidden', String(!on));
        $$('a,button', s).forEach(function (f) { if (f.getAttribute('role') === 'tab') return; if (on) f.removeAttribute('tabindex'); else f.setAttribute('tabindex', '-1'); });
        var v = s.querySelector('video'); if (v) { if (on && !reduce) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
      });
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      thumbs.forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
    };
    var start = function () { if (auto && !reduce) { stop(); timer = setInterval(function () { go(i + 1); }, auto); } };
    var stop = function () { if (timer) clearInterval(timer); timer = null; };
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); start(); }); });
    thumbs.forEach(function (d, k) { d.addEventListener('click', function () { go(k); }); });
    var pv = $(prevSel, root), nx = $(nextSel, root);
    if (pv) pv.addEventListener('click', function () { go(i - 1); start(); });
    if (nx) nx.addEventListener('click', function () { go(i + 1); start(); });
    root.addEventListener('mouseenter', stop); root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', stop);
    go(0); start();
    return { go: go, next: function () { go(i + 1); }, prev: function () { go(i - 1); } };
  }
  /* home: hero is a 3-slide carousel (arrows, dots, swipe, keyboard, autoplay ~6s, looping). The control under «حلولنا» switches the solution tabs. */
  var hs = $('.home-stack');
  if (hs) {
    var hRoot = $('.hero-slides', hs), hCtrl = $('.hm-ctrl-hero', hs);
    if (hRoot && hCtrl) {
      var hSlides = $$('.hero-slide', hRoot), hDots = $$('.hm-dot', hCtrl), hN = hSlides.length, hi = 0, hTimer = null, hPaused = false;
      var hSetFocusable = function (sl, on) {
        $$('a,button,video[controls]', sl).forEach(function (f) { if (on) f.removeAttribute('tabindex'); else f.setAttribute('tabindex', '-1'); });
      };
      var hGo = function (n, dir) {
        n = (n + hN) % hN;
        if (n === hi) return;
        if (!dir) { var d = (n - hi + hN) % hN; dir = d <= hN / 2 ? 1 : -1; }
        var out = hSlides[hi], inn = hSlides[n];
        hSlides.forEach(function (sl) { sl.classList.remove('is-leaving', 'from-next', 'from-prev'); });
        out.classList.remove('is-on'); out.classList.add('is-leaving'); out.setAttribute('aria-hidden', 'true'); hSetFocusable(out, false);
        var ov = out.querySelector('video'); if (ov) ov.pause();
        inn.classList.add(dir > 0 ? 'from-next' : 'from-prev');
        void inn.offsetWidth;
        inn.classList.add('is-on'); inn.removeAttribute('aria-hidden'); hSetFocusable(inn, true);
        hi = n;
        hDots.forEach(function (dd, k) { dd.classList.toggle('is-on', k === n); dd.setAttribute('aria-current', k === n ? 'true' : 'false'); });
      };
      var hStop = function () { if (hTimer) clearInterval(hTimer); hTimer = null; };
      var hStart = function () { hStop(); if (!reduce && !hPaused && !document.hidden) hTimer = setInterval(function () { hGo(hi + 1, 1); }, 6000); };
      var hUser = function (fn) { return function () { fn(); hPaused = true; hStop(); }; };
      $('.hm-prev', hCtrl).addEventListener('click', hUser(function () { hGo(hi - 1, -1); }));
      $('.hm-next', hCtrl).addEventListener('click', hUser(function () { hGo(hi + 1, 1); }));
      hDots.forEach(function (dd, k) { dd.addEventListener('click', hUser(function () { hGo(k); })); });
      hSlides.forEach(function (sl, k) { hSetFocusable(sl, k === 0); if (k !== 0) sl.setAttribute('aria-hidden', 'true'); });
      /* pause autoplay while hovering, while focus is inside, or while the company video is playing */
      var sec1 = hRoot.closest('.hm-sec');
      [hRoot, hCtrl].forEach(function (el) {
        el.addEventListener('mouseenter', hStop); el.addEventListener('mouseleave', hStart);
        el.addEventListener('focusin', hStop); el.addEventListener('focusout', function () { setTimeout(function () { if (!sec1.contains(document.activeElement)) hStart(); }, 0); });
      });
      hRoot.addEventListener('click', function (e) { if (e.target.closest('.vid-play')) { hPaused = true; hStop(); } });
      document.addEventListener('visibilitychange', function () { if (document.hidden) hStop(); else hStart(); });
      /* keyboard: in RTL ArrowLeft = next, ArrowRight = previous */
      sec1.addEventListener('keydown', function (e) {
        if (e.target.closest('video')) return;
        if (e.key === 'ArrowLeft') { e.preventDefault(); hGo(hi + 1, 1); hPaused = true; hStop(); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); hGo(hi - 1, -1); hPaused = true; hStop(); }
      });
      /* touch swipe: in RTL swiping the finger to the right brings the next slide */
      var sx = null, sy = null;
      hRoot.addEventListener('touchstart', function (e) { if (e.touches.length !== 1) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; hStop(); }, { passive: true });
      hRoot.addEventListener('touchend', function (e) {
        if (sx === null) { hStart(); return; }
        var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) { hGo(dx > 0 ? hi + 1 : hi - 1, dx > 0 ? 1 : -1); hPaused = true; hStop(); }
        else hStart();
      }, { passive: true });
      hStart();
    }
    /* company video card */
    $$('.vid-card', hs).forEach(function (c) {
      var b = $('.vid-play', c);
      if (b) b.addEventListener('click', function () {
        var v = document.createElement('video');
        v.src = c.getAttribute('data-video'); v.poster = c.getAttribute('data-poster') || ''; v.controls = true; v.autoplay = true; v.playsInline = true;
        c.classList.add('is-playing'); c.innerHTML = ''; c.appendChild(v);
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      });
    });
    /* solutions tabs (vertical tablist, arrow keys) */
    var tl = $('.sol-tablist', hs);
    if (tl) {
      var solTabs = $$('.sol-tab', tl);
      var pickTab = function (n, focus) {
        solTabs.forEach(function (t, k) {
          var on = k === n; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
          var pn = document.getElementById(t.getAttribute('aria-controls')); if (pn) pn.hidden = !on;
        });
        $$('.hm-ctrl-sol .hm-dot', hs).forEach(function (d, k) { d.classList.toggle('is-on', k === n); d.setAttribute('aria-current', k === n ? 'true' : 'false'); });
        /* keep the active tab visible inside the horizontal tab strip (mobile) without moving the page */
        if (tl.scrollWidth > tl.clientWidth + 2) { var at = solTabs[n]; tl.scrollTo({ left: tl.scrollLeft + (at.getBoundingClientRect().left + at.offsetWidth / 2) - (tl.getBoundingClientRect().left + tl.clientWidth / 2), behavior: reduce ? 'auto' : 'smooth' }); }
        if (focus) solTabs[n].focus({ preventScroll: true });
      };
      var solCtrl = $('.hm-ctrl-sol', hs);
      if (solCtrl) {
        var curTab = function () { return Math.max(0, solTabs.findIndex(function (t) { return t.classList.contains('is-on'); })); };
        $('.hm-prev', solCtrl).addEventListener('click', function () { pickTab((curTab() - 1 + solTabs.length) % solTabs.length); });
        $('.hm-next', solCtrl).addEventListener('click', function () { pickTab((curTab() + 1) % solTabs.length); });
        $$('.hm-dot', solCtrl).forEach(function (d, k) { d.addEventListener('click', function () { pickTab(k); }); });
      }
      solTabs.forEach(function (t, k) {
        t.addEventListener('click', function () { pickTab(k); });
        t.addEventListener('keydown', function (e) {
          var n = null;
          if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') n = (k + 1) % solTabs.length; else if (e.key === 'ArrowUp' || e.key === 'ArrowRight') n = (k - 1 + solTabs.length) % solTabs.length;
          else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = solTabs.length - 1;
          if (n !== null) { e.preventDefault(); pickTab(n, true); }
        });
      });
    }
  }

  /* partner logos carousel (scroll-snap + arrows + dots) */
  var pc = $('.pc');
  if (pc) {
    var pc_vp = $('.pc-viewport', pc), pc_dotsBox = $('.pc-dots');
    var pc_prevB = $('.pc-prev', pc), pc_nextB = $('.pc-next', pc), pc_dts = [];
    var pc_pos = function () { return Math.abs(pc_vp.scrollLeft); };
    var pc_maxS = function () { return pc_vp.scrollWidth - pc_vp.clientWidth; };
    var pc_pages = function () { return Math.max(1, Math.round(pc_maxS() / Math.max(1, pc_vp.clientWidth)) + 1); };
    var pc_build = function () {
      pc_dotsBox.innerHTML = ''; pc_dts = [];
      for (var k = 0; k < pc_pages(); k++) { var d = document.createElement('span'); d.className = 'pc-dot'; pc_dotsBox.appendChild(d); pc_dts.push(d); }
      pc_sync();
    };
    var pc_sync = function () {
      var m = pc_maxS(), n = pc_dts.length, a = m <= 0 ? 0 : Math.round(pc_pos() / m * (n - 1));
      pc_dts.forEach(function (d, k) { d.classList.toggle('is-on', k === a); });
      pc_prevB.disabled = pc_pos() < 4; pc_nextB.disabled = pc_pos() > m - 4;
    };
    var pc_step = function (dir) { /* dir: +1 = forward (towards the end of the list = visual left in RTL) */
      var w = pc_vp.clientWidth * 0.9, sign = (getComputedStyle(pc_vp).direction === 'rtl') ? -1 : 1;
      pc_vp.scrollBy({ left: dir * sign * w, behavior: reduce ? 'auto' : 'smooth' });
    };
    pc_prevB.addEventListener('click', function () { pc_step(-1); });
    pc_nextB.addEventListener('click', function () { pc_step(1); });
    pc_vp.addEventListener('scroll', function () { window.requestAnimationFrame(pc_sync); }, { passive: true });
    pc_vp.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { pc_step(1); e.preventDefault(); } else if (e.key === 'ArrowRight') { pc_step(-1); e.preventDefault(); } });
    window.addEventListener('resize', pc_build);
    pc_build();
  }
  var ps = $('.proj-slider'); if (ps) slider(ps, '.ps-slide', '.ps-dot', '.ps-prev', '.ps-next', 0, '.ps-thumb');

  /* lightbox: YouTube + images, grouped by .lb-group */
  var lb = $('#lightbox');
  if (lb) {
    var stage = $('.lb-stage', lb), cap = $('.lb-cap', lb), items = [], idx = 0, opener = null;
    var render = function () {
      var it = items[idx], t = it.getAttribute('data-title') || '';
      stage.innerHTML = '';
      if (it.getAttribute('data-lb') === 'yt') {
        var f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + it.getAttribute('data-id') + '?autoplay=1&rel=0';
        f.title = t; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
        stage.appendChild(f);
      } else {
        var im = document.createElement('img'); im.src = it.getAttribute('data-src'); im.alt = t; stage.appendChild(im);
      }
      cap.textContent = t;
      $('.lb-prev', lb).hidden = $('.lb-next', lb).hidden = items.length < 2;
    };
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-lb]'); if (!t) return;
      e.preventDefault();
      var g = t.closest('.lb-group'); items = g ? $$('[data-lb]', g) : [t]; idx = Math.max(0, items.indexOf(t)); opener = t;
      render(); if (lb.showModal) lb.showModal();
    });
    $('.lb-close', lb).addEventListener('click', function () { lb.close(); });
    $('.lb-prev', lb).addEventListener('click', function () { idx = (idx - 1 + items.length) % items.length; render(); });
    $('.lb-next', lb).addEventListener('click', function () { idx = (idx + 1) % items.length; render(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') $('.lb-next', lb).click();
      if (e.key === 'ArrowRight') $('.lb-prev', lb).click();
    });
    lb.addEventListener('close', function () { stage.innerHTML = ''; if (opener) opener.focus(); });
  }

  /* media tabs */
  var tabs = $$('.m-tab');
  if (tabs.length) {
    var show = function (id, focus) {
      tabs.forEach(function (t) { var on = t.getAttribute('aria-controls') === id; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      $$('.m-panel').forEach(function (p) { p.hidden = p.id !== id; });
    };
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { show(t.getAttribute('aria-controls')); if (history.replaceState) history.replaceState(null, '', '#' + t.getAttribute('aria-controls')); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; if (!d) return;
        show(tabs[(k + d + tabs.length) % tabs.length].getAttribute('aria-controls'), true);
      });
    });
    var h = (location.hash || '').slice(1); if (h && document.getElementById(h) && $('.m-panel#' + h)) show(h);
  }

  /* projects: filter + pagination (+ ?sector= / ?product= deep links) */
  var pg = $('#pj-grid');
  if (pg) {
    var cards = $$('.pcard', pg), per = +pg.getAttribute('data-per') || 12, page = 1;
    var fs = $('#f-sector'), fp = $('#f-product'), pager = $('#pj-pager'), count = $('#pj-count'), empty = $('#pj-empty');
    var q = new URLSearchParams(location.search);
    if (q.get('sector') && fs.querySelector('option[value="' + q.get('sector') + '"]')) fs.value = q.get('sector');
    if (q.get('product') && fp.querySelector('option[value="' + q.get('product') + '"]')) fp.value = q.get('product');
    var apply = function (keepPage) {
      var list = cards.filter(function (c) { return (fs.value === 'all' || c.getAttribute('data-sector') === fs.value) && (fp.value === 'all' || c.getAttribute('data-product') === fp.value); });
      var pages = Math.max(1, Math.ceil(list.length / per)); if (!keepPage) page = 1; page = Math.min(page, pages);
      cards.forEach(function (c) { c.hidden = true; });
      list.slice((page - 1) * per, page * per).forEach(function (c) { c.hidden = false; });
      count.textContent = list.length + (list.length > 10 || list.length < 3 ? ' مشروعًا' : ' مشاريع');
      empty.hidden = list.length > 0;
      pager.innerHTML = '';
      if (pages > 1) {
        var mk = function (label, n, dis, on, aria) { var b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.disabled = dis; if (on) { b.className = 'is-on'; b.setAttribute('aria-current', 'page'); } if (aria) b.setAttribute('aria-label', aria); b.addEventListener('click', function () { page = n; apply(true); pg.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }); pager.appendChild(b); };
        mk('›', page - 1, page === 1, false, 'السابق');
        for (var n = 1; n <= pages; n++) mk(String(n), n, false, n === page, 'الصفحة ' + n);
        mk('‹', page + 1, page === pages, false, 'التالي');
      }
      var u = new URLSearchParams(); if (fs.value !== 'all') u.set('sector', fs.value); if (fp.value !== 'all') u.set('product', fp.value);
      if (history.replaceState) history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
    };
    fs.addEventListener('change', function () { apply(); }); fp.addEventListener('change', function () { apply(); });
    apply();
  }

  /* agents: map pins + directory + info panel */
  var agBox = $('.agents-box');
  if (agBox) {
    var pick = function (code, scroll) {
      $$('.ag-panel').forEach(function (p) { p.hidden = p.getAttribute('data-agent') !== code; });
      $$('.map-pin,.ag-card').forEach(function (b) { var on = b.getAttribute('data-agent') === code; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      if (scroll) agBox.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    };
    $$('.map-pin').forEach(function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-agent')); }); });
    $$('.ag-card').forEach(function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-agent'), true); }); });
  }
  if (location.hash === '#agency') { var ag = $('#agency'); if (ag) ag.open = true; }
  var agentField = $('#agent-field');
  if (agentField) { var a = new URLSearchParams(location.search).get('agent'); if (a) { agentField.value = a; var msg = $('#contact-form textarea'); if (msg && !msg.value) msg.value = 'أرغب في التواصل مع وكيل فايف إس المعتمد (' + a.toUpperCase() + ').\n'; } }

  /* AJAX forms (contact, agency) via formsubmit */
  $$('.ajax-form').forEach(function (form) {
    var st = $('.f-status', form), sb = $('button[type=submit]', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var data = {}; new FormData(form).forEach(function (v, k) { data[k] = v; });
      data._subject = form.getAttribute('data-subject') || 'رسالة من موقع فايف إس'; data._template = 'table'; data._captcha = 'false';
      sb.disabled = true; st.classList.remove('is-error'); st.textContent = 'جارٍ الإرسال…';
      fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (r) { if (!r.ok || String(r.j && r.j.success) === 'false') throw new Error(); form.reset(); st.textContent = 'تم إرسال رسالتك بنجاح، سنتواصل معك قريبًا.'; })
        .catch(function () { st.classList.add('is-error'); st.textContent = 'تعذّر الإرسال. حاول مرة أخرى أو اتصل على 920034806.'; })
        .then(function () { sb.disabled = false; });
    });
  });

  /* quote form: upload previews (max 10 × 10MB) + native submit with _next */
  var qf = $('#quote-form');
  if (qf) {
    var input = $('#q-files'), prev = $('#previews'), msgEl = $('#drop-msg'), drop = $('#drop');
    var check = function () {
      prev.innerHTML = ''; msgEl.textContent = '';
      var files = Array.prototype.slice.call(input.files || []);
      var bad = files.filter(function (f) { return f.size > 10 * 1024 * 1024; });
      if (files.length > 10) msgEl.textContent = 'يمكنك رفع 10 صور كحد أقصى.';
      else if (bad.length) msgEl.textContent = 'بعض الصور أكبر من 10 ميجابايت.';
      files.slice(0, 10).forEach(function (f) { if (!/^image\//.test(f.type)) return; var li = document.createElement('li'), im = document.createElement('img'); im.alt = f.name; im.src = URL.createObjectURL(f); li.appendChild(im); prev.appendChild(li); });
      return !msgEl.textContent;
    };
    input.addEventListener('change', check);
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.add('is-over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.remove('is-over'); }); });
    $('#q-next').value = new URL('thanks/', location.href).href;
    qf.addEventListener('submit', function (e) {
      var st = $('.f-status', qf);
      if (!qf.checkValidity() || !check()) { e.preventDefault(); qf.reportValidity(); if (msgEl.textContent) st.textContent = msgEl.textContent; return; }
      st.textContent = 'جارٍ إرسال الطلب…';
    });
  }

  /* technical library: filter chips + gated download (lead saved locally) */
  var LEAD_KEY = '5s-lead-v1';
  var readLead = function () { try { return JSON.parse(localStorage.getItem(LEAD_KEY) || 'null'); } catch (e) { return null; } };
  var saveLead = function (d) { try { localStorage.setItem(LEAD_KEY, JSON.stringify(d)); } catch (e) {} };
  var pdfGrid = $('#pdf-grid');
  if (pdfGrid) {
    var chips = $$('.filter-chip'), pcards = $$('.pdf-card', pdfGrid), countEl = $('#pdf-count');
    var applyFilter = function (cat) {
      if (!chips.some(function (b) { return b.getAttribute('data-cat') === cat; })) cat = 'all';
      var n = 0;
      pcards.forEach(function (c) { var on = cat === 'all' || c.getAttribute('data-cat') === cat; c.hidden = !on; if (on) n++; });
      chips.forEach(function (b) { var on = b.getAttribute('data-cat') === cat; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      if (countEl) countEl.textContent = 'عدد الملفات المعروضة: ' + n;
    };
    chips.forEach(function (b) { b.addEventListener('click', function () { var c = b.getAttribute('data-cat'); applyFilter(c); if (history.replaceState) history.replaceState(null, '', c === 'all' ? location.pathname : '#cat-' + c); }); });
    var hashFilter = function () { var h = location.hash || ''; if (h.indexOf('#cat-') === 0) applyFilter(h.slice(5)); else if (h.indexOf('#pdf-') === 0) { applyFilter('all'); var t = $(h); if (t) t.scrollIntoView({ block: 'center' }); } };
    window.addEventListener('hashchange', hashFilter); hashFilter();
    var known = $('#dl-known');
    var syncKnown = function () { var l = readLead(); if (!known) return; known.hidden = !l; if (l) known.querySelector('[data-known-name]').textContent = l.name || ''; };
    var forget = $('#dl-forget'); if (forget) forget.addEventListener('click', function () { try { localStorage.removeItem(LEAD_KEY); } catch (e) {} syncKnown(); });
    syncKnown();
  }
  var modal = $('#dl-modal');
  if (modal) {
    var form = $('#dl-form'), status = $('#dl-status'), submit = $('#dl-submit'), pending = null, openerBtn = null;
    var startDownload = function (url) { var a = document.createElement('a'); a.href = url; a.download = url.split('/').pop(); a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); };
    var setStatus = function (m, err) { status.textContent = m || ''; status.classList.toggle('is-error', !!err); };
    document.addEventListener('click', function (e) {
      var b = e.target.closest('.pdf-dl'); if (!b) return;
      var file = b.getAttribute('data-file'), title = b.getAttribute('data-title');
      if (readLead()) { startDownload(file); return; }
      pending = { file: file, title: title }; openerBtn = b;
      $('#dl-file').textContent = title; setStatus('');
      if (modal.showModal) { modal.showModal(); $('#dl-name').focus(); }
    });
    $('[data-close]', modal).addEventListener('click', function () { modal.close(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
    modal.addEventListener('close', function () { if (openerBtn) openerBtn.focus(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var d = { name: form.elements.name.value.trim(), email: form.elements.email.value.trim(), phone: form.elements.phone.value.trim(), company: form.elements.company.value.trim() };
      var payload = { 'الاسم': d.name, 'البريد الإلكتروني': d.email, 'الجوال': d.phone, 'الشركة': d.company || '—', 'الملف المطلوب': pending ? pending.title : '', '_subject': 'طلب تحميل ملف فني — موقع فايف إس', '_template': 'table', '_captcha': 'false', '_honey': form.elements._honey.value };
      submit.disabled = true; setStatus('جارٍ الإرسال…');
      fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (r) {
          if (!r.ok || String(r.j && r.j.success) === 'false') throw new Error();
          saveLead(d); var k = $('#dl-known'); if (k) { k.hidden = false; k.querySelector('[data-known-name]').textContent = d.name; }
          setStatus('تم الإرسال، بدأ التحميل.'); var p = pending; modal.close(); if (p) startDownload(p.file);
        })
        .catch(function () { setStatus('تعذّر إرسال البيانات. تحقق من الاتصال وحاول مرة أخرى.', true); })
        .then(function () { submit.disabled = false; });
    });
  }
})();
