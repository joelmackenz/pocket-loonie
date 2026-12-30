// Get started: set your province, pick a priority, enter a few numbers, and go to the right screen with them filled in.
import { useEffect, useRef, useState } from 'react';
import { MoneyInput, NumberInput } from '../components/NumberInput.jsx';
import { PageTitle } from '../components/PageTitle.jsx';
import { ProvinceSelect } from '../components/ProvinceSelect.jsx';
import { InfoTip } from '../components/Tooltip.jsx';
import { DEFAULT_OPTION } from '../constants/investments.js';
import { PRIORITIES } from '../constants/priorities.js';
import { ROUTES } from '../constants/routes.js';
import { GET_STARTED_PROVINCE_TIP } from '../constants/tips.js';
import { savedBudget } from '../data/budget.js';
import { loadOptions, saveOptions } from '../data/investments.js';
import { setOnboardingDone } from '../data/onboarding.js';
import { applyAnswers } from '../domain/investments.js';
import { useBudget } from '../hooks/useBudget.jsx';

function leaveFor(destination) {
  setOnboardingDone(true);
  location.hash = destination;
}

function Field({ field: { key, label, type, default: _, ...limits }, value, onChange }) {
  const id = `field-${key}`;
  const Input = { money: MoneyInput, number: NumberInput }[type];
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <Input id={id} value={value} onChange={onChange} {...limits} />
    </>
  );
}

function PriorityForm({ priority, onBack, onFinish }) {
  const { updateProfile } = useBudget();
  const panel = useRef(null);
  // Someone re-running Get started starts from their saved salary, not the default.
  const [answers, setAnswers] = useState(() => {
    const saved = savedBudget() ?? {};
    return Object.fromEntries(priority.fields.map((field) => [field.key, saved[field.key] ?? field.default]));
  });

  useEffect(() => panel.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), []);

  function finish() {
    const typed = Object.fromEntries(priority.fields.map(({ key }) => [key, Number(answers[key])]));
    if (priority.destination === ROUTES.investments) saveOptions(applyAnswers(loadOptions() ?? [DEFAULT_OPTION], typed));
    else updateProfile(typed);
    leaveFor(priority.destination);
    onFinish(priority.destination);
  }

  return (
    <div className="mb-6 animate-detail-in" ref={panel}>
      <article className="border-l-4 border-ink">
        <header className="flex items-center gap-2 text-lg"><span>{priority.icon}</span> <strong>{priority.label}</strong></header>
        <p>{priority.desc}</p>
        {priority.fields.map((field) => (
          <Field key={field.key} field={field} value={answers[field.key]} onChange={(value) => setAnswers({ ...answers, [field.key]: value })} />
        ))}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" className="min-w-48 flex-1" onClick={finish}>Continue →</button>
          <button type="button" className="btn-quiet" onClick={onBack}>← Back</button>
        </div>
      </article>
    </div>
  );
}

/** `onFinish` gets the route it leads to, unless it's skipped. */
export function GetStarted({ onFinish }) {
  const { budget, updateProfile } = useBudget();
  const [selected, setSelected] = useState(null);

  return (
    <main className="mx-auto max-w-[900px] px-4 py-4">
      <PageTitle>Get started</PageTitle>
      <section className="mx-auto max-w-sm pt-4">
        <div className="mb-4 flex items-center justify-center gap-1">
          <label className="mb-0 text-2xl leading-tight font-medium" htmlFor="start-province">1. Set your province</label>
          <InfoTip label="Why we ask for your province" lines={GET_STARTED_PROVINCE_TIP} />
        </div>
        <ProvinceSelect id="start-province" value={budget.province} onChange={(province) => updateProfile({ province })} />
      </section>

      <section className="pt-8 pb-2 text-center">
        <h2>2. What would you like to do?</h2>
      </section>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {PRIORITIES.map((priority) => (
          <button
            key={priority.id}
            type="button"
            className={`flex flex-col items-center gap-1 border-2 bg-card p-4 text-ink hover:border-ink hover:bg-card ${priority === selected ? 'border-ink' : 'border-line'}`}
            onClick={() => setSelected(priority)}
          >
            <span className="text-3xl leading-none">{priority.icon}</span>
            <span className="font-semibold">{priority.label}</span>
          </button>
        ))}
      </div>

      {selected && <PriorityForm key={selected.id} priority={selected} onBack={() => setSelected(null)} onFinish={onFinish} />}

      <div className="pt-2 pb-8 text-center">
        <button type="button" className="btn-quiet" onClick={() => leaveFor(ROUTES.dashboard)}>Skip to dashboard →</button>
      </div>
    </main>
  );
}
