import React from 'react';
import { Stamp, type StampSize } from './Stamp';

export interface SuccessStateProps {
  /** What happened, said plainly: "You're enrolled in Mathematics S3". */
  title: string;
  /** What happens next, or what they can do now. */
  description?: string;
  /** One word on the stamp: "Enrolled", "Paid", "Submitted". */
  stampLabel: string;
  /** Under the tick on the stamp, usually the date. */
  stampCaption?: string;
  stampSize?: StampSize;
  /** Text on the stamp's upper arc. Default "Pasipoti" (the Stamp default). */
  stampBrand?: string;
  /** Primary and secondary actions (pass your Button elements). */
  actions?: React.ReactNode;
  className?: string;
}

/*
 * SuccessState: the finished-something screen. A stamp lands, then the words. Announced to
 * screen readers as a status so the outcome is heard, not only seen.
 */
export const SuccessState: React.FC<SuccessStateProps> = ({
  title,
  description,
  stampLabel,
  stampCaption,
  stampSize = 'lg',
  stampBrand,
  actions,
  className = '',
}) => (
  <div role="status" className={`flex flex-col items-center text-center px-4 py-12 ${className}`.trim()}>
    <Stamp label={stampLabel} caption={stampCaption} size={stampSize} brand={stampBrand} />
    <h2 className="text-h3 text-fg mt-6 max-w-md text-balance">{title}</h2>
    {description && <p className="text-body text-fg-subtle mt-2 max-w-md text-pretty">{description}</p>}
    {actions && <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{actions}</div>}
  </div>
);

SuccessState.displayName = 'PasipotiSuccessState';
