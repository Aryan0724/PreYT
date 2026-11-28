"use client"

import Image from "next/image"

export function PreytBrand({
  variant = "light",
  size = "md",
  className = "",
}: {
  variant?: "light" | "dark"
  size?: "sm" | "md" | "lg"
  className?: string
}) {
  const heightClass = size === "sm" ? "h-6" : size === "lg" ? "h-9" : "h-7"
  const src =
    variant === "dark"
      ? "/landing/preyt-logo-dark-bg.png"
      : "/landing/preyt-logo-light.png"

  return (
    <Image
      src={src}
      alt="PreYT"
      width={126}
      height={36}
      className={`${heightClass} w-auto object-contain select-none ${className}`.trim()}
      priority
      unoptimized
    />
  )
}
