import type { AccountType, AnswerVerification, FeedbackRating } from "@spiich/shared";
import type { ReactNode } from "react";

export type EmptyStateProps = { title: string; description: string; actions?: ReactNode };

export type ErrorStateProps = { title: string; description: string; onRetry?: () => void };

export type PageHeaderProps = { title: string; description?: ReactNode; actions?: ReactNode };

/** Each row is a list of placeholder shapes (Tailwind size classes), laid out left to right. */
export type SkeletonLayoutProps = { label: string; rows: readonly (readonly string[])[]; className?: string };

/** `fallback` shows until the delay has passed, e.g. the previous page's rows while the next one loads. */
export type DelayedContentProps = { children: ReactNode; delayMs?: number; fallback?: ReactNode };

export type FormFieldProps = { label: ReactNode; error?: string; children: ReactNode };

/** `isWorking` pulses the icon while the AI is busy. */
export type AiIconProps = { className?: string; isWorking?: boolean };

export type MarkdownTextProps = { text: string };

/** `itemName` is what the list counts, e.g. "entries" or "lines". */
export type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  itemName?: string;
  onPageChange: (page: number) => void;
};

export type BreadcrumbsProps = { crumbs: { label: string; to?: string }[] };

export type AccountNameProps = { code: string; name: string; type: AccountType; className?: string };

/** A rating's look only: what is chosen, whether it is saving or thanked, and what to do on a click. */
export type FeedbackButtonsProps = {
  rating: FeedbackRating | null;
  isSaving: boolean;
  isThanked: boolean;
  errorMessage: string | null;
  onRate: (rating: FeedbackRating) => void;
};

export type FeedbackCommentFormProps = { isSaving: boolean; onSend: (comment: string) => void; onSkip: () => void };

export type VerificationWarningProps = { verification: AnswerVerification };
