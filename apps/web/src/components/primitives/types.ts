import type { ComponentProps, ReactNode } from "react";
import type { VariantProps } from "class-variance-authority";
import type { buttonVariants } from "./buttonVariants.ts";

export type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

/** A drawer over the page from the right; `onClose` runs on Esc, the close button or a click outside. */
export type SidePanelProps = { title: string; open: boolean; onClose: () => void; children: ReactNode };
