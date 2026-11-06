// shadcn/ui's switch (MIT, shadcn), in style-kit's tokens. Imported by scripts/import-shadcn.mjs.
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "cn"

function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex h-(--switch-h) w-(--switch-w) shrink-0 items-center rounded-full border-switch p-(--switch-pad) transition-[background-color] duration-(--dur-fast) ease-out outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-checked:bg-control-on data-unchecked:bg-control-off aria-invalid:border-danger data-disabled:cursor-not-allowed data-disabled:opacity-45 focus-visible:[outline:var(--focus-ring)] focus-visible:outline-offset-(--focus-offset)",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-(--switch-thumb) rounded-full bg-switch-thumb-bg border-switch-thumb shadow-switch-thumb transition-transform duration-(--dur-fast) ease-out data-checked:translate-x-(--switch-travel) data-unchecked:translate-x-0 motion-reduce:transition-none"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
