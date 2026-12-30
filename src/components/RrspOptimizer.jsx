// How much more to put in an RRSP before each dollar saves less tax.
import { RRSP_2026 } from '../constants/tax-2026.js';
import { rrspOptimalAdvice } from '../domain/tax.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { dollars, money } from '../utils/format.js';
import { CalcNumber } from './CalcNumber.jsx';

const ROOM_PCT = `${RRSP_2026.rate * 100}%`;

function Row({ label, children }) {
  return <div className="flex justify-between py-0.5"><span>{label}</span><strong>{children}</strong></div>;
}

function Advice({ advice, ratePct }) {
  if (advice.recommendedTopUp > 1) {
    return (
      <>
        Contribute <strong><CalcNumber byProvince>{money(advice.recommendedTopUp)}</CalcNumber></strong> more to use up your
        current {ratePct} bracket (est. extra refund{' '}
        <strong><CalcNumber byProvince>{money(advice.estimatedSavingsOnTopUp)}</CalcNumber></strong>).
      </>
    );
  }
  if (advice.roomRemaining > 1) return "You're already at this bracket's threshold — additional room is saved at a lower marginal rate.";
  return "You've used your full estimated RRSP room.";
}

export function RrspOptimizer() {
  const { tax, province } = useBudget();
  if (tax.gross <= 0) return null;

  // Goes by the deductible total, since that's what has already lowered taxable income and used room.
  const advice = rrspOptimalAdvice(tax.gross, tax.deductibleRrsp, province);
  const ratePct = `${(advice.marginalRate * 100).toFixed(1)}%`;

  const rateMath = [
    `Federal ${(advice.marginalRateFederal * 100).toFixed(1)}% + ${province.name} ${(advice.marginalRateProvincial * 100).toFixed(1)}%`,
    `= ${ratePct} combined, on taxable income ${dollars(tax.taxableIncome)}`,
  ];
  const roomMath = [
    `${ROOM_PCT} of gross salary, capped at the 2026 dollar limit:`,
    `min(${dollars(tax.gross)} × ${ROOM_PCT}, ${money(RRSP_2026.dollarLimit)}) = ${money(advice.room)}`,
    'Ignores prior-year carry-forward room — check CRA My Account for your real figure.',
  ];
  const remainingMath = [`Room ${money(advice.room)} − contributions ${money(tax.deductibleRrsp)} = ${money(advice.roomRemaining)}`];

  return (
    <div className="mt-3 mb-4 rounded border border-line px-3 py-2.5 text-sm">
      <Row label="Your marginal rate"><CalcNumber byProvince math={rateMath}>{ratePct}</CalcNumber></Row>
      <Row label="Estimated RRSP room"><CalcNumber math={roomMath}>{money(advice.room)}</CalcNumber></Row>
      <Row label="Room remaining"><CalcNumber math={remainingMath}>{money(advice.roomRemaining)}</CalcNumber></Row>
      <p className="mt-2 mb-0 text-muted"><Advice advice={advice} ratePct={ratePct} /></p>
    </div>
  );
}
