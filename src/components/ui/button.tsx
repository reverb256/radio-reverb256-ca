import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { className } from "clsx"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        accent:
          "bg-primary text-primary-foreground hover:bg-primary/90",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outlineDestructive:
          "border border-input bg-background hover:bg-destructive/10 hover:text-destructive",
      },
    },
    defaultVariants: {
      variant: "accent",
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    React.ComponentPropsWithoutRef<typeof Slot> {
  variant?: "accent" | "outline" | "destructive" | "outlineDestructive"
}

export const Button = React.forwardRef<
  HTMLButtonElement,
  ButtonProps
>(({ className, variant, ...props }, ref) => (
  <button
    className={cn(buttonVariants({ variant }), className)}
    ref={ref}
    {...props}
  />
))
Button.displayName = "Button"
