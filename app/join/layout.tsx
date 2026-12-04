import type { Metadata } from "next";
import type { ReactNode } from "react";

const INVITE_DESCRIPTION =
  "Tap to join the trip and split costs with your crew on Tabr.";

export const metadata: Metadata = {
  title: "You're invited on Tabr",
  description: INVITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Tabr",
    title: "You're invited to a trip on Tabr",
    description: INVITE_DESCRIPTION,
    images: [{ url: "/icon-512.png?v=2", width: 512, height: 512, alt: "Tabr" }],
  },
  twitter: {
    card: "summary",
    title: "You're invited to a trip on Tabr",
    description: INVITE_DESCRIPTION,
    images: ["/icon-512.png?v=2"],
  },
};

export default function JoinLayout({ children }: { children: ReactNode }) {
  return <div className="phone-shell mobile-frame">{children}</div>;
}
