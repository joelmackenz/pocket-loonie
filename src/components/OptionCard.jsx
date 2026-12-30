// One savings option on the investment planner: its inputs, and what it could grow into.
import { MAX_YEARS, OPTION_COLORS, RETURN_TYPES, SCENARIO_WORDS } from '../constants/investments.js';
import { bestScenario, scenarios } from '../domain/investments.js';
import { dollars } from '../utils/format.js';
import { CalcNumber } from './CalcNumber.jsx';
import { MoneyInput, NumberInput } from './NumberInput.jsx';
import { Tabs } from './Tab.jsx';

function FutureValue({ option, scenario }) {
  const months = Math.round((Number(option.years) || 0) * 12);
  const math = [
    `Start ${dollars(option.start)} + ${dollars(option.monthly)}/mo for ${option.years} yrs (${months} months) at ${scenario.rate}%/yr, compounded monthly`,
    `Future value = ${dollars(scenario.futureValue)}`,
    `You contributed ${dollars(scenario.contributed)} → extra income ${dollars(scenario.extra)}`,
  ];
  return <CalcNumber math={math}>{dollars(scenario.futureValue)}</CalcNumber>;
}

function GuaranteedSummary({ option }) {
  const [scenario] = scenarios(option);
  return (
    <tbody>
      <tr><td>Total contributed</td><td>{dollars(scenario.contributed)}</td></tr>
      <tr className="border-t-2 border-line font-bold"><td>Future value</td><td><FutureValue option={option} scenario={scenario} /></td></tr>
      <tr className="font-bold text-good"><td>Extra income</td><td>+{dollars(scenario.extra)}</td></tr>
    </tbody>
  );
}

// One row per scenario, marking the one with the most extra income.
function RangeSummary({ option }) {
  const list = scenarios(option);
  const best = bestScenario(list);
  return (
    <tbody>
      <tr><td>Total contributed</td><td colSpan="2">{dollars(list[0].contributed)}</td></tr>
      <tr className="text-xs tracking-wide text-muted uppercase"><th>Scenario</th><th>Future value</th><th>Extra income</th></tr>
      {list.map((scenario) => (
        <tr key={scenario.key} className={scenario === best ? 'font-bold text-good' : ''}>
          <td>{SCENARIO_WORDS[scenario.key]} ({scenario.rate}%)</td>
          <td><FutureValue option={option} scenario={scenario} /></td>
          <td>+{dollars(scenario.extra)}{scenario === best && ' ★'}</td>
        </tr>
      ))}
    </tbody>
  );
}

/** `id` is 'a' or 'b', `note` goes under the monthly field, and `onChange` gets the changed fields. */
export function OptionCard({ id, option, note, onChange }) {
  const guaranteed = option.returnType === 'guaranteed';
  const field = (name, max = Infinity) => ({
    value: option[name],
    onChange: (typed) => onChange({ [name]: Math.min(max, Math.max(0, Number(typed) || 0)) }),
  });
  const rate = { min: 0, step: 0.1 };

  return (
    <article className="border-t-3 border-(--opt-color)" style={{ '--opt-color': OPTION_COLORS[id] }}>
      <header className="flex items-center gap-2">
        <span className="size-3 shrink-0 rounded-full bg-(--opt-color)" /><strong>Option {id.toUpperCase()}</strong>
      </header>

      <label>Starting amount<MoneyInput step="100" {...field('start')} /></label>
      <label>Monthly contribution<MoneyInput step="50" {...field('monthly')} /></label>
      {note && <small className="-mt-1.5 mb-2.5 block text-muted">{note}</small>}
      <label>Time horizon (years)<NumberInput min="1" max={MAX_YEARS} step="1" {...field('years', MAX_YEARS)} /></label>

      <Tabs className="mb-3" label="Kind of return" options={RETURN_TYPES} value={option.returnType} onChange={(returnType) => onChange({ returnType })} />
      {guaranteed ? (
        <label>Annual return (%)<NumberInput {...rate} {...field('rate')} /></label>
      ) : (
        <div className="grid grid-cols-3 gap-2 text-xs">
          <label>Low (%)<NumberInput {...rate} {...field('low')} /></label>
          <label>Expected (%)<NumberInput {...rate} {...field('expected')} /></label>
          <label>High (%)<NumberInput {...rate} {...field('high')} /></label>
        </div>
      )}

      <table className="figures mt-2 mb-0 w-full">
        {guaranteed ? <GuaranteedSummary option={option} /> : <RangeSummary option={option} />}
      </table>
    </article>
  );
}
