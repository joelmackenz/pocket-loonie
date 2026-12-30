// The list of budget segments and sub-segments: edit, add, remove, expand and drag to reorder.
// Amounts are kept per year and shown per period.
import { ChevronDown, ChevronRight, GripVertical, Plus, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { SEGMENT_COLORS, UNALLOCATED_COLOR } from '../constants/budget.js';
import { editSubsegment, periodDivisor, resizeSegment, segmentAmount, subsTotal, unallocatedIn } from '../domain/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { useSortable } from '../hooks/useSortable.js';
import { moveItem } from '../utils/move-item.js';
import { NumberInput } from './NumberInput.jsx';
import { Tooltip } from './Tooltip.jsx';

const SUB_ROW = 'subsegment-row ledger-row text-muted';

const nextColor = (items) => SEGMENT_COLORS[items.length % SEGMENT_COLORS.length];

function RemoveButton({ title = 'Remove', className = '', onClick }) {
  return <button type="button" className={`icon-button ${className}`} title={title} aria-label={title} onClick={onClick}><X /></button>;
}

/** An amount field in the selected period's terms; `amount` and `onChange` are per year. */
function AmountInput({ amount, onChange, ...props }) {
  const { budget } = useBudget();
  const divisor = periodDivisor(budget);
  return (
    <NumberInput
      min="0"
      step="1"
      aria-label="Amount"
      value={Math.round((Number(amount) || 0) / divisor)}
      onChange={(typed) => onChange(Math.max(0, Math.round(Number(typed) * divisor)))}
      {...props}
    />
  );
}

function SubsegmentRow({ sub, onEdit, onRemove }) {
  return (
    <div className={SUB_ROW}>
      <span className="drag-handle grid cursor-grab place-items-center self-stretch select-none active:cursor-grabbing" title="Drag to reorder"><GripVertical /></span>
      <input className="size-5 justify-self-center" type="color" aria-label="Color" value={sub.color} onChange={(e) => onEdit({ color: e.target.value })} />
      <input type="text" aria-label="Sub-segment name" placeholder="Sub-segment name" value={sub.name} onChange={(e) => onEdit({ name: e.target.value })} />
      <AmountInput amount={sub.amount} onChange={(amount) => onEdit({ amount })} />
      <RemoveButton className="col-start-6" onClick={onRemove} />
    </div>
  );
}

function UnallocatedRow({ seg, onRemove }) {
  return (
    <div className={`${SUB_ROW} subsegment-unallocated`}>
      <span />
      <input className="size-5 justify-self-center" type="color" aria-label="Color" value={UNALLOCATED_COLOR} disabled />
      <input type="text" aria-label="Name" value="Unallocated" disabled />
      <AmountInput amount={unallocatedIn(seg)} disabled />
      <RemoveButton className="col-start-6" title={`Remove unallocated (shrink ${seg.name} to its sub-segments)`} onClick={onRemove} />
    </div>
  );
}

function Subsegments({ seg, onChange }) {
  const subs = seg.subsegments ?? [];
  const setSubs = (subsegments) => onChange({ ...seg, subsegments });
  const list = useSortable({
    draggable: '.subsegment-row:not(.subsegment-unallocated)',
    handle: '.drag-handle',
    onMove: (from, to) => setSubs(moveItem(subs, from, to)),
  });

  return (
    <div className="pb-2" ref={list}>
      {subs.map((sub, j) => (
        <SubsegmentRow key={j} sub={sub} onEdit={(patch) => onChange(editSubsegment(seg, j, patch))} onRemove={() => setSubs(subs.toSpliced(j, 1))} />
      ))}
      {unallocatedIn(seg) > 0 && <UnallocatedRow seg={seg} onRemove={() => onChange({ ...seg, amount: subsTotal(seg) })} />}
      <button
        type="button"
        className="btn-quiet ml-17 inline-flex items-center gap-1 px-2 py-1.5 text-sm"
        onClick={() => setSubs([...subs, { name: `Sub-segment ${subs.length + 1}`, amount: 0, color: nextColor(subs) }])}
      >
        <Plus />Add sub-segment
      </button>
    </div>
  );
}

function Segment({ seg, net, onChange, onRemove }) {
  const amountInput = useRef(null);
  const subAmounts = useRef([]); // from before the total was edited; see resizeSegment
  const [shrinking, setShrinking] = useState(false);

  function resize(amount) {
    onChange(resizeSegment(seg, amount, subAmounts.current));
    setShrinking(subAmounts.current.reduce((sum, a) => sum + a, 0) > amount);
  }

  return (
    // The wrapper lets a segment and its sub-segments be dragged as a unit.
    <div className="segment-wrap border-b border-line py-1">
      <div className="ledger-row">
        <button
          type="button"
          className="expand-toggle icon-button cursor-grab hover:text-ink"
          aria-expanded={!!seg.expanded}
          aria-label="Sub-segments"
          title="Drag to reorder · click to expand"
          onClick={() => onChange({ ...seg, expanded: !seg.expanded })}
        >
          {seg.expanded ? <ChevronDown /> : <ChevronRight />}
        </button>
        <input type="color" aria-label="Color" value={seg.color} onChange={(e) => onChange({ ...seg, color: e.target.value })} />
        <input className="font-medium" type="text" aria-label="Name" placeholder="Name" value={seg.name} onChange={(e) => onChange({ ...seg, name: e.target.value })} />
        <AmountInput
          ref={amountInput}
          amount={segmentAmount(seg)}
          onFocus={() => { subAmounts.current = (seg.subsegments ?? []).map((sub) => Number(sub.amount) || 0); }}
          onChange={resize}
          onBlur={() => setShrinking(false)}
        />
        <span className="text-right text-xs whitespace-nowrap text-muted tabular-nums">
          {net > 0 ? `${((segmentAmount(seg) / net) * 100).toFixed(1)}%` : '—'}
        </span>
        <RemoveButton onClick={onRemove} />
      </div>
      {seg.expanded && <Subsegments seg={seg} onChange={onChange} />}
      {shrinking && <Tooltip anchor={amountInput} above lines={['The sub-segments are going down too, each by the same share.']} />}
    </div>
  );
}

export function SegmentEditor() {
  const { budget, tax, update } = useBudget();
  const { segments } = budget;
  const setSegments = (next) => update({ segments: next });
  const list = useSortable({
    draggable: '.segment-wrap',
    handle: '.expand-toggle',
    onMove: (from, to) => setSegments(moveItem(segments, from, to)),
  });

  return (
    <>
      <div ref={list}>
        {segments.map((seg, i) => (
          <Segment key={i} seg={seg} net={tax.net} onChange={(next) => setSegments(segments.with(i, next))} onRemove={() => setSegments(segments.toSpliced(i, 1))} />
        ))}
      </div>
      <button
        type="button"
        className="btn-outline mt-4 inline-flex items-center gap-2"
        onClick={() => setSegments([...segments, { name: `Segment ${segments.length + 1}`, amount: 0, color: nextColor(segments) }])}
      >
        <Plus />Add segment
      </button>
    </>
  );
}
