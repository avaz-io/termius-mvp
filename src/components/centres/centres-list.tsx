"use client";

import { useMemo, useState } from "react";
import { RotateCw, Search, Users } from "lucide-react";
import { CentreCard, CentreCardSkeleton } from "@/components/centres/centre-card";
import { useI18n } from "@/components/i18n-provider";
import { LiveBadge } from "@/components/live-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCentres } from "@/hooks/use-centres";
import { useNow } from "@/hooks/use-now";
import { normalizeSearch, waitMinutes } from "@/lib/queue";
import type { CentreWithQueue } from "@/lib/types";

type SortKey = "wait" | "name";

function sortValue(centre: CentreWithQueue) {
  const queue = centre.queue_status;
  if (!queue || queue.is_down) return Number.POSITIVE_INFINITY; // unknown or down: last
  return waitMinutes(queue.waiting_count, centre.avg_service_min);
}

export function CentresList() {
  const { t } = useI18n();
  const { centres, error, live, retry } = useCentres();
  const now = useNow();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("wait");

  const visible = useMemo(() => {
    if (!centres) return null;
    const q = normalizeSearch(query);
    const matches = q
      ? centres.filter((c) =>
          normalizeSearch(`${c.name} ${c.district} ${c.address}`).includes(q),
        )
      : centres;
    return [...matches].sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : sortValue(a) - sortValue(b) || a.name.localeCompare(b.name),
    );
  }, [centres, query, sort]);

  return (
    <section className="page-container py-10 sm:py-14">
      <div className="flex flex-col gap-3">
        <LiveBadge state={live} />
        <h1 className="text-3xl font-extrabold sm:text-5xl">{t("centres.title")}</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">{t("centres.subtitle")}</p>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Users className="size-4" aria-hidden="true" />
          {t("queue.pilotNote")}
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("centres.search")}
            aria-label={t("centres.search")}
            className="h-11 rounded-xl bg-card pl-10 text-base shadow-soft"
          />
        </div>
        <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
          <SelectTrigger
            aria-label={t("centres.sort")}
            className="h-11! w-full rounded-xl bg-card text-base shadow-soft sm:w-56"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="wait">{t("centres.sortWait")}</SelectItem>
            <SelectItem value="name">{t("centres.sortName")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="mt-8">
        {error && !centres ? (
          <div className="rounded-2xl border border-danger/40 bg-danger/5 p-8 text-center">
            <p className="text-ink">{t("centres.error")}</p>
            <Button variant="outline" className="mt-4" onClick={retry}>
              <RotateCw aria-hidden="true" />
              {t("centres.retry")}
            </Button>
          </div>
        ) : !visible ? (
          <div className="grid gap-5 md:grid-cols-2">
            {Array.from({ length: 4 }, (_, i) => (
              <CentreCardSkeleton key={i} />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
            {t("centres.empty", { q: query.trim() })}
          </p>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {visible.map((centre) => (
              <li key={centre.id}>
                <CentreCard centre={centre} now={now} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
