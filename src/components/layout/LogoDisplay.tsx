// src/components/layout/LogoDisplay.tsx
"use client";

import Image from "next/image";
import React from "react";

interface LogoDisplayProps {
  src?: string | null;
  className?: string;
}

export function LogoDisplay({ src, className }: LogoDisplayProps) {
  const [error, setError] = React.useState(false);

  if (!src || error) return null;

  return (
    <Image
      src={src}
      alt="Preschool Logo"
      width={24}
      height={24}
      className={className}
      onError={() => setError(true)}
    />
  );
}
