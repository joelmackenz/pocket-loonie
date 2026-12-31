import { useEffect, useRef } from 'react';

/** A pop-up that's open for as long as it's rendered. `footer` holds its buttons, after Cancel. */
export function Dialog({ title, onClose, closeLabel = 'Cancel', footer, children }) {
  const dialog = useRef(null);

  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);

  return (
    // onCancel is the Escape key.
    <dialog ref={dialog} onCancel={onClose}>
      <article>
        <header><strong>{title}</strong></header>
        {children}
        <footer>
          <button type="button" className="btn-quiet" onClick={onClose}>{closeLabel}</button>
          {footer}
        </footer>
      </article>
    </dialog>
  );
}

/** A titled list of choices. `options` is [{ value, label, hints? }], and `onChange` gets the value. */
export function RadioGroup({ legend, name, options, value, onChange, children }) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input type="radio" name={name} checked={option.value === value} onChange={() => onChange(option.value)} />
          {option.label}
          {option.hints?.map((hint) => <small key={hint} className="ml-11 list-item list-disc text-muted">{hint}</small>)}
        </label>
      ))}
      {children}
    </fieldset>
  );
}
