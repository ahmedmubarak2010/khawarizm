import { useEffect, useRef, useState, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Section } from "@/components/blocks";
import { SectionHeading } from "@/components/ui";

// Community screenshots uploaded to public/assets/community-reviews.
const REVIEW_IMAGES = [
  "/assets/community-reviews/rev1.jfif",
  "/assets/community-reviews/rev2.jfif",
  "/assets/community-reviews/Rv 3.png",
  "/assets/community-reviews/Rv 4.png",
  "/assets/community-reviews/Rv 5.png",
];

function CommunityReviews() {
  const [active, setActive] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const touchStartX = useRef<number | null>(null);
  const reviewCount = REVIEW_IMAGES.length;

  useEffect(() => {
    if (reduceMotion || isPaused || reviewCount < 2) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setActive((current) => (current + 1) % reviewCount);
      }
    }, 4800);

    return () => window.clearInterval(timer);
  }, [isPaused, reduceMotion, reviewCount]);

  const move = (direction: -1 | 1) => {
    setActive((current) => (current + direction + reviewCount) % reviewCount);
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX;
    if (endX !== undefined) {
      const distance = endX - touchStartX.current;
      if (Math.abs(distance) > 45) move(distance > 0 ? -1 : 1);
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  return (
    <Section
      id="community-reviews"
      aria-label="تجارب وآراء الناس"
      tone="background"
      containerClassName="overflow-hidden pt-10 pb-12 md:pt-14 md:pb-16"
    >
      <motion.div
        className="flex flex-col items-center text-center"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <SectionHeading
          align="center"
          eyebrow="من مجتمع خوارزم"
          title="آراء وتجارب مجتمع خوارزم"
        />
      </motion.div>

      <motion.div
        className="relative mx-auto mt-12 h-[250px] w-full max-w-5xl touch-pan-y [perspective:1200px] sm:mt-14 md:h-[290px]"
        role="region"
        aria-roledescription="carousel"
        aria-label="صور آراء مجتمع خوارزم"
        tabIndex={0}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setIsPaused(false);
          }
        }}
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0]?.clientX ?? null;
          setIsPaused(true);
        }}
        onTouchEnd={handleTouchEnd}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") move(1);
          if (event.key === "ArrowRight") move(-1);
        }}
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        {REVIEW_IMAGES.map((image, slot) => {
          const rawOffset = (slot - active + reviewCount) % reviewCount;
          const offset = rawOffset > Math.floor(reviewCount / 2)
            ? rawOffset - reviewCount
            : rawOffset;
          const distance = Math.abs(offset);
          const visible = distance <= 2;

          return (
            <div
              key={slot}
              aria-hidden={offset !== 0}
              className="absolute left-1/2 top-1/2 h-[164px] w-[min(88vw,760px)] md:h-[204px]"
              style={{
                zIndex: 10 - distance,
                opacity: visible ? (offset === 0 ? 1 : distance === 1 ? 0.72 : 0.28) : 0,
                pointerEvents: offset === 0 ? "auto" : "none",
                transform: `translate3d(calc(-50% + ${offset * 32}%), -50%, ${-64 * distance}px) rotateY(${offset * -13}deg) rotateZ(${offset * 0.8}deg) scale(${1 - distance * 0.065})`,
                transition: reduceMotion ? "none" : "transform 250ms ease, opacity 250ms ease",
              }}
            >
              <motion.div
                className="h-full w-full rounded-md border border-border bg-surface p-2 shadow-[0_20px_48px_rgba(15,31,69,0.08)] md:p-3"
                whileHover={reduceMotion ? undefined : {
                  y: -4,
                  borderColor: "var(--color-border-strong)",
                  boxShadow: "0 32px 64px rgba(15,31,69,0.10)",
                }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded border border-dashed border-border-strong bg-sand/20">
                  {image ? (
                    <img
                      src={image}
                      alt="لقطة من آراء مجتمع خوارزم"
                      className="h-full w-full object-contain"
                      loading="lazy"
                      draggable={false}
                    />
                  ) : null}
                </div>
              </motion.div>
            </div>
          );
        })}
      </motion.div>

      <div className="mt-1 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => move(-1)}
          aria-label="الرأي السابق"
          className="flex size-12 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-brand hover:bg-sand active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <ChevronRight className="size-5" />
        </button>
        <div className="flex items-center gap-2" aria-label={`الصورة ${active + 1} من ${reviewCount}`}>
          {REVIEW_IMAGES.map((_, slot) => (
            <button
              key={slot}
              type="button"
              onClick={() => setActive(slot)}
              aria-label={`عرض الصورة ${slot + 1}`}
              aria-current={active === slot ? "true" : undefined}
              className={`h-2 rounded-full transition-[width,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${active === slot ? "w-7 bg-brand" : "w-2 bg-border-strong hover:bg-brand/70"}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => move(1)}
          aria-label="الرأي التالي"
          className="flex size-12 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-brand hover:bg-sand active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <ChevronLeft className="size-5" />
        </button>
      </div>
    </Section>
  );
}

export { CommunityReviews };
