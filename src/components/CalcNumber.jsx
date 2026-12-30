import { PROVINCE_TIP } from '../constants/tips.js';
import { Explained } from './Tooltip.jsx';

/**
 * A calculated number, with a tooltip explaining it. `math` is the lines showing how it was worked
 * out. Add `byProvince` when it depends on the province's tax rates.
 */
export function CalcNumber({ math = [], byProvince = false, className, children }) {
  return <Explained lines={byProvince ? [...math, ...PROVINCE_TIP] : math} className={className}>{children}</Explained>;
}
