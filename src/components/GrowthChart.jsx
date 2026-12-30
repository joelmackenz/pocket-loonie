// The investment planner's chart: how each option grows year by year.
import { Line } from 'react-chartjs-2';
import { OPTION_NAMES } from '../constants/investments.js';
import { futureValue, optionColor } from '../domain/investments.js';
import { dollars } from '../utils/format.js';
import { InfoTip } from './Tooltip.jsx';

const SOLID = { borderWidth: 2.5 };
const DASHED = { borderWidth: 1, borderDash: [5, 4] };

const CHART_OPTIONS = {
  interaction: { mode: 'index', intersect: false },
  scales: {
    x: { title: { display: true, text: 'Years' } },
    y: { title: { display: true, text: 'Projected value' }, ticks: { callback: (value) => dollars(value) } },
  },
  plugins: {
    legend: { display: false }, // GrowthKey instead
    tooltip: { callbacks: { label: ({ dataset, parsed }) => ` ${dataset.label}: ${dollars(parsed.y)}` } },
  },
};

// A solid line per option at its headline rate (guaranteed or expected). A range also gets thin
// dashed lines in the same color for its low and high rates.
function optionLines(option, index, years) {
  const color = optionColor(index);
  const line = (name, rate, style) => ({
    label: `Option ${OPTION_NAMES[index]}${name} (${rate}%)`,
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

/** An info icon listing which line is which option. */
export function GrowthKey({ options }) {
  const lines = options.map(({ returnType, rate, low, expected, high }, i) => (
    <>
      <span className="mr-1.5 inline-block size-2.5 rounded-full" style={{ background: optionColor(i) }} />
      Option {OPTION_NAMES[i]}: {returnType === 'guaranteed' ? `${rate}%` : `${expected}% (dashed: ${low}% and ${high}%)`}
    </>
  ));
  return <InfoTip label="What the lines mean" lines={lines} />;
}

export function GrowthChart({ options }) {
  const longest = Math.max(1, ...options.map((option) => Number(option.years) || 0));
  const years = Array.from({ length: longest + 1 }, (_, year) => year);
  const datasets = options.flatMap((option, i) => optionLines(option, i, years));

  return (
    <div className="tour-growth relative mx-auto mb-4 max-w-[760px]">
      <Line aria-label="Line chart of each option's growth" data={{ labels: years, datasets }} options={CHART_OPTIONS} />
    </div>
  );
}
