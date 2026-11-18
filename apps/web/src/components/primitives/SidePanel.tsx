import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { Button } from "./Button.tsx";
import type { SidePanelProps } from "./types.ts";

/** A form too big to sit beside a list opens here, over the page, so the list keeps its full width behind it. */
export const SidePanel = ({ title, open, onClose, children }: SidePanelProps) => (
  <Dialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-40 bg-primary/30" />
      <Dialog.Content
        aria-describedby={undefined}
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-3xl flex-col gap-5 overflow-y-auto border-l border-border bg-surface p-6 shadow-xl"
      >
        <header className="flex items-start justify-between gap-3">
          <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
          <Dialog.Close asChild>
            <Button variant="ghost" size="icon" aria-label="Close">
              <X aria-hidden="true" className="size-4" />
            </Button>
          </Dialog.Close>
        </header>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);
