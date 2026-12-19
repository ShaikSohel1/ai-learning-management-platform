import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import useAuth from "../hooks/useAuth";

function NotFound() {
  const { token } = useAuth();
  const target = token ? "/dashboard" : "/";
  const label = token ? "Return to Dashboard" : "Return to Sign In";

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        background: "var(--bg-app)",
      }}
    >
      <Card style={{ maxWidth: "460px", width: "100%", textAlign: "center", padding: "36px" }}>
        <div
          style={{
            width: "56px",
            height: "56px",
            borderRadius: "14px",
            background: "var(--color-primary-light)",
            color: "var(--color-primary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px auto",
          }}
        >
          <Compass size={28} />
        </div>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "8px" }}>404</h1>
        <h2 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "10px" }}>Page Not Found</h2>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem", marginBottom: "24px", lineHeight: 1.5 }}>
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link to={target} style={{ textDecoration: "none" }}>
          <Button variant="glow" icon={ArrowLeft}>
            {label}
          </Button>
        </Link>
      </Card>
    </div>
  );
}

export default NotFound;
