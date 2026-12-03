/* leadstreet-balk bovenaan de voorstelpagina's, in de stijl van de leadstreet-navigatie.
   Laden met: <script src="ls-bar.js" data-brand="Covarte" data-other="Coeck" data-other-url="https://…/modules.html" defer></script>
   Optioneel: data-nav="Label|pagina.html;Label|pagina.html" voor eigen menu-items, of data-nav="" voor geen menu. Zonder data-nav: Pagina's + Modules. */
(function () {
  'use strict';
  var CONTACT = {
    name: 'Juaro Rosweide',
    role: '',                       // bv. 'Designer'
    email: 'juaro@leadstreet.be',
    phone: '',                      // bv. '+32 …'
    photo: 'assets/img/juaro.jpg',  // ontbreekt het bestand → initialen
    initials: 'JR'
  };
  var RED = '#ce181b';

  var me = document.currentScript;
  var BRAND = (me && me.getAttribute('data-brand')) || '';
  var TITLE = (me && me.getAttribute('data-title')) || 'Voorstel landingspagina\'s'; // wat we doen, gevolgd door de klantnaam
  var OTHER = (me && me.getAttribute('data-other')) || '';
  var OTHER_URL = (me && me.getAttribute('data-other-url')) || '';
  var PAGE = location.pathname.split('/').pop() || 'index.html';
  var IS_LANDING = PAGE !== 'index.html' && PAGE !== 'modules.html';
  var NAV = me && me.hasAttribute('data-nav') ? me.getAttribute('data-nav') : null; // null = standaard menu

  var css = '' +
    '.lsb,.lsb *{box-sizing:border-box;font-family:Archivo,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;letter-spacing:normal;text-transform:none}' +
    /* zwevende witte balk, vast tegen de bovenrand, onderaan afgerond (zoals leadstreet.be na het scrollen) */
    '.lsb{position:fixed;top:0;left:50%;z-index:2147483000;width:min(1312px,calc(100% - 128px));transform:translateX(-50%);transition:transform .35s ease;color:#404040;font-size:14px;line-height:20px}' +
    '.lsb.lsb-hide{transform:translate(-50%,-110%)}' +
    '.lsb-box{height:72px;padding:0 48px;display:flex;align-items:center;justify-content:space-between;gap:24px;background:#fafafa;border:1px solid #e5e5e5;border-top:0;border-radius:0 0 24px 24px;box-shadow:0 10px 30px -16px rgba(0,0,0,.25)}' +
    '.lsb-start{min-width:0;display:flex;align-items:center;gap:40px}' +
    '.lsb a{color:inherit;text-decoration:none;background:none;padding:0;display:inline-flex;align-items:center;font-size:14px;font-weight:600;line-height:20px;gap:0;justify-content:flex-start;min-height:0;border:0;border-radius:0}' +
    '.lsb .lsb-logo img{width:117px;height:auto;display:block}' +
    '.lsb-nav{display:flex;flex-direction:row;align-items:center;gap:16px}' +
    '.lsb .lsb-nav a{color:#404040;white-space:nowrap;padding:4px 8px;border-radius:8px;transition:opacity .15s}' +
    '.lsb .lsb-nav a:hover{opacity:.7}' +
    '.lsb .lsb-nav a[aria-current=page]{text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:2px;text-decoration-color:#d02329}' +
    '.lsb-ctx{color:#737373;font-size:13px;font-weight:500;white-space:nowrap;padding-left:16px;border-left:1px solid #e5e5e5}' +
    '.lsb-ctx b{color:#404040;font-weight:600}' +
    '.lsb-end{display:flex;align-items:center;gap:16px}' +
    '.lsb-me{position:relative}' +
    '.lsb-me>button{display:flex;align-items:center;gap:8px;height:36px;border:1px solid #d02329;background:transparent;border-radius:9999px;padding:2px 12px 2px 3px;font:inherit;font-size:14px;font-weight:600;color:#0b0a0a;cursor:pointer;transition:opacity .15s}' +
    '.lsb-me>button:hover{opacity:.75}' +
    '.lsb-av{width:28px;height:28px;border-radius:50%;background:#d02329;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;overflow:hidden;flex:0 0 auto}' +
    '.lsb-av img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.lsb .lsb-cta{height:36px;padding:8px 12px;border:1px solid #d02329;border-radius:9999px;background:#d02329;color:#fafafa;font-weight:600;justify-content:center;white-space:nowrap;transition:opacity .15s}' +
    '.lsb .lsb-cta:hover{opacity:.85}' +
    '.lsb-card{position:absolute;right:0;top:calc(100% + 14px);width:300px;background:#fafafa;border-radius:24px;box-shadow:0 24px 56px -18px rgba(0,0,0,.35);border:1px solid #e5e5e5;padding:20px;display:flex;flex-direction:column;gap:14px;color:#404040}' +
    '.lsb-card[hidden]{display:none}' +
    '.lsb-card .lsb-av{width:60px;height:60px;font-size:18px}' +
    '.lsb-who{display:flex;align-items:center;gap:14px}' +
    '.lsb-who b{display:block;font-size:16px;line-height:22px;color:#0b0a0a}' +
    '.lsb-who span{color:#737373;font-size:13px}' +
    '.lsb-row{display:flex;flex-direction:column;gap:6px}' +
    '.lsb .lsb-row a{font-weight:500;color:#0b0a0a;text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere}' +
    '.lsb .lsb-card .lsb-cta{height:40px}' +
    '@media (max-width:1180px){.lsb-ctx{display:none}.lsb-start{gap:24px}}' +
    '@media (max-width:900px){.lsb{width:calc(100% - 32px)}.lsb-box{padding:0 20px}.lsb-end>.lsb-cta{display:none}.lsb-name{display:none}.lsb-me>button{padding:3px}}' +
    '@media (max-width:640px){.lsb{width:calc(100% - 16px)}.lsb-box{height:auto;padding:12px 16px 8px;flex-wrap:wrap;row-gap:8px;border-radius:0 0 20px 20px}.lsb-start{display:contents}.lsb-nav{order:3;width:100%;gap:8px;margin-left:-8px;overflow-x:auto}.lsb .lsb-logo img{width:100px}.lsb-card{width:min(300px,calc(100vw - 32px))}}';
  if (!document.querySelector('link[href*="family=Archivo"]')) {
    var fl = document.createElement('link'); fl.rel = 'stylesheet';
    fl.href = 'https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700&display=swap';
    document.head.appendChild(fl);
  }
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function avatar() {
    return '<span class="lsb-av">' + (CONTACT.photo ? '<img src="' + esc(CONTACT.photo) + '" alt="" onerror="this.parentNode.textContent=\'' + CONTACT.initials + '\'">' : CONTACT.initials) + '</span>';
  }
  function link(href, label) {
    var cur = href === PAGE || (href === 'index.html' && IS_LANDING);
    return '<a href="' + esc(href) + '"' + (cur ? ' aria-current="page"' : '') + '>' + esc(label) + '</a>';
  }
  var mail = 'mailto:' + CONTACT.email + '?subject=' + encodeURIComponent(TITLE + (BRAND ? ' ' + BRAND : ''));

  var bar = document.createElement('header');
  bar.className = 'lsb';
  bar.innerHTML =
    '<div class="lsb-box"><div class="lsb-start">' +
    '<a class="lsb-logo" href="https://www.leadstreet.be" target="_blank" rel="noopener" aria-label="leadstreet"><img src="assets/img/leadstreet-logo.png" alt="leadstreet"></a>' +
    '<span class="lsb-ctx">' + esc(TITLE) + (BRAND ? ' voor <b>' + esc(BRAND) + '</b>' : '') + '</span>' +
    '<div class="lsb-nav" role="navigation" aria-label="Voorstel">' +
    (NAV === null ? link('index.html', 'Pagina\'s') + link('modules.html', 'Modules') : NAV.split(';').filter(Boolean).map(function (n) { var p = n.split('|'); return link(p[1] || '#', p[0]); }).join('')) +
    (OTHER_URL ? '<a href="' + esc(OTHER_URL) + '">' + esc(OTHER) + ' →</a>' : '') +
    '</div></div>' +
    '<div class="lsb-end">' +
    '<div class="lsb-me"><button type="button" aria-expanded="false" aria-haspopup="true">' + avatar() + '<span class="lsb-name">' + esc(CONTACT.name.split(' ')[0]) + '</span></button>' +
    '<div class="lsb-card" hidden>' +
    '<div class="lsb-who">' + avatar() + '<div><b>' + esc(CONTACT.name) + '</b><span>' + esc(CONTACT.role ? CONTACT.role + ' · leadstreet' : 'Je aanspreekpunt bij leadstreet') + '</span></div></div>' +
    '<div class="lsb-row"><a href="mailto:' + esc(CONTACT.email) + '">' + esc(CONTACT.email) + '</a>' +
    (CONTACT.phone ? '<a href="tel:' + esc(CONTACT.phone.replace(/\s/g, '')) + '">' + esc(CONTACT.phone) + '</a>' : '') + '</div>' +
    '<a class="lsb-cta" href="' + esc(mail) + '">Stuur een mail</a>' +
    '</div></div>' +
    '<a class="lsb-cta" href="' + esc(mail) + '">Contacteer ons</a>' +
    '</div></div>';

  function mount() {
    document.body.insertBefore(bar, document.body.firstChild);
    var btn = bar.querySelector('.lsb-me>button'), card = bar.querySelector('.lsb-card');
    function set(open) { card.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    var base = parseFloat(getComputedStyle(document.body).paddingTop) || 0;
    function space() { document.body.style.paddingTop = (base + bar.offsetHeight) + 'px'; }
    space(); window.addEventListener('resize', space);
    var lastY = window.scrollY;
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (y < 80 || y < lastY - 4) bar.classList.remove('lsb-hide');
      else if (y > lastY + 4) { bar.classList.add('lsb-hide'); set(false); }
      lastY = y;
    }, { passive: true });
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(card.hidden); });
    document.addEventListener('click', function (e) { if (!card.hidden && !card.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
