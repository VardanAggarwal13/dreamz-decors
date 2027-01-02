import { Component } from 'react';
import { Button } from '@/components/ui/Button';

/*
 * Without this, one page that fails to download or crashes leaves the whole site
 * blank. The message clears when the visitor moves to another address.
 */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="flex min-h-[60vh] flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
        <h1 className="font-display text-2xl text-ink">This page could not load</h1>
        <p className="max-w-sm text-sm text-ink-soft">Check your connection, then reload the page.</p>
        {/* A reload, not a retry: a failed page download stays failed until then. */}
        <Button type="button" variant="primary" className="mt-2" onClick={() => window.location.reload()}>
          Reload page
        </Button>
      </div>
    );
  }
}
