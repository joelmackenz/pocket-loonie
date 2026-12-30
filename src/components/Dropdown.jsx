/** A button that opens a menu; `children` are its <li> items. Set `ref.current.open` to close it. */
export function Dropdown({ button, label, className = '', menuClassName = '', ref, children }) {
  return (
    <details className={`dropdown ${className}`} ref={ref}>
      <summary aria-label={label} title={label}>{button}</summary>
      <ul className={menuClassName}>{children}</ul>
    </details>
  );
}
