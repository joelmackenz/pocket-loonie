import { PROVINCE_TIP } from '../constants/tips.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { Explained } from './Tooltip.jsx';

/** The user's province, with a tooltip on how to change it. */
export function ProvinceName() {
  const { province } = useBudget();
  return <Explained lines={PROVINCE_TIP}>{province.name}</Explained>;
}
