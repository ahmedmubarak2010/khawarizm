import type { ReactNode } from "react";
import { ArrowUpLeft } from "lucide-react";
import { cn } from "@/lib/utils";

type ShowcaseCardProps = {
  title: string;
  /** Project category shown in the top corner. */
  chip?: string;
  /** Project cover or logo asset. */
  image?: string;
  /** Project-specific fallback canvas. */
  gradient?: string;
  children?: ReactNode;
  className?: string;
};

/** Editorial portfolio tile: project artwork, a restrained navy gradient,
 * category label, and a clear title/action hierarchy. */
export function ShowcaseCard({
  title,
  chip,
  image,
  gradient,
  children,
  className,
}: ShowcaseCardProps) {
  const isLogo = image?.toLowerCase().endsWith(".svg");

  return (
    <article
      className={cn(
        "group relative flex h-[300px] items-end overflow-hidden rounded-control border border-border bg-gradient-to-br shadow-elevation-1 transition-shadow duration-300 hover:shadow-elevation-2 sm:h-[360px] md:h-[416px]",
        gradient,
        className,
      )}
    >
      {image && (
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden bg-white/10">
          <img
            src={image}
            alt={title}
            loading="lazy"
            className={cn(
              "h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.035]",
              isLogo ? "object-contain p-8 sm:p-12 md:p-16" : "object-cover",
            )}
          />
        </div>
      )}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-[#0F1F45]/90 via-[#0F1F45]/25 to-[#0F1F45]/5"
      />
      {children}
      <div className="relative z-10 flex w-full items-end justify-between gap-3 p-5 sm:gap-4 sm:p-6 md:p-8">
        <div className="flex min-w-0 flex-col items-start gap-2.5 sm:gap-3">
          {chip && (
            <span className="rounded-full border border-white/40 bg-white/95 px-3 py-1 font-heading text-[11px] font-semibold text-[#0F1F45] sm:px-4 sm:py-1.5 sm:text-xs md:text-sm">
              {chip}
            </span>
          )}
          <h3 className="font-display text-xl font-extrabold leading-tight text-white sm:text-2xl md:text-3xl">
            {title}
          </h3>
        </div>
        <span
          aria-hidden
          className="mb-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border border-white/55 text-white transition-colors duration-200 group-hover:border-[#E5B65C] group-hover:bg-[#E5B65C] group-hover:text-[#0F1F45] sm:size-11"
        >
          <ArrowUpLeft className="size-5" />
        </span>
      </div>
    </article>
  );
}

export type { ShowcaseCardProps };
