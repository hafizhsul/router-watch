import { useState } from "react";

interface GatewayBadgeProps {
  name: string;
  code: string;
  favicon?: string;
  className?: string;
}

/**
 * Displays the gateway's bundled local favicon when available, falling back
 * cleanly to its 3-letter code badge if missing or blocked.
 */
export function GatewayBadge({
  name,
  code,
  favicon,
  className = "h-10 w-10 rounded-xl bg-[#1A1615] border border-white/[0.09] text-[12px] text-[#F5F2F0]",
}: GatewayBadgeProps) {
  const [failed, setFailed] = useState(false);

  if (favicon && !failed) {
    return (
      <span
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center overflow-hidden ${className}`}
      >
        <img
          src={favicon}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      </span>
    );
  }

  return (
    <span
      aria-label={name}
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center font-mono font-semibold ${className}`}
    >
      {code}
    </span>
  );
}
