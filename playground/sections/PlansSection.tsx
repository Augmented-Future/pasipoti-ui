import React, { useState } from 'react';
import { PlanCompare, PlanShowcase, PlanSteps, SegmentedControl, type PlanOffer } from '../../src/index';

const base = { period: 'a month', actionNote: 'No card and no mobile money. It ends by itself.' };
const offers: PlanOffer[] = [
  { ...base, id: 'plus', name: 'Plus', line: 'More practice and more AI help.', price: '2,800 RWF', priceNote: 'About 94 RWF a day', action: 'Try Plus free for 7 days', gains: [{ text: '15 practice sets a day', instead: 'Free has 3' }, { text: '2,500 extra AI credits a month', instead: 'On top of the free ones of each day' }, { text: 'A short report of your progress', instead: 'What you do well and what to practise next' }, { text: '3D practice labs', instead: 'Try experiments on your screen' }] },
  { ...base, id: 'max', name: 'Max', line: 'Practice without a limit, and the full report.', price: '6,200 RWF', priceNote: 'About 207 RWF a day', action: 'Try Max free for 7 days', gains: [{ text: 'Practice with no daily limit', instead: 'Free has 3' }, { text: '6,000 extra AI credits a month', instead: 'On top of the free ones of each day' }, { text: 'The full report of your progress', instead: 'What you do well, what to practise next, and a PDF' }, { text: '3D practice labs', instead: 'Try experiments on your screen' }] },
  { ...base, id: 'family', name: 'Family', line: 'One payment for the whole family.', price: '14,800 RWF', priceNote: '2,467 RWF each when you are 6', action: 'Try Family free for 7 days', gains: [{ text: 'Practice with no daily limit', instead: 'Free has 3' }, { text: '2,400 extra AI credits a month for each person', instead: 'On top of the free ones of each day' }, { text: 'The full report of your progress', instead: 'What you do well, what to practise next, and a PDF' }, { text: '3D practice labs', instead: 'Try experiments on your screen' }] },
];
const needs = [
  { value: 'plus', label: 'I want to practise more', reason: 'More practice and more AI help. The lowest price, and enough for most days.' },
  { value: 'max', label: 'I have an exam coming', reason: 'Practise as long as you want, and see in the full report what to work on next.' },
  { value: 'family', label: 'We learn together', reason: 'One payment for up to 6 people. From 3 people it costs less than Max for each of you.' },
];

/** The one way every product shows its paid plans. */
export default function PlansSection() {
  const [need, setNeed] = useState('plus');
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <div className="max-w-5xl space-y-8">
      <header className="max-w-2xl"><h1 className="text-h1">Practise more, for about 94 RWF a day</h1><p className="mt-2 text-lg text-fg-subtle">Pasipoti Classes is free to learn on, and it stays free. A plan opens more practice, more AI help and a report that shows what to work on next.</p></header>
      <div><p className="mb-2 text-base font-medium">What do you need?</p><SegmentedControl aria-label="What do you need?" className="max-sm:flex max-sm:w-full max-sm:flex-col" value={need} onChange={setNeed} options={needs} /></div>
      <PlanShowcase offers={offers} recommended={need} recommendedLabel="We recommend" reason={needs.find((n) => n.value === need)?.reason} chosen={chosen} onChoose={setChosen} />
      <PlanSteps title="How your 7 free days go" steps={[{ when: 'Today', title: 'Everything in the plan opens', body: 'You pay nothing and give no card or mobile money number.' }, { when: 'After 5 days', title: 'We remind you', body: 'You see it in your Pasipoti Account, before the days end.' }, { when: 'After 7 days', title: 'You are back on Free', body: 'By itself, with all you did. Pay for a month only if you want to go on.' }]} />
      <PlanCompare title="Compare everything, line by line" highlight={need} columns={[{ id: 'free', name: 'Free', price: 'No payment' }, ...offers.map((o) => ({ id: o.id, name: o.name, price: o.price, note: o.period }))]} rows={[{ key: 'p', label: 'Practice sets a day', hint: 'A set you started can always be finished', values: [{ text: '3', has: true }, { text: '15', has: true }, { text: 'No limit', has: true }, { text: 'No limit', has: true }] }, { key: 'l', label: '3D practice labs', values: [{ text: 'No', has: false }, { text: 'Yes', has: true, yes: true }, { text: 'Yes', has: true, yes: true }, { text: 'Yes', has: true, yes: true }] }]} />
    </div>
  );
}
