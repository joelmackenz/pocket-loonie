// RRSP strategies: general tips, with links to official sources.
import { PageTitle } from '../components/PageTitle.jsx';
import { Sources } from '../components/Sources.jsx';
import { LINKS } from '../constants/links.js';
import { ROUTES } from '../constants/routes.js';
import { RRSP_2026 } from '../constants/tax-2026.js';

export function RrspStrategies() {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-4">
      <PageTitle>RRSP strategies</PageTitle>
      <p className="rounded bg-note px-3 py-2">
        Not tax advice. Based on <a href={LINKS.taxOptimize.url} target="_blank" rel="noopener">{LINKS.taxOptimize.label}</a>,
        an anonymous site, so check the official links.
      </p>

      <article>
        <h2>1. Lower your taxable income</h2>
        <p>RRSP contributions come off your taxable income, so they save more the more you earn.</p>
        <p>
          <strong>Limit:</strong> {RRSP_2026.rate * 100}% of last year's earned income, up to a yearly maximum, plus unused room.
          See yours in <a href={LINKS.myAccount.url} target="_blank" rel="noopener">{LINKS.myAccount.label}</a>.
        </p>
        <Sources links={[LINKS.rrspLimits, LINKS.deductionLimit]} />
      </article>

      <article>
        <h2>2. Save the deduction for a high-income year</h2>
        <p>
          You can contribute now and claim the deduction in a later year. The same contribution saves more tax when
          your income is higher. The catch: a later refund.
        </p>
        <Sources links={[LINKS.taxRates]} />
      </article>

      <article>
        <h2>3. Buying your first home? Use an FHSA</h2>
        <p>Contributions lower your taxable income, and withdrawals for a first home are tax-free.</p>
        <p><strong>Limit:</strong> $8,000 a year, plus up to $8,000 of unused room. $40,000 lifetime.</p>
        <Sources links={[LINKS.fhsa]} />
      </article>

      <article>
        <h2>4. Fill your current tax bracket</h2>
        <p>
          Each dollar saves tax at your highest rate until your income drops into a lower bracket, then it saves less.
          The <a href={ROUTES.income}>RRSP planner</a> suggests an amount. Check that it fits your RRSP room.
        </p>
        <Sources links={[LINKS.taxRates, LINKS.rrspLimits]} />
      </article>
    </main>
  );
}
