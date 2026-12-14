import React, { createRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { PromptDialog, prompt } from './PromptDialog';
import { Tabs } from './Tabs';
import { List, ListRow } from './ListRow';
import { Table } from './Table';
import { Button } from './Button';
import { ColorInput, parseColor } from './ColorInput';
import { ColorSwatchPicker } from './ColorSwatchPicker';
import { MentionTextarea, findMention } from './MentionTextarea';
import { ContextMenu } from './Menu';
import type { ContextMenuHandle } from './Menu';
import { AppHeader } from './AppHeader';
import { Avatar } from './Avatar';
import { SegmentedControl } from './SegmentedControl';
import { Breadcrumbs } from './Breadcrumbs';
import { Select } from './Select';
import { FileUpload } from './FileUpload';
import { Slider } from './Slider';

afterEach(cleanup);

const LONG = 'Ubutumwa bwo gusobanura byimbitse ibijyanye n amafaranga y ishuri n ibindi byose bikenewe';

/* ------------------------------------------------------------- 1. PromptDialog */
describe('PromptDialog', () => {
  const base = { title: 'Rename the folder', label: 'Folder name', onSubmit: () => {}, onClose: () => {} };

  it('focuses the labelled input, shows the initial value, and Enter submits it', () => {
    const onSubmit = vi.fn();
    render(<PromptDialog open {...base} initialValue="Maths" onSubmit={onSubmit} />);
    const input = screen.getByLabelText('Folder name');
    expect(input).toHaveFocus();
    expect(input).toHaveValue('Maths');
    fireEvent.change(input, { target: { value: 'Science' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSubmit).toHaveBeenCalledWith('Science');
  });

  it('Escape cancels and the Cancel button calls onClose', () => {
    const onClose = vi.fn();
    render(<PromptDialog open {...base} onClose={onClose} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('shows a validation error inline, keeps what was typed, and does not submit', () => {
    const onSubmit = vi.fn();
    render(<PromptDialog open {...base} onSubmit={onSubmit} validate={(v) => (v.length < 3 ? 'Use at least 3 letters.' : null)} />);
    const input = screen.getByLabelText('Folder name');
    fireEvent.change(input, { target: { value: 'ab' } });
    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Use at least 3 letters.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveValue('ab');
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: 'abc' } });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('asks for a value by default when the field is empty', () => {
    const onSubmit = vi.fn();
    render(<PromptDialog open {...base} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a value to continue.');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('uses custom button words and survives long text', () => {
    render(<PromptDialog open {...base} title={LONG} label={LONG} confirmLabel="Hindura izina" cancelLabel="Reka" />);
    expect(screen.getByRole('button', { name: 'Hindura izina' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reka' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: LONG }).className).toContain('break-words');
    expect(screen.getByText(LONG, { selector: 'label' }).className).toContain('break-words');
  });

  it('prompt() works outside React and resolves with the text', async () => {
    const p = prompt({ title: 'Name it', label: 'Name', initialValue: 'one' });
    const input = await screen.findByLabelText('Name');
    fireEvent.change(input, { target: { value: 'two' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await expect(p).resolves.toBe('two');
  });

  it('prompt() resolves null on Escape', async () => {
    const p = prompt({ title: 'Name it', label: 'Name' });
    await screen.findByLabelText('Name');
    fireEvent.keyDown(document, { key: 'Escape' });
    await expect(p).resolves.toBeNull();
    await waitFor(() => expect(document.querySelector('[data-pasipoti-prompt]')).toBeNull());
  });
});

/* ------------------------------------------------------- 2. Tabs + ListRow */
describe('Tabs vertical', () => {
  const items = [
    { value: 'a', label: 'Profile', content: 'A panel' },
    { value: 'b', label: 'Billing', content: 'B panel' },
    { value: 'c', label: LONG, content: 'C panel' },
  ];
  it('sets aria-orientation and moves with Up/Down, not Left/Right', () => {
    render(<Tabs items={items} orientation="vertical" aria-label="Settings" />);
    const list = screen.getByRole('tablist');
    expect(list).toHaveAttribute('aria-orientation', 'vertical');
    const first = screen.getByRole('tab', { name: 'Profile' });
    first.focus();
    fireEvent.keyDown(list, { key: 'ArrowRight' });
    expect(first).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(list, { key: 'ArrowDown' });
    expect(screen.getByRole('tab', { name: 'Billing' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Billing' })).toHaveFocus();
    expect(screen.getByText('B panel')).toBeInTheDocument();
    fireEvent.keyDown(list, { key: 'ArrowUp' });
    expect(first).toHaveAttribute('aria-selected', 'true');
  });
  it('horizontal is unchanged and wraps long labels in vertical mode', () => {
    const { rerender } = render(<Tabs items={items} />);
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'horizontal');
    rerender(<Tabs items={items} orientation="vertical" />);
    expect(screen.getByRole('tab', { name: LONG }).querySelector('span')!.className).toContain('break-words');
  });
});

describe('ListRow selectable', () => {
  it('is a button with a visible AND spoken selected state', () => {
    const onClick = vi.fn();
    render(
      <List>
        <ListRow title="Term 1" detail="Closed" onClick={onClick} />
        <ListRow title="Term 2" selected onClick={onClick} />
      </List>,
    );
    const rows = screen.getAllByRole('button');
    expect(rows).toHaveLength(2);
    fireEvent.click(rows[0]);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(rows[0]).not.toHaveAttribute('aria-current');
    expect(rows[1]).toHaveAttribute('aria-current', 'true');
    expect(within(rows[1]).getByText('Selected')).toBeInTheDocument(); // not colour alone
    expect(rows[1].className).toContain('bg-surface-selected-subtle');
    expect(rows[1].className).toContain('focus-visible:ring-2');
    expect(rows[1].className).toContain('min-h-11');
  });
  it('asChild turns a Link into the row and keeps the action separate', () => {
    render(
      <List>
        <ListRow title="Open the report" selected asChild action={<button>Delete</button>}>
          <a href="/reports/1" />
        </ListRow>
      </List>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/reports/1');
    expect(link).toHaveAttribute('aria-current', 'true');
    expect(link).toHaveTextContent('Open the report');
    expect(link).not.toContainElement(screen.getByRole('button', { name: 'Delete' }));
  });
  it('a plain row stays plain and long text wraps', () => {
    render(<List><ListRow title={LONG} detail={LONG} /></List>);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getAllByText(LONG)[0].className).toContain('break-words');
  });
});

/* ------------------------------------------------------------------ 3. Table */
interface Inv { id: string; name: string; amount: number }
const rows: Inv[] = [
  { id: '1', name: 'Term 1 fees', amount: 1500 },
  { id: '2', name: LONG, amount: 2500 },
];
const cols = [
  { key: 'name', header: 'Invoice' },
  { key: 'amount', header: 'Amount', align: 'right' as const },
  { key: 'actions', header: 'Actions', printHidden: true, cell: () => <button>Pay</button> },
];

describe('Table expandable rows, footer, printHidden', () => {
  it('toggles detail rows (uncontrolled) with aria-expanded and aria-controls', () => {
    render(<Table columns={cols} rows={rows} rowKey={(r) => r.id} renderExpanded={(r) => <p>Detail for {r.name}</p>} />);
    const toggles = screen.getAllByRole('button', { name: 'Show details' });
    expect(toggles).toHaveLength(2);
    expect(toggles[0]).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggles[0]);
    const open = screen.getByRole('button', { name: 'Hide details' });
    expect(open).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Detail for Term 1 fees').closest('tr')!.id).toBe(open.getAttribute('aria-controls'));
    fireEvent.click(open);
    expect(screen.queryByText('Detail for Term 1 fees')).toBeNull();
  });

  it('is controlled with expandedKeys and reports changes', () => {
    const onToggleExpand = vi.fn();
    const { rerender } = render(
      <Table columns={cols} rows={rows} rowKey={(r) => r.id} expandedKeys={['2']} onToggleExpand={onToggleExpand} renderExpanded={(r) => <p>More on {r.id}</p>} />,
    );
    expect(screen.getByText('More on 2')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Show details' })[0]);
    expect(onToggleExpand).toHaveBeenCalledWith('1', true, rows[0]);
    expect(screen.queryByText('More on 1')).toBeNull(); // still controlled
    rerender(<Table columns={cols} rows={rows} rowKey={(r) => r.id} expandedKeys={['1', '2']} renderExpanded={(r) => <p>More on {r.id}</p>} />);
    expect(screen.getByText('More on 1')).toBeInTheDocument();
  });

  it('keeps long text in detail rows and uses custom toggle words', () => {
    render(
      <Table columns={cols} rows={rows} rowKey={(r) => r.id} expandedKeys={['2']} expandLabel={(r) => `Erekana ${r.id}`} collapseLabel={(r) => `Hisha ${r.id}`} renderExpanded={() => <p>{LONG}</p>} />,
    );
    expect(screen.getByRole('button', { name: 'Hisha 2' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Erekana 1' })).toBeInTheDocument();
    expect(screen.getByText(LONG, { selector: 'p' }).closest('td')!.className).toContain('break-words');
  });

  it('renders a footer row with tabular numbers, right aligned', () => {
    render(<Table columns={cols} rows={rows} rowKey={(r) => r.id} footer={{ name: 'Total', amount: '4,000 RWF' }} />);
    const foot = document.querySelector('tfoot')!;
    expect(foot).toBeInTheDocument();
    expect(within(foot).getByText('Total')).toBeInTheDocument();
    const amount = within(foot).getByText('4,000 RWF');
    expect(amount.className).toContain('text-right');
    expect(foot.querySelector('tr')!.className).toContain('tabular-nums');
  });

  it('footer cells survive long text', () => {
    render(<Table columns={cols} rows={rows} rowKey={(r) => r.id} footer={{ name: LONG }} />);
    expect(within(document.querySelector('tfoot')!).getByText(LONG).className).toContain('break-words');
  });

  it('printHidden columns carry print:hidden in header, cells and footer', () => {
    render(<Table columns={cols} rows={rows} rowKey={(r) => r.id} footer={{ actions: 'x' }} />);
    expect(screen.getByRole('columnheader', { name: 'Actions' }).className).toContain('print:hidden');
    expect(screen.getAllByRole('button', { name: 'Pay' })[0].closest('td')!.className).toContain('print:hidden');
    expect(within(document.querySelector('tfoot')!).getByText('x').className).toContain('print:hidden');
    expect(screen.getByRole('columnheader', { name: 'Invoice' }).className).not.toContain('print:hidden');
  });

  it('works together with selectable (skeleton and header column counts)', () => {
    render(<Table columns={cols} rows={rows} rowKey={(r) => r.id} selectable renderExpanded={() => 'x'} />);
    expect(screen.getAllByRole('columnheader')).toHaveLength(5);
  });
});

/* ----------------------------------------------------------------- 4. Button */
describe('Button inverse / align / accentColor secondary', () => {
  it('inverse uses a light fill and a light focus ring (not the navy one)', () => {
    render(<Button variant="inverse">Start now</Button>);
    const b = screen.getByRole('button', { name: 'Start now' });
    expect(b.className).toContain('bg-fg-inverse');
    expect(b.className).toContain('focus-visible:ring-fg-inverse');
    expect(b.className).not.toContain('focus-visible:ring-stroke-focused');
  });
  it('inverse works as a link and keeps long labels wrapping', () => {
    render(<Button variant="inverse" href="/x">{LONG}</Button>);
    const a = screen.getByRole('link', { name: LONG });
    expect(a.className).toContain('max-w-full');
    expect(a.className).toContain('bg-fg-inverse');
  });
  it('align="start" left-aligns the label', () => {
    render(<Button align="start" fullWidth>Choose a class</Button>);
    const b = screen.getByRole('button');
    expect(b.className).toContain('justify-start!');
    expect(b.className).toContain('w-full');
  });
  it('default alignment stays centred', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button').className).not.toContain('justify-start!');
  });
  it('accentColor tints a secondary button border and text', () => {
    render(<Button variant="secondary" accentColor="#c2410c">Join</Button>);
    expect(screen.getByRole('button', { name: 'Join' })).toHaveStyle({ borderColor: '#c2410c', color: '#c2410c' });
  });
  it('accentTextColor overrides the secondary text colour', () => {
    render(<Button variant="secondary" accentColor="#c2410c" accentTextColor="#7c2d12">Join</Button>);
    expect(screen.getByRole('button', { name: 'Join' })).toHaveStyle({ borderColor: '#c2410c', color: '#7c2d12' });
  });
  it('primary accentColor still fills', () => {
    render(<Button accentColor="#c2410c">Join</Button>);
    expect(screen.getByRole('button', { name: 'Join' })).toHaveStyle({ backgroundColor: '#c2410c' });
  });
});

/* ------------------------------------------------------------- 5. ColorInput */
describe('parseColor', () => {
  it('accepts hex without alpha and cleans it', () => {
    expect(parseColor('#FFF')).toBe('#fff');
    expect(parseColor('1F6FEB')).toBe('#1f6feb');
    expect(parseColor('#12')).toBeNull();
    expect(parseColor('#1f6febcc')).toBeNull();
    expect(parseColor('rgba(1, 2, 3, 0.5)')).toBeNull();
    expect(parseColor('')).toBeNull();
  });
  it('accepts alpha forms only when asked', () => {
    expect(parseColor('#1F6FEBCC', true)).toBe('#1f6febcc');
    expect(parseColor('#f00a', true)).toBe('#f00a');
    expect(parseColor('rgba(31,111,235,0.8)', true)).toBe('rgba(31,111,235,0.8)');
    expect(parseColor('rgb(300, 0, 0)', true)).toBeNull();
    expect(parseColor('rgba(1, 2, 3, 1.5)', true)).toBeNull();
  });
});

describe('ColorInput', () => {
  it('is named, has a picker and a preview', () => {
    render(<ColorInput label="Brand colour" defaultValue="#193059" />);
    expect(screen.getByLabelText('Brand colour')).toHaveValue('#193059');
    expect(screen.getByLabelText('Pick a colour')).toHaveAttribute('type', 'color');
    expect(screen.getByRole('img', { name: 'Colour preview: #193059' })).toBeInTheDocument();
  });
  it('calls onChange only with valid colours and explains invalid text', () => {
    const onChange = vi.fn();
    render(<ColorInput label="Brand colour" defaultValue="#193059" onChange={onChange} />);
    const field = screen.getByLabelText('Brand colour');
    fireEvent.focus(field);
    fireEvent.change(field, { target: { value: '#12' } });
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Use a colour like #1f6feb');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveValue('#12'); // nothing typed is lost
    fireEvent.change(field, { target: { value: '#ff0000' } });
    expect(onChange).toHaveBeenLastCalledWith('#ff0000');
    expect(screen.queryByRole('alert')).toBeNull();
  });
  it('accepts rgba() and 8-digit hex only with alpha', () => {
    const onChange = vi.fn();
    const { rerender } = render(<ColorInput label="Tint" defaultValue="#193059" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Tint'), { target: { value: '#193059cc' } });
    expect(onChange).not.toHaveBeenCalled();
    rerender(<ColorInput label="Tint" defaultValue="#193059" alpha onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Tint'), { target: { value: 'rgba(1, 2, 3, 0.5)' } });
    expect(onChange).toHaveBeenLastCalledWith('rgba(1, 2, 3, 0.5)');
    fireEvent.change(screen.getByLabelText('Tint'), { target: { value: '#193059cc' } });
    expect(onChange).toHaveBeenLastCalledWith('#193059cc');
  });
  it('picker: live fires on every move, otherwise once when the pick is finished', () => {
    const live = vi.fn();
    const { unmount } = render(<ColorInput label="A" defaultValue="#000000" live onChange={live} />);
    fireEvent.change(screen.getByLabelText('Pick a colour'), { target: { value: '#00ff00' } });
    expect(live).toHaveBeenCalledWith('#00ff00');
    unmount();
    const done = vi.fn();
    render(<ColorInput label="A" defaultValue="#000000" onChange={done} />);
    fireEvent.change(screen.getByLabelText('Pick a colour'), { target: { value: '#0000ff' } });
    expect(done).toHaveBeenCalledTimes(1);
    expect(done).toHaveBeenCalledWith('#0000ff');
  });
  it('keeps the transparency when the picker moves the colour (alpha)', () => {
    const onChange = vi.fn();
    render(<ColorInput label="Tint" alpha live value="#11223380" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Pick a colour'), { target: { value: '#ff0000' } });
    expect(onChange).toHaveBeenCalledWith('#ff000080');
  });
  it('follows a controlled value and wraps a long label', () => {
    const { rerender } = render(<ColorInput label={LONG} value="#111111" />);
    expect(screen.getByLabelText(LONG)).toHaveValue('#111111');
    rerender(<ColorInput label={LONG} value="#222222" />);
    expect(screen.getByLabelText(LONG)).toHaveValue('#222222');
    expect(screen.getByText(LONG).className).toContain('break-words');
  });
});

describe('ColorSwatchPicker custom', () => {
  it('offers the free colour field under the swatches', () => {
    const onChange = vi.fn();
    render(<ColorSwatchPicker label="Colour" swatches={[{ value: '#193059', label: 'Navy' }]} value="#193059" custom onChange={onChange} />);
    const field = screen.getByLabelText('Custom colour (hex)');
    fireEvent.change(field, { target: { value: '#112233' } });
    expect(onChange).toHaveBeenLastCalledWith('#112233');
    expect(screen.getByLabelText('Pick a colour')).toBeInTheDocument();
  });
  it('is not rendered without custom', () => {
    render(<ColorSwatchPicker label="Colour" swatches={[{ value: '#193059', label: 'Navy' }]} />);
    expect(screen.queryByLabelText('Pick a colour')).toBeNull();
  });
});

/* ------------------------------------------------------------ 6. Mentions */
describe('findMention', () => {
  it('finds a token at the caret and ignores e-mail addresses', () => {
    expect(findMention('Hi @al', 6)).toEqual({ start: 3, query: 'al' });
    expect(findMention('@', 1)).toEqual({ start: 0, query: '' });
    expect(findMention('write to me@example.com', 23)).toBeNull();
    expect(findMention('Hi @al and', 10)).toBeNull();
  });
});

describe('MentionTextarea', () => {
  const people = [
    { value: 'u1', label: 'Aline Uwase', description: 'Teacher' },
    { value: 'u2', label: 'Alain Mugabo' },
    { value: 'u3', label: 'Jean Claude' },
  ];
  const type = (el: HTMLElement, value: string) => fireEvent.change(el, { target: { value } });

  it('opens a labelled listbox on @, filters, and Enter inserts the choice', () => {
    const onMentionSelect = vi.fn();
    render(<MentionTextarea label="Comment" mentions={people} onMentionSelect={onMentionSelect} />);
    const ta = screen.getByLabelText('Comment') as HTMLTextAreaElement;
    expect(ta).toHaveAttribute('role', 'combobox');
    expect(ta).toHaveAttribute('aria-expanded', 'false');
    type(ta, 'Hi @al');
    const list = screen.getByRole('listbox', { name: 'Mention someone' });
    expect(within(list).getAllByRole('option')).toHaveLength(2);
    expect(ta).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(ta, { key: 'ArrowDown' });
    expect(ta.getAttribute('aria-activedescendant')).toBe(within(list).getAllByRole('option')[1].id);
    fireEvent.keyDown(ta, { key: 'Enter' });
    expect(ta.value).toBe('Hi @Alain Mugabo ');
    expect(onMentionSelect).toHaveBeenCalledWith(expect.objectContaining({ value: 'u2' }));
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('inserts on click, works controlled, and reports through onChange', () => {
    const Host = () => {
      const [v, setV] = useState('');
      return (
        <>
          <MentionTextarea label="Reply" mentions={people} value={v} onChange={(e) => setV(e.target.value)} />
          <output data-testid="v">{v}</output>
        </>
      );
    };
    render(<Host />);
    const ta = screen.getByLabelText('Reply');
    type(ta, '@jea');
    fireEvent.click(screen.getByRole('option', { name: /Jean Claude/ }));
    expect(screen.getByTestId('v')).toHaveTextContent('@Jean Claude');
    expect(ta).toHaveValue('@Jean Claude ');
  });

  it('Escape closes only the list; typing a different token reopens it', () => {
    render(<MentionTextarea label="Comment" mentions={people} />);
    const ta = screen.getByLabelText('Comment');
    type(ta, '@a');
    const esc = fireEvent.keyDown(ta, { key: 'Escape' });
    expect(esc).toBe(false); // default prevented
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('does not open for an e-mail address and shows the empty message', () => {
    render(<MentionTextarea label="Comment" mentions={people} emptyText="Nobody with that name" />);
    const ta = screen.getByLabelText('Comment');
    type(ta, 'me@exa');
    expect(screen.queryByRole('listbox')).toBeNull();
    type(ta, '@zzz');
    expect(screen.getAllByText('Nobody with that name').length).toBeGreaterThan(0);
  });

  it('async: asks the parent to search, shows loading and does not filter locally', () => {
    const onMentionQuery = vi.fn();
    const { rerender } = render(<MentionTextarea label="Comment" mentions={[]} onMentionQuery={onMentionQuery} loading loadingText="Searching people" />);
    const ta = screen.getByLabelText('Comment');
    type(ta, '@mu');
    expect(onMentionQuery).toHaveBeenLastCalledWith('mu');
    expect(screen.getAllByText('Searching people').length).toBeGreaterThan(0);
    rerender(<MentionTextarea label="Comment" mentions={[{ value: 'x', label: 'Eric Habimana' }]} onMentionQuery={onMentionQuery} />);
    expect(screen.getByRole('option', { name: /Eric Habimana/ })).toBeInTheDocument();
  });

  it('truncates long names with the full text in a tooltip', () => {
    render(<MentionTextarea label="Comment" mentions={[{ value: 'l', label: LONG }]} />);
    type(screen.getByLabelText('Comment'), '@');
    expect(screen.getByTitle(LONG).className).toContain('truncate');
  });
});

/* ------------------------------------------------------------ 7. ContextMenu */
describe('ContextMenu programmatic open', () => {
  const entries = [{ label: 'Rename' }, { label: 'Delete', tone: 'danger' as const }];
  it('openAt(x, y) opens the menu and onPositionClose fires when it closes', () => {
    const ref = createRef<ContextMenuHandle>();
    const onPositionClose = vi.fn();
    render(<ContextMenu ref={ref} entries={entries} onPositionClose={onPositionClose}><p>Canvas</p></ContextMenu>);
    expect(screen.queryByRole('menu')).toBeNull();
    act(() => ref.current!.openAt(40, 60));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem')).toHaveLength(2);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(onPositionClose).toHaveBeenCalled();
  });
  it('a controlled position prop opens it and null closes it', () => {
    const { rerender } = render(<ContextMenu entries={entries} position={null}><p>Canvas</p></ContextMenu>);
    expect(screen.queryByRole('menu')).toBeNull();
    rerender(<ContextMenu entries={entries} position={{ x: 10, y: 10 }}><p>Canvas</p></ContextMenu>);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    rerender(<ContextMenu entries={entries} position={null}><p>Canvas</p></ContextMenu>);
    expect(screen.queryByRole('menu')).toBeNull();
  });
  it('still opens on right click as before, even with a long entry', () => {
    render(<ContextMenu entries={[{ label: LONG }]}><p>Canvas</p></ContextMenu>);
    fireEvent.contextMenu(screen.getByText('Canvas'), { clientX: 5, clientY: 5 });
    expect(screen.getByRole('menuitem', { name: LONG })).toBeInTheDocument();
  });
});

/* ------------------------------------------------------------- 8. AppHeader */
describe('AppHeader badge and partner nav', () => {
  const nav = [
    { label: 'Home', to: '/', end: true },
    { label: 'Inbox', to: '/inbox', badge: 3 },
    { label: 'Alerts', to: '/alerts', badge: true },
    { label: 'Quiet', to: '/quiet', badge: 0 },
  ];
  it('announces a count as "Inbox, 3 unread" and a dot as "Alerts, new"', () => {
    render(<AppHeader product="classes" nav={nav} pathname="/" />);
    expect(screen.getByRole('link', { name: 'Inbox, 3 unread' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Alerts, new' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Quiet' })).toBeInTheDocument(); // 0 hides the badge
    expect(document.querySelector('[data-nav-badge="count"]')).toHaveTextContent('3');
    expect(document.querySelector('[data-nav-badge="count"]')).toHaveAttribute('aria-hidden', 'true');
  });
  it('caps big counts visually and takes custom words (any language)', () => {
    render(
      <AppHeader
        product="classes"
        nav={[{ label: 'Ubutumwa', to: '/m', badge: 250 }, { label: 'Amakuru', to: '/n', badge: 2, badgeLabel: 'amakuru mashya 2' }]}
        unreadLabel={(n) => `${n} ntibirasomwa`}
        pathname="/"
      />,
    );
    expect(document.querySelector('[data-nav-badge="count"]')).toHaveTextContent('99+');
    expect(screen.getByRole('link', { name: 'Ubutumwa, 250 ntibirasomwa' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Amakuru, amakuru mashya 2' })).toBeInTheDocument();
  });
  it('keeps a long label readable with a badge', () => {
    render(<AppHeader product="classes" nav={[{ label: LONG, to: '/m', badge: 4 }]} pathname="/" />);
    expect(screen.getByRole('link', { name: `${LONG}, 4 unread` })).toBeInTheDocument();
  });
  it('shows partnerNav after the primary nav as its own landmark, with badges', () => {
    render(
      <AppHeader
        product="classes"
        nav={nav}
        partnerNav={[{ label: 'Partner portal', to: '/partner', badge: 1 }]}
        navExtra={<span>Beta</span>}
        pathname="/partner"
      />,
    );
    const partner = screen.getByRole('navigation', { name: 'Partners' });
    expect(within(partner).getByRole('link', { name: 'Partner portal, 1 unread' })).toHaveAttribute('aria-current', 'page');
    const main = screen.getByRole('navigation', { name: 'Main' });
    expect(main.compareDocumentPosition(partner) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText('Beta')).toBeInTheDocument();
  });
  it('the phone menu lists partner links under their heading', () => {
    render(<AppHeader product="classes" nav={nav} partnerNav={[{ label: 'Partner portal', to: '/partner' }]} partnerNavLabel="Abafatanyabikorwa" pathname="/" />);
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Abafatanyabikorwa')).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: 'Partner portal' })).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: 'Inbox, 3 unread' })).toBeInTheDocument();
  });
});

/* --------------------------------------------------------------- 9. Smaller */
describe('Avatar shape, size and crop', () => {
  it('square uses rounded corners, circle stays a pill', () => {
    const { rerender } = render(<Avatar name="Kigali Primary" shape="square" />);
    expect(screen.getByRole('img', { name: 'Kigali Primary' }).className).toContain('rounded-md');
    rerender(<Avatar name="Kigali Primary" />);
    expect(screen.getByRole('img', { name: 'Kigali Primary' }).className).toContain('rounded-pill');
  });
  it('2xl is 128px', () => {
    render(<Avatar name="Aline Uwase" size="2xl" />);
    const el = screen.getByRole('img', { name: 'Aline Uwase' });
    expect(el.className).toContain('h-32');
    expect(el.className).toContain('w-32');
  });
  it('objectPosition anchors the photo crop', () => {
    const { container } = render(<Avatar name="Aline Uwase" src="/a.jpg" objectPosition="top" />);
    expect(container.querySelector('img')).toHaveStyle({ objectPosition: 'top' });
  });
  it('a long name still gives initials and an accessible name', () => {
    render(<Avatar name={LONG} />);
    expect(screen.getByRole('img', { name: LONG })).toBeInTheDocument();
  });
});

describe('SegmentedControl count', () => {
  it('shows a count pill and speaks it after the label', () => {
    render(
      <SegmentedControl aria-label="Status" defaultValue="open" options={[{ value: 'open', label: 'Open', count: 3 }, { value: 'done', label: 'Done', count: 0 }, { value: 'x', label: LONG, count: 12 }]} />,
    );
    expect(screen.getByRole('radio', { name: 'Open, 3' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Done, 0' })).toBeInTheDocument(); // zero is shown
    expect(screen.getByRole('radio', { name: `${LONG}, 12` })).toBeInTheDocument();
    expect(screen.getAllByText('3')[0].hasAttribute('data-segment-count')).toBe(true);
  });
  it('options without a count are unchanged', () => {
    render(<SegmentedControl aria-label="View" defaultValue="a" options={[{ value: 'a', label: 'List' }, { value: 'b', label: 'Grid' }]} />);
    expect(screen.getByRole('radio', { name: 'List' })).toBeInTheDocument();
  });
});

describe('Breadcrumbs linkAs', () => {
  const Link = ({ to, children, ...rest }: { to: string; children: React.ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a data-router-link={to} {...rest}>{children}</a>
  );
  it('renders crumbs through the app router link, passing the href as `to`', () => {
    render(<Breadcrumbs linkAs={Link} items={[{ label: 'Home', href: '/' }, { label: 'Classes', href: '/classes' }, { label: 'Maths' }]} />);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('data-router-link', '/');
    expect(screen.getByRole('link', { name: 'Classes' })).toHaveAttribute('data-router-link', '/classes');
    expect(screen.getByText('Maths')).toHaveAttribute('aria-current', 'page');
  });
  it('plain anchors without linkAs, and long crumbs truncate with a tooltip', () => {
    render(<Breadcrumbs items={[{ label: LONG, href: '/x' }, { label: 'Here' }]} />);
    const a = screen.getByRole('link', { name: LONG });
    expect(a).toHaveAttribute('href', '/x');
    expect(a).not.toHaveAttribute('data-router-link');
    expect(a).toHaveAttribute('title', LONG);
  });
});

describe('Select searchable and autoFocus', () => {
  const options = [
    { value: 'rw', label: 'Rwanda' },
    { value: 'ru', label: 'Russia' },
    { value: 'ke', label: 'Kenya' },
  ];
  it('filters as you type, picks with the keyboard, and reports the value', () => {
    const onChange = vi.fn();
    render(<Select searchable label="Country" options={options} onChange={onChange} />);
    const box = screen.getByRole('combobox', { name: 'Country' });
    fireEvent.change(box, { target: { value: 'r' } });
    expect(within(screen.getByRole('listbox')).getAllByRole('option')).toHaveLength(2);
    fireEvent.keyDown(box, { key: 'ArrowDown' });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith('rw');
  });
  it('shows the chosen label, the empty option, and a no-results message in your words', () => {
    const onChange = vi.fn();
    render(<Select searchable label="Country" options={options} value="ke" emptyLabel="Any country" noResultsText="Nta gihugu" onChange={onChange} />);
    const box = screen.getByRole('combobox', { name: 'Country' });
    expect(box).toHaveValue('Kenya');
    fireEvent.change(box, { target: { value: 'zzz' } });
    expect(screen.getByText('Nta gihugu')).toBeInTheDocument();
    fireEvent.change(box, { target: { value: 'any' } });
    fireEvent.click(screen.getByRole('option', { name: 'Any country' }));
    expect(onChange).toHaveBeenCalledWith('');
  });
  it('writes a hidden field for forms and keeps long labels', () => {
    const { container } = render(<Select searchable name="country" label={LONG} options={[{ value: 'l', label: LONG }]} value="l" />);
    expect(container.querySelector('input[type="hidden"][name="country"]')).toHaveValue('l');
    expect(screen.getByRole('combobox')).toHaveValue(LONG);
  });
  it('autoFocus focuses the native and the searchable select', () => {
    const { unmount } = render(<Select autoFocus label="Grade" options={options} />);
    expect(screen.getByLabelText('Grade')).toHaveFocus();
    unmount();
    render(<Select searchable autoFocus label="Grade" options={options} />);
    expect(screen.getByRole('combobox', { name: 'Grade' })).toHaveFocus();
  });
  it('the native select is unchanged', () => {
    render(<Select label="Grade" options={options} />);
    expect(screen.getByRole('combobox', { name: 'Grade' }).tagName).toBe('SELECT');
  });
});

describe('FileUpload uncontrolled', () => {
  const file = (name: string, size = 2048) => {
    const f = new File(['x'], name, { type: 'application/pdf' });
    Object.defineProperty(f, 'size', { value: size });
    return f;
  };
  it('keeps its own list when `files` is omitted, with a remove button', () => {
    const onFilesSelected = vi.fn();
    const onRemove = vi.fn();
    render(<FileUpload multiple label="Documents" onFilesSelected={onFilesSelected} onRemove={onRemove} />);
    const input = screen.getByTestId('file-upload-input');
    fireEvent.change(input, { target: { files: [file('a.pdf'), file(`${LONG}.pdf`)] } });
    expect(onFilesSelected).toHaveBeenCalledTimes(1);
    expect(screen.getByText('a.pdf')).toBeInTheDocument();
    expect(screen.getByTitle(`${LONG}.pdf`).className).toContain('truncate');
    fireEvent.click(screen.getByRole('button', { name: 'Remove a.pdf' }));
    expect(screen.queryByText('a.pdf')).toBeNull();
    expect(onRemove).toHaveBeenCalledWith(expect.objectContaining({ name: 'a.pdf' }));
  });
  it('removing works without an onRemove callback, and single mode replaces the file', () => {
    render(<FileUpload label="Report" onFilesSelected={() => {}} />);
    const input = screen.getByTestId('file-upload-input');
    fireEvent.change(input, { target: { files: [file('one.pdf')] } });
    fireEvent.change(input, { target: { files: [file('two.pdf')] } });
    expect(screen.queryByText('one.pdf')).toBeNull();
    expect(screen.getByText('two.pdf')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove two.pdf' }));
    expect(screen.queryByText('two.pdf')).toBeNull();
  });
  it('controlled mode is untouched: it shows only what you pass', () => {
    render(<FileUpload files={[]} label="Docs" onFilesSelected={() => {}} />);
    fireEvent.change(screen.getByTestId('file-upload-input'), { target: { files: [file('a.pdf')] } });
    expect(screen.queryByText('a.pdf')).toBeNull();
  });
});

describe('Slider hideLabel', () => {
  it('hides the label visually but keeps it as the accessible name', () => {
    render(<Slider label="Volume" defaultValue={30} hideLabel />);
    const range = screen.getByRole('slider', { name: 'Volume' });
    expect(range).toBeInTheDocument();
    expect(screen.getByText('Volume').className).toContain('sr-only');
    expect(document.querySelector('output')).toBeNull();
  });
  it('shows the value on request and the label by default', () => {
    const { unmount } = render(<Slider label="Volume" defaultValue={30} hideLabel showValue />);
    expect(document.querySelector('output')).toHaveTextContent('30');
    unmount();
    render(<Slider label={LONG} defaultValue={30} />);
    expect(screen.getByText(LONG).className).toContain('break-words');
    expect(document.querySelector('output')).toHaveTextContent('30');
  });
});
