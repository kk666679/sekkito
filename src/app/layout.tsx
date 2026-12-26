import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { DeepLinkListener } from "@/components/DeepLinkListener";
import { NativeBootstrap } from "@/components/NativeBootstrap";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { SyncOnReconnect } from "@/components/SyncOnReconnect";
import { BottomNav } from "@/components/BottomNav";
import { SiteHeader } from "@/components/SiteHeader";
import { Keaster } from "@/components/ui/toast";
import { KeoltipPenyedia } from "@/components/ui/tooltip";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SEKKITO — Beli. Perjalanan. Tempah. Satu Platform.",
  description:
    "SEKKITO ialah ekosistem gaya hidup digital Malaysia yang menghubungkan perdagangan berbilang vendor, e-panggilan and e-tempahan dalam satu platform lancar.",
  applicationName: "SEKKITO",
  manifest: "/manifest.json",
  openGraph: {
    title: "SEKKITO — Satu Platform. Tiga Dunia. Peluang Tanpa Had.",
    description:
      "Beli jenama kegemaran anda, ke mana sahaja anda perlu pergi, and tempah pengalaman hidup — semuanya dengan SEKKITO.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050505",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ms" className={jakarta.variable} data-scroll-behavior="smooth">
      <body className="font-sans text-foreground antialiased">
        <ErrorBoundary>
          <KeoltipPenyedia>
            <Keaster>
              <SyncOnReconnect />
              <DeepLinkListener />
              <NativeBootstrap />
              <div className="relative z-10 min-h-screen">
                <SiteHeader />
                {children}
              </div>
              <BottomNav />
            </Keaster>
          </KeoltipPenyedia>
        </ErrorBoundary>
      </body>
    </html>
  );
}
