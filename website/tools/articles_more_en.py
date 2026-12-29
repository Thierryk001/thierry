# English text of the articles added December 28, 2026. Figures checked at their official sources that day.
# Same format as articles_en.py, plus:
#   <h2 data-more>   this section starts closed (its text is still in the page)
#   {chart:name}     a chart from article_charts.py
#   short            the answer shown first
#   calc             calculators to link to (only shown when those pages exist on the site)

A = {}

A['firstbuyer'] = dict(
slug='first-time-home-buyer-quebec',
title='First-Time Home Buyer in Quebec: Savings Plans, Tax Credits and Refunds',
seo='First-Time Home Buyer Quebec 2027: FHSA, HBP and Tax Credits',
desc='What a first-time home buyer in Quebec can use in 2027: the FHSA, the RRSP Home Buyers\' Plan, two $1,400 tax credits, the welcome tax refund of up to $5,875 and the GST rebate.',
summary='The savings plans, tax credits and refunds available for a first home in Quebec, and how they work together.',
tags=['first-time home buyer', 'FHSA', 'CELIAPP', 'HBP', 'RAP', 'RRSP', 'tax credit', 'welcome tax refund', 'GST rebate', 'down payment', 'buying'],
related=['closing', 'stress', 'rentbuy'], calc=['downplan', 'welcome'],
short='A first-time buyer in Quebec can use two savings plans for the down payment, the FHSA and the RRSP Home Buyers\' Plan. After the purchase, tax credits can give back up to $8,675, including part of the welcome tax.',
body='''
<h2>The programs at a glance</h2>
<div class="tablewrap"><table class="txt"><thead><tr><th>Program</th><th>Maximum</th><th>Paid back?</th></tr></thead><tbody>
<tr><td>FHSA (first home savings account)</td><td>$40,000 of contributions, plus growth</td><td>No</td></tr>
<tr><td>RRSP Home Buyers' Plan (HBP)</td><td>$60,000 per person</td><td>Yes, over 15 years</td></tr>
<tr><td>Welcome tax refund, Quebec</td><td>$5,875 per home</td><td>No</td></tr>
<tr><td>Home buyers' credit, federal</td><td>$1,400 per home</td><td>No</td></tr>
<tr><td>First home credit, Quebec</td><td>$1,400 per home</td><td>No</td></tr>
<tr><td>GST rebate, new homes only</td><td>$50,000 per home</td><td>No</td></tr>
</tbody></table></div>

<h2>Who is a first-time buyer?</h2>
<p>In general, you are a first-time buyer if you have not lived in a home you owned <strong>this year or in the four calendar years before</strong>. Someone who owned a home long ago can qualify again.</p>
<p>For most programs, a home owned by your spouse or partner also counts, if you lived in it together.</p>

<h2>FHSA: save without paying tax</h2>
<ul>
<li>You can put in <strong>$8,000 a year</strong>, up to $40,000 in total.</li>
<li>Each contribution lowers your taxable income.</li>
<li>Money taken out for a first home is not taxed and is never paid back.</li>
<li>Your room starts only in the year you <strong>open the account</strong>.</li>
</ul>

<h2>Home Buyers' Plan: borrow from your own RRSP</h2>
<ul>
<li>You can take out up to <strong>$60,000</strong> from your RRSP without tax.</li>
<li>You pay it back to your RRSP over 15 years.</li>
<li>For a withdrawal made in 2027, repayment starts in <strong>2032</strong>.</li>
<li>If you miss a repayment, that amount is added to your taxable income.</li>
</ul>

<h2>The welcome tax refund</h2>
<p>Since January 1, 2026, Quebec refunds part of the welcome tax to first-time buyers. In Montreal, it covers the whole tax up to a price of about <strong>$462,000</strong>. It shrinks when the home is worth more than $750,000 and ends at $1,000,000.</p>
{chart:refund}

<h2 data-more>How the refund is calculated, and how to get it sooner</h2>
<p>Quebec refunds 100% of the first $5,000 of welcome tax, then 25% of the next $3,500. The most you can get is $5,875. The refund is reduced by 2.35% of the value above $750,000.</p>
<p>You must have paid the full tax and live in Quebec on December 31. You claim the refund with form TP-752.HA, sent with your Quebec tax return. It is paid even if you owe no income tax.</p>
<p>You can also ask for the money in advance. The request is due by <strong>December 1</strong> of the year you buy, and the expected refund must be more than $1,000.</p>

<h2 data-more>More rules for the FHSA and the Home Buyers' Plan</h2>
<p><strong>FHSA</strong></p>
<ul>
<li>You must be at least 18 and a resident of Canada to open one.</li>
<li>Contributions for a year must be made by December 31.</li>
<li>You can carry forward up to $8,000 of unused room, so the most you can add in one year is $16,000.</li>
<li>Going over your room costs 1% a month.</li>
<li>The account can stay open for 15 years at most.</li>
</ul>
<p><strong>Home Buyers' Plan</strong></p>
<ul>
<li>Money added to your RRSP in the 89 days before the withdrawal may not be deductible.</li>
<li>The start of repayment in the fifth year applies to first withdrawals made from 2022 to 2028.</li>
</ul>
<p>For both, you need a written agreement to buy or build. The home must be bought or built before October 1 of the year after the withdrawal, and you must plan to live in it within a year.</p>

<h2 data-more>If your spouse or partner already owns a home</h2>
<div class="tablewrap"><table class="txt"><thead><tr><th>Program</th><th>Does their home count against you?</th></tr></thead><tbody>
<tr><td>Opening an FHSA</td><td>Yes, if you lived in it and they are your spouse or partner when you open it</td></tr>
<tr><td>Taking money out of an FHSA</td><td>No. Only homes you owned count</td></tr>
<tr><td>Home Buyers' Plan</td><td>Yes</td></tr>
<tr><td>Federal and Quebec credits</td><td>Yes</td></tr>
<tr><td>Welcome tax refund</td><td>Yes, for a home you lived in while you were a couple</td></tr>
</tbody></table></div>
<p>For tax purposes, you are common-law partners after living together as a couple for 12 months, or sooner if you have a child together.</p>

<h2 data-more>Buying a new home: the GST rebate</h2>
<p>First-time buyers can get back all the GST on a new home of up to $1,000,000, for a maximum of $50,000. The rebate shrinks above that price and ends at $1,500,000.</p>
<p>The contract must be signed after March 19, 2025 and before 2031. In Quebec, the form is FP-2190.APH-V, and it is generally due within two years. This rebate does not apply to resale homes.</p>

<h2 data-more>Down payment and 30-year mortgages</h2>
<p>The minimum down payment on a home you will live in, with one or two units, is 5% of the first $500,000 and 10% of the rest, for a price under $1,500,000. This rule is for all buyers, not only first-time buyers.</p>
<p>With less than 20% down, you generally need mortgage insurance. First-time buyers can spread an insured mortgage over 30 years instead of 25.</p>
<p><strong>New on February 1, 2027:</strong> first-time buyers who put at least 20% down can also get an insured mortgage over 30 years, on a home worth less than $1,500,000. Until then, the limits are 25 years and $1,000,000.</p>

<h2 data-more>An example with numbers</h2>
<p><em>This example is hypothetical.</em></p>
<p>Alex and Sam are both first-time buyers. In 2027, they buy a condo in Montreal for $600,000 and each own half.</p>
<ul>
<li><strong>Down payment:</strong> $60,000. Each takes $20,000 from an FHSA and $10,000 from an RRSP.</li>
<li><strong>Welcome tax:</strong> $7,304. Quebec refunds $5,576, so the real cost is $1,728.</li>
<li><strong>Tax credits:</strong> $1,400 federal and $1,400 from Quebec, shared between them.</li>
<li><strong>Repayment:</strong> from 2032, each puts at least $667 a year back into their RRSP.</li>
</ul>
{FAQ}
<hr>
<p class="disc">This article is general information. It is not financial, tax or legal advice. Rules and amounts can change. The Canada Revenue Agency, Revenu Québec or a professional can confirm what applies to you.</p>
<h2>Sources</h2>
<ul class="sources">
<li>Canada Revenue Agency, <a href="https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account/definitions.html">Definitions for FHSAs</a>, <a href="https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account/withdrawals-transfers-out-your-fhsas.html">Withdrawals and transfers out of your FHSAs</a> and <a href="https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account/withdrawing-money-from-your-fhsa.html">Withdrawals, including with the Home Buyers' Plan</a></li>
<li>Autorité des marchés financiers, <a href="https://lautorite.qc.ca/en/general-public/investments/saving-plans/fhsa-tax-free-first-home-savings-account">FHSA</a></li>
<li>Canada Revenue Agency, <a href="https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/what-home-buyers-plan/participate-home-buyers-plan.html">How to participate in the Home Buyers' Plan</a> and <a href="https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/what-home-buyers-plan/repay-funds-withdrawn-rrsp-s-under-home-buyers-plan.html">How to repay it</a></li>
<li>Canada Revenue Agency, <a href="https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/line-31270-home-buyers-amount.html">Line 31270, Home buyers' amount</a> ($10,000), and Department of Finance Canada, <a href="https://www.canada.ca/en/department-finance/services/publications/report-impact-reducing-lowest-marginal-personal-income-tax-rate-non-refundable-tax-credits.html">14% rate for tax credits</a></li>
<li>Revenu Québec, <a href="https://www.revenuquebec.ca/fr/citoyens/credits-dimpot/credit-dimpot-pour-achat-dune-habitation/">Crédit d'impôt pour achat d'une habitation</a> and <a href="https://www.revenuquebec.ca/fr/salle-de-presse/nouvelles-fiscales/details/2026-04-21/instauration-dun-credit-dimpot-remboursable-pour-acces-a-la-propriete/">Crédit d'impôt pour accès à la propriété</a> (in French)</li>
<li>Revenu Québec, <a href="https://www.revenuquebec.ca/en/citizens/consumption-taxes/consumption-tax-rebates/owners-of-new-or-substantially-renovated-housing/first-time-home-buyers-gst-rebate/">First-Time Home Buyers' GST Rebate</a></li>
<li>CMHC, <a href="https://www.cmhc-schl.gc.ca/en/finance-and-investing/mortgage-loan-insurance/mortgage-loan-insurance-homeownership-programs/cmhc-purchase">CMHC Purchase</a> and <a href="https://www.cmhc-schl.gc.ca/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/mortgage-loan-insurance-homeownership-programs/home-start">CMHC Home Start</a></li>
<li>Financial Consumer Agency of Canada, <a href="https://www.canada.ca/en/financial-consumer-agency/services/mortgages/down-payment.html">Down payment</a></li>
<li>Department of Finance Canada, <a href="https://www.canada.ca/en/department-finance/news/2026/12/low-ratio-mortgage-insurance-rule-changes.html">Low Ratio Mortgage Insurance Rule Changes</a> (December 21, 2026)</li>
<li>Ville de Montréal, <a href="https://montreal.ca/en/articles/how-property-transfer-duties-are-calculated-9279">How property transfer duties are calculated</a></li>
</ul>
''',
faq=[
('Can I use the FHSA and the Home Buyers\' Plan for the same home?', 'Yes. Each person can use both, and each member of a couple has their own limits.'),
('I owned a home years ago. Can I qualify again?', 'Possibly. Most programs look at this year and the four calendar years before. If you did not live in a home you or your spouse owned during that time, you may qualify again.'),
('What if I never buy a home?', 'You can move the money from your FHSA to an RRSP without using your RRSP room. Otherwise, it is taxed when the account closes.'),
('Do I get the credits if I pay no income tax?', 'The two $1,400 credits only lower tax you would have paid, so they give nothing without tax to pay. The welcome tax refund is paid either way.'),
])

A['closing'] = dict(
slug='closing-costs-quebec',
title='Closing Costs in Quebec: What a Buyer Pays on Top of the Price',
seo='Closing Costs in Quebec 2027: Welcome Tax, Notary and Fees',
desc='The closing costs a home buyer pays in Quebec in 2027: welcome tax, notary, inspection, appraisal, tax on mortgage insurance and adjustments, with a $500,000 example in Montreal.',
summary='The welcome tax, the notary, the inspection and the other costs to plan for, with an example on a $500,000 home.',
tags=['closing costs', 'welcome tax', 'land transfer tax', 'droits de mutation', 'notary fees', 'inspection', 'mortgage insurance', 'buying'],
related=['firstbuyer', 'assessment', 'certificate'], calc=['welcome', 'mortgage'],
short='Besides the down payment, a buyer pays the welcome tax, the notary, an inspection and a few smaller costs. In the example below, for a $500,000 home in Montreal in 2027, that comes to about $8,800 with 20% down. Plan to pay it from your savings.',
body='''
<h2>What to plan for</h2>
{chart:closing}
<div class="tablewrap"><table class="txt"><thead><tr><th>Cost</th><th>How much</th><th>When</th></tr></thead><tbody>
<tr><td>Inspection</td><td>$500 or more</td><td>Before you buy</td></tr>
<tr><td>Appraisal, if the lender asks</td><td>$350 to $800 or more</td><td>Before you buy</td></tr>
<tr><td>Notary</td><td>$1,500 to $3,000</td><td>At signing</td></tr>
<tr><td>Taxes and fees the seller paid ahead</td><td>Depends on the date</td><td>At signing</td></tr>
<tr><td>Welcome tax</td><td>Depends on the price and the city</td><td>A bill after the sale</td></tr>
<tr><td>Moving</td><td>$500 to $2,000 or more</td><td>When you move</td></tr>
</tbody></table></div>

<h2>The welcome tax</h2>
<p>Every municipality in Quebec must charge this tax when a property changes owners, with a few exceptions. Its official name is transfer duties. In Montreal in 2027, it is:</p>
<div class="tablewrap"><table class="txt num"><thead><tr><th>Price of the home</th><th>Welcome tax</th></tr></thead><tbody>
<tr><td>$400,000</td><td>$4,065</td></tr><tr><td>$500,000</td><td>$5,565</td></tr><tr><td>$700,000</td><td>$9,304</td></tr><tr><td>$1,000,000</td><td>$15,304</td></tr>
</tbody></table></div>
<p>The city sends a bill after the sale. In Montreal, it is due <strong>within 30 days</strong>. First-time buyers can get back up to $5,875. See <a href="{link:firstbuyer}">First-time home buyer in Quebec</a>.</p>

<h2>With less than 20% down, there is one more cost</h2>
<p>The mortgage generally has to be insured. The insurance itself can be added to the loan. The Quebec tax on that insurance cannot, so you pay it in cash.</p>
<p>This tax goes from 9% to <strong>9.975%</strong> for premiums paid after December 31, 2026. On a $500,000 home with 10% down, it is $1,392.</p>

<h2 data-more>The same home with 20% or 10% down</h2>
<p><em>This example is hypothetical: a $500,000 condo in Montreal, bought in 2027. The notary, inspection and other costs are estimates.</em></p>
<div class="tablewrap"><table class="txt num"><thead><tr><th>Cost</th><th>20% down</th><th>10% down</th></tr></thead><tbody>
<tr><td>Welcome tax</td><td>$5,565</td><td>$5,565</td></tr>
<tr><td>Notary</td><td>$2,000</td><td>$2,000</td></tr>
<tr><td>Inspection</td><td>$700</td><td>$700</td></tr>
<tr><td>Appraisal and small fees</td><td>$500</td><td>$500</td></tr>
<tr><td>Tax on the mortgage insurance</td><td>None</td><td>$1,392</td></tr>
<tr><td><strong>Closing costs</strong></td><td><strong>$8,765</strong></td><td><strong>$10,157</strong></td></tr>
<tr><td>Down payment</td><td>$100,000</td><td>$50,000</td></tr>
<tr><td><strong>Cash needed</strong></td><td><strong>$108,765</strong></td><td><strong>$60,157</strong></td></tr>
</tbody></table></div>
<p>With 10% down, the insurance premium of $13,950 is added to the mortgage. Moving costs and adjustments with the seller are not included.</p>

<h2 data-more>How the welcome tax is calculated</h2>
<p>The tax is based on the <strong>highest</strong> of these three amounts:</p>
<ul>
<li>the price paid;</li>
<li>the price written in the deed of sale;</li>
<li>the municipal assessment multiplied by a factor set each year. In Montreal, it is 1.04 for 2027.</li>
</ul>
<p>Each part of that amount is taxed at its own rate. These are Montreal's rates for 2027:</p>
<div class="tablewrap"><table class="txt num"><thead><tr><th>Part of the amount</th><th>Rate</th></tr></thead><tbody>
<tr><td>Up to $64,400</td><td>0.5%</td></tr>
<tr><td>$64,400 to $322,600</td><td>1%</td></tr>
<tr><td>$322,600 to $552,300</td><td>1.5%</td></tr>
<tr><td>$552,300 to $1,104,700</td><td>2%</td></tr>
<tr><td>$1,104,700 to $2,136,500</td><td>2.5%</td></tr>
<tr><td>$2,136,500 to $3,113,000</td><td>3.5%</td></tr>
<tr><td>Above $3,113,000</td><td>4%</td></tr>
</tbody></table></div>
<p>Elsewhere in Quebec, the base rates for 2027 are 0.5%, 1% and 1.5%, with the same first two thresholds. A city can set a higher rate on the part above $500,000. A few transfers are exempt, such as those between parents and children. The city can then charge a smaller duty of up to $200.</p>

<h2 data-more>What the notary does</h2>
<p>The notary prepares the deed of sale and registers it. The buyer pays for this, unless the parties agree otherwise. The notary:</p>
<ul>
<li>checks that the seller has the right to sell;</li>
<li>prepares the deed of sale and, if there is a loan, the mortgage deed;</li>
<li>registers both with the land registry;</li>
<li>holds the money in a trust account and pays the seller's creditors, then the seller;</li>
<li>calculates what the buyer owes the seller for taxes and fees paid ahead.</li>
</ul>

<h2 data-more>Adjustments with the seller</h2>
<p>The seller has often paid municipal and school taxes ahead. You pay back the part that covers the time after the sale. The promise to purchase also provides for an adjustment of condo fees and fuel reserves. You need this money at signing.</p>

<h2 data-more>Mortgage insurance premiums</h2>
<p>The premium is a percentage of the loan. These are CMHC's standard rates for a mortgage of up to 25 years:</p>
<div class="tablewrap"><table class="txt num"><thead><tr><th>Down payment</th><th>Premium</th></tr></thead><tbody>
<tr><td>5% to 9.99%</td><td>4.00%</td></tr><tr><td>10% to 14.99%</td><td>3.10%</td></tr><tr><td>15% to 19.99%</td><td>2.80%</td></tr>
</tbody></table></div>
<p>With CMHC's 30-year option, each rate is 0.20 of a point higher.</p>

<h2 data-more>Ways to lower the cash you need</h2>
<ul>
<li><strong>Welcome tax refund:</strong> up to $5,875 for first-time buyers.</li>
<li><strong>Notary:</strong> compare a few quotes, and also their experience and availability.</li>
<li><strong>Inspection:</strong> skipping it costs less at first, but you lose information about the building. A defect that a careful buyer would have seen is also not a <a href="{link:defects}">hidden defect</a>. The OACIQ requires brokers to recommend an inspection to every buyer.</li>
</ul>
{FAQ}
<hr>
<p class="disc">This article is general information. It is not financial, legal or real estate advice. Some amounts are estimates. A notary or a lender can confirm the costs for your purchase.</p>
<h2>Sources</h2>
<ul class="sources">
<li>Ville de Montréal, <a href="https://montreal.ca/en/articles/how-property-transfer-duties-are-calculated-9279">How property transfer duties are calculated</a></li>
<li>Gouvernement du Québec, <a href="https://www.quebec.ca/gouvernement/gestion-municipale/finances-fiscalite-municipales/fiscalite/droits-mutations-immobilieres">Droits sur les mutations immobilières</a> (in French)</li>
<li>OACIQ, <a href="https://www.oaciq.com/en/pages/buyer-the-promise-to-purchase">The Promise to purchase</a> and <a href="https://www.oaciq.com/en/broker/professional-practices-guides/main-residential-real-estate-brokerage-forms/context-of-use-of-the-form-pp/declarations-and-obligations-common-to-the-buyer-and-the-seller-pp/">adjustments between the buyer and the seller</a></li>
<li>Éducaloi, <a href="https://educaloi.qc.ca/en/capsules/real-estate-role-notary">The Role of the Notary</a></li>
<li>Éducaloi, <a href="https://educaloi.qc.ca/en/capsules/buying-a-home-expenses/">Buying a Home: Expenses</a></li>
<li>National Bank, <a href="https://www.bnc.ca/particuliers/conseils/maison/frais-achat-maison.html">Frais d'achat d'une maison</a> (July 27, 2026, in French)</li>
<li>CMHC, <a href="https://www.cmhc-schl.gc.ca/en/consumers/home-buying/mortgage-loan-insurance-for-consumers/cmhc-mortgage-loan-insurance-cost">CMHC mortgage loan insurance cost</a></li>
<li>Revenu Québec, <a href="https://www.revenuquebec.ca/en/press-room/tax-news/details/2026-04-09/harmonization-of-the-insurance-premiums-tax-rate-with-the-qst-rate/">Insurance premiums tax rate</a> (April 9, 2026)</li>
<li>Revenu Québec, <a href="https://www.revenuquebec.ca/fr/salle-de-presse/nouvelles-fiscales/details/2026-04-21/instauration-dun-credit-dimpot-remboursable-pour-acces-a-la-propriete/">Crédit d'impôt pour accès à la propriété</a> (April 21, 2026, in French)</li>
</ul>
''',
faq=[
('Is the welcome tax paid at the notary\'s office?', 'No. The city sends a bill after the sale is registered. In Montreal, it is due within 30 days.'),
('Who pays the notary, the buyer or the seller?', 'The buyer pays for the deed of sale, its registration and the copies, unless the parties decide otherwise.'),
('Can closing costs be added to the mortgage?', 'The mortgage insurance premium can be added to the loan, but not the Quebec tax on it. For the other costs, plan to have the money ahead of time.'),
])

A['rentbuy'] = dict(
slug='rent-or-buy-montreal',
title='Rent or Buy in Montreal: Which One Leaves You With More Over 30 Years?',
seo='Rent or Buy in Montreal? A 30-Year Comparison (2027)',
desc='Is it better to rent or buy in Montreal? A 30-year example compares a $500,000 condo with a $2,200 rent, with the same monthly budget, and shows what changes the answer.',
summary='Two people with the same budget, one rents and one buys. Who has more after 30 years, and what changes the answer.',
tags=['rent or buy', 'renting', 'buying', 'Montréal', 'condo', 'investment', 'mortgage', 'rent increase'],
related=['closing', 'stress', 'fixedvar'], calc=['afford', 'mortgage'],
short='Neither one always wins. In the example below, the renter is ahead for the first six years, and the owner finishes ahead after 30 years, with about $2.13 million against $1.83 million. The example assumes that home prices and rents rise 3% a year, that investments earn 6% and that the mortgage rate stays at 4.75%. These are assumptions, not forecasts.',
body='''
<h2>The right comparison</h2>
<p>Comparing a rent with a mortgage payment is not enough. An owner also pays taxes, condo fees, insurance and repairs. A renter pays less at first, and can invest the difference.</p>
<p>So the fair question is this: with the <strong>same money spent each month</strong>, who has more at the end?</p>

<h2>The example</h2>
<p><em>This example is hypothetical.</em> Alex and Sam each have about $108,800 saved and spend the same total every month.</p>
<ul>
<li><strong>Alex buys</strong> a $500,000 condo in Montreal with 20% down.</li>
<li><strong>Sam rents</strong> a similar home for $2,200 a month and invests the savings.</li>
</ul>
<div class="tablewrap"><table class="txt num"><thead><tr><th>First month</th><th>Alex, owner</th><th>Sam, renter</th></tr></thead><tbody>
<tr><td>Mortgage or rent</td><td>$2,075</td><td>$2,200</td></tr>
<tr><td>Taxes, condo fees, insurance, repairs</td><td>$902</td><td>$25</td></tr>
<tr><td><strong>Cost of housing</strong></td><td><strong>$2,977</strong></td><td><strong>$2,225</strong></td></tr>
<tr><td>Invested</td><td>$1,000</td><td>$1,752</td></tr>
</tbody></table></div>

<h2>The result over 30 years</h2>
{chart:networth}
<p>With these assumptions, this is what happens:</p>
<p><strong>At first, the renter is ahead.</strong> Alex paid closing costs, and would pay fees to sell. Sam's savings grow from day one.</p>
<p><strong>From year seven, the owner is ahead.</strong> The home gains value on its full price, not only on the down payment. The mortgage payment stays the same while the rent rises.</p>

<h2>What changes the answer</h2>
<ul>
<li><strong>Investment returns.</strong> At about 7% a year instead of 6%, the two finish about even.</li>
<li><strong>Rent.</strong> If rent rises 2% a year instead of 3%, the renter finishes slightly ahead.</li>
<li><strong>Discipline.</strong> If the renter invests only $1,000 a month, like the owner, the renter finishes with about $1.60 million.</li>
</ul>

<h2 data-more>All the assumptions</h2>
<div class="tablewrap"><table class="txt"><thead><tr><th>Item</th><th>Assumption</th></tr></thead><tbody>
<tr><td>Closing costs</td><td>$8,765, with Montreal's 2027 welcome tax</td></tr>
<tr><td>Mortgage</td><td>$400,000 at 4.75% over 30 years, with the same rate the whole time</td></tr>
<tr><td>Municipal and school taxes</td><td>0.8% of the home's value a year</td></tr>
<tr><td>Condo fees</td><td>$325 a month, rising 3% a year</td></tr>
<tr><td>Repairs and special assessments</td><td>0.5% of the home's value a year</td></tr>
<tr><td>Insurance</td><td>$35 a month for the owner, $25 for the renter, rising 3% a year</td></tr>
<tr><td>Rent</td><td>Rises 3% a year</td></tr>
<tr><td>Home price</td><td>Rises 3% a year</td></tr>
<tr><td>Investments</td><td>Grow 6% a year, after fees, with no tax counted</td></tr>
<tr><td>Selling costs</td><td>5% of the home's value</td></tr>
</tbody></table></div>
<p><strong>Where do these numbers come from?</strong> The 2026 guidelines of the Institute of Financial Planning and FP Canada are a benchmark for long-term projections. They suggest that home prices rise 3.1% a year and find the same increase reasonable for rents. For Canadian, American and other developed-market stocks, they suggest 6.3% to 6.6% a year before fees. The example therefore assumes a portfolio made up mostly of stocks.</p>
<p>For taxes, Montreal's 2027 rates and the school tax add up to about 0.72% to 0.84% of the assessed value, depending on the borough (author's calculation). The rent, condo fees, repairs, insurance, selling costs and mortgage rate are numbers chosen for the example, not statistics.</p>

<h2 data-more>The numbers, year by year</h2>
<p>What each person has after selling costs, with investments included.</p>
<div class="tablewrap"><table class="txt num"><thead><tr><th>End of year</th><th>Alex, owner</th><th>Sam, renter</th></tr></thead><tbody>
<tr><td>1</td><td>$107,800</td><td>$136,979</td></tr>
<tr><td>5</td><td>$254,397</td><td>$262,487</td></tr>
<tr><td>10</td><td>$478,409</td><td>$452,791</td></tr>
<tr><td>20</td><td>$1,112,969</td><td>$985,775</td></tr>
<tr><td>30</td><td>$2,127,463</td><td>$1,828,572</td></tr>
</tbody></table></div>
<p>From year 17, the rent costs more each month than owning.</p>

<h2 data-more>Other scenarios</h2>
<p>This table shows how far ahead the owner is after 30 years. A minus sign means the renter is ahead.</p>
<div class="tablewrap"><table class="txt num"><thead><tr><th>Home prices rise</th><th>Investments earn 4%</th><th>6%</th><th>8%</th></tr></thead><tbody>
<tr><td>2% a year</td><td>$466,973</td><td>$92,103</td><td>−$550,799</td></tr>
<tr><td>3% a year</td><td>$690,228</td><td>$298,891</td><td>−$366,055</td></tr>
<tr><td>4% a year</td><td>$994,973</td><td>$584,938</td><td>−$104,835</td></tr>
</tbody></table></div>

<h2 data-more>Rents and taxes in Montreal</h2>
<ul>
<li><strong>Vacancy:</strong> 5.0% of rental apartments were empty in 2026, according to CMHC.</li>
<li><strong>Two-bedroom rents:</strong> new tenants paid $1,590 on average, against $1,332 for tenants who stayed, according to CMHC. The example uses $2,200, a higher rent chosen for a home comparable to a $500,000 condo.</li>
<li><strong>Rent increases:</strong> for 2026, the base percentage used by Quebec's housing tribunal (TAL) was 3.1%. The 2027 percentage was not published yet on December 28, 2026.</li>
<li><strong>Property tax:</strong> the City of Montreal announced an average increase of 6.5% in property tax charges for residential buildings in 2027.</li>
</ul>

<h2 data-more>What the example leaves out</h2>
<ul>
<li>The mortgage rate can change at each renewal.</li>
<li>First-time buyer programs would help the owner. See <a href="{link:firstbuyer}">First-time home buyer in Quebec</a>.</li>
<li>Large repairs can cost more than 0.5% a year.</li>
<li>Tax on investments is not counted. A non-registered account or an RRSP withdrawal can lead to tax.</li>
<li>An owner who moves often pays closing and selling costs each time.</li>
<li>Home prices and investments do not rise in a straight line. Both can fall for years.</li>
</ul>
{FAQ}
<hr>
<p class="disc">This article is general information. It is not financial, legal or real estate advice. The example is hypothetical and the result depends entirely on the assumptions.</p>
<h2>Sources</h2>
<ul class="sources">
<li>CMHC, <a href="https://www.cmhc-schl.gc.ca/professionals/housing-markets-data-and-research/market-reports/rental-market-reports-major-centres?selected=montrealDiv">2026 Rental Market Report, Montréal</a> (December 2026)</li>
<li>Tribunal administratif du logement, <a href="https://www.tal.gouv.qc.ca/en/renewal-of-the-lease-and-fixing-of-rent/applicable-percentages-to-the-criteria-for-the-fixing-of-rent">Applicable percentages for the fixing of rent</a></li>
<li>Institute of Financial Planning and FP Canada, <a href="https://institutpf.org/assets/Documents/Normes-projection/InstituteFP-PAG2026.pdf">2026 Projection Assumption Guidelines</a> (April 2026)</li>
<li>Ville de Montréal, <a href="https://montreal.ca/en/articles/2027-tax-rates-122748">2027 tax rates</a> and <a href="https://montreal.ca/articles/budget-2027-et-pdi-2027-2036-de-montreal-122187">2027 budget</a> (in French)</li>
<li>Comité de gestion de la taxe scolaire de l'île de Montréal, <a href="https://www.cgtsim.qc.ca/en/understanding-school-tax/">Understanding school tax</a> (2026-2027)</li>
<li>Ville de Montréal, <a href="https://montreal.ca/en/articles/how-property-transfer-duties-are-calculated-9279">How property transfer duties are calculated</a></li>
<li>30-year projection: author's calculations from the assumptions above</li>
</ul>
''',
faq=[
('Is rent money lost?', 'Not exactly. Rent pays for housing. An owner also has costs that build no wealth, such as interest, taxes, fees and repairs. In the example, they come to about $2,470 a month in the first year, a little more than the rent.'),
('How long should you stay for buying to pay off?', 'In this example, with these assumptions, about seven years. Slower price growth or higher costs would make it longer.'),
('Does this apply to a plex?', 'Not directly. The owner of a plex also collects rent, which changes the calculation.'),
])

A['stress'] = dict(
slug='mortgage-stress-test-canada',
title='Mortgage Stress Test: Why the Bank Lends Less Than You Expect',
seo='Mortgage Stress Test in Canada 2027: How It Works | Thierry Knafo',
desc='How the mortgage stress test works in Canada: the 5.25% or rate plus 2% rule, the 39% and 44% debt limits, when it applies, and how much it lowers the loan you can get.',
summary='How the bank decides how much it can lend, and why it uses a rate higher than the one you pay.',
tags=['stress test', 'mortgage', 'qualifying rate', 'OSFI', 'GDS', 'TDS', 'affordability', 'income', 'renewal'],
related=['fixedvar', 'firstbuyer', 'closing'], calc=['afford', 'mortgage'],
short='Before it lends, a bank checks that you could make the payments at a higher rate than the one you will pay. The test uses your rate plus 2 points, or 5.25%, whichever is higher. In the example below, that lowers the largest possible loan by about 17%.',
body='''
<h2>How the test works</h2>
<ol>
<li><strong>Find the test rate.</strong> If your rate is 4.44%, the bank tests you at 6.44%.</li>
<li><strong>Calculate the payment</strong> at that higher rate.</li>
<li><strong>Compare it with your income.</strong> With mortgage insurance from CMHC, housing costs can take up to 39% of your income before tax, and all your debts together up to 44%.</li>
</ol>
<p>If you go over a limit, the bank lends less.</p>

<h2>You do not pay the test rate</h2>
<p>On a $400,000 mortgage over 25 years, the payment at 4.44% is <strong>$2,201</strong> a month. At 6.44%, it would be $2,665. You pay $2,201. The bank only checks that you could handle the higher amount.</p>

<h2>How much it lowers your loan</h2>
{chart:stress}

<h2>When it applies</h2>
<div class="tablewrap"><table class="txt"><thead><tr><th>Situation</th><th>Stress test?</th></tr></thead><tbody>
<tr><td>Buying with less than 20% down</td><td>Yes</td></tr>
<tr><td>Buying with 20% down or more, at a bank</td><td>Yes</td></tr>
<tr><td>Refinancing or borrowing more</td><td>Yes</td></tr>
<tr><td>Renewing with the same lender</td><td>No</td></tr>
<tr><td>Changing lender at renewal, with the same balance and the same number of years left</td><td>No</td></tr>
</tbody></table></div>

<h2 data-more>What changes the amount you can borrow</h2>
<p>Take a household with an income of $150,000, a rate of 4.44% and no debts. The largest loan is about $672,000. Here is what one change does:</p>
<div class="tablewrap"><table class="txt num"><thead><tr><th>Change</th><th>Largest loan</th></tr></thead><tbody>
<tr><td>30 years instead of 25</td><td>about $719,000</td></tr>
<tr><td>Variable rate of 3.95%</td><td>about $703,000</td></tr>
<tr><td>Condo fees of $400 a month</td><td>about $642,000</td></tr>
<tr><td>Loan payments of $1,200 a month</td><td>about $585,000</td></tr>
</tbody></table></div>
<p>Paying off a car loan or a credit card before you apply can make a real difference.</p>
<p><strong>New on February 1, 2027:</strong> first-time buyers and buyers of new homes who put at least 20% down can get an insured mortgage over 30 years, on a home worth less than $1,500,000.</p>

<h2 data-more>What counts in the two limits</h2>
<ul>
<li><strong>The 39% limit (GDS):</strong> the mortgage payment at the test rate, property taxes, heating and half of the condo fees.</li>
<li><strong>The 44% limit (TDS):</strong> the same costs, plus car loans, student loans, credit cards and lines of credit.</li>
</ul>
<p>These are CMHC's limits for the mortgages it insures. The example in this article uses them.</p>

<h2 data-more>Why the test exists</h2>
<p>In Canada, a typical mortgage is paid off over 25 years, with a five-year term, according to the Bank of Canada. You therefore renew several times, at rates nobody knows in advance. The test checks that you could still pay if rates were higher.</p>
<p>It happened recently. Between March 2022 and July 2023, the Bank of Canada raised its rate from 0.25% to 5%.</p>

<h2 data-more>Credit unions and limits on lenders</h2>
<p>Credit unions such as Desjardins answer to Quebec's regulator, the Autorité des marchés financiers (AMF), not to the federal regulator (OSFI). The AMF's guideline sets a similar test: your rate plus a margin, or 5.25%, whichever is higher.</p>
<p>OSFI also limits how many large loans a bank can give compared with borrowers' incomes. That limit is on the bank's whole portfolio, not on each borrower.</p>

<h2 data-more>How the example was calculated</h2>
<p>The example assumes a five-year fixed rate of 4.44%, a 25-year mortgage, property taxes of $300 a month, heating of $100 a month and no other debts. Interest is compounded twice a year.</p>
{FAQ}
<hr>
<p class="disc">This article is general information. It is not financial advice. A lender or a mortgage broker can calculate the amount for your situation.</p>
<h2>Sources</h2>
<ul class="sources">
<li>OSFI, <a href="https://www.osfi-bsif.gc.ca/en/supervision/financial-institutions/banks/minimum-qualifying-rate-uninsured-mortgages">Minimum qualifying rate for uninsured mortgages</a></li>
<li>OSFI, <a href="https://www.osfi-bsif.gc.ca/en/guidance/guidance-library/osfi-exempts-uninsured-mortgage-straight-switches-prescribed-mqr-implements-portfolio-lti-limits">Straight switches and loan-to-income limits</a> (November 21, 2024)</li>
<li>CMHC, <a href="https://www.cmhc-schl.gc.ca/en/finance-and-investing/mortgage-loan-insurance/mortgage-loan-insurance-homeownership-programs/cmhc-purchase">CMHC Purchase</a> and <a href="https://www.cmhc-schl.gc.ca/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/calculating-gds-tds">Calculating GDS / TDS</a></li>
<li>Autorité des marchés financiers, <a href="https://lautorite.qc.ca/fileadmin/lautorite/reglementation/lignes-directrices-assurance/ligne-directrice-pretshypothecaires-residentiels_an.pdf">Residential Hypothecary Lending Guideline</a></li>
<li>Bank of Canada, <a href="https://www.bankofcanada.ca/2024/11/canadas-mortgage-market-a-question-of-balance/">Canada's mortgage market</a> and <a href="https://www.bankofcanada.ca/2024/11/staff-analytical-note-2024-25/">the 2022 and 2023 rate increases</a> (November 2024)</li>
<li>Department of Finance Canada, <a href="https://www.canada.ca/en/department-finance/news/2026/12/low-ratio-mortgage-insurance-rule-changes.html">Low Ratio Mortgage Insurance Rule Changes</a> (December 21, 2026)</li>
<li>nesto, <a href="https://www.nesto.ca/mortgage-rates/location/quebec/montreal/">Mortgage rates in Montreal</a> (rates shown on December 24, 2026)</li>
</ul>
''',
faq=[
('Does the stress test apply when I renew?', 'Not if you stay with the same lender. Since November 21, 2024, it also does not apply if you move to another lender with the same balance and the same number of years left.'),
('Is the minimum still 5.25%?', 'Yes, as of December 28, 2026. The federal regulator reviews it at least once a year.'),
('Does a variable rate help me borrow more?', 'It can, when the variable rate is lower than the fixed rate. The payment can then go up if rates rise.'),
('Is it different in Quebec?', "The federal rules apply to banks across Canada. Quebec's credit unions follow the AMF's guideline, which sets a similar test."),
])

A['fixedvar'] = dict(
slug='fixed-or-variable-mortgage-rate',
title='Fixed or Variable Mortgage Rate: How to Compare Them',
seo='Fixed or Variable Mortgage Rate in Canada: 2027 Comparison',
desc='Fixed or variable mortgage rate? How each one works, where rates stand at the end of December 2026, and what a $400,000 mortgage costs if rates rise, fall or stay the same.',
summary='How each type of rate works, and what a $400,000 mortgage costs if rates rise, fall or stay the same.',
tags=['fixed rate', 'variable rate', 'mortgage', 'prime rate', 'Bank of Canada', 'interest', 'penalty', 'trigger rate'],
related=['stress', 'rentbuy', 'closing'], calc=['mortgage', 'renew'],
short='A fixed rate stays the same for the whole term. A variable rate goes up or down with the Bank of Canada\'s rate. In late December 2026, variable rates start lower, but the Bank of Canada has just raised its rate twice in a row.',
body='''
<h2>The difference</h2>
<div class="tablewrap"><table class="txt"><thead><tr><th></th><th>Fixed rate</th><th>Variable rate</th></tr></thead><tbody>
<tr><td><strong>Today</strong></td><td>Starts higher</td><td>Starts lower</td></tr>
<tr><td><strong>If rates rise</strong></td><td>Nothing changes until renewal</td><td>You pay more interest</td></tr>
<tr><td><strong>If rates fall</strong></td><td>Nothing changes until renewal</td><td>You pay less interest</td></tr>
<tr><td><strong>Ending early</strong></td><td>Can cost a lot</td><td>Usually three months of interest</td></tr>
</tbody></table></div>

<h2>Where rates stand</h2>
<ul>
<li><strong>Bank of Canada rate:</strong> 2.75% since December 9, 2026. The next decision is on January 27, 2027.</li>
<li><strong>Prime rate:</strong> 4.95%. Variable rates are based on it.</li>
<li><strong>Five-year rates in Montreal:</strong> about <strong>4.44% fixed</strong> and <strong>3.95% variable</strong>. These are one online lender's rates for insured mortgages on December 24, 2026. Yours can differ.</li>
</ul>

<h2>An example: a $400,000 mortgage</h2>
<p><em>This example is hypothetical.</em> It shows the interest paid over a five-year term.</p>
{chart:interest}
<p>If rates stay the same, the variable rate saves about $8,700. If the prime rate goes up by 1 point early in the term, it costs about $9,500 more than the fixed rate.</p>
<p>The balance point is close: a rise of <strong>less than half a point</strong> that lasts the whole term makes the two about equal.</p>

<h2 data-more>The monthly payment in each case</h2>
<div class="tablewrap"><table class="txt num"><thead><tr><th>Case</th><th>First payment</th><th>Last payment</th></tr></thead><tbody>
<tr><td>Fixed at 4.44%</td><td>$2,201</td><td>$2,201</td></tr>
<tr><td>Variable, rates fall 1 point</td><td>$2,100</td><td>$1,889</td></tr>
<tr><td>Variable, no change</td><td>$2,100</td><td>$2,100</td></tr>
<tr><td>Variable, rates rise 1 point</td><td>$2,100</td><td>$2,325</td></tr>
<tr><td>Variable, rates rise 2 points</td><td>$2,100</td><td>$2,557</td></tr>
</tbody></table></div>

<h2 data-more>Two kinds of variable mortgages</h2>
<p><strong>The payment changes.</strong> When rates go up, your payment goes up. You keep paying off the loan on schedule.</p>
<p><strong>The payment stays the same.</strong> When rates go up, more of your payment goes to interest and less to the loan. If rates rise enough, you reach the <strong>trigger rate</strong>, and the lender can raise your payment. The trigger rate is written in your contract.</p>

<h2 data-more>What it costs to end the mortgage early</h2>
<p>A sale, a move or a separation can lead you to end your mortgage before the term is over.</p>
<ul>
<li><strong>Variable rate:</strong> the penalty is usually three months of interest.</li>
<li><strong>Fixed rate:</strong> it is usually the higher of three months of interest or the interest rate differential. The differential pays the lender for what it loses when rates have gone down. In one AMF example, the penalty is $3,280 on a balance of $200,000 with four years left.</li>
</ul>
<p>The calculation varies slightly from one lender to another. Your contract explains it, and you can ask the lender to do it for you.</p>

<h2 data-more>Other options</h2>
<ul>
<li><strong>A shorter fixed term,</strong> of one to three years, brings the renewal sooner.</li>
<li><strong>A combined mortgage</strong> has one part fixed and one part variable. It can be harder to move to another lender.</li>
<li><strong>Switching to fixed.</strong> Some variable-rate mortgages let you change to a fixed rate during the term, usually for a fee and under certain conditions. The new rate may be higher.</li>
</ul>

<h2 data-more>What moves each rate</h2>
<p>Variable rates follow the prime rate, which moves with the Bank of Canada's rate. Fixed rates are generally benchmarked to the yields of five-year Government of Canada bonds, so they can change even when the Bank of Canada does not move.</p>
<p>According to Statistics Canada, inflation was 3.1% in October 2026 and 2.4% in November. Nobody knows in advance where rates will go.</p>

<h2 data-more>How the example was calculated</h2>
<p>The mortgage is $400,000 over 25 years, starting in January 2027. The variable rate is the prime rate minus 1.00%, and the payment changes with the rate. Rates move by 0.25 point at a time during 2027, then stay the same. Interest is compounded twice a year for the fixed rate and monthly for the variable rate. Fees and penalties are not included.</p>
{FAQ}
<hr>
<p class="disc">This article is general information. It is not financial advice. Rates change often. A lender or a mortgage broker can give you the rates and conditions for your situation.</p>
<h2>Sources</h2>
<ul class="sources">
<li>Bank of Canada, <a href="https://www.bankofcanada.ca/2026/12/fad-press-release-2026-12-09/">Policy rate decision of December 9, 2026</a></li>
<li>Financial Consumer Agency of Canada, <a href="https://www.canada.ca/en/financial-consumer-agency/services/mortgages/interest-on-mortgages.html">Interest on mortgages</a></li>
<li>Autorité des marchés financiers, <a href="https://lautorite.qc.ca/en/general-public/personal-finances/mortgages/penalties-for-breaking-your-mortgage">Penalties for breaking your mortgage</a></li>
<li>nesto, <a href="https://www.nesto.ca/mortgage-rates/location/quebec/montreal/">Mortgage rates in Montreal</a> (rates shown on December 24, 2026)</li>
<li>Bank of Canada, <a href="https://www.bankofcanada.ca/2024/11/canadas-mortgage-market-a-question-of-balance/">Canada's mortgage market</a>, <a href="https://www.bankofcanada.ca/2020/05/whats-behind-your-mortgage-rate/">What's behind your mortgage rate</a> and <a href="https://www.bankofcanada.ca/2026/07/bank-canada-publishes-2027-schedule-policy-interest-rate-announcements-other-major-publications/">2027 schedule</a></li>
<li>Statistics Canada, <a href="https://www150.statcan.gc.ca/n1/daily-quotidien/261214/dq261214a-eng.htm">Consumer Price Index, November 2026</a> (December 14, 2026)</li>
</ul>
''',
faq=[
('Which one costs less over five years?', 'It depends on how rates move, and nobody knows that in advance. In the example, a change of less than half a point is enough to reverse the result.'),
('How often can a variable rate change?', "The Bank of Canada has scheduled eight decisions in 2027. A variable rate usually changes after a decision that moves the bank's rate."),
('Do I still have to pass the stress test?', 'Yes, with both types of rate. The bank tests you at your rate plus 2 points, or 5.25%, whichever is higher.'),
])

A['markets'] = dict(
slug='buyers-market-or-sellers-market',
title='Buyer\'s Market or Seller\'s Market: What Is the Difference?',
seo='Buyer\'s Market vs. Seller\'s Market in Quebec | Thierry Knafo',
desc='What a buyer\'s market, a seller\'s market and a balanced market are, how months of inventory measures them in Quebec, what each one changes for you, and where Montreal stands.',
summary='What each market means for buyers and sellers, how it is measured, and where Montreal stands at the end of 2026.',
tags=['buyer\'s market', 'seller\'s market', 'balanced market', 'months of inventory', 'Montréal', 'market', 'negotiation', 'buying', 'selling'],
related=['assessment', 'values', 'rentbuy'], calc=[],
short='In a seller\'s market, there are more buyers than homes for sale, so sellers have the advantage. In a buyer\'s market, there are more homes than buyers, so buyers have more choice and more room to negotiate. In a balanced market, neither side has a clear advantage.',
body='''
<h2>How it is measured in Quebec</h2>
<p>Quebec's real estate brokers' association (QPAREB) looks at <strong>months of inventory</strong>. That is the time it would take to sell every home now listed, at the pace of the last 12 months.</p>
{chart:scale}
<p>For example, an area has 1,200 homes for sale and 150 sales a month. 1,200 ÷ 150 = <strong>8 months</strong>, which is a balanced market.</p>

<h2>What changes for you</h2>
<div class="tablewrap"><table class="txt"><thead><tr><th></th><th>Seller's market</th><th>Buyer's market</th></tr></thead><tbody>
<tr><td><strong>Choice</strong></td><td>Few homes, many buyers</td><td>Many homes, fewer buyers</td></tr>
<tr><td><strong>Price growth</strong></td><td>Generally high</td><td>Generally low, sometimes negative</td></tr>
<tr><td><strong>Offers</strong></td><td>Several offers are possible, sometimes above the asking price and with few conditions</td><td>The buyer has more bargaining power</td></tr>
</tbody></table></div>
<p class="cnote">According to QPAREB for prices, and the Canadian Real Estate Association for offers.</p>

<h2>Where Montreal stands</h2>
<p>In November 2026, sales in the Montreal area were lower than a year earlier, and there were more homes for sale. According to QPAREB:</p>
<ul>
<li><strong>Condos and plexes on the Island of Montreal:</strong> balanced market.</li>
<li><strong>Everywhere else in the area:</strong> sellers still had the advantage, but less than before.</li>
</ul>
<p>So two buyers in the same region, in the same month, can face very different markets.</p>

<h2 data-more>The risk of dropping a condition</h2>
<p>In a seller's market, some buyers remove conditions to make their offer stronger. This moves the risk to them.</p>
<ul>
<li><strong>Without an inspection condition,</strong> you may have to buy even if the inspection finds a serious problem.</li>
<li><strong>Without a financing condition,</strong> you may be bound to buy even if you do not get the loan you wanted.</li>
</ul>
<p>Once both parties have signed, an offer is very hard to cancel, according to Éducaloi. The risk is greater when the home is also sold <a href="{link:warranty}">without legal warranty</a>.</p>

<h2 data-more>The rest of Quebec</h2>
<p>In the third quarter of 2026, QPAREB reported that sellers were still in a strong position in every large urban area of the province. In the Quebec City area, they kept a clear advantage, although less than a year before.</p>

<h2 data-more>National numbers use another scale</h2>
<p>The Canadian Real Estate Association (CREA) uses its own limits. For Canada, a seller's market is under 3.6 months of inventory and a buyer's market is over 6.4 months. In November 2026, Canada was at <strong>5.3 months</strong>, which is balanced.</p>
<p>CREA also compares sales with new listings. A ratio between about 45% and 65% is balanced. It was 47.1% in November 2026.</p>
<p>Do not compare a national number with Quebec's limits. The two associations do not use the same scale.</p>

<h2 data-more>What these numbers do not tell you</h2>
<ul>
<li>They look back over 12 months, so a market can turn before the number does.</li>
<li>They are averages. One street or one type of home can be very different.</li>
<li>They do not give the value of a specific home.</li>
<li>They do not predict prices.</li>
</ul>
{FAQ}
<hr>
<p class="disc">This article is general information. It is not financial, legal or real estate advice. Market conditions change.</p>
<h2>Sources</h2>
<ul class="sources">
<li>QPAREB, <a href="https://com.apciq.ca/fsmi-stats/definitions/fsmi-definitions-en.pdf">Definitions of inventory and market conditions</a></li>
<li>QPAREB, <a href="https://www.globenewswire.com/news-release/2026/12/04/3415539/0/en/montreal-cma-supply-growth-accelerates-as-buyers-take-a-cautious-approach.html">Montreal area, November 2026</a> (December 4, 2026)</li>
<li>QPAREB, <a href="https://www.globenewswire.com/news-release/2026/10/14/3380962/0/en/quebec-s-residential-real-estate-market-continues-to-transition-yet-most-markets-remain-seller-friendly.html">Quebec, third quarter of 2026</a> (October 14, 2026)</li>
<li>CREA, <a href="https://creastats.crea.ca/en-CA/">National statistics for November 2026</a> (December 15, 2026) and <a href="https://www.crea.ca/cafe/what-does-a-sellers-market-mean-for-buyers/">What does a seller's market mean for buyers?</a></li>
<li>Éducaloi, <a href="https://educaloi.qc.ca/capsules/offre-achat-6-choses-a-verifier/">Faire une offre d'achat : 6 choses à vérifier</a> (in French)</li>
</ul>
''',
faq=[
("Is a buyer's market the best time to buy?", 'It gives you more choice and more room to negotiate, but prices can also fall after you buy.'),
('Where can I find the numbers for my area?', 'QPAREB publishes them by region and type of home on its website.'),
])

A['defects'] = dict(
slug='hidden-defects-quebec',
title='Hidden Defects in Quebec: What the Seller Owes You',
seo='Hidden Defects in Quebec (Vices Cachés): What a Buyer Can Do',
desc='Found a hidden defect after buying a home in Quebec? The four conditions, the written notice, the three-year time limit, what you can claim, and sales without legal warranty.',
summary='What counts as a hidden defect, what to do when you find one, and how long you have to act.',
tags=['hidden defects', 'vices cachés', 'latent defects', 'legal warranty', 'garantie légale', 'notice', 'small claims', 'inspection', 'Civil Code', 'buying', 'selling'],
related=['warranty', 'ds', 'certificate'], calc=[],
short='A seller must answer for serious defects that were there before the sale and that you could not have known about. You must tell the seller in writing soon after you find the problem. You generally have three years from that day to go to court.',
body='''
<h2>What counts as a hidden defect</h2>
<p>All four conditions must be met:</p>
<ol>
<li><strong>It is hidden.</strong> A careful buyer could not have seen it.</li>
<li><strong>It is serious.</strong> With this problem, you would not have bought the home, or not at that price.</li>
<li><strong>It was there before the sale,</strong> even if it showed up later.</li>
<li><strong>You did not know about it.</strong></li>
</ol>
<p>A crack in the foundation behind a finished wall can qualify. A problem you could see during the visit does not.</p>

<h2>What to do when you find one</h2>
{chart:steps}
<p>Except for urgent work, the seller must have a chance to see the problem <strong>before it is repaired</strong>. If you repair first, you may have to pay for the work yourself.</p>

<h2>What you can ask for</h2>
<p>Depending on the situation, you can ask for:</p>
<ul>
<li><strong>Money:</strong> a lower price, or the cost of the repairs.</li>
<li><strong>Cancelling the sale,</strong> unless the problem is minor.</li>
<li><strong>Damages,</strong> if the seller knew about the defect or could not have been unaware of it.</li>
</ul>

<h2>If the home was sold without legal warranty</h2>
<p>When a home is sold "without legal warranty, at the buyer's own risk", you lose most of this protection. The seller can even have known about a problem and said nothing. You would have to prove <strong>fraud</strong>, which means that the seller deliberately misled you.</p>
<p>Builders and other professional sellers cannot use this clause. See <a href="{link:warranty}">Why are so many Quebec homes sold without legal warranty?</a></p>

<h2 data-more>The role of the inspection</h2>
<p>The law expects you to be a careful buyer. An inspection by a professional is not required, but a defect that a careful look would have shown is not covered.</p>
<ul>
<li>If you see a sign, such as a stain, a crack or a smell, it is wise to look further before you buy.</li>
<li>A defect you knew about before buying, for example from the inspection report, is not covered.</li>
</ul>
<p>The seller's written answers matter too. See <a href="{link:ds}">the Declarations by the seller</a>.</p>

<h2 data-more>The time limits in detail</h2>
<ul>
<li><strong>Written notice:</strong> within a reasonable time after you find the defect. As a general rule, Éducaloi says six months is reasonable. It can be longer, for example when the problem only shows in one season.</li>
<li><strong>Going to court:</strong> three years from the day you found the defect, not from the day you bought.</li>
<li><strong>A defect that appears slowly:</strong> the time for the notice starts when you could suspect how serious and how large it was. It is safer to act early.</li>
</ul>

<h2 data-more>An example</h2>
<p><em>This example is hypothetical.</em></p>
<p>You buy a house in Laval in June 2026. In April 2027, water comes into the finished basement. Behind the wall, you find an old crack in the foundation with traces of an earlier repair. An expert estimates the work at $28,000.</p>
<ul>
<li><strong>Right away:</strong> take photos, stop the water and keep the receipts.</li>
<li><strong>In the next few weeks:</strong> write to the seller and invite them to come and see it.</li>
<li><strong>Then:</strong> ask an expert if the problem existed before the sale.</li>
<li><strong>Without an agreement:</strong> send a formal demand letter, then file a claim before April 2030.</li>
</ul>
<p>The old repair could help show that the seller knew.</p>

<h2 data-more>Small claims or regular court</h2>
<p>The Small Claims Division hears claims of up to <strong>$15,000</strong>, not counting interest. In general, people must represent themselves there, without a lawyer. A larger claim goes to a regular court, unless you lower it to that amount. Mediation is mandatory and free, for up to three hours, for claims of $5,000 or less. Above that, it is optional.</p>

<h2 data-more>If you are the seller</h2>
<p>Tell the buyer about the problems you know, in writing. The warranty does not cover a defect the buyer knows about. According to the OACIQ, the seller's declarations form may decrease the risk of being sued.</p>
{FAQ}
<hr>
<p class="disc">This article is general information. It is not legal advice. The Civil Code is summarized, not quoted. Each case depends on its facts, and a lawyer or a notary can assess yours.</p>
<h2>Sources</h2>
<ul class="sources">
<li>Éducaloi, <a href="https://educaloi.qc.ca/en/capsules/hidden-defects-in-homes/">Hidden Defects in Homes</a> and <a href="https://educaloi.qc.ca/en/capsules/hidden-defects-in-buildings-what-can-you-do">What Can You Do?</a></li>
<li>OACIQ, <a href="https://www.oaciq.com/en/general-public/your-protections/shedding-light-on-hidden-defects/">Shedding light on hidden defects</a> and <a href="https://www.oaciq.com/en/general-public/residential-sale/the-legal-warranty-of-ownership-and-quality/">The legal warranty of ownership and quality</a></li>
<li>OACIQ, <a href="https://www.oaciq.com/en/general-public/your-protections/the-interpretation-of-the-clause-of-sale-without-legal-warranty-has-evolved/">The clause of sale without legal warranty "at the buyer's own risk"</a></li>
<li>Éducaloi, <a href="https://educaloi.qc.ca/en/capsules/buying-without-a-legal-warranty/">Buying Without a Legal Warranty</a></li>
<li>Gouvernement du Québec, <a href="https://www.quebec.ca/en/justice-and-civil-status/small-claims/filing-claim/maximum-amount">Maximum amount of a small claim</a>, <a href="https://www.quebec.ca/en/justice-and-civil-status/small-claims/representing-party/mandate">representation</a> and <a href="https://www.quebec.ca/en/justice-and-civil-status/small-claims/mediation-arbitration-small-claims/compulsory-mediation">mandatory mediation</a></li>
<li>Régie du bâtiment du Québec, <a href="https://www.rbq.gouv.qc.ca/en/you-are/citizen/buying-or-building-a-property/pre-purchase-inspection/">Pre-purchase inspection</a></li>
<li>Civil Code of Québec, <a href="https://www.legisquebec.gouv.qc.ca/en/document/cs/CCQ-1991">articles 1604, 1726, 1728, 1731, 1733, 1739 and 2925</a> (up to date to October 15, 2026)</li>
</ul>
''',
faq=[
('Can I repair first and claim later?', 'Only for urgent repairs, when there is a danger or a risk of serious damage. For everything else, the seller must first have a chance to see the problem.'),
('What if the defect appears ten years after the sale?', 'It can still be covered if it already existed when you bought. The three years start when you find it, not at the sale. You must still be able to show that the problem was there before the sale.'),
('What if the inspector missed it?', 'That is a separate question from the seller\'s warranty. A lawyer can tell you whether you have a claim against the inspector. From October 1, 2027, every home inspector in Quebec must hold a certificate from the Régie du bâtiment du Québec.'),
('Does this apply to a home sold by a court?', 'No. A home sold by order of a court comes without the warranty against hidden defects.'),
])
