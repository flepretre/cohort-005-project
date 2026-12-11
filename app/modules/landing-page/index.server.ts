import { db } from "~/db";
import { getLandingPage, type Db, type LandingPage } from "./lib/landing-page";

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
     * catalogue totals the page shows. Every total counts published
     * courses only, so drafts and archived courses are never featured or
     * counted, and a category with no published course is not counted.
     */
    get(): LandingPage {
      return getLandingPage(database);
    },
  };
}

export const landingPage = /* @__PURE__ */ createLandingPage(db);
