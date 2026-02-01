"use client";

import { useState, useEffect } from 'react';

export function LiveDateTime() {
  // ✅ FIX 1: Initialize state with `null`. This ensures the server and initial client render are the same (they both render nothing).
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    // This code only runs on the client, after the component has safely mounted.
    
    // Set the time for the very first time.
    setCurrentTime(new Date()); 
    
    // Set up the interval to update the time every second.
    const timerId = setInterval(() => setCurrentTime(new Date()), 1000);

    // Clean up the interval when the component is unmounted.
    return () => clearInterval(timerId);
  }, []); // The empty dependency array [] means this effect runs only once on mount.

  // ✅ FIX 2: If `currentTime` is still null, don't render anything (or render a placeholder).
  // This prevents the mismatch during the initial render.
  if (!currentTime) {
    return (
      <div className="text-sm text-muted-foreground w-[250px] h-[37px]">
        {/* Render a placeholder or nothing to prevent layout shift */}
         
      </div>
    );
  }

  // Once currentTime is set on the client, this part will render.
  const formattedDate = currentTime.toLocaleString("en-IN", {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const formattedTime = currentTime.toLocaleString("en-IN", {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  return (
    <div className="text-sm text-muted-foreground">
      <p className="font-medium">{formattedDate}</p>
      <p className="font-mono text-xs tracking-wider">{formattedTime}</p>
    </div>
  );
}