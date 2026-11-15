import { SkeletonLayout } from "@/components/common/SkeletonLayout.tsx";
import { TILE_SKELETON_ROWS } from "../../constants.ts";
import type { TileFigureProps } from "../../types.ts";

/** A tile's figure, or its loading shape or a short error while the report loads. */
export const TileFigure = ({ label, isPending, isError, children }: TileFigureProps) => {
  if (isPending) return <SkeletonLayout label={`Loading the ${label}`} rows={TILE_SKELETON_ROWS} />;

  if (isError) return <p className="text-sm text-danger">Couldn't load the {label}.</p>;

  return children;
};
