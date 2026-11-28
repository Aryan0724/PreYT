"use client";

export function HorizonFlare({ direction }: { direction: "down" | "up" }) {
  const isDown = direction === "down";
  return (
    <div
      className={`horizon-flare ${isDown ? "horizon-flare-down" : "horizon-flare-up"}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="horizon-svg"
      >
        <defs>
          <radialGradient id={`flare-glow-${direction}`} cx="50%" cy={isDown ? "100%" : "0%"} r="68%">
            <stop offset="0%" stopColor="#ff4a52" stopOpacity="0.9" />
            <stop offset="32%" stopColor="#e50914" stopOpacity="0.65" />
            <stop offset="65%" stopColor="#58060c" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0a0a0a" stopOpacity="0" />
          </radialGradient>
          <filter id={`flare-blur-${direction}`} x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>

        {/* Soft atmospheric solar-crimson halo along the curved horizon */}
        <path
          d={
            isDown
              ? "M-80,240 Q720,-35 1520,240 L1520,240 L-80,240 Z"
              : "M-80,0 Q720,275 1520,0 L1520,0 L-80,0 Z"
          }
          fill={`url(#flare-glow-${direction})`}
          filter={`url(#flare-blur-${direction})`}
        />

        {/* Crisp sculpted event-horizon crest */}
        <path
          d={
            isDown
              ? "M-40,240 Q720,40 1480,240 L1480,245 L-40,245 Z"
              : "M-40,0 Q720,200 1480,0 L1480,-5 L-40,-5 Z"
          }
          fill="#0a0a0a"
        />

        {/* Thin luminous crimson rim highlight */}
        <path
          d={isDown ? "M-40,240 Q720,40 1480,240" : "M-40,0 Q720,200 1480,0"}
          fill="none"
          stroke="#ff3b44"
          strokeOpacity="0.65"
          strokeWidth="3"
          filter={`url(#flare-blur-${direction})`}
        />
      </svg>
    </div>
  );
}
