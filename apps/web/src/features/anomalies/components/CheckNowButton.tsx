import { LoaderCircle } from "lucide-react";
import { AiIcon } from "@/components/common/AiIcon.tsx";
import { Button } from "@/components/primitives/Button.tsx";
import type { CheckNowButtonProps } from "../types.ts";

export const CheckNowButton = ({ isChecking, onCheck }: CheckNowButtonProps) => (
  <Button variant="secondary" size="sm" onClick={onCheck} disabled={isChecking} aria-busy={isChecking}>
    {isChecking ? (
      <LoaderCircle aria-hidden="true" className="size-4 shrink-0 motion-safe:animate-spin" />
    ) : (
      <AiIcon className="text-accent-text" />
    )}
    {isChecking ? "Checking…" : "Check now"}
  </Button>
);
