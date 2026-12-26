import * as React from 'react';
import { ErrorState } from './ErrorState';

export interface ErrorBoundaryProps {
  children?: React.ReactNode;
  title?: string;
  message?: string;
  retryLabel?: string;
  /** For the app's own error reporting. */
  onError?: (error: Error) => void;
}

/** Wrap the app (or a page) in this, so one render error shows a way forward instead of a blank screen. */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    this.props.onError?.(error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const { title, message, retryLabel = 'Reload the page' } = this.props;
    return (
      <ErrorState
        title={title ?? 'This page did not load'}
        message={message ?? 'Reload the page to try again.'}
        retry={{ label: retryLabel, onClick: () => window.location.reload() }}
      />
    );
  }
}
