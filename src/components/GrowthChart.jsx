// The investment planner's chart: how each option grows year by year.
import { Line } from 'react-chartjs-2';
import { OPTION_COLORS } from '../constants/investments.js';
import { futureValue } from '../domain/investments.js';
import { dollars } from '../utils/format.js';

const SOLID = { borderWidth: 2.5 };
const DASHED = { borderWidth: 1, borderDash: [5, 4] };

const CHART_OPTIONS = {
  interaction: { mode: 'index', intersect: false },
  scales: {
    x: { title: { display: true, text: 'Years' } },
    y: { title: { display: true, text: 'Projected value' }, ticks: { callback: (value) => dollars(value) } },
  },
  plugins: {
    tooltip: { callbacks: { label: ({ dataset, parsed }) => ` ${dataset.label}: ${dollars(parsed.y)}` } },
  },
};

// A solid line per option at its headline rate (guaranteed or expected). A range also gets thin
// dashed lines in the same color for its low and high rates.
function optionLines(id, option, years) {
  const color = OPTION_COLORS[id];
  const line = (name, rate, style) => ({
    label: `Option ${id.toUpperCase()}${name} (${rate}%)`,
    data: years.map((year) => (year <= option.years ? futureValue(option.start, option.monthly, rate, year) : null)),
    borderColor: color,
    backgroundColor: style === SOLID ? color : 'transparent',
    pointRadius: 0,
    tension: 0.15,
    ...style,
  });

  if (option.returnType === 'guaranteed') return [line('', option.rate, SOLID)];
  return [
    line(' — expected', option.expected, SOLID),
    line(' — low', option.low, DASHED),
    line(' — high', option.high, DASHED),
  ];
}

/** `options` is { a, b }. */
export function GrowthChart({ options }) {
  const longest = Math.max(1, Number(options.a.years) || 0, Number(options.b.years) || 0);
  const years = Array.from({ length: longest + 1 }, (_, year) => year);
  const datasets = Object.entries(options).flatMap(([id, option]) => optionLines(id, option, years));

  return (
    <div className="relative mx-auto mb-4 max-w-[760px]">
      <Line aria-label="Line chart of each option's growth" data={{ labels: years, datasets }} options={CHART_OPTIONS} />
    </div>
  );
}
