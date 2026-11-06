import type { ComponentProps } from 'react'
import { cn } from 'cn'

// shadcn's Label, in the style's field-label type. Next to a checkbox, radio or
// switch it reads as an item instead (quiet serif's field labels are mono caps).

function Label({ className, ...props }: ComponentProps<'label'>) {
  return (
    <label
      data-slot="label"
      className={cn(
        'flex items-center gap-2 font-field-label text-ink select-none peer-data-[slot=checkbox]:font-item peer-data-[slot=radio-group-item]:font-item peer-data-[slot=switch]:font-item peer-data-[slot]:normal-case peer-data-[slot]:tracking-normal group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

export { Label }
