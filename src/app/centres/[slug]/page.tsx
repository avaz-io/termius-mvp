import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { Suspense } from "react";
import { CentreLive, CentreLiveSkeleton } from "@/components/centres/centre-live";
import { getSupabase } from "@/lib/supabase";

// Centre names change rarely, so the tab title lookup is cached for hours.
async function getCentreName(slug: string): Promise<string | null> {
  "use cache";
  cacheLife("hours");
  try {
    const { data } = await getSupabase().from("centres").select("name").eq("slug", slug).maybeSingle();
    return data?.name ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps<"/centres/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const name = await getCentreName(slug);
  return {
    title: name ?? "Centre",
    description: name ? `Live queue at ${name}, Tashkent.` : undefined,
  };
}

// The slug is only known at request time, so it is read inside Suspense
// (Cache Components). Live data is then loaded and kept fresh in the browser.
export default function CentrePage({ params }: PageProps<"/centres/[slug]">) {
  return (
    <Suspense fallback={<CentreLiveSkeleton />}>
      {params.then(({ slug }) => (
        <CentreLive slug={slug} />
      ))}
    </Suspense>
  );
}
