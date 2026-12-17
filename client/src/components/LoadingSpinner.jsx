import React from 'react';

export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-[#AAB2C0]">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-[#FF513F]" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
