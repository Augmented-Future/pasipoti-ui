import * as React from 'react';
import * as ui from '../../src/index';
import { Icon, iconNames, iconSizes, Search, Check } from '../../src/index';
import type { IconSize } from '../../src/index';

const sizes = Object.keys(iconSizes) as IconSize[];
const registry = ui as unknown as Record<string, React.ComponentType<Record<string, unknown>>>;

export default function IconsSection() {
  return (
    <section className="space-y-8">
      <header>
        <h2>Icons</h2>
        <p className="text-fg-subtle text-sm">
          {iconNames.length} lucide icons, one stroke width (1.75), colour via currentColor. Import from @pasipoti/ui, never from lucide-react.
        </p>
      </header>

      <div>
        <h3 className="text-fg text-sm font-medium mb-3">Sizes</h3>
        <div className="flex items-end gap-6">
          {sizes.map((s) => (
            <div key={s} className="flex flex-col items-center gap-2 text-fg">
              <Icon as={Search} size={s} />
              <span className="text-xs text-fg-subtle">{s} / {iconSizes[s]}px</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-fg text-sm font-medium mb-3">Decorative vs labelled</h3>
        <div className="flex flex-wrap gap-6 text-sm text-fg">
          <div className="flex items-center gap-2">
            <Icon as={Check} size="sm" className="text-fg-success" />
            Decorative (aria-hidden) next to visible text
          </div>
          <div className="flex items-center gap-2">
            <Icon as={Search} label="Search" className="text-icon" />
            Standalone, with <code>label=&quot;Search&quot;</code> (role=img)
          </div>
          <div className="flex items-center gap-2 text-icon-subtle">
            <Icon as={Search} /> Subtle via <code>text-icon-subtle</code>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-fg text-sm font-medium mb-3">All icons</h3>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2">
          {iconNames.map((name) => {
            const Glyph = registry[name];
            return (
              <li key={name} className="flex flex-col items-center gap-2 rounded-md border border-stroke bg-surface-raised p-3 text-fg">
                <Icon as={Glyph as never} size="lg" />
                <span className="text-xs text-fg-subtle break-all text-center">{name}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
