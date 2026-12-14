import React from 'react';
import { focusRing } from './focusRing';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'ghost-danger' | 'danger' | 'accent' | 'link' | 'inverse';
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    Pick<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'target' | 'rel' | 'download' | 'hrefLang'> {
  /**
   * `link` is an inline text action: brand colour, always underlined so it is obviously a link, no fixed height.
   * `ghost-danger` is a quiet destructive action ("Remove"): red text, transparent, a red tint on hover.
   * `inverse` is for buttons that sit on a navy/black surface or on media: a light fill with dark text and a light focus ring.
   */
  variant?: ButtonVariant;
  /**
   * `icon` is a square icon-only button (40px, 44px on touch). It has no visible text, so it MUST
   * carry `aria-label` (or `aria-labelledby` / `title`); a warning is logged in development when it does not.
   */
  size?: ButtonSize;
  isLoading?: boolean;
  /**
   * A school/club brand colour (any CSS colour, e.g. from tenant settings). On `primary` it is the fill and the label colour is
   * chosen for contrast automatically; on `secondary` it is the border and the label colour. `accentTextColor` overrides the label
   * colour. Ignored for other variants.
   */
  accentColor?: string;
  accentTextColor?: string;
  /** `start` left-aligns the label (full-width list-style buttons). Default `center`. */
  align?: 'center' | 'start';
  /** Stretch to the width of its container (stacked actions on a phone). */
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
  /**
   * Render the single child element (a router `<Link>`, an `<a>`) with the Button classes instead of a
   * `<button>`. The child keeps its own props (to, href, onClick); icons and the loading spinner are
   * placed inside it. It stays a link for assistive technology: no role="button" is added.
   */
  asChild?: boolean;
  /** Render another element or component (e.g. `as="span"`) with the Button classes. `href` alone renders an `<a>`. */
  as?: React.ElementType;
}

/*
 * Unified from three near-identical per-app implementations
 * (pasipoti-creators, pasipoti-tutor-web, coucouLearnUsersWebFront) that
 * had converged independently on the same variant/size taxonomy — this is
 * that taxonomy, now the single source instead of three copies.
 *
 * No font-size on the base class. `text-sm` there used to silently beat
 * the size classes (same specificity, Tailwind's own ordering picked the
 * winner) so `size="lg"` rendered 14px text in a 48px button — every size
 * sets its own type below instead.
 *
 * Heights are MINIMUMS (`min-h-*` + vertical padding that adds up to the same number on one
 * line). A Kinyarwanda or French label that runs 30% longer wraps to a second line and the
 * button grows, instead of clipping or overflowing a fixed 40px box.
 */
const baseNoFocus = `relative inline-flex max-w-full items-center justify-center gap-2 text-center font-medium transition-colors duration-150 ease-out active:translate-y-px motion-reduce:active:translate-y-0 motion-reduce:transition-none disabled:cursor-not-allowed disabled:active:translate-y-0`;
const baseClasses = `${baseNoFocus} ${focusRing}`;
/* On a dark surface the navy ring would vanish: the ring is light and sits flush (no offset gap in the surface colour). */
const inverseFocusRing = 'focus-visible:outline-none! focus-visible:ring-2 focus-visible:ring-fg-inverse focus-visible:ring-offset-0';

/* The link variant is text in a sentence: it stays an inline element and keeps the line height of its paragraph. */
const linkBaseClasses = `relative inline max-w-full cursor-pointer font-medium underline decoration-current/70 decoration-1 underline-offset-4 transition-[color,text-decoration-color] duration-150 ease-out motion-reduce:transition-none disabled:cursor-not-allowed pointer-coarse:after:absolute pointer-coarse:after:-inset-y-3 pointer-coarse:after:inset-x-0 pointer-coarse:after:content-[''] ${focusRing}`;

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-action-primary text-action-on-primary hover:bg-action-primary-hover active:bg-action-primary-press rounded-md disabled:bg-surface-neutral disabled:text-fg-disabled',
  secondary:
    'bg-transparent border border-stroke-brand text-fg-brand hover:bg-surface-selected-subtle active:bg-surface-selected rounded-md disabled:border-stroke disabled:text-fg-disabled disabled:hover:bg-transparent',
  'ghost-danger':
    'bg-transparent text-fg-danger hover:bg-surface-danger-subtle active:bg-surface-danger-subtle rounded-md disabled:text-fg-disabled disabled:hover:bg-transparent',
  ghost: 'bg-transparent text-fg hover:bg-surface-neutral active:bg-surface-neutral-press rounded-md disabled:text-fg-disabled disabled:hover:bg-transparent',
  danger:
    'bg-action-danger text-action-on-danger hover:bg-action-danger-hover active:bg-action-danger-hover rounded-md disabled:bg-surface-neutral disabled:text-fg-disabled',
  accent:
    'bg-action-accent text-action-on-accent hover:bg-action-accent-hover active:bg-action-accent-press rounded-md disabled:bg-surface-neutral disabled:text-fg-disabled',
  link: 'bg-transparent text-fg-brand rounded-sm hover:decoration-2 hover:decoration-current active:text-link-hover disabled:text-fg-disabled disabled:no-underline',
  inverse:
    'bg-fg-inverse text-fg-brand hover:bg-fg-inverse/90 active:bg-fg-inverse/80 rounded-md disabled:bg-fg-inverse/30 disabled:text-fg-inverse/70',
};

/*
 * Anchors cannot be `disabled`, so a disabled or loading link is `aria-disabled` and gets the same muted look.
 * Written out in full (not derived from the strings above) so Tailwind sees every class name.
 */
const ariaDisabledClasses: Record<ButtonVariant, string> = {
  primary: 'aria-disabled:cursor-not-allowed aria-disabled:bg-surface-neutral aria-disabled:text-fg-disabled aria-disabled:active:translate-y-0',
  secondary:
    'aria-disabled:cursor-not-allowed aria-disabled:border-stroke aria-disabled:text-fg-disabled aria-disabled:hover:bg-transparent aria-disabled:active:translate-y-0',
  ghost: 'aria-disabled:cursor-not-allowed aria-disabled:text-fg-disabled aria-disabled:hover:bg-transparent aria-disabled:active:translate-y-0',
  'ghost-danger': 'aria-disabled:cursor-not-allowed aria-disabled:text-fg-disabled aria-disabled:hover:bg-transparent aria-disabled:active:translate-y-0',
  danger: 'aria-disabled:cursor-not-allowed aria-disabled:bg-surface-neutral aria-disabled:text-fg-disabled aria-disabled:active:translate-y-0',
  accent: 'aria-disabled:cursor-not-allowed aria-disabled:bg-surface-neutral aria-disabled:text-fg-disabled aria-disabled:active:translate-y-0',
  link: 'aria-disabled:cursor-not-allowed aria-disabled:text-fg-disabled aria-disabled:no-underline',
  inverse: 'aria-disabled:cursor-not-allowed aria-disabled:bg-fg-inverse/30 aria-disabled:text-fg-inverse/70 aria-disabled:active:translate-y-0',
};

/*
 * `lg` is the hero-CTA size the design system carves out an exception for:
 * 48px tall, 16px text. Weight stays `font-medium` like every other size
 * (design-system decision 1: Primer and Fluent also keep one weight per button
 * family; only the type size grows).
 * Each row: min-height = line height (20px, 24px for lg) + both paddings.
 */
const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-8 py-1.5 pointer-coarse:min-h-10 pointer-coarse:py-2.5 px-3 text-sm leading-5',
  md: 'min-h-10 py-2.5 pointer-coarse:min-h-12 pointer-coarse:py-3.5 px-4 text-sm leading-5',
  lg: 'min-h-12 py-3 px-6 text-base leading-6',
  icon: 'h-10 w-10 pointer-coarse:h-11 pointer-coarse:w-11 p-0 shrink-0',
  // Compact icon button for dense rows: 28px visible, 44px tap area (the ::after reaches 8px past each edge).
  'icon-sm': "relative h-7 w-7 p-0 shrink-0 after:absolute after:-inset-2 after:content-['']",
};

const linkSizeClasses: Record<Exclude<ButtonSize, 'icon' | 'icon-sm'>, string> = {
  sm: 'text-sm',
  md: 'text-sm',
  lg: 'text-base',
};

/** Same 16px box the leading icon would use, so loading never changes the button's width. */
const Spinner16 = ({ className = '', small = false }: { className?: string; small?: boolean }) => (
  <svg
    className={`animate-spin ${small ? 'h-3.5 w-3.5' : 'h-4 w-4'} shrink-0 motion-reduce:animate-none ${className}`.trim()}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
    data-testid="button-spinner"
  >
    <circle className="opacity-30" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-100" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
  </svg>
);

function assignRef<T>(ref: React.ForwardedRef<T> | React.Ref<T> | undefined, node: T | null) {
  if (typeof ref === 'function') ref(node);
  else if (ref) (ref as React.MutableRefObject<T | null>).current = node;
}

/** Dark or light label for a given background (hex only; anything else gets the light label). */
function readableOn(color: string): string {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return 'var(--pds-text-inverse)';
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? 'var(--pds-text-on-accent)' : 'var(--pds-text-inverse)';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      accentColor,
      accentTextColor,
      align = 'center',
      fullWidth = false,
      leftIcon,
      rightIcon,
      className = '',
      children,
      disabled,
      asChild = false,
      as,
      href,
      ...props
    },
    ref,
  ) => {
    if (accentColor && variant === 'primary') {
      props.style = { backgroundColor: accentColor, color: accentTextColor ?? readableOn(accentColor), ...props.style };
    } else if (accentColor && variant === 'secondary') {
      props.style = { borderColor: accentColor, color: accentTextColor ?? accentColor, ...props.style };
    }
    const isLink = variant === 'link';
    const isIcon = (size === 'icon' || size === 'icon-sm') && !isLink;
    const asElement = asChild
      ? null
      : (as ?? (href !== undefined ? 'a' : null));
    const child = asChild && React.isValidElement(children) ? (children as React.ReactElement<Record<string, any>>) : null; // eslint-disable-line @typescript-eslint/no-explicit-any
    // Anything that is not a native <button> uses aria-disabled instead of the disabled attribute.
    const nonNative = !!child || !!asElement;
    const inert = disabled || isLoading;
    const label = children && !child ? children : child?.props.children;

    if (
      isIcon &&
      process.env.NODE_ENV !== 'production' &&
      !props['aria-label'] &&
      !props['aria-labelledby'] &&
      !props.title &&
      !child?.props['aria-label'] &&
      !child?.props['aria-labelledby']
    ) {
      // eslint-disable-next-line no-console
      console.warn('Button size="icon" needs an aria-label: an icon alone has no name for screen readers.');
    }

    const classes = [
      isLink ? linkBaseClasses : variant === 'inverse' ? `${baseNoFocus} ${inverseFocusRing}` : baseClasses,
      variantClasses[variant],
      align === 'start' && !isLink && !isIcon ? 'justify-start! text-left!' : '',
      nonNative ? ariaDisabledClasses[variant] : '',
      isLink ? linkSizeClasses[size === 'icon' || size === 'icon-sm' ? 'md' : size] : sizeClasses[size],
      fullWidth ? 'w-full' : '',
      className,
      child?.props.className ?? '',
    ]
      .filter(Boolean)
      .join(' ');

    /*
     * Loading keeps the colour, the label and the width. The spinner takes the place of the
     * leading icon (or the trailing one); with no icon it sits in the left padding while the label
     * shifts right by half its footprint, so nothing around the button moves.
     */
    let content: React.ReactNode;
    if (isLoading) {
      if (isIcon) {
        content = <Spinner16 />;
      } else if (leftIcon) {
        content = (
          <>
            <Spinner16 />
            {label}
            {rightIcon && <span className="shrink-0">{rightIcon}</span>}
          </>
        );
      } else if (rightIcon) {
        content = (
          <>
            {label}
            <Spinner16 />
          </>
        );
      } else {
        content = (
          <>
            <Spinner16
              small={size === 'sm'}
              className={`absolute top-1/2 -translate-y-1/2 ${size === 'sm' ? 'left-1' : size === 'lg' ? 'left-3' : 'left-1.5'}`}
            />
            <span className={`relative ${size === 'sm' ? 'translate-x-2.5' : 'translate-x-3'}`}>{label}</span>
          </>
        );
      }
    } else {
      content = (
        <>
          {leftIcon && !isIcon && <span className="shrink-0">{leftIcon}</span>}
          {label}
          {rightIcon && !isIcon && <span className="shrink-0">{rightIcon}</span>}
        </>
      );
    }

    const finalClass = `${classes} ${isLoading ? 'cursor-progress' : ''}`.trim();

    if (!nonNative) {
      return (
        <button
          ref={ref}
          className={finalClass}
          disabled={disabled}
          aria-busy={isLoading || undefined}
          {...props}
          onClick={isLoading ? (e) => e.preventDefault() : props.onClick}
        >
          {content}
        </button>
      );
    }

    // Link / custom element: no disabled attribute exists, so block activation and say so to assistive technology.
    const { onClick, onKeyDown, ...rest } = props;
    const shared = {
      ...rest,
      'aria-busy': isLoading || undefined,
      'aria-disabled': inert || undefined,
      tabIndex: inert ? -1 : rest.tabIndex,
      onClick: (e: React.MouseEvent<HTMLElement>) => {
        if (inert) {
          e.preventDefault();
          return;
        }
        (child?.props.onClick as ((ev: React.MouseEvent<HTMLElement>) => void) | undefined)?.(e);
        (onClick as unknown as ((ev: React.MouseEvent<HTMLElement>) => void) | undefined)?.(e);
      },
      onKeyDown,
      className: finalClass,
    };

    if (child) {
      const childRef = (child as unknown as { ref?: React.Ref<HTMLElement> }).ref;
      const { onClick: _childClick, ...childProps } = child.props; // eslint-disable-line @typescript-eslint/no-unused-vars
      return React.cloneElement(
        child,
        {
          ...childProps,
          ...shared,
          ...(inert ? { href: undefined } : {}),
          ref: (node: HTMLElement | null) => {
            assignRef(ref as React.Ref<HTMLElement>, node);
            assignRef(childRef, node);
          },
        } as Record<string, unknown>,
        content,
      );
    }

    const Tag = asElement as React.ElementType;
    return (
      <Tag ref={ref} {...shared} {...(href !== undefined && !inert ? { href } : {})}>
        {content}
      </Tag>
    );
  },
);

Button.displayName = 'Button';
