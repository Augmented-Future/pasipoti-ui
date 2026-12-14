import React, { useState } from 'react';
import { Button as KitButton } from '../../src/components/Button';
import { Avatar as KitAvatar } from '../../src/components/Avatar';
import { AppHeader as KitAppHeader } from '../../src/components/AppHeader';
import { AppHeader, Badge, Button, Card, Input, SearchInput, Select, Spinner, Alert, EmptyState, Skeleton } from '../../src/index';
import { Popover } from '../../src/components/Popover';
import { Search as SearchGlyph, Plus, Trash2 } from 'lucide-react';

const Block = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mb-10">
    <h2 className="text-h3 mb-4">{title}</h2>
    <div className="bg-surface-raised border border-stroke rounded-lg shadow-card p-6">{children}</div>
  </section>
);

export default function CoreSection() {
  const [q, setQ] = useState('');
  const [pop, setPop] = useState<'none' | 'sm' | 'md' | 'wide' | 'quiet' | null>(null);
  const popAnchor = React.useRef<HTMLButtonElement>(null);
  return (
    <div>
      <h1 className="text-h1 mb-8">Core</h1>

      <Block title="App header (with SearchInput in the actions slot)">
        <div className="-m-6 rounded-lg overflow-hidden border-b border-stroke">
          <AppHeader
            product="classes"
            sticky={false}
            pathname="/studio"
            nav={[
              { label: 'Home', to: '/studio', end: true, active: true },
              { label: 'Courses', to: '#Core' },
              { label: 'Settings', to: '#Core' },
            ]}
            actions={<SearchInput className="w-64" placeholder="Search" value={q} onValueChange={setQ} />}
          />
        </div>
      </Block>

      <Block title="Button: variants x sizes">
        <div className="flex flex-col gap-4">
          {(['primary', 'secondary', 'ghost', 'danger', 'accent'] as const).map((v) => (
            <div key={v} className="flex flex-wrap items-center gap-3">
              <span className="w-24 text-small text-fg-subtle">{v}</span>
              <Button variant={v} size="sm">Small 32</Button>
              <Button variant={v} size="md">Medium 40</Button>
              <Button variant={v} size="lg">Large 48</Button>
              <Button variant={v} disabled>Disabled</Button>
              <Button variant={v} isLoading>Loading</Button>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Button as a link (asChild / href), ghost-danger, disabled and loading links">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild><a href="#Core">Primary link</a></Button>
            <Button asChild variant="secondary" leftIcon={<Plus size={16} />}><a href="#Core">Secondary with icon</a></Button>
            <Button asChild variant="ghost" size="icon"><a href="#Core" aria-label="Add a class"><Plus size={18} /></a></Button>
            <Button href="https://pasipoti.com" target="_blank" rel="noreferrer" variant="accent" size="sm">href only</Button>
            <Button asChild variant="primary" disabled><a href="#Core">Disabled link</a></Button>
            <Button asChild isLoading><a href="#Core">Opening</a></Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="ghost-danger" leftIcon={<Trash2 size={16} />}>Remove</Button>
            <Button variant="ghost-danger" size="sm">Remove guest</Button>
            <Button variant="ghost-danger" size="icon" aria-label="Remove guest"><Trash2 size={18} /></Button>
            <Button variant="ghost-danger" disabled>Remove</Button>
            <Button asChild variant="ghost-danger"><a href="#Core">Remove (link)</a></Button>
          </div>
          <div className="max-w-xs">
            <Button asChild variant="secondary"><a href="#Core">Reba amasomo yose yanditswe n abarimu bacu muri iki gihembwe cyose</a></Button>
          </div>
        </div>
      </Block>

      <Block title="Popover: padding, width, maxWidth, autoFocus={false}">
        <div className="flex flex-wrap gap-3">
          <Button ref={popAnchor} variant="ghost" onClick={() => setPop(pop ? null : 'md')}>Open (md padding)</Button>
          <Button variant="ghost" onClick={() => setPop('sm')}>padding sm</Button>
          <Button variant="ghost" onClick={() => setPop('none')}>padding none (list)</Button>
          <Button variant="ghost" onClick={() => setPop('wide')}>width 28rem</Button>
          <Button variant="ghost" onClick={() => setPop('quiet')}>autoFocus off</Button>
        </div>
        <Popover
          open={pop !== null}
          onClose={() => setPop(null)}
          anchorRef={popAnchor}
          aria-label="Popover demo"
          padding={pop === 'sm' ? 'sm' : pop === 'none' ? 'none' : 'md'}
          width={pop === 'wide' ? '28rem' : undefined}
          autoFocus={pop !== 'quiet'}
        >
          {pop === 'none' ? (
            <ul>
              {['Mathematics', 'Kinyarwanda', 'Science and elementary technology'].map((x) => (
                <li key={x} className="border-b border-stroke px-4 py-3 last:border-b-0">{x}</li>
              ))}
            </ul>
          ) : (
            <p>Content popovers can now be wider than 384px (default max 32rem) and pick their own padding. Long Kinyarwanda text wraps instead of overflowing the screen.</p>
          )}
        </Popover>
      </Block>

      <Block title="Button: link, icon-only, loading with icon, long label (360px)">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-fg">
            By continuing you accept the <Button variant="link">terms of use</Button> and the <Button variant="link" disabled>privacy notice</Button>.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="icon" variant="ghost" aria-label="Add"><Plus size={18} /></Button>
            <Button size="icon" variant="secondary" aria-label="Delete"><Trash2 size={18} /></Button>
            <Button size="icon" aria-label="Saving" isLoading><Plus size={18} /></Button>
            <Button leftIcon={<Plus size={16} />} isLoading>Saving</Button>
            <Button isLoading>Paying</Button>
            <Button size="sm" isLoading>Paying</Button>
          </div>
          <div className="w-[320px] max-w-full"><Button>Ohereza ubutumwa bwo kwemeza ko wishyuye amafaranga y’ishuri</Button></div>
        </div>
      </Block>

      <Block title="Input">
        <div className="grid gap-6 sm:grid-cols-2">
          <Input label="Default" placeholder="Type here" />
          <Input label="Compact (32)" inputSize="sm" placeholder="Compact" />
          <Input label="With hint" hint="We never share this" placeholder="you@pasipoti.world" />
          <Input label="With error" error="Enter a valid email" defaultValue="not-an-email" />
          <Input label="Disabled" disabled defaultValue="Read only" />
          <Input label="With leading icon" leadingIcon={<SearchGlyph />} placeholder="Find a course" />
          <Input label="Fixed width wrapper" wrapperClassName="w-40" placeholder="w-40" />
          <Input label="Ohereza ubutumwa bwo kwemeza ko wishyuye amafaranga y’ishuri" error="Andika nimero ya telefoni itangirana na 250, nta + imbere yayo" />
        </div>
      </Block>

      <Block title="SearchInput (pill)">
        <div className="grid gap-4 max-w-md">
          <SearchInput placeholder="Search contacts" />
          <SearchInput placeholder="With text" defaultValue="Ann Mukamana" />
          <SearchInput size="sm" placeholder="Compact 32" />
          <SearchInput placeholder="With end slot" endSlot={<kbd className="px-1.5 text-caption text-fg-subtle border border-stroke rounded-sm">/</kbd>} />
          <SearchInput placeholder="Disabled" disabled />
        </div>
      </Block>

      <Block title="Select, Badge, Spinner, Skeleton, EmptyState, Alert, Card">
        <div className="grid gap-6">
          <div className="max-w-xs"><Select aria-label="Select" options={[{ value: 'a', label: 'Option A' }, { value: 'b', label: 'Option B' }]} /></div>
          <div className="max-w-xs"><Select label="Grade (empty choice)" emptyLabel="Any grade" options={[{ value: 'p1', label: 'P1', group: 'Primary' }, { value: 'p2', label: 'P2', group: 'Primary' }, { value: 's1', label: 'S1', group: 'Secondary' }]} /></div>
          <div className="max-w-xs"><Select label="Term" placeholder="Choose a term" required options={[{ value: '1', label: 'Term 1' }]} wrapperClassName="w-48" /></div>
          <div className="flex gap-2 items-center"><Badge>Badge</Badge><Spinner /></div>
          <Skeleton className="h-6 w-64" />
          <EmptyState title="Nothing here yet" description="Create your first item." />
          <Alert variant="info">Inline message</Alert>
          <Card className="p-6">Card</Card>
        </div>
      </Block>
      <Round6CoreDemo />
    </div>
  );
}

function Round6CoreDemo() {
  return (
    <section className="space-y-6 border-t border-stroke pt-6">
      <h3 className="text-h3 text-fg">0.3.7: Button inverse, align, tenant secondary; Avatar shape and crop; header badges and partner links</h3>
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-surface-brand p-4">
        <KitButton variant="inverse">Start learning</KitButton>
        <KitButton variant="inverse" href="#x">Inverse as a link</KitButton>
        <KitButton variant="inverse" disabled>Disabled</KitButton>
      </div>
      <div className="max-w-sm space-y-2">
        <KitButton variant="secondary" align="start" fullWidth>Primary 4, Room 2 (left aligned)</KitButton>
        <KitButton variant="secondary" align="start" fullWidth>Ikiciro cya gatandatu, icyumba cya mbere n icya kabiri</KitButton>
        <KitButton variant="secondary" accentColor="#9a3412">Join the club (tenant colour)</KitButton>
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <KitAvatar name="Aline Uwase" size="2xl" tone="auto" />
        <KitAvatar name="Kigali Primary" shape="square" size="2xl" tone="auto" />
        <KitAvatar name="Kigali Primary" shape="square" size="lg" tone="auto" />
        <KitAvatar name="Aline Uwase" size="2xl" src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='400'%3E%3Crect width='200' height='400' fill='%23888'/%3E%3Ccircle cx='100' cy='60' r='40' fill='%23fff'/%3E%3C/svg%3E" objectPosition="top" />
      </div>
      <div className="rounded-lg border border-stroke">
        <KitAppHeader
          product="classes"
          sticky={false}
          pathname="/inbox"
          nav={[{ label: 'Home', to: '/', end: true }, { label: 'Inbox', to: '/inbox', badge: 3 }, { label: 'Alerts', to: '/alerts', badge: true }]}
          partnerNav={[{ label: 'Partner portal', to: '/partner' }]}
        />
      </div>
    </section>
  );
}
