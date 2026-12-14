import React, { useRef, useState } from 'react';
import { PromptDialog as KitPromptDialog, prompt as kitPrompt } from '../../src/components/PromptDialog';
import {
  Alert, Button, Modal, Drawer, Popover, Tooltip, ConfirmDialog, ToastProvider, useToast,
} from '../../src/index';

function Demo() {
  const toast = useToast();
  const [modal, setModal] = useState(false);
  const [drawer, setDrawer] = useState<'left' | 'right' | null>(null);
  const [pop, setPop] = useState(false);
  const [confirm, setConfirm] = useState<'default' | 'danger' | 'typed' | null>(null);
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const [wide, setWide] = useState(false);
  const anchor = useRef<HTMLButtonElement>(null);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setModal(true)}>Open modal</Button>
        <Button variant="secondary" onClick={() => setDrawer('right')}>Right drawer</Button>
        <Button variant="secondary" onClick={() => setDrawer('left')}>Left drawer</Button>
        <Button ref={anchor} variant="ghost" onClick={() => setPop((v) => !v)}>Popover</Button>
        <Tooltip content="Plain text hint"><Button variant="ghost">Hover for tooltip</Button></Tooltip>
        <Button variant="secondary" onClick={() => setConfirm('default')}>Confirm</Button>
        <Button variant="danger" onClick={() => setConfirm('danger')}>Confirm (danger)</Button>
        <Button variant="danger" onClick={() => setConfirm('typed')}>Type the name to confirm</Button>
        <Button variant="secondary" onClick={() => setWide(true)}>Wide modal (xl)</Button>
        <Button variant="ghost" onClick={(e) => setPoint({ x: e.clientX, y: e.clientY })}>Popover at the click point</Button>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => toast.success({ title: 'Saved', description: 'Changes saved.' })}>Toast success</Button>
        <Button variant="secondary" onClick={() => toast.error({ title: 'Failed', description: 'Try again.' })}>Toast error</Button>
        <Button variant="secondary" onClick={() => toast.info({ title: 'FYI' })}>Toast info</Button>
        <Button variant="secondary" onClick={() => toast.undo({ title: 'Term 2 report deleted', onUndo: () => toast.success({ title: 'Term 2 report is back' }) })}>Toast undo</Button>
        <Button variant="secondary" onClick={() => toast.info({ id: 'sync', title: 'Syncing your marks', description: 'Keep this page open.' })}>Toast replace by id</Button>
        <Button variant="secondary" onClick={() => toast.update('sync', { title: 'Marks synced', tone: 'success' })}>Update that toast</Button>
        <Button variant="secondary" onClick={() => toast.error({ title: 'Could not save your answer', description: 'You are offline. Your answer is kept on this phone; it will send when you are back online.' })}>Toast error (long)</Button>
        <Button variant="secondary" onClick={() => toast.warning({ title: 'Careful', action: <Button size="sm" variant="ghost">Undo</Button> })}>Toast warning</Button>
      </div>
      <div className="space-y-3">
        <Alert variant="info" title="Information">Neutral message.</Alert>
        <Alert variant="success" title="Success">It worked.</Alert>
        <Alert variant="warning" title="Warning" action={<Button size="sm" variant="secondary">Review</Button>}>Check this.</Alert>
        <Alert variant="danger" title="Error" onDismiss={() => {}}>Something went wrong.</Alert>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Modal title" footer={<Button onClick={() => setModal(false)}>Done</Button>}>
        Modal body content.
      </Modal>
      <Drawer open={drawer !== null} side={drawer ?? 'right'} onClose={() => setDrawer(null)} title="Drawer title">
        Drawer body content.
      </Drawer>
      <Popover open={pop} onClose={() => setPop(false)} anchorRef={anchor} aria-label="Example popover">
        Popover content.
      </Popover>
      <Modal open={wide} onClose={() => setWide(false)} size="xl" title="A wide modal without max-w overrides">Use size xl or full, className for the panel and zIndex for stacking.</Modal>
      <Popover open={point !== null} onClose={() => setPoint(null)} anchorPoint={point} aria-label="Event details">Anchored to the exact click point.</Popover>
      <ConfirmDialog
        open={confirm !== null}
        tone={confirm === 'default' ? 'default' : 'danger'}
        itemName={confirm === 'typed' ? 'Kigali Primary School' : confirm === 'danger' ? 'Term 2 report' : undefined}
        confirmText={confirm === 'typed' ? 'Kigali Primary School' : undefined}
        onClose={() => setConfirm(null)}
        onConfirm={() => new Promise<void>((r) => setTimeout(r, 800))}
        title={confirm === 'default' ? 'Continue?' : undefined}
        message={confirm === 'default' ? 'This is the confirmation message.' : undefined}
      />
      <Round6PromptDemo />
    </div>
  );
}

export default function OverlaysSection() {
  return (
    <section>
      <h2 className="mb-4 text-xl font-medium text-fg">Overlays, popups, messages</h2>
      <ToastProvider>
        <Demo />
      </ToastProvider>
    </section>
  );
}

function Round6PromptDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<string | null | undefined>(undefined);
  return (
    <div className="space-y-3 border-t border-stroke pt-6">
      <h3 className="text-lg font-medium text-fg">0.3.7: PromptDialog replaces window.prompt</h3>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={() => setOpen(true)}>Rename (component)</Button>
        <Button variant="secondary" onClick={async () => setLast(await kitPrompt({ title: 'New folder', label: 'Folder name', validate: (v) => (v.trim().length < 3 ? 'Use at least 3 letters.' : null) }))}>New folder (prompt() function)</Button>
        <span className="text-small text-fg-subtle">Last answer: {last === undefined ? 'none yet' : last === null ? 'cancelled' : last}</span>
      </div>
      <KitPromptDialog open={open} title="Rename the class" label="Class name" initialValue="Primary 4" onSubmit={(v) => { setLast(v); setOpen(false); }} onClose={() => setOpen(false)} />
    </div>
  );
}
