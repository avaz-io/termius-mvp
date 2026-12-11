import type { Metadata } from "next";
import { Suspense } from "react";
import { StatsDashboard, StatsError, StatsSkeleton } from "@/components/admin/stats-dashboard";
import { requireAdmin } from "@/lib/admin-auth";
import { getTractionStats } from "@/lib/stats";
import type { TractionStats } from "@/lib/stats-compute";

export const metadata: Metadata = {
  title: "Traction stats",
  robots: { index: false, follow: false },
};

export default function StatsPage() {
  return (
    <Suspense fallback={<StatsSkeleton />}>
      <StatsLoader />
    </Suspense>
  );
}

async function StatsLoader() {
  await requireAdmin();
  let stats: TractionStats;
  try {
    stats = await getTractionStats();
  } catch (error) {
    console.error("[stats] loading failed", error);
    return <StatsError />;
  }
  return <StatsDashboard stats={stats} />;
}
