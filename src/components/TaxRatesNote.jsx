import { TAX } from '../constants/tax-rates.js';

const longDate = (date) => new Date(`${date}T00:00`).toLocaleDateString('en-CA', { dateStyle: 'long' });

function Source({ rates: { year, updated, source }, name, from }) {
  return (
    <span className="block">
      {year} {name} from <a href={source} target="_blank" rel="noopener">{from}</a>, updated {longDate(updated)}
    </span>
  );
}

/** Which year's tax rates the app uses, when they were last updated, and where they came from. */
export function TaxRatesNote({ province }) {
  const { incomeTax } = TAX.provinces[province];
  return (
    <small className="mt-4 block text-muted">
      <Source rates={TAX} name={incomeTax ? 'federal tax rates' : 'tax rates'} from="the CRA" />
      {incomeTax && <Source rates={incomeTax} name="Quebec tax rates" from="Revenu Québec" />}
    </small>
  );
}
