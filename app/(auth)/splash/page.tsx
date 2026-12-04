"use client";

import { AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { SplashScreen } from "@/features/auth";
import { useAuthStore, type AuthUser } from "@/store/authStore";

function destinationForUser(user: AuthUser | null) {
  if (!user) return "/onboarding";
  if (!user.onboardingComplete) return "/onboarding/setup";
  return "/dashboard";
}

export default function SplashPage() {
  const router = useRouter();
  const [visible, setVisible] = useState(true);

  const handleExitComplete = useCallback(() => {
    router.replace(destinationForUser(useAuthStore.getState().user));
  }, [router]);

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {visible ? (
        <SplashScreen key="tabr-splash" onComplete={() => setVisible(false)} />
      ) : null}
    </AnimatePresence>
  );
}
