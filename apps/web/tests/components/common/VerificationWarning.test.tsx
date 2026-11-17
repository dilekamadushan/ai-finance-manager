import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { VerificationWarning } from "@/components/common/VerificationWarning.tsx";

describe("VerificationWarning", () => {
  it("lists each claim the records don't back, with why", () => {
    render(
      <VerificationWarning
        verification={{
          status: "unbacked",
          claims: [{ claim: "Rent was 45,000 SEK", reason: "the records show 12,000" }],
        }}
      />
    );

    const warning = screen.getByRole("region", { name: "Check this answer" });

    expect(warning).toHaveTextContent("Check this: I couldn't back it with your records");
    expect(warning).toHaveTextContent("Rent was 45,000 SEK (the records show 12,000)");
  });

  it("says plainly when the answer couldn't be checked", () => {
    render(<VerificationWarning verification={{ status: "unchecked" }} />);

    expect(screen.getByRole("note")).toHaveTextContent("I couldn't double-check this answer against your records.");
  });
});
