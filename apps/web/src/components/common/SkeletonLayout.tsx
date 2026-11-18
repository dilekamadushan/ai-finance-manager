import { Skeleton } from "@/components/primitives/Skeleton.tsx";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { SkeletonLayoutProps } from "./types.ts";

/** Builds a screen's loading shape from config, so every skeleton matches the layout it stands in for. */
export const SkeletonLayout = ({ label, rows, className }: SkeletonLayoutProps) => (
  <div role="status" aria-busy="true" aria-label={label} className={mergeClassNames("flex flex-col gap-4", className)}>
    {rows.map((shapes, rowIndex) => (
      <div key={rowIndex} className="flex items-center gap-4">
        {shapes.map((shape, shapeIndex) => (
          <Skeleton key={shapeIndex} className={shape} />
        ))}
      </div>
    ))}
  </div>
);
