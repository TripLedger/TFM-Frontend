"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { PreHydrationGate } from "@/components/hydration";
import { GroupDetailSkeleton } from "./GroupDetailSkeleton";
import { ShareWithFriendsOverlay } from "@/features/home";
import { GroupDetailHero } from "./GroupDetailHero";
import { GroupDetailSheet, type GroupDetailSheetSnap } from "./GroupDetailSheet";
import { GroupDetailTabs, type GroupDetailTab } from "./GroupDetailTabs";
import { GroupFriendsPanel } from "./GroupFriendsPanel";
import { GroupTripsPanel } from "./GroupTripsPanel";
import {
  getPreviewGroupFriendsMembers,
  getPreviewGroupTrip,
  getPreviewGroupTripCount,
  getPreviewGroupTrips,
  isPreviewGroupTripId,
  membersToGroupViews,
} from "./mockGroupFriendsData";
import {
  useAddToast,
  useCreatedTripDraftStore,
  useTripMembers,
  useTripStore,
  useTrips,
  useTripsLoading,
} from "@/store";
import type { Trip } from "@/types";

interface GroupDetailScreenProps {
  tripId: string;
}

export function GroupDetailScreen({ tripId }: GroupDetailScreenProps) {
  const addToast = useAddToast();
  const searchParams = useSearchParams();
  const trips = useTrips();
  const storeMembers = useTripMembers();
  const isLoading = useTripsLoading();
  const draftsById = useCreatedTripDraftStore((s) => s.draftsById);
  const hydrateDraft = useCreatedTripDraftStore((s) => s.hydrateDraft);
  const draftsForGroup = useCreatedTripDraftStore((s) => s.draftsForGroup);

  const initialTab =
    searchParams.get("tab") === "trips" ? "trips" : "friends";
  const [activeTab, setActiveTab] = useState<GroupDetailTab>(initialTab);
  const [sheetSnap, setSheetSnap] = useState<GroupDetailSheetSnap>("mid");
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const isPreview = isPreviewGroupTripId(tripId);

  const [detailFetchedFor, setDetailFetchedFor] = useState<string | null>(null);

  useEffect(() => {
    if (isPreview) return;
    let cancelled = false;
    void useTripStore
      .getState()
      .fetchTripDetail(tripId)
      .finally(() => {
        if (!cancelled) setDetailFetchedFor(tripId);
      });
    return () => {
      cancelled = true;
    };
  }, [tripId, isPreview]);

  useEffect(() => {
    hydrateDraft();
  }, [hydrateDraft]);

  const trip: Trip | null = useMemo(() => {
    if (isPreview) return getPreviewGroupTrip(tripId);
    const fromStore = useTripStore.getState().activeTrip;
    if (fromStore?.id === tripId) return fromStore;
    return trips.find((entry) => entry.id === tripId) ?? null;
  }, [isPreview, tripId, trips]);

  const memberViews = useMemo(() => {
    if (isPreview) return getPreviewGroupFriendsMembers(tripId);
    return membersToGroupViews(storeMembers);
  }, [isPreview, tripId, storeMembers]);

  const outingCount = useMemo(
    () => draftsForGroup(tripId).length,
    [draftsForGroup, tripId, draftsById]
  );

  const tripCount = isPreview
    ? getPreviewGroupTripCount(tripId)
    : outingCount;

  const groupTrips = isPreview ? getPreviewGroupTrips(tripId) : [];

  // Pre-hydration: trip header (1) + member list (2); the gate also waits on
  // the hero cover and on-screen avatars before revealing the page.
  const detailFetched = detailFetchedFor === tripId;
  const membersCached = storeMembers.some((m) => m.tripId === tripId);
  const hydrationSources = isPreview
    ? []
    : [
        { ready: Boolean(trip) || detailFetched, weight: 1 },
        { ready: detailFetched || (Boolean(trip) && membersCached), weight: 2 },
      ];

  const openInvite = () => {
    setMenuOpen(false);
    setShareOpen(true);
  };

  const gate = (content: ReactNode) => (
    <PreHydrationGate
      tone="light"
      sources={hydrationSources}
      resetKey={tripId}
      skeleton={<GroupDetailSkeleton />}
    >
      {content}
    </PreHydrationGate>
  );

  if (!trip) {
    return gate(
      isLoading ? null : (
        <div className="flex min-h-dvh flex-1 items-center justify-center bg-[var(--new-bg,#FAFAFA)] px-6">
          <p className="text-center text-[14px] text-[#716D7D]">Group not found.</p>
        </div>
      )
    );
  }

  return gate(
    <>
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[var(--new-bg,#FAFAFA)]">
        <GroupDetailHero
          groupName={trip.name}
          friendCount={memberViews.length}
          tripCount={tripCount}
          sheetExpanded={sheetSnap === "full"}
          menuOpen={menuOpen}
          onToggleMenu={() => setMenuOpen((open) => !open)}
          onCloseMenu={() => setMenuOpen(false)}
          onEditGroup={() => {
            setMenuOpen(false);
            addToast({
              message: "Edit group is coming soon.",
              variant: "info",
              duration: 2500,
            });
          }}
          onInviteFriends={openInvite}
          onLeaveGroup={() => {
            setMenuOpen(false);
            addToast({
              message: "Leave group is coming soon.",
              variant: "info",
              duration: 2500,
            });
          }}
        />

        <GroupDetailSheet
          snap={sheetSnap}
          onSnapChange={setSheetSnap}
          header={
            <GroupDetailTabs active={activeTab} onChange={setActiveTab} />
          }
        >
          {activeTab === "friends" ? (
            <GroupFriendsPanel
              members={memberViews}
              onInviteFriends={openInvite}
            />
          ) : (
            <GroupTripsPanel groupId={tripId} trips={groupTrips} />
          )}
        </GroupDetailSheet>
      </div>

      <ShareWithFriendsOverlay
        open={shareOpen}
        inviteToken={trip.inviteToken}
        tripName={trip.name}
        onClose={() => setShareOpen(false)}
      />
    </>
  );
}
