import { AiIcon } from "@/components/common/AiIcon.tsx";
import { Button } from "@/components/primitives/Button.tsx";
import type { CheckNowButtonProps } from "../types.ts";

export const CheckNowButton = ({ isChecking, onCheck }: CheckNowButtonProps) => (
  <Button variant="secondary" size="sm" onClick={onCheck} disabled={isChecking} aria-busy={isChecking}>
    <AiIcon className="text-accent-text" isWorking={isChecking} />
    {isChecking ? "Checking… about a minute" : "Check now"}
  </Button>
);
