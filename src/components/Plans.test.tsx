import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PlanCompare, PlanShowcase, PlanSteps, type PlanOffer } from './Plans';

const offer = (id: string, name: string): PlanOffer => ({ id, name, line: `${name} line`, price: '2,800 RWF', period: 'a month', gains: [{ text: `${name} gain`, instead: 'Free has 3' }], action: `Try ${name} free for 7 days` });
const offers = [offer('plus', 'Plus'), offer('max', 'Max'), offer('family', 'Family')];

describe('Plans', () => {
  it('puts the recommended plan first, says so in words and gives the reason', () => {
    render(<PlanShowcase offers={offers} recommended="max" recommendedLabel="We recommend" reason="No daily limit." onChoose={() => undefined} />);
    expect(screen.getAllByRole('article').map((a) => a.getAttribute('data-plan'))).toEqual(['max', 'plus', 'family']);
    const pass = screen.getByRole('article', { name: 'We recommend: Max' });
    expect(within(pass).getByText('No daily limit.')).toBeTruthy();
    expect(within(pass).getByText('Free has 3')).toBeTruthy();
  });

  it('tells which plan was pressed, with real buttons in the order of the screen', () => {
    const onChoose = vi.fn();
    render(<PlanShowcase offers={offers} recommendedLabel="We recommend" chosen="max" onChoose={onChoose} />);
    fireEvent.click(screen.getAllByRole('button')[0]);
    expect(onChoose).toHaveBeenCalledWith('plus');
    expect(screen.getByRole('button', { name: 'Try Max free for 7 days' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('an unknown recommendation falls back to the first plan, and no plans show nothing', () => {
    const { container, rerender } = render(<PlanShowcase offers={offers} recommended="gone" recommendedLabel="We recommend" onChoose={() => undefined} />);
    expect(screen.getByRole('article', { name: 'We recommend: Plus' })).toBeTruthy();
    rerender(<PlanShowcase offers={[]} recommendedLabel="We recommend" onChoose={() => undefined} />);
    expect(container.textContent).toBe('');
  });

  it('the steps are an ordered list and the table keeps its roles', () => {
    render(<><PlanSteps title="How it goes" steps={[{ when: 'Today', title: 'Opens' }, { when: 'Day 7', title: 'Ends' }]} /><PlanCompare defaultOpen title="Compare everything" columns={[{ id: 'a', name: 'A', price: 'Free' }]} rows={[{ key: 'r', label: 'Practice', values: [{ text: '3', has: true }] }]} /></>);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(within(screen.getByRole('table', { name: 'Compare everything' })).getByRole('rowheader', { name: 'Practice' })).toBeTruthy();
  });
});
