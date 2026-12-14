import React, { useState } from 'react';
import { ColorInput as KitColorInput } from '../../src/components/ColorInput';
import { ColorSwatchPicker as KitSwatchPicker } from '../../src/components/ColorSwatchPicker';
import {
  Calendar,
  ColorSwatchPicker,
  DatePicker,
  DateRangePicker,
  TimePicker,
  TimezoneSelect,
  addDays,
  toISODate,
  todayISO,
  parseISODate,
} from '../../src/groups/pickers';
import type { DateRange } from '../../src/groups/pickers';

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium text-fg-subtle">{title}</h3>
      {children}
    </div>
  );
}

const swatches = [
  { value: 'var(--pds-interactive-primary)', label: 'Navy' },
  { value: 'var(--pds-fg-success)', label: 'Green' },
  { value: 'var(--pds-fg-warning)', label: 'Amber' },
  { value: 'var(--pds-fg-danger)', label: 'Red' },
  { value: 'var(--pds-fg-brand)', label: 'Brand' },
  { value: 'var(--pds-fg-subtle)', label: 'Grey' },
];

export default function PickersSection() {
  const today = todayISO();
  const t = parseISODate(today) as Date;
  const [day, setDay] = useState('');
  const [calDay, setCalDay] = useState(today);
  const [calRange, setCalRange] = useState<DateRange>({});
  const [range, setRange] = useState<DateRange>({});
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('10:00');
  const [h12, setH12] = useState('15:30');
  const [zone, setZone] = useState('Africa/Kigali');
  const [color, setColor] = useState(swatches[0].value);
  const [custom, setCustom] = useState('#1f6feb');
  const [month, setMonth] = useState('');
  const [slot, setSlot] = useState('');
  const presets = [
    { label: 'Next 7 days', range: { start: today, end: toISODate(addDays(t, 7)) } },
    { label: 'Next 30 days', range: { start: today, end: toISODate(addDays(t, 30)) } },
  ];

  return (
    <section className="flex flex-col gap-8 max-w-3xl">
      <h2 className="text-xl font-semibold text-fg">Pickers</h2>

      <Block title="Calendar: single, Monday start, today marker">
        <Calendar value={calDay} onChange={setCalDay} aria-label="Single date calendar" />
        <p className="text-xs text-fg-subtle">Value: {calDay}</p>
      </Block>

      <Block title="Calendar: onMonthChange, hideNav + compact, per-day marker and tooltip, today from a time zone">
        <Calendar
          compact
          value={slot}
          onChange={setSlot}
          onMonthChange={setMonth}
          today={toISODate(addDays(t, 2))}
          renderDayExtra={(iso) => (parseISODate(iso)!.getDate() % 5 === 0 ? <span className="h-1 w-1 rounded-pill bg-action-accent" /> : null)}
          dayTitle={(iso) => (parseISODate(iso)!.getDate() % 5 === 0 ? 'Market day: 2 events' : undefined)}
          aria-label="Compact calendar with markers"
        />
        <p className="text-xs text-fg-subtle">Month loaded: {month || '(none yet, use the arrows)'}. "Today" is set 2 days ahead on purpose. Hover a dotted day.</p>
        <Calendar hideNav defaultMonth={toISODate(t)} aria-label="Calendar without arrows" />
      </Block>

      <Block title="Pickers with wrapperClassName (w-40 / w-32 / max-w-xs)">
        <div className="flex flex-wrap items-end gap-3">
          <DatePicker label="Date" wrapperClassName="w-40" value={day} onChange={setDay} />
          <TimePicker label="Time" wrapperClassName="w-32" value={start} onChange={setStart} />
          <TimezoneSelect label="Zone" wrapperClassName="max-w-xs" value={zone} onChange={setZone} />
        </div>
      </Block>

      <Block title="Calendar: Sunday start, min / max, a disabled weekday, French names">
        <Calendar
          weekStartsOn={0}
          locale="fr"
          min={toISODate(addDays(t, -3))}
          max={toISODate(addDays(t, 40))}
          isDateDisabled={(iso) => (parseISODate(iso) as Date).getDay() === 6}
          aria-label="Restricted calendar"
        />
      </Block>

      <Block title="Calendar: range, two months">
        <Calendar mode="range" months={2} range={calRange} onRangeChange={setCalRange} aria-label="Range calendar" />
        <p className="text-xs text-fg-subtle">
          {calRange.start ?? '...'} to {calRange.end ?? '...'}
        </p>
      </Block>

      <Block title="At 360px: two months stack, 44px day cells on touch">
        <div className="w-[360px] max-w-full rounded-lg border border-stroke bg-surface-raised p-3">
          <Calendar mode="range" months={2} range={calRange} onRangeChange={setCalRange} aria-label="Phone-width range calendar" />
        </div>
      </Block>

      <Block title="DatePicker: md, required, optional, hint, error, disabled, sm">
        <DatePicker label="Due date" required value={day} onChange={setDay} hint="Type 25/11/2026 or pick" locale="en-GB" />
        <DatePicker label="Reminder" optional locale="en-US" />
        <DatePicker label="Birth date" error="Enter a date in the past" max={today} locale="en-GB" />
        <DatePicker label="Locked" disabled value={today} />
        <DatePicker label="Compact" size="sm" />
      </Block>

      <Block title="DateRangePicker with presets">
        <DateRangePicker label="Period" optional value={range} onChange={setRange} presets={presets} locale="en-GB" />
        <DateRangePicker label="Period (error)" error="Choose a period" />
      </Block>

      <Block title="TimePicker: 24h start + end with durations, 12h, sm, error, disabled">
        <div className="flex flex-wrap gap-3">
          <div className="w-40">
            <TimePicker label="Start" required value={start} onChange={setStart} />
          </div>
          <div className="w-40">
            <TimePicker label="End" after={start} value={end} onChange={setEnd} step={15} />
          </div>
          <div className="w-40">
            <TimePicker label="12-hour" format="12h" value={h12} onChange={setH12} />
          </div>
          <div className="w-40">
            <TimePicker label="Compact" size="sm" optional />
          </div>
          <div className="w-40">
            <TimePicker label="Error" error="Pick a time" />
          </div>
          <div className="w-40">
            <TimePicker label="Locked" disabled value="08:00" />
          </div>
        </div>
      </Block>

      <Block title="TimezoneSelect: default, required, error, disabled, sm">
        <TimezoneSelect label="Time zone" required value={zone} onChange={setZone} hint="Used for event times" />
        <TimezoneSelect label="Empty" optional />
        <TimezoneSelect label="With error" error="Choose a time zone" />
        <TimezoneSelect label="Locked" disabled value="UTC" />
        <TimezoneSelect label="Compact" size="sm" value={zone} onChange={setZone} />
      </Block>

      <Block title="ColorSwatchPicker: swatches, custom hex, error, disabled">
        <ColorSwatchPicker label="Label colour" required swatches={swatches} value={color} onChange={setColor} />
        <ColorSwatchPicker label="With custom" optional allowCustom swatches={swatches} value={custom} onChange={setCustom} hint="Type any #RRGGBB" />
        <ColorSwatchPicker label="With error" swatches={swatches} error="Pick a colour" />
        <ColorSwatchPicker aria-label="Disabled colours" disabled swatches={swatches} value={swatches[1].value} />
      </Block>
      <Round6PickersDemo />
    </section>
  );
}

function Round6PickersDemo() {
  const [c, setC] = useState('#193059');
  const [t, setT] = useState('#193059cc');
  const [live, setLive] = useState('#1f6feb');
  return (
    <div className="mt-8 max-w-md space-y-5 border-t border-stroke pt-6">
      <h3 className="text-h3 text-fg">0.3.7: ColorInput and swatches with a free colour</h3>
      <KitColorInput label="Brand colour" value={c} onChange={setC} hint="Type a code or use the picker." />
      <KitColorInput label="Overlay (with transparency)" alpha value={t} onChange={setT} />
      <KitColorInput label="Live while dragging" live value={live} onChange={setLive} hint={'Live value: ' + live} />
      <KitSwatchPicker label="Calendar colour" custom swatches={[{ value: '#193059', label: 'Navy' }, { value: '#b45309', label: 'Amber' }]} value={c} onChange={setC} />
    </div>
  );
}
