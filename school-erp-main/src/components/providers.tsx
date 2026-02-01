// src/components/providers.tsx
"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import React from "react";
// import { FluentProvider, webLightTheme } from "@fluentui/react-components"; // Only if actively using Fluent UI context-needy components

export function AppProviders({ children }: { children: React.ReactNode;}) {
  return (
    // <FluentProvider theme={webLightTheme}> // If using Fluent
      <NextThemesProvider
        attribute="class" // This matches darkMode: "class" in tailwind.config and .dark selector in globals.css
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        {children}
      </NextThemesProvider>
    // </FluentProvider>
  );
}