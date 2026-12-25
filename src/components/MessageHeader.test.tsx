import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MessageHeader } from './MessageHeader';

describe('MessageHeader', () => {
  it('shows sender, address, date and actions once each and passes the row click through', () => {
    const onClick = vi.fn();
    render(
      <MessageHeader avatar={<i />} sender="Aline Uwase" address="aline@example.rw" date="25 Dec" actions={<button>Reply</button>} onClick={onClick} />,
    );
    expect(screen.getAllByText('25 Dec')).toHaveLength(1);
    expect(screen.getByText('aline@example.rw')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Reply' })).toBeTruthy();
    fireEvent.click(screen.getByText('Aline Uwase'));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
