import { CourseCard, Section, SectionAction, StaggerGrid, StaggerItem } from "@/components/blocks";
import { SectionHeading } from "@/components/ui";
import { COURSES } from "@/constants/home";
import { ROUTES } from "@/router/routes";
import { useYoutubePlaylistCount } from "@/hooks/use-youtube-playlist-count";

function Courses() {
  const { count, error } = useYoutubePlaylistCount();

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

      <StaggerGrid
        tag="ol"
        className="mt-10 grid-cols-1 gap-7 md:mt-14"
      >
        {COURSES.map((course, i) => (
          <StaggerItem key={course.title} className="w-full min-w-0">
            <CourseCard
              className="w-full"
              index={i + 1}
              level={course.level}
              duration={count !== null ? `${count} فيديو منشور` : error ? "تعذّر تحديث العدد حاليًا" : "جارٍ تحديث عدد الفيديوهات"}
              title={course.title}
              body={course.description}
              href={course.youtubeUrl ?? "/"}
              youtubeUrl={course.youtubeUrl}
              communityUrl={course.communityUrl}
            />
          </StaggerItem>
        ))}
      </StaggerGrid>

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
