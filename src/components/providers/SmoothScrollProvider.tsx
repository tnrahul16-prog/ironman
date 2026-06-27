'use client';

import { ReactLenis } from 'lenis/react';

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  // Safari-specific config (higher lerp, syncTouch: false) based on references
  const options = {
    lerp: 0.1,
    duration: 1.5,
    smoothWheel: true,
    syncTouch: false,
  };

  return (
    <ReactLenis root options={options}>
      {children}
    </ReactLenis>
  );
}
