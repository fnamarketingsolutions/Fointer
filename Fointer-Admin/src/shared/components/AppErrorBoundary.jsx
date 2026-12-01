import { Component } from 'react';

/**
 * Catches render / lazy-import failures that would otherwise blank #root.
 * Refresh usually recovers after a bad chunk or transient crash.
 */
export default class AppErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[AppErrorBoundary]', error, info?.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="min-h-dvh flex items-center justify-center bg-fo-bg text-fo-text px-4">
        <div className="w-full max-w-md rounded-2xl border border-fo-border bg-fo-surface p-6 space-y-3 text-center">
          <h1 className="text-lg font-semibold">Something went wrong</h1>
          <p className="text-sm text-fo-subtle">
            The page failed to load. Refresh usually fixes this.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-fo-accent px-4 text-sm font-semibold text-black"
          >
            Refresh page
          </button>
        </div>
      </div>
    );
  }
}
