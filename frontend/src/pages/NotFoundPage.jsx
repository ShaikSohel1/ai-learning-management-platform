import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import DotMatrixBackdrop from "../components/DotMatrixBackdrop";
import Button from "../components/common/Button";

export function NotFoundPage() {
  return (
    <div className="relative isolate flex min-h-[70vh] flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      <DotMatrixBackdrop variant="horizon" />
      <div className="relative z-10 max-w-md">
        <span className="inline-flex items-center rounded-full border border-accent/25 bg-accent/10 px-3 py-1 font-mono text-xs font-medium text-accent-label">
          404 · Not found
        </span>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          This page drifted off the path.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
          The route you requested does not exist or may have moved. Head back to
          the Tracepath overview to continue exploring.
        </p>
        <div className="mt-7 flex items-center justify-center">
          <Link to="/" className="no-underline">
            <Button
              variant="primary"
              size="md"
              className="rounded-full px-6"
              icon={ArrowLeft}
            >
              Back to home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
