import { Fragment } from 'react';

/** Where the information above came from. `links` are entries from constants/links.js. */
export function Sources({ links }) {
  return (
    <footer className="sources">
      Sources:{' '}
      {links.map(({ label, url }, i) => (
        <Fragment key={url}>
          {i > 0 && ' · '}
          <a href={url} target="_blank" rel="noopener">{label}</a>
        </Fragment>
      ))}
    </footer>
  );
}
