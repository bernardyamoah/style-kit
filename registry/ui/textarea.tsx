// shadcn/ui's textarea (MIT, shadcn), in style-kit's tokens. Imported by scripts/import-shadcn.mjs.
import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-input shadow-input border-input bg-surface px-3.5 py-[11px] font-input transition-colors outline-none placeholder:text-ink-soft disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger dark:aria-invalid:border-danger/50 shadow-input focus-visible:[outline:var(--focus-ring)] focus-visible:outline-offset-(--focus-offset)",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
