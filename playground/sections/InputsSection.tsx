import React, { useState } from 'react';
import { MentionTextarea as KitMention } from '../../src/components/MentionTextarea';
import { FileUpload as KitFileUpload } from '../../src/components/FileUpload';
import { Slider as KitSlider } from '../../src/components/Slider';
import { Combobox, Chip, ChipInput, FileUpload } from '../../src/index';
import type { ComboboxOption, FileUploadItem } from '../../src/index';
import { FileButton } from '../../src/groups/backlog';

const countries: ComboboxOption[] = [
  { value: 'rw', label: 'Rwanda', description: 'East Africa' },
  { value: 'ke', label: 'Kenya', description: 'East Africa' },
  { value: 'ug', label: 'Uganda', disabled: true, description: 'Unavailable' },
  { value: 'tz', label: 'Tanzania' },
];

const people: ComboboxOption[] = [
  { value: 'ada@pasipoti.world', label: 'Ada Uwase', description: 'ada@pasipoti.world' },
  { value: 'jean@pasipoti.world', label: 'Jean Habimana', description: 'jean@pasipoti.world' },
  { value: 'grace@pasipoti.world', label: 'Grace Mukamana', description: 'grace@pasipoti.world' },
];

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Not a valid email address';

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium text-fg-subtle">{title}</h3>
      {children}
    </div>
  );
}

export default function InputsSection() {
  const [guests, setGuests] = useState<string[]>(['ada@pasipoti.world']);
  const [picked, setPicked] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [chosenFiles, setChosenFiles] = useState<string[]>([]);
  const [rejected, setRejected] = useState<string[]>([]);
  const [country, setCountry] = useState<string | null>('rw');
  const [small, setSmall] = useState<string | null>(null);
  const [created, setCreated] = useState<ComboboxOption[]>([{ value: 'a', label: 'Algebra' }]);
  const [topic, setTopic] = useState<string | null>(null);
  const [asyncVal, setAsyncVal] = useState<string | null>(null);
  const [asyncOpts, setAsyncOpts] = useState<ComboboxOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [to, setTo] = useState<string[]>(['ada@pasipoti.world', 'not-an-email']);
  const [tags, setTags] = useState<string[]>(['math', 'grade-6']);
  const [filters, setFilters] = useState<string[]>(['open']);
  const [files, setFiles] = useState<FileUploadItem[]>([
    { id: 'p1', name: 'report-card.pdf', size: 482113, status: 'uploading', progress: 0.55 },
    { id: 'p2', name: 'notes.docx', size: 20480, status: 'done' },
    { id: 'p3', name: 'huge.zip', size: 9000000, status: 'error', error: 'Upload failed. Try again.' },
  ]);

  const search = (q: string) => {
    setLoading(true);
    setTimeout(() => {
      setAsyncOpts(people.filter((p) => p.label.toLowerCase().includes(q.toLowerCase())));
      setLoading(false);
    }, 600);
  };

  return (
    <section className="flex flex-col gap-8 max-w-3xl">
      <h2 className="text-xl font-semibold text-fg">Inputs: Combobox, Chip, ChipInput, FileUpload</h2>

      <Block title="Combobox: md, sm, required, optional, hint, error, disabled">
        <Combobox label="Country" required options={countries} value={country} onChange={setCountry} hint="Type to filter" />
        <Combobox label="Country (small)" optional inputSize="sm" options={countries} value={small} onChange={setSmall} placeholder="Choose" />
        <Combobox label="With error" options={countries} value={null} error="Pick a country" />
        <Combobox label="Disabled" options={countries} value="ke" disabled />
      </Block>

      <Block title="Combobox: free-text creation">
        <Combobox
          label="Topic"
          options={created}
          value={topic}
          onChange={setTopic}
          allowCreate
          onCreate={(t) => {
            const o = { value: t.toLowerCase(), label: t };
            setCreated((c) => [...c, o]);
            setTopic(o.value);
          }}
          placeholder="Pick or add a topic"
        />
      </Block>

      <Block title="Combobox: async search with loading and empty states">
        <Combobox
          label="Person"
          options={asyncOpts}
          value={asyncVal}
          onChange={setAsyncVal}
          onInputChange={search}
          loading={loading}
          placeholder="Search people (try “a”, or “zzz” for no results)"
        />
      </Block>

      <Block title="Chip: tones, sizes, clickable/selected, removable, icon, disabled">
        <div className="flex flex-wrap items-center gap-2">
          {(['neutral', 'brand', 'success', 'warning', 'danger'] as const).map((t) => (
            <Chip key={t} tone={t}>{t}</Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(['neutral', 'brand', 'danger'] as const).map((t) => (
            <Chip key={t} tone={t} size="sm" onRemove={() => {}}>{t} sm</Chip>
          ))}
          <Chip onRemove={() => {}}>Removable md</Chip>
          <Chip disabled onRemove={() => {}}>Disabled</Chip>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Status filter">
          {['open', 'closed', 'draft'].map((f) => (
            <Chip
              key={f}
              selected={filters.includes(f)}
              onClick={() => setFilters((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]))}
            >
              {f}
            </Chip>
          ))}
        </div>
      </Block>

      <Block title="ChipInput: validated addresses with suggestions (invalid chip in danger tone)">
        <ChipInput
          label="To"
          value={to}
          onChange={setTo}
          validate={emailOk}
          suggestions={people}
          placeholder="Add recipients"
          hint="Separate with comma, semicolon or Enter. Paste a list."
        />
      </Block>

      <Block title="ChipInput: tags, max 4, small, optional, error, disabled">
        <ChipInput label="Tags" optional max={4} value={tags} onChange={setTags} placeholder="Add a tag" />
        <ChipInput label="Phone numbers (Space commits; double-click or Enter on a chip edits it)" commitOnSpace value={tags} onChange={setTags} placeholder="250 788 123 456" />
        <ChipInput label="Small" inputSize="sm" value={['a', 'b']} onChange={() => {}} />
        <ChipInput label="With error" value={[]} onChange={() => {}} error="Add at least one recipient" required />
        <ChipInput label="Disabled" disabled value={['locked']} onChange={() => {}} />
      </Block>

      <Block title="Combobox multiple: keeps the list open, chips, free-text add (Enter), Backspace removes the last">
        <Combobox label="Guests" multiple allowCreate options={people} values={guests} onValuesChange={setGuests} placeholder="Name or email" hint="Pick several, or type an address and press Enter" />
        <Combobox label="Locations (optional)" optional multiple options={countries} values={picked} onValuesChange={setPicked} />
      </Block>

      <Block title="FileButton: opens the file chooser (PDF/images only, several files), loading, icon size">
        <div className="flex flex-wrap items-center gap-3">
          <FileButton accept="image/*,.pdf" multiple onFiles={(f) => { setChosenFiles(f.map((x) => x.name)); setRejected([]); }} onReject={(f) => setRejected(f.map((x) => x.name))}>Choose files</FileButton>
          <FileButton variant="secondary" size="sm" onFiles={() => {}}>Import contacts (CSV)</FileButton>
          <FileButton variant="ghost" size="icon" aria-label="Attach a file" onFiles={() => {}}>+</FileButton>
          <FileButton loading={uploading} onFiles={() => { setUploading(true); setTimeout(() => setUploading(false), 1500); }}>{uploading ? 'Uploading' : 'Upload photo'}</FileButton>
        </div>
        <p className="text-sm text-fg-subtle">Chosen: {chosenFiles.join(', ') || 'nothing yet'}{rejected.length ? '. Not accepted: ' + rejected.join(', ') : ''}</p>
      </Block>

      <Block title="FileUpload: drop zone, accept/maxSize validation, progress, remove">
        <FileUpload
          label="Attachments"
          optional
          multiple
          accept=".pdf,.docx,image/*"
          maxSize={5 * 1024 * 1024}
          maxFiles={6}
          hint="PDF, Word or images. Up to 5 MB each, 6 files."
          files={files}
          onRemove={(f) => setFiles((cur) => cur.filter((x) => x.id !== f.id))}
          onFilesSelected={(list) =>
            setFiles((cur) => [
              ...cur,
              ...list.map((f, i) => ({ id: `${Date.now()}-${i}`, name: f.name, size: f.size, status: 'done' as const })),
            ])
          }
        />
        <FileUpload label="Disabled" disabled onFilesSelected={() => {}} />
        <FileUpload label="With error" required error="A signed form is required" onFilesSelected={() => {}} />
      </Block>
      <Round6InputsDemo />
    </section>
  );
}

function Round6InputsDemo() {
  const [found, setFound] = useState<{ value: string; label: string; description?: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const everyone = [
    { value: '1', label: 'Aline Uwase', description: 'Teacher, Primary 4' },
    { value: '2', label: 'Alain Mugabo', description: 'Parent' },
    { value: '3', label: 'Jean Claude Habimana', description: 'Headteacher' },
  ];
  return (
    <section className="space-y-6 border-t border-stroke pt-6">
      <h3 className="text-h3 text-fg">0.3.7: @-mentions, uncontrolled file upload, slider without a visible label</h3>
      <KitMention label="Comment (type @ to mention someone)" mentions={everyone} hint="Arrows, Enter or Tab insert, Escape closes the list." />
      <KitMention
        label="Comment with async search"
        mentions={found}
        loading={busy}
        onMentionQuery={(q) => {
          setBusy(true);
          setTimeout(() => { setFound(everyone.filter((p) => p.label.toLowerCase().includes(q.toLowerCase()))); setBusy(false); }, 400);
        }}
      />
      <KitFileUpload multiple label="Documents (the component keeps its own list)" onFilesSelected={() => {}} />
      <div className="max-w-xs"><KitSlider label="Volume" hideLabel defaultValue={40} /></div>
    </section>
  );
}
