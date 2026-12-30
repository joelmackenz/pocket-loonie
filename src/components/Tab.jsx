/** One button in a group where one is picked. */
export function Tab({ active, className = '', ...props }) {
  return <button type="button" className={`tab ${active ? 'active' : ''} ${className}`} aria-pressed={active} {...props} />;
}

/** A row of Tabs. `options` is { value: label }, and `onChange` gets the picked value. */
export function Tabs({ options, value, onChange, label, className = '', tabClassName }) {
  return (
    <div className={`tabs ${className}`} role="group" aria-label={label}>
      {Object.entries(options).map(([option, text]) => (
        <Tab key={option} className={tabClassName} active={option === value} onClick={() => onChange(option)}>{text}</Tab>
      ))}
    </div>
  );
}
