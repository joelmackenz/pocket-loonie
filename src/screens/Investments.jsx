// Investment planner: projects savings growth and compares up to three options.
import { Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { GrowthChart, GrowthKey } from '../components/GrowthChart.jsx';
import { OptionCard } from '../components/OptionCard.jsx';
import { PageTitle } from '../components/PageTitle.jsx';
import { ADDED_OPTION, DEFAULT_OPTION, OPTION_NAMES } from '../constants/investments.js';
import { savedBudget } from '../data/budget.js';
import { loadOptions, saveOptions } from '../data/investments.js';
import { scenarios, seedFromBudget } from '../domain/investments.js';
import { dollars } from '../utils/format.js';

// A saved plan wins; otherwise option A starts from the budget's savings.
function startingPlan() {
  const saved = loadOptions();
  if (saved) return { options: saved };
  const seed = seedFromBudget(savedBudget());
  if (!seed) return { options: [DEFAULT_OPTION] };
  return { options: [{ ...DEFAULT_OPTION, monthly: seed.monthly }], note: seed.note };
}

// What each option comes to, from its lowest rate to its highest. Only facts: it doesn't say which is better.
function Outcomes({ options }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-x-6">
      {options.map((option, i) => {
        const list = scenarios(option);
        const range = (key, format) => [...new Set([list[0], list.at(-1)].map((scenario) => format(scenario[key])))].join(' – ');
        return (
          <div key={i}>
            <strong>Option {OPTION_NAMES[i]}</strong>
            <ul className="tabular-nums">
              <li>Future value: {range('futureValue', dollars)}</li>
              <li>Extra income: {range('extra', dollars)}</li>
              <li>Return: {range('rate', (rate) => `${rate}%`)} in {option.years} {option.years === 1 ? 'year' : 'years'}</li>
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function Investments() {
  const [{ options, note }, setPlan] = useState(startingPlan);
  const growth = useRef(null);

  function save(next, nextNote = note) {
    setPlan({ options: next, note: nextNote });
    saveOptions(next);
  }

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-4">
      <PageTitle
        menu={<button type="button" className="btn-outline btn-small shrink-0" onClick={() => growth.current.scrollIntoView({ behavior: 'smooth' })}>Jump to graph</button>}
      >
        Investment planner
      </PageTitle>
      <p className="text-muted">See what your savings could become.</p>

      <div className="grid items-start gap-6 md:grid-cols-2">
        {options.map((option, i) => (
          <OptionCard
            key={i}
            index={i}
            option={option}
            note={i === 0 && note}
            onChange={(patch) => save(options.with(i, { ...option, ...patch }))}
            // The note is about option A, so it goes when that does.
            onRemove={options.length > 1 ? () => save(options.toSpliced(i, 1), i === 0 ? null : note) : undefined}
          />
        ))}
        {options.length < OPTION_NAMES.length && (
          <button type="button" className="tour-add-option btn-outline flex items-center justify-center gap-1 border-dashed py-4" onClick={() => save([...options, ADDED_OPTION])}>
            <Plus />Add option {OPTION_NAMES[options.length]}
          </button>
        )}
      </div>

      <section className="mt-8" ref={growth}>
        <div className="mb-4 flex items-center gap-1">
          <h2 className="mb-0">Projected growth</h2>
          <GrowthKey options={options} />
        </div>
        <GrowthChart options={options} />
        <Outcomes options={options} />
        <small className="mt-4 block text-muted">
          Estimates only — assumes a constant annual return compounded monthly, with contributions at month end. Ignores
          inflation, taxes on gains, and fees.
        </small>
        <small className="mt-4 block rounded bg-note px-3 py-2 font-bold text-danger">Not financial advice.</small>
      </section>
    </main>
  );
}
