import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppHeader } from './AppHeader';

/* An extension's `.hidden { display: none !important }` must not be able to remove the desktop header. */
describe('AppHeader and injected .hidden rules', () => {
  it('uses no bare `hidden` class anywhere in the header', () => {
    const { container } = render(
      <AppHeader
        product="creators"
        nav={[{ to: '/a', label: 'A' }]}
        partnerNav={[{ to: '/p', label: 'P' }]}
        navExtra={<span>x</span>}
        center={<input aria-label="s" />}
      />,
    );
    expect(Array.from(container.querySelectorAll('.hidden')).map((el) => el.outerHTML.slice(0, 80))).toEqual([]);
  });
});
