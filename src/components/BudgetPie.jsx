// The budget pie around the take-home figure, with a menu of checkboxes for hiding slices.
import { Menu } from 'lucide-react';
import { useRef } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { periodDivisor, pieSlices } from '../domain/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { money, pct1 } from '../utils/format.js';
import { openTopMenu } from '../utils/open-top-menu.js';
import { themeColor } from '../utils/theme-color.js';
import { Dropdown } from './Dropdown.jsx';

export function BudgetPie() {
  const { budget, tax, update } = useBudget();
  const { sliceVisibility } = budget;
  const incomeMenu = useRef(null);
  const divisor = periodDivisor(budget);
  const isShown = ({ label }) => sliceVisibility[label] !== false;

  function changeIncome() {
    incomeMenu.current.open = false;
    openTopMenu('gross-menu'); // on Dashboard
  }

  const slices = pieSlices(budget, tax);
  const shown = slices.filter(isShown);

  const data = {
    labels: shown.map(({ label }) => label),
    datasets: [{
      label: 'Budget',
      data: shown.map(({ amount }) => amount / divisor),
      backgroundColor: shown.map(({ color }) => color),
      borderWidth: 2,
      borderColor: () => themeColor('page'),
    }],
  };
  const options = {
    cutout: '68%',
    plugins: {
      legend: { display: false }, // replaced by the checkboxes below
      tooltip: {
        callbacks: {
          label: ({ label, parsed }) => {
            const share = tax.gross ? pct1(((parsed * divisor) / tax.gross) * 100) : 0;
            return ` ${label}: ${money(parsed)} (${share}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="relative mx-auto mb-4 max-w-[460px]">
      <div className="absolute inset-0 grid place-content-center">
        <span className="text-sm text-muted">Take-home</span>
        <span className="border-b border-dotted border-muted text-3xl font-medium tabular-nums sm:text-4xl">{money(tax.net / divisor)}</span>
      </div>
      {/* Positioned so its tooltips draw over the figure in the middle. */}
      <Doughnut className="relative" aria-label="Pie chart of your budget" data={data} options={options} />
      {/* A see-through button over the figure, which itself has to stay behind the chart. */}
      <Dropdown
        button={<span className="block aspect-square w-full" />}
        label="Change your income"
        className="tour-income absolute inset-x-1/4 top-1/4 [&>summary]:rounded-full [&>summary]:bg-transparent"
        menuClassName="top-3/4 right-auto left-1/2 -translate-x-1/2"
        ref={incomeMenu}
      >
        <li>Based on {money(tax.gross)}/yr before tax</li>
        <li><button type="button" className="period-link" onClick={changeIncome}>Change your income</button></li>
      </Dropdown>
      {/* In the empty corner beside the round chart. With room, it opens away from the pie. */}
      <Dropdown button={<Menu />} label="Pie slices" className="absolute top-0 right-0" menuClassName="min-[900px]:right-auto min-[900px]:left-0">
        {slices.map((slice, i) => (
          <li key={i}>
            <label className="mb-0 flex cursor-pointer items-center gap-1.5 has-[input:not(:checked)]:line-through has-[input:not(:checked)]:opacity-45">
              <input
                className="mr-0"
                type="checkbox"
                checked={isShown(slice)}
                onChange={(e) => update({ sliceVisibility: { ...sliceVisibility, [slice.label]: e.target.checked } })}
              />
              <span className="coin size-4" style={{ background: slice.color }} />
              <span>{slice.label}</span>
            </label>
          </li>
        ))}
      </Dropdown>
    </div>
  );
}
