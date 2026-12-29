RT.add({
  id: 'smith', next: ['taxrate', 'renew', 'rentyear'],
  g: [{ t: ['Your mortgage', 'Votre hypothèque'], f: [
    { id: 'bal', t: 'n', d: 400000, l: ['Mortgage left ($)', 'Hypothèque restante ($)'] }, SALF, { id: 'hz', t: 'n', d: 10, l: ['Years to look at', 'Années à regarder'] },
    { id: 'gr', t: 'n', d: 3, min: -20, l: ['Yearly growth of the investments (%)', 'Croissance annuelle des placements (%)'], h: ['Try 0 or a negative number to see a bad stretch.', 'Essayez 0 ou un nombre négatif pour voir une mauvaise période.'] },
    { id: 'rate', t: 'n', d: 4.5, l: ['Mortgage rate (%)', 'Taux hypothécaire (%)'] }, { id: 'yrs', t: 'n', d: 25, l: ['Years left on the mortgage', 'Années restantes à l’hypothèque'] }] },
    { t: ['The borrowing and the investments', 'L’emprunt et les placements'], f: [
    { id: 'hr', t: 'n', d: 5.45, l: ['Line of credit rate (%)', 'Taux de la marge de crédit (%)'] }, { id: 'dy', t: 'n', d: 4, l: ['Dividends paid by the investments (% a year)', 'Dividendes des placements (% par année)'] }] }],
  calc(v, tr) {
    const hz = Math.max(1, Math.min(30, Math.round(v.hz))), S = g => TX.smith({ bal: v.bal, rate: v.rate, years: Math.max(1, v.yrs), hrate: v.hr, dy: v.dy, gr: g, salary: v.sal, horizon: hz });
    const r = S(v.gr), y = r.yrs[r.yrs.length - 1], bad = S(v.gr - 5), step = hz > 12 ? Math.ceil(hz / 10) : 1;
    const word = x => x >= 0 ? tr(`${$$m(x)} ahead`, `${$$m(x)} d’avance`) : tr(`${$$m(-x)} behind`, `${$$m(-x)} de retard`);
    return {
      say: [tr(`After ${hz} years you would be ${word(r.gain)}, if the investments do what you typed.`, `Après ${hz} ans, vous auriez ${word(r.gain)}, si les placements font ce que vous avez entré.`),
        tr(`If they grow 5 points less a year, you would be ${word(bad.gain)}. This plan is a bet with borrowed money.`, `S’ils croissent de 5 points de moins par année, vous auriez ${word(bad.gain)}. Ce plan est un pari avec de l’argent emprunté.`),
        tr(`You would owe ${$$m(y.heloc)} on the line of credit, against ${$$m(y.port)} of investments.`, `Vous devriez ${$$m(y.heloc)} sur la marge de crédit, contre ${$$m(y.port)} de placements.`)],
      big: [[tr('Compared with a normal mortgage', 'Par rapport à une hypothèque normale'), $$m(r.gain), tr(`after ${hz} years`, `après ${hz} ans`), r.gain >= 0 ? 'good' : 'bad'], [tr('If growth is 5 points lower', 'Si la croissance est 5 points plus basse'), $$m(bad.gain), '', bad.gain >= 0 ? 'good' : 'bad'], [tr('Tax refunds in total', 'Remboursements d’impôt au total'), $$m(r.fedT + r.qcT), tr(`${$$m(r.fedT)} federal, ${$$m(r.qcT)} Quebec`, `${$$m(r.fedT)} fédéral, ${$$m(r.qcT)} Québec`)]],
      parts: [{ h: tr('Year by year', 'Année par année'), table: { head: [tr('Year', 'Année'), tr('Interest deducted', 'Intérêts déduits'), tr('Federal refund', 'Remb. fédéral'), tr('Quebec refund', 'Remb. Québec'), tr('Mortgage', 'Hypothèque'), tr('Line of credit', 'Marge'), tr('Investments', 'Placements')], rows: r.yrs.filter(x => x.y % step === 0 || x.y === 1).map(x => [String(x.y), $$m(x.intY), $$m(x.fedS), $$m(x.qcS), $$m(x.mS), $$m(x.heloc), $$m(x.port)]) } }],
      warn: [tr('Quebec only lets you deduct this interest up to your investment income for the year. The rest is carried to other years. That makes the plan weaker here than in other provinces.', 'Le Québec ne permet de déduire cet intérêt que jusqu’à vos revenus de placement de l’année. Le reste est reporté à d’autres années. Le plan est donc moins avantageux ici qu’ailleurs.'),
        tr('If the market drops, the loan stays. You could owe more than your investments are worth.', 'Si le marché baisse, l’emprunt reste. Vous pourriez devoir plus que la valeur de vos placements.'),
        tr('Using any of the borrowed money for personal spending can make part of the interest not deductible. Keep a separate account.', 'Utiliser une partie de l’argent emprunté pour des dépenses personnelles peut rendre une partie de l’intérêt non déductible. Gardez un compte séparé.'),
        tr('Speak with a tax specialist and a licensed adviser before you try this.', 'Parlez à un fiscaliste et à un conseiller autorisé avant d’essayer.')]
    };
  },
  how: [['Each month, the part of your payment that lowers the mortgage is borrowed again on a line of credit and invested. The interest on the line is added to the line. Dividends and yearly refunds go on the mortgage and are borrowed again too.', 'Chaque mois, la partie de votre versement qui réduit l’hypothèque est empruntée de nouveau sur une marge de crédit et investie. L’intérêt de la marge s’ajoute à la marge. Les dividendes et les remboursements annuels vont sur l’hypothèque et sont aussi réempruntés.'], ['The comparison takes the investments, minus the line of credit and the mortgage left. Tax you would pay when selling the investments is not counted.', 'La comparaison prend les placements, moins la marge de crédit et l’hypothèque restante. L’impôt à payer à la vente des placements n’est pas compté.'], TXHOW],
  src: [TSRC.sched, TSRC.rates]
});
