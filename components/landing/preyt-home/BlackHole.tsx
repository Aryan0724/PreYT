"use client";

import { useEffect, useRef } from "react";
import {
  BLACK_HOLE_MASK_D,
  BLACK_HOLE_MASKED_RINGS,
  BLACK_HOLE_RAYS,
  BLACK_HOLE_STREAKERS,
  BLACK_HOLE_TOP_RINGS,
} from "./data/blackHoleSvg";

const preytLogoDarkBg = "/landing/preyt-logo-dark-bg.png";
const preytLogoLightBg = "/landing/preyt-logo-light.png";
const preytMarkDarkBg = "/landing/preyt-mark-dark-bg.png";

export function BlackHole() {
  const meshRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;
    rafId = window.requestAnimationFrame(() => {
      const meshPaths = meshRef.current?.querySelectorAll<SVGPathElement>("path");
      let streakerIdx = 0;
      meshPaths?.forEach((path, index) => {
        path.removeAttribute("opacity");
        path.removeAttribute("stroke-dasharray");
        path.removeAttribute("stroke-dashoffset");
        path.style.transform = "";
        if (index < 17) {
          path.classList.add("black-hole-ring");
          path.style.setProperty("--bh-delay", `${((index % 17) * 0.24).toFixed(2)}s`);
        } else if (path.getAttribute("stroke-width") === "2") {
          path.setAttribute("pathLength", "1");
          path.classList.add("black-hole-streaker");
          const dur = 3.8 + (streakerIdx % 5) * 0.65;
          const delay = -((streakerIdx * 0.62) % dur);
          path.style.setProperty("--bh-streak-dur", `${dur.toFixed(2)}s`);
          path.style.setProperty("--bh-streak-delay", `${delay.toFixed(2)}s`);
          streakerIdx += 1;
        } else {
          path.classList.add("black-hole-ray");
        }
      });
    });

    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="black-hole" aria-hidden="true">
      <div className="black-hole-glow" />
      <div className="black-hole-lines" ref={meshRef}>
        <svg
          aria-hidden="true"
          focusable="false"
          width="100%"
          height="100%"
          viewBox="867 0 2400 1080"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g>
            {BLACK_HOLE_TOP_RINGS.map((d, i) => (
              <path key={`tr-${i}`} strokeWidth="1" className="cls-1" d={d} />
            ))}
            <g mask="url(#mask0_1541_20745)">
              {BLACK_HOLE_MASKED_RINGS.map((d, i) => (
                <path key={`mr-${i}`} strokeWidth="1" className="cls-1" d={d} />
              ))}
            </g>
            <mask
              id="mask0_1541_20745"
              maskUnits="userSpaceOnUse"
              x="1643"
              y="455"
              width="849"
              height="225"
            >
              <path d={BLACK_HOLE_MASK_D} fill="#D9D9D9" />
            </mask>
          </g>
          <g>
            {BLACK_HOLE_STREAKERS.map((d, i) => (
              <path key={`st-${i}`} strokeWidth="2" className="cls-1" d={d} />
            ))}
          </g>
          <g>
            {BLACK_HOLE_RAYS.map((d, i) => (
              <path key={`ry-${i}`} strokeWidth="1" className="cls-1" d={d} />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}

export function BrandLogo({
  size = "md",
  variant = "dark",
}: {
  size?: "sm" | "md";
  variant?: "dark" | "light";
}) {
  return (
    <img
      src={variant === "light" ? preytLogoLightBg : preytLogoDarkBg}
      alt="preYT"
      className={`brand-logo ${size === "sm" ? "brand-logo-sm" : ""}`}
    />
  );
}

export function BrandMark({ large = false }: { large?: boolean }) {
  return (
    <img
      src={preytMarkDarkBg}
      alt=""
      aria-hidden="true"
      className={`brand-mark-img ${large ? "brand-mark-lg" : ""}`}
    />
  );
}
