// Save As Phone App: how to install Pocket Loonie on a phone or computer.
import { PageTitle } from '../components/PageTitle.jsx';

/** The a, b, c steps under a numbered one. */
function SubSteps({ children }) {
  return <ol className="mt-1 mb-0 list-[lower-alpha]">{children}</ol>;
}

export function SaveAsApp() {
  return (
    <main className="mx-auto max-w-prose px-4 py-4">
      <PageTitle>Save As Phone App</PageTitle>

      <article>
        <h2>iPhone</h2>
        <ol className="mb-0">
          <li>Open this website in <strong>Safari</strong></li>
          <li>
            Press the <strong>Share</strong> button
            <SubSteps>
              <li>If you don't see it, press the button beside the address bar first</li>
            </SubSteps>
          </li>
          <li>Press <strong>Add to Home Screen</strong></li>
          <li>
            Press <strong>Add</strong>
            <SubSteps>
              <li>Keep <strong>Open as Web App</strong> turned on</li>
            </SubSteps>
          </li>
        </ol>
      </article>

      <article>
        <h2>Android phone</h2>
        <ol className="mb-0">
          <li>Open this website in <strong>Chrome</strong></li>
          <li>Press the three dots beside the address bar</li>
          <li>
            Press <strong>Install and create shortcut</strong>
            <SubSteps>
              <li>If you don't see it, press <strong>Add to Home screen</strong></li>
            </SubSteps>
          </li>
          <li>Press <strong>Install</strong></li>
        </ol>
      </article>

      <article>
        <h2>Computer</h2>
        <h3>Chrome or Chromium</h3>
        <ol>
          <li>
            Press the <strong>Install</strong> icon in the address bar
            <SubSteps>
              <li>If you don't see it, press the three dots at the top right</li>
              <li>Press <strong>Cast, save, and share</strong></li>
              <li>Press <strong>Install page as app</strong></li>
            </SubSteps>
          </li>
          <li>Press <strong>Install</strong></li>
        </ol>
        <h3>Edge</h3>
        <ol className="mb-0">
          <li>Press the three dots at the top right</li>
          <li>
            Press <strong>More tools</strong>
            <SubSteps>
              <li>Press <strong>Apps</strong></li>
              <li>Press <strong>Install this site as an app</strong></li>
            </SubSteps>
          </li>
          <li>Press <strong>Install</strong></li>
        </ol>
      </article>
    </main>
  );
}
