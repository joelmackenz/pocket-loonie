// RRSP strategies. The examples use the user's province's tax rates.
import { CalcNumber } from '../components/CalcNumber.jsx';
import { ProvinceName } from '../components/ProvinceName.jsx';
import { Sources } from '../components/Sources.jsx';
import { PERIODS } from '../constants/budget.js';
import { LINKS } from '../constants/links.js';
import { ROUTES } from '../constants/routes.js';
import { RRSP_2026 } from '../constants/tax-2026.js';
import { EXAMPLE_CONTRIBUTION, EXAMPLE_HIGH_INCOME, EXAMPLE_LOW_INCOME, EXAMPLE_SALARY } from '../constants/tips.js';
import { computeTax, contributionSlices } from '../domain/tax.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { dollars } from '../utils/format.js';

const Calc = ({ children }) => <CalcNumber byProvince>{children}</CalcNumber>;

/** The yearly tax saved by the example contribution at this income. */
function Saved({ income, share = 1 }) {
  const { province } = useBudget();
  return <Calc>{dollars(computeTax(income, {}, EXAMPLE_CONTRIBUTION, {}, province).rrspTaxSavings / share)}</Calc>;
}

// One figure from computeTax, for the example salary without and with the example contribution.
function TaxRow({ label, field }) {
  const { province } = useBudget();
  return (
    <tr>
      <td>{label}</td>
      {[0, EXAMPLE_CONTRIBUTION].map((contribution) => (
        <td key={contribution}><Calc>{dollars(computeTax(EXAMPLE_SALARY, {}, contribution, {}, province)[field])}</Calc></td>
      ))}
    </tr>
  );
}

// What each part of the contribution saves, split where it crosses into a lower bracket.
function Slices() {
  const { province } = useBudget();
  const slices = contributionSlices(EXAMPLE_CONTRIBUTION, EXAMPLE_SALARY, province);
  return (
    <ul>
      {slices.map(({ amount, rate }, i) => {
        const percent = <strong><Calc>{(rate * 100).toFixed(1)}%</Calc></strong>;
        if (slices.length === 1) return <li key={i}>Every dollar saves {percent}, since it all stays in one bracket.</li>;
        return <li key={i}>The {i ? 'next' : 'first'} <Calc>{dollars(amount)}</Calc> saves {percent}.</li>;
      })}
    </ul>
  );
}

function scrollToTip2(event) {
  event.preventDefault(); // the URL hash picks the screen
  document.getElementById('tip2').scrollIntoView({ behavior: 'smooth' });
}

export function RrspStrategies() {
  const incomePage = <a href={ROUTES.income}>Income &amp; tax page</a>;

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-4">
      <hgroup className="text-center">
        <h1>RRSP strategies</h1>
        <p className="text-muted">
          Based on <a href={LINKS.taxOptimize.url} target="_blank" rel="noopener">{LINKS.taxOptimize.label}</a>, with official sources.
        </p>
      </hgroup>

      <p className="rounded bg-note px-3 py-2">Not tax advice. taxoptimize.ca is anonymous, so check its figures against the official links.</p>

      <article>
        <h2>1. Use RRSPs to lower taxable income</h2>
        <p>Contributions come off your taxable income, so they save more the more you earn.</p>
        <ul>
          <li>
            <strong>2026 limit:</strong> {RRSP_2026.rate * 100}% of last year's earned income, up
            to <strong>{dollars(RRSP_2026.dollarLimit)}</strong>, plus unused room from past years.
          </li>
          <li><strong>2026 deadline:</strong> March 1, 2027.</li>
          <li><strong>Your exact room:</strong> see CRA My Account.</li>
        </ul>
        <Sources links={[LINKS.rrspLimits, LINKS.deductionLimit, LINKS.myAccount, LINKS.taxOptimize]} />
      </article>

      <article id="tip2">
        <h2>2. Time your deduction for a high-income year</h2>
        <p>
          You can contribute to an RRSP or FHSA now and claim the deduction in a later, higher-income year.
          In <ProvinceName />, a {dollars(EXAMPLE_CONTRIBUTION)} deduction saves <Saved income={EXAMPLE_HIGH_INCOME} /> on
          a {dollars(EXAMPLE_HIGH_INCOME)} income, but <Saved income={EXAMPLE_LOW_INCOME} /> on {dollars(EXAMPLE_LOW_INCOME)}.
          The catch: you wait longer for the refund and lose its growth.
        </p>
        <Sources links={[LINKS.taxRates, LINKS.taxOptimize]} />
      </article>

      <article>
        <h2>3. Use an FHSA if you're a first-time home buyer</h2>
        <p>Contributions are tax-deductible, and withdrawals for a first home are tax-free.</p>
        <ul>
          <li><strong>Limit:</strong> $8,000 a year, $40,000 lifetime. Up to $8,000 of unused room carries forward.</li>
          <li><strong>Deadline:</strong> December 31.</li>
        </ul>
        <Sources links={[LINKS.fhsa, LINKS.taxOptimize]} />
      </article>

      <article>
        <h2>4. Fill your current tax bracket before the next one</h2>
        <p>
          Each dollar you contribute saves tax at your highest rate until your taxable income drops into a lower bracket.
          After that it still saves, but less. The {incomePage} shows how much you can contribute before that happens.
        </p>

        <h3>Example for <ProvinceName />: {dollars(EXAMPLE_SALARY)} salary, {dollars(EXAMPLE_CONTRIBUTION)} contribution</h3>
        <table className="w-full">
          <thead><tr><th /><th>Without RRSP</th><th>With RRSP</th></tr></thead>
          <tbody>
            <TaxRow label="Taxable income, after part of your pension contributions" field="taxableIncome" />
            <TaxRow label="Federal tax" field="federalTax" />
            <TaxRow label={<><ProvinceName /> tax</>} field="provincialTax" />
            <TaxRow label={<strong>Total tax</strong>} field="totalTax" />
          </tbody>
        </table>
        <p>
          You save <strong><Saved income={EXAMPLE_SALARY} /></strong> a year,
          or <strong><Saved income={EXAMPLE_SALARY} share={PERIODS.biweek.divisor} /></strong> per biweekly paycheck:
        </p>
        <Slices />

        <h3>Find your amount</h3>
        <ol>
          <li>Enter your salary and province on the {incomePage}.</li>
          <li>Check that the suggested amount fits your RRSP room.</li>
          <li>Divide it by your number of paychecks.</li>
        </ol>
        <p>Expecting a higher income later? See <a href="#tip2" onClick={scrollToTip2}>Tip 2</a>.</p>
        <Sources links={[LINKS.taxRates, LINKS.rrspLimits]} />
      </article>
    </main>
  );
}
