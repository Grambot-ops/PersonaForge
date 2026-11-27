import React from "react";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error("Application error caught by ErrorBoundary:", error, errorInfo);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-screen bg-background text-foreground flex items-center justify-center px-6 py-12"
        >
          <div className="glass-card rounded-xl p-8 sm:p-10 max-w-md w-full text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary mb-3">
              RUNTIME_FAULT // RECOVERY
            </p>
            <h1 className="font-display text-2xl font-bold text-foreground mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-muted leading-relaxed mb-6">
              An unexpected error occurred while rendering this view. You can
              retry rendering or reload the page.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReset}
                className="min-h-[44px] px-5 py-2.5 bg-surface-raised border border-border-subtle hover:border-border-muted text-foreground font-medium text-sm rounded-md transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background outline-none cursor-pointer"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 bg-primary text-white dark:text-black font-medium text-sm rounded-md hover:bg-primary-dark dark:hover:opacity-90 transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background outline-none cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-[16px] leading-none"
                  aria-hidden="true"
                >
                  refresh
                </span>
                <span>Reload Page</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
