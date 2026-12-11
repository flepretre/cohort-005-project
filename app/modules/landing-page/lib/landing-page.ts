import { count, desc, eq, inArray } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "~/db/schema";
import {
  CourseStatus,
  categories,
  courses,
  lessons,
  modules,
  users,
} from "~/db/schema";

export type Db = BetterSQLite3Database<typeof schema>;

export type FeaturedCourse = {
  id: number;
  title: string;
  slug: string;
  description: string;
  coverImageUrl: string | null;
  instructorName: string;
  categoryName: string;
  lessonCount: number;
};

export type LandingStats = {
  publishedCourses: number;
  categories: number;
  lessons: number;
  instructors: number;
};

export type LandingPage = {
  featuredCourses: FeaturedCourse[];
  stats: LandingStats;
};

export const FEATURED_COURSE_LIMIT = 3;

const isPublished = eq(courses.status, CourseStatus.Published);

function getFeaturedCourses(db: Db): Omit<FeaturedCourse, "lessonCount">[] {
  return db
    .select({
      id: courses.id,
      title: courses.title,
      slug: courses.slug,
      description: courses.description,
      coverImageUrl: courses.coverImageUrl,
      instructorName: users.name,
      categoryName: categories.name,
    })
    .from(courses)
    .innerJoin(users, eq(courses.instructorId, users.id))
    .innerJoin(categories, eq(courses.categoryId, categories.id))
    .where(isPublished)
    .orderBy(desc(courses.createdAt), desc(courses.id))
    .limit(FEATURED_COURSE_LIMIT)
    .all();
}

function getLessonCounts(db: Db, courseIds: number[]): Map<number, number> {
  const rows = db
    .select({ courseId: modules.courseId, lessons: count(lessons.id) })
    .from(modules)
    .innerJoin(lessons, eq(lessons.moduleId, modules.id))
    .where(inArray(modules.courseId, courseIds))
    .groupBy(modules.courseId)
    .all();
  return new Map(rows.map((row) => [row.courseId, row.lessons]));
}

async function getStats(db: Db): Promise<LandingStats> {
  const publishedInstructors = db
    .selectDistinct({ id: courses.instructorId })
    .from(courses)
    .where(isPublished)
    .as("published_instructors");
  const publishedLessons = db
    .select({ id: lessons.id })
    .from(lessons)
    .innerJoin(modules, eq(lessons.moduleId, modules.id))
    .innerJoin(courses, eq(modules.courseId, courses.id))
    .where(isPublished)
    .as("published_lessons");

  const [publishedCourses, categoryCount, lessonCount, instructorCount] =
    await Promise.all([
      db.$count(courses, isPublished),
      db.$count(categories),
      db.$count(publishedLessons),
      db.$count(publishedInstructors),
    ]);
  return {
    publishedCourses,
    categories: categoryCount,
    lessons: lessonCount,
    instructors: instructorCount,
  };
}

export async function getLandingPage(db: Db): Promise<LandingPage> {
  const featured = getFeaturedCourses(db);
  const lessonCounts = getLessonCounts(
    db,
    featured.map((course) => course.id)
  );
  return {
    featuredCourses: featured.map((course) => ({
      ...course,
      lessonCount: lessonCounts.get(course.id) ?? 0,
    })),
    stats: await getStats(db),
  };
}
