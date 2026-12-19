import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import DotMatrixBackdrop from "../components/DotMatrixBackdrop";
import useAuth from "../hooks/useAuth";

function NotFound() {
  const { token } = useAuth();
  const target = token ? "/dashboard" : "/";
  const label = token ? "Return to Dashboard" : "Return to Home";

  return (
    <div className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-canvas p-6 text-ink">
      <DotMatrixBackdrop variant="corner" />
      <div className="pointer-events-none absolute h-[320px] w-[540px]">
        <DotMatrixBackdrop variant="orb" />
      </div>

      <Card className="relative z-10 w-full max-w-[420px] p-6 sm:p-7 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-hairline bg-elevated text-accent">
          <Compass size={22} />
        </div>
        <h1 className="mb-1.5 font-mono text-3xl font-semibold text-ink tabular-nums">
          404
        </h1>
        <h2 className="mb-2.5 text-lg font-semibold text-ink">Page Not Found</h2>
        <p className="mb-5 text-sm leading-relaxed text-ink-secondary">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link to={target} className="no-underline">
          <Button variant="primary" icon={ArrowLeft}>
            {label}
          </Button>
        </Link>
      </Card>
    </div>
  );
}

export default NotFound;
