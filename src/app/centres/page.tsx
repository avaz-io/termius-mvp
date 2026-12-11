import type { Metadata } from "next";
import { CentresList } from "@/components/centres/centres-list";

export const metadata: Metadata = {
  title: "Centres",
  description: "Live queues at Public Services Centres in Tashkent. Pick a centre with a short wait.",
};

export default function CentresPage() {
  return <CentresList />;
}
