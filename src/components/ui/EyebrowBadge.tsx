import React from 'react';

interface EyebrowBadgeProps {
  children: React.ReactNode;
}

export function EyebrowBadge({ children }: EyebrowBadgeProps) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/40 px-3 py-1.5 text-[10px] font-medium tracking-wider text-zinc-500 uppercase shadow-sm backdrop-blur-md">
      {children}
    </span>
  );
}
