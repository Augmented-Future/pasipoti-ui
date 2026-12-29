export { Button } from './components/Button';
export type { ButtonProps } from './components/Button';

export { ErrorBoundary } from './components/ErrorBoundary';
export type { ErrorBoundaryProps } from './components/ErrorBoundary';
export { Card } from './components/Card';
export type { CardProps } from './components/Card';

export { Badge } from './components/Badge';
export type { BadgeProps, BadgeSize } from './components/Badge';

export { Input } from './components/Input';
export type { InputProps } from './components/Input';

export { SearchInput } from './components/SearchInput';
export type { SearchInputProps } from './components/SearchInput';

export { focusRing, fieldFocus, fieldFocusError } from './components/focusRing';

export { Modal } from './components/Modal';
export type { ModalProps, ModalSize } from './components/Modal';

export { Spinner } from './components/Spinner';
export type { SpinnerProps, SpinnerSize } from './components/Spinner';

export { Select } from './components/Select';
export type { SelectProps, SelectOption, SelectTone } from './components/Select';

export { EmptyState } from './components/EmptyState';
export type { EmptyStateProps, EmptyStateAction } from './components/EmptyState';

export { Alert } from './components/Alert';
export type { AlertProps, AlertVariant } from './components/Alert';

export {
  Band,
  Frame,
  Display,
  displaySize,
  Lede,
  Eyebrow,
  QuarterDisc,
  Marker,
  Arrow,
  ActionLink,
  actionLinkClass,
  ActionLabel,
} from './components/Editorial';
export type { BandTone, DiscCorner } from './components/Editorial';

export { Skeleton, SkeletonRow, SkeletonList } from './components/Skeleton';
export type { SkeletonProps, SkeletonRowProps, SkeletonListProps } from './components/Skeleton';

export { TopNav, TopNavItem, topNavItemClass, topNavActiveBarClass } from './components/TopNav';
export type { TopNavProps, TopNavItemProps } from './components/TopNav';

export { AppHeader, isAppHeaderGroup, isAppHeaderLinkActive } from './components/AppHeader';
export type {
  AppHeaderProps,
  AppHeaderEntry,
  AppHeaderLink,
  AppHeaderGroup,
} from './components/AppHeader';

// --- grouped barrels (each owned by one workstream) ---
export * from './groups/forms';
export * from './groups/overlays';
export * from './groups/data';
export * from './groups/menus';
export * from './groups/inputs';
export * from './groups/pickers';
export * from './groups/signature';
export * from './groups/backlog';
export * from './groups/documents';
export * from './icons';

export { PlanShowcase, PlanSteps, PlanCompare } from './components/Plans';
export type { PlanShowcaseProps, PlanOffer, PlanGain, PlanStep, PlanCompareProps, PlanCompareRow } from './components/Plans';
