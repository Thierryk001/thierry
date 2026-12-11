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
  const root = inArticles ? '../' : '';
  window.siteRoot = root;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* background colour for frosted glass (not on pages that have their own hero) */
  if (!document.body.classList.contains('no-ambient')) {
    const a = document.createElement('div'); a.className = 'ambient'; a.setAttribute('aria-hidden','true'); a.innerHTML = '<i></i><i></i><i></i>';
    document.body.prepend(a);
  }

  /* navigation */
  const links = [['index','Home'],['quebec-home-values','Neighbourhood insights'],['articles','Articles'],['videos','Videos'],['about','About me'],['ask','Ask me']];
  const nav = document.createElement('nav'); nav.className = 'nav frost'; nav.setAttribute('aria-label','Main');
  const cur = inArticles ? 'articles' : here;
  nav.innerHTML = `<a class="brand" href="${root}index.html"><b>${esc(S.name)}</b><small>Residential Real Estate Student</small></a>
    <div class="links" id="navlinks">${links.map(([h,t]) => `<a href="${root}${h}.html"${h===cur?' aria-current="page"':''}>${t}</a>`).join('')}</div>
    <button class="menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="navlinks"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>`;
  document.body.prepend(nav);
  const mb = $('.menu', nav); mb.addEventListener('click', () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o) });

  /* footer */
  const foot = document.createElement('footer'); foot.className = 'foot frost';
  foot.innerHTML = `<div class="links">${links.map(([h,t]) => `<a href="${root}${h}.html">${t}</a>`).join('')}${S.instagramHandle?`<a href="https://www.instagram.com/${encodeURIComponent(S.instagramHandle)}/" rel="noopener">Instagram</a>`:''}${S.privacyUrl?`<a href="${esc(S.privacyUrl)}">Privacy</a>`:''}</div>
    <p class="disc">${esc(S.name)} is a residential real estate student, not a licensed real estate broker. Nothing on this site is a brokerage service, an appraisal or advice to buy or sell. Home values come from Quebec's municipal assessment rolls (uniformized values published by the Ministère des Affaires municipales et de l'Habitation) and are not sale prices.</p>`;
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
    const head = town ? `Want to know what's happening in ${esc(town)}?` : `Want to know what's happening in your neighbourhood?`;
    wrap.innerHTML = `<h3>${head}</h3>
      <p>I keep an eye on the numbers. When something changes ${town?'in '+esc(town):'where you live'}, I'll send you a short, clear note.</p>
      <form novalidate>
        <div class="su-row"><input type="email" name="email" placeholder="Your email" autocomplete="email" required aria-label="Your email">
        ${town?'':'<input type="text" name="town" placeholder="Your city or neighbourhood" autocomplete="address-level2" aria-label="Your city or neighbourhood">'}</div>
        <label class="c"><input type="checkbox" name="ok" required><span>I agree that ${esc(S.name)} may email me updates about ${town?esc(town):'my neighbourhood'}. I can unsubscribe at any time.${S.privacyUrl?` <a href="${esc(S.privacyUrl)}">Privacy policy</a>.`:''}</span></label>
        <button class="gbtn solid" type="submit">Keep me posted</button>
        <p class="su-msg" role="status" aria-live="polite"></p>
        <p class="su-fine">Only used for these updates. Never sold or shared.</p>
      </form>`;
    const f = $('form', wrap), msg = $('.su-msg', wrap);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const email = f.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = 'Please enter a valid email.'; f.email.focus(); return }
      if (!f.ok.checked) { msg.textContent = 'Please tick the box so I can email you.'; return }
      const tw = town || (f.town ? f.town.value.trim() : '');
      const rec = {email, town: tw, code: t && t.c || '', source, consent: $('label.c span', wrap).textContent, page: location.pathname, at: new Date().toISOString()};
      const b = $('button[type=submit]', f); b.disabled = true; msg.textContent = 'Sending…';
      try { await send(rec); store.set('qhv-subscribed', {at: rec.at, town: tw}); msg.textContent = `Thank you. You'll hear from me${tw?' about '+tw:''}.`; f.querySelectorAll('input').forEach(i => i.disabled = true); b.textContent = 'Done';
        setTimeout(() => nudge && nudge.classList.remove('show'), 2600) }
      catch (err) { b.disabled = false; msg.textContent = err.message === 'not-connected' ? 'Sign-ups are not connected yet.' : 'That did not go through. Please try again.' }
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
      nudge = document.createElement('aside'); nudge.className = 'nudge frost'; nudge.setAttribute('aria-label','Neighbourhood updates');
      const x = document.createElement('button'); x.className = 'x'; x.type = 'button'; x.setAttribute('aria-label','Close'); x.textContent = '×';
      x.addEventListener('click', () => { nudge.classList.remove('show'); store.set('qhv-nudge-closed', Date.now()) });
      nudge.append(x, signupForm('slide-up')); document.body.append(nudge);
      requestAnimationFrame(() => requestAnimationFrame(() => nudge.classList.add('show')));
    }, wait);
  }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', siteInit); else siteInit();
