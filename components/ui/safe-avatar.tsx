"use client"

import React, { useState, useEffect } from "react"

interface SafeAvatarProps {
  src?: string | null
  alt: string
  fallbackText?: string
  fallbackIcon?: React.ReactNode
  className?: string
  width?: number
  height?: number
  fallbackClassName?: string
}

export function SafeAvatar({
  src,
  alt,
  fallbackText,
  fallbackIcon,
  className = "w-8 h-8 rounded-full object-cover",
  width = 32,
  height = 32,
  fallbackClassName = "w-8 h-8 rounded-full bg-red-100 text-red-600 font-bold flex items-center justify-center text-xs shrink-0"
}: SafeAvatarProps) {
  const [error, setError] = useState(false)

  // Reset error if src changes
  useEffect(() => {
    setError(false)
  }, [src])

  if (!src || error) {
    return (
      <div className={fallbackClassName} aria-label={alt}>
        {fallbackIcon ? fallbackIcon : (fallbackText || alt || "C").trim().charAt(0).toUpperCase()}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      referrerPolicy="no-referrer"
      onError={() => setError(true)}
      className={className}
    />
  )
}
