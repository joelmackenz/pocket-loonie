// Investment planner: projects savings growth and compares two options side by side.
import { useState } from 'react';
import { GrowthChart } from '../components/GrowthChart.jsx';
import { OptionCard } from '../components/OptionCard.jsx';
import { DEFAULT_OPTIONS, SCENARIO_WORDS } from '../constants/investments.js';
import { savedBudget } from '../data/budget.js';
import { loadOptions, saveOptions } from '../data/investments.js';
import { bestScenario, scenarios, seedFromBudget } from '../domain/investments.js';
import { dollars } from '../utils/format.js';

// A saved plan wins; otherwise option A starts from the budget's savings.
function startingPlan() {
  const saved = loadOptions();
  if (saved) return { options: saved };
  const seed = seedFromBudget(savedBudget());
  if (!seed) return { options: DEFAULT_OPTIONS };
  return { options: { ...DEFAULT_OPTIONS, a: { ...DEFAULT_OPTIONS.a, monthly: seed.monthly } }, note: seed.note };
}

function Verdict({ options }) {
  const best = bestScenario(Object.entries(options).flatMap(([id, option]) => scenarios(option).map((scenario) => ({ id, ...scenario }))));
  return (
    <p className="text-center text-[1.05rem]">
      Greatest potential extra income: <strong>Option {best.id.toUpperCase()}</strong> at its {SCENARIO_WORDS[best.key]} return
      ({best.rate}%) — <strong>+{dollars(best.extra)}</strong> over {best.years} years (future value {dollars(best.futureValue)}).
    </p>
  );
}

export function Investments() {
  const [{ options, note }, setPlan] = useState(startingPlan);

  function change(id, patch) {
    const next = { ...options, [id]: { ...options[id], ...patch } };
    setPlan({ options: next, note });
    saveOptions(next);
  }

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-4">
      <hgroup className="text-center">
        <h1>Investment planner</h1>
        <p className="text-muted">Project what your savings could become — at a guaranteed rate or across a range — and compare two options side by side.</p>
      </hgroup>

      <div className="grid items-start gap-6 md:grid-cols-2">
        <OptionCard id="a" option={options.a} note={note} onChange={(patch) => change('a', patch)} />
        <OptionCard id="b" option={options.b} onChange={(patch) => change('b', patch)} />
      </div>

      <section className="mt-8">
        <h2>Projected growth</h2>
        <GrowthChart options={options} />
        <Verdict options={options} />
        <small className="mt-4 block text-muted">
          Estimates only — assumes a constant annual return compounded monthly, with contributions at month end. Ignores
          inflation, taxes on gains, and fees. Not financial advice.
        </small>
      </section>
    </main>
  );
}
