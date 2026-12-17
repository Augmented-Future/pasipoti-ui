import React, { useState } from 'react';
import { Select as KitSelect } from '../../src/components/Select';
import { Input, Select } from '../../src/index';
import { Textarea, Checkbox, Radio, RadioGroup, Switch, FormField, VisibilityPanel } from '../../src/groups/forms';

const opts = [
  { value: 'rw', label: 'Rwanda' },
  { value: 'ke', label: 'Kenya' },
  { value: 'ug', label: 'Uganda' },
];

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium text-fg-subtle">{title}</h3>
      {children}
    </div>
  );
}

export default function FormsSection() {
  const [country, setCountry] = useState('rw');
  const [plan, setPlan] = useState('free');
  const [on, setOn] = useState(true);
  const [vis, setVis] = useState<'public' | 'private'>('public');
  const [visLong, setVisLong] = useState<'public' | 'private'>('private');
  return (
    <section className="flex flex-col gap-8 max-w-3xl">
      <h2 className="text-xl font-semibold text-fg">Forms</h2>

      <Block title="Input: sizes, required, optional, hint, error, disabled">
        <Input label="Full name" required placeholder="Ada Lovelace" />
        <Input label="Nickname" optional hint="Shown to classmates" />
        <Input label="Email" error="Enter a valid email" defaultValue="ada@" />
        <Input label="Disabled" disabled defaultValue="Locked" />
        <Input label="Small (32px)" inputSize="sm" optional />
        <Input label="Medium (40px)" inputSize="md" />
      </Block>

      <Block title="Textarea: rows, counter, required, optional, error, disabled, sm/md">
        <Textarea label="Bio" required rows={3} maxLength={120} showCount hint="Tell us about yourself" />
        <Textarea label="Notes" optional textareaSize="sm" rows={2} />
        <Textarea label="Feedback" error="Please write at least 20 characters" defaultValue="Too short" />
        <Textarea label="Disabled" disabled defaultValue="Read only" />
      </Block>

      <Block title="Select: sizes, required, optional, hint, error, disabled">
        <Select label="Country" required placeholder="Choose a country" options={opts} value={country} onChange={setCountry} />
        <Select label="Region" optional hint="Helps us localise" placeholder="Choose" options={opts} />
        <Select label="Small (32px)" selectSize="sm" options={opts} value="ke" />
        <Select label="Error" error="Pick a country" placeholder="Choose" options={opts} />
        <Select label="Disabled" disabled options={opts} value="ug" />
      </Block>

      <Block title="Checkbox: custom accent colour (calendar colours), tick stays readable">
        <Checkbox label="Work" color="#0f766e" defaultChecked />
        <Checkbox label="Birthdays (light colour gets a dark tick)" color="#fde32a" defaultChecked />
        <Checkbox label="Holidays, colour from hsl()" color="hsl(340, 75%, 45%)" defaultChecked />
        <Checkbox label="Unreadable value (var), outlined tick" color="var(--pds-fg-warning)" defaultChecked />
        <Checkbox label="Indeterminate with colour" color="#0f766e" indeterminate />
      </Block>

      <Block title="Checkbox: unchecked, checked, indeterminate, description, error, disabled">
        <Checkbox label="Unchecked" />
        <Checkbox label="Checked" defaultChecked />
        <Checkbox label="Indeterminate" indeterminate />
        <Checkbox label="With description" description="Supporting text under the label" />
        <Checkbox label="I accept the terms" error="You must accept to continue" />
        <Checkbox label="Disabled" disabled />
        <Checkbox label="Disabled checked" disabled defaultChecked />
      </Block>

      <Block title="VisibilityPanel: public / private, slow save, failing save, long text">
        <VisibilityPanel
          value={vis}
          onChange={async (n) => { await new Promise((r) => setTimeout(r, 900)); setVis(n); }}
          publicHint="Anyone can find your class and open its published courses."
          privateHint="Not listed. Only people you allow can open it."
          privateExtra={<p className="text-sm text-fg-subtle">The allow-list goes here.</p>}
        />
        <VisibilityPanel
          value="public"
          onChange={() => Promise.reject(new Error('We could not save that. Check your connection and try again.'))}
          publicHint="Anyone can find it."
          privateHint="Only people you allow."
          title="Failing save"
        />
        <VisibilityPanel
          value={visLong}
          onChange={(n) => setVisLong(n)}
          title="Ni nde ushobora kubona iki cyiciro cy'amasomo mu rurimi rurerure cyane"
          publicLabel="Rusange kuri bose"
          privateLabel="Bwite, gusa abo wemereye"
          publicHint="Umunyeshuri wese ashobora kukibona no gufungura amasomo yasohotse yose yo muri iki cyiciro."
          privateHint="Ntikigaragara ahantu na hamwe. Gusa abantu wemereye ni bo bashobora kugifungura, hakoreshejwe umurongo cyangwa kode."
        />
      </Block>

      <Block title="RadioGroup: vertical, horizontal, required, optional, error, disabled">
        <RadioGroup label="Plan" required value={plan} onChange={setPlan}>
          <Radio value="free" label="Free" description="For individuals" />
          <Radio value="pro" label="Pro" description="For teams" />
          <Radio value="legacy" label="Legacy" disabled />
        </RadioGroup>
        <RadioGroup label="Billing" optional orientation="horizontal" defaultValue="m">
          <Radio value="m" label="Monthly" />
          <Radio value="y" label="Yearly" />
        </RadioGroup>
        <RadioGroup label="Role" required error="Choose a role">
          <Radio value="s" label="Student" />
          <Radio value="t" label="Teacher" />
        </RadioGroup>
        <RadioGroup label="Disabled group" disabled defaultValue="a">
          <Radio value="a" label="Option A" />
          <Radio value="b" label="Option B" />
        </RadioGroup>
      </Block>

      <Block title="Switch: off, on, description, disabled">
        <Switch label="Email notifications" description="Weekly progress summary" checked={on} onCheckedChange={setOn} />
        <Switch label="Off" />
        <Switch label="Disabled off" disabled />
        <Switch label="Disabled on" disabled defaultChecked />
      </Block>

      <Block title="FormField wrapper around any control">
        <FormField label="Phone" required hint="Without +, e.g. 250788123456">
          {(p) => <Input {...p} aria-label="Phone" />}
        </FormField>
        <FormField label="Website" optional>
          {(p) => <input {...p} className="h-10 w-full px-3 rounded-md border border-stroke-input bg-surface-raised text-fg text-sm" />}
        </FormField>
        <FormField label="Code" required error="Invalid code">
          {(p) => <input {...p} className="h-10 w-full px-3 rounded-md border border-stroke-danger bg-surface-raised text-fg text-sm" />}
        </FormField>
      </Block>
      <Round6FormsDemo />
    </section>
  );
}

function Round6FormsDemo() {
  const [country, setCountry] = useState('rw');
  return (
    <div className="mt-8 max-w-sm space-y-4 border-t border-stroke pt-6">
      <h3 className="text-h3 text-fg">0.3.7: searchable Select</h3>
      <KitSelect
        searchable
        label="Country (type to filter)"
        emptyLabel="Any country"
        value={country}
        onChange={setCountry}
        options={[
          { value: 'rw', label: 'Rwanda' }, { value: 'ke', label: 'Kenya' }, { value: 'ug', label: 'Uganda' },
          { value: 'tz', label: 'Tanzania' }, { value: 'bi', label: 'Burundi' }, { value: 'cd', label: 'Democratic Republic of the Congo' },
        ]}
      />
    </div>
  );
}
