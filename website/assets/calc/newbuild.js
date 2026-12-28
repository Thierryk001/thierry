RT.add({
  id: 'newbuild', sec: ['New construction', 'Construction neuve'],
  name: ['New home tax and rebate calculator', 'Taxes et remboursements sur le neuf'],
  sub: ['GST and QST on a new home, the regular rebates, the first-time buyer GST rebate up to $50,000, the welcome tax and Quebec’s new refundable credit.', 'TPS et TVQ sur une maison neuve, les remboursements habituels, le remboursement de TPS pour premier acheteur jusqu’à 50 000 $, la taxe de bienvenue et le nouveau crédit remboursable du Québec.'],
  next: ['land', 'partners', 'renew'],
  g: [
    { t: ['The price', 'Le prix'], f: [
      { id: 'mode', t: 's', d: 'before', l: ['The price I have is', 'Le prix que j’ai est'], o: [['before', 'Before GST and QST', 'Avant TPS et TVQ'], ['incl', 'Taxes included, rebates credited', 'Taxes incluses, remboursements crédités']] },
      { id: 'price', t: 'n', d: 620000, st: 5000, p: 'price', l: ['Price ($)', 'Prix ($)'] },
      { id: 'city', t: 's', d: 'mtl', p: 'city', l: ['Welcome tax rates', 'Taux de la taxe de bienvenue'], o: [['mtl', 'City of Montreal', 'Ville de Montréal'], ['other', 'Standard Quebec rates', 'Taux standard du Québec']] }
    ] },
    { t: ['You', 'Vous'], f: [
      { id: 'pr', t: 'c', d: true, l: ['It will be my principal residence', 'Ce sera ma résidence principale'] },
      { id: 'first', t: 'c', d: true, l: ['First-time buyer (no home owned and lived in during this year or the last 4)', 'Premier acheteur (aucune propriété habitée cette année ni les 4 dernières)'] },
      { id: 'agree', t: 'c', d: true, l: ['Agreement signed after March 19, 2025 and before 2031', 'Contrat signé après le 19 mars 2025 et avant 2031'] },
      { id: 'buyers', t: 'n', d: 2, st: 1, l: ['Number of buyers', 'Nombre d’acheteurs'] }
    ] }
  ],
  calc(v, tr) {
    let p = v.price;
    if (v.mode === 'incl') p = solve(x => newHome(x, v).net, 0, v.price, v.price);
    const o = newHome(p, v);
    const wt = v.city === 'mtl' ? welcomeTax(p, 2027) : stdWelcome(p);
    const qcCr = v.first && v.pr ? qcRefund(wt, p) : 0;
    const credits = v.first && v.pr ? 1400 + 1400 : 0;
    const cash = o.net + wt - qcCr;
    const say = [tr(`On a ${$$m(p)} home, GST and QST add ${$$m(o.gst + o.qst)}. Rebates give back ${$$m(o.gR + o.rq)}, so the price with taxes is ${$$m(o.net)}.`, `Sur une maison de ${$$m(p)}, la TPS et la TVQ ajoutent ${$$m(o.gst + o.qst)}. Les remboursements redonnent ${$$m(o.gR + o.rq)}, donc le prix avec taxes est de ${$$m(o.net)}.`)];
    if (o.ft > o.rg) say.push(tr(`The first-time buyer GST rebate is worth ${$$m(o.ft)} here, much more than the regular ${$$m(o.rg)}. You get one or the other, not both.`, `Le remboursement de TPS pour premier acheteur vaut ${$$m(o.ft)} ici, bien plus que le remboursement habituel de ${$$m(o.rg)}. On obtient l’un ou l’autre, pas les deux.`));
    if (qcCr > 0) say.push(tr(`Quebec’s refundable homeownership credit gives back ${$$m(qcCr)} of the ${$$m(wt)} welcome tax.`, `Le crédit remboursable du Québec pour l’accès à la propriété rembourse ${$$m(qcCr)} des ${$$m(wt)} de taxe de bienvenue.`));
    const warn = [];
    if (v.first && p > 1000000 && p < 1500000) warn.push(tr(`Above $1,000,000 the first-time GST rebate shrinks in a straight line to zero at $1,500,000. Each extra $10,000 of price costs about ${$$m(500 + 10000 * 50000 / 500000)} more GST here.`, `Au-delà de 1 000 000 $, le remboursement de TPS pour premier acheteur baisse en ligne droite jusqu’à zéro à 1 500 000 $. Chaque tranche de 10 000 $ de plus coûte ici environ ${$$m(500 + 10000 * 50000 / 500000)} de TPS en plus.`));
    warn.push(tr('The QST rebate stops at $300,000, so most new homes in Montreal get none. On December 2, 2026, the premier promised a rebate of up to $45,000 on new homes. The rules aren’t published, so it isn’t counted here.', 'Le remboursement de TVQ s’arrête à 300 000 $, donc la plupart des maisons neuves à Montréal n’en ont pas. Le 2 décembre 2026, le premier ministre a promis un remboursement allant jusqu’à 45 000 $ sur le neuf. Les règles ne sont pas publiées; il n’est donc pas compté ici.'));
    if (v.mode === 'incl') warn.push(tr('Builders who quote “taxes included” usually credit the rebates to you and claim them. Read the contract to see who files the rebate forms.', 'Les constructeurs qui affichent « taxes incluses » vous créditent en général les remboursements et les réclament. Lisez le contrat pour savoir qui remplit les formulaires.'));
    const steps = [300000, 450000, 750000, 1000000, 1250000, 1500000].map(x => { const z = newHome(x, v); return [$$m(x), $$m(z.gR), $$m(z.rq), $$m(z.net)]; });
    return {
      big: [[tr('Price with taxes', 'Prix avec taxes'), $$m(o.net), tr('after rebates', 'après remboursements')], [tr('Rebates', 'Remboursements'), $$m(o.gR + o.rq), tr('GST ', 'TPS ') + $$m(o.gR) + ' · ' + tr('QST ', 'TVQ ') + $$m(o.rq), 'good'],
        [tr('Welcome tax', 'Taxe de bienvenue'), $$m(wt), qcCr ? tr('minus credit ', 'moins crédit ') + $$m(qcCr) : ''], [tr('Taxes and duty, net', 'Taxes et droits, net'), $$m(cash - p), tr('on top of the price', 'en plus du prix')]],
      say, warn,
      parts: [{ h: tr('Line by line', 'Ligne par ligne'), rows: [
        [tr('Price before taxes', 'Prix avant taxes'), $$m(p)], [tr('GST 5%', 'TPS 5 %'), $$m(o.gst)], [tr('QST 9.975%', 'TVQ 9,975 %'), $$m(o.qst)],
        [tr('Regular GST new housing rebate', 'Remboursement de TPS habituel'), '−' + $$m(o.rg)], [tr('First-time buyer GST rebate', 'Remboursement de TPS premier acheteur'), '−' + $$m(o.ft)],
        [tr('GST rebate you get (the higher one)', 'Remboursement de TPS obtenu (le plus élevé)'), '−' + $$m(o.gR)], [tr('QST new housing rebate', 'Remboursement de TVQ'), '−' + $$m(o.rq)],
        [tr('Price with taxes', 'Prix avec taxes'), $$m(o.net), 'tot'], [tr('Welcome tax', 'Taxe de bienvenue'), $$m(wt)], [tr('Quebec refundable credit', 'Crédit remboursable du Québec'), '−' + $$m(qcCr)],
        [tr('Federal and Quebec home buyers’ credits (non-refundable, shared)', 'Crédits fédéral et québécois d’achat d’une habitation (non remboursables, partagés)'), credits ? $$m(credits) : '−']
      ] }, { h: tr('Rebates at other prices', 'Remboursements à d’autres prix'), table: { head: [tr('Price', 'Prix'), tr('GST rebate', 'Remb. TPS'), tr('QST rebate', 'Remb. TVQ'), tr('With taxes', 'Avec taxes')], rows: steps } }],
    };
  },
  how: [
    ['Regular GST rebate: 36% of the GST, up to $6,300, reduced from $350,000 to zero at $450,000. QST rebate: 50% of the QST, up to $9,975, reduced from $200,000 to zero at $300,000.', 'Remboursement de TPS habituel : 36 % de la TPS, jusqu’à 6 300 $, réduit de 350 000 $ jusqu’à zéro à 450 000 $. Remboursement de TVQ : 50 % de la TVQ, jusqu’à 9 975 $, réduit de 200 000 $ jusqu’à zéro à 300 000 $.'],
    ['First-time buyer GST rebate: all the GST up to $50,000 at $1,000,000 or less, then in a straight line to zero at $1,500,000. It includes the regular GST rebate. Building must start after March 19, 2025 and before 2031 and be finished before 2036.', 'Remboursement de TPS pour premier acheteur : toute la TPS jusqu’à 50 000 $ à 1 000 000 $ ou moins, puis en ligne droite jusqu’à zéro à 1 500 000 $. Il inclut le remboursement habituel. La construction doit débuter après le 19 mars 2025 et avant 2031 et finir avant 2036.'],
    ['Welcome tax on the price before taxes, with Montreal’s 2027 brackets or the standard Quebec brackets. Quebec’s refundable credit (homes acquired after December 31, 2025): 100% of the first $5,000 of duty plus 25% of the next $3,500, reduced by 2.35% of the value over $750,000.', 'Taxe de bienvenue sur le prix avant taxes, avec les tranches 2027 de Montréal ou les tranches standard du Québec. Crédit remboursable du Québec (achats après le 31 décembre 2025) : 100 % des premiers 5 000 $ de droits plus 25 % des 3 500 $ suivants, réduit de 2,35 % de la valeur au-delà de 750 000 $.']
  ],
  src: [
    [['Premier of Quebec: opening speech, December 2, 2026', 'Premier ministre du Québec : discours inaugural du 2 décembre 2026'], 'https://www.quebec.ca/premier-ministre/actualites/detail/discours-inaugural-du-premier-ministre-du-quebec-paul-st-pierre-plamondon-73316'],
    [['Revenu Québec: GST and QST rebates for new housing', 'Revenu Québec : remboursements de TPS et TVQ pour habitation neuve'], 'https://www.revenuquebec.ca/en/citizens/consumption-taxes/consumption-tax-rebates/owners-of-new-or-substantially-renovated-housing/'],
    [['Revenu Québec: first-time buyers’ GST rebate', 'Revenu Québec : remboursement de TPS premier acheteur'], 'https://www.revenuquebec.ca/en/citizens/consumption-taxes/consumption-tax-rebates/owners-of-new-or-substantially-renovated-housing/first-time-home-buyers-gst-rebate/'],
    [['Revenu Québec news, March 16, 2026', 'Nouvelle de Revenu Québec, 16 mars 2026'], 'https://www.revenuquebec.ca/en/press-room/tax-news/details/2026-03-16/first-time-home-buyers-gst-rebate-on-new-or-substantially-renovated-homes/'],
    [['MNP: Quebec refundable credit for access to homeownership', 'MNP : crédit remboursable du Québec pour l’accès à la propriété'], 'https://www.mnp.ca/en/insights/directory/quebec-introduces-a-new-refundable-tax-credit-for-access-to-homeownership']
  ]
});
