import type { LucideIcon } from "lucide-react";
import { BookOpen, GraduationCap, Layers, PlayCircle } from "lucide-react";
import { pluralize } from "~/lib/utils";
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

const STAT_TILES: {
  key: keyof LandingStats;
  icon: LucideIcon;
  singular: string;
  plural: string;
}[] = [
  {
    key: "publishedCourses",
    icon: BookOpen,
    singular: "Course",
    plural: "Courses",
  },
  { key: "lessons", icon: PlayCircle, singular: "Lesson", plural: "Lessons" },
  {
    key: "instructors",
    icon: GraduationCap,
    singular: "Instructor",
    plural: "Instructors",
  },
  {
    key: "categories",
    icon: Layers,
    singular: "Category",
    plural: "Categories",
  },
];

export function StatsPanel({ stats }: { stats: LandingStats }) {
  return (
    <div className="rounded-2xl border border-border bg-muted/50 p-4">
      <p className="px-1 pb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        The catalogue today
      </p>
      <div className="grid grid-cols-2 gap-4">
        {STAT_TILES.map(({ key, icon, singular, plural }) => (
          <StatTile
            key={key}
            icon={icon}
            value={stats[key]}
            label={pluralize(stats[key], singular, plural)}
          />
        ))}
      </div>
    </div>
  );
}
