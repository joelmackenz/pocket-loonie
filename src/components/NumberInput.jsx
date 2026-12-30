import { useState } from 'react';

/**
 * A number field. `onChange` gets the typed text. For a formatted `value` like "1,234", set
 * type="text", since number fields only take plain digits. While it's being typed in, it shows exactly what
 * was typed, even if `value` comes back rounded or as 0.
 */
export function NumberInput({ value, onChange, onBlur, ...props }) {
  const [typed, setTyped] = useState(null);
  return (
    <input
      type="number"
      {...props}
      value={typed ?? value}
      onChange={(e) => {
        setTyped(e.target.value);
        onChange(e.target.value);
      }}
      onBlur={() => {
        setTyped(null);
        onBlur?.();
      }}
    />
  );
}

/** A large "$ [amount]" field. */
export function MoneyInput(props) {
  return (
    <div className="total-row">
      <span className="prefix">$</span>
      <NumberInput min="0" {...props} />
    </div>
  );
}
