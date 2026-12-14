/* Acapella Studio website: the live studio on the home page, the guide's search and contents, and the small things. */
(function () {
  'use strict';
  var d = document, html = d.documentElement;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }

  /* ---------------- nav: dark over dark tiles, the phone menu */
  var nav = $('.nav');
  if (nav) {
    var navH = nav.offsetHeight || 52, ticking = false;
    var paint = function () {
      ticking = false;
      var el = d.elementFromPoint(Math.min(innerWidth - 2, 40), navH + 4);
      var th = el && el.closest ? el.closest('[data-theme]') : null;
      nav.classList.toggle('dark', !!th && th.getAttribute('data-theme') === 'dark' && !html.classList.contains('menu-open'));
    };
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    addEventListener('resize', paint);
    paint();
    var burger = $('.burger');
    if (burger) burger.addEventListener('click', function () {
      var open = html.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open);
      paint();
    });
    $$('.sheet a').forEach(function (a) { a.addEventListener('click', function () { html.classList.remove('menu-open'); paint(); }); });
  }

  /* ---------------- reveal on scroll */
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (el) { io.observe(el); });
  } else $$('.rv').forEach(function (el) { el.classList.add('in'); });

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------------- photo carousel */
  $$('[data-carousel]').forEach(function (box) {
    var track = $('.track', box), prev = $('.prev', box), next = $('.next', box);
    if (!track) return;
    var step = function () { var c = $('.card', track); return c ? c.getBoundingClientRect().width + 20 : 300; };
    var upd = function () {
      if (prev) prev.disabled = track.scrollLeft < 8;
      if (next) next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    };
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd);
    upd();
  });

  /* ---------------- picture viewer */
  var lb = $('.lb');
  if (lb) {
    var lbImg = $('img', lb), last = null;
    var close = function () { lb.classList.remove('on'); lbImg.removeAttribute('src'); if (last) last.focus(); };
    $$('button.ph[data-full]').forEach(function (b) {
      b.addEventListener('click', function () {
        last = b; lbImg.src = b.getAttribute('data-full'); lbImg.alt = ($('img', b) || {}).alt || '';
        lb.classList.add('on'); $('button', lb).focus();
      });
    });
    lb.addEventListener('click', function (e) { if (e.target !== lbImg) close(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb.classList.contains('on')) close(); });
  }

  /* ---------------- the guide */
  var guide = $('.g-main');
  if (guide) {
    var secs = $$('.g-sec', guide), links = $$('.toc a'), tocBtn = $('.toc-btn'), tocLabel = tocBtn ? $('span', tocBtn) : null;
    var norm = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
    secs.forEach(function (s) { s._t = norm(s.textContent); });
    var setOn = function (id) {
      links.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + id;
        a.classList.toggle('on', on);
        if (on && tocLabel) tocLabel.textContent = a.textContent;
      });
    };
    if ('IntersectionObserver' in window) {
      var spy = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setOn(e.target.id); });
      }, { rootMargin: '-25% 0px -65% 0px' });
      secs.forEach(function (s) { spy.observe(s); });
    }
    if (tocBtn) {
      tocBtn.addEventListener('click', function () { tocBtn.setAttribute('aria-expanded', html.classList.toggle('toc-open')); });
      links.forEach(function (a) { a.addEventListener('click', function () { html.classList.remove('toc-open'); tocBtn.setAttribute('aria-expanded', 'false'); }); });
    }
    var q = $('#q'), empty = $('.empty');
    if (q) q.addEventListener('input', function () {
      var v = norm(q.value.trim()), n = 0;
      secs.forEach(function (s) {
        var hit = !v || v.split(/\s+/).every(function (w) { return s._t.indexOf(w) >= 0; });
        s.hidden = !hit; if (hit) n++;
        var a = $('.toc a[href="#' + s.id + '"]');
        if (a) a.parentNode.hidden = !hit;
      });
      if (empty) empty.classList.toggle('on', n === 0);
      if (v && n) { var f = secs.filter(function (s) { return !s.hidden; })[0]; if (f && f.getBoundingClientRect().top < 0) f.scrollIntoView(); }
    });
    // numbered marks on the studio picture
    var lit = function (i, on) {
      $$('[data-m="' + i + '"]').forEach(function (el) { el.classList.toggle('on', on); });
    };
    $$('[data-m]').forEach(function (el) {
      var i = el.getAttribute('data-m');
      ['mouseenter', 'focus'].forEach(function (ev) { el.addEventListener(ev, function () { lit(i, true); }); });
      ['mouseleave', 'blur'].forEach(function (ev) { el.addEventListener(ev, function () { lit(i, false); }); });
      if (el.tagName === 'BUTTON') el.addEventListener('click', function () {
        var li = $('.legend [data-m="' + i + '"]');
        if (li && innerWidth < 960) li.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
    if (location.hash) { var t = d.getElementById(location.hash.slice(1)); if (t) setOn(t.id); }
  }

  /* ---------------- the live studio */
  var demo = $('.demo');
  if (!demo) return;
  var stage = $('.dstage', demo), scr = $('.dscreen', demo), cap = $('.dcap', demo), btn = $('.tour-btn', demo.parentNode);
  var T = JSON.parse(($('#demo-i18n') || {}).textContent || '{}');
  var S = {}, cur = 'video', base = 'video', playing = false, pos = 0, last = 0, recT = 0, loaded = false;
  var LEN = 13.6;
  function c(a, x, y, r) { return { a: a, x: x, y: y, r: r }; }
  function q(a, x, y, w, h) { return { a: a, x: x, y: y, w: w, h: h }; }
  var TOP = [c('tools', 32, 66, 24), c('premium', 80, 66, 21), c('video', 161, 66, 19), c('audio', 199, 66, 19), c('more', 278, 66, 22), c('editor', 328, 66, 24)];
  var BAR = [c('script', 36, 590, 25), c('full', 324, 590, 25), c('library', 36, 663, 25), c('play', 104, 663, 28), c('rec', 180, 663, 44), c('stop', 256, 663, 28)];
  var TABS = [c('e-part', 73, 129, 28), c('e-grid', 134, 129, 28), c('e-export', 194, 129, 28), c('e-library', 255, 129, 28), c('e-history', 315, 129, 28)];
  var BASES = { video: 1, audio: 1, kite: 1, orbit: 1, hive: 1 };
  function spots(s) {
    if (BASES[s]) return TOP.concat(BAR);
    if (s === 'rec' || s === 'rec-a') return [c('rec', 180, 663, 44)];
    if (s === 'tools') return [q('back', 330, 92, 30, 660), c('tools', 32, 66, 24)];
    if (s.indexOf('e-') === 0) return [q('back', 0, 92, 28, 660), c('editor', 328, 66, 24)].concat(TABS);
    if (s === 'more') {
      var m = [q('back', 0, 0, 360, 800)];
      ['projects', 'undo', 'redo', 'import', 'share', 'help'].forEach(function (a, i) { m.push(q(a, 150, 94 + 48 * i, 198, 48)); });
      return m;
    }
    if (s === 'projects') return [q('back', 0, 0, 360, 150), q('back', 8, 250, 344, 420), c('back', 321, 183, 22)];
    if (s === 'help') return [c('back', 27, 68, 24)];
    if (s === 'premium') return [c('back', 27, 55, 24)];
    if (s === 'share') return [q('back', 0, 0, 360, 398), q('back', 0, 450, 360, 300)];
    if (s === 'full') return [q('back', 0, 0, 360, 800)];
    if (s === 'script') return [c('back', 36, 590, 25)];
    if (s === 'tray') return [q('back', 0, 0, 360, 584), c('tpl:auto', 48, 656, 40), c('tpl:kite', 134, 656, 40), c('tpl:orbit', 220, 656, 40), c('tpl:hive', 306, 656, 40)];
    return [];
  }
  var CAP = { 'rec-a': 'rec', hive: 'honeycomb', share: 'share-sheet' };
  var ENTER = { premium: 'up', help: 'up', full: 'zoom', tools: 'panel', more: 'panel', projects: 'panel', share: 'panel', tray: 'panel' };

  function isPanel(s) { return !BASES[s] && s !== 'rec' && s !== 'rec-a'; }
  function render() {
    $$('.hot', stage).forEach(function (h) { h.remove(); });
    spots(cur).forEach(function (p) {
      var b = d.createElement('button');
      b.type = 'button';
      b.className = 'hot' + (p.w ? ' sq' : '');
      if (p.w) { b.style.cssText = 'left:' + p.x + 'px;top:' + p.y + 'px;width:' + p.w + 'px;height:' + p.h + 'px'; b.tabIndex = -1; }
      else b.style.cssText = 'left:' + p.x + 'px;top:' + p.y + 'px;width:' + 2 * p.r + 'px;height:' + 2 * p.r + 'px';
      var lab = (T.labels || {})[p.a.replace('tpl:', '')] || p.a;
      b.setAttribute('aria-label', lab);
      if (!p.w) b.title = lab;
      b.addEventListener('click', function (e) { if (suppress) return; act(p.a); });
      stage.appendChild(b);
    });
    var k = CAP[cur] || (cur.indexOf('e-') === 0 ? 'editor' : cur);
    var txt = (T.cap || {})[k];
    if (txt && cap.textContent !== txt) {
      cap.classList.add('swap');
      setTimeout(function () { cap.textContent = txt; cap.classList.remove('swap'); }, 180);
    }
  }
  function go(s, instant) {
    if (!S[s] || s === cur) return;
    var old = $('.dstate.on', stage);
    var el = d.createElement('div');
    var closing = old && isPanel(cur) && !isPanel(s);
    el.setAttribute('aria-hidden', 'true');
    el.className = 'dstate on' + (instant || reduced || closing ? '' : ' enter ' + (ENTER[s] || ''));
    el.innerHTML = S[s];
    if (old) {
      old.classList.remove('on', 'enter');
      if (closing && !instant && !reduced) {
        stage.insertBefore(el, old);
        old.classList.add('closing');
        if (ENTER[cur] === 'up') old.classList.add('up');
        setTimeout(function () { old.remove(); }, 380);
      } else {
        stage.appendChild(el);
        setTimeout(function () { old.remove(); }, instant || reduced ? 0 : 420);
      }
    } else stage.appendChild(el);
    cur = s;
    if (BASES[s]) base = s;
    if (s === 'rec' || s === 'rec-a') { recT = performance.now(); setPlaying(false); }
    paintTime(el);
    render();
  }
  function back() { go(base); }
  function fmt(t) { var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function paintTime(el) {
    el = el || $('.dstate.on', stage);
    if (!el) return;
    var f = $('.skf', el), th = $('.skt', el), m = $('.skm', el), pp = $('.pp', el), r = $('.rect', el);
    if (f) f.style.width = (296 * pos).toFixed(1) + 'px';
    if (th) th.style.left = (32 + 296 * pos).toFixed(1) + 'px';
    if (m) m.textContent = fmt(pos * LEN) + ' / ' + fmt(LEN);
    if (pp && T.icons) { var want = playing ? 'pause' : 'play'; if (pp._i !== want) { pp.firstChild.innerHTML = T.icons[want]; pp._i = want; } }
    if (r) { var s = Math.floor((performance.now() - recT) / 1000); r.textContent = '00:' + pad(Math.floor(s / 60)) + ':' + pad(s % 60); }
  }
  function loop(t) {
    if (playing) { pos += (t - (last || t)) / 1000 / LEN; if (pos >= 1) pos -= 1; }
    last = t;
    paintTime();
    if (playing || cur === 'rec' || cur === 'rec-a') requestAnimationFrame(loop); else last = 0;
  }
  function setPlaying(on) {
    playing = on;
    stage.classList.toggle('playing', on && !reduced);
    last = 0;
    requestAnimationFrame(loop);
  }
  function act(a) {
    if (a === 'back') return back();
    if (a === 'video' || a === 'audio') return go(a === 'audio' ? 'audio' : (base === 'audio' ? 'video' : base));
    if (a === 'tools') return cur === 'tools' ? back() : go('tools');
    if (a === 'editor') return cur.indexOf('e-') === 0 ? back() : go('e-part');
    if (a === 'library') return go('e-library');
    if (a === 'more') return cur === 'more' ? back() : go('more');
    if (a === 'play') return setPlaying(!playing);
    if (a === 'stop') { pos = 0; setPlaying(false); return; }
    if (a === 'rec') {
      if (cur === 'rec' || cur === 'rec-a') { var b = cur === 'rec-a' ? 'audio' : base; cur = 'x'; go(b); requestAnimationFrame(loop); return; }
      go(base === 'audio' ? 'rec-a' : 'rec'); requestAnimationFrame(loop); return;
    }
    if (a.indexOf('tpl:') === 0) { var tp = a.slice(4); return go(tp === 'auto' ? 'video' : tp); }
    if (a === 'undo' || a === 'redo' || a === 'import') return back();
    if (S[a]) return go(a);
  }

  /* swipes, like the app: right opens the Music tools, left the Editor, up the templates */
  var p0 = null, suppress = false;
  scr.addEventListener('pointerdown', function (e) { p0 = { x: e.clientX, y: e.clientY, m: e.pointerType === 'mouse' }; userTouch(e); });
  scr.addEventListener('pointerup', function (e) {
    if (!p0) return;
    var k = scr.getBoundingClientRect().width / 360, dx = (e.clientX - p0.x) / k, dy = (e.clientY - p0.y) / k, m = p0.m;
    p0 = null;
    if (Math.abs(dx) < 36 && Math.abs(dy) < 36) return;
    suppress = true; setTimeout(function () { suppress = false; }, 60);
    if (Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx > 0) { if (cur.indexOf('e-') === 0) back(); else if (BASES[cur]) go('tools'); }
      else { if (cur === 'tools') back(); else if (BASES[cur]) go('e-part'); }
    } else if (m) {
      if (dy < 0 && BASES[cur] && cur !== 'audio') go('tray');
      else if (dy > 0 && cur === 'tray') back();
    }
  });
  scr.addEventListener('pointercancel', function () { p0 = null; });
  scr.addEventListener('dblclick', function (e) {
    var r = scr.getBoundingClientRect(), y = (e.clientY - r.top) / (r.width / 360);
    if (BASES[cur] && cur !== 'audio' && y > 92 && y < 530) go('full');
  });

  /* the guided tour that plays by itself until someone touches the phone */
  var finger = d.createElement('div'); finger.className = 'finger'; stage.appendChild(finger);
  var TOUR = [['play', 2600], ['rec', 3400], ['rec', 1100], ['audio', 2800], ['video', 900], ['tools', 2600], ['tools', 900],
    ['swipe', 1700], ['tpl:kite', 2300], ['swipe', 1300], ['tpl:orbit', 2300], ['swipe', 1300], ['tpl:hive', 2300], ['swipe', 1100], ['tpl:auto', 1000],
    ['editor', 2200], ['e-grid', 1800], ['e-export', 1900], ['editor', 900], ['more', 1700], ['share', 2600], ['back', 900],
    ['premium', 2800], ['back', 1000], ['stop', 1400]];
  var tourId = 0, stopped = false, visible = false, waiters = [];
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function whenVisible() { return visible ? Promise.resolve() : new Promise(function (r) { waiters.push(r); }); }
  function where(a) {
    var s = spots(cur).filter(function (p) { return p.a === a; }).pop();
    if (!s) return null;
    return s.w ? [s.x + s.w / 2, Math.min(s.y + s.h / 2, s.y + 24)] : [s.x, s.y];
  }
  function point(x, y) { finger.style.left = x + 'px'; finger.style.top = y + 'px'; finger.classList.add('on'); }
  async function step(a, id) {
    if (a === 'swipe') {
      finger.style.transition = 'none'; point(180, 520); finger.offsetWidth; finger.style.transition = '';
      await sleep(120); point(180, 330); await sleep(420); if (id !== tourId) return;
      finger.classList.remove('on'); go('tray'); return;
    }
    var w = where(a); if (!w) { act(a); return; }
    point(w[0], w[1]); await sleep(560); if (id !== tourId) return;
    finger.classList.remove('tap'); finger.offsetWidth; finger.classList.add('tap');
    await sleep(160); if (id !== tourId) return;
    act(a);
    await sleep(240); finger.classList.remove('on');
  }
  async function tour() {
    var id = ++tourId;
    if (btn) btn.hidden = true;
    pos = 0; setPlaying(false); go('video', true);
    while (id === tourId) {
      for (var i = 0; i < TOUR.length; i++) {
        await whenVisible(); if (id !== tourId) return;
        await step(TOUR[i][0], id); if (id !== tourId) return;
        await sleep(TOUR[i][1]); if (id !== tourId) return;
      }
      pos = 0;
    }
  }
  function stopTour() {
    if (stopped) return;
    stopped = true; tourId++; finger.classList.remove('on');
    if (btn) btn.hidden = false;
  }
  function userTouch(e) { if (e.isTrusted) stopTour(); }
  if (btn) btn.addEventListener('click', function () { stopped = false; tour(); });

  /* the "try" list next to the phone */
  var TRY = { rec: 'rec', audio: 'audio', tools: 'tools', layout: 'swipe', editor: 'editor', more: 'more', premium: 'premium' };
  $$('[data-try]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!loaded) return;
      stopTour();
      var a = TRY[b.getAttribute('data-try')];
      if (a === 'audio' && cur === 'audio') a = 'video';
      if (!BASES[cur] && !(a === 'rec' && (cur === 'rec' || cur === 'rec-a'))) go(base, true);
      if (a === 'swipe') { var s = tourId; step('swipe', s); }
      else {
        var w = where(a);
        if (w) { var p = d.createElement('div'); p.className = 'pulse'; p.style.left = w[0] + 'px'; p.style.top = w[1] + 'px'; stage.appendChild(p); setTimeout(function () { p.remove(); }, 3300); }
        setTimeout(function () { act(a); }, 450);
      }
      b.parentNode.classList.add('done');
      if (innerWidth < 1100) { var r = scr.getBoundingClientRect(); if (r.top < 40 || r.bottom > innerHeight) scr.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });
  });

  fetch(demo.getAttribute('data-src')).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
    var box = d.createElement('div'); box.innerHTML = t;
    $$('template', box).forEach(function (x) { S[x.getAttribute('data-s')] = x.innerHTML; });
    loaded = true;
    var first = $('.dstate.on', stage);
    if (first) first.innerHTML = S.video;
    paintTime(); render();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) { var w = waiters; waiters = []; w.forEach(function (f) { f(); }); }
      }, { threshold: 0.35 }).observe(scr);
    } else visible = true;
    if (!reduced) tour(); else if (btn) btn.hidden = false;
  }).catch(function () { /* the picture stays as it is */ });
})();
