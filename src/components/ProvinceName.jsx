import { PROVINCE_TIP } from '../constants/tips.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { Explained } from './Tooltip.jsx';

/** The user's province, with a tooltip on how to change it. Set `inLink` inside a link. */
export function ProvinceName({ inLink = false }) {
  const { province } = useBudget();
  // A link is already a tab stop.
  return <Explained lines={PROVINCE_TIP} tabIndex={inLink ? -1 : 0}>{province.name}</Explained>;
}
