import { cn } from "@/lib/utils";
import { SchoolMark } from "./SchoolMark";

/**
 * Neutral image placeholder. Renders pure CSS/SVG with no visible label, so
 * it can stand in for a photograph without looking like unfinished content.
 */
export function SampleImage({
  label = "School image",
  className,
  ratio = "aspect-[4/3]",
}: {
  label?: string;
  className?: string;
  ratio?: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "relative flex items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-primary/10 via-accent/10 to-secondary/20 ring-1 ring-primary/10",
        ratio,
        className,
      )}
    >
      <SchoolMark className="h-12 w-12 opacity-25" />
    </div>
  );
}
