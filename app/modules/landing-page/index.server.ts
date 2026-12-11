import { db } from "~/db";
import { getLandingPage, type Db } from "./lib/landing-page";

export type {
  FeaturedCourse,
  LandingPage,
  LandingStats,
} from "./lib/landing-page";
export { FEATURED_COURSE_LIMIT } from "./lib/landing-page";

/**
 * The landing page's data bound to a database. The app uses `landingPage`,
 * which reads the app database; tests build their own against a test
 * database.
 */
export function createLandingPage(database: Db) {
  return {
    /**
     * The newest published courses, each with its lesson count, and the
     * catalogue totals the page shows. Drafts and archived courses are
     * never featured or counted, apart from the category total.
     */
    get() {
      return getLandingPage(database);
    },
  };
}

export const landingPage = /* @__PURE__ */ createLandingPage(db);
