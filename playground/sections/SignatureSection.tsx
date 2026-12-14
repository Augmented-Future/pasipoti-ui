import React, { useState } from 'react';
import { Button, Perforation, Stamp, SuccessState } from '../../src/index';

export default function SignatureSection() {
  const [n, setN] = useState(0);
  return (
    <div>
      <h1 className="text-h1 mb-2">Signature</h1>
      <p className="text-body text-fg-subtle mb-8 max-w-xl">
        The one moment of ceremony. Everything else stays quiet so this is the part people remember.
      </p>

      <section className="mb-10">
        <div className="flex items-center gap-4 mb-4">
          <h2 className="text-h3">Stamp</h2>
          <Button size="sm" variant="secondary" onClick={() => setN((v) => v + 1)}>Press again</Button>
        </div>
        <div className="bg-surface-raised border border-stroke rounded-lg shadow-card p-8 flex flex-wrap items-end gap-10">
          <Stamp label="Enrolled" caption="7 Dec 2026" size="lg" replayKey={n} />
          <Stamp label="Paid" caption="RWF 25,000" size="md" replayKey={n} />
          <Stamp label="Submitted" size="md" replayKey={n} />
          <Stamp label="Done" size="sm" replayKey={n} />
          <Stamp label="Wiyandikishije" caption="7 Ukuboza 2026" size="lg" replayKey={n} />
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-h3 mb-4">Success state</h2>
        <div className="bg-surface-raised border border-stroke rounded-lg shadow-card">
          <SuccessState
            key={n}
            title="You are enrolled in Mathematics S3"
            description="Your first lesson opens on Monday at 08:00. We will remind you the evening before."
            stampLabel="Enrolled"
            stampCaption="7 Dec 2026"
            actions={
              <>
                <Button>Start learning</Button>
                <Button variant="ghost">View timetable</Button>
              </>
            }
          />
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-h3 mb-14">Record with a tear line (receipt)</h2>
        <div className="relative max-w-sm">
          <div className="bg-surface-raised border border-stroke rounded-lg shadow-card overflow-visible">
            <div className="p-6 pb-4">
              <p className="text-caption text-fg-subtle">Receipt RCP-0539</p>
              <p className="text-h4 mt-1">Term 3 school fees</p>
              <dl className="mt-4 space-y-2 text-small">
                <div className="flex justify-between"><dt className="text-fg-subtle">Student</dt><dd>Amina Uwase</dd></div>
                <div className="flex justify-between"><dt className="text-fg-subtle">Class</dt><dd>S3 A</dd></div>
                <div className="flex justify-between"><dt className="text-fg-subtle">Paid with</dt><dd>MTN MoMo</dd></div>
              </dl>
            </div>
            <Perforation />
            <div className="p-6 pt-4 flex items-end justify-between">
              <div>
                <p className="text-caption text-fg-subtle">Amount paid</p>
                <p className="text-h3 tabular-nums">RWF 25,000</p>
              </div>
              <p className="text-caption text-fg-subtle tabular-nums">7 Dec 2026, 14:32</p>
            </div>
          </div>
          <div className="absolute -right-6 -top-8">
            <Stamp label="Paid" size="md" caption="7 Dec 2026" replayKey={n} />
          </div>
        </div>
      </section>
    </div>
  );
}
