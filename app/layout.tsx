import { Sidebar } from "@/features/sidebar/Sidebar";
import { AuthProvider } from "@/features/auth/AuthContext";
import { DisplayNameGate } from "@/features/account/DisplayNameGate";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import { SITE_URL } from "@/lib/site";
import "./globals.css";
import { IBM_Plex_Sans, IBM_Plex_Sans_Condensed } from "next/font/google";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SpeedInsights } from "@vercel/speed-insights/next";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
});
const plexCondensed = IBM_Plex_Sans_Condensed({
  subsets: ["latin"],
  weight: "500",
  variable: "--font-plex-condensed",
});

const DESCRIPTION =
  "Reference, manage, and visualise keybinds / keyboard shortcuts interactively";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "kbvr",
    template: "%s | kbvr",
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "kbvr",
    title: "kbvr",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plexSans.variable} ${plexCondensed.variable}`}
    >
      <body suppressHydrationWarning className="bg-page text-sm text-ink">
        <ThemeProvider>
          <AuthProvider>
            <div className="flex min-h-dvh flex-col gap-2 p-2 lg:flex-row">
              <Sidebar />
              <DisplayNameGate />
              <div className="min-w-0 flex-1">{children}</div>
            </div>
          </AuthProvider>
        </ThemeProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
