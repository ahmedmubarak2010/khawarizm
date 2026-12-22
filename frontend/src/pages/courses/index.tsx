import { useEffect, useState } from "react";
import { ArrowUpLeft, BookOpen, GraduationCap, PlayCircle } from "lucide-react";
import { PageHero, Section } from "@/components/blocks";
import { COURSES } from "@/constants/home";
import { SEO } from "@/seo";
import { ROUTES } from "@/router/routes";
import { Testimonials } from "../home/sections/testimonials";

type PlaylistEpisode = {
  videoId: string;
  title: string;
  thumbnail: string;
};

function CoursesPage() {
  const [episodes, setEpisodes] = useState<PlaylistEpisode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const course = COURSES[0];

  useEffect(() => {
    let active = true;
    fetch("/api/youtube-playlist-videos")
      .then((response) => {
        if (!response.ok) throw new Error("Could not load playlist");
        return response.json() as Promise<{ items?: PlaylistEpisode[] }>;
      })
      .then((data) => {
        if (active) setEpisodes(data.items ?? []);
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

  return (
    <>
      <SEO
        title="دوراتنا"
        description="تعلّم البرمجة مع خوارزم من خلال دورات تقنية باللغة العربية ومحتوى عملي يُنشر تدريجيًا."
        canonical={ROUTES.courses}
        keywords={["دورات برمجة", "تعلم Go", "Golang بالعربي"]}
        breadcrumb={[
          { name: "الرئيسية", path: ROUTES.home },
          { name: "دوراتنا" },
        ]}
      />

      <PageHero
        title="دوراتنا"
        lead="ابدأ من الأساسيات، تابع الدروس على راحتك، وطبّق كل فكرة خطوة بخطوة."
      />

      <Section tone="background" containerClassName="py-8 md:py-12">
        <div className="mx-auto max-w-5xl">
          <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between md:p-5">
            <div className="max-w-3xl">
              <p className="flex items-center gap-2 text-sm font-bold text-brand-ink">
                <BookOpen className="size-4" />
                كورس مجاني
              </p>
              <h2 className="mt-2 font-heading text-xl font-bold leading-[1.4] text-foreground md:text-2xl">
                {course?.title ?? "كورس Go بالعربي"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                {course?.description}
              </p>
            </div>
            {course?.youtubeUrl ? (
              <a href={course.youtubeUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-control bg-brand px-4 py-2.5 text-sm font-bold text-navy transition hover:bg-brand-hover">
                قائمة التشغيل
                <ArrowUpLeft className="size-4" />
              </a>
            ) : null}
          </div>

          <div className="mb-5 flex flex-wrap items-end justify-between gap-2.5">
            <div>
              <p className="text-xs font-semibold text-brand-ink md:text-sm">رحلة التعلم</p>
              <h3 className="mt-1 font-heading text-xl font-bold text-foreground md:text-2xl">
                حلقات الكورس بالترتيب
              </h3>
            </div>
            <span className="rounded-full border border-brand/40 bg-brand/15 px-3 py-1.5 text-xs font-extrabold text-brand-ink md:text-sm">
              {loading ? "جارٍ تحميل الحلقات" : error ? "تعذّر تحميل الحلقات" : `${episodes.length} حلقة`}
            </span>
          </div>

          {loading ? (
            <div className="space-y-2.5">
              {[0, 1, 2, 3].map((item) => <div key={item} className="h-20 animate-pulse rounded-xl bg-sand/70" />)}
            </div>
          ) : error || episodes.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface p-6 text-center">
              <p className="text-sm text-muted">مش قادرين نعرض الحلقات حاليًا. افتح قائمة التشغيل على يوتيوب للمتابعة.</p>
              {course?.youtubeUrl ? <a href={course.youtubeUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-brand-ink">افتح قائمة التشغيل <ArrowUpLeft className="size-4" /></a> : null}
            </div>
          ) : (
            <ol className="relative space-y-2 before:absolute before:bottom-4 before:right-[11px] before:top-4 before:w-[3px] before:rounded-full before:bg-gradient-to-b before:from-brand before:via-brand/70 before:to-brand/20 md:space-y-2.5 md:before:right-1/2 md:before:-translate-x-1/2">
              {episodes.map((episode, index) => {
                const isRight = index % 2 === 0;
                return (
                  <li key={episode.videoId} className={`relative flex min-h-[76px] items-center pr-8 md:min-h-[82px] md:pr-0 ${isRight ? "md:justify-start" : "md:justify-end"}`}>
                    <span className="absolute right-[1px] top-1/2 z-10 flex size-6 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-background bg-brand text-[9px] font-black text-navy shadow-[0_0_0_2px_var(--color-brand)] md:right-1/2 md:size-7 md:translate-x-1/2">
                      {index + 1}
                    </span>
                    <a
                      href={`https://www.youtube.com/watch?v=${episode.videoId}`}
                      target="_blank"
                      rel="noreferrer"
                      className={`group flex w-full min-w-0 items-center gap-2.5 overflow-hidden rounded-xl border border-brand/25 bg-surface p-2 shadow-[0_4px_14px_rgba(15,31,69,0.05)] transition duration-200 hover:-translate-y-0.5 hover:border-brand hover:bg-surface-elevated hover:shadow-[0_8px_20px_rgba(15,31,69,0.1)] md:w-[calc(50%-30px)] md:gap-3 md:p-2.5 ${isRight ? "md:ml-auto" : "md:mr-auto"}`}
                    >
                      <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-navy sm:h-[70px] sm:w-28">
                        <img src={episode.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                        <span className="absolute inset-0 flex items-center justify-center bg-navy/15 transition group-hover:bg-navy/40">
                          <PlayCircle className="size-7 text-white drop-shadow-lg" />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 py-0.5">
                        <span className="text-[10px] font-extrabold text-brand-ink md:text-[11px]">الحلقة {String(index + 1).padStart(2, "0")}</span>
                        <h4 className="mt-0.5 line-clamp-2 font-heading text-xs font-bold leading-5 text-foreground transition group-hover:text-brand-ink md:text-sm">
                          {episode.title}
                        </h4>
                      </div>
                      <span className="ml-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-brand/20 text-brand-ink transition group-hover:bg-brand group-hover:text-navy">
                        <ArrowUpLeft className="size-3.5" />
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs leading-5 text-muted md:text-sm">
            <GraduationCap className="size-5 shrink-0 text-brand-ink" />
            <span>ابدأ من الحلقة الأولى وكمل بالترتيب، وكل حلقة هتفتح على يوتيوب مباشرة.</span>
          </div>
        </div>
      </Section>

      <Testimonials limit={8} />

      <Section tone="navy" containerClassName="py-9 md:py-12">
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-right">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-brand">لسه عندك سؤال؟</p>
            <h2 className="mt-2 font-heading text-xl font-bold leading-[1.4] text-white md:text-2xl md:leading-[1.3]">
              محتاج مساعدة تختار تبدأ منين؟
            </h2>
          </div>
          <a href={ROUTES.contact} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-control bg-brand px-5 py-2.5 text-sm font-bold text-navy transition hover:bg-brand-hover">
            تواصل معانا
            <ArrowUpLeft className="size-4" />
          </a>
        </div>
      </Section>
    </>
  );
}

export { CoursesPage };
export default CoursesPage;
