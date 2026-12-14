"use client";

import { RootState } from "@/lib/redux/store";
import { useSelector } from "react-redux";
import { ClerkProvider } from "@clerk/nextjs";
import { dark, shadcn } from "@clerk/themes";
import { GridBackground } from "../ui/grid-background";
import { ConvexClientProvider } from "./ConvexClientProvider";
import { usePathname } from "next/navigation";
import { designForPathname } from "@/lib/design-scope";

export function ThemeWrapper({ children }: { children: React.ReactNode }) {
  const isDarkMode = useSelector((state: RootState) => state.theme.isDarkMode);
  const pathname = usePathname();
  const design = designForPathname(pathname);

  return (
    <ClerkProvider
      appearance={{
        baseTheme: isDarkMode ? dark : shadcn,
      }}
    >
      <ConvexClientProvider>
        <div
          data-design={design}
          className={`w-full text-foreground transition-all duration-300 ease-in-out ${
            isDarkMode ? "dark" : ""
          } overflow-x-hidden`}
        >
          {/* ARY-183: unused spotlight imports removed — they pulled `ogl`
              (hero-spotlight) and motion spotlight code into every page's
              bundle even though they were never rendered. */}
          <GridBackground />
          {children}
        </div>
      </ConvexClientProvider>
    </ClerkProvider>
  );
}
