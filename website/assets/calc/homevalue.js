{
/* direct comparison, the way an appraiser starts: adjust each recent sale until it matches your home */
const F = [['area', 1400, 150, 'Living area (sq ft)', 'Surface habitable (pi²)', '1 sq ft', '1 pi²'], ['bed', 3, 10000, 'Bedrooms', 'Chambres', '1 bedroom', '1 chambre'], ['bath', 1, 12000, 'Full bathrooms', 'Salles de bain complètes', '1 bathroom', '1 salle de bain'], ['garage', 1, 15000, 'Garage spaces', 'Places de garage', '1 garage space', '1 place de garage'], ['base', 1, 24000, 'Finished basement', 'Sous-sol fini', 'a finished basement', 'un sous-sol fini'], ['cond', 3, 25000, 'Condition', 'État', '1 step of condition', '1 niveau d’état']];
const CO = [[1, 'Poor', 'Mauvais'], [2, 'Fair', 'Passable'], [3, 'Average', 'Moyen'], [4, 'Good', 'Bon'], [5, 'Excellent', 'Excellent']], YN = [[0, 'No', 'Non'], [1, 'Yes', 'Oui']];
const EX = { A: [625000, 4, 1500, 3, 2, 1, 1, 3], B: [575000, 6, 1350, 3, 1, 0, 0, 2], C: [660000, 2, 1450, 4, 1, 1, 1, 4] };
const fld = (p, i, d, pre) => { const [k, , , en, fr] = F[i], o = k === 'cond' ? CO : k === 'base' ? YN : null, l = [pre ? `${pre[0]}: ${en.toLowerCase()}` : en, pre ? `${pre[1]} : ${fr.toLowerCase()}` : fr]; return o ? { id: p + k, t: 's', d: String(d), l, o: o.map(x => [String(x[0]), x[1], x[2]]) } : { id: p + k, t: 'n', d, l }; };
const S = Object.entries(EX), nm = k => [`Sale ${k}`, `Vente ${k}`];
RT.add({
  id: 'homevalue', next: ['reno', 'netsheet', 'offer'],
  g: [
    { t: ['Your home', 'Votre propriété'], f: F.map((f, i) => fld('m_', i, f[1])) },
    ...S.map(([k, e]) => ({ t: nm(k), f: [{ id: k + '_price', t: 'n', d: e[0], l: [`Sale ${k}: price ($)`, `Vente ${k} : prix ($)`] }, { id: k + '_ago', t: 'n', d: e[1], l: [`Sale ${k}: months ago`, `Vente ${k} : il y a combien de mois`] }, ...F.map((f, i) => fld(k + '_', i, e[i + 2], nm(k)))] })),
    { t: ['What each difference is worth in your area', 'Ce que vaut chaque différence dans votre secteur'], f: [...F.map(f => ({ id: 'u_' + f[0], t: 'n', d: f[2], l: [`Value of ${f[5]} ($)`, `Valeur de ${f[6]} ($)`] })), { id: 'rate', t: 'n', d: .25, min: -5, l: ['Prices go up by (% a month)', 'Les prix montent de (% par mois)'], h: ['Negative if prices are falling.', 'Négatif si les prix baissent.'] }] }
  ],
  calc(v, tr) {
    const C = S.map(([k]) => {
      const price = v[k + '_price'], time = price * v.rate / 100 * v[k + '_ago']; let net = time, gross = Math.abs(time); const adj = {};
      for (const f of F) { const a = (Number(v['m_' + f[0]]) - Number(v[k + '_' + f[0]])) * v['u_' + f[0]]; adj[f[0]] = a; net += a; gross += Math.abs(a); }
      return { k, price, time, adj, net, gross, gp: price > 0 ? gross / price : 0, np: price > 0 ? net / price : 0, out: price + net };
    }).filter(c => c.price > 0);
    if (!C.length) return { say: [tr('Type at least one recent sale near your home.', 'Entrez au moins une vente récente près de chez vous.')], big: [] };
    const W = C.map(c => 1 / Math.max(c.gp * 100, 1)), tw = W.reduce((a, b) => a + b, 0), val = C.reduce((s, c, i) => s + c.out * W[i] / tw, 0), lo = Math.min(...C.map(c => c.out)), hi = Math.max(...C.map(c => c.out)), R = x => Math.round(x / 1000) * 1000, sg = x => (Math.abs(x) < .5 ? '0' : (x > 0 ? '+' : '−') + $$m(Math.abs(x)));
    const w = [], far = C.filter(c => c.gp > .25 || Math.abs(c.np) > .15).map(c => c.k), old = C.filter(c => v[c.k + '_ago'] > 6).map(c => c.k);
    if (C.length < 3) w.push(tr('Use at least three sales. One sale alone can be a lucky or unlucky price.', 'Utilisez au moins trois ventes. Une seule vente peut être un prix chanceux ou malchanceux.'));
    if (far.length) w.push(tr(`Sale ${far.join(', ')} is quite different from your home. Try to find a closer match.`, `La vente ${far.join(', ')} est assez différente de votre propriété. Essayez d’en trouver une plus semblable.`));
    if (old.length) w.push(tr(`Sale ${old.join(', ')} is more than six months old.`, `La vente ${old.join(', ')} date de plus de six mois.`));
    w.push(tr('The value of each difference is an example, not data. Two nearby sales that differ by one thing, like a garage, show you what it is really worth.', 'La valeur de chaque différence est un exemple, pas une donnée. Deux ventes voisines qui diffèrent par une seule chose, comme un garage, vous montrent ce qu’elle vaut vraiment.'),
      tr('The municipal assessment is a value for taxes, often from an earlier date. It is not a market price.', 'L’évaluation municipale est une valeur pour les taxes, souvent d’une date passée. Ce n’est pas un prix du marché.'), tr('For a loan, a divorce or an estate, ask a chartered appraiser.', 'Pour un prêt, un divorce ou une succession, demandez à un évaluateur agréé.'));
    return {
      say: [tr(`From these sales, your home would be worth about ${$$m(R(val))}.`, `D’après ces ventes, votre propriété vaudrait environ ${$$m(R(val))}.`),
        C.length > 1 ? tr(`Once adjusted to match your home, the sales go from ${$$m(R(lo))} to ${$$m(R(hi))}. A wide range means a less certain answer.`, `Une fois ajustées pour ressembler à votre propriété, les ventes vont de ${$$m(R(lo))} à ${$$m(R(hi))}. Un grand écart veut dire une réponse moins certaine.`) : tr('With one sale only, treat this as a rough idea.', 'Avec une seule vente, voyez-y une idée approximative.'),
        tr('The sale that needed the fewest changes counts the most.', 'La vente qui a demandé le moins de changements compte le plus.')],
      big: [[tr('Estimated value', 'Valeur estimée'), $$m(R(val)), tr('rounded', 'arrondie'), 'good'], [tr('Range', 'Fourchette'), $$m(R(lo)) + ' – ' + $$m(R(hi)), ''], [tr('Per square foot', 'Par pied carré'), v.m_area > 0 ? $$m(val / v.m_area) : '–', '']],
      parts: [{ h: tr('How each sale was adjusted', 'Comment chaque vente a été ajustée'), table: { head: ['', ...C.map(c => RT.L(nm(c.k)))], rows: [[tr('Sale price', 'Prix de vente'), ...C.map(c => $$m(c.price))], [tr('Time since the sale', 'Temps depuis la vente'), ...C.map(c => sg(c.time))], ...F.map(f => [tr(f[3], f[4]), ...C.map(c => sg(c.adj[f[0]]))]), [tr('Price if it were your home', 'Prix si c’était la vôtre'), ...C.map(c => $$m(c.out))], [tr('How much it counts', 'Son poids'), ...C.map((c, i) => $$p(W[i] / tw, 0))]] } }],
      warn: w
    };
  },
  how: [['If a sale is better than your home, its price is lowered. If it is worse, its price is raised. That gives what it would have sold for if it were yours.', 'Si une vente est meilleure que votre propriété, son prix est baissé. Si elle est moins bien, son prix est monté. On obtient le prix auquel elle se serait vendue si elle avait été comme la vôtre.'], ['Each sale counts for 1 ÷ its total adjustments. The page flags a sale past 15% net or 25% in total. That comes from an old guide used by US lenders, not from a Quebec rule.', 'Chaque vente compte pour 1 ÷ le total de ses ajustements. La page signale une vente au-delà de 15 % net ou 25 % au total. Cela vient d’un ancien repère de prêteurs américains, pas d’une règle du Québec.'], ['The sales filled in are made up. Replace them with real ones: a broker can give you recent sales, and Quebec’s land register shows sale prices for a small fee.', 'Les ventes déjà remplies sont inventées. Remplacez-les par de vraies : un courtier peut vous donner des ventes récentes, et le Registre foncier du Québec montre les prix de vente pour un petit montant.']],
  src: [[['CMHC: appraisal requirements', 'SCHL : exigences d’évaluation (en anglais)'], 'https://assets.cmhc-schl.gc.ca/sites/place-to-call-home/fthbi/fthbi-appraisal-document-en.pdf'], [['Manitoba: the three approaches to value (in French)', 'Manitoba : les trois méthodes d’évaluation'], 'https://www.gov.mb.ca/mao/public/fact_sheets/approaches_to_value_fr.pdf'], [['Fannie Mae: adjusting comparable sales', 'Fannie Mae : ajuster des ventes comparables (en anglais)'], 'https://selling-guide.fanniemae.com/sel/b4-1.3-09/adjustments-comparable-sales']]
});
}
