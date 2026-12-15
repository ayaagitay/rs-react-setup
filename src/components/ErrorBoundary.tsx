import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  onClear: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  // React calls this after a crash, so the error can be logged.
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Saved list crashed:', error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  handleClear = () => {
    this.props.onClear();
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert">
          <h3>Your saved locations could not be shown.</h3>
          <p>Try again. If that does not help, clear your saved locations.</p>
          <button type="button" onClick={this.handleRetry}>
            Try again
          </button>
          <button type="button" onClick={this.handleClear}>
            Clear saved locations
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
