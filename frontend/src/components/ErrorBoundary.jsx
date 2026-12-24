import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected rendering error occurred.",
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Application ErrorBoundary caught an error:", error, errorInfo);
    const msg = error?.message || "";
    const isChunkError =
      msg.includes("Failed to fetch dynamically imported module") ||
      msg.includes("is not a valid JavaScript MIME type") ||
      msg.includes("Importing a module script failed");

    if (isChunkError && !sessionStorage.getItem("chunk-reload-attempted")) {
      sessionStorage.setItem("chunk-reload-attempted", "true");
      window.location.reload();
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, errorMessage: "" });
    window.location.href = "/dashboard";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas p-6 text-ink">
          <div className="w-full max-w-[460px] rounded-2xl border border-hairline bg-surface p-6 text-center">
            <h1 className="mb-2.5 text-[1.35rem] font-semibold text-ink">
              Something went wrong
            </h1>
            <p className="mb-5 text-sm leading-relaxed text-ink-secondary">
              {this.state.errorMessage}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={this.handleGoHome}
                className="cursor-pointer rounded-lg border border-hairline bg-elevated px-4 py-2 text-sm font-medium text-ink hover:border-hairline-hover"
              >
                Go to Dashboard
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="cursor-pointer rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                Reload Page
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
