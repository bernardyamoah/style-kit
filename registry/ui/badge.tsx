import { cloneElement, isValidElement } from 'react'
import type { ComponentProps, ReactElement } from 'react'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import './badge.css'

// shadcn's Badge, in the style's tokens: a word of status, read rather than
// clicked. One extra variant, "live": a dot that pulses once, announced politely.

const badgeVariants = cva(
  'group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap px-[11px] py-[5px] rounded-pill font-badge border-badge ' +
    'focus-visible:[outline:var(--focus-ring)] focus-visible:outline-offset-(--focus-offset) [&>svg]:pointer-events-none [&>svg]:size-3!',
  {
    variants: {
      variant: {
        default: 'bg-badge-accent-bg text-badge-accent-fg',
        secondary: 'bg-badge-bg text-badge-fg',
        destructive: 'bg-[color-mix(in_oklab,var(--danger),transparent_88%)] text-danger',
        outline: 'bg-badge-neutral-bg text-badge-neutral-fg',
        ghost: 'border-transparent bg-transparent text-ink-soft',
        link: 'border-transparent bg-transparent px-0 text-accent-text underline underline-offset-4',
        live: 'bg-badge-live-bg text-badge-live-fg',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

type BadgeProps = ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & {
    /** Render as another element, shadcn's Base UI way: render={<a href="/" />} */
    render?: ReactElement
    /** Or the Radix way: the child becomes the badge */
    asChild?: boolean
  }

function Badge({ className, variant = 'default', render, asChild = false, children, ...props }: BadgeProps) {
  const live = variant === 'live'
  const shared = { 'data-slot': 'badge', 'data-variant': variant, ...(live ? { role: 'status', 'aria-live': 'polite' as const } : {}), ...props }
  const classes = cn(badgeVariants({ variant }), className)
  const content = (
    <>
      {live && <span className="sk-badge__dot size-[7px] rounded-full bg-live" aria-hidden="true" />}
      {children}
    </>
  )
  const target = render ?? (asChild && isValidElement(children) ? children : null)
  if (isValidElement(target)) {
    const t = target as ReactElement<{ className?: string; children?: unknown }>
    return cloneElement(t, { ...shared, className: cn(classes, t.props.className), children: render ? (children ? content : t.props.children) : t.props.children } as object)
  }
  return (
    <span className={classes} {...shared}>
      {content}
    </span>
  )
}

export { Badge, badgeVariants }
