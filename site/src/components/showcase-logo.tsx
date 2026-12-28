import { showcaseLogo, type ShowcaseProject } from "@/lib/showcase";
import { cn } from "@/lib/utils";

/** A project's logo, rendered monochrome in the home page row for visual calm. */
export function ShowcaseLogo({
  project,
  monochrome = false,
  eager = false,
  className,
}: {
  project: ShowcaseProject;
  monochrome?: boolean;
  eager?: boolean;
  className?: string;
}) {
  const src = showcaseLogo(project, monochrome);
  if (src) {
    return (
      <img
        src={src}
        alt=""
        width={24}
        height={24}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        className={cn(
          "size-6 shrink-0 object-contain",
          // The monochrome files are made in advance; the filter only draws a hairline around each logo's own shape, so a white one keeps its edge.
          monochrome &&
            "opacity-65 [--edge:rgb(0_0_0/.28)] [filter:drop-shadow(.5px_0_0_var(--edge))_drop-shadow(-.5px_0_0_var(--edge))_drop-shadow(0_.5px_0_var(--edge))_drop-shadow(0_-.5px_0_var(--edge))] transition-opacity duration-150 group-hover/item:opacity-100 dark:[--edge:rgb(255_255_255/.35)]",
          className,
        )}
      />
    );
  }
  return (
    <span aria-hidden className={cn("flex size-6 shrink-0 items-center justify-center rounded-md border text-caption font-semibold", className)}>
      {project.name[0]}
    </span>
  );
}
