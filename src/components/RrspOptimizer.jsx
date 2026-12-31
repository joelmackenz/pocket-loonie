// How much more to put in an RRSP before each dollar saves less tax, folded away until it's opened.
import { ChevronRight } from 'lucide-react';
import { RRSP, TAX } from '../constants/tax-rates.js';
import { rrspOptimalAdvice } from '../domain/tax.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { dollars, money } from '../utils/format.js';
import { CalcNumber } from './CalcNumber.jsx';

const ROOM_PCT = `${RRSP.rate * 100}%`;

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
  if (advice.roomRemaining > 1 && advice.marginalRate < 0.0001) return "Contributing more wouldn't lower your tax.";
  if (advice.roomRemaining > 1) return "You're already at this bracket's threshold — additional room is saved at a lower marginal rate.";
  return "You've used your full estimated RRSP room.";
}

export function RrspOptimizer() {
  const { budget: { rrspUnusedRoom }, tax, province } = useBudget();
  if (tax.gross <= 0) return null;

  const advice = rrspOptimalAdvice(tax, province, rrspUnusedRoom);
  const ratePct = `${(advice.marginalRate * 100).toFixed(1)}%`;

  const rateMath = [
    `Federal ${(advice.marginalRateFederal * 100).toFixed(1)}% + ${province.name} ${(advice.marginalRateProvincial * 100).toFixed(1)}%`,
    `= ${ratePct} combined, on taxable income ${dollars(tax.taxableIncome)}`,
  ];
  const roomMath = [
    `${ROOM_PCT} of gross salary, capped at the ${TAX.year} dollar limit, plus unused room from past years:`,
    `min(${dollars(tax.gross)} × ${ROOM_PCT}, ${money(RRSP.dollarLimit)}) + ${money(Math.max(0, Number(rrspUnusedRoom) || 0))} = ${money(advice.room)}`,
    'Check CRA My Account for your real figure.',
  ];
  const remainingMath = [`Room ${money(advice.room)} − contributions ${money(tax.totalRrsp)} = ${money(advice.roomRemaining)}`];

  return (
    <details className="group mt-3 mb-4 rounded border border-line px-3 py-2.5 text-sm">
      <summary className="flex list-none items-center gap-2 group-open:mb-2 [&::-webkit-details-marker]:hidden">
        <span className="transition-transform group-open:rotate-90"><ChevronRight /></span>Your tax rate and RRSP room
      </summary>
      <Row label="Your marginal rate"><CalcNumber byProvince math={rateMath}>{ratePct}</CalcNumber></Row>
      <Row label="Estimated RRSP room"><CalcNumber math={roomMath}>{money(advice.room)}</CalcNumber></Row>
      <Row label="Room remaining"><CalcNumber math={remainingMath}>{money(advice.roomRemaining)}</CalcNumber></Row>
      <p className="mt-2 mb-0 text-muted"><Advice advice={advice} ratePct={ratePct} /></p>
    </details>
  );
}
