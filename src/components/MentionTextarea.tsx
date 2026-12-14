import * as React from 'react';
import { Textarea } from './Textarea';
import type { TextareaProps } from './Textarea';
import { ListboxPopup, nextEnabled, optionId } from './Combobox';
import type { ListboxItem } from './Combobox';

export interface MentionOption {
  /** Stable id of the person or thing. */
  value: string;
  /** What is shown in the list and inserted by default ("Aline Uwase"). */
  label: string;
  /** Second line in the list (role, class, email). */
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface MentionTextareaProps extends Omit<TextareaProps, 'role'> {
  /** The people/things that can be mentioned. Filtered by what is typed after the trigger, unless `onMentionQuery` is given. */
  mentions: MentionOption[];
  /** Fires with the text typed after the trigger (and "" right after the trigger). Search on your side and pass the results back in `mentions`. When given, `mentions` is NOT filtered here. */
  onMentionQuery?: (query: string) => void;
  /** Called when an option is inserted. */
  onMentionSelect?: (option: MentionOption) => void;
  /** Character that opens the list. Default "@". */
  trigger?: string;
  /** Text put into the field for a chosen option. Default `@label ` (with a trailing space). */
  insertText?: (option: MentionOption, trigger: string) => string;
  loading?: boolean;
  loadingText?: string;
  emptyText?: string;
  /** Accessible name of the popup list. Default "Mention someone". */
  listboxLabel?: string;
  /** Spoken when the list changes. Default "3 people found" / "1 person found". */
  resultsLabel?: (count: number) => string;
}

/** The mention being typed at the caret: where the trigger is and the text after it, or null. */
export function findMention(text: string, caret: number, trigger = '@'): { start: number; query: string } | null {
  const before = text.slice(0, caret);
  const at = before.lastIndexOf(trigger);
  if (at < 0) return null;
  if (at > 0 && !/\s/.test(before[at - 1])) return null; // an e-mail address is not a mention
  const query = before.slice(at + trigger.length);
  if (/\s/.test(query)) return null;
  return { start: at, query };
}

function setNativeValue(el: HTMLTextAreaElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

/*
 * A textarea where typing "@" opens a list of people under the field. Arrow keys move, Enter or Tab
 * inserts, Escape closes the list (and only the list). Works controlled or uncontrolled, because the
 * chosen text goes in through a real input event.
 */
export const MentionTextarea = React.forwardRef<HTMLTextAreaElement, MentionTextareaProps>(
  (
    {
      mentions,
      onMentionQuery,
      onMentionSelect,
      trigger = '@',
      insertText = (o, t) => `${t}${o.label} `,
      loading,
      loadingText = 'Searching',
      emptyText = 'No one found',
      listboxLabel = 'Mention someone',
      resultsLabel = (n: number) => `${n} ${n === 1 ? 'person' : 'people'} found`,
      onChange,
      onKeyDown,
      onBlur,
      wrapperClassName = '',
      id,
      ...rest
    },
    ref,
  ) => {
    const autoId = React.useId();
    const fieldId = id ?? autoId;
    const listId = `${fieldId}-mentions`;
    const taRef = React.useRef<HTMLTextAreaElement | null>(null);
    const setRefs = (el: HTMLTextAreaElement | null) => {
      taRef.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = el;
    };

    const [mention, setMention] = React.useState<{ start: number; query: string } | null>(null);
    const [dismissedAt, setDismissedAt] = React.useState<number | null>(null);
    const [active, setActive] = React.useState(0);
    const [top, setTop] = React.useState(0);
    const lastQuery = React.useRef<string | null>(null);

    const sync = () => {
      const el = taRef.current;
      if (!el) return;
      const m = findMention(el.value, el.selectionStart ?? el.value.length, trigger);
      setMention(m);
      if (m) setTop(el.offsetTop + el.offsetHeight);
    };

    const q = mention?.query ?? '';
    const items: ListboxItem[] = React.useMemo(() => {
      if (!mention) return [];
      if (onMentionQuery) return mentions;
      const needle = q.toLowerCase();
      return mentions.filter((o) => o.label.toLowerCase().includes(needle));
    }, [mention, mentions, onMentionQuery, q]);

    const dismissed = mention !== null && dismissedAt === mention.start;
    const showEmpty = items.length === 0 && !loading;
    const popupOpen = mention !== null && !dismissed && (items.length > 0 || !!loading || showEmpty);

    React.useEffect(() => {
      if (!mention || dismissed) {
        lastQuery.current = null;
        return;
      }
      if (lastQuery.current !== mention.query) {
        lastQuery.current = mention.query;
        onMentionQuery?.(mention.query);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mention, dismissed]);

    React.useEffect(() => {
      setActive(items.length ? nextEnabled(items, -1, 1) : -1);
    }, [q, items.length]); // eslint-disable-line react-hooks/exhaustive-deps

    const choose = (item: ListboxItem) => {
      const el = taRef.current;
      if (!el || !mention || item.disabled) return;
      const option = mentions.find((o) => o.value === item.value) ?? item;
      const caret = el.selectionStart ?? el.value.length;
      const text = insertText(option, trigger);
      const next = el.value.slice(0, mention.start) + text + el.value.slice(caret);
      setNativeValue(el, next);
      const pos = mention.start + text.length;
      el.setSelectionRange(pos, pos);
      el.focus();
      setMention(null);
      onMentionSelect?.(option);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented || !popupOpen) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActive((a) => nextEnabled(items, a, 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActive((a) => nextEnabled(items, a < 0 ? 0 : a, -1));
      } else if ((e.key === 'Enter' || e.key === 'Tab') && active >= 0 && items[active]) {
        e.preventDefault();
        choose(items[active]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setDismissedAt(mention!.start);
      }
    };

    return (
      <div className="relative min-w-0">
        <Textarea
          {...rest}
          id={fieldId}
          ref={setRefs}
          wrapperClassName={wrapperClassName}
          role="combobox"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-expanded={popupOpen}
          aria-controls={popupOpen ? listId : undefined}
          aria-activedescendant={popupOpen && active >= 0 ? optionId(listId, active) : undefined}
          onChange={(e) => {
            onChange?.(e);
            sync();
          }}
          onKeyUp={(e) => {
            rest.onKeyUp?.(e);
            if (popupOpen && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) return;
            sync();
          }}
          onClick={(e) => {
            rest.onClick?.(e);
            sync();
          }}
          onKeyDown={handleKeyDown}
          onBlur={(e) => {
            onBlur?.(e);
            setMention(null);
          }}
        />
        {popupOpen && (
          <div className="absolute inset-x-0" style={{ top }}>
            <ListboxPopup
              id={listId}
              items={items}
              activeIndex={active}
              loading={loading}
              loadingText={loadingText}
              emptyText={showEmpty ? emptyText : undefined}
              query={q}
              onSelect={choose}
              onHover={setActive}
              aria-label={listboxLabel}
            />
          </div>
        )}
        <span role="status" className="sr-only">
          {popupOpen ? (items.length ? resultsLabel(items.length) : loading ? loadingText : emptyText) : ''}
        </span>
      </div>
    );
  },
);
MentionTextarea.displayName = 'PasipotiMentionTextarea';
