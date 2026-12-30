// Dashboard: the budget pie, its segments and templates, and the CSV backup.
import { BudgetPage, PeriodName } from '../components/BudgetPage.jsx';
import { BudgetPie } from '../components/BudgetPie.jsx';
import { CalcNumber } from '../components/CalcNumber.jsx';
import { ProvinceName } from '../components/ProvinceName.jsx';
import { SegmentEditor } from '../components/SegmentEditor.jsx';
import { Sources } from '../components/Sources.jsx';
import { Tabs } from '../components/Tab.jsx';
import { TemplatePicker } from '../components/TemplatePicker.jsx';
import { InfoTip } from '../components/Tooltip.jsx';
import { CHART_DETAILS, PERIODS } from '../constants/budget.js';
import { LINKS } from '../constants/links.js';
import { ROUTES } from '../constants/routes.js';
import { SAVE_DATA_TIP } from '../constants/tips.js';
import { budgetToCsv } from '../data/budget-csv.js';
import { allocated, periodDivisor } from '../domain/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { download } from '../utils/download.js';
import { money } from '../utils/format.js';

// What's left of take-home pay after the segments.
function LeftToAllocate() {
  const { budget, tax } = useBudget();
  const amount = (annual) => money(annual / periodDivisor(budget));
  const spent = allocated(budget.segments);
  const left = tax.net - spent;
  const math = [
    `Net take-home ${amount(tax.net)} − allocated segments ${amount(spent)}`,
    `= ${amount(left)}/${PERIODS[budget.currentPeriod].short}`,
  ];

  return (
    <CalcNumber byProvince math={math} className="text-xl font-medium tabular-nums">
      {left < -1
        ? <span className="text-danger">{amount(-left)} over {amount(tax.net)}</span>
        : <>{amount(left)} left of {amount(tax.net)}</>}
    </CalcNumber>
  );
}

export function Dashboard() {
  const { budget, tax, update } = useBudget();

  return (
    <BudgetPage title="Your money">
      <section className="pt-6 pb-2 text-center">
        <Tabs
          className="mb-4 justify-center"
          tabClassName="flex-none"
          label="Pie detail"
          options={CHART_DETAILS}
          value={budget.chartDetail}
          onChange={(chartDetail) => update({ chartDetail })}
        />
        <BudgetPie />
      </section>

      <section className="mt-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2>Segments per <PeriodName /></h2>
          <div className="text-right">
            <LeftToAllocate />
            <a className="mt-1 block text-sm text-muted hover:text-ink" href={ROUTES.income}>{money(tax.gross)}/yr · <ProvinceName inLink /></a>
          </div>
        </div>
        <SegmentEditor />
        <TemplatePicker />
        <Sources links={[LINKS.savingsGuide]} />
      </section>

      <div className="mt-8 flex items-center justify-center gap-1 pb-4">
        <button type="button" onClick={() => download('pocket-loonie.csv', budgetToCsv(budget), 'text/csv')}>
          Save data
        </button>
        <InfoTip label="What Save data does" lines={SAVE_DATA_TIP} />
      </div>
    </BudgetPage>
  );
}
