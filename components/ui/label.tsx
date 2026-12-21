import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Minimal label primitive (shadcn-compatible API) used by forms such as the
 * email capture modal. Plain HTML label — no Radix dependency needed.
 */
export interface LabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement> {}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
        className
      )}
      {...props}
    />
  )
)
Label.displayName = "Label"

export { Label }
