{
const FEE = 1.14975;
function own(h) {
  const L = buyLoan(h.price, Math.min(h.down, h.price), 1, true, h.amort, h.first, false, h.year), r = h.type === 'v' ? h.rate / 1200 : monthlyRate(h.rate), n = h.amort * 12;
  const pay = L.loan > 0 ? (r === 0 ? L.loan / n : L.loan * r / (1 - Math.pow(1 + r, -n))) : 0;
  const wt = wtCity(h.price, h.city, h.year, 0), ref = h.first ? qcRefund(wt, h.price) : 0, buy = wt - ref + L.qst + h.notary;
  let bal = L.loan, int = 0, prin = 0, paid = 0, cost = 0; const rows = [];
  const snap = y => {
    const v = h.price * Math.pow(1 + h.growth / 100, y), comm = v * h.comm / 100 * FEE; let pen = 0, left = 0;
    if (h.term > 0 && bal > 1 && y > 0) { const T = Math.round(h.term * 12), into = (y * 12) % T; if (into) { left = T - into; const three = bal * r * 3; pen = h.type === 'v' ? three : Math.max(three, h.cmp > 0 ? bal * Math.max(0, h.rate - h.cmp) / 100 * left / 12 : 0); } }
    const cash = v - bal - comm - h.sellother - pen, putIn = Math.min(h.down, h.price) + buy + paid + cost;
    rows.push({ y, v, bal, comm, pen, left, cost, cash, putIn, net: cash - putIn, int, prin });
  };
  snap(0);
  for (let y = 1; y <= h.years; y++) {
    cost += h.costs * Math.pow(1 + h.infl / 100, y - 1);
    for (let m = 0; m < 12; m++) if (bal > .005) { const i = bal * r, p = Math.min(pay - i, bal); bal -= p; int += i; prin += p; paid += i + p; }
    snap(y);
  }
  return { L, pay, wt, ref, buy, rows, last: rows[rows.length - 1] };
}
RT.add({
  id: 'buysell', next: ['netsheet', 'rentbuy', 'afford'],
  g: [
    { t: ['The home', 'La propriété'], f: [
      { id: 'price', t: 'n', d: 500000, l: ['Purchase price ($)', 'Prix d’achat ($)'] }, { id: 'down', t: 'n', d: 50000, l: ['Down payment ($)', 'Mise de fonds ($)'] },
      { id: 'years', t: 'n', d: 5, l: ['Years before you sell', 'Années avant de vendre'] }, { id: 'growth', t: 'n', d: 3, min: -30, l: ['Yearly change in value (%)', 'Variation annuelle de la valeur (%)'], h: ['Your own guess. It can be 0 or negative.', 'Votre propre hypothèse. Peut être 0 ou négative.'] },
      { id: 'costs', t: 'n', d: 11500, l: ['Yearly costs ($)', 'Frais annuels ($)'], h: ['City and school tax, insurance, condo fees and upkeep together.', 'Taxes municipales et scolaire, assurance, frais de condo et entretien ensemble.'] },
      { id: 'city', t: 's', d: 'mtl', l: ['Where', 'Où'], o: CITY3 }, { id: 'first', t: 'c', d: true, l: ['It’s my first home', 'C’est ma première propriété'] }] },
    { t: ['The mortgage', 'L’hypothèque'], f: [
      { id: 'rate', t: 'n', d: 4.5, l: ['Rate (%)', 'Taux (%)'] }, { id: 'type', t: 's', d: 'f', l: ['Type of rate', 'Type de taux'], o: [['f', 'Fixed', 'Fixe'], ['v', 'Variable', 'Variable']] }, { id: 'amort', t: 'n', d: 25, l: ['Years to pay it all', 'Années pour tout rembourser'] },
      { id: 'term', t: 'n', d: 5, l: ['Term (years)', 'Terme (années)'], h: ['Selling before the end of a term means a penalty.', 'Vendre avant la fin d’un terme entraîne une pénalité.'] }, { id: 'cmp', t: 'n', d: 0, sh: v => v.type === 'f', l: ['Lender’s rate for the time left (%)', 'Taux du prêteur pour le temps restant (%)'], h: ['Leave 0 to count three months of interest.', 'Laissez 0 pour compter trois mois d’intérêts.'] }] },
    { t: ['Costs to buy and sell', 'Frais d’achat et de vente'], f: [
      { id: 'notary', t: 'n', d: 3200, l: ['Notary, inspection and other buying fees ($)', 'Notaire, inspection et autres frais d’achat ($)'] }, { id: 'comm', t: 'n', d: 4, l: ['Broker fee when you sell (%)', 'Rétribution du courtier à la vente (%)'], h: ['GST and QST are added. Type 0 if you sell on your own.', 'TPS et TVQ ajoutées. Mettez 0 si vous vendez seul.'] },
      { id: 'sellother', t: 'n', d: 4000, l: ['Other costs to sell ($)', 'Autres frais de vente ($)'], h: ['Certificate of location, notary, moving.', 'Certificat de localisation, notaire, déménagement.'] }, { id: 'infl', t: 'n', d: 3, l: ['Yearly rise in your costs (%)', 'Hausse annuelle de vos frais (%)'] }] },
    { t: ['And then a second home', 'Puis une deuxième propriété'], f: [
      { id: 'two', t: 'c', d: false, l: ['Use the cash from the sale to buy a second home', 'Utiliser l’argent de la vente pour acheter une deuxième propriété'] }, { id: 'price2', t: 'n', d: 700000, sh: v => v.two, l: ['Price of the second home ($)', 'Prix de la deuxième propriété ($)'] }, { id: 'extra', t: 'n', d: 0, sh: v => v.two, l: ['Savings you add ($)', 'Épargne que vous ajoutez ($)'] }, { id: 'years2', t: 'n', d: 5, sh: v => v.two, l: ['Years in the second home', 'Années dans la deuxième propriété'] }] }
  ],
  calc(v, tr) {
    const yr = x => Math.max(1, Math.min(40, Math.round(x))), base = { ...v, years: yr(v.years), amort: Math.max(1, v.amort), year: 2027 };
    const a = own(base), l = a.last, w = [], md = minDown(v.price, 1, true);
    let b = null, net = l.net, N = base.years;
    if (v.two) { b = own({ ...base, price: v.price2, down: Math.max(0, l.cash) + v.extra, first: false, years: yr(v.years2), costs: v.price > 0 ? v.costs * v.price2 / v.price : v.costs }); net += b.last.net; N += yr(v.years2); }
    if (v.down < md - 1) w.push(tr(`The smallest down payment allowed at this price is ${$$m(md)}.`, `La plus petite mise de fonds permise à ce prix est de ${$$m(md)}.`));
    if (a.L.insured && v.amort > 30) w.push(tr('With mortgage insurance, the longest mortgage is 30 years.', 'Avec l’assurance prêt hypothécaire, la plus longue hypothèque est de 30 ans.'));
    if (b) { const m2 = minDown(v.price2, 1, true), d2 = Math.max(0, l.cash) + v.extra; if (d2 < m2 - 1) w.push(tr(`The cash from the sale and your savings, ${$$m(d2)}, are under the ${$$m(m2)} needed for the second home.`, `L’argent de la vente et votre épargne, ${$$m(d2)}, sont sous les ${$$m(m2)} exigés pour la deuxième propriété.`)); }
    w.push(tr('The rate stays the same for every year here. In real life it can change at each renewal.', 'Le taux reste le même chaque année ici. En réalité, il peut changer à chaque renouvellement.'), tr('Compare the monthly cost with a rent for a similar home. That is what tells you if buying was worth it.', 'Comparez le coût mensuel avec le loyer d’un logement semblable. C’est ce qui vous dit si acheter en valait la peine.'));
    const per = -net / (12 * N), even = a.rows.find(x => x.y > 0 && x.cash >= Math.min(v.down, v.price) + a.buy);
    const tab = (r, h) => ({ h, rows: [[tr('Down payment', 'Mise de fonds'), $$m(r.rows[0].putIn - r.buy)], [tr('Welcome tax, after any refund', 'Taxe de bienvenue, après remboursement'), $$m(r.wt - r.ref)], ...(r.L.prem > 0 ? [[tr('Mortgage insurance, added to the loan', 'Assurance prêt, ajoutée à l’hypothèque'), $$m(r.L.prem)], [tr('Quebec tax on it, paid in cash', 'Taxe du Québec dessus, payée comptant'), $$m(r.L.qst)]] : []), [tr('Monthly payment', 'Versement mensuel'), $$m(r.pay)], [tr('Interest paid', 'Intérêts payés'), $$m(r.last.int)], [tr('Mortgage paid back', 'Hypothèque remboursée'), $$m(r.last.prin)], [tr('Yearly costs, all years', 'Frais annuels, toutes les années'), $$m(r.last.cost)], [tr('All the money you put in', 'Tout l’argent mis'), $$m(r.last.putIn), 'tot'],
      [tr('Sale price', 'Prix de vente'), $$m(r.last.v)], [tr('Mortgage left', 'Hypothèque restante'), '−' + $$m(r.last.bal)], [tr('Broker fee with taxes', 'Courtier avec taxes'), '−' + $$m(r.last.comm)], [tr('Other costs to sell', 'Autres frais de vente'), '−' + $$m(v.sellother)], ...(r.last.pen > 0 ? [[tr(`Penalty, ${r.last.left} months before the end of the term`, `Pénalité, ${r.last.left} mois avant la fin du terme`), '−' + $$m(r.last.pen)]] : []), [tr('Cash in your hands', 'Argent dans vos mains'), $$m(r.last.cash), 'tot'], [tr('Result', 'Résultat'), $$m(r.last.net), 'tot']] });
    return {
      say: [net < 0 ? tr(`Living there for ${N} years would really cost you about ${$$m(per)} a month.`, `Y vivre pendant ${N} ans vous coûterait vraiment environ ${$$m(per)} par mois.`) : tr(`After ${N} years you would come out ${$$m(net)} ahead, and you lived there for free.`, `Après ${N} ans, vous auriez ${$$m(net)} de plus, et vous y auriez vécu gratuitement.`),
        tr(`You would put in ${$$m(l.putIn)} and leave with ${$$m(l.cash)} in cash${b ? ' from the first home' : ''}.`, `Vous auriez mis ${$$m(l.putIn)} et vous partiriez avec ${$$m(l.cash)} comptant${b ? ' de la première propriété' : ''}.`),
        even ? tr(`If you sold after ${even.y} ${even.y > 1 ? 'years' : 'year'}, you would already get back your down payment and buying costs.`, `Si vous vendiez après ${even.y} an${even.y > 1 ? 's' : ''}, vous récupéreriez déjà votre mise de fonds et vos frais d’achat.`) : tr(`Within ${base.years} years, a sale would not give back your down payment and buying costs.`, `En ${base.years} ans, une vente ne vous redonnerait pas votre mise de fonds et vos frais d’achat.`)],
      big: [[tr('Real cost per month', 'Vrai coût par mois'), $$m(Math.max(0, per)), tr('everything counted', 'tout compris')], [tr('Cash after the sale', 'Argent après la vente'), $$m(b ? b.last.cash : l.cash), b ? tr('second home', 'deuxième propriété') : '', 'good'], [tr('Sale price', 'Prix de vente'), $$m(b ? b.last.v : l.v), '']],
      parts: [{ h: tr('If you sold each year', 'Si vous vendiez chaque année'), table: { me: a.rows.length - 2, head: [tr('Year', 'Année'), tr('Value', 'Valeur'), tr('Mortgage left', 'Hypothèque restante'), tr('Cash after the sale', 'Argent après la vente'), tr('Real cost per month', 'Vrai coût par mois')], rows: a.rows.slice(1).map(x => [String(x.y), $$m(x.v), $$m(x.bal), $$m(x.cash), $$m(-x.net / (12 * x.y))]) } }, tab(a, b ? tr('First home', 'Première propriété') : tr('Every dollar', 'Chaque dollar')), ...(b ? [tab(b, tr('Second home', 'Deuxième propriété'))] : [])],
      warn: w
    };
  },
  how: [['Real cost = every dollar you put in (down payment, buying costs, payments, taxes, upkeep) minus the cash left after you sell. Divided by the months you lived there.', 'Vrai coût = chaque dollar mis (mise de fonds, frais d’achat, versements, taxes, entretien) moins l’argent restant après la vente. Divisé par les mois où vous y avez vécu.'], ['Uses the 2027 welcome tax, the CMHC insurance premium under 20% down, and the 2027 Quebec tax of 9.975% on that premium. Fixed rates are compounded twice a year, variable rates each month.', 'Utilise la taxe de bienvenue de 2027, la prime de la SCHL sous 20 % de mise de fonds et la taxe du Québec de 9,975 % sur cette prime en 2027. Les taux fixes sont composés deux fois par année, les taux variables chaque mois.'], ['The second home uses the same rate, growth and fees, and yearly costs in proportion to its price.', 'La deuxième propriété utilise le même taux, la même croissance et les mêmes frais, avec des frais annuels en proportion de son prix.']],
  src: [[['City of Montreal: transfer duties', 'Ville de Montréal : droits de mutation'], 'https://montreal.ca/en/articles/how-property-transfer-duties-are-calculated-9279'], [['CMHC: mortgage insurance premiums', 'SCHL : primes d’assurance prêt hypothécaire'], 'https://www.cmhc-schl.gc.ca/en/finance-and-investing/mortgage-loan-insurance/mortgage-loan-insurance-homeownership-programs/premium-information-for-homeowner-and-small-rental-loans'], [['AMF: penalties for breaking your mortgage', 'AMF : pénalités pour briser votre hypothèque (en anglais)'], 'https://lautorite.qc.ca/en/general-public/personal-finances/mortgages/penalties-for-breaking-your-mortgage']]
});
}
