import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminDashboard, AdminDashboardSkeleton } from "@/components/admin/admin-dashboard";
import { requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import type { CentreWithQueue } from "@/lib/types";

export const metadata: Metadata = {
  title: "Staff panel",
  robots: { index: false, follow: false },
};

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  // The staff cookie is read at request time, so the panel streams in behind
  // this boundary; the skeleton is the static shell.
  return (
    <Suspense fallback={<AdminDashboardSkeleton />}>
      <AdminGate searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminGate({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  await requireAdmin();
  const [{ centre }, centres] = await Promise.all([searchParams, loadCentres()]);
  return <AdminDashboard initialCentres={centres} initialSlug={typeof centre === "string" ? centre : null} />;
}

async function loadCentres(): Promise<CentreWithQueue[] | null> {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("centres")
      .select("*, queue_status(*)")
      .order("name");
    if (error) throw error;
    return data;
  } catch (error) {
    // The dashboard loads the centres itself in the browser as a fallback.
    console.error("[admin] loading centres failed", error);
    return null;
  }
}
