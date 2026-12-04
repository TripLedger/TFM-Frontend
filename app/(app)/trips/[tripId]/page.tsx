"use client";

import { Suspense } from "react";
import { GroupDetailSkeleton } from "@/features/groups/GroupDetailSkeleton";
import { PreHydrationFallback } from "@/components/hydration";
import { GroupDetailScreen } from "@/features/groups";

interface TripDetailPageProps {
  params: { tripId: string };
}

export default function TripDetailPage({ params }: TripDetailPageProps) {
  return (
    <Suspense
      fallback={<PreHydrationFallback tone="light" skeleton={<GroupDetailSkeleton />} />}
    >
      <GroupDetailScreen tripId={params.tripId} />
    </Suspense>
  );
}
