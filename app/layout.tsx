import type { Metadata } from "next";
import "./globals.css";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import GoogleAnalyticsPageView from "@/components/GoogleAnalyticsPageView";
import InternalAnalyticsTracker from "@/components/InternalAnalyticsTracker";
export const metadata: Metadata = {
  title: "NoReception",
  description: "QR-based digital reception demo for hotel and rental guests.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <GoogleAnalytics />
        <GoogleAnalyticsPageView />
        <InternalAnalyticsTracker />
        {children}
      </body>
    </html>
  );
}
