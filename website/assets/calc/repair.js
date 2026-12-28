{
const YN = [['n', 'No', 'Non'], ['y', 'Yes', 'Oui']];
RT.add({
  id: 'repair', next: ['rentyear', 'reno', 'taxrate'],
  g: [{ t: ['The work', 'Les travaux'], f: [
    { id: 'cost', t: 'n', d: 8000, l: ['Cost of the work ($)', 'Coût des travaux ($)'] }, SALF,
    { id: 'q2', t: 's', d: 'y', o: YN, l: ['Does it make the property better than it was?', 'Est-ce que ça rend l’immeuble meilleur qu’avant?'], h: ['Example: wooden steps replaced with concrete ones.', 'Exemple : un escalier de bois remplacé par du béton.'] },
    { id: 'q1', t: 's', d: 'n', o: YN, l: ['Does it last many years, unlike painting?', 'Est-ce que ça dure plusieurs années, contrairement à la peinture?'] },
    { id: 'q3', t: 's', d: 'n', o: YN, l: ['Is it a separate item, like a fridge?', 'Est-ce un bien distinct, comme un réfrigérateur?'] },
    { id: 'q5', t: 's', d: 'n', o: YN, l: ['Did you just buy the place, and it needs this before you can rent it?', 'Venez-vous d’acheter, et faut-il ces travaux avant de louer?'] },
    { id: 'q6', t: 's', d: 'n', o: YN, l: ['Is it done to sell the property?', 'Est-ce fait pour vendre l’immeuble?'] },
    { id: 'q4', t: 's', d: 'n', o: YN, l: ['Is it a big amount next to the property’s value?', 'Est-ce un gros montant par rapport à la valeur de l’immeuble?'] }] }],
  calc(v, tr) {
    const r = TX.repair({ lasting: v.q1, improve: v.q2, separate: v.q3, big: v.q4, justBought: v.q5, forSale: v.q6 }, v.cost, v.sal, .04);
    const why = {
      justBought: tr('Work needed before you can rent a used property you just bought is an improvement.', 'Les travaux requis avant de louer un immeuble usagé que vous venez d’acheter sont une amélioration.'),
      forSale: tr('Work done to sell the property is an improvement.', 'Les travaux faits pour vendre l’immeuble sont une amélioration.'),
      separate: tr('A separate item, like an appliance, has its own class, often 20% a year.', 'Un bien distinct, comme un électroménager, a sa propre catégorie, souvent 20 % par année.'),
      improve: tr('It makes the property better than it was at the start.', 'Il rend l’immeuble meilleur qu’à l’origine.'),
      lasting: tr('It gives a lasting benefit.', 'Il procure un avantage durable.'),
      big: tr('The size of the bill points to an improvement, but it is only a last resort test. A big bill for normal upkeep you put off is still a repair.', 'La taille de la facture pointe vers une amélioration, mais ce critère ne sert qu’en dernier recours. Une grosse facture pour de l’entretien normal reporté reste une réparation.') };
    const cap = r.capital === true;
    return {
      say: [cap ? tr(`This looks like an improvement: you deduct the ${$$m(v.cost)} slowly, a little each year.`, `Cela ressemble à une amélioration : vous déduisez les ${$$m(v.cost)} lentement, un peu chaque année.`) : r.capital === 'maybe' ? tr('It is not clear cut, but it is probably a repair, because no other test points to an improvement.', 'Ce n’est pas tranché, mais c’est probablement une réparation, car aucun autre critère ne pointe vers une amélioration.') : tr(`This looks like a repair: you can deduct the full ${$$m(v.cost)} this year.`, `Cela ressemble à une réparation : vous pouvez déduire les ${$$m(v.cost)} au complet cette année.`),
        ...(r.reasons.length ? r.reasons.map(k => why[k]) : [tr('Replacing something with the same kind of thing, to bring it back to how it was, is a repair.', 'Remplacer une chose par une chose semblable, pour la remettre comme avant, est une réparation.')])],
      big: [[tr('Tax saved this year as a repair', 'Impôt économisé cette année si réparation'), $$m(r.now), tr('all of it now', 'tout de suite'), cap ? '' : 'good'], [tr('Tax saved in year 1 as an improvement', 'Impôt économisé l’an 1 si amélioration'), $$m(r.ccaY1), tr('the rest comes over the years', 'le reste vient avec les années'), cap ? 'good' : '']],
      warn: [tr('Keep the invoices, and photos from before and after.', 'Gardez les factures et des photos avant et après.'), tr('Your own work is never deductible. Only what you pay is.', 'Votre propre travail n’est jamais déductible. Seulement ce que vous payez.'), tr('The answers here are a guide. The CRA looks at the whole situation.', 'Les réponses ici sont un guide. L’ARC regarde l’ensemble de la situation.')]
    };
  },
  how: [['The questions follow the tests the CRA lists to tell a current expense from a capital one.', 'Les questions suivent les critères de l’ARC pour distinguer une dépense courante d’une dépense en capital.'], ['As an improvement, the first year deducts 4% of the cost, and half of that because it is the first year.', 'Comme amélioration, la première année déduit 4 % du coût, et la moitié de ce montant parce que c’est la première année.'], TXHOW],
  src: [TSRC.cap, TSRC.cca]
});
}
