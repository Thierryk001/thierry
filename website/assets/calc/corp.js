RT.add({
  id: 'corp', next: ['split', 'rentyear', 'commercial'],
  g: [{ t: ['The rental', 'La location'], f: [
    { id: 'net', t: 'n', d: 20000, l: ['Rental profit for the year ($)', 'Profit locatif de l’année ($)'], h: ['After all deductions.', 'Après toutes les déductions.'] }, SALF,
    { id: 'cost', t: 'n', d: 2500, l: ['Extra yearly cost of a company ($)', 'Coût annuel de plus d’une société ($)'], h: ['Accounting, company tax return, yearly filing. Put your own quote.', 'Comptabilité, déclaration de la société, mise à jour annuelle. Mettez votre propre soumission.'] }] }],
  calc(v, tr) {
    const r = TX.corp({ salary: v.sal, net: v.net, costs: v.cost });
    if (r.loss) return { say: [tr('With these numbers the company loses money, and that loss stays inside it. It can’t lower the tax on your salary.', 'Avec ces chiffres, la société perd de l’argent, et cette perte reste dans la société. Elle ne peut pas réduire l’impôt sur votre salaire.')], big: [[tr('You keep in your own name', 'Il vous reste à votre nom'), $$m(r.personal), '', 'good']] };
    return {
      say: [r.gap < 0 ? tr(`Owning it in your own name leaves you ${$$m(-r.gap)} more a year.`, `Le détenir à votre nom vous laisse ${$$m(-r.gap)} de plus par année.`) : tr(`Through a company you would keep ${$$m(r.gap)} more a year.`, `Par une société, vous garderiez ${$$m(r.gap)} de plus par année.`),
        tr(`In your own name you keep ${$$m(r.personal)}. Through a company that pays you a dividend, ${$$m(r.paid)}.`, `À votre nom, il vous reste ${$$m(r.personal)}. Par une société qui vous verse un dividende, ${$$m(r.paid)}.`),
        tr('Rent in a company is taxed at about 50%, not at the low rate for small businesses.', 'Le loyer dans une société est imposé à environ 50 %, pas au taux réduit des petites entreprises.')],
      big: [[tr('In your own name', 'À votre nom'), $$m(r.personal), tr('after tax', 'après impôt'), r.gap < 0 ? 'good' : ''], [tr('Company, paid to you', 'Société, versé à vous'), $$m(r.paid), tr('after both taxes', 'après les deux impôts'), r.gap >= 0 ? 'good' : ''], [tr('Company, left inside', 'Société, laissé dedans'), $$m(r.kept), tr('not in your pocket yet', 'pas encore dans vos poches')]],
      parts: [{ h: tr('Through the company, step by step', 'Par la société, étape par étape'), rows: [[tr('Profit after the company’s costs', 'Profit après les frais de la société'), $$m(r.base)], [tr('Company tax (50.17%)', 'Impôt de la société (50,17 %)'), '−' + $$m(r.ct)], [tr('Refund when it pays you a dividend', 'Remboursement quand elle vous verse un dividende'), $$m(r.ref)], [tr('Dividend you receive', 'Dividende reçu'), $$m(r.D), 'tot'], [tr('Your tax on the dividend', 'Votre impôt sur le dividende'), '−' + $$m(r.dT)], [tr('You keep', 'Il vous reste'), $$m(r.paid), 'tot']] }],
      warn: [tr('Moving a building you already own into a company can cause tax and welcome tax. Get advice first.', 'Transférer un immeuble que vous possédez déjà à une société peut causer de l’impôt et des droits de mutation. Demandez conseil avant.'),
        tr('People still use a company for other reasons: protection from lawsuits, several partners, or passing it on. Those are legal choices, not tax savings.', 'On utilise quand même une société pour d’autres raisons : se protéger des poursuites, avoir plusieurs associés ou transmettre l’immeuble. Ce sont des choix juridiques, pas une économie d’impôt.'),
        tr('A company with more than five full-time employees can be taxed at a lower rate.', 'Une société qui a plus de cinq employés à temps plein peut être imposée à un taux plus bas.'),
        tr('From 2027, Quebec gives a smaller credit on these dividends (2.69% instead of 3.42%). It is counted here.', 'À partir de 2027, le Québec donne un crédit plus petit sur ces dividendes (2,69 % au lieu de 3,42 %). C’est compté ici.')]
    };
  },
  how: [['The company pays 50.17% on rental profit. About 30.67 points come back when it pays you a dividend, and you then pay tax on that dividend.', 'La société paie 50,17 % sur le profit locatif. Environ 30,67 points reviennent quand elle vous verse un dividende, et vous payez ensuite l’impôt sur ce dividende.'], TXHOW],
  src: [TSRC.corp, TSRC.div, TSRC.rates]
});
