import React from "react";
import { CheckCircle2, ArrowRight } from "lucide-react";
import Button from "./Button";
import Card from "./Card";

export function SuccessCard({ title, description, actionText = "Back to Sign In", onAction }) {
  return (
    <Card variant="default" className="p-6 text-center">
      <div className="mx-auto mb-4 flex h-13 w-13 items-center justify-center rounded-full border border-emerald/25 bg-emerald/10">
        <CheckCircle2 size={26} className="text-emerald" />
      </div>

      <h2 className="mb-2.5 text-[1.4rem] font-semibold text-ink">{title}</h2>

      <p className="mb-5 text-sm leading-relaxed text-ink-secondary">
        {description}
      </p>

      {onAction && (
        <Button variant="primary" icon={ArrowRight} onClick={onAction} className="w-full">
          {actionText}
        </Button>
      )}
    </Card>
  );
}

export default SuccessCard;
