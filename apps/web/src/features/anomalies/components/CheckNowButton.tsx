import { Button } from "@/components/ui/Button.tsx";
import type { CheckNowButtonProps } from "../types.ts";

export const CheckNowButton = ({ isChecking, onCheck }: CheckNowButtonProps) => (
  <Button variant="secondary" size="sm" onClick={onCheck} disabled={isChecking} aria-busy={isChecking}>
    {isChecking ? "Checking… about a minute" : "Check now"}
  </Button>
);
