{
const need = (p, v) => {
  const down = Math.max(p * v.downPct / 100, minDown(p, 1, true)), L = buyLoan(p, down, 1, true, v.amort, v.first, false, 2027), st = Math.max(5.25, v.rate + 2), q = payment(L.loan, st, v.amort), tax = (p * v.taxPct / 100 + schoolEst(p)) / 12, house = q + tax + v.heat + v.condo * .5;
  return { p, down, L, st, q, tax, house, inc: Math.max(house / .39, (house + v.debts) / .44) * 12, pay: payment(L.loan, v.rate, v.amort), tds: (house + v.debts) / .44 > house / .39 };
};
RT.add({
  id: 'incomeneed', next: ['afford', 'cmhcins', 'ready'],
  g: [{ t: ['The home', 'La propriété'], f: [
    { id: 'price', t: 'n', d: 500000, l: ['Price of the home ($)', 'Prix de la propriété ($)'] }, { id: 'downPct', t: 'n', d: 5, l: ['Down payment (%)', 'Mise de fonds (%)'], h: ['Raised to the legal minimum if it’s too low.', 'Ramenée au minimum légal si elle est trop basse.'] },
    { id: 'debts', t: 'n', d: 300, l: ['Car, loans and cards per month ($)', 'Auto, prêts et cartes par mois ($)'] }, { id: 'condo', t: 'n', d: 0, l: ['Condo fees per month ($)', 'Frais de condo par mois ($)'] }, { id: 'first', t: 'c', d: true, l: ['It’s my first home (30 years to pay)', 'C’est mon premier achat (30 ans pour payer)'] }] },
    { t: ['The bank’s test', 'Le test de la banque'], f: [{ id: 'rate', t: 'n', d: 4.29, l: ['Mortgage rate (%)', 'Taux hypothécaire (%)'] }, { id: 'taxPct', t: 'n', d: .67, l: ['City tax per year (% of price)', 'Taxe municipale par année (% du prix)'], h: ['An example. The listing shows the real bill.', 'Un exemple. L’annonce montre le vrai compte.'] }, { id: 'heat', t: 'n', d: 150, l: ['Heating and electricity per month ($)', 'Chauffage et électricité par mois ($)'] }] }],
  calc(v0, tr) {
    const v = { ...v0, amort: v0.first ? 30 : 25 }, r = need(v.price, v), k = x => $$m(Math.ceil(x / 1000) * 1000), P = [300000, 400000, 500000, 600000, 700000, 800000, 1000000], nod = need(v.price, { ...v, debts: 0 });
    const say = [tr(`You’d need a household income of about ${k(r.inc)} a year, before tax.`, `Il faudrait un revenu familial d’environ ${k(r.inc)} par année, avant impôt.`)];
    say.push(r.tds && v.debts > 0 ? tr(`Your other debts raise it. Without them, ${k(nod.inc)} would be enough.`, `Vos autres dettes font monter ce chiffre. Sans elles, ${k(nod.inc)} suffirait.`) : tr('That’s one income, or two added together.', 'C’est un seul revenu, ou deux additionnés.'));
    say.push(tr(`The bank tests you at ${RT.pct(r.st / 100, 2)}, not at your real rate of ${RT.pct(v.rate / 100, 2)}.`, `La banque vous teste à ${RT.pct(r.st / 100, 2)}, pas à votre vrai taux de ${RT.pct(v.rate / 100, 2)}.`));
    return { say, big: [[tr('Income needed', 'Revenu requis'), k(r.inc), tr('a year, before tax', 'par année, avant impôt')], [tr('Down payment', 'Mise de fonds'), $$m(r.down), $$p(r.down / v.price)], [tr('Real mortgage payment', 'Vrai versement hypothécaire'), $$m(r.pay), tr('a month', 'par mois')]],
      parts: [{ h: tr('Income needed at other prices', 'Revenu requis à d’autres prix'), table: { head: [tr('Price', 'Prix'), tr('Down payment', 'Mise de fonds'), tr('Income needed', 'Revenu requis'), tr('Payment', 'Versement')], rows: P.map(p => need(p, v)).map(x => [$$m(x.p), $$m(x.down), k(x.inc), $$m(x.pay)]) }, note: tr('With the same debts, fees and rate.', 'Avec les mêmes dettes, frais et taux.') },
        { h: tr('How the bank adds it up, per month', 'Comment la banque calcule, par mois'), rows: [[tr('Payment at the test rate', 'Versement au taux du test'), $$m(r.q)], [tr('City and school tax', 'Taxes municipale et scolaire'), $$m(r.tax)], [tr('Heating', 'Chauffage'), $$m(v.heat)], [tr('Half the condo fees', 'La moitié des frais de condo'), $$m(v.condo * .5)], [tr('Housing, at most 39% of income', 'Logement, au plus 39 % du revenu'), $$m(r.house), 'tot'], [tr('With your debts, at most 44%', 'Avec vos dettes, au plus 44 %'), $$m(r.house + v.debts), 'tot']] }],
      warn: [tr('Passing the bank’s test doesn’t mean the home is comfortable. Check your real monthly budget too.', 'Passer le test de la banque ne veut pas dire que la maison est confortable. Vérifiez aussi votre vrai budget mensuel.'), ...(!r.L.insured ? [tr('With 20% down, each lender sets its own limits. This page still uses 39% and 44% as a guide.', 'Avec 20 % de mise de fonds, chaque prêteur fixe ses limites. Cette page garde 39 % et 44 % comme repère.')] : [])] };
  },
  how: [['The bank’s test uses the higher of 5.25% or your rate plus 2 points. Housing can take 39% of your income before tax, and housing plus debts 44%.', 'Le test de la banque utilise le plus élevé de 5,25 % ou votre taux plus 2 points. Le logement peut prendre 39 % de votre revenu avant impôt, et le logement plus les dettes 44 %.'], ['The mortgage includes the insurance premium when the down payment is under 20%.', 'L’hypothèque comprend la prime d’assurance quand la mise de fonds est sous 20 %.']],
  src: [MKT.S.ratios, MKT.S.prem, MKT.S.rates]
});
}
