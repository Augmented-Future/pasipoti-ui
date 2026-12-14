import React from 'react';

export interface PerforationProps {
  /**
   * Class for the notch colour: it must match whatever sits BEHIND the card (the page), so the
   * notches read as holes punched through the paper. Default `bg-surface`.
   */
  notchClassName?: string;
  className?: string;
}

/*
 * Perforation: the tear line of a ticket, receipt or certificate stub. Dotted line with a
 * half-circle notch punched out at each edge. Use between the main body of a record and its stub
 * (amount, reference, date). Decorative: aria-hidden.
 */
export const Perforation: React.FC<PerforationProps> = ({ notchClassName = 'bg-surface', className = '' }) => (
  <div aria-hidden="true" className={`relative h-5 ${className}`.trim()}>
    <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 border-t-2 border-dotted border-fg-subtle/60" />
    <span className={`absolute -left-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-pill border-2 border-fg-subtle/40 ${notchClassName}`} />
    <span className={`absolute -right-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-pill border-2 border-fg-subtle/40 ${notchClassName}`} />
  </div>
);

Perforation.displayName = 'PasipotiPerforation';
