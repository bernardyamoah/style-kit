"use client"

// shadcn/ui's toggle (MIT, shadcn), in style-kit's tokens. Imported by scripts/import-shadcn.mjs.

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center gap-1 rounded-input font-item whitespace-nowrap transition-[color,background-color,border-color,opacity,transform,box-shadow] outline-none hover:bg-wash hover:text-ink active:not-disabled:press disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-danger aria-pressed:bg-toggle-on data-[state=on]:bg-toggle-on [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 focus-visible:[outline:var(--focus-ring)] focus-visible:outline-offset-(--focus-offset)",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-toggle bg-surface shadow-button aria-pressed:shadow-none",
      },
      size: {
        default:
          "h-10 min-w-10 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        sm: "h-7 min-w-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
