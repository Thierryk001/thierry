/* ================= YOUR SETTINGS: edit these ================= */
window.SITE = {
  name: 'Thierry Knafo',                       // your name as it should appear on the site and in the sign-up consent
  title: 'Residential Real Estate Student',
  signupEndpoint: '',                 // where sign-ups are sent (your Mailchimp or CRM form address). Empty = sign-ups are not saved yet.
  questionEndpoint: '',               // where questions from the Ask me page are sent (same kind of form address). Empty = uses contactEmail instead.
  contactEmail: '',                   // your email; if questionEndpoint is empty, the Ask me form opens the visitor's email app addressed to you. Also shown in the privacy policy as the contact.
  privacyUrl: 'privacy.html',         // the privacy policy page (Quebec Law 25). Keep it true: update tools/legal_content.py if what you collect changes.
  dataProviders: '',                  // the services that store or send what visitors submit, e.g. 'Mailchimp (Intuit, United States)'. Shown in the privacy policy.
  instagramHandle: '',                // e.g. 'yourhandle' (without the @)
  instagramPosts: [],                 // links to reels to show on the Videos page, e.g. 'https://www.instagram.com/reel/XXXX/'
  nudgeAfterSeconds: 0                // 0 = no slide-up sign-up card (the sign-up forms on the pages stay)
};
/* ============================================================== */

function siteInit(){
  const S = window.SITE, $ = (s, r=document) => r.querySelector(s);
  if (S.privacyUrl && !/^(https?:)?\/\//.test(S.privacyUrl) && !S.privacyUrl.startsWith('/')) S.privacyUrl = (/\/(articles|home-values|valeur-maisons)\/[^/]+$/.test(location.pathname) ? '../' : '') + S.privacyUrl;
  const store = {get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}, set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  const here = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/,'') || 'index';
  const inArticles = /\/(articles|home-values|valeur-maisons)\/[^/]+$/.test(location.pathname), inPlaces = /\/(home-values|valeur-maisons)\/[^/]+$/.test(location.pathname);
  const FR = /^fr/i.test(document.documentElement.lang || ''), T = (en, fr) => FR ? fr : en;
  /* pages link within their own language folder; shared files (assets) sit at the site root */
  const root = inArticles ? '../' : '', aroot = root + (FR ? '../' : '');
  window.siteRoot = root; window.assetRoot = aroot; window.siteFR = FR;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* background colour for frosted glass (not on pages that have their own hero) */

  /* navigation */
  const links = FR ? [['quebec-home-values','Votre quartier'],['mortgage-calculator','Versement hypothécaire'],['rental-calculator','Immeuble locatif'],['articles','Blogue'],['videos','Vidéos'],['about','À propos'],['ask','Questions']]
    : [['quebec-home-values','Your neighbourhood'],['mortgage-calculator','Mortgage payment'],['rental-calculator','Rental property'],['articles','Blog'],['videos','Videos'],['about','About me'],['ask','Ask me']];
  const nav = document.createElement('nav'); nav.className = 'nav frost'; nav.setAttribute('aria-label', T('Main', 'Menu principal'));
  const cur = inPlaces ? 'quebec-home-values' : inArticles ? 'articles' : here;
  nav.innerHTML = `<a class="brand" href="${root}index.html"><b>${esc(S.name)}</b><small>${T('Residential Real Estate Student', 'Étudiant en courtage immobilier résidentiel')}</small></a>
    <div class="links" id="navlinks">${links.map(([h,t]) => `<a href="${root}${h}.html"${h===cur?' aria-current="page"':''}>${t}</a>`).join('')}${langSwitch('lsin')}</div>
    <div class="tools">${langSwitch()}<button class="menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="navlinks"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>`;
  document.body.prepend(nav);
  const mb = $('.menu', nav); mb.addEventListener('click', () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o) });
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !nav.contains(e.target)) { nav.classList.remove('open'); mb.setAttribute('aria-expanded', false) } });

  /* footer */
  const foot = document.createElement('footer'); foot.className = 'foot frost';
  foot.innerHTML = `${S.instagramHandle||S.privacyUrl?`<div class="links">${S.instagramHandle?`<a href="https://www.instagram.com/${encodeURIComponent(S.instagramHandle)}/" rel="noopener">Instagram</a>`:''}${S.privacyUrl?`<a href="${esc(S.privacyUrl)}">${T('Privacy','Confidentialité')}</a>`:''}</div>`:''}
    <p class="disc">${FR ? `L'auteur de ce site est étudiant en courtage immobilier résidentiel, et non courtier immobilier titulaire d'un permis. Rien sur ce site n'est un service de courtage, une évaluation ou un conseil d'achat ou de vente. Les valeurs proviennent des rôles d'évaluation foncière municipaux (valeurs uniformisées publiées par le ministère des Affaires municipales et de l'Habitation) et ne sont pas des prix de vente.` : `The author of this site is a residential real estate student, not a licensed real estate broker. Nothing on this site is a brokerage service, an appraisal or advice to buy or sell. Home values come from Quebec's municipal assessment rolls (uniformized values published by the Ministère des Affaires municipales et de l'Habitation) and are not sale prices.`}</p>`;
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
  if (S.nudgeAfterSeconds > 0 && !store.get('qhv-subscribed') && !store.get('qhv-nudge-closed')) {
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

/* kept for the insights page script, which still calls them; the minimal design has no band or nav glass */
window.paintBand = () => {};
window.bandHeight = () => 0;
