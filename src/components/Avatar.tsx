import * as React from 'react';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type AvatarShape = 'circle' | 'square';

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Person or entity name; used for initials and as the accessible name. */
  name: string;
  src?: string;
  size?: AvatarSize;
  /**
   * `auto`: a colour from the Pasipoti palette picked from the name, so the same person is the
   * same colour on every screen and in every app. `brand` (default): the single navy-tint style.
   */
  tone?: 'brand' | 'auto';
  /** `circle` (default, people) or `square` (rounded square: organisations, schools, logos). */
  shape?: AvatarShape;
  /** Where a photo that is cropped to the box stays anchored: a CSS `object-position`, e.g. "top" (faces) or "50% 20%". Default centre. */
  objectPosition?: string;
}

/* Every pair is at least 4.5:1 for the initials. Same name, same colour, everywhere. */
export const AVATAR_TONES = [
  'bg-surface-brand text-fg-inverse',
  'bg-dim-community text-fg-inverse',
  'bg-dim-work text-fg-inverse',
  'bg-dim-everyday text-fg-inverse',
  'bg-dim-travel text-fg-inverse',
  'bg-surface-success text-fg-inverse',
  'bg-action-accent text-fg-on-accent',
] as const;

/** Deterministic palette index for a name (case and spacing insensitive). */
export function avatarToneIndex(name: string): number {
  const s = name.trim().toLowerCase().replace(/\s+/g, ' ');
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % AVATAR_TONES.length;
}

const sizeClasses: Record<AvatarSize, string> = {
  xs: 'h-6 w-6 text-2xs',
  sm: 'h-8 w-8 text-caption',
  md: 'h-10 w-10 text-small',
  lg: 'h-14 w-14 text-h4',
  xl: 'h-20 w-20 text-h3',
  '2xl': 'h-32 w-32 text-h2',
};

export function initialsOf(name: string): string {
  // "Jean (Pasipoti)" is JP, not "J(": each word counts from its first letter or digit.
  const parts = name.split(/\s+/).map((p) => p.match(/[\p{L}\p{N}]/u)?.[0] ?? '').filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0];
  const last = parts.length > 1 ? parts[parts.length - 1] : '';
  return (first + last).toUpperCase();
}

export const Avatar: React.FC<AvatarProps> = ({ name, src, size = 'md', tone = 'brand', shape = 'circle', objectPosition, className = '', ...props }) => {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [src]);
  const classes = [
    `inline-flex shrink-0 items-center justify-center overflow-hidden font-medium select-none ${shape === 'square' ? (size === 'xs' || size === 'sm' ? 'rounded-sm' : size === '2xl' || size === 'xl' ? 'rounded-xl' : 'rounded-md') : 'rounded-pill'}`,
    tone === 'auto' ? AVATAR_TONES[avatarToneIndex(name)] : 'bg-surface-selected-subtle text-fg-brand',
    sizeClasses[size],
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <span role="img" aria-label={name} className={classes} {...props}>
      {src && !failed ? (
        <img src={src} alt="" className="h-full w-full object-cover" style={objectPosition ? { objectPosition } : undefined} onError={() => setFailed(true)} />
      ) : (
        <span aria-hidden="true">{initialsOf(name)}</span>
      )}
    </span>
  );
};
Avatar.displayName = 'PasipotiAvatar';

export interface AvatarGroupItem {
  name: string;
  src?: string;
  tone?: 'brand' | 'auto';
  shape?: AvatarShape;
  objectPosition?: string;
}

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  avatars: AvatarGroupItem[];
  /** Max avatars shown before the "+N" overflow bubble. */
  max?: number;
  size?: AvatarSize;
  /** Applied to avatars that do not set their own tone. */
  tone?: 'brand' | 'auto';
}

export const AvatarGroup: React.FC<AvatarGroupProps> = ({ avatars, max = 4, size = 'sm', tone, className = '', ...props }) => {
  const shown = avatars.slice(0, max);
  const extra = avatars.length - shown.length;
  return (
    <div role="group" className={['flex items-center', className].filter(Boolean).join(' ')} {...props}>
      {shown.map((a, i) => (
        <Avatar
          key={`${a.name}-${i}`}
          tone={tone}
          {...a}
          size={size}
          className={`ring-2 ring-surface-raised ${i > 0 ? '-ml-2' : ''}`}
        />
      ))}
      {extra > 0 && (
        <span
          role="img"
          aria-label={`${extra} more`}
          className={`-ml-2 inline-flex items-center justify-center rounded-pill bg-surface-neutral text-fg font-medium tabular-nums ring-2 ring-surface-raised ${sizeClasses[size]}`}
        >
          +{extra}
        </span>
      )}
    </div>
  );
};
AvatarGroup.displayName = 'PasipotiAvatarGroup';
