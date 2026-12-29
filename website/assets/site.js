/* ================= YOUR SETTINGS: edit these ================= */
window.SITE = {
  name: 'Thierry Knafo',                       // your name as it should appear on the site and in the sign-up consent
  title: 'Residential Real Estate Student',
  signupEndpoint: 'https://80a2a42c.sibforms.com/serve/MUIFAD_eJt4lBv3LZJQq1QQtmCTJv_p8_h9rjgdcW9vw6cfzrqH-W6x_OxrQYxKqqbXicZpF-67OtXEJozmWY3LdzslIeHo1Z2ql7DczBSZq7YSJx6ur9U3JQS0rc-yEflL8jDl2bdw9g5skk6oNJC-_TEEuUVWB9Kim4KXcn2G_YFYwgZ9uLbcGD1G5DEHCHG7WAaiMrdCf9pEDsw==', // Brevo sign-up form (double opt-in). Empty = sign-ups are not saved yet.
  questionEndpoint: '',               // where questions from the Ask me page are sent (same kind of form address). Empty = uses contactEmail instead.
  contactEmail: 'contact@thierryknafo.com',                 // your email; if questionEndpoint is empty, the Ask me form opens the visitor's email app addressed to you. Also shown in the privacy policy as the contact.
  mailingAddress: '94-3 Elgin Crescent, Beaconsfield, QC H9W 5Z7',                 // Canada's anti-spam rules: a mailing address where readers can reach you (a P.O. box is fine). Shown at the bottom of the small print of every sign-up, and nowhere else; put the same one in the footer of every email.
  privacyUrl: 'privacy.html',         // the privacy policy page (Quebec Law 25). Keep it true: update tools/legal_content.py if what you collect changes.
  dataProviders: 'Brevo (Brevo SAS, France; data stored in the European Union)',
  dataProvidersFr: 'Brevo (Brevo SAS, France; données conservées dans l\'Union européenne)',                // the services that store or send what visitors submit, e.g. 'Mailchimp (Intuit, United States)'. Shown in the privacy policy.
  instagramHandle: 'thierryknafo',    // without the @. Shown in the menu and at the bottom of every page.
  nudgeAfterSeconds: 0                // 0 = no slide-up sign-up card (the sign-up forms on the pages stay)
};
/* ============================================================== */
/* who asks for consent and how to reach them, as the anti-spam rules require (Electronic Commerce Protection Regulations, s. 4) */
window.siteAsker = [SITE.contactEmail].filter(Boolean).join(', ').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
window.siteAsker = SITE.name + (window.siteAsker ? ' (' + window.siteAsker + ')' : '');

/* last line of the small print of every sign-up: where to reach the sender (kept out of search result previews) */
window.siteFrom = window.SITE.mailingAddress ? '<span class="su-from" data-nosnippet style="display:block;margin-top:6px;font-size:11px;line-height:1.5;color:var(--mute)">thierryknafo.com · ' + window.SITE.mailingAddress.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])) + '</span>' : '';

function siteInit(){
  const S = window.SITE, $ = (s, r=document) => r.querySelector(s);
  if (S.privacyUrl && !/^(https?:)?\/\//.test(S.privacyUrl) && !S.privacyUrl.startsWith('/')) S.privacyUrl = (/\/(articles|home-values|valeur-maisons|quebec-real-estate|immobilier-quebec)\/[^/]+$/.test(location.pathname) ? '../' : '') + S.privacyUrl;
  const store = {get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}, set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  const here = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/,'') || 'index';
  const inArticles = /\/(articles|home-values|valeur-maisons|quebec-real-estate|immobilier-quebec)\/[^/]+$/.test(location.pathname), inPlaces = /\/(home-values|valeur-maisons)\/[^/]+$/.test(location.pathname),
    inNumbers = /\/(quebec-real-estate|immobilier-quebec)\/[^/]+$/.test(location.pathname) || /^(calculators|all-tools|tous-les-outils|mortgage-calculator|rental-calculator)$/.test(here);
  const FR = /^fr/i.test(document.documentElement.lang || ''), T = (en, fr) => FR ? fr : en;
  /* pages link within their own language folder; shared files (assets) sit at the site root */
  const root = inArticles ? '../' : '', aroot = root + (FR ? '../' : '');
  window.siteRoot = root; window.assetRoot = aroot; window.siteFR = FR;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* background colour for frosted glass (not on pages that have their own hero) */

  const igUrl = 'https://www.instagram.com/' + encodeURIComponent(S.instagramHandle || '') + '/';

  /* navigation */
  const links = FR ? [['quebec-home-values','Votre quartier'],['calculators','Vos chiffres'],['articles','Blogue'],['about','À propos'],['ask','Questions']]
    : [['quebec-home-values','Your neighbourhood'],['calculators','Know your numbers'],['articles','Blog'],['about','About me'],['ask','Ask me']];
  const navLinks = links;
  const nav = document.createElement('nav'); nav.className = 'nav frost'; nav.setAttribute('aria-label', T('Main', 'Menu principal'));
  const cur = inPlaces ? 'quebec-home-values' : inNumbers ? 'calculators' : inArticles ? 'articles' : here;
  nav.innerHTML = `<a class="brand" href="${root}index.html"><b>${esc(S.name)}</b><small>${T('Residential real estate student', 'Étudiant en courtage immobilier résidentiel')}</small></a>
    <div class="links" id="navlinks">${navLinks.map(([h,t]) => `<a href="${root}${h}.html"${h===cur?' aria-current="page"':''}>${t}</a>`).join('')}${S.instagramHandle?`<a href="${igUrl}" rel="me noopener">Instagram</a>`:''}${langSwitch('lsin')}</div>
    <div class="tools">${langSwitch()}<button class="menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="navlinks"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>`;
  document.body.prepend(nav);
  const mb = $('.menu', nav); mb.addEventListener('click', () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o) });
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !nav.contains(e.target)) { nav.classList.remove('open'); mb.setAttribute('aria-expanded', false) } });

  /* a blue ink drawing of Montreal or Quebec at the foot of the page, chosen by <body data-ink="..."> (the home page has its own) */
  const ink = document.body.dataset.ink || 'skyline';
  if (!document.body.classList.contains('home') && ink !== 'none') {
    const fig = document.createElement('div'); fig.className = 'inkband'; fig.setAttribute('aria-hidden', 'true');
    const src = aroot + 'assets/ink/' + ink;
    /* phones get the 16:9 drawing, computers the wider band; each in two sizes so high-density screens stay sharp */
    fig.innerHTML = `<picture><source media="(max-width:760px)" srcset="${src}-760.webp 760w, ${src}-1200.webp 1200w" sizes="calc(100vw - 32px)"><img src="${src}-1344.webp" srcset="${src}-1344.webp 1344w, ${src}-2560.webp 2560w" sizes="min(calc(100vw - 48px), 1280px)" alt="" loading="lazy" decoding="async" width="1344" height="560"></picture>`;
    document.body.append(fig);
  }

  /* footer */
  const foot = document.createElement('footer'); foot.className = 'foot frost';
  foot.innerHTML = `${S.instagramHandle||S.privacyUrl?`<div class="links">${S.instagramHandle?`<a href="${igUrl}" rel="me noopener">Instagram</a>`:''}${S.privacyUrl?`<a href="${esc(S.privacyUrl)}">${T('Privacy','Confidentialité')}</a>`:''}</div>`:''}
    <p class="disc">${FR ? `L'auteur de ce site est étudiant en courtage immobilier résidentiel, et non courtier immobilier titulaire d'un permis. Rien sur ce site n'est un service de courtage, une évaluation ou un conseil d'achat ou de vente. Les valeurs proviennent des rôles d'évaluation foncière municipaux (valeurs uniformisées publiées par le ministère des Affaires municipales et de l'Habitation) et ne sont pas des prix de vente.` : `The author of this site is a residential real estate student, not a licensed real estate broker. Nothing on this site is a brokerage service, an appraisal or advice to buy or sell. Home values come from Quebec's municipal assessment rolls (uniformized values published by the Ministère des Affaires municipales et de l'Habitation) and are not sale prices.`}</p>`;
  document.body.append(foot);

  /* sign-up: same form used inline and in the slide-up card */
  function townNow(){ return store.get('qhv-town') }
  /* Brevo form: only the email address is sent; Brevo emails a confirmation link (double opt-in) */
  async function send(rec){
    if (!S.signupEndpoint) throw new Error('not-connected');
    const body = new URLSearchParams({EMAIL: rec.email, email_address_check: '', locale: FR ? 'fr' : 'en'});
    const r = await fetch(S.signupEndpoint + (S.signupEndpoint.includes('?') ? '&' : '?') + 'isAjax=1', {method:'POST', body});
    if (!r.ok) throw new Error('send');
    let j = null; try { j = await r.json() } catch (e) {}
    if (j && j.success === false) throw new Error('send');
  }
  window.siteSignup = send;
  const asker = window.siteAsker;
  function signupForm(source){
    const t = townNow(), town = t && t.n ? t.n : '';
    const wrap = document.createElement('div'); wrap.className = 'signup';
    const head = T('Stay informed about Quebec', "Suivez l'évolution de l'immobilier au Québec");
    wrap.innerHTML = `<h3>${head}</h3>
      <p>${FR ? `Vous aimeriez en savoir plus sur l'immobilier ou votre quartier, ou vous avez simplement des questions? Inscrivez-vous pour recevoir du contenu éducatif sur l'immobilier résidentiel, de l'information sur les quartiers et des trucs pratiques de la part de ${esc(S.name)}.` : `Curious about real estate, your neighbourhood, or just have questions? Sign up for residential real estate education, neighbourhood insights and tips from ${esc(S.name)}.`}</p>
      <form novalidate>
        <div class="su-row"><input type="email" name="email" placeholder="${T('Your email','Votre courriel')}" autocomplete="email" required aria-label="${T('Your email','Votre courriel')}"></div>
        <label class="c"><input type="checkbox" name="ok" required><span>${FR ? `J'accepte que ${asker} m'envoie par courriel du contenu éducatif sur l'immobilier résidentiel, de l'information sur les quartiers et des trucs pratiques. Je peux me désabonner en tout temps.` : `I agree that ${asker} may email me residential real estate education, neighbourhood insights and tips. I can unsubscribe at any time.`}${S.privacyUrl?` <a href="${esc(S.privacyUrl)}">${T('Privacy policy','Politique de confidentialité')}</a>.`:''}</span></label>
        <button class="gbtn solid" type="submit">${T('Subscribe to updates','Recevoir les mises à jour')}</button>
        <p class="su-msg" role="status" aria-live="polite"></p>
        <p class="su-fine">${T('Used only to send you this and never sold. Brevo, the service that sends the emails, stores your email in the European Union.','Utilisé uniquement pour vous envoyer ces contenus et jamais vendu. Brevo, le service qui les envoie, conserve votre courriel dans l\'Union européenne.')}${window.siteFrom}</p>
      </form>`;
    const f = $('form', wrap), msg = $('.su-msg', wrap);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const email = f.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = T('Please enter a valid email.', 'Veuillez entrer un courriel valide.'); f.email.focus(); return }
      if (!f.ok.checked) { msg.textContent = T('Please tick the box so I can email you.', 'Veuillez cocher la case pour que je puisse vous écrire.'); return }
      const rec = {email, town, code: t && t.c || '', source, consent: $('label.c span', wrap).textContent, page: location.pathname, at: new Date().toISOString()};
      const b = $('button[type=submit]', f); b.disabled = true; msg.textContent = T('Sending…', 'Envoi…');
      try { await send(rec); store.set('qhv-subscribed', {at: rec.at, town}); msg.textContent = FR ? `Merci. Consultez votre boîte de réception pour confirmer votre inscription.` : `Thank you. Check your inbox to confirm your subscription.`; f.querySelectorAll('input').forEach(i => i.disabled = true); b.textContent = T('Check your inbox', 'Vérifiez vos courriels');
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
