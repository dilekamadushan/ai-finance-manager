import { SkeletonLayout } from "@/components/common/SkeletonLayout.tsx";
import { CARD_SKELETON_ROWS } from "../../constants.ts";
import type { CardStatusProps } from "../../types.ts";

/** A card's content, or its loading shape or a short error; each card loads and fails on its own. */
export const CardStatus = ({
  label,
  isPending,
  isError,
  skeletonRows = CARD_SKELETON_ROWS,
  children,
}: CardStatusProps) => {
  if (isPending) return <SkeletonLayout label={`Loading ${label}`} rows={skeletonRows} />;

  if (isError) return <p className="text-sm text-danger">Couldn't load {label}. It tries again when you come back.</p>;

  return children;
};
