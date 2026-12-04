import * as React from "react"
import { cn } from "@/lib/utils"

export interface TypographyProps extends React.HTMLAttributes<HTMLParagraphElement> {
  asChild?: boolean
  variant?: "hero" | "display" | "title" | "lead" | "small" | "micro"
}

const Typography = React.forwardRef<
  HTMLParagraphElement,
  TypographyProps
>(({ className, asChild, variant, ...props }, ref) => {
  const Comp = asChild ? React.Fragment : "p"
  const variants = {
    hero: "text-hero font-display leading-[0.95] tracking-[0.01em]",
    display: "text-display font-display leading-[1] tracking-[0.01em]",
    title: "text-title font-display leading-[1.15]",
    lead: "text-lead leading-[1.6]",
    small: "text-small leading-[1.5]",
    micro: "text-micro leading-[1.4]",
  }
  return (
    <Comp
      ref={ref}
      className={cn(variants[variant], className)}
      {...props}
    />
  )
})
Typography.displayName = "Typography"

export default Typography
