'use client';

export function LivingBg() {
  return (
    <div className="living-bg pointer-events-none fixed inset-0 -z-10" aria-hidden>
      <div className="blob blob-a" />
      <div className="blob blob-b" />
      <div className="blob blob-c" />
      <div className="noise" />
    </div>
  );
}
