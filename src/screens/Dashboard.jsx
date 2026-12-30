// Dashboard: the budget pie, its segments and templates, and the CSV backup.
import { BudgetPage, PerPeriod } from '../components/BudgetPage.jsx';
import { BudgetPie } from '../components/BudgetPie.jsx';
import { CalcNumber } from '../components/CalcNumber.jsx';
import { SegmentEditor } from '../components/SegmentEditor.jsx';
import { Tabs } from '../components/Tab.jsx';
import { InfoTip } from '../components/Tooltip.jsx';
import { CHART_DETAILS, PERIODS, SEGMENT_UNITS } from '../constants/budget.js';
import { SAVE_DATA_TIP } from '../constants/tips.js';
import { budgetToCsv } from '../data/budget-csv.js';
import { allocated, periodDivisor } from '../domain/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { download } from '../utils/download.js';
import { money } from '../utils/format.js';

// What's left of take-home pay after the segments, or how far over it they are.
function LeftToAllocate() {
  const { budget, tax, province } = useBudget();
  const amount = (annual) => money(annual / periodDivisor(budget));
  const spent = allocated(budget.segments);
  const left = tax.net - spent;
  // Less than $1 a year either way is only rounding.
  const isOver = left <= -1;
  const isFull = Math.abs(left) < 1;
  const result = isOver ? `${amount(-left)} over` : amount(isFull ? 0 : left);
  const math = [
    `Pre-tax income ${money(tax.gross)}/yr · ${province.name}`,
    `Net take-home ${amount(tax.net)} − allocated segments ${amount(spent)}`,
    `= ${result}${isOver ? '' : ' left to allocate'} per ${PERIODS[budget.currentPeriod].label}`,
  ];

  return (
    <CalcNumber byProvince math={math} className="tour-left text-sm text-muted tabular-nums">
      {isOver && <span className="text-danger">{result} your {amount(tax.net)}</span>}
      {isFull && 'Fully allocated'}
      {!isOver && !isFull && `${result} / ${amount(tax.net)}`}
    </CalcNumber>
  );
}

export function Dashboard() {
  const { budget, update } = useBudget();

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
        <div className="mb-1 flex items-center justify-between gap-4">
          <h2 className="mb-0 font-extrabold">Segments <PerPeriod /></h2>
          <Tabs className="shrink-0" label="Show amounts in" options={SEGMENT_UNITS} value={budget.segmentUnit} onChange={(segmentUnit) => update({ segmentUnit })} />
        </div>
        <p className="text-right"><LeftToAllocate /></p>
        <SegmentEditor />
      </section>

      <div className="mt-8 pb-4 text-center">
        {/* The icon hangs off the side, so the button itself is centered. */}
        <div className="relative inline-block">
          <button type="button" className="tour-save" onClick={() => download('pocket-loonie.csv', budgetToCsv(budget), 'text/csv')}>
            Save data
          </button>
          <div className="absolute inset-y-0 left-full ml-2 flex items-center">
            <InfoTip label="What Save data does" lines={SAVE_DATA_TIP} />
          </div>
        </div>
      </div>
    </BudgetPage>
  );
}
