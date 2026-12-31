// The list of budget segments and sub-segments: edit, add, remove, expand and drag to reorder.
// Its menu has the CSV backup, templates and color themes.
// Amounts are kept in dollars per year, and shown per period or as a percentage.
import { GripVertical, Menu, Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { SEGMENT_COLORS, UNALLOCATED_COLOR } from '../constants/budget.js';
import { SAVE_DATA_TIP } from '../constants/tips.js';
import { budgetToCsv } from '../data/budget-csv.js';
import { isRemoveAlertOff } from '../data/remove-alert.js';
import { editSubsegment, periodDivisor, recolorSegment, resizeSegment, segmentAmount, subsTotal, unallocatedIn } from '../domain/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { useSortable } from '../hooks/useSortable.js';
import { download } from '../utils/download.js';
import { moveItem } from '../utils/move-item.js';
import { ColorThemePicker } from './ColorThemePicker.jsx';
import { Dropdown } from './Dropdown.jsx';
import { ExpandButton } from './ExpandButton.jsx';
import { NumberInput } from './NumberInput.jsx';
import { RemoveButton } from './RemoveButton.jsx';
import { RemoveSegmentDialog } from './RemoveSegmentDialog.jsx';
import { TemplatePicker } from './TemplatePicker.jsx';
import { InfoTip, Tooltip } from './Tooltip.jsx';

const SUB_ROW = 'subsegment-row ledger-row text-muted';

const nextColor = (items) => SEGMENT_COLORS[items.length % SEGMENT_COLORS.length];

/** The number in what was typed, such as "1,234" or "30.5". */
const parse = (typed) => Number(typed.replace(/[^\d.]/g, '')) || 0;

/** An amount with its $ or % sign, whichever is picked. `amount` and `onChange` are in dollars per year. */
function AmountInput({ amount, onChange, ...props }) {
  const { budget, tax } = useBudget();
  const isPercent = budget.segmentUnit === 'percent' && tax.net > 0;
  const unit = isPercent ? tax.net / 100 : periodDivisor(budget);
  const shown = (Number(amount) || 0) / unit;

  function handleChange(typed) {
    const annual = parse(typed) * unit;
    onChange(isPercent ? annual : Math.round(annual));
  }

  return (
    <span className="flex items-center gap-0.5">
      {!isPercent && <span className="text-muted">$</span>}
      <NumberInput
        className="amount min-w-0"
        type="text"
        inputMode="decimal"
        aria-label={isPercent ? 'Percent of take-home pay' : 'Amount'}
        value={isPercent ? shown.toFixed(1) : Math.round(shown).toLocaleString()}
        onChange={handleChange}
        {...props}
      />
      {isPercent && <span className="text-muted">%</span>}
    </span>
  );
}

/** A name field that wraps and grows, so long names are never cut off. */
function NameInput({ label, value, onChange, className = '' }) {
  return (
    <span className={`grid min-w-0 grid-cols-1 ${className}`}>
      {/* Invisible copy that sets the height. Its extra padding covers the few pixels iPhones add inside a textarea. */}
      <span className="invisible col-start-1 row-start-1 border px-3 py-2 wrap-anywhere whitespace-pre-wrap" aria-hidden="true">{value || label}</span>
      <textarea
        className="col-start-1 row-start-1 resize-none overflow-hidden wrap-anywhere"
        rows="1"
        autoComplete="off"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[\r\n]+/g, ' '))}
      />
    </span>
  );
}

function SubsegmentRow({ sub, onEdit, onRemove }) {
  return (
    <div className={SUB_ROW}>
      <span className="drag-handle grid cursor-grab place-items-center self-stretch select-none active:cursor-grabbing" title="Drag to reorder"><GripVertical /></span>
      <input className="size-5 justify-self-center" type="color" aria-label="Color" value={sub.color} onChange={(e) => onEdit({ color: e.target.value })} />
      <NameInput label="Sub-category" value={sub.name} onChange={(name) => onEdit({ name })} />
      <AmountInput amount={sub.amount} onChange={(amount) => onEdit({ amount })} />
      <RemoveButton onClick={onRemove} />
    </div>
  );
}

function UnallocatedRow({ seg, onRemove }) {
  return (
    <div className={`${SUB_ROW} subsegment-unallocated`}>
      <span />
      <input className="size-5 justify-self-center" type="color" aria-label="Color" value={UNALLOCATED_COLOR} disabled />
      <input type="text" aria-label="Sub-category" value="Unallocated" disabled />
      <AmountInput amount={unallocatedIn(seg)} disabled />
      <RemoveButton title={`Remove unallocated (shrink ${seg.name} to its sub-categories)`} onClick={onRemove} />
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
        onClick={() => onChange(recolorSegment({ ...seg, subsegments: [...subs, { name: `Sub-category ${subs.length + 1}`, amount: 0 }] }, seg.color))}
      >
        <Plus />Add sub-category
      </button>
    </div>
  );
}

function Segment({ seg, onChange, onRemove }) {
  const amountInput = useRef(null);
  const subAmounts = useRef([]); // from before the total was edited; see resizeSegment
  const [shrinking, setShrinking] = useState(false);
  const [removing, setRemoving] = useState(false); // waiting for the user to confirm

  function resize(amount) {
    onChange(resizeSegment(seg, amount, subAmounts.current));
    setShrinking(subAmounts.current.reduce((sum, a) => sum + a, 0) > amount);
  }

  return (
    // The wrapper lets a segment and its sub-segments be dragged as a unit.
    <div className="segment-wrap border-b border-line py-1">
      <div className="ledger-row">
        <ExpandButton
          className="expand-toggle cursor-grab"
          expanded={!!seg.expanded}
          label="Sub-categories"
          title="Drag to reorder · click to expand"
          onClick={() => onChange({ ...seg, expanded: !seg.expanded })}
        />
        <input type="color" aria-label="Color" value={seg.color} onChange={(e) => onChange({ ...seg, color: e.target.value })} />
        <NameInput className="font-medium" label="Category" value={seg.name} onChange={(name) => onChange({ ...seg, name })} />
        <AmountInput
          ref={amountInput}
          amount={segmentAmount(seg)}
          onFocus={() => { subAmounts.current = (seg.subsegments ?? []).map((sub) => Number(sub.amount) || 0); }}
          onChange={resize}
          onBlur={() => setShrinking(false)}
        />
        <RemoveButton onClick={() => (isRemoveAlertOff() ? onRemove() : setRemoving(true))} />
      </div>
      {removing && <RemoveSegmentDialog seg={seg} onRemove={onRemove} onClose={() => setRemoving(false)} />}
      {seg.expanded && <Subsegments seg={seg} onChange={onChange} />}
      {shrinking && <Tooltip anchor={amountInput} above lines={['The sub-categories are going down too, each by the same share.']} />}
    </div>
  );
}

// The menu across from the plus button. It opens upward, because it's at the bottom of the page.
function BudgetMenu({ onNewTemplate, onNewColorTheme }) {
  const menu = useRef(null);
  const { budget } = useBudget();
  const item = (label, onPick, tip) => (
    <li className="flex items-center gap-1">
      <button type="button" className="btn-quiet flex-1 text-left" onClick={() => { menu.current.open = false; onPick(); }}>{label}</button>
      {tip}
    </li>
  );

  return (
    <Dropdown
      button={<Menu />}
      label="Budget menu"
      className="tour-save [&>summary]:border [&>summary]:border-field [&>summary]:bg-card"
      menuClassName="bottom-full mt-0 mb-1"
      ref={menu}
    >
      {item(
        'Save data',
        () => download('pocket-loonie.csv', budgetToCsv(budget), 'text/csv'),
        <InfoTip label="What Save data does" lines={SAVE_DATA_TIP} />
      )}
      {item('New template', onNewTemplate)}
      {item('New colour theme', onNewColorTheme)}
    </Dropdown>
  );
}

export function SegmentEditor() {
  const { budget, update } = useBudget();
  const { segments } = budget;
  const setSegments = (next) => update({ segments: next });
  const [pickingTemplate, setPickingTemplate] = useState(false);
  const [pickingColors, setPickingColors] = useState(false);
  const list = useSortable({
    draggable: '.segment-wrap',
    handle: '.expand-toggle',
    onMove: (from, to) => setSegments(moveItem(segments, from, to)),
  });

  return (
    <>
      <div ref={list}>
        {segments.map((seg, i) => (
          <Segment key={i} seg={seg} onChange={(next) => setSegments(segments.with(i, next))} onRemove={() => setSegments(segments.toSpliced(i, 1))} />
        ))}
      </div>
      {segments.length === 0 && (
        <button type="button" className="btn-outline mx-auto block" onClick={() => setPickingTemplate(true)}>Start from a template</button>
      )}
      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          className="tour-add btn-outline grid p-2 text-muted hover:text-ink"
          aria-label="Add category"
          title="Add category"
          onClick={() => setSegments([...segments, { name: `Category ${segments.length + 1}`, amount: 0, color: nextColor(segments) }])}
        >
          <Plus />
        </button>
        <BudgetMenu onNewTemplate={() => setPickingTemplate(true)} onNewColorTheme={() => setPickingColors(true)} />
      </div>
      {pickingTemplate && <TemplatePicker onClose={() => setPickingTemplate(false)} />}
      {pickingColors && <ColorThemePicker onClose={() => setPickingColors(false)} />}
    </>
  );
}
