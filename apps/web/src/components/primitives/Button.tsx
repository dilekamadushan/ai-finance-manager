import { Slot } from "radix-ui";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { buttonVariants } from "./buttonVariants.ts";
import type { ButtonProps } from "./types.ts";

export const Button = ({ className, variant, size, asChild = false, ...props }: ButtonProps) => {
  const Component = asChild ? Slot.Root : "button";

  return <Component className={mergeClassNames(buttonVariants({ variant, size }), className)} {...props} />;
};
