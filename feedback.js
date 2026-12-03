/* Feedback-tool voor de voorstelpagina's.
   Laden met: <script src="feedback.js" data-site="covarte" data-accent="#002f4d" defer></script>
   Zonder Supabase-gegevens hieronder werkt de tool lokaal (alleen in deze browser). */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mqdxtacichisgckzjckk.supabase.co';       // bv. https://abcd1234.supabase.co
  var SUPABASE_ANON_KEY = 'sb_publishable_gpzDoPPe_X7omOr2d1RMYQ_AVuiSNof';  // de publieke anon key
  var TABLE = 'feedback_comments';
  var POLL_MS = 15000;

  var me = document.currentScript;
  var SITE = (me && me.getAttribute('data-site')) || 'covarte';
  var ACCENT = (me && me.getAttribute('data-accent')) || '#1f1f1f';
  /* page key = file + current view (data-view on <html>), so each template/version has its own comments */
  function getPage() { var f = (location.pathname.split('/').pop() || 'index.html'); var v = document.documentElement.getAttribute('data-view'); return v ? f + '#' + v : f; }
  var PAGE = getPage();
  var REMOTE = !!(SUPABASE_URL && SUPABASE_ANON_KEY);
  var LS_KEY = 'fb-local-' + SITE;

  /* ---------- opslag ---------- */
  var api = REMOTE ? {
    list: function () {
      return req('GET', '?site=eq.' + enc(SITE) + '&page=eq.' + enc(PAGE) + '&order=created_at.asc');
    },
    add: function (row) { return req('POST', '', row).then(function (r) { return r[0]; }); },
    patch: function (id, fields) { return req('PATCH', '?id=eq.' + enc(id), fields).then(function (r) { return r[0]; }); }
  } : {
    list: function () { return Promise.resolve(localAll().filter(function (c) { return c.page === PAGE; })); },
    add: function (row) {
      var all = localAll();
      row.id = 'l' + Date.now() + Math.random().toString(36).slice(2, 6);
      row.created_at = new Date().toISOString();
      row.resolved = false; all.push(row); localSave(all); return Promise.resolve(row);
    },
    patch: function (id, fields) {
      var all = localAll(), hit = null;
      all.forEach(function (c) { if (c.id === id) { Object.assign(c, fields); hit = c; } });
      localSave(all); return Promise.resolve(hit);
    }
  };
  function enc(v) { return encodeURIComponent(v); }
  function req(method, query, body) {
    return fetch(SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/' + TABLE + query, {
      method: method,
      headers: headers(),
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error(t || r.status); });
      return r.json();
    });
  }
  function headers() {
    var h = { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' };
    // de nieuwe publishable keys (sb_publishable_…) gaan enkel in apikey, de oude anon key ook als Bearer
    if (!/^sb_/.test(SUPABASE_ANON_KEY)) h.Authorization = 'Bearer ' + SUPABASE_ANON_KEY;
    return h;
  }
  function localAll() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch (e) { return []; } }
  function localSave(a) { try { localStorage.setItem(LS_KEY, JSON.stringify(a)); } catch (e) {} }
  function getName() { try { return localStorage.getItem('fb-name') || ''; } catch (e) { return ''; } }
  function setName(n) { try { localStorage.setItem('fb-name', n); } catch (e) {} }

  /* ---------- stijl ---------- */
  var css = '' +
    '.fb,.fb *{box-sizing:border-box;font-family:Poppins,"Helvetica Neue",Helvetica,Arial,sans-serif;letter-spacing:normal;text-transform:none}' +
    '.fb{--fb-accent:' + ACCENT + ';font-size:14px;line-height:20px;color:#1f1f1f}' +
    '.fb button{font:inherit;cursor:pointer}' +
    '.fb-fab{position:fixed;right:20px;bottom:20px;z-index:2147483600;display:flex;align-items:center;gap:8px;height:44px;padding:0 18px;border:0;border-radius:999px;background:var(--fb-accent);color:#fff;font-weight:600;box-shadow:0 8px 24px -8px rgba(0,0,0,.35)}' +
    '.fb-fab .fb-n{min-width:22px;height:22px;padding:0 6px;border-radius:999px;background:#fff;color:var(--fb-accent);font-size:12px;line-height:22px;text-align:center}' +
    '.fb-panel{position:fixed;top:0;right:0;bottom:0;width:min(380px,100vw);z-index:2147483601;background:#fff;box-shadow:-12px 0 40px -16px rgba(0,0,0,.3);display:flex;flex-direction:column}' +
    '.fb-panel[hidden],.fb-pop[hidden],.fb-bar[hidden]{display:none!important}' +
    '.fb-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px;border-bottom:1px solid #ececec}' +
    '.fb-head b{font-size:16px}' +
    '.fb-x{border:0;background:none;font-size:22px;line-height:1;padding:4px 6px;color:#666}' +
    '.fb-tools{display:flex;flex-direction:column;gap:12px;padding:16px 20px;border-bottom:1px solid #ececec}' +
    '.fb-add{height:44px;border:0;border-radius:8px;background:var(--fb-accent);color:#fff;font-weight:600}' +
    '.fb-tabs{display:flex;gap:6px}' +
    '.fb-tabs button{flex:1;height:34px;border:1px solid #dcdcdc;border-radius:8px;background:#fff;color:#444}' +
    '.fb-tabs button[aria-pressed=true]{border-color:var(--fb-accent);color:var(--fb-accent);font-weight:600}' +
    '.fb-list{flex:1;overflow:auto;padding:8px 12px 20px}' +
    '.fb-item{display:flex;gap:12px;width:100%;text-align:left;padding:12px 8px;border:0;border-bottom:1px solid #f0f0f0;background:none;color:inherit}' +
    '.fb-item:hover{background:#f7f7f7}' +
    '.fb-item p{margin:2px 0 0;color:#444;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}' +
    '.fb-meta{font-size:12px;color:#777}' +
    '.fb-empty{padding:24px 8px;color:#777}' +
    '.fb-who{font-size:13px;color:#555}.fb-who button{border:0;background:none;padding:0;color:var(--fb-accent);text-decoration:underline;text-underline-offset:3px}.fb-who[hidden]{display:none}' +
    '.fb-lbl{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:600;color:#555}' +
    '.fb-note{padding:10px 20px;font-size:12px;color:#8a5a00;background:#fff7e6}' +
    '.fb-layer{position:absolute;top:0;left:0;width:0;height:0;z-index:2147483500}' +
    '.fb-pin{position:absolute;width:30px;height:30px;margin:-30px 0 0 0;border:2px solid #fff;border-radius:50% 50% 50% 0;background:var(--fb-accent);color:#fff;font-size:12px;font-weight:600;line-height:26px;text-align:center;box-shadow:0 4px 12px rgba(0,0,0,.3);padding:0}' +
    '.fb-pin.is-res{background:#9a9a9a}' +
    '.fb-pin.is-new{background:#fff;border-color:var(--fb-accent);color:var(--fb-accent)}' +
    '.fb-pin.is-on{outline:3px solid rgba(0,0,0,.25);outline-offset:2px}' +
    '.fb-pop{position:absolute;z-index:2147483602;width:min(320px,calc(100vw - 24px));background:#fff;border-radius:10px;box-shadow:0 16px 48px -12px rgba(0,0,0,.35);padding:16px;display:flex;flex-direction:column;gap:10px}' +
    '.fb-pop input,.fb-pop textarea{width:100%;border:1px solid #d6d6d6;border-radius:8px;padding:9px 11px;font:inherit;color:#1f1f1f;background:#fff}' +
    '.fb-pop textarea{min-height:84px;resize:vertical}' +
    '.fb-pop input:focus,.fb-pop textarea:focus{outline:2px solid var(--fb-accent);outline-offset:-1px;border-color:transparent}' +
    '.fb-row{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}' +
    '.fb-btn{height:36px;padding:0 14px;border-radius:8px;border:1px solid var(--fb-accent);background:var(--fb-accent);color:#fff;font-weight:600}' +
    '.fb-btn.ghost{background:#fff;color:var(--fb-accent)}' +
    '.fb-btn:disabled{opacity:.5;cursor:default}' +
    '.fb-msg{display:flex;flex-direction:column;gap:2px;padding-bottom:10px;border-bottom:1px solid #f0f0f0}' +
    '.fb-msg p{margin:0;white-space:pre-wrap;word-wrap:break-word}' +
    '.fb-msg.reply{padding-left:12px;border-left:2px solid #ececec}' +
    '.fb-status{font-size:12px;font-weight:600;color:#2f6b3a}' +
    '.fb-err{font-size:12px;color:#b3261e}' +
    '.fb-bar{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:2147483603;display:flex;align-items:center;gap:12px;padding:10px 12px 10px 18px;border-radius:999px;background:#1f1f1f;color:#fff;box-shadow:0 8px 24px -8px rgba(0,0,0,.4);max-width:calc(100vw - 24px)}' +
    '.fb-bar button{height:30px;padding:0 12px;border:0;border-radius:999px;background:#fff;color:#1f1f1f}' +
    'html.fb-placing,html.fb-placing *{cursor:crosshair!important}' +
    'html.fb-placing .fb-bar,html.fb-placing .fb-bar *{cursor:default!important}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- opbouw ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function when(iso) {
    var d = new Date(iso); if (isNaN(d)) return '';
    return d.toLocaleDateString('nl-BE', { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' });
  }

  var root = el('div', 'fb'); root.setAttribute('data-fb', '');
  var fab = el('button', 'fb-fab', 'Feedback <span class="fb-n">0</span>'); fab.type = 'button';
  var panel = el('aside', 'fb-panel'); panel.hidden = true; panel.setAttribute('aria-label', 'Feedback');
  panel.innerHTML =
    '<div class="fb-head"><b>Feedback op <span class="fb-view">deze pagina</span></b><button type="button" class="fb-x" aria-label="Sluiten">×</button></div>' +
    (REMOTE ? '' : '<div class="fb-note">Testmodus: comments worden alleen in deze browser bewaard.</div>') +
    '<div class="fb-tools"><button type="button" class="fb-add">+ Comment plaatsen</button>' +
    '<span class="fb-who" hidden>Je reageert als <b></b> · <button type="button">Naam wijzigen</button></span>' +
    '<div class="fb-tabs"><button type="button" data-tab="open" aria-pressed="true">Open</button><button type="button" data-tab="res" aria-pressed="false">Opgelost</button></div></div>' +
    '<div class="fb-list"></div>';
  var bar = el('div', 'fb-bar', '<span>Klik op de plek waar je een comment wilt plaatsen.</span><button type="button">Annuleer</button>'); bar.hidden = true;
  var layer = el('div', 'fb-layer');
  var pop = el('div', 'fb-pop'); pop.hidden = true;
  root.appendChild(fab); root.appendChild(panel); root.appendChild(bar);
  layer.classList.add('fb'); pop.classList.add('fb');
  layer.setAttribute('data-fb', ''); pop.setAttribute('data-fb', '');

  function mount() { document.body.appendChild(root); document.body.appendChild(layer); document.body.appendChild(pop); }

  /* ---------- toestand ---------- */
  var items = [], tab = 'open', openId = null, draft = null;

  function tops() { return items.filter(function (c) { return !c.parent_id; }); }
  function replies(id) { return items.filter(function (c) { return c.parent_id === id; }); }
  function numberOf(c) { return tops().indexOf(c) + 1; }

  function load() {
    return api.list().then(function (rows) { items = rows || []; render(); }).catch(function (e) { console.warn('Feedback laden mislukt', e); });
  }

  /* ---------- positie ---------- */
  function anchorFor(node) {
    var parts = [];
    while (node && node.nodeType === 1 && node !== document.body) {
      if (node.id && !/^fb-/.test(node.id)) { parts.unshift('#' + CSS.escape(node.id)); break; }
      var i = 1, s = node; while ((s = s.previousElementSibling)) if (s.tagName === node.tagName) i++;
      parts.unshift(node.tagName.toLowerCase() + ':nth-of-type(' + i + ')');
      node = node.parentElement;
    }
    if (!parts.length) return 'body';
    return (parts[0].charAt(0) === '#' ? '' : 'body > ') + parts.join(' > ');
  }
  function posOf(c) {
    var x = c.page_x, y = c.page_y;
    if (c.anchor) {
      var a = null; try { a = document.querySelector(c.anchor); } catch (e) {}
      if (a) {
        var r = a.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) { x = r.left + scrollX + c.rel_x * r.width; y = r.top + scrollY + c.rel_y * r.height; }
      }
    }
    return { x: x, y: y };
  }

  /* ---------- weergave ---------- */
  function render() {
    var vl = document.documentElement.getAttribute('data-view-label'); if (vl) panel.querySelector('.fb-view').textContent = vl;
    var who = panel.querySelector('.fb-who'), nm = getName();
    who.hidden = !nm; who.querySelector('b').textContent = nm;
    var open = tops().filter(function (c) { return !c.resolved; });
    fab.querySelector('.fb-n').textContent = open.length;

    // pins
    layer.innerHTML = '';
    tops().forEach(function (c) {
      if (c.resolved && tab !== 'res' && openId !== c.id) return;
      var p = posOf(c), b = el('button', 'fb-pin' + (c.resolved ? ' is-res' : '') + (openId === c.id ? ' is-on' : ''), String(numberOf(c)));
      b.type = 'button'; b.style.left = p.x + 'px'; b.style.top = p.y + 'px';
      b.setAttribute('aria-label', 'Comment ' + numberOf(c) + ' van ' + c.author);
      b.addEventListener('click', function (e) { e.stopPropagation(); openThread(c.id); });
      layer.appendChild(b);
    });
    if (draft) {
      var d = el('div', 'fb-pin is-new', '+'); d.style.left = draft.page_x + 'px'; d.style.top = draft.page_y + 'px'; layer.appendChild(d);
    }

    // lijst
    var list = panel.querySelector('.fb-list');
    var shown = tops().filter(function (c) { return tab === 'res' ? c.resolved : !c.resolved; });
    list.innerHTML = shown.length ? '' : '<div class="fb-empty">' + (tab === 'res' ? 'Nog niets opgelost.' : 'Nog geen open comments op deze pagina.') + '</div>';
    shown.forEach(function (c) {
      var n = replies(c.id).length;
      var it = el('button', 'fb-item',
        '<span class="fb-pin' + (c.resolved ? ' is-res' : '') + '" style="position:static;flex:0 0 30px;margin:0">' + numberOf(c) + '</span>' +
        '<span style="min-width:0"><span class="fb-meta">' + esc(c.author) + ' · ' + when(c.created_at) + (n ? ' · ' + n + (n === 1 ? ' antwoord' : ' antwoorden') : '') + '</span><p>' + esc(c.body) + '</p></span>');
      it.type = 'button';
      it.addEventListener('click', function () {
        var p = posOf(c); window.scrollTo({ top: Math.max(0, p.y - innerHeight / 2), behavior: 'smooth' });
        if (innerWidth < 700) panel.hidden = true;
        setTimeout(function () { openThread(c.id); }, 350);
      });
      list.appendChild(it);
    });
    if (openId) placePop(openId);
  }

  function placePopAt(x, y) {
    pop.hidden = false;
    var w = pop.offsetWidth, h = pop.offsetHeight;
    var left = Math.min(Math.max(12 + scrollX, x + 18), scrollX + document.documentElement.clientWidth - w - 12);
    var top = y - 30;
    if (top + h > scrollY + innerHeight - 12) top = Math.max(scrollY + 12, scrollY + innerHeight - h - 12);
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
  }
  function placePop(id) { var c = find(id); if (c) { var p = posOf(c); placePopAt(p.x, p.y); } }
  function find(id) { for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i]; return null; }
  function closePop() { pop.hidden = true; openId = null; draft = null; render(); }

  function nameField() {
    return getName() ? '' : '<label class="fb-lbl">Je naam<input class="fb-name" placeholder="Voor- en achternaam" maxlength="80" autocomplete="name"></label>';
  }
  function readName(scope) {
    var f = scope.querySelector('.fb-name'); if (f) { var v = f.value.trim(); if (v) setName(v); return v; }
    return getName();
  }

  function openThread(id) {
    var c = find(id); if (!c) return;
    draft = null; openId = id;
    var msgs = [c].concat(replies(id)).map(function (m, i) {
      return '<div class="fb-msg' + (i ? ' reply' : '') + '"><span class="fb-meta"><b style="color:#1f1f1f">' + esc(m.author) + '</b> · ' + when(m.created_at) + '</span><p>' + esc(m.body) + '</p></div>';
    }).join('');
    pop.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center"><b>Comment ' + numberOf(c) + '</b><button type="button" class="fb-x" data-act="close" aria-label="Sluiten">×</button></div>' +
      (c.resolved ? '<span class="fb-status">Opgelost' + (c.resolved_by ? ' door ' + esc(c.resolved_by) : '') + '</span>' : '') +
      msgs +
      nameField() +
      '<textarea class="fb-body" placeholder="Antwoord…" maxlength="4000"></textarea>' +
      '<span class="fb-err" hidden></span>' +
      '<div class="fb-row"><button type="button" class="fb-btn ghost" data-act="toggle">' + (c.resolved ? 'Heropenen' : 'Resolve') + '</button><button type="button" class="fb-btn" data-act="reply">Antwoorden</button></div>';
    render();
  }

  function openComposer(d) {
    draft = d; openId = null;
    pop.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center"><b>Nieuwe comment</b><button type="button" class="fb-x" data-act="close" aria-label="Sluiten">×</button></div>' +
      nameField() +
      '<label class="fb-lbl">Je comment<textarea class="fb-body" placeholder="Wat wil je hier aanpassen of vragen?" maxlength="4000"></textarea></label>' +
      '<span class="fb-err" hidden></span>' +
      '<div class="fb-row"><button type="button" class="fb-btn ghost" data-act="close">Annuleer</button><button type="button" class="fb-btn" data-act="post">Plaatsen</button></div>';
    render(); placePopAt(d.page_x, d.page_y);
    var f = pop.querySelector('.fb-name') || pop.querySelector('.fb-body'); f.focus();
  }

  function showErr(msg) { var e = pop.querySelector('.fb-err'); if (e) { e.hidden = false; e.textContent = msg; } }

  pop.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'close') return closePop();
    var body = (pop.querySelector('.fb-body') || {}).value || '';
    if (act === 'post' || act === 'reply') {
      var name = readName(pop);
      if (!name) return showErr('Vul je naam in.');
      if (!body.trim()) return showErr('Schrijf eerst een comment.');
      b.disabled = true;
      var row = { site: SITE, page: PAGE, author: name, body: body.trim() };
      if (act === 'post') Object.assign(row, { anchor: draft.anchor, rel_x: draft.rel_x, rel_y: draft.rel_y, page_x: draft.page_x, page_y: draft.page_y, viewport_w: innerWidth });
      else Object.assign(row, { parent_id: openId, page_x: 0, page_y: 0 });
      api.add(row).then(function (saved) {
        items.push(saved);
        if (act === 'post') { draft = null; tab = 'open'; syncTabs(); openThread(saved.id); }
        else openThread(openId);
      }).catch(function (err) { b.disabled = false; showErr('Plaatsen mislukt. Probeer het opnieuw.'); console.warn(err); });
    }
    if (act === 'toggle') {
      var c = find(openId); if (!c) return;
      var who = readName(pop);
      if (!c.resolved && !who) return showErr('Vul je naam in.');
      b.disabled = true;
      var fields = c.resolved ? { resolved: false, resolved_by: null, resolved_at: null } : { resolved: true, resolved_by: who, resolved_at: new Date().toISOString() };
      api.patch(c.id, fields).then(function (saved) {
        Object.assign(c, saved || fields);
        if (c.resolved) closePop(); else openThread(c.id);
      }).catch(function (err) { b.disabled = false; showErr('Opslaan mislukt. Probeer het opnieuw.'); console.warn(err); });
    }
  });

  /* ---------- plaatsen ---------- */
  var placing = false;
  function startPlacing() {
    placing = true; closePop(); bar.hidden = false; document.documentElement.classList.add('fb-placing');
    if (innerWidth < 700) panel.hidden = true;
  }
  function stopPlacing() { placing = false; bar.hidden = true; document.documentElement.classList.remove('fb-placing'); }

  function swallow(e) {
    if (!placing || e.target.closest('[data-fb]')) return;
    e.preventDefault(); e.stopPropagation();
  }
  ['mousedown', 'pointerdown', 'mouseup', 'pointerup', 'submit'].forEach(function (t) { document.addEventListener(t, swallow, true); });
  document.addEventListener('click', function (e) {
    if (!placing) {
      if (!pop.hidden && !e.target.closest('[data-fb]')) closePop();
      return;
    }
    if (e.target.closest('[data-fb]')) return;
    e.preventDefault(); e.stopPropagation(); stopPlacing();
    var t = e.target, r = t.getBoundingClientRect();
    openComposer({
      anchor: anchorFor(t),
      rel_x: r.width ? Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) : 0,
      rel_y: r.height ? Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) : 0,
      page_x: e.pageX, page_y: e.pageY
    });
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (placing) { stopPlacing(); e.stopPropagation(); }
    else if (!pop.hidden) { closePop(); e.stopPropagation(); }
  }, true);

  /* ---------- bediening ---------- */
  function syncTabs() { panel.querySelectorAll('[data-tab]').forEach(function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-tab') === tab ? 'true' : 'false'); }); }
  fab.addEventListener('click', function () { panel.hidden = !panel.hidden; });
  panel.querySelector('.fb-x').addEventListener('click', function () { panel.hidden = true; });
  panel.querySelector('.fb-add').addEventListener('click', startPlacing);
  panel.querySelector('.fb-who button').addEventListener('click', function () {
    try { localStorage.removeItem('fb-name'); } catch (e) {}
    if (openId) openThread(openId); else render();
  });
  bar.querySelector('button').addEventListener('click', stopPlacing);
  panel.querySelectorAll('[data-tab]').forEach(function (t) {
    t.addEventListener('click', function () { tab = t.getAttribute('data-tab'); syncTabs(); render(); });
  });

  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(render, 120); });
  window.addEventListener('load', render);

  /* called by the mockup after switching template/version */
  window.fbReload = function (label) {
    var np = getPage(); if (label) { var v = panel.querySelector('.fb-view'); if (v) v.textContent = label; }
    if (np === PAGE) { render(); return; }
    PAGE = np; items = []; openId = null; draft = null; pop.hidden = true; render(); load();
  };

  function boot() {
    mount(); load();
    if (REMOTE) {
      setInterval(function () { if (!document.hidden && pop.hidden && !placing) load(); }, POLL_MS);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
