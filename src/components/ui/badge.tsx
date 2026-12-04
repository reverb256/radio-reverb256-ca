import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "live" | "active" | "private" | "default"
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, ...props }, ref) => {
    const variants = {
      live: "bg-accent/10 text-accent-foreground",
      active: "bg-primary/10 text-primary-foreground",
      private: "bg-muted/50 text-muted-foreground",
      default: "bg-secondary text-secondary-foreground",
    }
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          variants[variant],
          className,
        )}
        {...props}
      />
    )
  },
)
Badge.displayName = "Badge"
