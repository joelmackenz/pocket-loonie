import { listProvinces } from '../domain/tax.js';

/** Menu of provinces and territories. `value` is a province code, and `onChange` gets the new one. */
export function ProvinceSelect({ onChange, ...props }) {
  return (
    <select {...props} onChange={(e) => onChange(e.target.value)}>
      {listProvinces().map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
    </select>
  );
}
