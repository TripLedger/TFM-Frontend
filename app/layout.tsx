import type { Metadata, Viewport } from "next";
import { GeistSans, bricolage, playfair } from "@/lib/fonts";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { AppProviders } from "@/components/providers/AppProviders";
import { ServiceWorkerRegistration } from "@/components/pwa/ServiceWorkerRegistration";
import { cn } from "@/lib/utils";
import { IMAGE_REVEAL_SCRIPT } from "@/components/media/imageReady";
import "./globals.css";

const SITE_DESCRIPTION =
  "The social spending app for young Nigerians — split the bill, settle up, discover where to go.";

function siteUrl(): URL | undefined {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "");
  try {
    return raw ? new URL(raw) : undefined;
  } catch {
    return undefined;
  }
}

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: "Tabr",
  description: SITE_DESCRIPTION,
  // Link previews in WhatsApp / X / iMessage use these — without them chats
  // show a blank or generic globe card instead of the Tabr brand.
  openGraph: {
    type: "website",
    siteName: "Tabr",
    title: "Tabr",
    description: SITE_DESCRIPTION,
    images: [{ url: "/icon-512.png?v=2", width: 512, height: 512, alt: "Tabr" }],
  },
  twitter: {
    card: "summary",
    title: "Tabr",
    description: SITE_DESCRIPTION,
    images: ["/icon-512.png?v=2"],
  },
  // ?v=2 busts the 1-year immutable cache after the switch to the Tabr ring logo.
  icons: {
    icon: [
      { url: "/favicon.ico?v=2", sizes: "any" },
      { url: "/favicon.svg?v=2", type: "image/svg+xml" },
      { url: "/favicon.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16.png?v=2", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/icon-512.png?v=2", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Tabr",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0A0714",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={cn(
        "dark",
        GeistSans.variable,
        playfair.variable,
        bricolage.variable
      )}
      suppressHydrationWarning
    >
      <head>
        {/* Must run before any <img> is parsed — see components/media. */}
        <script dangerouslySetInnerHTML={{ __html: IMAGE_REVEAL_SCRIPT }} />
        <link
          rel="preload"
          href="/fonts/inter-latin-wght-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider>
          <AppProviders>{children}</AppProviders>
        </ThemeProvider>
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
