import type { ReactNode } from "react";

export type EmptyStateProps = { title: string; description: string; actions?: ReactNode };

export type ErrorStateProps = { title: string; description: string; onRetry?: () => void };

export type PageHeaderProps = { title: string; description?: string; actions?: ReactNode };

/** Each row is a list of placeholder shapes (Tailwind size classes), laid out left to right. */
export type SkeletonLayoutProps = { label: string; rows: readonly (readonly string[])[]; className?: string };

/** `fallback` shows until the delay has passed, e.g. the previous page's rows while the next one loads. */
export type DelayedContentProps = { children: ReactNode; delayMs?: number; fallback?: ReactNode };

export type FormFieldProps = { label: ReactNode; error?: string; children: ReactNode };

export type MarkdownTextProps = { text: string };
