// About this app: what it's for, where your data stays, and credits.
import { PageTitle } from '../components/PageTitle.jsx';
import { LINKS } from '../constants/links.js';

export function About() {
  return (
    <main className="mx-auto max-w-prose px-4 py-4">
      <PageTitle>About this app</PageTitle>
      <p>Pocket Loonie is an app made by <a href="https://joelmackenzie.ca" target="_blank" rel="noopener">Joel Mackenzie</a>.</p>
      <p>Pocket Loonie helps Canadians plan their savings and get the most out of their income.</p>
      <div className="mb-4 rounded bg-note px-3 py-2">
        <p>
          <strong>This app does not offer financial advice.</strong> It's only meant for tracking your expenses and
          showing information that's already freely available on the internet.
        </p>
        <p className="mb-0">
          It's for personal planning and money management, and a convenient way to see RRSP calculations. Its numbers are
          estimates that may be wrong. You manage your money at
          your own discretion and risk. We accept no liability for any action taken, or any loss that results, based on
          the information in this app.
        </p>
      </div>
      <p>
        It's made to run entirely offline and doesn't send any of your data to any server. Everything you enter stays
        on this device, in this browser.
      </p>
      <p>
        You can download a copy of your budget at any time with <strong>Save data</strong>, in the menu below your
        categories on the Dashboard.
      </p>
      <h2 className="mt-8">Attributions</h2>
      <p>
        Coin Flip by bone666138 -- <a href="https://freesound.org/s/198877/" target="_blank" rel="noopener">https://freesound.org/s/198877/</a> --
        License: <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">Attribution 4.0</a>
      </p>
      <p><a href={LINKS.savingsGuide.url} target="_blank" rel="noopener">{LINKS.savingsGuide.label}</a></p>
    </main>
  );
}
