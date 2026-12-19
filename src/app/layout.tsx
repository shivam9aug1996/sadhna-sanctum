import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sadhana Sanctum — Naam Jap",
  description: "Immersive Hindu Naam Jap digital mala, voice chanting, breath lotus, and likhita jap.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Naam Jap",
  },
};

export const viewport: Viewport = {
  themeColor: "#0D0806",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex items-center justify-center min-h-dvh bg-[#070403]">
        <div className="relative h-dvh w-full min-w-0 max-w-[430px] max-h-[932px] overflow-hidden bg-[#0D0806] shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,193,94,0.14)] sm:rounded-[28px]">
          {children}
        </div>
      </body>
    </html>
  );
}
