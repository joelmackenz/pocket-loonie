// RRSP & tax links: links to official CRA pages, by topic. It gives no information of its own.
import { PageTitle } from '../components/PageTitle.jsx';
import { LINKS } from '../constants/links.js';

const GROUPS = {
  RRSPs: {
    'Lower your taxable income': [LINKS.claimRrsp],
    'Find your RRSP room': [LINKS.rrspRoom, LINKS.deductionLimit, LINKS.rrspLimits],
    'Claim your deduction in a later year': [LINKS.unusedRrsp],
  },
  'Other tax topics': {
    'Save for a first home': [LINKS.fhsa],
    'Look up your tax bracket': [LINKS.taxRates],
  },
};

export function TaxLinks() {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-4">
      <PageTitle>RRSP & tax links</PageTitle>
      <p className="rounded bg-note px-3 py-2">Not tax advice. These links open other websites.</p>
      {Object.entries(GROUPS).map(([group, topics]) => (
        <article key={group}>
          <h2>{group}</h2>
          {Object.entries(topics).map(([topic, links]) => (
            <section key={topic}>
              <h3 className="mb-2">{topic}</h3>
              <ul className="mb-0 list-none pl-0">
                {links.map(({ label, url }) => (
                  <li key={url}><a href={url} target="_blank" rel="noopener">{label}</a></li>
                ))}
              </ul>
            </section>
          ))}
        </article>
      ))}
    </main>
  );
}
