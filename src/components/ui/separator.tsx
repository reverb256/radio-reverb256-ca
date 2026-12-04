import * as React from "react"
import { cn } from "@/lib/utils"

export interface SeparatorProps
  extends React.HTMLAttributes<HTMLHRElement> {
  orientation?: "horizontal" | "vertical"
  className?: string
}

export const Separator = React.forwardRef<
  HTMLHRElement,
  SeparatorProps
>(({ className, orientation = "horizontal", ...props }, ref) => {
  return (
    <hr
      ref={ref}
      className={cn(
        "relative w-full bg-border",
        orientation === "vertical" ? "h-full w-px" : "h-[1px] w-full",
        className,
      )}
      {...props}
    />
  )
})
Separator.displayName = "Separator"

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "destructive"
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="alert"
        className={cn(
          "relative rounded-lg border p-4 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-current [&>svg]:w-4 [&>svg]:h-4",
          variant === "default"
            ? "border-input bg-background text-foreground"
            : "border-destructive/50 bg-destructive text-destructive-foreground",
          className,
        )}
        {...props}
      />
    )
  },
)
Alert.displayName = "Alert"

export interface AlertTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}
export const AlertTitle = React.forwardRef<HTMLHeadingElement, AlertTitleProps>(
  ({ className, ...props }, ref) => (
    <h2
      ref={ref}
      className={cn(
        "mb-1 font-semibold leading-none tracking-tight",
        className,
      )}
      {...props}
    />
  ),
)
AlertTitle.displayName = "AlertTitle"

export interface AlertDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}
export const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  AlertDescriptionProps
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm [&_p]:leading-relaxed", className)}
    {...props}
  />
),
)
AlertDescription.displayName = "AlertDescription"
