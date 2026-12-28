RT.add({
  id: 'welcome',
  next: ['afford', 'downplan', 'newbuild'],
  g: [
    { t: ['The home', 'La propriété'], f: [
      { id: 'price', t: 'n', d: 600000, l: ['Purchase price ($)', 'Prix d’achat ($)'], h: ['Without GST and QST on a new home.', 'Sans la TPS et la TVQ pour une maison neuve.'] },
      { id: 'city', t: 's', d: 'mtl', l: ['Where is it?', 'Où est-elle?'], o: CITY3 },
      { id: 'year', t: 's', d: '2027', l: ['Year of the sale', 'Année de la vente'], o: [['2026', '2026', '2026'], ['2027', '2027', '2027']] },
      { id: 'first', t: 'c', d: true, l: ['This is my first home', 'C’est ma première propriété'] }
    ] },
    { t: ['To be exact', 'Pour être exact'], f: [
      { id: 'assess', t: 'n', d: 0, l: ['Municipal assessment ($), optional', 'Évaluation municipale ($), facultatif'], h: ['The town uses the price or the adjusted assessment, whichever is higher.', 'La ville utilise le prix ou l’évaluation ajustée, selon le plus élevé.'] },
      { id: 'factor', t: 'n', d: 1.04, l: ['Comparative factor', 'Facteur comparatif'], h: ['Montreal: 1.04 in 2027 and 1.00 in 2026. Other towns: see the tax bill.', 'Montréal : 1,04 en 2027 et 1,00 en 2026. Autres villes : voir le compte de taxes.'] },
      { id: 'extra', t: 'n', d: 0, l: ['Your town’s rate above $500,000 (%)', 'Taux de votre ville au-delà de 500 000 $ (%)'], h: ['0 means the provincial 1.5%. Towns can go up to 3%.', '0 veut dire le taux provincial de 1,5 %. Les villes peuvent aller jusqu’à 3 %.'], sh: v => v.city === 'other' }
    ] }
  ],
  calc(v, tr) {
    const y = Number(v.year), adj = v.assess * v.factor, base = Math.max(v.price, adj), wt = wtCity(base, v.city, y, v.extra);
    const cr = v.first ? qcRefund(wt, base) : 0, t = y >= 2027 ? [64400, 322600] : [62900, 315000];
    const br = v.city === 'mtl' ? BRACKETS[y] : v.city === 'qcc' ? [[t[0], .005], [t[1], .01], [500000, .015], [750000, .025], [Infinity, .03]] : [[t[0], .005], [t[1], .01], [500000, .015], [Infinity, clamp(v.extra / 100, .015, .03)]];
    let low = 0; const rows = [];
    for (const [top, r] of br) { if (base > low) rows.push([top === Infinity ? tr(`Above ${$$m(low)}`, `Au-delà de ${$$m(low)}`) : tr(`${$$m(low)} to ${$$m(top)}`, `De ${$$m(low)} à ${$$m(top)}`), $$p(r), $$m(Math.min(base, top) - low), $$m((Math.min(base, top) - low) * r, 1)]); low = top; }
    const say = [cr > 0 ? tr(`The welcome tax is ${$$m(wt)}. As a first-time buyer you can get about ${$$m(cr)} back, so it really costs you ${$$m(wt - cr)}.`, `La taxe de bienvenue est de ${$$m(wt)}. Comme premier acheteur, vous pouvez récupérer environ ${$$m(cr)}; elle vous coûte donc vraiment ${$$m(wt - cr)}.`)
      : tr(`The welcome tax is ${$$m(wt)}, about ${$$p(wt / Math.max(base, 1))} of the price.`, `La taxe de bienvenue est de ${$$m(wt)}, environ ${$$p(wt / Math.max(base, 1))} du prix.`)];
    if (adj > v.price) say.push(tr(`The adjusted assessment, ${$$m(adj)}, is higher than the price, so the tax is calculated on it.`, `L’évaluation ajustée, ${$$m(adj)}, dépasse le prix; la taxe est donc calculée sur elle.`));
    const other = y === 2027 ? 2026 : 2027, w2 = wtCity(base, v.city, other, v.extra);
    say.push(y === 2027 ? tr(`The same home bought in 2026 would have cost ${$$m(w2 - wt)} more in welcome tax.`, `La même propriété achetée en 2026 aurait coûté ${$$m(w2 - wt)} de plus en taxe de bienvenue.`) : tr(`In 2027 the brackets move up, and the same home would cost ${$$m(wt - w2)} less in welcome tax.`, `En 2027, les tranches augmentent, et la même propriété coûterait ${$$m(wt - w2)} de moins en taxe de bienvenue.`));
    const warn = [tr('Keep this money in cash. The mortgage doesn’t cover it, and the bill comes from the town a few weeks after the sale. In Montreal it is due in one payment within 30 days.', 'Gardez cet argent de côté. L’hypothèque ne la couvre pas, et la ville envoie la facture quelques semaines après la vente. À Montréal, elle se paie en un seul versement dans les 30 jours.')];
    if (v.first) warn.push(tr('The Quebec refund is a tax credit: you pay the town first, then claim it. You, and your spouse, must not have owned a home you lived in during the last four calendar years.', 'Le remboursement du Québec est un crédit d’impôt : vous payez d’abord la ville, puis vous le réclamez. Vous et votre conjoint ne devez pas avoir possédé une habitation où vous avez vécu au cours des quatre dernières années civiles.'));
    if (v.first && base > 750000 && base < 1e6) warn.push(tr('Above $750,000 the refund shrinks, and it reaches zero at $1,000,000.', 'Au-delà de 750 000 $, le remboursement diminue, et il tombe à zéro à 1 000 000 $.'));
    if (v.city === 'other' && !v.extra) warn.push(tr('Many towns charge more than 1.5% above $500,000. Ask your town or your notary.', 'Plusieurs villes demandent plus de 1,5 % au-delà de 500 000 $. Demandez à votre ville ou à votre notaire.'));
    return {
      big: [[tr('Welcome tax', 'Taxe de bienvenue'), $$m(wt), tr(`${L3(v.city, tr)}, ${y}`, `${L3(v.city, tr)}, ${y}`)], ...(v.first ? [[tr('Quebec gives back', 'Le Québec rembourse'), $$m(cr), tr('first-time buyers', 'premiers acheteurs')], [tr('Real cost', 'Coût réel'), $$m(wt - cr), tr('after the refund', 'après le remboursement')]] : [])],
      say, warn,
      parts: [{ h: tr('How the tax adds up', 'Le calcul, tranche par tranche'), table: { head: [tr('Part of the price', 'Partie du prix'), tr('Rate', 'Taux'), tr('Amount', 'Montant'), tr('Tax', 'Taxe')], rows: [...rows, [tr('Total', 'Total'), '', $$m(base), $$m(wt, 1)]], me: rows.length } },
        { h: tr('Welcome tax at other prices', 'La taxe à d’autres prix'), table: { head: [tr('Price', 'Prix'), tr('Welcome tax', 'Taxe'), tr('First-time buyer refund', 'Remboursement premier acheteur')], rows: [300000, 400000, 500000, 600000, 750000, 900000, 1200000].map(p => { const w = wtCity(p, v.city, y, v.extra); return [$$m(p), $$m(w), $$m(qcRefund(w, p))]; }) } }]
    };
  },
  how: [
    ['The tax base is the highest of the price paid, the price written in the deed, and the municipal assessment multiplied by the comparative factor.', 'La base est le montant le plus élevé entre le prix payé, le prix inscrit à l’acte et l’évaluation municipale multipliée par le facteur comparatif.'],
    ['Each part of the price is taxed at its own rate. Montreal has seven brackets for 2027, from 0.5% to 4%. Québec City goes up to 3%. Elsewhere, the provincial brackets apply, and a town can set its own rate, up to 3%, above $500,000.', 'Chaque partie du prix est taxée à son propre taux. Montréal a sept tranches en 2027, de 0,5 % à 4 %. La Ville de Québec va jusqu’à 3 %. Ailleurs, les tranches provinciales s’appliquent, et une ville peut fixer son propre taux, jusqu’à 3 %, au-delà de 500 000 $.'],
    ['First-time buyer refund: 100% of the first $5,000 of tax and 25% of the next $3,500, so at most $5,875. It drops by 2.35% of the value above $750,000.', 'Remboursement pour premier acheteur : 100 % des premiers 5 000 $ de taxe et 25 % des 3 500 $ suivants, donc au plus 5 875 $. Il baisse de 2,35 % de la valeur au-delà de 750 000 $.']
  ],
  src: [
    [['Ville de Montréal: how transfer duties are calculated', 'Ville de Montréal : calcul des droits de mutation'], 'https://montreal.ca/articles/comment-sont-calcules-les-droits-sur-les-mutations-immobilieres-9279'],
    [['Québec: 2027 brackets', 'Québec : tranches 2027'], 'https://www.quebec.ca/nouvelles/actualites/details/montants-permettant-detablir-les-tranches-de-la-base-dimposition-des-droits-sur-les-mutations-immobilieres-exercice-2027-72131'],
    [['Ville de Québec: transfer duties', 'Ville de Québec : droits de mutation'], 'https://www.ville.quebec.qc.ca/citoyens/taxes_evaluation/droits_mutation_immobiliere.aspx'],
    [['Revenu Québec: refundable credit for access to homeownership', 'Revenu Québec : crédit remboursable pour accès à la propriété'], 'https://www.revenuquebec.ca/fr/salle-de-presse/nouvelles-fiscales/details/2026-04-21/instauration-dun-credit-dimpot-remboursable-pour-acces-a-la-propriete/']
  ]
});
