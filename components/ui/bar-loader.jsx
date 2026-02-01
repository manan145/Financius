import { cn } from "@/lib/utils";

export function BarLoader({
  className,
  width = "100%",
  height = 4,
  color = "#9333ea",
}) {
  const resolvedWidth = typeof width === "number" ? `${width}px` : width;
  const resolvedHeight = typeof height === "number" ? `${height}px` : height;

  return (
    <div
      className={cn("relative overflow-hidden rounded bg-muted/30", className)}
      style={{ width: resolvedWidth, height: resolvedHeight }}
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div className="bar-loader" style={{ backgroundColor: color }} />
    </div>
  );
}
