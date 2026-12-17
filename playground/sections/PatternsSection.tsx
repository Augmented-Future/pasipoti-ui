import React, { useState } from 'react';
import { ListRow as KitListRow, List as KitList } from '../../src/components/ListRow';
import { Accordion, Button, FilterBar, FocusPanel, List, ListRow, ProgressBar, Section, StatCard, Avatar } from '../../src/index';
import { BlankMark, CommandPalette, GridPicker, PagePreview, Ruler, TemplateTile, ThumbnailCard } from '../../src/groups/documents';
import { CheckCircle2, AlertTriangle, Wallet } from '../../src/icons/icons';

export default function PatternsSection() {
  const [q, setQ] = useState('');
  const [cls, setCls] = useState('');
  return (
    <div>
      <h1 className="text-h1 mb-8">Page patterns</h1>

      <div className="grid gap-4 sm:grid-cols-3 mb-10">
        <StatCard label="Collected this term" value="RWF 1,240,000" icon={<Wallet size={20} />} delta={{ value: '12% more than last term', direction: 'up' }} />
        <StatCard label="Outstanding" value="RWF 310,000" delta={{ value: '4% more', direction: 'down' }} hint="38 families" />
        <StatCard label="Students" value="412" />
      </div>

      <div className="mb-10">
        <FocusPanel tone="danger" label="Overdue fees" icon={<AlertTriangle />} action={<Button variant="danger">Pay now</Button>}>
          Term 2 school fees of RWF 25,000 are 6 days overdue.
        </FocusPanel>
      </div>

      <Section title="This week" description="What needs you, newest first." actions={<Button size="sm" variant="secondary">View all</Button>}>
        <List>
          <ListRow icon={<CheckCircle2 />} tone="success" title="Amina's maths homework was marked: 18 out of 20" detail="Yesterday, 16:40" action={<Button size="sm" variant="ghost">Open</Button>} />
          <ListRow icon={<AlertTriangle />} tone="warning" title="Ohereza raporo y'igihembwe cya gatatu mbere y'uko Ukuboza 2026 kurangira" detail="Due in 3 days" action={<Button size="sm">Send</Button>} />
        </List>
      </Section>

      <Section title="Students" className="mt-10">
        <FilterBar
          search={{ value: q, onChange: setQ, label: 'Search students' }}
          filters={[{ key: 'c', label: 'Class', allLabel: 'All classes', options: [{ value: 's3', label: 'S3' }, { value: 's4', label: 'S4' }], value: cls, onChange: setCls }]}
          count={412}
        >
          <Button>Add student</Button>
        </FilterBar>
        <div className="flex gap-3 items-center"><Avatar name="Amina Uwase" size="xl" /><p className="text-body">Avatar xl</p></div>
      </Section>

      <Section title="Progress" className="mt-10">
        <div className="grid gap-6 max-w-md">
          <ProgressBar value={40} label="Uploading 2 of 5 files" />
          <ProgressBar value={100} tone="success" label="Report ready" />
          <ProgressBar label="Preparing your report" />
        </div>
      </Section>

      <Section title="Accordion" className="mt-10">
        <Accordion
          defaultOpen={['fees']}
          items={[
            { id: 'fees', title: 'How are fees calculated?', summary: 'Per term, per class', content: 'Fees are set by your school for each term. You can pay in instalments.' },
            { id: 'refund', title: 'Can I get a refund?', content: 'Refunds follow your school’s policy. Contact the school office.' },
          ]}
        />
      </Section>
      <Round6PatternsDemo />
      <DocumentsPatternsDemo />
    </div>
  );
}

function Round6PatternsDemo() {
  const [sel, setSel] = useState('t2');
  return (
    <Section title="0.3.7: selectable list rows">
      <KitList className="max-w-md">
        {[['t1', 'Term 1', 'Closed 12 April'], ['t2', 'Term 2', 'Open until 28 July'], ['t3', 'Igihembwe cya gatatu cy amashuri abanza n ay isumbuye', 'Gitangira muri Nzeri']].map(([id, title, detail]) => (
          <KitListRow key={id} title={title} detail={detail} selected={sel === id} onClick={() => setSel(id)} />
        ))}
      </KitList>
    </Section>
  );
}

function DocumentsPatternsDemo() {
  const [open, setOpen] = useState(false);
  const [m, setM] = useState({ start: 25.4, end: 25.4 });
  return (
    <Section title="0.3.14: documents" description="Template row, recent-documents cards, search the menus.">
      <div className="flex flex-wrap gap-4 mb-6">
        <TemplateTile label="Blank document" onClick={() => {}}>
          <BlankMark />
        </TemplateTile>
        <TemplateTile label="Meeting notes" sublabel="Plain" onClick={() => {}}>
          <PagePreview title="Meeting notes" />
        </TemplateTile>
      </div>
      <div className="grid max-w-3xl gap-4 sm:grid-cols-3 mb-6">
        <ThumbnailCard preview={<PagePreview title="Term 1 parent letter" />} title="Term 1 parent letter" meta="Opened 17 Dec 2026" onOpen={() => {}} />
        <ThumbnailCard preview={<PagePreview kind="sheet" />} title="Fees tracker, with a very long name that must be cut with an ellipsis" meta="Opened 16 Dec 2026" onOpen={() => {}} />
      </div>
      <div className="mb-6"><GridPicker onPick={() => {}} /></div>
      <div className="max-w-xl mb-6"><Ruler length={210} start={m.start} end={m.end} onChange={setM} /></div>
      <Button variant="secondary" onClick={() => setOpen(true)}>Search the menus</Button>
      <CommandPalette
        open={open}
        onClose={() => setOpen(false)}
        title="Search the menus"
        items={[
          { id: 'p', label: 'File › Print', shortcut: 'Ctrl+P', onSelect: () => {} },
          { id: 'w', label: 'Tools › Word count', onSelect: () => {} },
        ]}
      />
    </Section>
  );
}
