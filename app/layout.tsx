import type { Metadata } from "next";
import {
  Fraunces,
  IBM_Plex_Mono,
  Instrument_Sans,
  JetBrains_Mono,
} from "next/font/google";
import ReduxProvider from "@/components/Providers/ReduxProvider";
import { ThemeWrapper } from "@/components/Providers/ThemeWrapper";
import { Toaster } from "@/components/ui/sonner";
import { currentUser } from "@clerk/nextjs/server";
import "./globals.css";
import { Footerdemo } from "@/components/ui/footer/footer-section";
import { ScrollNavigationMenu } from "@/components/ui/navbar/scroll-navigation-menu";
import { QueryProvider } from "@/components/Providers/QueryProvider";

// Mix (ARY-181 softened): ONE shared Editorial foundation everywhere —
// Fraunces (display), Instrument Sans (body), IBM Plex Mono (data) in both
// scopes. JetBrains Mono loads only for Arena .tnum tabular numerals
// (timers/scores in practice content). See design-system/screens/README.md.
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], weight: ["600", "700"] });
const instrumentSans = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const ibmPlexMono = IBM_Plex_Mono({ variable: "--font-ibm", subsets: ["latin"], weight: ["500", "600"] });
const jetbrainsMono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["500", "700"] });

export const metadata: Metadata = {
  title: "UPSC Overflow | Aryan Srivastava",
  description: "A community platform for UPSC aspirants",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await currentUser();

  return (
    <ReduxProvider>
      <html lang="en" suppressHydrationWarning={true}>
        <head>
          {/* <script src="http://localhost:8097"></script> */}
        </head>
        <body
          className={`${fraunces.variable} ${instrumentSans.variable} ${ibmPlexMono.variable} ${jetbrainsMono.variable} antialiased w-screen min-h-screen overflow-x-hidden relative always-show-scrollbar`}
          suppressHydrationWarning={true}
        >
          <ThemeWrapper>
            <main className="container mx-auto flex-1 flex flex-col items-center justify-center overflow-x-hidden pt-12 min-[640px]:pt-26 always-show-scrollbar pb-8">
              {/* [data-chrome]: shared chrome stays on Editorial tokens even on Arena routes (ARY-181 chrome lock in globals.css). */}
              <div data-chrome className="w-full">
                <ScrollNavigationMenu />
              </div>
              <QueryProvider>{children}</QueryProvider>
              <Toaster />
            </main>
            <div data-chrome>
              <Footerdemo />
            </div>
          </ThemeWrapper>
        </body>
      </html>
    </ReduxProvider>
  );
}
