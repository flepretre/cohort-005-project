import { describe, it, expect, beforeEach } from "vitest";
import { createTestDb, seedBaseData, type TestDb } from "~/test/setup";
import * as schema from "~/db/schema";
import { CourseStatus, UserRole } from "~/db/schema";
import { markdown } from "~/lib/text";
import { createLandingPage, FEATURED_COURSE_LIMIT } from "../index.server";

let db: TestDb;
let instructor: typeof schema.users.$inferSelect;
let categoryId: number;
let baseCourse: typeof schema.courses.$inferSelect;

beforeEach(() => {
  db = createTestDb();
  const base = seedBaseData(db);
  instructor = base.instructor;
  categoryId = base.category.id;
  baseCourse = base.course;
  slugCounter = 0;
});

function landing() {
  return createLandingPage(db).get();
}

// ─── Fixtures ───
// No module writes courses, modules or lessons yet, so rows go in directly.
// Kept in one place so a schema change touches only this block.

let slugCounter = 0;

function addInstructor(name: string) {
  return db
    .insert(schema.users)
    .values({
      name,
      email: `${name.toLowerCase().replaceAll(" ", ".")}@example.com`,
      role: UserRole.Instructor,
    })
    .returning()
    .get();
}

function addCourse(
  title: string,
  {
    status = CourseStatus.Published,
    createdAt = "2026-01-01T00:00:00.000Z",
    instructorId = instructor.id,
    inCategory = categoryId,
  }: {
    status?: CourseStatus;
    createdAt?: string;
    instructorId?: number;
    inCategory?: number;
  } = {}
) {
  slugCounter += 1;
  return db
    .insert(schema.courses)
    .values({
      title,
      slug: `course-${slugCounter}`,
      description: `About ${title}`,
      salesCopy: markdown(title),
      instructorId,
      categoryId: inCategory,
      status,
      createdAt,
    })
    .returning()
    .get();
}

function addLessons(courseId: number, perModule: number[]) {
  perModule.forEach((lessonCount, position) => {
    const mod = db
      .insert(schema.modules)
      .values({ courseId, title: `Module ${position}`, position })
      .returning()
      .get();
    for (let i = 0; i < lessonCount; i++) {
      db.insert(schema.lessons)
        .values({ moduleId: mod.id, title: `Lesson ${i}`, position: i })
        .run();
    }
  });
}

function addCategory(name: string) {
  return db
    .insert(schema.categories)
    .values({ name, slug: name.toLowerCase() })
    .returning()
    .get();
}

// ─── Featured courses ───

describe("featured courses", () => {
  it("lists the newest published courses first, up to the limit", async () => {
    db.delete(schema.courses).run();
    addCourse("Oldest", { createdAt: "2026-02-01T00:00:00.000Z" });
    addCourse("Newest", { createdAt: "2026-05-01T00:00:00.000Z" });
    addCourse("Middle", { createdAt: "2026-03-01T00:00:00.000Z" });
    addCourse("Second", { createdAt: "2026-04-01T00:00:00.000Z" });

    const titles = (await landing()).featuredCourses.map((c) => c.title);

    expect(FEATURED_COURSE_LIMIT).toBe(3);
    expect(titles).toEqual(["Newest", "Second", "Middle"]);
  });

  it("never features a draft or archived course", async () => {
    addCourse("Draft", {
      status: CourseStatus.Draft,
      createdAt: "2027-01-01T00:00:00.000Z",
    });
    addCourse("Archived", {
      status: CourseStatus.Archived,
      createdAt: "2027-01-01T00:00:00.000Z",
    });

    const titles = (await landing()).featuredCourses.map((c) => c.title);

    expect(titles).toEqual([baseCourse.title]);
  });

  it("returns what a card shows, with lessons summed across modules", async () => {
    addLessons(baseCourse.id, [2, 3]);

    expect((await landing()).featuredCourses).toEqual([
      {
        id: baseCourse.id,
        title: "Test Course",
        slug: "test-course",
        description: "A test course",
        coverImageUrl: null,
        instructorName: "Test Instructor",
        categoryName: "Programming",
        lessonCount: 5,
      },
    ]);
  });

  it("counts each course's lessons separately, zero when it has none", async () => {
    const withLessons = addCourse("With lessons", {
      createdAt: "2027-01-01T00:00:00.000Z",
    });
    addLessons(withLessons.id, [4]);
    addLessons(baseCourse.id, [1]);
    const empty = addCourse("Empty", { createdAt: "2027-02-01T00:00:00.000Z" });

    const counts = Object.fromEntries(
      (await landing()).featuredCourses.map((c) => [c.id, c.lessonCount])
    );

    expect(counts).toEqual({
      [empty.id]: 0,
      [withLessons.id]: 4,
      [baseCourse.id]: 1,
    });
  });

  it("is empty when nothing is published", async () => {
    db.delete(schema.courses).run();

    expect((await landing()).featuredCourses).toEqual([]);
  });
});

// ─── Stats ───

describe("stats", () => {
  it("counts only published courses, their lessons and their instructors", async () => {
    const other = addInstructor("Olive Other");
    const published = addCourse("Published", { instructorId: other.id });
    const draft = addCourse("Draft", {
      status: CourseStatus.Draft,
      instructorId: addInstructor("Dee Draft").id,
    });
    addLessons(baseCourse.id, [2]);
    addLessons(published.id, [1, 1]);
    addLessons(draft.id, [10]);

    expect((await landing()).stats).toEqual({
      publishedCourses: 2,
      categories: 1,
      lessons: 4,
      instructors: 2,
    });
  });

  it("counts an instructor with several courses once", async () => {
    addCourse("Second by same instructor");
    addCourse("Third by same instructor");

    expect((await landing()).stats.instructors).toBe(1);
    expect((await landing()).stats.publishedCourses).toBe(3);
  });

  it("counts only categories that have a published course", async () => {
    addCourse("Design course", { inCategory: addCategory("Design").id });
    addCourse("Data draft", {
      status: CourseStatus.Draft,
      inCategory: addCategory("Data").id,
    });
    addCategory("Empty");

    expect((await landing()).stats.categories).toBe(2);
  });

  it("counts a category with several courses once", async () => {
    addCourse("Second in the same category");

    expect((await landing()).stats.categories).toBe(1);
  });

  it("is all zeros on an empty catalogue", async () => {
    db.delete(schema.courses).run();

    expect((await landing()).stats).toEqual({
      publishedCourses: 0,
      categories: 0,
      lessons: 0,
      instructors: 0,
    });
  });
});
