import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { AppProviders } from "@/app/providers";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "NeexMeet — AI-Powered Team Execution System",
    template: "%s | NeexMeet",
  },
  description: "NeexMeet is an AI-powered team execution platform where every action is visible, trackable, and accountable. Rooms, Meetings, Workspace, Pulse, and Presence in one place.",
  keywords: ["AI meetings", "team collaboration", "task tracking", "meeting summary", "NeexMeet"],
  authors: [{ name: "NeexMeet" }],
  creator: "NeexMeet",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
  openGraph: {
    title: "NeexMeet — AI-Powered Team Execution System",
    description: "Every task has clear ownership. Every completion is tracked. Admin has full visibility.",
    siteName: "NeexMeet",
    type: "website",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NeexMeet",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="format-detection" content="telephone=no" />
      </head>
      <body className="antialiased">
        <AppProviders>{children}</AppProviders>
        <Script
          src="https://apnaai.online/chatBot.js"
          data-owner-id="usr_119633539883861273"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
