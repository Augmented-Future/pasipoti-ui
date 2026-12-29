import React, { Suspense, useEffect, useMemo, useState } from 'react';

/*
 * Playground shell. Each file in ./sections exports a default component and is listed
 * automatically, so a section that does not exist yet simply does not appear.
 * Order below is the order in the nav; unknown sections are appended alphabetically.
 */
const modules = import.meta.glob('./sections/*Section.tsx') as Record<
  string,
  () => Promise<{ default: React.ComponentType }>
>;
const ORDER = ['Signature', 'Plans', 'Core', 'Forms', 'Inputs', 'Pickers', 'Menus', 'Overlays', 'Data', 'Icons'];

const entries = Object.keys(modules)
  .map((path) => ({ name: path.match(/\/(\w+)Section\.tsx$/)![1], load: modules[path] }))
  .sort((a, b) => {
    const ia = ORDER.indexOf(a.name);
    const ib = ORDER.indexOf(b.name);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.name.localeCompare(b.name);
  });

export function App() {
  const lazySections = useMemo(
    () => entries.map((e) => ({ name: e.name, Component: React.lazy(e.load) })),
    [],
  );
  const [active, setActive] = useState(() => window.location.hash.slice(1) || lazySections[0]?.name);
  useEffect(() => {
    const onHash = () => setActive(window.location.hash.slice(1) || lazySections[0]?.name);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [lazySections]);

  const current = lazySections.find((s) => s.name === active) ?? lazySections[0];

  /* Human-centred stress tests: a real phone width, and larger text (people scale text up). */
  const [phone, setPhone] = useState(false);
  const [bigText, setBigText] = useState(false);
  useEffect(() => {
    document.documentElement.style.fontSize = bigText ? '20px' : '';
  }, [bigText]);

  return (
    <div className="min-h-full bg-surface">
      <header className="sticky top-0 z-40 h-16 flex items-center gap-4 px-4 border-b border-stroke bg-surface-raised">
        <span className="text-h4">Pasipoti design system</span>
        <nav aria-label="Sections" className="flex gap-1 overflow-x-auto">
          {lazySections.map((s) => (
            <a
              key={s.name}
              href={`#${s.name}`}
              aria-current={s.name === current?.name ? 'page' : undefined}
              className={`h-10 px-3 inline-flex items-center rounded-md text-button ${
                s.name === current?.name
                  ? 'bg-surface-selected-subtle text-fg-brand'
                  : 'text-fg hover:bg-surface-neutral'
              }`}
            >
              {s.name}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-4 text-small text-fg-subtle shrink-0">
          <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={phone} onChange={(e) => setPhone(e.target.checked)} /> Phone 360</label>
          <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={bigText} onChange={(e) => setBigText(e.target.checked)} /> Large text</label>
        </div>
      </header>
      <main className={`mx-auto p-6 ${phone ? 'max-w-[360px] border-x border-dashed border-stroke bg-surface' : 'max-w-6xl'}`}>
        <Suspense fallback={<p className="text-small text-fg-subtle">Loading…</p>}>
          {current ? <current.Component /> : <p>No sections yet.</p>}
        </Suspense>
      </main>
    </div>
  );
}
