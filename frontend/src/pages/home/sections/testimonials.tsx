import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Variants } from "motion/react";
import { Section, TestimonialCard, StaggerGrid, StaggerItem } from "@/components/blocks";
import { SectionHeading } from "@/components/ui";

type YouTubeTestimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  avatar?: string;
  sourceUrl: string;
  publishedAt?: string;
};

const reviewCardVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.97, filter: "blur(5px)" },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.55, ease: "easeOut" },
  },
};

type TestimonialsProps = {
  limit?: number;
};

const ITEMS_PER_PAGE = 3;

function Testimonials({ limit = 2 }: TestimonialsProps) {
  const [items, setItems] = useState<YouTubeTestimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePage, setActivePage] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setActivePage(0);

    fetch("/api/youtube-testimonials", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load YouTube comments");
        return response.json() as Promise<{ items?: YouTubeTestimonial[] }>;
      })
      .then((data) => setItems((data.items ?? []).slice(0, limit)))
      .catch(() => {
        if (!controller.signal.aborted) setItems([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [limit]);

  const pageCount = Math.ceil(items.length / ITEMS_PER_PAGE);
  const visibleItems = items.slice(
    activePage * ITEMS_PER_PAGE,
    activePage * ITEMS_PER_PAGE + ITEMS_PER_PAGE,
  );

  const move = (direction: -1 | 1) => {
    if (pageCount < 2) return;
    setActivePage((current) => (current + direction + pageCount) % pageCount);
  };

  if (loading || items.length === 0) return null;

  return (
    <Section tone="background" containerClassName="pt-8 pb-10 md:pt-12 md:pb-14">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <SectionHeading
          align="start"
          eyebrow="آراء وتجارب"
          title="كلام من مجتمع خوارزم"
        />
        <p className="max-w-xl text-sm leading-7 text-muted md:max-w-md md:text-left">
          آراء حقيقية من الناس اللي اتعلموا وتفاعلوا معانا، وهنضيف هنا تجارب من
          منصات مختلفة قريبًا.
        </p>
      </div>

      <div className="relative mt-6 md:mt-8">
        <StaggerGrid
          key={activePage}
          className="grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-5"
          viewport={{ once: true, amount: 0.12 }}
        >
          {visibleItems.map((item, index) => (
            <StaggerItem key={item.id} variants={reviewCardVariants}>
              <TestimonialCard
                index={index}
                quote={item.quote}
                name={item.name}
                role={item.role}
                avatar={item.avatar}
                sourceUrl={item.sourceUrl}
                className="h-full min-h-64 rounded-md border-border bg-surface p-5 shadow-[0_14px_36px_rgba(15,31,69,0.05)] transition-shadow duration-300 hover:shadow-[0_20px_44px_rgba(15,31,69,0.1)] md:min-h-72 md:p-6"
              />
            </StaggerItem>
          ))}
        </StaggerGrid>

        {pageCount > 1 ? (
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="التعليق السابق"
              className="flex size-10 items-center justify-center rounded-full border border-border bg-surface text-navy transition duration-300 hover:-translate-y-0.5 hover:border-gold hover:bg-sand hover:shadow-md active:translate-y-0"
            >
              <ChevronRight className="size-5" />
            </button>
            <span className="min-w-12 text-center font-mono text-sm text-muted" dir="ltr" aria-live="polite">
              {activePage + 1} / {pageCount}
            </span>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="التعليق التالي"
              className="flex size-10 items-center justify-center rounded-full border border-border bg-surface text-navy transition duration-300 hover:-translate-y-0.5 hover:border-gold hover:bg-sand hover:shadow-md active:translate-y-0"
            >
              <ChevronLeft className="size-5" />
            </button>
          </div>
        ) : null}
      </div>
    </Section>
  );
}

export { Testimonials };
