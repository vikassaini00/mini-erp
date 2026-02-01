// src/components/ClientLayout.tsx

"use client";

import React, { useState } from "react";
// 1. Import what you need from Griffel
import { RendererProvider, createDOMRenderer } from "@griffel/react";
import type { GriffelRenderer } from "@griffel/react";

// This component now manages the creation of the renderer.
export default function ClientLayout({ children }: { children: React.ReactNode }) {
  
  // 2. Use `useState` to create the renderer instance only once.
  // This is the recommended pattern to avoid creating a new renderer on every re-render.
  const [renderer] = useState<GriffelRenderer>(() => createDOMRenderer());

  // 3. Pass the created renderer instance to the provider.
  return <RendererProvider renderer={renderer}>{children}</RendererProvider>;
}