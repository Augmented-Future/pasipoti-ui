import * as React from 'react';
import { Tabs as KitTabs } from '../../src/components/Tabs';
import { Table as KitTable } from '../../src/components/Table';
import { Breadcrumbs as KitBreadcrumbs } from '../../src/components/Breadcrumbs';
import { Badge, Card, EmptyState, Skeleton } from '../../src/index';
import {
  Avatar,
  AvatarGroup,
  Breadcrumbs,
  ErrorState,
  PageHeader,
  Pagination,
  Table,
  Tabs,
} from '../../src/groups/data';
import type { TableColumn, TableSort } from '../../src/groups/data';
import { DangerZone } from '../../src/components/DangerZone';
import { Spinner } from '../../src/components/Spinner';
import { SkeletonList } from '../../src/components/Skeleton';

interface Person {
  id: string;
  name: string;
  role: string;
  status: 'Active' | 'Invited';
  score: number;
}

const PEOPLE: Person[] = Array.from({ length: 12 }, (_, i) => ({
  id: `p${i + 1}`,
  name: ['Amina Uwase', 'Jean Mugisha', 'Grace Ineza', 'Eric Habimana', 'Sandra Keza', 'David Nshuti'][i % 6] + ` ${i + 1}`,
  role: ['Student', 'Teacher', 'Parent'][i % 3],
  status: i % 4 === 0 ? 'Invited' : 'Active',
  score: 40 + ((i * 17) % 60),
}));

const columns: TableColumn<Person>[] = [
  {
    key: 'name',
    header: 'Name',
    sortable: true,
    cell: (r) => (
      <span className="inline-flex items-center gap-2">
        <Avatar name={r.name} size="xs" />
        {r.name}
      </span>
    ),
  },
  { key: 'role', header: 'Role', sortable: true, hideBelow: 'sm' },
  {
    key: 'status',
    header: 'Status',
    cell: (r) => <Badge tone={r.status === 'Active' ? 'success' : 'warning'}>{r.status}</Badge>,
  },
  { key: 'score', header: 'Score', align: 'right', sortable: true },
];

const Block: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="mb-10">
    <h3 className="text-h3 text-fg mb-3">{title}</h3>
    {children}
  </section>
);

export default function DataSection() {
  const [sort, setSort] = React.useState<TableSort | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [empty, setEmpty] = React.useState(false);
  const [dense, setDense] = React.useState(false);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [page, setPage] = React.useState(3);
  const [pageSize, setPageSize] = React.useState(10);
  const [tab, setTab] = React.useState('overview');

  const rows = React.useMemo(() => {
    if (empty) return [];
    if (!sort) return PEOPLE;
    const dir = sort.direction === 'asc' ? 1 : -1;
    return [...PEOPLE].sort((a, b) => {
      const x = a[sort.key as keyof Person];
      const y = b[sort.key as keyof Person];
      return (x < y ? -1 : x > y ? 1 : 0) * dir;
    });
  }, [sort, empty]);

  return (
    <div>
      <PageHeader
        title="Data display"
        description="Tables, pagination, tabs, avatars, breadcrumbs and states."
        breadcrumbs={
          <Breadcrumbs items={[{ label: 'Home', href: '#' }, { label: 'Components', href: '#' }, { label: 'Data' }]} />
        }
        actions={<button type="button" className="h-10 px-4 rounded-md text-sm font-medium bg-action-primary text-action-on-primary hover:bg-action-primary-hover">Add person</button>}
      />

      <Block title="Table">
        <div className="mb-3 flex flex-wrap gap-4 text-small text-fg">
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={loading} onChange={(e) => setLoading(e.target.checked)} /> Loading</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={empty} onChange={(e) => setEmpty(e.target.checked)} /> Empty</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={dense} onChange={(e) => setDense(e.target.checked)} /> Dense</label>
        </div>
        <Table
          caption="People"
          columns={columns}
          rows={rows}
          rowKey={(r) => r.id}
          sort={sort}
          onSortChange={setSort}
          loading={loading}
          loadingLabel="Loading your people"
          density={dense ? 'sm' : 'md'}
          selectable
          selectedKeys={selected}
          onSelectionChange={setSelected}
          stickyHeader
          maxHeight={420}
          empty={{ icon: 'group', title: 'No people yet', description: 'Invite someone to get started.' }}
          onRowClick={() => undefined}
        />
        <Pagination
          className="mt-3"
          page={page}
          pageCount={12}
          onPageChange={setPage}
          pageSize={pageSize}
          pageSizeOptions={[10, 25, 50]}
          onPageSizeChange={setPageSize}
          summary={`Showing ${(page - 1) * pageSize + 1}–${page * pageSize} of 120`}
        />
      </Block>

      <Block title="Table, phone card layout (resize below 640px)">
        <Table
          caption="People as cards"
          mobileLayout="cards"
          columns={[
            { key: 'name', header: 'Name' },
            { key: 'role', header: 'Role' },
            { key: 'score', header: 'Score', align: 'right' },
          ]}
          rows={PEOPLE.slice(0, 4)}
          rowKey={(r) => r.id}
        />
      </Block>

      <Block title="Table, phone cards keep the columns hidden by hideBelow as label/value lines (resize below 640px)">
        <Table
          caption="People with a phone-only column"
          mobileLayout="cards"
          columns={[
            { key: 'name', header: 'Name' },
            { key: 'role', header: 'Role', hideBelow: 'md' },
            { key: 'status', header: 'Status', hideBelow: 'lg' },
            { key: 'score', header: 'Score', align: 'right' },
          ]}
          rows={PEOPLE.slice(0, 4)}
          rowKey={(r) => r.id}
        />
      </Block>

      <Block title="Loading, in words">
        <div className="grid gap-4 md:grid-cols-2">
          <Card><Spinner label="Loading your courses" /></Card>
          <Card padding="none"><SkeletonList label="Loading your messages" count={3} avatar /></Card>
          <div className="rounded-lg bg-surface-brand p-6"><Spinner tone="inverse" label="Saving" className="text-fg-inverse" /></div>
        </div>
      </Block>

      <Block title="Danger zone">
        <DangerZone title="Delete this class" description="Students lose access straight away. This cannot be undone." action={{ label: 'Delete class', onClick: () => undefined }} />
      </Block>

      <Block title="Tabs">
        <Tabs
          aria-label="Demo tabs"
          value={tab}
          onChange={setTab}
          items={[
            { value: 'overview', label: 'Overview', content: <p className="text-body text-fg">Overview panel</p> },
            { value: 'members', label: 'Members', content: <p className="text-body text-fg">Members panel</p> },
            { value: 'long', label: 'A very long tab name as Kinyarwanda and French can be' },
            { value: 'a', label: 'Grades' },
            { value: 'b', label: 'Attendance' },
            { value: 'billing', label: 'Billing', disabled: true },
          ]}
        />
      </Block>

      <Block title="Avatar">
        <div className="flex items-center gap-4">
          <Avatar tone="auto" name="Amina Uwase" size="md" />
          <Avatar tone="auto" name="Jean Mugisha" size="md" />
          <Avatar tone="auto" name="Grace Ineza" size="md" />
          <Avatar name="Amina Uwase" size="xs" />
          <Avatar name="Jean Mugisha" size="sm" />
          <Avatar name="Grace Ineza" size="md" />
          <Avatar name="Eric Habimana" size="lg" />
          <AvatarGroup tone="auto" avatars={PEOPLE.slice(0, 7).map((p) => ({ name: p.name }))} max={4} />
        </div>
      </Block>

      <Block title="Card, Badge, Skeleton, EmptyState">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card><Badge tone="brand">Card</Badge><div className="mt-3 space-y-2"><Skeleton className="h-3 w-2/3" /><Skeleton className="h-3 w-1/2" /></div></Card>
          <Card padding="none"><EmptyState icon="inbox" title="Nothing here" description="Empty state example" action={{ label: 'Create', onClick: () => undefined }} /></Card>
        </div>
      </Block>

      <Block title="ErrorState">
        <div className="grid gap-4 md:grid-cols-2">
          <Card padding="none"><ErrorState retry={{ label: 'Try again', onClick: () => undefined }} secondaryAction={{ label: 'Go back', onClick: () => undefined }} detail="GET /api/people 500 Internal Server Error" /></Card>
          <Card padding="none"><ErrorState variant="forbidden" /></Card>
          <Card padding="none"><ErrorState variant="not-found" /></Card>
          <Card padding="none"><ErrorState variant="server" retry={{ label: 'Retry', onClick: () => undefined }} /></Card>
          <Card padding="none"><ErrorState variant="offline" /></Card>
        </div>
      </Block>
      <Round6DataDemo />
    </div>
  );
}

interface Invoice { id: string; name: string; amount: number }
const INVOICES: Invoice[] = [
  { id: 'a', name: 'Term 1 fees', amount: 150000 },
  { id: 'b', name: 'Amafaranga y ishuri y igihembwe cya kabiri hamwe n ibikoresho', amount: 250000 },
];

function Round6DataDemo() {
  return (
    <section className="space-y-6 border-t border-stroke pt-6">
      <h3 className="text-h3 text-fg">0.3.7: vertical Tabs, expandable Table with total row and print-hidden column, router Breadcrumbs</h3>
      <KitTabs
        orientation="vertical"
        aria-label="Settings"
        items={[
          { value: 'p', label: 'Profile', content: 'Profile settings. Use Up and Down arrows on the list.' },
          { value: 'b', label: 'Billing and payments', content: 'Billing settings.' },
          { value: 'n', label: 'Notifications for parents and guardians', content: 'Notification settings.' },
        ]}
      />
      <KitTable
        caption="Invoices"
        columns={[
          { key: 'name', header: 'Invoice' },
          { key: 'amount', header: 'Amount (RWF)', align: 'right', cell: (r: Invoice) => r.amount.toLocaleString('en') },
          { key: 'pay', header: 'Pay', printHidden: true, cell: () => <button className="text-fg-brand underline">Pay</button> },
        ]}
        rows={INVOICES}
        rowKey={(r: Invoice) => r.id}
        renderExpanded={(r: Invoice) => <p>Lines for {r.name}: tuition, books, transport.</p>}
        footer={{ name: 'Total', amount: INVOICES.reduce((n, r) => n + r.amount, 0).toLocaleString('en') }}
      />
      <KitBreadcrumbs
        linkAs={(props: React.ComponentProps<'a'> & { to: string }) => <a {...props} href={props.to} data-router="true" />}
        items={[{ label: 'Home', href: '#' }, { label: 'Classes', href: '#c' }, { label: 'Maths' }]}
      />
    </section>
  );
}
