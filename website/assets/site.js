/* ================= YOUR SETTINGS: edit these ================= */
window.SITE = {
  name: 'Thierry Knafo',                       // your name as it should appear on the site and in the sign-up consent
  title: 'Residential Real Estate Student',
  signupEndpoint: 'https://80a2a42c.sibforms.com/serve/MUIFAD_eJt4lBv3LZJQq1QQtmCTJv_p8_h9rjgdcW9vw6cfzrqH-W6x_OxrQYxKqqbXicZpF-67OtXEJozmWY3LdzslIeHo1Z2ql7DczBSZq7YSJx6ur9U3JQS0rc-yEflL8jDl2bdw9g5skk6oNJC-_TEEuUVWB9Kim4KXcn2G_YFYwgZ9uLbcGD1G5DEHCHG7WAaiMrdCf9pEDsw==', // Brevo sign-up form (double opt-in). Empty = sign-ups are not saved yet.
  questionEndpoint: '',               // where questions from the Ask me page are sent (same kind of form address). Empty = uses contactEmail instead.
  contactEmail: 'contact@thierryknafo.com',                 // your email; if questionEndpoint is empty, the Ask me form opens the visitor's email app addressed to you. Also shown in the privacy policy as the contact.
  mailingAddress: '94-3 Elgin Crescent, Beaconsfield, QC H9W 5Z7',   // Canada's anti-spam rules: a mailing address where readers can reach you. Shown at the bottom of the small print of every sign-up, and nowhere else; put the same one in the footer of every email.
  privacyUrl: 'privacy.html',         // the privacy policy page (Quebec Law 25). Keep it true: update tools/legal_content.py if what you collect changes.
  dataProviders: 'Brevo (Sendinblue SAS, France; data stored in the European Union)',
  dataProvidersFr: 'Brevo (Sendinblue SAS, France; données conservées dans l\'Union européenne)',                // the services that store or send what visitors submit, e.g. 'Mailchimp (Intuit, United States)'. Shown in the privacy policy.
  instagramHandle: 'thierryknafo',    // without the @. Shown in the menu and at the bottom of every page.
  nudgeAfterSeconds: 0,               // 0 = no slide-up sign-up card (the sign-up forms on the pages stay)
  askConsent: false                   // false = small notice with an OK button (the site sets no cookies). Set to true only if you add
                                      // analytics or ad tracking: the notice then shows Accept / Decline, and that code must wait for
                                      // window.siteConsent(fn), which calls fn only after the visitor presses Accept.
};
/* ============================================================== */

/* last line of the small print of every sign-up: where to reach the sender (kept out of search result previews) */
window.siteFrom = window.SITE.mailingAddress ? '<span class="su-from" data-nosnippet style="display:block;margin-top:6px;font-size:11px;line-height:1.5;color:var(--mute)">thierryknafo.com · ' + window.SITE.mailingAddress.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])) + '</span>' : '';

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

  const igUrl = 'https://www.instagram.com/' + encodeURIComponent(S.instagramHandle || '') + '/';

  /* navigation */
  const links = FR ? [['quebec-home-values','Votre quartier'],['mortgage-calculator','Calculateur hypothécaire'],['rental-calculator','Calculateur locatif'],['articles','Blogue'],['about','À propos'],['ask','Questions']]
    : [['quebec-home-values','Your neighbourhood'],['mortgage-calculator','Mortgage payment calculator'],['rental-calculator','Rental property calculator'],['articles','Blog'],['about','About me'],['ask','Ask me']];
  const nav = document.createElement('nav'); nav.className = 'nav frost'; nav.setAttribute('aria-label', T('Main', 'Menu principal'));
  const cur = inPlaces ? 'quebec-home-values' : inArticles ? 'articles' : here;
  nav.innerHTML = `<a class="brand" href="${root}index.html"><b>${esc(S.name)}</b><small>${T('Residential Real Estate Student', 'Étudiant en courtage immobilier résidentiel')}</small></a>
    <div class="links" id="navlinks">${links.map(([h,t]) => `<a href="${root}${h}.html"${h===cur?' aria-current="page"':''}>${t}</a>`).join('')}${S.instagramHandle?`<a href="${igUrl}" rel="me noopener">Instagram</a>`:''}${langSwitch('lsin')}</div>
    <div class="tools">${langSwitch()}<button class="menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="navlinks"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>`;
  document.body.prepend(nav);
  const mb = $('.menu', nav); mb.addEventListener('click', () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o) });
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !nav.contains(e.target)) { nav.classList.remove('open'); mb.setAttribute('aria-expanded', false) } });

  /* footer */
  const foot = document.createElement('footer'); foot.className = 'foot frost';
  foot.innerHTML = `${S.instagramHandle||S.privacyUrl?`<div class="links">${S.instagramHandle?`<a href="${igUrl}" rel="me noopener">Instagram</a>`:''}${S.privacyUrl?`<a href="${esc(S.privacyUrl)}">${T('Privacy','Confidentialité')}</a>`:''}</div>`:''}
    <p class="disc">${FR ? `L'auteur de ce site est étudiant en courtage immobilier résidentiel à Montréal, et non courtier immobilier titulaire d'un permis. Rien sur ce site n'est un service de courtage, une évaluation ou un conseil d'achat ou de vente. Les valeurs proviennent des rôles d'évaluation foncière municipaux (valeurs uniformisées publiées par le ministère des Affaires municipales et de l'Habitation) et ne sont pas des prix de vente.` : `The author of this site is a residential real estate student in Montreal, not a licensed real estate broker. Nothing on this site is a brokerage service, an appraisal or advice to buy or sell. Home values come from Quebec's municipal assessment rolls (uniformized values published by the Ministère des Affaires municipales et de l'Habitation) and are not sale prices.`}</p>`;
  document.body.append(foot);

  /* cookie notice at the bottom of the page: shown until the visitor presses OK (or Accept / Decline when askConsent is on) */
  const cKey = 'qhv-cookie-notice', cNow = store.get(cKey), consentWaiting = [];
  window.siteConsent = fn => { const c = store.get(cKey); if (c && c.choice === 'accepted') fn(); else consentWaiting.push(fn) };
  if (!cNow || (S.askConsent && cNow.choice === 'ok')) {
    const st = document.createElement('style');
    st.textContent = `.cnote{position:fixed;left:12px;right:12px;bottom:12px;z-index:60;max-width:600px;margin:0 auto;background:#fff;color:var(--ink,#111);border:1px solid var(--line-2,#d4d4d4);border-radius:var(--r-md,6px);padding:16px 18px;display:flex;gap:16px;align-items:center;font:15px/1.6 var(--sans,Inter,system-ui,sans-serif)}
.cnote .ct{flex:1}.cnote h2{font:600 20px/1.15 var(--serif,'Cormorant Garamond',Georgia,serif);margin:0 0 4px;color:var(--ink,#111)}
.cnote p{margin:0;color:var(--mute,#6b6b6b);font-size:14px}.cnote a{color:var(--ink,#111);text-underline-offset:3px}
.cnote .cb{display:flex;gap:8px;flex-shrink:0}.cnote .gbtn{min-height:42px;padding:0 20px;font-size:14px}
@media (max-width:520px){.cnote{flex-direction:column;align-items:stretch}.cnote .cb{justify-content:flex-end}}`;
    document.head.append(st);
    const cn = document.createElement('aside'); cn.className = 'cnote'; cn.setAttribute('aria-label', T('Cookies', 'Témoins'));
    const pol = S.privacyUrl ? ` <a href="${esc(S.privacyUrl)}">${T('Privacy policy', 'Politique de confidentialité')}</a>` : '';
    cn.innerHTML = S.askConsent
      ? `<div class="ct"><h2>${T('Cookies', 'Témoins')}</h2><p>${T('With your permission, this site uses cookies to measure visits. Fonts load from Google.', 'Avec votre permission, ce site utilise des témoins pour mesurer les visites. Les polices sont chargées par Google.')}${pol}</p></div><div class="cb"><button type="button" class="gbtn" data-c="declined">${T('Decline', 'Refuser')}</button><button type="button" class="gbtn solid" data-c="accepted">${T('Accept', 'Accepter')}</button></div>`
      : `<div class="ct"><h2>${T('Cookies', 'Témoins')}</h2><p>${T('This site uses no tracking or advertising cookies. Fonts load from Google.', "Ce site n'utilise aucun témoin de suivi ni de publicité. Les polices sont chargées par Google.")}${pol}</p></div><div class="cb"><button type="button" class="gbtn solid" data-c="ok">OK</button></div>`;
    cn.addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (!b) return;
      store.set(cKey, {choice: b.dataset.c, at: new Date().toISOString()}); cn.remove();
      if (b.dataset.c === 'accepted') consentWaiting.splice(0).forEach(fn => fn()) });
    document.body.append(cn);
  }

  /* sign-up: same form used inline and in the slide-up card */
  function townNow(){ return store.get('qhv-town') }
  /* Brevo form: only the email address is sent; Brevo emails a confirmation link (double opt-in) */
  async function send(rec){
    if (!S.signupEndpoint) throw new Error('not-connected');
    const body = new URLSearchParams({EMAIL: rec.email, email_address_check: '', locale: 'en'});
    const r = await fetch(S.signupEndpoint + (S.signupEndpoint.includes('?') ? '&' : '?') + 'isAjax=1', {method:'POST', body});
    if (!r.ok) throw new Error('send');
    let j = null; try { j = await r.json() } catch (e) {}
    if (j && j.success === false) throw new Error('send');
  }
  window.siteSignup = send;
  function signupForm(source){
    const t = townNow(), town = t && t.n ? t.n : '';
    const wrap = document.createElement('div'); wrap.className = 'signup';
    const head = T('Stay informed about Quebec', "Suivez l'évolution de l'immobilier au Québec");
    wrap.innerHTML = `<h3>${head}</h3>
      <p>${FR ? `Vous aimeriez en savoir plus sur l'immobilier ou votre quartier, ou vous avez simplement des questions? Inscrivez-vous pour recevoir du contenu éducatif sur l'immobilier résidentiel, de l'information sur les quartiers et des trucs pratiques de la part de ${esc(S.name)}.` : `Curious about real estate, your neighbourhood, or just have questions? Sign up for residential real estate education, neighbourhood insights and tips from ${esc(S.name)}.`}</p>
      <form novalidate>
        <div class="su-row"><input type="email" name="email" placeholder="${T('Your email','Votre courriel')}" autocomplete="email" required aria-label="${T('Your email','Votre courriel')}">
        ${town?'':`<input type="text" name="town" placeholder="${T('Your city or neighbourhood','Votre ville ou quartier')}" autocomplete="address-level2" aria-label="${T('Your city or neighbourhood','Votre ville ou quartier')}">`}</div>
        <label class="c"><input type="checkbox" name="ok" required><span>${FR ? `J'accepte que ${esc(S.name)} m'envoie par courriel du contenu éducatif sur l'immobilier résidentiel, de l'information sur les quartiers et des trucs pratiques. Je peux me désabonner en tout temps.` : `I agree that ${esc(S.name)} may email me residential real estate education, neighbourhood insights and tips. I can unsubscribe at any time.`}${S.privacyUrl?` <a href="${esc(S.privacyUrl)}">${T('Privacy policy','Politique de confidentialité')}</a>.`:''}</span></label>
        <button class="gbtn solid" type="submit">${T('Subscribe to updates','Recevoir les mises à jour')}</button>
        <p class="su-msg" role="status" aria-live="polite"></p>
        <p class="su-fine">${T('Used only to send you this and never sold.','Utilisé uniquement pour vous envoyer ces contenus et jamais vendu.')}${window.siteFrom}</p>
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
      try { await send(rec); store.set('qhv-subscribed', {at: rec.at, town: tw}); msg.textContent = FR ? `Merci. Consultez votre boîte de réception pour confirmer votre inscription.` : `Thank you. Check your inbox to confirm your subscription.`; f.querySelectorAll('input').forEach(i => i.disabled = true); b.textContent = T('Subscribed', 'Inscription confirmée');
        setTimeout(() => nudge && nudge.classList.remove('show'), 2600) }
      catch (err) { b.disabled = false; msg.textContent = err.message === 'not-connected' ? T('Sign-ups are not connected yet.', 'Les inscriptions ne sont pas encore branchées.') : T('That did not go through. Please try again.', 'L\'envoi n\'a pas fonctionné. Veuillez réessayer.') }
    });
    return wrap;
  }
  window.mountSignup = (el, source) => el && el.append(signupForm(source || 'inline'));
  document.querySelectorAll('[data-signup]').forEach(el => window.mountSignup(el, el.dataset.signup));

  /* slide-up card after N seconds on the site (counted across pages), shown once */
  let nudge = null;
  if (S.nudgeAfterSeconds > 0 && !store.get('qhv-subscribed') && !store.get('qhv-nudge-closed')) {
    /* saved only while this card is switched on; if it is turned on, say so in the privacy policy */
    const t0 = (() => { try { let v = +sessionStorage.getItem('qhv-t0'); if (!v) { v = Date.now(); sessionStorage.setItem('qhv-t0', v) } return v } catch(e) { return Date.now() } })();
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
