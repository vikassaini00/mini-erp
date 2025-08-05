'use client';

import { useState, useEffect } from 'react';

// This component safely renders a localized time string on the client
// to prevent server-client hydration mismatches.
export function TimeDisplay({ isoTime }: { isoTime: string }) {
  const [timeString, setTimeString] = useState('');

  useEffect(() => {
    // This effect runs only on the client, after the initial render.
    setTimeString(new Date(isoTime).toLocaleTimeString());
  }, [isoTime]);

  // On the server and initial client render, this returns an empty string.
  // After hydration, it updates to the client's formatted time.
  return <>{timeString}</>;
}