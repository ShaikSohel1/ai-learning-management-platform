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
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            background: "var(--bg-app, #F8FAFC)",
            color: "var(--text-primary, #0F172A)",
          }}
        >
          <div
            style={{
              maxWidth: "480px",
              width: "100%",
              background: "var(--bg-surface, #FFFFFF)",
              border: "1px solid var(--border-color, #E2E8F0)",
              borderRadius: "16px",
              padding: "32px",
              textAlign: "center",
              boxShadow: "0 10px 25px rgba(15, 23, 42, 0.08)",
            }}
          >
            <h1 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: "10px" }}>
              Something went wrong
            </h1>
            <p style={{ color: "var(--text-secondary, #475569)", fontSize: "0.92rem", marginBottom: "22px", lineHeight: 1.5 }}>
              {this.state.errorMessage}
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={this.handleGoHome}
                style={{
                  padding: "10px 18px",
                  borderRadius: "8px",
                  border: "1px solid var(--border-color, #E2E8F0)",
                  background: "var(--bg-surface, #FFFFFF)",
                  color: "var(--text-primary, #0F172A)",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Go to Dashboard
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                style={{
                  padding: "10px 18px",
                  borderRadius: "8px",
                  border: "none",
                  background: "var(--color-primary, #EA580C)",
                  color: "#FFFFFF",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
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
