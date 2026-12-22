import { SEO } from "@/seo";
import { ROUTES } from "@/router/routes";
import { About } from "./sections/about";
import { CommunityReviews } from "./sections/community-reviews";
import { Courses } from "./sections/courses";
import { Cta } from "./sections/cta";
import { Hero } from "./sections/hero";
import { Services } from "./sections/services";
import { Stats } from "./sections/stats";
import { Works } from "./sections/works";

/** Home: hero → about → stats → services/works/courses → community reviews → CTA. */
function HomePage() {
  return (
    <>
      <SEO canonical={ROUTES.home} />
      <Hero />
      <About />
      <Stats />
      <Services />
      <Works />
      <Courses />
      <CommunityReviews />
      <Cta />
    </>
  );
}

export { HomePage };
export default HomePage;
