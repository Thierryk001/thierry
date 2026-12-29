RT.add({
  id: 'downplan', sec: ['Buying a home', 'Acheter une propriété'], checked: CHECKED,
  name: ['Down payment plan', 'Plan de mise de fonds'],
  sub: ['When you can buy: savings, FHSA with its tax refunds, and the RRSP Home Buyers’ Plan, month by month against a price that keeps rising. Shows what each program adds.', 'Quand vous pourrez acheter : épargne, CELIAPP avec ses remboursements d’impôt et le RAP du REER, mois par mois contre un prix qui monte. Montre ce que chaque programme ajoute.'],
  next: ['afford', 'partners', 'newbuild'],
  g: [
    { t: ['The home you want', 'La propriété visée'], f: [
      { id: 'price', t: 'n', d: 500000, st: 5000, p: 'price', l: ['Price today ($)', 'Prix aujourd’hui ($)'] },
      { id: 'pg', t: 'n', d: 3, st: .5, l: ['Price rise per year (%)', 'Hausse des prix par année (%)'] },
      { id: 'city', t: 's', d: 'mtl', p: 'city', l: ['Town for the welcome tax', 'Ville pour la taxe de bienvenue'], o: CITY3 },
      { id: 'dp', t: 's', d: '10', l: ['Down payment goal', 'Objectif de mise de fonds'], o: [['min', 'Legal minimum', 'Minimum légal'], ['10', '10%', '10 %'], ['20', '20% (no mortgage insurance)', '20 % (sans assurance prêt hypothécaire)']] },
      { id: 'costs', t: 'n', d: 6000, st: 500, l: ['Other closing costs ($)', 'Autres frais d’achat ($)'], h: ['Notary, inspection, moving, adjustments.', 'Notaire, inspection, déménagement, ajustements.'] }
    ] },
    { t: ['You', 'Vous'], f: [
      { id: 'buyers', t: 's', d: '2', l: ['Buyers', 'Acheteurs'], o: [['1', 'Just me', 'Moi seul'], ['2', 'Two of us', 'Nous deux']] },
      { id: 'inc1', t: 'n', d: 72000, st: 1000, p: 'income', l: ['Taxable income, buyer 1 ($)', 'Revenu imposable, acheteur 1 ($)'] },
      { id: 'inc2', t: 'n', d: 58000, st: 1000, l: ['Taxable income, buyer 2 ($)', 'Revenu imposable, acheteur 2 ($)'], sh: v => v.buyers === '2' },
      { id: 'saved', t: 'n', d: 8000, st: 500, l: ['Savings now, outside FHSA and RRSP ($)', 'Épargne actuelle, hors CELIAPP et REER ($)'] },
      { id: 'monthly', t: 'n', d: 1600, st: 50, l: ['You can save per month, household ($)', 'Épargne possible par mois, ménage ($)'] },
      { id: 'ret', t: 'n', d: 3, st: .25, l: ['Return on savings (%/yr)', 'Rendement de l’épargne (%/an)'] }
    ] },
    { t: ['Programs', 'Programmes'], f: [
      { id: 'useF', t: 'c', d: true, l: ['Use the FHSA', 'Utiliser le CELIAPP'] },
      { id: 'room', t: 'n', d: 8000, st: 500, l: ['FHSA room this year, per buyer ($)', 'Droits CELIAPP cette année, par acheteur ($)'], h: ['$8,000, or up to $16,000 with last year’s unused room.', '8 000 $, ou jusqu’à 16 000 $ avec les droits inutilisés de l’an dernier.'] },
      { id: 'used', t: 'n', d: 0, st: 500, l: ['Already put in an FHSA, per buyer ($)', 'Déjà versé dans un CELIAPP, par acheteur ($)'] },
      { id: 'fbal', t: 'n', d: 0, st: 500, l: ['FHSA balance today, household ($)', 'Solde CELIAPP aujourd’hui, ménage ($)'] },
      { id: 'useH', t: 'c', d: true, l: ['Use the Home Buyers’ Plan (RRSP)', 'Utiliser le RAP (REER)'] },
      { id: 'rrsp', t: 'n', d: 6000, st: 500, l: ['RRSP you could withdraw, per buyer ($)', 'REER retirable, par acheteur ($)'], h: ['Up to $60,000 each.', 'Jusqu’à 60 000 $ chacun.'] }
    ] }
  ],
  calc(v, tr) {
    const n = v.buyers === '2' ? 2 : 1, incs = [v.inc1, n === 2 ? v.inc2 : 0].slice(0, n);
    const target = m => {
      const p = v.price * Math.pow(1 + v.pg / 100, m / 12);
      const d = v.dp === 'min' ? minDown(p, 1, true) : Math.max(minDown(p, 1, true), p * Number(v.dp) / 100);
      const L = buyLoan(p, d, 1, true, 25, true, false, 2027);
      const wt = wtCity(p, v.city, 2027, 0);
      return { p, d, wt, qst: L.qst, tot: d + wt + L.qst + v.costs };
    };
    const hbpEach = v.useH ? Math.min(Math.max(v.rrsp, 0), 60000) : 0;
    const sim = (useF, useH) => {
      const g = Math.pow(1 + v.ret / 100, 1 / 12) - 1;
      let fh = useF ? v.fbal : 0, cash = v.saved + (useF ? 0 : v.fbal), refunds = 0;
      const life = incs.map(() => Math.max(0, 40000 - v.used)), roomLeft = incs.map(() => 0), unused = incs.map(() => 0), ded = incs.map(() => 0), lastDed = incs.map(() => 0);
      const snaps = [];
      for (let m = 0; m <= 360; m++) {
        if (m % 12 === 0) {
          for (let i = 0; i < n; i++) {
            if (m > 0) { unused[i] = roomLeft[i]; lastDed[i] = ded[i]; ded[i] = 0; }
            const fresh = m === 0 ? clamp(v.room, 0, 16000) : 8000 + Math.min(unused[i], 8000);
            roomLeft[i] = Math.min(fresh, life[i]);
          }
        }
        if (m % 12 === 4 && m >= 12) for (let i = 0; i < n; i++) if (lastDed[i] > 0) { const rf = incomeTax(incs[i]).total - incomeTax(Math.max(0, incs[i] - lastDed[i])).total; cash += rf; refunds += rf; lastDed[i] = 0; }
        const hbp = useH ? hbpEach * n : 0, have = fh + cash + hbp, t = target(m);
        if (m % 12 === 0 || have >= t.tot) snaps.push({ m, fh, cash, hbp, have, t });
        if (have >= t.tot) return { m, fh, cash, hbp, have, t, refunds, snaps, ok: true };
        fh *= 1 + g; cash *= 1 + g;
        for (let i = 0; i < n; i++) {
          const s = v.monthly / n, c = useF ? Math.min(s, roomLeft[i]) : 0;
          fh += c; roomLeft[i] -= c; life[i] -= c; ded[i] += c; cash += s - c;
        }
      }
      return { m: 361, ok: false, refunds, snaps, fh, cash, hbp: useH ? hbpEach * n : 0, have: fh + cash, t: target(360) };
    };
    const A = sim(v.useF, v.useH), B = sim(false, v.useH), C = sim(false, false);
    const when = m => { const d = new Date(2027, m, 1); return d.toLocaleDateString(tr('en-CA', 'fr-CA'), { month: 'long', year: 'numeric' }); };
    const yrs = m => (m / 12).toLocaleString(tr('en-CA', 'fr-CA'), { maximumFractionDigits: 1 });
    const say = [];
    if (A.ok) say.push(tr(`You can buy around ${when(A.m)}, in ${A.m} months. By then the home costs about ${$$m(A.t.p)} and you need ${$$m(A.t.tot)} in cash.`, `Vous pourrez acheter vers ${when(A.m)}, dans ${A.m} mois. La propriété coûtera alors environ ${$$m(A.t.p)} et il faudra ${$$m(A.t.tot)} comptant.`));
    else say.push(v.dp === 'min' ? tr('At this pace the goal moves faster than your savings. Save more each month or aim for a lower price.', 'À ce rythme, l’objectif avance plus vite que l’épargne. Épargnez plus par mois ou visez un prix plus bas.') : tr('At this pace the goal moves faster than your savings. Save more each month, aim lower, or aim for the minimum down payment.', 'À ce rythme, l’objectif avance plus vite que l’épargne. Épargnez plus par mois, visez moins cher ou visez la mise de fonds minimale.'));
    if (A.ok && v.useF && B.ok && B.m > A.m) say.push(tr(`The FHSA gets you there ${B.m - A.m} months sooner, mostly through ${$$m(A.refunds)} of tax refunds.`, `Le CELIAPP vous y mène ${B.m - A.m} mois plus tôt, surtout grâce à ${$$m(A.refunds)} de remboursements d’impôt.`));
    if (A.ok && v.useH && hbpEach > 0) {
      const y = 2027 + Math.floor(A.m / 12), start = y <= 2028 ? y + 5 : y + 2;
      say.push(tr(`The Home Buyers’ Plan adds ${$$m(A.hbp)}. You pay it back into your RRSP at ${$$m(A.hbp / 15)} a year for 15 years, starting in ${start}.`, `Le RAP ajoute ${$$m(A.hbp)}. Vous le remboursez dans votre REER à raison de ${$$m(A.hbp / 15)} par année pendant 15 ans, à partir de ${start}.`));
    }
    const warn = [tr('FHSA and HBP are for first-time buyers: you, and for the HBP your spouse, did not live in a home you owned in the year or the four years before.', 'Le CELIAPP et le RAP sont pour les premiers acheteurs : vous, et pour le RAP votre conjoint, n’avez pas habité une propriété vous appartenant cette année ou les quatre années précédentes.'),
      tr('RRSP money must have been in the RRSP for at least 90 days before the HBP withdrawal, or it loses its tax deduction.', 'L’argent doit être dans le REER depuis au moins 90 jours avant le retrait RAP, sinon il perd sa déduction.')];
    if (v.room > 16000) warn.push(tr('FHSA room in one year is at most $16,000. The tool used $16,000.', 'Les droits CELIAPP d’une année sont d’au plus 16 000 $. L’outil a utilisé 16 000 $.'));
    const t = A.t;
    return {
      big: [[tr('You can buy', 'Achat possible'), A.ok ? when(A.m) : tr('Not in 30 years', 'Pas en 30 ans'), A.ok ? tr(`in ${yrs(A.m)} years`, `dans ${yrs(A.m)} ans`) : '', A.ok ? 'good' : 'bad'], [tr('Cash needed then', 'Argent nécessaire alors'), $$m(t.tot), tr(`price ${$$m(t.p)}`, `prix ${$$m(t.p)}`)],
        [tr('Tax refunds from the FHSA', 'Remboursements d’impôt du CELIAPP'), $$m(A.refunds), tr('reinvested', 'réinvestis')], [tr('Without FHSA and HBP', 'Sans CELIAPP ni RAP'), C.ok ? when(C.m) : tr('Not in 30 years', 'Pas en 30 ans'), C.ok && A.ok ? tr(`${C.m - A.m} months later`, `${C.m - A.m} mois plus tard`) : '']],
      say, warn,
      parts: [
        { h: tr('The goal on that date', 'L’objectif à cette date'), rows: [[tr('Down payment', 'Mise de fonds'), $$m(t.d)], [tr('Welcome tax (2027 rates)', 'Taxe de bienvenue (taux 2027)'), $$m(t.wt)], [tr('Tax on mortgage insurance', 'Taxe sur l’assurance prêt hypothécaire'), $$m(t.qst)], [tr('Other closing costs', 'Autres frais'), $$m(v.costs)], [tr('Total', 'Total'), $$m(t.tot), 'tot']] },
        { h: tr('Where the money comes from', 'D’où vient l’argent'), bars: [[tr('FHSA', 'CELIAPP'), A.fh, $$m(A.fh)], [tr('Savings', 'Épargne'), A.cash, $$m(A.cash)], [tr('Home Buyers’ Plan', 'RAP'), A.hbp, $$m(A.hbp)]] },
        { h: tr('Each program’s effect', 'L’effet de chaque programme'), table: { head: [tr('Plan', 'Plan'), tr('Ready', 'Prêt'), tr('Months', 'Mois')], rows: [
          [tr('Savings only', 'Épargne seulement'), C.ok ? when(C.m) : '—', C.ok ? String(C.m) : '—'],
          [tr('Savings + HBP', 'Épargne + RAP'), B.ok ? when(B.m) : '—', B.ok ? String(B.m) : '—'],
          [tr('Your plan', 'Votre plan'), A.ok ? when(A.m) : '—', A.ok ? String(A.m) : '—']], me: 2 } },
        { h: tr('Year by year', 'Année par année'), table: { head: [tr('Start of', 'Début'), tr('FHSA', 'CELIAPP'), tr('Savings', 'Épargne'), tr('HBP', 'RAP'), tr('You have', 'Vous avez'), tr('Goal', 'Objectif')], rows: A.snaps.slice(0, 12).map(s => [s.m % 12 === 0 ? String(2027 + s.m / 12) : when(s.m), $$m(s.fh), $$m(s.cash), $$m(s.hbp), $$m(s.have), $$m(s.t.tot)]) } }
      ]
    };
  },
  how: [
    ['Each month your savings go first into each buyer’s FHSA, up to the room left, then into regular savings. Both grow at your return.', 'Chaque mois, l’épargne va d’abord dans le CELIAPP de chaque acheteur, jusqu’aux droits restants, puis dans l’épargne ordinaire. Les deux croissent à votre rendement.'],
    ['FHSA: $8,000 of new room a year, up to $8,000 of unused room carried forward, $40,000 for life. Deposits are deducted from income, federal and Quebec. The refund lands in May of the next year and is saved.', 'CELIAPP : 8 000 $ de nouveaux droits par année, jusqu’à 8 000 $ reportés, 40 000 $ à vie. Les dépôts sont déduits du revenu, au fédéral et au Québec. Le remboursement arrive en mai de l’année suivante et il est épargné.'],
    ['Refunds use 2027 federal and Quebec brackets with the basic credits only. Your real refund depends on your whole return.', 'Les remboursements utilisent les tranches 2027 fédérales et du Québec avec les crédits de base seulement. Votre vrai remboursement dépend de toute votre déclaration.'],
    ['HBP: up to $60,000 per buyer from RRSPs. For first withdrawals from 2022 to 2028, repayment starts the fifth year after; otherwise the second year. RRSP growth is not added.', 'RAP : jusqu’à 60 000 $ par acheteur des REER. Pour un premier retrait de 2022 à 2028, le remboursement commence la cinquième année suivante; sinon la deuxième. La croissance du REER n’est pas ajoutée.'],
    ['The price grows each month, so the goal grows too. Minimum down payment: 5% to $500,000, 10% above, 20% from $1,500,000.', 'Le prix monte chaque mois, l’objectif aussi. Mise de fonds minimale : 5 % jusqu’à 500 000 $, 10 % au-delà, 20 % dès 1 500 000 $.']
  ],
  src: [
    [['CRA: contributing to your FHSA', 'ARC : cotiser à votre CELIAPP'], 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account/contributing-your-fhsa.html'],
    [['Finance Canada: FHSA design (15 years, use with the HBP)', 'Finances Canada : conception du CELIAPP (15 ans, avec le RAP)'], 'https://www.canada.ca/en/department-finance/news/2022/08/design-of-the-tax-free-first-home-savings-account.html'],
    [['CRA: repaying the Home Buyers’ Plan', 'ARC : rembourser le RAP'], 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/what-home-buyers-plan/repay-funds-withdrawn-rrsp-s-under-home-buyers-plan.html'],
    [['Québec: property transfer duties', 'Québec : droits sur les mutations immobilières'], 'https://www.quebec.ca/gouvernement/gestion-municipale/finances-fiscalite-municipales/fiscalite/droits-mutations-immobilieres']
  ]
});
