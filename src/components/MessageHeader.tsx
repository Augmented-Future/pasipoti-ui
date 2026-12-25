import * as React from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export interface MessageHeaderProps extends HTMLAttributes<HTMLDivElement> {
  avatar: ReactNode;
  /** The sender's name. It is never squeezed out by the date or the actions. */
  sender: ReactNode;
  /** The sender's address, shown beside the name or under it when space is short. */
  address?: ReactNode;
  /** Unsubscribe, tracker notice and similar. */
  badges?: ReactNode;
  recipients?: ReactNode;
  date: ReactNode;
  actions?: ReactNode;
}

/**
 * Who sent a message, to whom and when. It adapts to the width of its own box (not the screen), so a
 * narrow reading pane behaves like a phone: the date moves under the name instead of crushing it.
 */
export function MessageHeader({ avatar, sender, address, badges, recipients, date, actions, className = '', ...rest }: MessageHeaderProps) {
  return (
    <div {...rest} className={`@container ${className}`}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 @xl:grid-cols-[auto_minmax(0,1fr)_auto_auto]">
        <div className="col-start-1 row-start-1 row-span-2">{avatar}</div>
        <div className="col-start-2 row-start-1 min-w-0">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
            <span className="min-w-0 max-w-full break-words text-small font-semibold text-fg">{sender}</span>
            {address && <span className="max-w-full truncate text-caption text-fg-subtle">{address}</span>}
            {badges}
          </div>
          {recipients && <div className="min-w-0">{recipients}</div>}
        </div>
        <div className="col-start-2 row-start-2 text-caption text-fg-subtle tabular-nums @xl:col-start-3 @xl:row-start-1 @xl:self-center">
          {date}
        </div>
        {actions && <div className="col-start-3 row-start-1 flex items-center gap-1 @xl:col-start-4">{actions}</div>}
      </div>
    </div>
  );
}
