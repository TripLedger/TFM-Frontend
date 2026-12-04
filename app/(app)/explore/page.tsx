"use client";

import { ExploreEntryScreen } from "@/features/home";
import { CardListSkeleton, PreHydrationGate } from "@/components/hydration";

export default function ExplorePage() {
  return (
    <PreHydrationGate tone="light" skeleton={<CardListSkeleton />}>
      <ExploreEntryScreen />
    </PreHydrationGate>
  );
}
