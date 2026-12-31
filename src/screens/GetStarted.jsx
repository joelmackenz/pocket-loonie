// Get started: set your province and salary, pick a priority, and go to the right screen with your numbers filled in.
import { useEffect, useRef, useState } from 'react';
import { MoneyInput, NumberInput } from '../components/NumberInput.jsx';
import { PageTitle } from '../components/PageTitle.jsx';
import { ProvinceSelect } from '../components/ProvinceSelect.jsx';
import { SalaryInput } from '../components/SalaryInput.jsx';
import { InfoTip } from '../components/Tooltip.jsx';
import { DEFAULT_OPTION } from '../constants/investments.js';
import { PRIORITIES } from '../constants/priorities.js';
import { ROUTES } from '../constants/routes.js';
import { GET_STARTED_PROVINCE_TIP, GROSS_SALARY_TIP } from '../constants/tips.js';
import { loadOptions, saveOptions } from '../data/investments.js';
import { setOnboardingDone } from '../data/onboarding.js';
import { applyAnswers } from '../domain/investments.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { money } from '../utils/format.js';

function leaveFor(destination) {
  setOnboardingDone(true);
  location.hash = destination;
}

function Salary() {
  const { budget: { salary } } = useBudget();
  const [per, setPer] = useState({ currentPeriod: 'year', timeBasis: 'work' });

  return (
    <>
      <div className="mb-4 flex items-center justify-center gap-1">
        <label className="mb-0 text-2xl leading-tight font-medium" htmlFor="start-salary">2. Set gross salary</label>
        <InfoTip label="What gross salary means" lines={GROSS_SALARY_TIP} />
      </div>
      <SalaryInput id="start-salary" per={per} onPerChange={(patch) => setPer({ ...per, ...patch })} />
      {per.currentPeriod !== 'year' && <small className="block text-center text-muted">= {money(salary)} per year</small>}
    </>
  );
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
  const panel = useRef(null);
  const [answers, setAnswers] = useState(() => Object.fromEntries(priority.fields.map((field) => [field.key, field.default])));

  useEffect(() => panel.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), []);

  function finish() {
    const typed = Object.fromEntries(priority.fields.map(({ key }) => [key, Number(answers[key])]));
    saveOptions(applyAnswers(loadOptions() ?? [DEFAULT_OPTION], typed));
    onFinish();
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

  function finish({ destination }) {
    leaveFor(destination);
    onFinish(destination);
  }

  function pick(priority) {
    if (priority.fields) {
      setSelected(priority);
      return;
    }
    updateProfile({ salary: budget.salary }); // saves the default too, if that's what they went with
    finish(priority);
  }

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

      <section className="py-2"><Salary /></section>

      <section className="py-2 text-center">
        <h2>3. What would you like to do?</h2>
      </section>

      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        {PRIORITIES.map((priority) => (
          <button
            key={priority.id}
            type="button"
            className={`flex flex-col items-center gap-1 border-2 bg-card p-4 text-ink hover:border-ink hover:bg-card ${priority === selected ? 'border-ink' : 'border-line'}`}
            onClick={() => pick(priority)}
          >
            <span className="text-3xl leading-none">{priority.icon}</span>
            <span className="font-semibold">{priority.label}</span>
          </button>
        ))}
      </div>

      {selected && <PriorityForm key={selected.id} priority={selected} onBack={() => setSelected(null)} onFinish={() => finish(selected)} />}

      <div className="pt-2 pb-8 text-center">
        <button type="button" className="btn-quiet" onClick={() => leaveFor(ROUTES.dashboard)}>Skip to dashboard →</button>
      </div>
    </main>
  );
}
