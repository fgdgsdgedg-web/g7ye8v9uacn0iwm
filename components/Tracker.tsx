'use client';

import { useEffect } from 'react';

export function Tracker() {
  useEffect(() => {
    const payload = {
      path: window.location.pathname,
      lang: navigator.language,
      screen: `${screen.width}x${screen.height}`,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      platform: navigator.platform || ''
    };
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(() => {});
  }, []);
  return null;
}
