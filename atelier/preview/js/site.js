/* Atelier Launch Co. — shared behaviour. Plain script, no build step.
   Prices live in ONE place (PRICING below). Every page that shows or carries a
   price recalculates it from these rules; nothing is ever read from the URL
   except which options were chosen. */
(function () {
  'use strict';
  var PRICING = {"email": "atelierlaunchco@gmail.com", "packages": {"foundation": {"name": "The Foundation", "price": 1450}, "storefront": {"name": "The Storefront", "price": 4800}, "full-launch": {"name": "The Full Launch", "price": 7500}}, "services": ["Site Audit", "Keyword Overhaul", "AI/LLM SEO", "Full SEO Care"], "sizes": ["1–5 pages", "6–10 pages", "11–20 pages", "20+ pages"], "rates": [[249, 349, 449, 599], [399, 499, 649, 849], [449, 549, 699, 899], [549, 699, 899, 1149]], "freq": [{"name": "one-time", "mult": 1.0, "per": "per engagement"}, {"name": "quarterly", "mult": 0.9, "per": "per quarter"}, {"name": "monthly", "mult": 0.85, "per": "per month"}], "descs": ["A technical and on-page review of speed, structure, keywords and local visibility, delivered as a prioritized action plan you can hand to any developer or have us carry out.", "Keyword research and an on-page rewrite: titles, descriptions, headings and copy tuned to the terms your clients search, plus a content plan to keep it current.", "We clarify your services, publish useful answers and track identifiable visits from AI tools. Each platform decides which sources to show.", "Ongoing care: audits, keyword tuning, AI visibility work, Google Business Profile upkeep where your business is eligible, content updates and a monthly report in plain English."]};

  var root = document.documentElement;
  var INQUIRE = root.getAttribute('data-inquire') || '/inquire';
  var host = location.hostname;
  // "Live" means a real Netlify deployment that can receive form posts.
  var LIVE = !!window.__ATELIER_FORCE_LIVE ||
    /(^|\.)atelierlaunchco\.com$/.test(host) || /\.netlify\.app$/.test(host);

  function $(id) { return document.getElementById(id); }
  function money(n) { return '$' + Number(n).toLocaleString('en-US'); }

  /* ---------- measurement: each event fires at most once per page view ---------- */
  var fired = {};
  function track(name, params) {
    if (fired[name]) return;
    fired[name] = true;
    var p = params || {};
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(Object.assign({ event: name }, p));
      if (typeof window.gtag === 'function') window.gtag('event', name, p);
      if (typeof window.plausible === 'function') window.plausible(name, { props: p });
    } catch (e) { /* measurement must never break the page */ }
  }
  window.atelierTrack = track;

  /* ---------- selections: #pkg-storefront or #est-s3-p1-f2 ---------- */
  function parseSel(hash) {
    var h = String(hash || '').replace(/^#/, '');
    var m = /^pkg-([a-z-]+)$/.exec(h);
    if (m && PRICING.packages[m[1]]) return { kind: 'pkg', id: m[1] };
    m = /^est-s([0-3])-p([0-3])-f([0-2])$/.exec(h);
    if (m) return { kind: 'est', s: +m[1], p: +m[2], f: +m[3] };
    return null;
  }
  function selHash(sel) {
    if (!sel) return '';
    return sel.kind === 'pkg' ? '#pkg-' + sel.id : '#est-s' + sel.s + '-p' + sel.p + '-f' + sel.f;
  }
  function estPrice(sel) {
    return Math.round(PRICING.rates[sel.s][sel.p] * PRICING.freq[sel.f].mult);
  }
  function describe(sel) {
    if (!sel) return { label: 'Not sure yet', price: '', line: 'Not sure yet' };
    if (sel.kind === 'pkg') {
      var k = PRICING.packages[sel.id];
      return { label: k.name, price: money(k.price), per: 'flat fee', line: k.name + ' — ' + money(k.price) + ' flat fee' };
    }
    var f = PRICING.freq[sel.f];
    var label = PRICING.services[sel.s] + ', ' + PRICING.sizes[sel.p] + ', ' + f.name;
    return { label: label, price: money(estPrice(sel)), per: f.per, line: label + ' — ' + money(estPrice(sel)) + ' ' + f.per };
  }
  window.atelierPricing = { parseSel: parseSel, estPrice: estPrice, describe: describe, data: PRICING };

  /* ---------- menus close on Escape or outside click ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('header.site details[open]').forEach(function (d) {
      d.open = false; var s = d.querySelector('summary'); if (s) s.focus();
    });
  });
  document.addEventListener('click', function (e) {
    document.querySelectorAll('header.site details[open]').forEach(function (d) {
      if (!d.contains(e.target)) d.open = false;
    });
  });

  /* ---------- old homepage anchors keep working ---------- */
  var legacy = root.getAttribute('data-legacy');
  if (legacy) {
    try {
      var map = JSON.parse(legacy), h = location.hash;
      if (h && map[h] && !document.querySelector(h)) location.replace(map[h]);
    } catch (e) {}
  }

  /* ---------- SEO estimate (local SEO page) ---------- */
  var est = $('est');
  if (est) {
    var cur = parseSel(location.hash);
    var st = cur && cur.kind === 'est' ? cur : { kind: 'est', s: 0, p: 1, f: 0 };
    var sizeEl = $('est-size'), book = $('est-book');
    function paint() {
      sizeEl.value = String(st.p);
      est.querySelectorAll('[data-svc]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.svc === st.s)); });
      est.querySelectorAll('[data-freq]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.freq === st.f)); });
      $('est-val').textContent = money(estPrice(st));
      $('est-per').textContent = PRICING.freq[st.f].per;
      $('est-desc').textContent = PRICING.descs[st.s];
      $('est-live').textContent = describe(st).line;
      book.href = INQUIRE + selHash(st);
    }
    function changed() {
      paint();
      try { history.replaceState(null, '', selHash(st)); } catch (e) {}
      track('estimate_complete', { selection: describe(st).label });
    }
    sizeEl.addEventListener('change', function () { st.p = +sizeEl.value; changed(); });
    est.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.svc !== undefined) { st.s = +b.dataset.svc; changed(); }
      else if (b.dataset.freq !== undefined) { st.f = +b.dataset.freq; changed(); }
      else if (b.id === 'est-copy') {
        var url = location.href.split('#')[0] + selHash(st), out = $('est-copied');
        var done = function (ok) { out.textContent = ok ? 'Link copied.' : 'Copy this link: ' + url; };
        try { navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); }); }
        catch (err) { done(false); }
      }
    });
    paint();
    if (cur && cur.kind === 'est') { var sec = $('estimate'); if (sec) sec.scrollIntoView(); }
  }

  /* ---------- inquiry form ---------- */
  var form = $('inquiry');
  if (form) {
    var svc = $('f-service'), seoBox = $('seo-opts');
    var fS = $('f-seo-type'), fP = $('f-seo-size'), fF = $('f-seo-freq');
    var DRAFT = 'atelier-inquiry-draft';
    var textIds = ['f-first', 'f-last', 'f-email', 'f-goal', 'f-url', 'f-budget'];
    var sending = false;

    function newId() { return 'AL-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(); }
    $('f-id').value = newId();

    function currentSel() {
      var v = svc.value;
      if (v === 'seo') return { kind: 'est', s: +fS.value, p: +fP.value, f: +fF.value };
      if (PRICING.packages[v]) return { kind: 'pkg', id: v };
      return null;
    }
    function paintSummary() {
      var sel = currentSel(), d = describe(sel);
      seoBox.hidden = svc.value !== 'seo';
      $('sum-label').textContent = svc.value === '' ? 'Nothing selected yet' : d.label;
      $('sum-price').textContent = d.price || '—';
      $('sum-per').textContent = d.price ? d.per : (svc.value === 'unsure' ? 'We will recommend a fit on the call' : 'Choose an option above');
      $('f-summary').value = svc.value === '' ? '' : d.line;   // recalculated here, never taken from the link
      try { history.replaceState(null, '', sel ? selHash(sel) : location.pathname + location.search); } catch (e) {}
    }
    function applySel(sel) {
      if (!sel) return;
      if (sel.kind === 'pkg') svc.value = sel.id;
      else { svc.value = 'seo'; fS.value = String(sel.s); fP.value = String(sel.p); fF.value = String(sel.f); }
    }
    function saveDraft() {
      try {
        var d = {}; textIds.forEach(function (id) { d[id] = $(id).value; });
        sessionStorage.setItem(DRAFT, JSON.stringify(d));
      } catch (e) {}
    }
    function loadDraft() {
      try {
        var d = JSON.parse(sessionStorage.getItem(DRAFT) || '{}');
        textIds.forEach(function (id) { if (d[id] && !$(id).value) $(id).value = d[id]; });
      } catch (e) {}
    }

    var arrived = parseSel(location.hash);
    applySel(arrived);
    loadDraft();
    paintSummary();
    if (arrived) $('carried').hidden = false;

    [svc, fS, fP, fF].forEach(function (el) { el.addEventListener('change', paintSummary); });
    form.addEventListener('input', function () { saveDraft(); track('inquiry_start'); });

    function setErr(id, msg) {
      var el = $(id), box = $(id + '-err');
      if (msg) { el.setAttribute('aria-invalid', 'true'); box.textContent = msg; box.hidden = false; }
      else { el.removeAttribute('aria-invalid'); box.textContent = ''; box.hidden = true; }
      return !msg;
    }
    function validate() {
      var bad = [];
      if (!setErr('f-first', $('f-first').value.trim() ? '' : 'Enter your first name.')) bad.push('f-first');
      var em = $('f-email').value.trim();
      if (!setErr('f-email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) ? '' : 'Enter an email address we can reply to, like name@example.com.')) bad.push('f-email');
      if (!setErr('f-service', svc.value ? '' : 'Choose what you would like help with. “Not sure yet” is fine.')) bad.push('f-service');
      if (!setErr('f-goal', $('f-goal').value.trim().length >= 5 ? '' : 'Tell us in a sentence what you want this project to do.')) bad.push('f-goal');
      var u = $('f-url').value.trim();
      if (!setErr('f-url', !u || /^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/.test(u) ? '' : 'That web address does not look right. Leave it blank if you do not have one.')) bad.push('f-url');
      var s = $('form-errors');
      if (bad.length) {
        s.hidden = false;
        s.textContent = bad.length === 1 ? 'One field needs attention before we can send this.' : bad.length + ' fields need attention before we can send this.';
        $(bad[0]).focus();
      } else { s.hidden = true; s.textContent = ''; }
      return !bad.length;
    }
    function payload() { return new URLSearchParams(new FormData(form)); }
    function rowsFrom(p) {
      var labels = { 'submission-id': 'Reference', 'first-name': 'First name', 'last-name': 'Last name', email: 'Email', service: 'Service', 'estimate-summary': 'Selection and price', goal: 'Goal', 'website-url': 'Website', budget: 'Budget' };
      var html = '';
      Object.keys(labels).forEach(function (k) {
        var v = p.get(k); if (!v) return;
        var td = document.createElement('td'); td.textContent = v;
        html += '<tr><th scope="row">' + labels[k] + '</th>' + td.outerHTML + '</tr>';
      });
      return html;
    }
    function mailto(p) {
      var body = 'Selection: ' + (p.get('estimate-summary') || 'Not sure yet') + '\nGoal: ' + (p.get('goal') || '') + '\nName: ' + (p.get('first-name') || '') + ' ' + (p.get('last-name') || '') + '\nReference: ' + (p.get('submission-id') || '');
      return 'mailto:' + PRICING.email + '?subject=' + encodeURIComponent('Inquiry: ' + (p.get('estimate-summary') || 'Not sure yet')) + '&body=' + encodeURIComponent(body);
    }
    function finish(kind, p) {
      var ok = $('sent'), bad = $('failed'), btn = $('f-submit');
      sending = false; btn.disabled = false; btn.textContent = 'Send my inquiry';
      if (kind === 'fail') {
        bad.hidden = false; $('fail-mail').href = mailto(p); bad.focus();
        return;                                            // form and everything typed stay in place
      }
      bad.hidden = true;
      form.hidden = true; $('intro').hidden = true;
      $('sent-rows').innerHTML = rowsFrom(p);
      $('sent-title').textContent = kind === 'preview' ? 'Preview only: nothing was sent' : 'Thank you. We have your inquiry.';
      $('sent-mode').hidden = kind !== 'preview';
      $('d-id').value = p.get('submission-id');
      ok.hidden = false; ok.focus();
      try { sessionStorage.removeItem(DRAFT); } catch (e) {}
      if (kind === 'sent') track('inquiry_submit', { selection: p.get('estimate-summary') || 'unsure' });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;                                 // second click or Enter while sending: ignored
      if (!validate()) return;
      sending = true;
      var btn = $('f-submit'); btn.disabled = true; btn.textContent = 'Sending…';
      var p = payload();
      if (!LIVE) { finish('preview', p); return; }
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: p.toString() })
        .then(function (r) { finish(r.ok ? 'sent' : 'fail', p); }, function () { finish('fail', p); });
    });

    var more = $('details-form');
    if (more) more.addEventListener('submit', function (e) {
      e.preventDefault();
      var b = $('d-submit'), out = $('d-out'); if (b.disabled) return;
      b.disabled = true;
      var say = function (t) { out.textContent = t; out.hidden = false; };
      if (!LIVE) { say('Preview only: these answers were not sent.'); return; }
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(more)).toString() })
        .then(function (r) { if (r.ok) say('Added to your inquiry. Thank you.'); else { b.disabled = false; say('That did not go through. You can tell us on the call instead.'); } },
              function () { b.disabled = false; say('That did not go through. You can tell us on the call instead.'); });
    });
  }

  /* ---------- checklist signup ---------- */
  var nl = $('nl-form');
  if (nl) nl.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = $('nl-submit'), out = $('nl-out'), em = $('nl-email');
    if (b.disabled) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())) {
      em.setAttribute('aria-invalid', 'true'); out.textContent = 'Enter an email address like name@example.com.'; out.hidden = false; em.focus(); return;
    }
    em.removeAttribute('aria-invalid'); b.disabled = true;
    var say = function (t, again) { out.textContent = t; out.hidden = false; b.disabled = !again ? true : false; };
    if (!LIVE) { say('Preview only: nothing was sent.', true); return; }
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(nl)).toString() })
      .then(function (r) { if (r.ok) { say('Thank you. Check your inbox for the checklist.'); track('checklist_signup'); } else say('That did not go through. Email ' + PRICING.email + ' and we will send it.', true); },
            function () { say('That did not go through. Email ' + PRICING.email + ' and we will send it.', true); });
  });

  /* ---------- Library: sample views and checkout starts are counted apart from studio inquiries ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-track]'); if (!a) return;
    fired[a.dataset.track] = false;                       // one event per click, not per page
    track(a.dataset.track, { item: a.dataset.item || '' });
  });
  document.querySelectorAll('details[data-track]').forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) track(d.dataset.track, { item: d.dataset.item || '' }); });
  });
})();
