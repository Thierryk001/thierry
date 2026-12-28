/* Ten years month by month: buy a small plex and live in one unit, or rent and invest the difference. */
(function (root) {
  'use strict';

  // Montreal transfer duty brackets (welcome tax), 2026 and 2027, source: montreal.ca
  var WELCOME = {
    2026: [[62900, 0.005], [315000, 0.01], [552300, 0.015], [1104700, 0.02], [2136500, 0.025], [3113000, 0.035], [Infinity, 0.04]],
    2027: [[64400, 0.005], [322600, 0.01], [552300, 0.015], [1104700, 0.02], [2136500, 0.025], [3113000, 0.035], [Infinity, 0.04]]
  };

  function welcomeTax(base, year) {
    var b = WELCOME[year] || WELCOME[2026];
    var tax = 0, low = 0;
    for (var k = 0; k < b.length; k++) {
      var top = b[k][0];
      if (base > low) tax += (Math.min(base, top) - low) * b[k][1];
      low = top;
    }
    return tax;
  }

  // CMHC homeowner premiums by loan-to-value (owner-occupied 1-4 units)
  function cmhcRate(ltv) {
    if (ltv <= 0.65) return 0.006;
    if (ltv <= 0.75) return 0.017;
    if (ltv <= 0.80) return 0.024;
    if (ltv <= 0.85) return 0.028;
    if (ltv <= 0.90) return 0.031;
    return 0.04;
  }

  function minDown(price, units) {
    if (units >= 3) return price * 0.10;
    if (price <= 500000) return price * 0.05;
    return 500000 * 0.05 + (price - 500000) * 0.10;
  }

  // Canadian fixed-rate mortgages compound semi-annually
  function monthlyRate(annual) { return Math.pow(1 + annual / 2, 1 / 6) - 1; }
  function payment(loan, annual, months) {
    var i = monthlyRate(annual);
    if (i === 0) return loan / months;
    return loan * i / (1 - Math.pow(1 + i, -months));
  }

  // Quebec: GST 5% + QST 9.975% on the broker's commission
  var SALES_TAX = 0.05 + 0.09975;
  // Quebec tax on the CMHC premium, paid in cash: 9%, then 9.975% for premiums paid after Dec 31, 2026 (Revenu Québec)
  function premiumTaxRate(year) { return year >= 2027 ? 0.09975 : 0.09; }

  function setup(p) {
    var warnings = [];
    var down = p.down;
    var md = minDown(p.price, p.units);
    var insured = down < p.price * 0.2;
    var premiumRate = 0, premium = 0;
    var maxAmort = 30;
    if (insured) {
      if (p.price >= 1500000) warnings.push('priceCap');
      if (down + 0.005 < md) warnings.push('minDown');
      maxAmort = p.firstTime ? 30 : 25;
      if (p.amort > maxAmort) warnings.push('amort');
      var base = p.price - down;
      premiumRate = cmhcRate(base / p.price) + (p.amort > 25 ? 0.002 : 0);
      premium = base * premiumRate;
    }
    var loan = p.price - down + premium;
    var premiumTax = premium * premiumTaxRate(p.buyYear || 2026);
    var wt = welcomeTax(p.price, p.buyYear || 2026);
    var cash = down + wt + premiumTax + p.closing;
    return { insured: insured, minDown: md, premiumRate: premiumRate, premium: premium,
      premiumTax: premiumTax, loan: loan, welcomeTax: wt, cash: cash, warnings: warnings, maxAmort: maxAmort };
  }

  function stress(p, s) {
    var q = Math.max(0.0525, p.rate + 0.02);
    var pi = payment(s.loan, q, p.amort * 12);
    var rentsGross = 0;
    for (var k = 0; k < p.tenants.length; k++) rentsGross += p.tenants[k].rent * 12;
    var share = p.units === 2 ? 1 : 0.5;
    var addIncome = rentsGross * share;
    var housing = pi * 12 + p.munTax + p.schoolTax + p.heat * 12;
    var debts = p.otherDebts * 12;
    var inc = p.income + addIncome;
    var gds = inc > 0 ? housing / inc : Infinity;
    var tds = inc > 0 ? (housing + debts) / inc : Infinity;
    var need = Math.max(housing / 0.39, (housing + debts) / 0.44) - addIncome;
    return { qualRate: q, qualPayment: pi, rentShare: share, addIncome: addIncome, gds: gds, tds: tds,
      pass: gds <= 0.39 && tds <= 0.44, incomeNeeded: Math.max(0, need) };
  }

  function grow(v0, g, y) { return v0 * Math.pow(1 + g, y - 1); } // value in sim year y (year 1 = v0)

  function simulate(p) {
    var s = setup(p);
    var months = 120;
    var n = p.amort * 12;
    var bal = s.loan;
    var rate = p.rate;
    var pmt = payment(bal, rate, n);
    var iMonth = monthlyRate(rate);
    var j = Math.pow(1 + p.ret, 1 / 12) - 1;
    var rentedShare = (p.units - 1) / p.units;
    var tenants = p.tenants.map(function (t) { return { rent: t.rent, renew: t.renew, count: 0 }; });
    var renterPort = s.cash, ownerPort = 0;
    var years = [];
    var acc = null;
    var capexByYear = {};
    (p.capex || []).forEach(function (c) { if (c.amount > 0 && c.year >= 1 && c.year <= 10) capexByYear[c.year] = (capexByYear[c.year] || 0) + c.amount; });
    var increases = [];

    for (var m = 1; m <= months; m++) {
      var y = Math.ceil(m / 12);
      var cal = ((p.buyMonth - 1 + m - 1) % 12) + 1;
      if (m % 12 === 1) acc = { rents: 0, exp: 0, capex: 0, interest: 0, principal: 0, pay: 0, ownerOut: 0, renterOut: 0, tax: 0 };

      // renewal after 5-year term: new rate
      if (m === p.term * 12 + 1 && m <= months) {
        rate = p.rate2;
        iMonth = monthlyRate(rate);
        pmt = payment(bal, rate, n - p.term * 12);
      }

      // lease renewals (not in the first month: the lease in force at purchase stays)
      var ownEst = grow(p.ownRent, p.renterGrowth, y);
      if (m > 1) {
        var totalRents = ownEst;
        tenants.forEach(function (t) { totalRents += t.rent; });
        var mun0 = grow(p.munTax, p.taxGrowth, y - 1), sch0 = grow(p.schoolTax, p.taxGrowth, y - 2), ins0 = grow(p.insurance, p.insGrowth, y - 2);
        var capRef = capexByYear[y - 1] || 0;
        tenants.forEach(function (t, idx) {
          if (t.renew !== cal) return;
          // first renewal after purchase uses the latest published %, later ones the estimate
          var base = t.count === 0 ? p.base1 : p.base2;
          t.count++;
          var extraPool = Math.max(0, p.taxGrowth - base) * mun0 / 12 + Math.max(0, p.taxGrowth - base) * sch0 / 12 + Math.max(0, p.insGrowth - base) * ins0 / 12;
          var old = t.rent, inc, sh = 0, bp = 0, tp = 0, cp = 0;
          if (p.rule === 'tal') {
            sh = t.rent / totalRents;
            bp = t.rent * base; tp = sh * extraPool; cp = sh * capRef * 0.05 / 12;
            inc = bp + tp + cp;
          } else {
            inc = t.rent * p.customPct;
          }
          t.rent = old + inc;
          increases.push({ m: m, y: y, cal: cal, unit: idx, from: old, to: t.rent, base: base, share: sh, basePart: bp, taxPart: tp, capPart: cp });
        });
      }

      var gross = 0; tenants.forEach(function (t) { gross += t.rent; });
      var collected = gross * (1 - p.vacancy);
      var exp = (grow(p.munTax, p.taxGrowth, y) + grow(p.schoolTax, p.taxGrowth, y) + grow(p.insurance, p.insGrowth, y) +
        grow(p.maint, p.expGrowth, y) + grow(p.utilities, p.expGrowth, y) + grow(p.other, p.expGrowth, y)) / 12;
      var capex = (m % 12 === 1) ? (capexByYear[y] || 0) : 0;

      var interest = bal * iMonth;
      var princ = Math.min(pmt - interest, bal);
      var thisPay = interest + princ;
      bal -= princ;

      var tax = 0;
      acc.rents += collected; acc.exp += exp; acc.capex += capex; acc.interest += interest; acc.principal += princ; acc.pay += thisPay;
      if (m % 12 === 0 && p.taxOn) {
        var net = acc.rents - rentedShare * (acc.exp + acc.interest);
        tax = net * p.marginal; // negative = tax saved
        acc.tax = tax;
      }
      var ownerOut = thisPay + exp + capex - collected + tax;
      var renterOut = grow(p.renterRent, p.renterGrowth, y);
      acc.ownerOut += ownerOut; acc.renterOut += renterOut;

      renterPort *= (1 + j); ownerPort *= (1 + j);
      var diff = ownerOut - renterOut;
      if (diff > 0) renterPort += diff; else ownerPort -= diff;

      if (m % 12 === 0) {
        var value = p.price * Math.pow(1 + p.app, y);
        var sale = saleAt(p, s, value, bal, rate, m, rentedShare);
        years.push({
          y: y, value: value, balance: bal, equity: value - bal,
          rents: acc.rents, expenses: acc.exp, capex: acc.capex, interest: acc.interest, principal: acc.principal, mortgage: acc.pay,
          cashflow: acc.rents - acc.exp - acc.capex - acc.pay,
          tax: acc.tax,
          housingMonthly: acc.ownerOut / 12,
          trueMonthly: (acc.ownerOut - acc.principal) / 12,
          renterMonthly: acc.renterOut / 12,
          tenantRents: tenants.map(function (t) { return t.rent; }),
          ownerPort: ownerPort, renterPort: renterPort,
          paperNW: value - bal + ownerPort,
          ownerNW: sale.net + ownerPort,
          renterNW: renterPort,
          sale: sale
        });
      }
    }
    return { setup: s, stress: stress(p, s), years: years, increases: increases, paymentStart: payment(s.loan, p.rate, n) };
  }

  function saleAt(p, s, value, bal, rate, m, rentedShare) {
    var commission = value * p.commission * (1 + SALES_TAX);
    var midTerm = (m % (p.term * 12)) !== 0;
    var penalty = midTerm ? bal * rate / 12 * p.penaltyMonths : 0;
    var acb = p.price + s.welcomeTax + p.closing;
    var gain = value - commission - p.notary - acb;
    var capTax = p.taxOn ? Math.max(0, gain) * rentedShare * 0.5 * p.marginal : 0;
    var net = value - commission - p.notary - penalty - bal - capTax;
    return { value: value, commission: commission, notary: p.notary, penalty: penalty, payoff: bal, gain: gain, capTax: capTax, net: net };
  }

  // gap at year N (owner if sold minus renter)
  function gap(p, N) { var r = simulate(p); var yr = r.years[N - 1]; return yr.ownerNW - yr.renterNW; }

  // appreciation rate at which both paths tie at year N (bisection), or null
  function breakEvenApp(p, N) {
    var lo = -0.05, hi = 0.15;
    var f = function (a) { return gap(Object.assign({}, p, { app: a }), N); };
    var flo = f(lo), fhi = f(hi);
    if (flo > 0) return { below: true };
    if (fhi < 0) return { above: true };
    for (var k = 0; k < 60; k++) {
      var mid = (lo + hi) / 2, fm = f(mid);
      if (fm > 0) hi = mid; else lo = mid;
    }
    return { rate: (lo + hi) / 2 };
  }

  function sensitivity(p, N) {
    var base = gap(p, N);
    var tests = [
      ['app', 0.01], ['rate', 0.01], ['ret', 0.01], ['renterRent', 200, 'abs'], ['vacancy', 0.03], ['maint', 2000, 'abs']
    ];
    return { base: base, rows: tests.map(function (t) {
      var up = {}, dn = {};
      up[t[0]] = p[t[0]] + t[1]; dn[t[0]] = Math.max(0, p[t[0]] - t[1]);
      if (t[0] === 'rate') { up.rate2 = p.rate2 + t[1]; dn.rate2 = Math.max(0, p.rate2 - t[1]); }
      return { key: t[0], step: t[1], abs: t[2] === 'abs', up: gap(Object.assign({}, p, up), N) - base, down: gap(Object.assign({}, p, dn), N) - base };
    }) };
  }

  var api = { welcomeTax: welcomeTax, cmhcRate: cmhcRate, minDown: minDown, monthlyRate: monthlyRate, payment: payment,
    setup: setup, stress: stress, simulate: simulate, gap: gap, breakEvenApp: breakEvenApp, sensitivity: sensitivity, SALES_TAX: SALES_TAX };
  root.PlexEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
