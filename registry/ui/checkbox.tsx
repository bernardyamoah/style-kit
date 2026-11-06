"use client"

// shadcn/ui's checkbox (MIT, shadcn), in style-kit's tokens. Imported by scripts/import-shadcn.mjs.

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "cn"
import { CheckIcon } from "lucide-react"

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-(--control-size) shrink-0 items-center justify-center border-control bg-surface transition-colors outline-none after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-45 aria-invalid:border-danger data-checked:border-control-checked group-has-disabled/field:opacity-45 focus-visible:[outline:var(--focus-ring)] focus-visible:outline-offset-(--focus-offset) rounded-control text-control-on-ink data-checked:bg-control-on",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-[calc(var(--control-size)-6px)]"
      >
        <CheckIcon
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
