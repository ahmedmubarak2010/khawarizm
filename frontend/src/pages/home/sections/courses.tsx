import { useEffect, useState } from "react";
import { ArrowUpLeft, BookOpen, PlayCircle } from "lucide-react";
import { Section, SectionAction } from "@/components/blocks";
import { SectionHeading } from "@/components/ui";
import { COURSES } from "@/constants/home";
import { ROUTES } from "@/router/routes";

type PlaylistEpisode = {
  videoId: string;
  title: string;
  thumbnail: string;
};

function Courses() {
  const course = COURSES[0];
  const [episodes, setEpisodes] = useState<PlaylistEpisode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api/youtube-playlist-videos")
      .then((response) => {
        if (!response.ok) throw new Error("Could not load playlist");
        return response.json() as Promise<{ items?: PlaylistEpisode[] }>;
      })
      .then((data) => {
        if (active) {
          setEpisodes(data.items ?? []);
          setError(false);
        }
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (!course) return null;

  return (
    <Section
      id="courses"
      tone="navy"
      className="scroll-mt-24"
      containerClassName="pt-16 pb-16 md:pt-24 md:pb-24"
    >
      <SectionHeading
        tone="dark"
        align="center"
        eyebrow="الدورات"
        title="ابدأ رحلتك في البرمجة"
      />

      <div className="mx-auto mt-10 max-w-4xl md:mt-14">
        <div className="mb-7 flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-brand">
              <BookOpen className="size-4" />
              كورس مجاني
            </div>
            <h3 className="font-heading text-2xl font-bold text-white md:text-3xl">
              {course.title}
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-white/65">
              {course.description}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {course.youtubeUrl ? (
              <a
                href={course.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-control bg-brand px-4 py-2.5 text-sm font-bold text-navy transition hover:bg-brand-hover"
              >
                <PlayCircle className="size-4" />
                قائمة التشغيل
              </a>
            ) : null}
            {course.communityUrl ? (
              <a
                href={course.communityUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-control border border-white/15 px-4 py-2.5 text-sm font-bold text-white transition hover:border-brand hover:text-brand"
              >
                جروب المتابعة
                <ArrowUpLeft className="size-4" />
              </a>
            ) : null}
          </div>
        </div>

        <div className="mb-5 flex items-center justify-between gap-3">
          <h4 className="font-heading text-lg font-bold text-white md:text-xl">
            حلقات الكورس
          </h4>
          <span className="rounded-full border border-brand/30 bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand">
            {loading ? "جارٍ تحميل الحلقات..." : error ? "قائمة التشغيل" : `${episodes.length} حلقة`}
          </span>
        </div>

        {loading ? (
          <div className="space-y-3" aria-label="جارٍ تحميل الحلقات">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-28 animate-pulse rounded-xl border border-white/10 bg-white/[0.05]" />
            ))}
          </div>
        ) : error || episodes.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-6 text-center">
            <p className="text-sm leading-7 text-white/70">
              مش قادرين نعرض الحلقات دلوقتي. تقدر تفتح قائمة التشغيل وتشوف كل الدروس على يوتيوب.
            </p>
            {course.youtubeUrl ? (
              <a href={course.youtubeUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-control bg-brand px-5 py-2.5 text-sm font-bold text-navy transition hover:bg-brand-hover">
                افتح قائمة التشغيل
                <ArrowUpLeft className="size-4" />
              </a>
            ) : null}
          </div>
        ) : (
          <ol className="relative space-y-3 before:absolute before:right-[19px] before:top-7 before:bottom-7 before:w-px before:bg-brand/25">
            {episodes.map((episode, index) => (
              <li key={episode.videoId} className="relative">
                <a
                  href={`https://www.youtube.com/watch?v=${episode.videoId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex min-w-0 flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3 transition duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:bg-white/[0.07] sm:flex-row sm:items-center sm:gap-4 sm:p-4"
                >
                  <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-white/10 sm:aspect-video sm:w-44 md:w-52">
                    <img
                      src={episode.thumbnail}
                      alt={`صورة الحلقة ${index + 1}: ${episode.title}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-navy/0 transition group-hover:bg-navy/25">
                      <PlayCircle className="size-10 text-white opacity-90 drop-shadow" />
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border border-brand/40 bg-navy text-sm font-bold tabular-nums text-brand">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="mb-1 text-xs font-semibold text-brand/90">الحلقة {index + 1}</p>
                      <h5 className="line-clamp-2 font-heading text-base font-bold leading-7 text-white transition group-hover:text-brand md:text-lg">
                        {episode.title}
                      </h5>
                    </div>
                    <ArrowUpLeft className="hidden size-5 shrink-0 text-white/45 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-brand sm:block" />
                  </div>
                </a>
              </li>
            ))}
          </ol>
        )}
      </div>

      <SectionAction
        href={ROUTES.courses}
        variant="light"
        rowClassName="mt-10 md:mt-12"
      >
        اضغط لرؤية باقي الدورات
      </SectionAction>
    </Section>
  );
}

export { Courses };
