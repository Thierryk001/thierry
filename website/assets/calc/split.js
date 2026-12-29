RT.add({
  id: 'split', next: ['corp', 'partners', 'rentyear'],
  g: [{ t: ['The couple', 'Le couple'], f: [
    { id: 'ia', t: 'n', d: 110000, l: ['Partner A’s taxable income ($)', 'Revenu imposable du conjoint A ($)'] }, { id: 'ib', t: 'n', d: 40000, l: ['Partner B’s taxable income ($)', 'Revenu imposable du conjoint B ($)'] },
    { id: 'net', t: 'n', d: 12000, min: -1000000, l: ['Rental profit for the year ($)', 'Profit locatif de l’année ($)'], h: ['After all deductions. Type a minus sign for a loss.', 'Après toutes les déductions. Mettez un signe moins pour une perte.'] },
    { id: 'ca', t: 'n', d: 60000, l: ['Money A put in ($)', 'Argent mis par A ($)'] }, { id: 'cb', t: 'n', d: 20000, l: ['Money B put in ($)', 'Argent mis par B ($)'] },
    { id: 'loan', t: 'n', d: 40000, l: ['Loan from A to B at the official rate ($)', 'Prêt de A à B au taux officiel ($)'], h: ['3% for loans made from January to March 2027. B must pay A the interest by January 30 each year.', '3 % pour un prêt fait de janvier à mars 2027. B doit payer l’intérêt à A au plus tard le 30 janvier chaque année.'] }] }],
  calc(v, tr) {
    const r = TX.split({ incA: v.ia, incB: v.ib, net: v.net, cA: v.ca, cB: v.cb, loan: v.loan }), base = r.contrib.t, sh = x => `${$$n(x.shA * 100)} / ${$$n(100 - x.shA * 100)}`;
    const ok = tr('Allowed', 'Permis'), no = tr('Not accepted, taxed like the first line', 'Refusé, imposé comme la première ligne');
    const opts = [[tr('Shares follow the money', 'Parts selon l’argent mis'), r.contrib, ok], ...(r.loan ? [[tr('Loan at the official rate', 'Prêt au taux officiel'), r.loan, tr('Allowed if interest is paid on time', 'Permis si l’intérêt est payé à temps')]] : []),
      [tr('Half and half', 'Moitié-moitié'), r.half, v.ca === v.cb ? ok : no], [tr('All to B', 'Tout à B'), r.allB, v.ca > 0 ? no : ok], [tr('All to A', 'Tout à A'), r.allA, v.cb > 0 ? no : ok]];
    const best = r.loan && r.loan.t < base - .5 ? r.loan : null;
    return {
      say: [best ? tr(`With the loan, you two would pay about ${$$m(base - best.t)} less tax a year.`, `Avec le prêt, vous paieriez à deux environ ${$$m(base - best.t)} de moins d’impôt par année.`) : v.net < 0 ? tr(`Split by the money each put in, this loss saves you two about ${$$m(-base)} of tax.`, `Répartie selon l’argent de chacun, cette perte vous fait économiser à deux environ ${$$m(-base)} d’impôt.`) : tr(`Split by the money each put in, you two pay about ${$$m(base)} of tax on this rental.`, `Réparti selon l’argent de chacun, vous payez à deux environ ${$$m(base)} d’impôt sur cette location.`),
        tr('The tax follows the money that paid for the property, not the names on the deed.', 'L’impôt suit l’argent qui a payé l’immeuble, pas les noms sur l’acte.'),
        tr('If one of you gives or lends money for free to the other, the rent it earns is taxed to the one who gave it.', 'Si l’un donne ou prête sans intérêt à l’autre, le loyer gagné avec cet argent est imposé à celui qui l’a donné.')],
      big: [[tr('Tax if shares follow the money', 'Impôt si les parts suivent l’argent'), $$m(base), sh(r.contrib) + ' (A / B)'], ...(r.loan ? [[tr('Tax with the loan', 'Impôt avec le prêt'), $$m(r.loan.t), sh(r.loan) + ' (A / B)', best ? 'good' : '']] : [])],
      parts: [{ h: tr('Each way to own it', 'Chaque façon de détenir'), table: { head: [tr('Choice', 'Choix'), 'A / B %', tr('Your tax together', 'Votre impôt à deux'), tr('What the CRA accepts', 'Ce que l’ARC accepte')], rows: opts.map(([n, x, c]) => [n, sh(x), $$m(c === no ? base : x.t), c]) } }],
      warn: [tr('A loss works the other way: it saves more in the hands of the one who earns more.', 'Une perte fonctionne à l’inverse : elle économise plus entre les mains de celui qui gagne plus.'), tr('The loan must be written down, and the rate stays the same for as long as the loan lasts.', 'Le prêt doit être fait par écrit, et le taux reste le même aussi longtemps que dure le prêt.'), tr('Talk to a notary and an accountant before you choose the shares: they also matter at a separation or a sale.', 'Parlez à un notaire et à un comptable avant de choisir les parts : elles comptent aussi lors d’une séparation ou d’une vente.')]
    };
  },
  how: [['Each person’s share is taxed on top of their own income. With the loan, B deducts the interest and A adds it to income.', 'La part de chacun est imposée en plus de son propre revenu. Avec le prêt, B déduit l’intérêt et A l’ajoute à son revenu.'], TXHOW],
  src: [TSRC.presc, TSRC.t4036, TSRC.rates]
});
