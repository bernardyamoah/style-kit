import type { ComponentProps } from 'react'
import { cn } from 'cn'

// shadcn's Input, in the style's tokens. 16px or more (font-input), so iOS
// doesn't zoom into the field.

function Input({ className, type, ...props }: ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'w-full min-w-0 font-input text-ink bg-surface border-input rounded-input shadow-input px-3.5 py-[11px] outline-none',
        'transition-[border-color] duration-(--dur-fast) ease-[ease] placeholder:text-ink-soft placeholder:opacity-80',
        'file:border-0 file:bg-transparent file:font-input file:text-ink',
        'focus-visible:border-input-focus focus-visible:outline-1 focus-visible:outline-input-focus',
        'aria-invalid:border-danger disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-wash disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
