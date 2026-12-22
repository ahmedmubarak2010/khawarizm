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

      <Section tone="background" containerClassName="py-12 md:py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-9 flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between md:p-7">
            <div className="max-w-3xl">
              <p className="flex items-center gap-2 text-sm font-bold text-brand-ink">
                <BookOpen className="size-4" />
                كورس مجاني
              </p>
              <h2 className="mt-3 font-heading text-2xl font-bold leading-[1.4] text-foreground md:text-3xl">
                {course?.title ?? "كورس Go بالعربي"}
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted">
                {course?.description}
              </p>
            </div>
            {course?.youtubeUrl ? (
              <a href={course.youtubeUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-control bg-brand px-5 py-3 text-sm font-bold text-navy transition hover:bg-brand-hover">
                قائمة التشغيل
                <ArrowUpLeft className="size-4" />
              </a>
            ) : null}
          </div>

          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-brand-ink">رحلة التعلم</p>
              <h3 className="mt-1 font-heading text-2xl font-bold text-foreground md:text-3xl">
                حلقات الكورس بالترتيب
              </h3>
            </div>
            <span className="rounded-full border border-brand/40 bg-brand/15 px-4 py-2 text-sm font-extrabold text-brand-ink">
              {loading ? "جارٍ تحميل الحلقات" : error ? "تعذّر تحميل الحلقات" : `${episodes.length} حلقة`}
            </span>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[0, 1, 2, 3].map((item) => <div key={item} className="h-24 animate-pulse rounded-xl bg-sand/70" />)}
            </div>
          ) : error || episodes.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface p-7 text-center">
              <p className="text-muted">مش قادرين نعرض الحلقات حاليًا. افتح قائمة التشغيل على يوتيوب للمتابعة.</p>
              {course?.youtubeUrl ? <a href={course.youtubeUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 font-bold text-brand-ink">افتح قائمة التشغيل <ArrowUpLeft className="size-4" /></a> : null}
            </div>
          ) : (
            <ol className="relative space-y-3 before:absolute before:bottom-5 before:right-[13px] before:top-5 before:w-[3px] before:rounded-full before:bg-gradient-to-b before:from-brand before:via-brand/70 before:to-brand/20 md:space-y-2 md:before:right-1/2 md:before:-translate-x-1/2">
              {episodes.map((episode, index) => {
                const isRight = index % 2 === 0;
                return (
                  <li key={episode.videoId} className={`relative flex min-h-[88px] items-center pr-9 md:min-h-[92px] md:pr-0 ${isRight ? "md:justify-start" : "md:justify-end"}`}>
                    <span className="absolute right-[2px] top-1/2 z-10 flex size-7 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-background bg-brand text-[10px] font-black text-navy shadow-[0_0_0_2px_var(--color-brand)] md:right-1/2 md:translate-x-1/2">
                      {index + 1}
                    </span>
                    <a
                      href={`https://www.youtube.com/watch?v=${episode.videoId}`}
                      target="_blank"
                      rel="noreferrer"
                      className={`group flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-xl border border-brand/25 bg-surface p-2.5 shadow-[0_5px_18px_rgba(15,31,69,0.06)] transition duration-200 hover:-translate-y-0.5 hover:border-brand hover:bg-surface-elevated hover:shadow-[0_10px_25px_rgba(15,31,69,0.12)] md:w-[calc(50%-34px)] md:gap-4 md:p-3 ${isRight ? "md:ml-auto" : "md:mr-auto"}`}
                    >
                      <div className="relative h-[72px] w-28 shrink-0 overflow-hidden rounded-lg bg-navy sm:h-[82px] sm:w-32">
                        <img src={episode.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                        <span className="absolute inset-0 flex items-center justify-center bg-navy/15 transition group-hover:bg-navy/40">
                          <PlayCircle className="size-8 text-white drop-shadow-lg" />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 py-1">
                        <span className="text-[11px] font-extrabold text-brand-ink">الحلقة {String(index + 1).padStart(2, "0")}</span>
                        <h4 className="mt-1 line-clamp-2 font-heading text-sm font-bold leading-6 text-foreground transition group-hover:text-brand-ink md:text-base">
                          {episode.title}
                        </h4>
                      </div>
                      <span className="ml-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-brand/20 text-brand-ink transition group-hover:bg-brand group-hover:text-navy">
                        <ArrowUpLeft className="size-4" />
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>       </ol>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-sm leading-6 text-muted">
            <GraduationCap className="size-5 shrink-0 text-brand-ink" />
            <span>ابدأ من الحلقة الأولى وكمل بالترتيب، وكل حلقة هتفتح على يوتيوب مباشرة.</span>
          </div>
        </div>
      </Section>

      <Testimonials limit={8} />

      <Section tone="navy" containerClassName="py-12 md:py-16">
        <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-right">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-brand">لسه عندك سؤال؟</p>
            <h2 className="mt-3 font-heading text-2xl font-bold leading-[1.4] text-white md:text-3xl md:leading-[1.3]">
              محتاج مساعدة تختار تبدأ منين؟
            </h2>
          </div>
          <a href={ROUTES.contact} className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-control bg-brand px-6 py-3 text-sm font-bold text-navy transition hover:bg-brand-hover">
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
