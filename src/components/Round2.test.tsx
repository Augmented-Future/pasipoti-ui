import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Radio, RadioGroup } from './Radio';
import { Chip } from './Chip';
import { FileUpload } from './FileUpload';
import { Button } from './Button';
import { PasswordInput } from './PasswordInput';
import { Input } from './Input';

afterEach(cleanup);

describe('Radio card variant', () => {
  it('makes the whole card the target and marks the selected card clearly', () => {
    render(
      <RadioGroup label="Plan" value="b" onChange={() => {}}>
        <Radio value="a" label="Basic" variant="card" />
        <Radio value="b" label="Standard" description="Best for schools" variant="card" />
      </RadioGroup>,
    );
    const label = screen.getByText('Standard').closest('label')!;
    expect(label.className).toContain('rounded-lg');
    expect(label.className).toContain('has-[:checked]:border-action-primary');
    expect(label.className).toContain('p-4');
  });
});

describe('Chip count', () => {
  it('shows a number in tabular figures', () => {
    render(<Chip count={12}>Unread</Chip>);
    const n = screen.getByText('12');
    expect(n.className).toContain('tabular-nums');
  });
});

describe('FileUpload capture', () => {
  it('opens the camera on phones when asked', () => {
    render(<FileUpload accept="image/*" capture="environment" files={[]} onFilesSelected={() => {}} />);
    expect(screen.getByTestId('file-upload-input')).toHaveAttribute('capture', 'environment');
  });
});

describe('Button accent colour', () => {
  it('uses the tenant colour on primary with a readable label', () => {
    render(<Button accentColor="#ffd200">Join</Button>);
    const b = screen.getByRole('button', { name: 'Join' });
    expect(b.style.backgroundColor).not.toBe('');
    expect(b.style.color).toContain('--pds-text-on-accent');
  });
  it('uses a light label on a dark tenant colour', () => {
    render(<Button accentColor="#102040">Join</Button>);
    expect(screen.getByRole('button', { name: 'Join' }).style.color).toContain('--pds-text-inverse');
  });
  it('is ignored for other variants', () => {
    render(<Button variant="secondary" accentColor="#ffd200">Join</Button>);
    expect(screen.getByRole('button', { name: 'Join' }).style.backgroundColor).toBe('');
  });
});

describe('PasswordInput', () => {
  it('shows and hides the password with a named toggle', () => {
    render(<PasswordInput label="Password" />);
    const field = screen.getByLabelText('Password') as HTMLInputElement;
    expect(field.type).toBe('password');
    const toggle = screen.getByRole('button', { name: 'Show password' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(toggle);
    expect(field.type).toBe('text');
    expect(screen.getByRole('button', { name: 'Hide password' })).toHaveAttribute('aria-pressed', 'true');
  });
  it('accepts translated labels', () => {
    render(<PasswordInput label="Ijambo ry'ibanga" showLabel="Erekana ijambo ry'ibanga" />);
    expect(screen.getByRole('button', { name: "Erekana ijambo ry'ibanga" })).toBeInTheDocument();
  });
});

describe('Input trailingSlot', () => {
  it('reserves room for the control so text never runs under it', () => {
    render(<Input aria-label="x" trailingSlot={<button type="button">go</button>} />);
    expect(screen.getByLabelText('x').className).toContain('pr-12');
  });
});
