import { Link } from "react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "~/components/ui/button";
import type { LandingStats } from "~/modules/landing-page/index.server";
import { StatsPanel } from "./stats-panel";

function HeroActions({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <div className="mt-10 flex flex-wrap items-center gap-3">
      <Button asChild size="lg">
        <Link to="/courses">
          Browse Courses
          <ArrowRight className="ml-2 size-4" />
        </Link>
      </Button>
      {isSignedIn ? (
        <Button asChild size="lg" variant="outline">
          <Link to="/dashboard">Go to your dashboard</Link>
        </Button>
      ) : (
        <Button asChild size="lg" variant="outline">
          <Link to="/signup">Create a free account</Link>
        </Button>
      )}
    </div>
  );
}

export function Hero({
  stats,
  isSignedIn,
}: {
  stats: LandingStats;
  isSignedIn: boolean;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-radial-[at_0%_0%] from-primary/10 via-transparent to-transparent"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-[1.15fr_1fr] lg:py-28">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" />
            Courses for working developers
          </p>
          <h1 className="mt-6 text-5xl font-bold tracking-tight sm:text-6xl">
            Learn to code,
            <br />
            <span className="text-muted-foreground">at your own pace.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Structured courses built by experienced instructors. Track your
            progress, take quizzes, and build real-world skills one lesson at a
            time.
          </p>
          <HeroActions isSignedIn={isSignedIn} />
        </div>
        <StatsPanel stats={stats} />
      </div>
    </section>
  );
}
