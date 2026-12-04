"use client";

import { Suspense } from "react";
import { CreatedTripDetailsScreen } from "@/features/trips";
import { HeroDetailSkeleton, PreHydrationGate, PreHydrationFallback } from "@/components/hydration";

interface OutingDetailsPageProps {
  params: { tripId: string; outingId: string };
}

function OutingDetailsInner({ params }: OutingDetailsPageProps) {
  return (
    <PreHydrationGate tone="light" resetKey={params.outingId} skeleton={<HeroDetailSkeleton />}>
      <CreatedTripDetailsScreen
        groupId={params.tripId}
        outingId={params.outingId}
      />
    </PreHydrationGate>
  );
}

export default function OutingDetailsPage(props: OutingDetailsPageProps) {
  return (
    <Suspense
      fallback={<PreHydrationFallback tone="light" skeleton={<HeroDetailSkeleton />} />}
    >
      <OutingDetailsInner {...props} />
    </Suspense>
  );
}
