/* ================= YOUR SETTINGS: edit these ================= */
window.SITE = {
  name: 'Thierry Knafo',                       // your name as it should appear on the site and in the sign-up consent
  title: 'Residential Real Estate Student',
  signupEndpoint: '',
  questionEndpoint: '',               // where questions from the Ask me page are sent (same kind of form address). Empty = uses contactEmail instead.
  contactEmail: '',                   // your email; if questionEndpoint is empty, the Ask me form opens the visitor's email app addressed to you                 // where sign-ups are sent (your Mailchimp or CRM form address). Empty = sign-ups are not saved yet.
  privacyUrl: '',                     // your privacy policy page (Quebec Law 25 asks for one before collecting emails)
  instagramHandle: '',                // e.g. 'yourhandle' (without the @)
  instagramPosts: [],                 // links to reels to show on the Videos page, e.g. 'https://www.instagram.com/reel/XXXX/'
  nudgeAfterSeconds: 30,
  mapKey: 'kRoJb7frLwlM9ABg28cl',     // MapTiler key (add your domain under Allowed HTTP origins before going live)
  mapId: '01a261dd-7812-73b6-bb3f-cf0ab0e63c41'
};
/* ============================================================== */

function siteInit(){
  const S = window.SITE, $ = (s, r=document) => r.querySelector(s);
  const store = {get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}, set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  const here = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/,'') || 'index';
  const inArticles = /\/articles\/[^/]+$/.test(location.pathname);
  const FR = /^fr/i.test(document.documentElement.lang || ''), T = (en, fr) => FR ? fr : en;
  /* pages link within their own language folder; shared files (assets) sit at the site root */
  const root = inArticles ? '../' : '', aroot = root + (FR ? '../' : '');
  window.siteRoot = root; window.assetRoot = aroot; window.siteFR = FR;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* background colour for frosted glass (not on pages that have their own hero) */
  if (!document.body.classList.contains('no-ambient')) {
    const a = document.createElement('div'); a.className = 'ambient'; a.setAttribute('aria-hidden','true'); a.innerHTML = '<i></i><i></i><i></i>';
    document.body.prepend(a);
  }

  /* navigation */
  const links = FR ? [['index','Accueil'],['quebec-home-values','Valeurs par quartier'],['calculators','Calculateurs'],['articles','Articles'],['videos','Vidéos'],['about','À propos'],['ask','Questions']]
    : [['index','Home'],['quebec-home-values','Neighbourhood insights'],['calculators','Calculators'],['articles','Articles'],['videos','Videos'],['about','About me'],['ask','Ask me']];
  const nav = document.createElement('nav'); nav.className = 'nav frost'; nav.setAttribute('aria-label', T('Main', 'Menu principal'));
  const cur = inArticles ? 'articles' : /-calculator$/.test(here) ? 'calculators' : here;
  nav.innerHTML = `<a class="brand" href="${root}index.html"><b>${esc(S.name)}</b><small>${T('Residential Real Estate Student', 'Étudiant en courtage immobilier résidentiel')}</small></a>
    <div class="links" id="navlinks">${links.map(([h,t]) => `<a href="${root}${h}.html"${h===cur?' aria-current="page"':''}>${t}</a>`).join('')}${langSwitch('lsin')}</div>
    <div class="tools">${langSwitch()}<button class="menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="navlinks"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>`;
  document.body.prepend(nav);
  const mb = $('.menu', nav); mb.addEventListener('click', () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o) });
  topBand(nav); menuPill(nav);
  navGlass(nav, aroot);

  /* footer */
  const foot = document.createElement('footer'); foot.className = 'foot frost';
  foot.innerHTML = `<div class="links">${links.map(([h,t]) => `<a href="${root}${h}.html">${t}</a>`).join('')}${S.instagramHandle?`<a href="https://www.instagram.com/${encodeURIComponent(S.instagramHandle)}/" rel="noopener">Instagram</a>`:''}${S.privacyUrl?`<a href="${esc(S.privacyUrl)}">${T('Privacy','Confidentialité')}</a>`:''}</div>
    <p class="disc">${FR ? `${esc(S.name)} est étudiant en courtage immobilier résidentiel, et non courtier immobilier titulaire d'un permis. Rien sur ce site n'est un service de courtage, une évaluation ou un conseil d'achat ou de vente. Les valeurs proviennent des rôles d'évaluation foncière municipaux (valeurs uniformisées publiées par le ministère des Affaires municipales et de l'Habitation) et ne sont pas des prix de vente.` : `${esc(S.name)} is a residential real estate student, not a licensed real estate broker. Nothing on this site is a brokerage service, an appraisal or advice to buy or sell. Home values come from Quebec's municipal assessment rolls (uniformized values published by the Ministère des Affaires municipales et de l'Habitation) and are not sale prices.`}</p>`;
  document.body.append(foot);

  /* sign-up: same form used inline and in the slide-up card */
  function townNow(){ return store.get('qhv-town') }
  async function send(rec){
    if (!S.signupEndpoint) throw new Error('not-connected');
    const r = await fetch(S.signupEndpoint, {method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'}, body: JSON.stringify(rec)});
    if (!r.ok) throw new Error('send');
  }
  function signupForm(source){
    const t = townNow(), town = t && t.n ? t.n : '';
    const wrap = document.createElement('div'); wrap.className = 'signup';
    const head = FR ? (town ? `Suivez l'évolution de ${esc(town)}` : `Suivez l'évolution de votre quartier`) : town ? `Stay informed about ${esc(town)}` : `Stay informed about your neighbourhood`;
    wrap.innerHTML = `<h3>${head}</h3>
      <p>${FR ? `Je suis les chiffres de près. Lorsqu'un changement survient ${town?'à '+esc(town):'dans votre secteur'}, je vous transmets une mise à jour brève et claire.` : `I follow the figures closely. When something changes ${town?'in '+esc(town):'where you live'}, I will send you a brief, clear update.`}</p>
      <form novalidate>
        <div class="su-row"><input type="email" name="email" placeholder="${T('Your email','Votre courriel')}" autocomplete="email" required aria-label="${T('Your email','Votre courriel')}">
        ${town?'':`<input type="text" name="town" placeholder="${T('Your city or neighbourhood','Votre ville ou quartier')}" autocomplete="address-level2" aria-label="${T('Your city or neighbourhood','Votre ville ou quartier')}">`}</div>
        <label class="c"><input type="checkbox" name="ok" required><span>${FR ? `J'accepte que ${esc(S.name)} m'envoie par courriel des mises à jour sur ${town?esc(town):'mon quartier'}. Je peux me désabonner en tout temps.` : `I agree that ${esc(S.name)} may email me updates about ${town?esc(town):'my neighbourhood'}. I can unsubscribe at any time.`}${S.privacyUrl?` <a href="${esc(S.privacyUrl)}">${T('Privacy policy','Politique de confidentialité')}</a>.`:''}</span></label>
        <button class="gbtn solid" type="submit">${T('Subscribe to updates','Recevoir les mises à jour')}</button>
        <p class="su-msg" role="status" aria-live="polite"></p>
        <p class="su-fine">${T('Only used for these updates. Never sold or shared.','Utilisé uniquement pour ces mises à jour. Jamais vendu ni communiqué à des tiers.')}</p>
      </form>`;
    const f = $('form', wrap), msg = $('.su-msg', wrap);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const email = f.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = T('Please enter a valid email.', 'Veuillez entrer un courriel valide.'); f.email.focus(); return }
      if (!f.ok.checked) { msg.textContent = T('Please tick the box so I can email you.', 'Veuillez cocher la case pour que je puisse vous écrire.'); return }
      const tw = town || (f.town ? f.town.value.trim() : '');
      const rec = {email, town: tw, code: t && t.c || '', source, consent: $('label.c span', wrap).textContent, page: location.pathname, at: new Date().toISOString()};
      const b = $('button[type=submit]', f); b.disabled = true; msg.textContent = T('Sending…', 'Envoi…');
      try { await send(rec); store.set('qhv-subscribed', {at: rec.at, town: tw}); msg.textContent = FR ? `Merci. Vous recevrez les mises à jour${tw?' sur '+tw:''}.` : `Thank you. You will receive updates${tw?' about '+tw:''}.`; f.querySelectorAll('input').forEach(i => i.disabled = true); b.textContent = T('Subscribed', 'Inscription confirmée');
        setTimeout(() => nudge && nudge.classList.remove('show'), 2600) }
      catch (err) { b.disabled = false; msg.textContent = err.message === 'not-connected' ? T('Sign-ups are not connected yet.', 'Les inscriptions ne sont pas encore branchées.') : T('That did not go through. Please try again.', 'L\'envoi n\'a pas fonctionné. Veuillez réessayer.') }
    });
    return wrap;
  }
  window.mountSignup = (el, source) => el && el.append(signupForm(source || 'inline'));
  document.querySelectorAll('[data-signup]').forEach(el => window.mountSignup(el, el.dataset.signup));

  /* slide-up card after N seconds on the site (counted across pages), shown once */
  let nudge = null;
  const t0 = (() => { try { let v = +sessionStorage.getItem('qhv-t0'); if (!v) { v = Date.now(); sessionStorage.setItem('qhv-t0', v) } return v } catch(e) { return Date.now() } })();
  if (!store.get('qhv-subscribed') && !store.get('qhv-nudge-closed')) {
    const wait = Math.max(1500, S.nudgeAfterSeconds * 1000 - (Date.now() - t0));
    setTimeout(() => {
      if (document.querySelector('dialog[open]')) return;
      const inl = [...document.querySelectorAll('[data-signup]')].some(el => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 });
      if (inl) return;
      const hc = document.getElementById('hcard'); if (hc && !hc.hidden && hc.offsetWidth) return;  /* the town card already offers the full profile sign-up */
      nudge = document.createElement('aside'); nudge.className = 'nudge frost'; nudge.setAttribute('aria-label', T('Neighbourhood updates', 'Mises à jour sur votre quartier'));
      const x = document.createElement('button'); x.className = 'x'; x.type = 'button'; x.setAttribute('aria-label', T('Close', 'Fermer')); x.textContent = '×';
      x.addEventListener('click', () => { nudge.classList.remove('show'); store.set('qhv-nudge-closed', Date.now()) });
      nudge.append(x, signupForm('slide-up')); document.body.append(nudge);
      requestAnimationFrame(() => requestAnimationFrame(() => nudge.classList.add('show')));
    }, wait);
  }
}
/* EN | FR switch: goes to the same page in the other language (the build script writes its address in <meta name="alt-lang">) */
function langSwitch(cls) {
  const m = document.querySelector('meta[name="alt-lang"]'); if (!m) return '';
  const fr = /^fr/i.test(document.documentElement.lang || '');
  return `<a class="langsw${cls ? ' ' + cls : ''}" href="${m.content}" hreflang="${fr ? 'en-CA' : 'fr-CA'}" lang="${fr ? 'en' : 'fr'}" aria-label="${fr ? 'Read this page in English' : 'Lire cette page en français'}">${fr ? 'EN' : 'FR'}</a>`;
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', siteInit); else siteInit();

/* The glass pill in the menu. It sits under the current page, pops onto whatever the mouse is over,
   can be dragged along the bar (it stretches and bounces back if pulled away), and when you go to
   another page it slides over from where it was on the page before. */
function menuPill(nav) {
  const links = nav.querySelector('.links'); if (!links) return;
  const anchors = [...links.querySelectorAll('a')]; if (!anchors.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const row = () => getComputedStyle(links).flexDirection === 'row';
  const pill = document.createElement('div'); pill.className = 'npill'; links.prepend(pill);
  nav.classList.add('has-pill');
  let curIdx = Math.max(0, anchors.findIndex(a => a.getAttribute('aria-current') === 'page'));
  const box = a => ({x: a.offsetLeft, w: a.offsetWidth, y: a.offsetTop, h: a.offsetHeight});
  const P = {x: {v: 0, s: 0, t: 0}, w: {v: 0, s: 0, t: 0}, oy: {v: 0, s: 0, t: 0}, st: {v: 0, s: 0, t: 0}};
  let ready = false, drag = null, hoverIdx = -1;
  const aim = i => { const b = box(anchors[i]); P.x.t = b.x; P.w.t = b.w; P.oy.t = 0; P.st.t = 0 };
  const pop = i => { aim(i); P.st.s += 90 };
  const nearest = cx => { let best = 0, bd = 1e9; anchors.forEach((a, i) => { const b = box(a), d = Math.abs(b.x + b.w / 2 - cx); if (d < bd) { bd = d; best = i } }); return best };
  /* the pill slides to the link, then the next page opens with the pill exactly where it stopped (no second slide) */
  const go = i => { curIdx = i; aim(i); P.st.s += 90;
    setTimeout(() => { try { sessionStorage.setItem('nav-pill', JSON.stringify({x: P.x.t, w: P.w.t, href: anchors[i].href})) } catch (e) {} location.href = anchors[i].href }, 300) };
  links.addEventListener('pointerdown', e => {
    if (!row()) return; const a = e.target.closest('a'); if (!a) return;
    const lb = links.getBoundingClientRect(), i = anchors.indexOf(a);
    drag = {id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false, grab: e.clientX - lb.left - P.x.v, lb, i};
    aim(i); P.st.t = 6; links.setPointerCapture(e.pointerId);
  });
  links.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) > 5) drag.moved = true;
    if (!drag.moved) return;
    const first = box(anchors[0]), last = box(anchors[anchors.length - 1]);
    let x = e.clientX - drag.lb.left - drag.grab; const lo = first.x, hi = last.x + last.w - P.w.v;
    if (x < lo) x = lo - (lo - x) * .18; if (x > hi) x = hi + (x - hi) * .18;
    const i = nearest(x + P.w.v / 2); drag.i = i;
    P.x.t = x; P.w.t = box(anchors[i]).w;
    P.oy.t = 16 * Math.tanh(dy / 55);
    P.st.t = 4 + Math.min(14, Math.abs(dy) * .25) + Math.min(10, Math.abs(P.x.s) * .02);
  });
  links.addEventListener('pointerup', e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (d.i !== curIdx) go(d.i); else aim(d.i) });
  links.addEventListener('pointercancel', () => { if (drag) { drag = null; aim(curIdx) } });
  links.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || drag || !row()) return; const a = e.target.closest('a'); if (!a) return; const i = anchors.indexOf(a); if (i !== hoverIdx) { hoverIdx = i; pop(i) } });
  links.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse' || drag || !row()) return; hoverIdx = -1; pop(curIdx) });
  /* mouse and touch are handled above; the keyboard (Enter) still follows the link as normal */
  links.addEventListener('click', e => { if (e.detail > 0 && row()) e.preventDefault() });
  let last = performance.now(), idle = false;
  /* on phones the menu is a drop-down with no pill: the animation loop stops instead of running on every frame */
  addEventListener('resize', () => { if (idle && row()) { idle = false; last = performance.now(); requestAnimationFrame(tick) } });
  requestAnimationFrame(tick);
  function tick(now) {
    if (!row()) { pill.style.display = 'none'; idle = true; return }
    const dt = Math.min(1 / 30, (now - last) / 1000); last = now;
    const K = drag ? 520 : 300, D = drag ? 30 : 17;
    for (const k in P) { const p = P[k]; const a = K * (p.t - p.v) - D * p.s; p.s += a * dt; p.v += p.s * dt; if (reduce) { p.v = p.t; p.s = 0 } }
    if (row()) {
      if (!ready) {
        aim(curIdx); for (const k in P) P[k].v = P[k].t;
        /* arriving from another page: start where the pill was there, then slide to this page */
        try { const prev = JSON.parse(sessionStorage.getItem('nav-pill') || 'null'); sessionStorage.removeItem('nav-pill'); if (prev && !reduce && prev.href !== location.href) { P.x.v = prev.x; P.w.v = prev.w } } catch (e) {}
        ready = true;
      }
      const b = box(anchors[0]), st = P.st.v;
      pill.style.display = 'block';
      pill.style.left = (P.x.v - st * .35) + 'px'; pill.style.width = Math.max(20, P.w.v + st * .7) + 'px';
      pill.style.top = (b.y - st * .25 + P.oy.v) + 'px'; pill.style.height = (b.h + st * .5 - Math.abs(P.oy.v) * .25) + 'px';
    }
    requestAnimationFrame(tick);
  }
}

/* The menu bar (and the phone menu when it is open) in the same clear liquid glass as the home page.
   A page can hand over its own backdrop in window.NAV_GLASS_SOURCE = {canvas, box: () => rect};
   otherwise the soft cream-and-green background is drawn on a canvas so the glass has something to bend. */
const COARSE = matchMedia('(pointer: coarse)').matches;   /* phones and tablets: glass drawn once, nothing redrawn while scrolling */
function navGlass(nav, root) {
  const start = () => {
    if (!window.createGlass) return;
    if (COARSE && window.glassSkin) { staticGlass(nav); return }
    let src = window.NAV_GLASS_SOURCE;
    if (!src) src = ambientCanvas();
    if (!src) return;
    const links = nav.querySelector('.links'), pill = nav.querySelector('.npill');
    const row = () => links && getComputedStyle(links).flexDirection === 'row';
    const host = document.createElement('div'); host.className = 'navglass'; host.setAttribute('aria-hidden', 'true'); document.body.appendChild(host);
    const items = [
      {el: nav, tint: [1,1,1,.2], bezel: 20},
      {get el() { return links && nav.classList.contains('open') && !row() ? links : null }, tint: [1,1,1,.72], bezel: 14},
      {el: pill, tint: [1,1,1,.16], bezel: 14}];
    let g = null; try { g = createGlass({host, items, source: () => src.canvas, sourceBox: src.box, alwaysUpload: true, maxDpr: 1.5}) } catch (e) {}
    if (g) nav.classList.add('lgnav'); else host.remove();
    /* pages on the plain cream background: their panels get the same liquid glass as the home page */
    if (!window.NAV_GLASS_SOURCE) contentGlass(src);
  };
  if (window.createGlass) start();
  else { const sc = document.createElement('script'); sc.src = root + 'assets/glass.js'; sc.onload = start; document.head.appendChild(sc) }
}

/* A glass layer that scrolls with the page. The canvas sits inside the scrolling content and only covers
   the visible part (plus a margin), so when a phone scrolls fast the glass moves with the panels it belongs to
   instead of catching up a frame later. container must be positioned (relative). */
window.followGlassHost = function (container, cls) {
  const host = document.createElement('div'); host.className = cls || 'flglass'; host.setAttribute('aria-hidden', 'true');
  host.style.cssText = 'position:absolute;left:0;right:0;top:0;z-index:0;pointer-events:none';
  container.prepend(host);
  let lt = -1, lh = -1;
  const place = () => {
    const r = container.getBoundingClientRect(), H = Math.max(1, container === document.body ? r.height : container.offsetHeight);
    const OV = Math.round(Math.min(420, innerHeight * .4)), h = Math.round(Math.min(innerHeight + 2 * OV, H)), top = Math.round(Math.max(0, Math.min(H - h, -r.top - OV)));
    if (top !== lt) { host.style.top = top + 'px'; lt = top }
    if (h !== lh) { host.style.height = h + 'px'; lh = h }
  };
  place();
  return {host, place};
};

/* cards and reading panels are white glass over the cream background */
function glassLook(el) {
  if (el.matches('.badge')) return {el, tint: [1,1,1,.5], bezel: 10};
  if (el.matches('a.frost,.card')) return {el, tint: [1,1,1,.62], bezel: 22};
  if (el.matches('.prose,.related')) return {el, tint: [1,1,1,.82], bezel: 28};   /* long reading: frosted glass with a stronger tint */
  return {el, tint: [1,1,1,.7], bezel: 24};
}
/* touch screens: the menu bar, its buttons and the reading panels get glass images that scroll natively */
function staticGlass(nav) {
  const G = window.glassSkin; if (!G.ok) return;
  const green = (el, tint, bezel) => G.apply(el, {tint, bezel, kind: 'green'});
  if (green(nav, [1,1,1,.2], 20)) nav.classList.add('lgnav');
  const links = nav.querySelector('.links');
  if (links) G.apply(links, {tint: [1,1,1,.72], bezel: 14, kind: 'cream'});
  if (!document.querySelector('.ambient') || document.body.classList.contains('flat')) return;   /* calculators are plain white; the home page and the map page handle their own panels */
  const skin = () => [...document.querySelectorAll('.frost')].filter(el => !el.closest('.nav,.nudge,.sugg,dialog') && el.offsetParent !== null)
    .forEach(el => { if (G.apply(el, {...glassLook(el), kind: 'cream'})) el.classList.add('lgp') });
  skin(); document.body.classList.add('lgc');
  let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(skin, 60) }).observe(document.body, {childList: true, subtree: true});
}

/* liquid glass behind the reading panels of a page on the cream background */
function contentGlass(src) {
  if (!window.createGlass || !document.querySelector('.ambient') || document.body.classList.contains('flat')) return;
  const pick = () => [...document.querySelectorAll('.frost')].filter(el => !el.closest('.nav,.nudge,.sugg,dialog') && el.offsetParent !== null);
  const items = [];
  const refresh = () => {
    const els = pick(); items.length = 0;
    els.forEach(el => { el.classList.add('lgp'); items.push(glassLook(el)) });
  };
  refresh();
  if (!items.length) return;
  document.body.classList.add('has-fl');
  const f = followGlassHost(document.body);
  let g = null; try { g = createGlass({host: f.host, place: f.place, items, source: () => src.canvas, sourceBox: src.box, alwaysUpload: true, maxDpr: 1.25}) } catch (e) {}
  if (!g) { f.host.remove(); document.body.classList.remove('has-fl'); document.querySelectorAll('.lgp').forEach(el => el.classList.remove('lgp')); return }
  document.body.classList.add('lgc');
  let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(refresh, 60) }).observe(document.body, {childList: true, subtree: true});
}

/* the page background: cool white with a still, soft mist of mint, sage and a little green */
function ambientCanvas() {
  const amb = document.querySelector('.ambient'); if (!amb) return null;
  const cv = document.createElement('canvas'); cv.className = 'ambient-cv'; amb.appendChild(cv); amb.classList.add('has-cv');
  const g = cv.getContext('2d'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const blobs = [
    {x:.08,y:.12,r:.62,c:[207,229,216],a:.8,s:0},
    {x:.95,y:.45,r:.58,c:[169,203,183],a:.6,s:0},
    {x:.45,y:1.05,r:.6,c:[31,90,61],a:.12,s:0}];
  const paintOnce = () => paint(0);
  function paint(t) {
    const S = 3, w = Math.max(2, Math.round(innerWidth / S)), h = Math.max(2, Math.round(innerHeight / S));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
    g.fillStyle = '#F3F6F4'; g.fillRect(0, 0, w, h);
    const m = Math.max(w, h);
    for (const o of blobs) {
      const x = (o.x + .06 * Math.sin(t * o.s * 6.28)) * w, y = (o.y + .05 * Math.cos(t * o.s * 5)) * h, r = o.r * m;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${o.c},${o.a})`); gr.addColorStop(1, `rgba(${o.c},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    paintBand(g, w, S);
  }
  paint(0);
  /* the mist is still: it is painted once and again only when the window size changes */
  addEventListener('resize', () => { const S = 3; if (cv.width !== Math.max(2, Math.round(innerWidth / S)) || cv.height !== Math.max(2, Math.round(innerHeight / S))) paintOnce() });
  return {canvas: cv, box: () => ({left: 0, top: 0, width: innerWidth, height: innerHeight})};
}

/* the green band at the very top of every page, behind the name and the menu, with a sharp edge; the rest of the page is cream */
function topBand(nav) {
  const band = document.createElement('div'); band.className = 'topband'; band.setAttribute('aria-hidden', 'true');
  document.body.appendChild(band);
  let lastBand = 0;
  const set = () => { const b = nav.getBoundingClientRect(), v = Math.round(b.bottom + 12); if (v !== lastBand) { lastBand = v; document.documentElement.style.setProperty('--band', v + 'px') } };
  set(); addEventListener('resize', set); if (document.fonts) document.fonts.ready.then(set);
}
window.bandHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--band')) || 80;
/* paints the band into a canvas the glass reads from (w = canvas width, s = canvas scale) */
window.paintBand = (g, w, s) => {
  const h = bandHeight() / s, lin = g.createLinearGradient(0, 0, 0, h);
  lin.addColorStop(0, '#1f5136'); lin.addColorStop(1, '#2a6244');
  g.fillStyle = lin; g.fillRect(0, 0, w, h);
};
