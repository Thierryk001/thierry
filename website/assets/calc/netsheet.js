{
const FEE = 1.14975;                      // GST and QST on the broker fee and the certificate
const HOLD = { fed: .25, qc: .12 };       // kept by the notary when the seller lives outside Canada (OACIQ)
const day = s => { const [y, m, d] = (s || '').split('-').map(Number); return y ? new Date(y, m - 1, d) : null; }, gap = (a, b) => Math.round((b - a) / 86400000);
function pen(v) {
  if (v.mType === 'none' || v.mType === 'open' || v.bal <= 0) return { p: 0, three: 0, ird: 0 };
  const three = v.bal * v.mRate / 100 / 4;
  if (v.mType === 'variable') return { p: three, three, ird: 0 };
  const ird = v.bal * Math.max(0, v.postSign - v.postNow) / 100 * v.termLeft / 12;
  return { p: Math.max(three, ird), three, ird };
}
function back(v) {
  const d = day(v.saleDate); if (!d) return { muni: 0, school: 0 };
  const y = d.getFullYear(), a = new Date(y, 0, 1), b = new Date(y + 1, 0, 1), s = d.getMonth() >= 6 ? new Date(y, 6, 1) : new Date(y - 1, 6, 1), e = new Date(s.getFullYear() + 1, 6, 1);
  return { muni: v.muniPaid ? v.muniTax * gap(d, b) / gap(a, b) : 0, school: v.schoolPaid ? v.schoolTax * gap(d, e) / gap(s, e) : 0 };
}
function at(price, v) {
  const o = { price, bal: v.mType === 'none' ? 0 : v.bal }; o.comm = price * v.comm / 100 * FEE;
  const P = pen(v); o.pen = P.p; o.three = P.three; o.ird = P.ird; o.cert = v.newCert ? v.certCost * FEE : 0;
  const r = back(v); o.rM = r.muni; o.rS = r.school;
  o.fixed = v.credit + o.bal + o.pen + v.heloc + v.discharge + o.cert + v.other + v.condoOwed - r.muni - r.school;
  o.cash = price - o.comm - o.fixed;
  o.gain = Math.max(0, price - v.credit - o.comm - o.cert - v.discharge - v.acb - v.improve);
  o.flip = v.short && !v.life; let ex = 0;
  if (!o.flip) { if (v.res === 'all') ex = o.gain; else if (v.res === 'part' && v.yrsOwned > 0) ex = o.gain * Math.min(1, (v.yrsPR + 1) / v.yrsOwned); }
  o.ex = ex; o.taxable = (o.gain - ex) * (o.flip ? 1 : .5);
  o.tax = TX.extra(TX.basic(v.sal), o.flip ? { ord: o.taxable, other: o.taxable } : { cg: o.taxable, other: o.taxable }).total;
  o.after = o.cash - o.tax; o.hold = v.nonres ? (HOLD.fed + HOLD.qc) * Math.max(0, price - v.acb) : 0;
  return o;
}
const fx = v => v.mType === 'fixed', mt = v => v.mType !== 'none';
RT.add({
  id: 'netsheet', next: ['gain', 'renew', 'holdsell'],
  g: [
    { t: ['The sale', 'La vente'], f: [
      { id: 'price', t: 'n', d: 625000, l: ['Sale price ($)', 'Prix de vente ($)'] }, { id: 'comm', t: 'n', d: 4, l: ['Broker fee (%)', 'Rétribution du courtier (%)'], h: ['You negotiate it with the agency. Type 0 if you sell on your own. GST and QST are added.', 'Elle se négocie avec l’agence. Mettez 0 si vous vendez seul. La TPS et la TVQ s’ajoutent.'] },
      { id: 'saleDate', t: 'd', d: '2027-04-30', l: ['Date at the notary', 'Date chez le notaire'] }, { id: 'credit', t: 'n', d: 0, l: ['Credit to the buyer ($)', 'Crédit à l’acheteur ($)'], h: ['Money off after the inspection, for example.', 'Un rabais après l’inspection, par exemple.'] },
      { id: 'target', t: 'n', d: 0, l: ['Amount you want to keep ($)', 'Montant que vous voulez garder ($)'], h: ['Optional. Shows the price you would need.', 'Facultatif. Montre le prix qu’il faudrait.'] }] },
    { t: ['Your mortgage', 'Votre hypothèque'], f: [
      { id: 'mType', t: 's', d: 'fixed', l: ['Type of mortgage', 'Type d’hypothèque'], o: [['fixed', 'Closed, fixed rate', 'Fermée, taux fixe'], ['variable', 'Closed, variable rate', 'Fermée, taux variable'], ['open', 'Open, or moving to my next home', 'Ouverte, ou transférée à ma prochaine propriété'], ['none', 'No mortgage', 'Aucune hypothèque']] },
      { id: 'bal', t: 'n', d: 318000, sh: mt, l: ['Mortgage left on the sale date ($)', 'Solde de l’hypothèque à la vente ($)'] }, { id: 'mRate', t: 'n', d: 4.29, sh: mt, l: ['Your rate (%)', 'Votre taux (%)'] },
      { id: 'termLeft', t: 'n', d: 30, sh: fx, l: ['Months left in your term', 'Mois restants au terme'] }, { id: 'postSign', t: 'n', d: 6.19, sh: fx, l: ['Posted rate when you signed (%)', 'Taux affiché à la signature (%)'], h: ['Your rate plus the discount you got.', 'Votre taux plus le rabais obtenu.'] },
      { id: 'postNow', t: 'n', d: 5.49, sh: fx, l: ['Posted rate today for the time left (%)', 'Taux affiché aujourd’hui pour le temps restant (%)'] }, { id: 'heloc', t: 'n', d: 0, l: ['Home equity line to repay ($)', 'Marge hypothécaire à rembourser ($)'] }] },
    { t: ['Other costs and refunds', 'Autres frais et remboursements'], f: [
      { id: 'discharge', t: 'n', d: 900, l: ['Notary, to cancel the mortgage ($)', 'Notaire, pour la quittance ($)'], h: ['Ask your notary for a price.', 'Demandez le prix à votre notaire.'] }, { id: 'certCost', t: 'n', d: 1630, sh: v => v.newCert, l: ['Certificate of location, before tax ($)', 'Certificat de localisation, avant taxes ($)'] },
      { id: 'other', t: 'n', d: 3500, l: ['Moving, staging, repairs ($)', 'Déménagement, mise en valeur, réparations ($)'] }, { id: 'condoOwed', t: 'n', d: 0, l: ['Condo fees or assessments owed ($)', 'Frais ou cotisations de condo dus ($)'] },
      { id: 'muniTax', t: 'n', d: 4200, l: ['Municipal tax for the year ($)', 'Taxes municipales de l’année ($)'] }, { id: 'schoolTax', t: 'n', d: 420, l: ['School tax for the year ($)', 'Taxe scolaire de l’année ($)'] },
      { id: 'newCert', t: 'c', d: true, l: ['A new certificate of location is needed', 'Un nouveau certificat de localisation est nécessaire'] }, { id: 'muniPaid', t: 'c', d: true, l: ['Municipal tax is already paid for the whole year', 'Les taxes municipales sont déjà payées pour l’année'] }, { id: 'schoolPaid', t: 'c', d: true, l: ['School tax is already paid for the school year', 'La taxe scolaire est déjà payée pour l’année scolaire'] }] },
    { t: ['Tax on the profit', 'L’impôt sur le profit'], f: [
      { id: 'res', t: 's', d: 'all', l: ['Was it your home the whole time?', 'Était-ce votre résidence tout le temps?'], o: [['all', 'Yes, every year', 'Oui, chaque année'], ['part', 'Part of the time', 'Une partie du temps'], ['no', 'No, a rental or second home', 'Non, un locatif ou une deuxième propriété']] },
      { id: 'acb', t: 'n', d: 452000, l: ['What you paid, with purchase costs ($)', 'Ce que vous avez payé, avec les frais d’achat ($)'] }, { id: 'improve', t: 'n', d: 25000, l: ['Major improvements ($)', 'Améliorations majeures ($)'], h: ['Not normal repairs.', 'Pas les réparations normales.'] },
      { id: 'yrsOwned', t: 'n', d: 6, sh: v => v.res === 'part', l: ['Calendar years you owned it', 'Années civiles de possession'] }, { id: 'yrsPR', t: 'n', d: 3, sh: v => v.res === 'part', l: ['Years it was your main home', 'Années comme résidence principale'] }, SALF,
      { id: 'short', t: 'c', d: false, l: ['I owned it less than 365 days', 'Je l’ai eue moins de 365 jours'] }, { id: 'life', t: 'c', d: false, sh: v => v.short, l: ['A life event is making me sell (death, separation, job, illness)', 'Un événement de vie me fait vendre (décès, séparation, emploi, maladie)'] }, { id: 'nonres', t: 'c', d: false, l: ['The seller lives outside Canada', 'Le vendeur habite hors du Canada'] }] }
  ],
  calc(v, tr) {
    const o = at(v.price, v), k = 1 - v.comm / 100 * FEE, need = v.target > 0 && k > 0 ? (v.target + o.fixed) / k : 0, M = x => (x > .5 ? '−' : '') + $$m(x), w = [];
    if (fx(v) && o.ird > o.three) w.push(tr('Your lender will likely charge the rate difference, which is more than three months of interest. Ask if you can move the mortgage to your next home.', 'Votre prêteur demandera probablement le différentiel de taux, plus élevé que trois mois d’intérêts. Demandez si vous pouvez transférer l’hypothèque à votre prochaine propriété.'));
    if (o.flip) w.push(tr('Owned under 365 days with no life event: the whole profit is taxed, even on your own home.', 'Moins de 365 jours de possession sans événement de vie : tout le profit est imposé, même sur votre résidence.'));
    if (v.nonres) w.push(tr(`For a seller outside Canada, the notary keeps part of the money until the tax certificates arrive: 25% for Canada and about 12% for Quebec, on the price minus what was paid. Here, about ${$$m(o.hold)}.`, `Pour un vendeur hors du Canada, le notaire garde une partie de l’argent jusqu’à l’arrivée des certificats fiscaux : 25 % pour le Canada et environ 12 % pour le Québec, sur le prix moins le coût d’achat. Ici, environ ${$$m(o.hold)}.`));
    if (v.res !== 'all' && !o.flip) w.push(tr('A couple can choose only one main home per year. Check with an accountant before you count on the exemption.', 'Un couple ne peut choisir qu’une seule résidence principale par année. Vérifiez avec un comptable avant de compter sur l’exemption.'));
    w.push(tr('Report the sale of your home on both tax returns, even with no tax to pay.', 'Déclarez la vente de votre résidence dans vos deux déclarations, même sans impôt à payer.'), tr('The lender’s payout letter and the notary’s statement have the final numbers.', 'La lettre du prêteur et le relevé du notaire contiennent les montants finaux.'));
    const list = [[tr('Sale price', 'Prix de vente'), $$m(v.price)], [tr('Broker fee with taxes', 'Rétribution du courtier avec taxes'), M(o.comm)]], add = (a, x) => { if (x > .5) list.push([a, M(x)]); };
    add(tr('Credit to the buyer', 'Crédit à l’acheteur'), v.credit); add(tr('Mortgage paid off', 'Hypothèque remboursée'), o.bal); add(tr('Mortgage penalty', 'Pénalité hypothécaire'), o.pen); add(tr('Home equity line', 'Marge hypothécaire'), v.heloc); add(tr('Notary, to cancel the mortgage', 'Notaire, pour la quittance'), v.discharge); add(tr('Certificate of location with taxes', 'Certificat de localisation avec taxes'), o.cert); add(tr('Moving, staging, repairs', 'Déménagement, mise en valeur, réparations'), v.other); add(tr('Condo amounts owed', 'Montants de condo dus'), v.condoOwed);
    if (o.rM > .5) list.push([tr('Municipal tax back from the buyer', 'Taxes municipales remises par l’acheteur'), '+' + $$m(o.rM)]); if (o.rS > .5) list.push([tr('School tax back from the buyer', 'Taxe scolaire remise par l’acheteur'), '+' + $$m(o.rS)]);
    list.push([tr('Left before tax', 'Reste avant impôt'), $$m(o.cash), 'tot'], [tr('Tax on the profit', 'Impôt sur le profit'), M(o.tax)], [tr('You keep', 'Il vous reste'), $$m(o.after), 'tot']);
    return {
      say: [o.after >= 0 ? tr(`You would keep about ${$$m(o.after)} from the sale.`, `Il vous resterait environ ${$$m(o.after)} de la vente.`) : tr(`You would have to bring about ${$$m(-o.after)}. The costs are higher than the price.`, `Vous devriez ajouter environ ${$$m(-o.after)}. Les coûts dépassent le prix.`),
        o.tax > .5 ? tr(`About ${$$m(o.tax)} of tax on the profit is already taken off.`, `Environ ${$$m(o.tax)} d’impôt sur le profit est déjà enlevé.`) : o.gain > .5 ? tr('No tax on the profit, since it was your home.', 'Aucun impôt sur le profit, puisque c’était votre résidence.') : tr('There is no profit to tax here.', 'Il n’y a pas de profit à imposer ici.'),
        ...(o.pen > .5 ? [tr(`Breaking the mortgage would cost about ${$$m(o.pen)}. Ask your lender for the exact amount.`, `Briser l’hypothèque coûterait environ ${$$m(o.pen)}. Demandez le montant exact à votre prêteur.`)] : []),
        ...(need > 0 ? [tr(`To keep ${$$m(v.target)} before tax, the price would have to be about ${$$m(need)}.`, `Pour garder ${$$m(v.target)} avant impôt, il faudrait un prix d’environ ${$$m(need)}.`)] : [])],
      big: [[tr('You keep', 'Il vous reste'), $$m(o.after), v.price > 0 ? $$p(o.after / v.price) + tr(' of the price', ' du prix') : '', o.after >= 0 ? 'good' : 'bad'], [tr('Broker fee with taxes', 'Courtier, avec taxes'), $$m(o.comm), ''], [tr('Paid to your lender', 'Remis à votre prêteur'), $$m(o.bal + o.pen + v.heloc), tr('mortgage and penalty', 'hypothèque et pénalité')]],
      parts: [{ h: tr('From price to pocket', 'Du prix à votre poche'), rows: list },
        { h: tr('If the price changes', 'Si le prix change'), table: { me: 2, head: [tr('Price', 'Prix'), tr('Broker fee', 'Courtier'), tr('You keep', 'Il vous reste')], rows: [-.05, -.025, 0, .025, .05].map(s => { const x = at(Math.round(v.price * (1 + s) / 1000) * 1000, v); return [$$m(x.price), $$m(x.comm), $$m(x.after)]; }) } },
        { h: tr('How the tax is worked out', 'Comment l’impôt est calculé'), rows: [[tr('Profit', 'Profit'), $$m(o.gain)], [tr('Tax-free part', 'Partie exemptée'), M(o.ex)], [o.flip ? tr('Taxable, all of it', 'Imposable, au complet') : tr('Taxable half', 'Moitié imposable'), $$m(o.taxable)], [tr('Tax', 'Impôt'), $$m(o.tax), 'tot']] }],
      warn: w
    };
  },
  how: [
    ['Broker fee = price × your percentage, plus GST and QST. Penalty: three months of interest, or for a fixed rate the rate difference on the time left if it is higher. Lenders calculate it in different ways.', 'Rétribution = prix × votre pourcentage, plus TPS et TVQ. Pénalité : trois mois d’intérêts, ou pour un taux fixe le différentiel de taux sur le temps restant s’il est plus élevé. Les prêteurs la calculent de façons différentes.'],
    ['Taxes paid ahead: the buyer gives you back the days after the notary date. The school year runs from July 1 to June 30.', 'Taxes payées d’avance : l’acheteur vous remet les jours après la date chez le notaire. L’année scolaire va du 1er juillet au 30 juin.'],
    ['Profit = price − credit − broker, notary and certificate − what you paid − improvements. Moving, staging and small repairs are paid from your pocket but don’t lower the taxable profit here.', 'Profit = prix − crédit − courtier, notaire et certificat − ce que vous avez payé − améliorations. Le déménagement, la mise en valeur et les petites réparations sortent de votre poche, mais ne réduisent pas le profit imposable ici.'], TXHOW],
  src: [[['AMF: penalties for breaking your mortgage', 'AMF : pénalités pour briser votre hypothèque (en anglais)'], 'https://lautorite.qc.ca/en/general-public/personal-finances/mortgages/penalties-for-breaking-your-mortgage'], [['OAGQ: suggested land surveyor fees for 2026', 'OAGQ : tarifs suggérés 2026 des arpenteurs-géomètres'], 'https://oagq.qc.ca/wp-content/uploads/2026/01/guide-des-tarifs-suggeres-2026.pdf'], TSRC.folio, TSRC.flip, [['OACIQ: sale by a non-resident of Canada', 'OACIQ : vente par un non-résident du Canada (en anglais)'], 'https://www.oaciq.com/en/pages/income-tax-on-the-sale-by-a-non-resident-of-canada'], TSRC.rates]
});
}
