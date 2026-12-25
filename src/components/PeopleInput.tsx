import React, { useRef, useState } from 'react';
import { AlertCircle, X } from '../icons/icons';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { ChipInput, type ChipInputProps, type ChipTokenApi } from './ChipInput';
import { focusRing } from './focusRing';
import { transition } from './motion';
import { Popover } from './Popover';

export interface Person {
  name?: string;
  address: string;
}

export interface PeopleMoveTarget {
  /** "Move to Cc" */
  label: string;
  onMove: (value: string) => void;
}

export interface PeopleInputProps
  extends Omit<ChipInputProps, 'suggestions' | 'renderToken' | 'renderChip' | 'removeLabel' | 'normalize'> {
  /** Values are "Name <address>" or a bare address. */
  normalize?: (raw: string) => string;
  /** People to offer while typing. */
  people?: Person[];
  /** A person's photo, when you have one; initials otherwise. */
  photoFor?: (address: string) => string | undefined;
  /** The sender's own domain. Anyone on another domain is marked "outside", in words. */
  ownDomain?: string;
  /** Other fields a person can be moved to (menu on their card). */
  moveTargets?: PeopleMoveTarget[];
  /** Fields sharing a group accept each other's people by drag and drop. */
  dragGroup?: string;
  copyLabel?: string;
  editAddressLabel?: string;
  removePersonLabel?: (name: string) => string;
  invalidText?: string;
  outsideText?: (domain: string) => string;
  outsideSummary?: (count: number, domain: string) => string;
}

export function parsePerson(value: string): Person {
  const m = value.match(/^(.*)<([^<>]*)>\s*$/);
  if (!m) return { address: value.trim() };
  const name = m[1].trim().replace(/^"|"$/g, '').trim();
  return name ? { name, address: m[2].trim() } : { address: m[2].trim() };
}

export const formatPerson = (p: Person): string => (p.name ? `${p.name} <${p.address}>` : p.address);

/** True when the address is on a different domain from the sender (subdomains count as inside). */
export function isOutside(address: string, ownDomain?: string): boolean {
  const domain = address.split('@')[1]?.toLowerCase();
  const own = ownDomain?.toLowerCase();
  if (!domain || !own) return false;
  return domain !== own && !domain.endsWith(`.${own}`);
}

const dragType = (group: string) => `application/x-pasipoti-person-${group.toLowerCase()}`;

interface TokenProps extends ChipTokenApi {
  ownDomain?: string;
  photo?: string;
  moveTargets?: PeopleMoveTarget[];
  dragGroup?: string;
  copyLabel: string;
  editAddressLabel: string;
  removePersonLabel: (name: string) => string;
  invalidText: string;
  outsideText: (domain: string) => string;
}

/** A person in the field: face and name. Pressing it opens their card: full address and what you can do. */
function PersonToken({
  value,
  invalid,
  disabled,
  remove,
  edit,
  ownDomain,
  photo,
  moveTargets,
  dragGroup,
  copyLabel,
  editAddressLabel,
  removePersonLabel,
  invalidText,
  outsideText,
}: TokenProps) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLButtonElement>(null);
  const person = parsePerson(value);
  const shown = person.name || person.address;
  const outside = !invalid && isOutside(person.address, ownDomain);
  const domain = person.address.split('@')[1] ?? '';
  const tone = invalid
    ? 'border-stroke-danger bg-surface-danger-subtle text-fg-danger'
    : outside
      ? 'border-stroke-warning bg-surface-warning-subtle text-fg'
      : 'border-stroke bg-surface-raised text-fg';
  const act = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  return (
    <span
      className={`inline-flex min-w-0 max-w-full items-center rounded-pill border ${tone} ${transition}`}
      data-invalid={invalid || undefined}
      data-outside={outside || undefined}
      draggable={!!dragGroup && !disabled}
      onDragStart={(e) => {
        if (!dragGroup) return;
        e.dataTransfer.setData(dragType(dragGroup), value);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onDragEnd={(e) => {
        if (e.dataTransfer.dropEffect === 'move') remove();
      }}
    >
      <button
        ref={anchor}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={outside ? `${person.address} (${outsideText(ownDomain!)})` : person.address}
        onClick={() => setOpen((o) => !o)}
        onDoubleClick={() => {
          setOpen(false);
          edit();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Delete' || e.key === 'Backspace') {
            e.preventDefault();
            remove();
          }
        }}
        className={`inline-flex h-8 pointer-coarse:h-11 min-w-0 items-center gap-1.5 rounded-pill pl-1 pr-1.5 text-sm ${focusRing}`}
      >
        {invalid ? (
          <AlertCircle width={20} height={20} className="ml-0.5 shrink-0" aria-hidden="true" />
        ) : (
          <Avatar name={shown} src={photo} tone="auto" size="xs" aria-hidden="true" />
        )}
        <span className="min-w-0 truncate">{shown}</span>
        {(invalid || outside) && <span className="sr-only">{invalid ? invalidText : outsideText(ownDomain!)}</span>}
      </button>
      {!disabled && (
        <button
          type="button"
          onClick={remove}
          aria-label={removePersonLabel(shown)}
          className={`relative mr-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-pill hover:bg-current/15 after:absolute after:-inset-1 pointer-coarse:after:-inset-2.5 after:content-[''] ${focusRing}`}
        >
          <X width={14} height={14} aria-hidden="true" />
        </button>
      )}
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={anchor} aria-label={shown} width={320}>
        <div className="flex items-start gap-3">
          <Avatar name={shown} src={photo} tone="auto" size="lg" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            {person.name && <p className="break-words text-sm font-semibold text-fg">{person.name}</p>}
            <p className="break-all text-sm text-fg-subtle">{person.address}</p>
            {(invalid || outside) && (
              <p className={`mt-1 text-sm font-medium ${invalid ? 'text-fg-danger' : 'text-fg-warning'}`}>
                {invalid ? invalidText : outsideText(ownDomain!)}
              </p>
            )}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 border-t border-stroke pt-3">
          {!invalid && (
            <Button type="button" variant="secondary" size="sm" onClick={act(() => void navigator.clipboard?.writeText(person.address))}>
              {copyLabel}
            </Button>
          )}
          <Button type="button" variant="secondary" size="sm" onClick={act(edit)}>
            {editAddressLabel}
          </Button>
          {moveTargets?.map((t) => (
            <Button
              key={t.label}
              type="button"
              variant="secondary"
              size="sm"
              onClick={act(() => {
                t.onMove(value);
                remove();
              })}
            >
              {t.label}
            </Button>
          ))}
        </div>
      </Popover>
    </span>
  );
}

/**
 * The people an email or invitation goes to. Built on ChipInput (typing, pasting, keyboard) with faces,
 * a card per person, moving between fields, and a plain warning for people outside your organisation.
 */
export function PeopleInput({
  people,
  photoFor,
  ownDomain,
  moveTargets,
  dragGroup,
  copyLabel = 'Copy address',
  editAddressLabel = 'Edit',
  removePersonLabel = (name) => `Remove ${name}`,
  invalidText = 'Check this address',
  outsideText = (domain) => `Outside ${domain}`,
  outsideSummary = (count, domain) => `${count} ${count === 1 ? 'person is' : 'people are'} outside ${domain}`,
  value,
  onChange,
  disabled,
  variant,
  ...rest
}: PeopleInputProps) {
  const [over, setOver] = useState(false);
  const outsideCount = value.filter((v) => isOutside(parsePerson(v).address, ownDomain)).length;
  const accepts = (e: React.DragEvent) => !!dragGroup && !disabled && e.dataTransfer.types.includes(dragType(dragGroup));

  return (
    <div
      className={`min-w-0 rounded-md ${over ? 'bg-surface-selected-subtle ring-2 ring-stroke-focused' : ''}`}
      onDragOver={(e) => {
        if (!accepts(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={(e) => {
        if (!accepts(e)) return;
        e.preventDefault();
        setOver(false);
        const dropped = e.dataTransfer.getData(dragType(dragGroup!));
        // Dropped back where it came from: cancel the move so the source does not remove it.
        if (value.includes(dropped)) e.dataTransfer.dropEffect = 'none';
        else onChange([...value, dropped]);
      }}
    >
      <ChipInput
        {...rest}
        variant={variant}
        value={value}
        onChange={onChange}
        disabled={disabled}
        suggestions={(people ?? []).map((p) => ({
          value: formatPerson(p),
          label: p.name || p.address,
          description: [p.name ? p.address : null, isOutside(p.address, ownDomain) ? outsideText(ownDomain!) : null].filter(Boolean).join(', ') || undefined,
          icon: <Avatar name={p.name || p.address} src={photoFor?.(p.address)} tone="auto" size="sm" aria-hidden="true" />,
        }))}
        renderToken={(api) => (
          <PersonToken
            {...api}
            photo={photoFor?.(parsePerson(api.value).address)}
            ownDomain={ownDomain}
            moveTargets={moveTargets}
            dragGroup={dragGroup}
            copyLabel={copyLabel}
            editAddressLabel={editAddressLabel}
            removePersonLabel={removePersonLabel}
            invalidText={invalidText}
            outsideText={outsideText}
          />
        )}
      />
      {outsideCount > 0 && (
        <p role="status" className="pb-1 text-xs pointer-coarse:text-sm font-medium text-fg-warning">
          {outsideSummary(outsideCount, ownDomain!)}
        </p>
      )}
    </div>
  );
}

PeopleInput.displayName = 'PasipotiPeopleInput';
