import { Link } from "react-router";
import { Button } from "@/components/ui/Button.tsx";

export const AiUnavailableNotice = () => (
  <div role="alert" className="flex flex-col gap-2 rounded-lg bg-accent-soft p-3 text-sm text-accent-text">
    <p>
      <b>AI is unavailable right now.</b> You can fill in the form yourself.
    </p>
    <Button variant="secondary" size="sm" asChild className="self-start">
      <Link to="?mode=manual">Use the manual form</Link>
    </Button>
  </div>
);
