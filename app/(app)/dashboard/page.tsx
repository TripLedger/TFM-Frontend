"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuthSession } from "@/features/auth";
import {
  ExistingUserHome,
  getMockExistingHomeMembersByTrip,
  getMockExistingHomeTripCounts,
  getMockExistingHomeTrips,
  GroupCreatedFlow,
  NewUserHome,
} from "@/features/home";
import { HomeSkeleton } from "@/features/home/HomeSkeleton";
import { PreHydrationGate, PreHydrationFallback } from "@/components/hydration";
import { fetchMembersForTrip } from "@/lib/db/members";
import {
  useNotificationStore,
  useTripStore,
  useTrips,
  useUnreadCount,
} from "@/store";
import type { TripMember } from "@/types";

function DashboardContent() {
  const searchParams = useSearchParams();
  const previewExisting =
    searchParams.get("preview") === "existing" ||
    searchParams.get("preview") === "created";
  const { user, isLoading: authLoading } = useAuthSession();
  const trips = useTrips();
  const fetchTrips = useTripStore((s) => s.fetchTrips);
  const unreadCount = useUnreadCount();
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);
  const notificationsFetched = useNotificationStore((s) => s.hasFetched);
  const [membersByTrip, setMembersByTrip] = useState<
    Record<string, TripMember[]>
  >({});
  const [tripsFetched, setTripsFetched] = useState(false);
  const [membersKey, setMembersKey] = useState<string | null>(null);
  const tripIdsKey = trips.map((t) => t.id).join(",");

  useEffect(() => {
    if (previewExisting || !user?.onboardingComplete) return;
    let cancelled = false;
    void fetchTrips(user).finally(() => {
      if (!cancelled) setTripsFetched(true);
    });
    return () => {
      cancelled = true;
    };
  }, [previewExisting, user?.id, user?.onboardingComplete, fetchTrips, user]);

  useEffect(() => {
    if (!user?.id || !user.onboardingComplete) return;
    void fetchNotifications(user.id);
  }, [user?.id, user?.onboardingComplete, fetchNotifications]);

  useEffect(() => {
    if (trips.length === 0) return;
    let cancelled = false;

    void (async () => {
      const entries = await Promise.all(
        trips.map(async (trip) => {
          const members = await fetchMembersForTrip(trip.id).catch(() => []);
          return [trip.id, members] as const;
        })
      );
      if (cancelled) return;
      setMembersByTrip(Object.fromEntries(entries));
      setMembersKey(trips.map((t) => t.id).join(","));
    })();

    return () => {
      cancelled = true;
    };
  }, [trips]);

  // Prefer the signed-in name; Figma placeholder when onboarding left it blank.
  const displayName = user?.displayName?.trim() || "Jane Doe";

  let home = null;

  if (previewExisting) {
    // Same ExistingUserHome screen as production — sample data only for preview.
    home = (
      <ExistingUserHome
        displayName={displayName}
        avatarUrl={user?.avatarUrl}
        unreadCount={unreadCount}
        trips={getMockExistingHomeTrips()}
        membersByTrip={getMockExistingHomeMembersByTrip()}
        tripCountsByTripId={getMockExistingHomeTripCounts()}
      />
    );
  } else if (trips.length === 0) {
    home = (
      <NewUserHome
        displayName={displayName}
        avatarUrl={user?.avatarUrl}
        unreadCount={unreadCount}
      />
    );
  } else {
    home = (
      <ExistingUserHome
        displayName={displayName}
        avatarUrl={user?.avatarUrl}
        unreadCount={unreadCount}
        trips={trips}
        membersByTrip={membersByTrip}
      />
    );
  }

  // Pre-hydration: hold the skeleton until ~70% of home data has arrived so
  // slow networks don't flash the empty "new user" home before trips load.
  const skipGate =
    previewExisting || (!authLoading && !user?.onboardingComplete);
  // Revisits: trips already in the store count as arrived (no skeleton flash).
  const tripsReady = tripsFetched || trips.length > 0;
  const hydrationSources = skipGate
    ? []
    : [
        { ready: tripsReady, weight: 3 },
        {
          ready: tripsReady && (trips.length === 0 || membersKey === tripIdsKey),
          weight: 1,
        },
        { ready: notificationsFetched, weight: 1 },
      ];

  return (
    <>
      <PreHydrationGate
        tone="light"
        sources={hydrationSources}
        skeleton={<HomeSkeleton />}
      >
        {home}
      </PreHydrationGate>
      <GroupCreatedFlow />
    </>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={<PreHydrationFallback tone="light" skeleton={<HomeSkeleton />} />}
    >
      <DashboardContent />
    </Suspense>
  );
}
