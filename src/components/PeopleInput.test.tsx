import React, { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PeopleInput, isOutside, parsePerson } from './PeopleInput';

afterEach(cleanup);

function Harness({ initial = [] as string[] }) {
  const [to, setTo] = useState(initial);
  const [cc, setCc] = useState<string[]>([]);
  return (
    <>
      <PeopleInput aria-label="To" value={to} onChange={setTo} ownDomain="pasipoti.com" moveTargets={[{ label: 'Move to Cc', onMove: (v) => setCc((c) => [...c, v]) }]} />
      <output data-testid="out">{JSON.stringify({ to, cc })}</output>
    </>
  );
}
const out = () => JSON.parse(screen.getByTestId('out').textContent!);

describe('PeopleInput', () => {
  it('reads "Name <address>" and knows who is outside', () => {
    expect(parsePerson('Aline Uwase <aline@rckv.rw>')).toEqual({ name: 'Aline Uwase', address: 'aline@rckv.rw' });
    expect(isOutside('a@rckv.rw', 'pasipoti.com')).toBe(true);
    expect(isOutside('a@mail.pasipoti.com', 'pasipoti.com')).toBe(false);
    expect(isOutside('a@rckv.rw')).toBe(false);
  });

  it('says in words how many people are outside', () => {
    render(<Harness initial={['Jean <jean@pasipoti.com>', 'Aline <aline@rckv.rw>']} />);
    expect(screen.getByText('1 person is outside pasipoti.com')).toBeTruthy();
  });

  it('opens a card with the address and moves the person to Cc', () => {
    render(<Harness initial={['Aline <aline@rckv.rw>']} />);
    fireEvent.click(screen.getByRole('button', { name: /^Aline/ }));
    expect(screen.getByRole('dialog', { name: 'Aline' }).textContent).toContain('aline@rckv.rw');
    fireEvent.click(screen.getByRole('button', { name: 'Move to Cc' }));
    expect(out()).toEqual({ to: [], cc: ['Aline <aline@rckv.rw>'] });
  });

  it('removes with the x button and with Delete on the person', () => {
    render(<Harness initial={['a@x.com', 'b@x.com']} />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove a@x.com' }));
    fireEvent.keyDown(screen.getByRole('button', { name: /^b@x.com/ }), { key: 'Delete' });
    expect(out().to).toEqual([]);
  });
});
