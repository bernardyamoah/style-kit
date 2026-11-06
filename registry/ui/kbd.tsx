// shadcn/ui's kbd (MIT, shadcn), in style-kit's tokens. Imported by scripts/import-shadcn.mjs.
import { cn } from "cn"

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-6 w-fit min-w-6 items-center justify-center gap-1 rounded-[6px] bg-kbd-bg border-kbd shadow-kbd px-1.5 font-mono text-xs text-ink-soft select-none in-data-[slot=tooltip-content]:bg-paper/20 in-data-[slot=tooltip-content]:text-paper [&_svg:not([class*=size-])]:size-3",
        className
      )}
      {...props}
    />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }
