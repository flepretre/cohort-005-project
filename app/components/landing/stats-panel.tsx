import type { LucideIcon } from "lucide-react";
import { BookOpen, GraduationCap, Layers, PlayCircle } from "lucide-react";
import type { LandingStats } from "~/modules/landing-page/index.server";

function StatTile({
  icon: Icon,
  value,
  label,
}: {
  icon: LucideIcon;
  value: number;
  label: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
      <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
        <Icon className="size-5 text-primary" />
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export function StatsPanel({ stats }: { stats: LandingStats }) {
  return (
    <div className="rounded-2xl border border-border bg-muted/50 p-4">
      <p className="px-1 pb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        The catalogue today
      </p>
      <div className="grid grid-cols-2 gap-4">
        <StatTile
          icon={BookOpen}
          value={stats.publishedCourses}
          label={stats.publishedCourses === 1 ? "Course" : "Courses"}
        />
        <StatTile
          icon={PlayCircle}
          value={stats.lessons}
          label={stats.lessons === 1 ? "Lesson" : "Lessons"}
        />
        <StatTile
          icon={GraduationCap}
          value={stats.instructors}
          label={stats.instructors === 1 ? "Instructor" : "Instructors"}
        />
        <StatTile
          icon={Layers}
          value={stats.categories}
          label={stats.categories === 1 ? "Category" : "Categories"}
        />
      </div>
    </div>
  );
}
