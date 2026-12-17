import type { MenuEntry } from './Menu';

export type MenuGroupRule = string | null | ((entry: MenuEntry) => string | null);

/**
 * Turns a long menu written as headings + items into Google-style submenus.
 *
 * A group is a `label` entry plus the entries after it, up to the next label or separator. `rules` is keyed by the
 * label text and says where that group's entries go: a submenu name (several headings can share one submenu, and a
 * function can split a group by entry), or `null` to keep them in the top-level list. A label with no rule, and
 * everything after a separator, stays where it is. Submenus are one level deep (the Menu supports no more), so a
 * group whose entries have their own submenus should be `null`.
 */
export function groupIntoSubmenus(entries: MenuEntry[], rules: Record<string, MenuGroupRule>): MenuEntry[] {
  const out: MenuEntry[] = [];
  const subs = new Map<string, MenuEntry[]>();
  const place = (target: string | null, e: MenuEntry, heading?: string) => {
    if (target === null) {
      out.push(e);
      return;
    }
    let list = subs.get(target);
    if (!list) {
      list = [];
      subs.set(target, list);
      out.push({ id: `group-${target}`, label: target, submenu: list });
    }
    if (heading && heading !== target && !list.some((x) => x.type === 'label' && x.label === heading)) {
      list.push({ type: 'label', label: heading });
    }
    list.push(e);
  };

  let rule: MenuGroupRule | undefined;
  let heading: string | undefined;
  for (const e of entries) {
    if (e.type === 'label') {
      heading = String(e.label);
      rule = rules[heading];
      if (rule === undefined) out.push(e);
      continue;
    }
    if (e.type === 'separator') {
      rule = undefined;
      heading = undefined;
      out.push(e);
      continue;
    }
    if (rule === undefined) out.push(e);
    else place(typeof rule === 'function' ? rule(e) : rule, e, heading);
  }
  return out;
}

/**
 * Every runnable item of a menu tree, flattened with its path ("Format › Text › Bold"), for a CommandPalette.
 * Greyed items and items without an `onSelect` are left out; items whose label is not plain text need `textValue`.
 */
export function flattenMenuEntries(
  menus: { label: string; entries: MenuEntry[] }[],
  separator = ' \u203a ',
): { id: string; label: string; shortcut?: string; onSelect: () => void }[] {
  const out: { id: string; label: string; shortcut?: string; onSelect: () => void }[] = [];
  const walk = (entries: MenuEntry[], path: string[]) => {
    for (const e of entries) {
      if (e.type === 'separator' || e.type === 'label') continue;
      const name = typeof e.label === 'string' ? e.label : (e.textValue ?? '');
      if (e.submenu) walk(e.submenu, [...path, name]);
      else if (name && e.onSelect && !e.disabled) {
        const label = [...path, name].join(separator);
        out.push({ id: label, label, shortcut: e.shortcut, onSelect: e.onSelect });
      }
    }
  };
  for (const m of menus) walk(m.entries, [m.label]);
  return out;
}
