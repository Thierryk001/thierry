RT.add({
  id: 'afford', sec: ['Buying a home', 'Acheter une propriété'], checked: CHECKED,
  name: ['Can I really afford this home?', 'Ai-je vraiment les moyens de cette maison?'],
  sub: ['The full check: cash to close with the welcome tax for your town, the stress test, five years of taxes and upkeep, and the payment shock at renewal. Ends with a clear verdict.', 'La vérification complète : l’argent à la signature avec la taxe de bienvenue de votre ville, le test de résistance, cinq ans de taxes et d’entretien, et le choc du paiement au renouvellement. Avec un verdict clair.'],
  next: ['downplan', 'newbuild', 'renew'],
  g: [
    { t: ['The home', 'La propriété'], f: [
      { id: 'price', t: 'n', d: 575000, st: 5000, p: 'price', l: ['Price ($)', 'Prix ($)'] },
      { id: 'city', t: 's', d: 'mtl', p: 'city', l: ['Town for the welcome tax', 'Ville pour la taxe de bienvenue'], o: CITY3 },
      { id: 'extra', t: 'n', d: 0, st: .5, l: ['Your town’s rate above $500,000 (%)', 'Taux de votre ville au-delà de 500 000 $ (%)'], h: ['0 means the provincial 1.5%. Towns can set up to 3%. Ask the town or your notary.', '0 veut dire le taux provincial de 1,5 %. Les villes peuvent aller jusqu’à 3 %. Demandez à la ville ou au notaire.'], sh: v => v.city === 'other' },
      { id: 'year', t: 's', d: '2027', l: ['Year you take ownership', 'Année de l’achat'], o: [['2026', '2026', '2026'], ['2027', '2027', '2027']] },
      { id: 'assess', t: 'n', d: 0, st: 5000, l: ['Municipal assessment × comparative factor ($), optional', 'Évaluation municipale × facteur comparatif ($), facultatif'], h: ['The welcome tax uses the higher of the price and this value. Montreal’s factor is 1.04 in 2027.', 'La taxe de bienvenue utilise le plus élevé entre le prix et cette valeur. Le facteur de Montréal est de 1,04 en 2027.'] },
      { id: 'type', t: 's', d: 'house', l: ['Kind of home', 'Type de propriété'], o: [['house', 'House or plex unit', 'Maison ou plex'], ['condo', 'Condo (divided co-ownership)', 'Condo (copropriété divise)']] },
      { id: 'condo', t: 'n', d: 350, st: 10, l: ['Condo fees per month ($)', 'Frais de copropriété par mois ($)'], sh: v => v.type === 'condo' },
      { id: 'first', t: 'c', d: true, l: ['First-time buyer', 'Premier acheteur'] }
    ] },
    { t: ['Mortgage', 'Hypothèque'], f: [
      { id: 'down', t: 'n', d: 57500, st: 1000, l: ['Down payment ($)', 'Mise de fonds ($)'] },
      { id: 'rate', t: 'n', d: 4.29, st: .01, p: 'rate', l: ['Rate offered (%)', 'Taux offert (%)'], h: ['Use your lender’s written quote.', 'Utilisez la soumission écrite de votre prêteur.'] },
      { id: 'amort', t: 'n', d: 25, st: 1, p: 'amortLeft', l: ['Amortization (years)', 'Amortissement (années)'] },
      { id: 'term', t: 'n', d: 5, st: 1, min: 1, l: ['Term (years)', 'Terme (années)'] },
      { id: 'renewRate', t: 'n', d: 5.5, st: .05, l: ['Rate at renewal, to test the shock (%)', 'Taux au renouvellement, pour tester le choc (%)'], h: ['Try a rate higher than today’s. Nobody knows the real one.', 'Essayez un taux plus élevé qu’aujourd’hui. Personne ne connaît le vrai.'] }
    ] },
    { t: ['Your household', 'Votre ménage'], f: [
      { id: 'income', t: 'n', d: 125000, st: 1000, l: ['Gross household income per year ($)', 'Revenu brut du ménage par année ($)'] },
      { id: 'takehome', t: 'n', d: 7600, st: 100, l: ['Take-home pay per month ($)', 'Salaire net par mois ($)'], h: ['What lands in your bank account after tax.', 'Ce qui arrive dans votre compte après impôt.'] },
      { id: 'debts', t: 'n', d: 450, st: 10, l: ['Car, loans and cards per month ($)', 'Auto, prêts et cartes par mois ($)'] },
      { id: 'living', t: 'n', d: 2800, st: 50, l: ['Other living costs per month ($)', 'Autres dépenses par mois ($)'], h: ['Food, transport, phone, daycare, fun.', 'Épicerie, transport, téléphone, garderie, loisirs.'] },
      { id: 'cash', t: 'n', d: 85000, st: 1000, l: ['Savings you can use ($)', 'Épargne disponible ($)'] }
    ] },
    { t: ['Running costs, first year', 'Frais courants, première année'], f: [
      { id: 'muniTax', t: 'n', d: 3900, st: 50, p: 'muniTax', l: ['Municipal tax per year ($)', 'Taxe municipale par année ($)'], h: ['The listing shows it.', 'La fiche descriptive l’indique.'] },
      { id: 'schoolTax', t: 'n', d: 0, st: 10, p: 'schoolTax', l: ['School tax per year ($)', 'Taxe scolaire par année ($)'], h: ['Leave 0 to estimate it at the 2026-2027 rate.', 'Laissez 0 pour l’estimer au taux 2026-2027.'] },
      { id: 'insurance', t: 'n', d: 1400, st: 50, p: 'insurance', l: ['Home insurance per year ($)', 'Assurance habitation par année ($)'] },
      { id: 'heat', t: 'n', d: 150, st: 10, l: ['Heating and electricity per month ($)', 'Chauffage et électricité par mois ($)'] },
      { id: 'maint', t: 'n', d: 1, st: .25, l: ['Upkeep and repairs (% of price per year)', 'Entretien et réparations (% du prix par année)'], h: ['An example, not a rule. Use your own number.', 'Un exemple, pas une règle. Mettez votre propre chiffre.'] },
      { id: 'growth', t: 'n', d: 3, st: .5, l: ['Yearly rise in taxes, insurance and upkeep (%)', 'Hausse annuelle des taxes, assurances et entretien (%)'] }
    ] },
    { t: ['One-time costs (estimates)', 'Frais ponctuels (estimations)'], f: [
      { id: 'notary', t: 'n', d: 1800, st: 50, l: ['Notary ($)', 'Notaire ($)'] },
      { id: 'inspect', t: 'n', d: 750, st: 50, l: ['Inspection ($)', 'Inspection ($)'] },
      { id: 'moving', t: 'n', d: 1500, st: 50, l: ['Moving ($)', 'Déménagement ($)'] },
      { id: 'other', t: 'n', d: 2000, st: 100, l: ['Tax adjustments, appraisal, first repairs ($)', 'Ajustements de taxes, évaluation, premières réparations ($)'] }
    ] }
  ],
  calc(v, tr) {
    const yr = Number(v.year) || 2027, P0 = Math.max(v.price, 1);
    const ev = p => {
      const base = Math.max(p, v.assess || 0), down = Math.min(v.down, p);
      const wt = wtCity(base, v.city, yr, v.extra), md = minDown(p, 1, true);
      const L = buyLoan(p, down, 1, true, v.amort, v.first, false, yr);
      const pmt = payment(L.loan, v.rate, v.amort), st = Math.max(5.25, v.rate + 2), qp = payment(L.loan, st, v.amort);
      const muni = v.muniTax * p / P0, school = v.schoolTax > 0 ? v.schoolTax * p / P0 : schoolEst(base);
      const condo = v.type === 'condo' ? v.condo : 0;
      const gdsA = qp * 12 + muni + school + v.heat * 12 + condo * 12 * .5;
      const gds = v.income > 0 ? gdsA / v.income : 9, tds = v.income > 0 ? (gdsA + v.debts * 12) / v.income : 9;
      const maint = p * v.maint / 100 / 12, other = (muni + school + v.insurance) / 12 + v.heat + condo + maint;
      const monthly = pmt + other, share = v.takehome > 0 ? monthly / v.takehome : 9;
      const close = down + wt + L.qst + v.notary + v.inspect + v.moving + v.other;
      const left = v.cash - close, reserve = 3 * (monthly + v.living + v.debts);
      const tm = Math.min(v.term, v.amort) * 12, balT = balanceAfter(L.loan, v.rate, v.amort, tm);
      const rp = payment(balT, v.renewRate, Math.max(1, v.amort - v.term)), gT = Math.pow(1 + v.growth / 100, v.term);
      const monthlyR = rp + other * gT, shareR = v.takehome > 0 ? monthlyR / v.takehome : 9;
      const pass = down >= md - 0.5 && gds <= .39 && tds <= .44;
      return { p, base, down, wt, md, L, pmt, st, qp, muni, school, condo, gds, tds, maint, other, monthly, share, close, left, reserve, balT, rp, monthlyR, shareR, pass, leftAfter: left - 0 };
    };
    const r = ev(v.price);
    const comfy = x => x.pass && x.left >= x.reserve && x.share <= .40 && x.shareR <= .45;
    const maxPass = maxWhere(p => { const x = ev(p); return x.pass && x.left >= 0; }, 6e6);
    const maxComfy = maxWhere(p => comfy(ev(p)), 6e6);
    const qcCr = v.first ? qcRefund(r.wt, r.base) : 0;
    // Verdict
    const walk = [], tight = [];
    if (r.down < r.md - 0.5) walk.push(tr(`The down payment is under the legal minimum of ${$$m(r.md)} for this price.`, `La mise de fonds est sous le minimum légal de ${$$m(r.md)} pour ce prix.`));
    if (r.gds > .39) walk.push(tr(`Housing costs at the stress test rate take ${$$p(r.gds)} of gross income. The insured limit is 39%.`, `Les frais de logement au taux du test prennent ${$$p(r.gds)} du revenu brut. La limite assurée est de 39 %.`));
    if (r.tds > .44) walk.push(tr(`All debts at the stress test rate take ${$$p(r.tds)} of gross income. The insured limit is 44%.`, `Toutes les dettes au taux du test prennent ${$$p(r.tds)} du revenu brut. La limite assurée est de 44 %.`));
    if (r.left < 0) walk.push(tr(`You are ${$$m(-r.left)} short of the cash needed to close.`, `Il manque ${$$m(-r.left)} pour l’argent nécessaire à la signature.`));
    if (r.share > .40) tight.push(tr(`The home would take ${$$p(r.share)} of your take-home pay every month, above the 40% comfort line.`, `La maison prendrait ${$$p(r.share)} de votre salaire net chaque mois, au-dessus du seuil de confort de 40 %.`));
    if (r.left >= 0 && r.left < r.reserve) tight.push(tr(`After closing you keep ${$$m(r.left)}. Three months of all your costs is ${$$m(r.reserve)}.`, `Après la signature, il vous reste ${$$m(r.left)}. Trois mois de toutes vos dépenses font ${$$m(r.reserve)}.`));
    if (r.shareR > .45) tight.push(tr(`At ${$$p(v.renewRate / 100, 2)} on renewal, the home would take ${$$p(r.shareR)} of today’s take-home pay.`, `À ${$$p(v.renewRate / 100, 2)} au renouvellement, la maison prendrait ${$$p(r.shareR)} du salaire net d’aujourd’hui.`));
    const verdict = walk.length ? tr('Walk away', 'Passez votre tour') : tight.length ? tr('Tight', 'Serré') : tr('Comfortable', 'Confortable');
    const vcls = walk.length ? 'bad' : tight.length ? '' : 'good';
    const say = [];
    if (walk.length) say.push(tr(`Walk away at ${$$m(v.price)}, or change the plan. ${walk.length} rule${walk.length > 1 ? 's' : ''} fail${walk.length > 1 ? '' : 's'}.`, `Passez votre tour à ${$$m(v.price)}, ou changez le plan. ${walk.length} règle${walk.length > 1 ? 's' : ''} ne passe${walk.length > 1 ? 'nt' : ''} pas.`));
    else if (tight.length) say.push(tr(`You can buy it, but it is tight: ${tight.length} warning sign${tight.length > 1 ? 's' : ''}.`, `Vous pouvez l’acheter, mais c’est serré : ${tight.length} ${tight.length > 1 ? 'signaux' : 'signal'} d’alerte.`));
    else say.push(tr('You pass the stress test, keep a cushion after closing, and the payment stays manageable even at renewal.', 'Vous passez le test de résistance, gardez un coussin après la signature et le paiement reste gérable même au renouvellement.'));
    say.push(...walk, ...tight);
    say.push(tr(`The real monthly cost is ${$$m(r.monthly)}, not just the ${$$m(r.pmt)} mortgage payment.`, `Le vrai coût mensuel est de ${$$m(r.monthly)}, pas seulement le versement hypothécaire de ${$$m(r.pmt)}.`));
    say.push(maxComfy >= v.price ? tr(`You stay comfortable up to about ${$$m(Math.floor(maxComfy / 1000) * 1000)} with this down payment.`, `Vous restez à l’aise jusqu’à environ ${$$m(Math.floor(maxComfy / 1000) * 1000)} avec cette mise de fonds.`)
      : tr(`With this down payment and income, a comfortable price is about ${$$m(Math.floor(maxComfy / 1000) * 1000)}. The bank would allow up to about ${$$m(Math.floor(maxPass / 1000) * 1000)}.`, `Avec cette mise de fonds et ce revenu, un prix confortable est d’environ ${$$m(Math.floor(maxComfy / 1000) * 1000)}. La banque irait jusqu’à environ ${$$m(Math.floor(maxPass / 1000) * 1000)}.`));
    const warn = [];
    if (r.L.insured && v.amort > 30) warn.push(tr('Insured mortgages are capped at 30 years.', 'Les prêts assurés sont limités à 30 ans.'));
    else if (r.L.insured && v.amort > 25 && !v.first) warn.push(tr('Insured mortgages over 25 years are only for first-time buyers or new builds.', 'Les prêts assurés de plus de 25 ans sont réservés aux premiers acheteurs ou aux constructions neuves.'));
    if (r.L.insured) warn.push(tr(`Mortgage insurance of ${$$m(r.L.prem)} is added to the loan. The ${$$p(premTax(yr), yr >= 2027 ? 3 : 0)} Quebec tax on it, ${$$m(r.L.qst)}, is paid in cash at the notary.`, `L’assurance prêt hypothécaire de ${$$m(r.L.prem)} s’ajoute au prêt. La taxe du Québec de ${$$p(premTax(yr), yr >= 2027 ? 3 : 0)} sur cette prime, ${$$m(r.L.qst)}, se paie comptant chez le notaire.`));
    if (v.city === 'other' && !v.extra) warn.push(tr('A town can charge up to 3% above $500,000. Check your town’s rate.', 'Une ville peut demander jusqu’à 3 % au-delà de 500 000 $. Vérifiez le taux de votre ville.'));
    if (!r.L.insured && r.down >= v.price * .2) warn.push(tr('With 20% or more down, each lender sets its own limits. This page still uses 39% and 44% as a guide.', 'Avec 20 % ou plus de mise de fonds, chaque prêteur fixe ses limites. Cette page garde 39 % et 44 % comme repère.'));
    // 5-year table
    const tmo = Math.min(v.term, v.amort, 10) * 12, run = yearsRun(r.L.loan, v.rate, v.amort, tmo);
    let sumI = 0, sumP = 0, sumOther = 0;
    const rows = run.yrs.map((y, i) => {
      const g = Math.pow(1 + v.growth / 100, i), tax = (r.muni + r.school) * g, ins = (v.insurance + (v.heat + r.condo) * 12) * g, up = r.maint * 12 * g;
      const tot = run.pmt * 12 + tax + ins + up; sumI += y.int; sumP += y.prin; sumOther += tax + ins + up;
      return [String(i + 1), $$m(y.int), $$m(y.prin), $$m(tax), $$m(ins), $$m(up), $$m(tot), $$p(tot / 12 / v.takehome)];
    });
    const sunk = sumI + sumOther + (r.close - r.down);
    return {
      big: [[tr('Verdict', 'Verdict'), verdict, tr('by this tool’s rules', 'selon les règles de cet outil'), vcls], [tr('Real cost per month', 'Vrai coût par mois'), $$m(r.monthly), $$p(r.share) + tr(' of take-home', ' du salaire net')],
        [tr('Cash to close', 'Argent à la signature'), $$m(r.close), r.left >= 0 ? tr(`${$$m(r.left)} left after`, `${$$m(r.left)} restant`) : tr(`${$$m(-r.left)} short`, `${$$m(-r.left)} manquant`), r.left < 0 ? 'bad' : ''],
        [tr('Payment after renewal', 'Paiement après renouvellement'), $$m(r.rp), tr(`${r.rp >= r.pmt ? '+' : ''}${$$m(r.rp - r.pmt)} a month`, `${r.rp >= r.pmt ? '+' : ''}${$$m(r.rp - r.pmt)} par mois`), r.rp > r.pmt * 1.15 ? 'bad' : '']],
      say, warn,
      parts: [
        { h: tr('Cash you need at the notary', 'Argent nécessaire chez le notaire'), rows: [
          [tr('Down payment', 'Mise de fonds'), $$m(r.down)], [tr(`Welcome tax (${L3(v.city, tr)}, ${yr})`, `Taxe de bienvenue (${L3(v.city, tr)}, ${yr})`), $$m(r.wt)],
          [tr('Quebec tax on mortgage insurance', 'Taxe du Québec sur l’assurance prêt hypothécaire'), $$m(r.L.qst)], [tr('Notary', 'Notaire'), $$m(v.notary)], [tr('Inspection', 'Inspection'), $$m(v.inspect)],
          [tr('Moving', 'Déménagement'), $$m(v.moving)], [tr('Adjustments and first repairs', 'Ajustements et premières réparations'), $$m(v.other)], [tr('Total', 'Total'), $$m(r.close), 'tot'],
          ...(qcCr > 0 ? [[tr('Quebec gives back later (refundable credit)', 'Le Québec rembourse plus tard (crédit remboursable)'), '−' + $$m(qcCr)]] : [])
        ], note: tr('The town sends the welcome tax bill after the sale. First-time buyers can also claim about $1,169 federal, after the Quebec abatement, and $1,400 from Quebec in non-refundable credits, shared between buyers, on their tax return.', 'La ville envoie le compte de taxe de bienvenue après la vente. Les premiers acheteurs peuvent aussi réclamer environ 1 169 $ au fédéral, après l’abattement du Québec, et 1 400 $ au Québec en crédits non remboursables, à partager entre acheteurs, dans leur déclaration.') },
        { h: tr('Stress test', 'Test de résistance'), rows: [
          [tr('Loan with insurance', 'Prêt avec assurance'), $$m(r.L.loan)], [tr('Down payment share', 'Part de mise de fonds'), $$p(r.down / v.price)],
          [tr('Qualifying rate', 'Taux admissible'), $$p(r.st / 100, 2)], [tr('Payment at that rate', 'Paiement à ce taux'), $$m(r.qp)],
          [tr('Housing ratio (limit 39%)', 'Ratio de logement (limite 39 %)'), $$p(r.gds), r.gds > .39 ? 'bad' : ''], [tr('Total debt ratio (limit 44%)', 'Ratio d’endettement total (limite 44 %)'), $$p(r.tds), r.tds > .44 ? 'bad' : ''],
          [tr('Highest price that passes, with your savings', 'Prix maximal qui passe, avec votre épargne'), $$m(Math.floor(maxPass / 1000) * 1000)], [tr('Highest comfortable price', 'Prix maximal confortable'), $$m(Math.floor(maxComfy / 1000) * 1000), 'tot']
        ] },
        { h: tr('Where the money goes each month', 'Où va l’argent chaque mois'), bars: [
          [tr('Mortgage', 'Hypothèque'), r.pmt, $$m(r.pmt)], [tr('Municipal tax', 'Taxe municipale'), r.muni / 12, $$m(r.muni / 12)], [tr('School tax', 'Taxe scolaire'), r.school / 12, $$m(r.school / 12)],
          [tr('Insurance', 'Assurance'), v.insurance / 12, $$m(v.insurance / 12)], [tr('Heat and power', 'Chauffage et électricité'), v.heat, $$m(v.heat)],
          ...(r.condo ? [[tr('Condo fees', 'Frais de condo'), r.condo, $$m(r.condo)]] : []), [tr('Upkeep saved', 'Entretien à prévoir'), r.maint, $$m(r.maint)]
        ] },
        { h: tr(`The first ${rows.length} years`, `Les ${rows.length} premières années`), table: { head: [tr('Year', 'Année'), tr('Interest', 'Intérêts'), tr('Principal', 'Capital'), tr('Taxes', 'Taxes'), tr('Insurance, heat, fees', 'Assurance, chauffage, frais'), tr('Upkeep', 'Entretien'), tr('Total', 'Total'), tr('Of take-home', 'Du net')], rows },
          note: tr(`Over the term you pay down ${$$m(sumP)} of the loan. ${$$m(sunk)} is money you don’t get back: interest, taxes, insurance, upkeep and closing costs. Take-home pay is kept flat.`, `Sur le terme, vous remboursez ${$$m(sumP)} du prêt. ${$$m(sunk)} est de l’argent qui ne revient pas : intérêts, taxes, assurances, entretien et frais d’achat. Le salaire net reste fixe.`) },
        { h: tr('Renewal shock', 'Choc au renouvellement'), rows: [
          [tr(`Balance after ${v.term} years`, `Solde après ${v.term} ans`), $$m(r.balT)], [tr('Payment today', 'Paiement aujourd’hui'), $$m(r.pmt)],
          [tr(`Payment at ${$$p(v.renewRate / 100, 2)}`, `Paiement à ${$$p(v.renewRate / 100, 2)}`), $$m(r.rp)], [tr('Real monthly cost then', 'Vrai coût mensuel alors'), $$m(r.monthlyR)],
          [tr('Share of today’s take-home', 'Part du salaire net actuel'), $$p(r.shareR), r.shareR > .45 ? 'bad' : '']
        ] },
        { h: tr('What would change the verdict', 'Ce qui changerait le verdict'), list: [
          tr(`Price: about ${$$m(Math.floor(maxComfy / 1000) * 1000)} keeps every comfort rule.`, `Prix : environ ${$$m(Math.floor(maxComfy / 1000) * 1000)} respecte toutes les règles de confort.`),
          tr(`Each $10,000 off the price saves about ${$$m(payment(10000, v.rate, v.amort))} a month on the mortgage.`, `Chaque 10 000 $ de moins sur le prix fait économiser environ ${$$m(payment(10000, v.rate, v.amort))} par mois sur l’hypothèque.`),
          tr(`Paying off ${$$m(v.debts)} a month of other debts lowers the total debt ratio by ${$$n(v.debts * 1200 / Math.max(v.income, 1), 1)} percentage points.`, `Rembourser ${$$m(v.debts)} par mois d’autres dettes baisse le ratio d’endettement de ${$$n(v.debts * 1200 / Math.max(v.income, 1), 1)} points de pourcentage.`),
          tr('Comfort rules used here: housing at most 40% of take-home, at most 45% after renewal, and three months of costs kept in savings. They are guides, not bank rules.', 'Règles de confort utilisées : logement au plus 40 % du net, au plus 45 % après renouvellement, et trois mois de dépenses gardés en épargne. Ce sont des repères, pas des règles bancaires.')
        ] }
      ],
      out: { balance: r.L.loan }
    };
  },
  how: [
    ['Welcome tax: Montreal uses its own 2026 and 2027 brackets. Québec City: 0.5%, 1%, 1.5%, 2.5% above $500,000 and 3% above $750,000. Elsewhere: the provincial brackets, with your town’s rate above $500,000 if you enter one.', 'Taxe de bienvenue : Montréal utilise ses tranches 2026 et 2027. Ville de Québec : 0,5 %, 1 %, 1,5 %, 2,5 % au-delà de 500 000 $ et 3 % au-delà de 750 000 $. Ailleurs : les tranches provinciales, avec le taux de votre ville au-delà de 500 000 $ si vous l’entrez.'],
    ['Stress test: payment at the higher of 5.25% or your rate + 2%. Housing ratio = that payment + municipal and school tax + heat + half the condo fees, over gross income. Total ratio adds your other debts.', 'Test de résistance : paiement au plus élevé de 5,25 % ou votre taux + 2 %. Ratio de logement = ce paiement + taxes municipale et scolaire + chauffage + la moitié des frais de condo, divisé par le revenu brut. Le ratio total ajoute vos autres dettes.'],
    ['School tax estimate: 0.07899% of the value above $25,000 (2026-2027 rate). The price stands in for the standardized value.', 'Taxe scolaire estimée : 0,07899 % de la valeur au-delà de 25 000 $ (taux 2026-2027). Le prix remplace la valeur uniformisée.'],
    ['Payments use semi-annual compounding, like Canadian fixed mortgages. The renewal payment keeps the remaining amortization.', 'Les paiements utilisent la capitalisation semestrielle des prêts fixes canadiens. Le paiement au renouvellement garde l’amortissement restant.']
  ],
  src: [
    [['CMHC: calculating GDS and TDS', 'SCHL : calcul de l’ABD et de l’ATD'], 'https://www.cmhc-schl.gc.ca/en/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/calculating-gds-tds'],
    [['Québec: property transfer duties and the 3% cap', 'Québec : droits sur les mutations immobilières'], 'https://www.quebec.ca/gouvernement/gestion-municipale/finances-fiscalite-municipales/fiscalite/droits-mutations-immobilieres'],
    [['Ville de Québec: transfer duty rates', 'Ville de Québec : droits de mutation'], 'https://www.ville.quebec.qc.ca/citoyens/taxes_evaluation/droits_mutation_immobiliere.aspx'],
    [['Montreal: how transfer duties are calculated', 'Montréal : calcul des droits de mutation'], 'https://montreal.ca/en/articles/how-property-transfer-duties-are-calculated-9279'],
    [['School tax rate 2026-2027 (CSS des Hautes-Rivières)', 'Taux de taxe scolaire 2026-2027 (CSS des Hautes-Rivières)'], 'https://www.cssdhr.gouv.qc.ca/wp-content/uploads/2026/07/2026-07-02_Comm_Pres_Taxe_Scol.pdf'],
    [['Revenu Québec: homeownership credit (welcome tax refund)', 'Revenu Québec : crédit pour accès à la propriété'], 'https://www.revenuquebec.ca/fr/salle-de-presse/nouvelles-fiscales/details/2026-04-21/instauration-dun-credit-dimpot-remboursable-pour-acces-a-la-propriete/'],
    [['Revenu Québec: credit for the purchase of a home ($1,400)', 'Revenu Québec : crédit pour achat d’une habitation (1 400 $)'], 'https://www.revenuquebec.ca/fr/citoyens/credits-dimpot/credit-dimpot-pour-achat-dune-habitation/']
  ]
});
