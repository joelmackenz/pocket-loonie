// Dashboard: the gross salary, the budget pie and its segments.
import { BudgetPage, PerPeriod } from '../components/BudgetPage.jsx';
import { BudgetPie } from '../components/BudgetPie.jsx';
import { CalcNumber } from '../components/CalcNumber.jsx';
import { Dropdown } from '../components/Dropdown.jsx';
import { SalaryInput } from '../components/SalaryInput.jsx';
import { SegmentEditor } from '../components/SegmentEditor.jsx';
import { Tabs } from '../components/Tab.jsx';
import { CHART_DETAILS, PERIODS, SEGMENT_UNITS } from '../constants/budget.js';
import { allocated, periodDivisor } from '../domain/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { money } from '../utils/format.js';

// The gross salary in small text. Pressing the amount opens a card for changing it.
function GrossSalary() {
  const { budget, tax } = useBudget();
  const { currentPeriod, timeBasis } = budget;
  const amount = money(tax.gross / periodDivisor(budget));

  return (
    <div className="relative flex items-baseline gap-1 text-sm">
      <span className="font-light text-ink/60">Gross</span>
      <Dropdown
        id="gross-menu"
        button={<span className="has-calc-tooltip cursor-pointer tabular-nums">{amount}</span>}
        label={`Change your gross salary: ${amount}`}
        className="static [&>summary]:rounded-none [&>summary]:bg-transparent [&>summary]:p-0"
        // Lines up with the start of the row, to fit on a phone. Not scrollable, or it would cut off the menu inside it.
        menuClassName="right-auto left-0 max-h-none w-80 max-w-[calc(100vw-2rem)] min-w-0 overflow-visible text-base"
      >
        <li>
          <label htmlFor="gross-salary">Gross salary</label>
          {/* The key starts it over in the Dashboard's time period when that changes. */}
          <SalaryInput key={`${currentPeriod} ${timeBasis}`} id="gross-salary" currentPeriod={currentPeriod} timeBasis={timeBasis} />
        </li>
      </Dropdown>
    </div>
  );
}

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
  const { short } = PERIODS[budget.currentPeriod];
  const math = [
    ...(isOver ? [] : [<strong>{result} / {amount(tax.net)}</strong>]),
    `Income before tax: ${money(tax.gross)}/yr (${province.name})`,
    `Take-home: ${amount(tax.net)}/${short}`,
    `Categories: ${amount(spent)}/${short}`,
    'Estimate only',
  ];

  return (
    <CalcNumber math={math} className="tour-left text-sm text-muted tabular-nums">
      {isOver && <span className="text-danger">{result} your {amount(tax.net)}</span>}
      {isFull && 'Fully allocated'}
      {!isOver && !isFull && `${result} left`}
    </CalcNumber>
  );
}

export function Dashboard() {
  const { budget, update } = useBudget();

  return (
    <BudgetPage title="Your money">
      <GrossSalary />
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
          <h2 className="mb-0 font-extrabold">Categories <PerPeriod /></h2>
          <Tabs className="shrink-0" label="Show amounts in" options={SEGMENT_UNITS} value={budget.segmentUnit} onChange={(segmentUnit) => update({ segmentUnit })} />
        </div>
        <p className="text-right text-sm"><LeftToAllocate /> <PerPeriod /></p>
        <SegmentEditor />
      </section>
    </BudgetPage>
  );
}
