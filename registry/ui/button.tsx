import { cloneElement, isValidElement } from 'react'
import type { ComponentProps, ReactElement } from 'react'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { cn } from 'cn'

// shadcn's Button (variant, size, render or asChild, data-slot), drawn in the
// style's tokens. The style decides the look: desk drops onto its shadow when
// pressed, the quiet styles shrink to 0.97 (`press` reads --button-press).

// every filled variant: the style's shape, edge, shadow and press
const FILLED = 't-ui rounded-button border-button shadow-button active:not-disabled:press active:not-disabled:shadow-button-pressed motion-reduce:active:transform-none'

const buttonVariants = cva(
  'group/button inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap select-none cursor-pointer no-underline ' +
    'transition-[transform,box-shadow,background-color] duration-(--dur-release) ease-out active:duration-(--dur-press) ' +
    'focus-visible:[outline:var(--focus-ring)] focus-visible:outline-offset-(--focus-offset) ' +
    'disabled:pointer-events-none disabled:opacity-45 aria-busy:cursor-progress aria-busy:opacity-85 ' +
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: `${FILLED} bg-accent text-accent-ink hover:bg-[color-mix(in_oklab,var(--accent),var(--ink)_8%)]`,
        secondary: `${FILLED} bg-solid text-solid-ink`,
        outline: 't-ui rounded-button border-edge shadow-button active:not-disabled:press active:not-disabled:shadow-button-pressed motion-reduce:active:transform-none bg-surface text-ink',
        ghost: 't-ui rounded-button border-0 bg-transparent text-ink hover:bg-wash active:not-disabled:press motion-reduce:active:transform-none',
        destructive: `${FILLED} bg-danger text-paper`,
        link: 't-body border-0 bg-transparent text-accent-text underline underline-offset-4 decoration-1',
      },
      size: {
        // the style's own padding: chunky on the desk, trim in quiet
        default: 'pad-button',
        xs: 'h-7 gap-1 px-3',
        sm: 'h-9 gap-1.5 px-4',
        lg: 'h-14 px-10',
        icon: 'size-11 p-0',
        'icon-xs': 'size-7 p-0',
        'icon-sm': 'size-9 p-0',
        'icon-lg': 'size-14 p-0',
      },
    },
    // a link is text: no padding, whatever the size
    compoundVariants: [{ variant: 'link', className: 'h-auto p-0! py-1!' }],
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** Render as another element, shadcn's Base UI way: render={<a href="/" />} */
    render?: ReactElement
    /** Or the Radix way: the child becomes the button */
    asChild?: boolean
    /** Shows it's busy and stops repeat presses */
    loading?: boolean
    /** Base UI's flag for render={<a />}; accepted for shadcn compatibility */
    nativeButton?: boolean
  }

function Button({ className, variant = 'default', size = 'default', render, asChild = false, loading = false, nativeButton: _native, disabled, children, ...props }: ButtonProps) {
  const shared = { 'data-slot': 'button', 'data-variant': variant, 'data-size': size, ...props }
  const classes = cn(buttonVariants({ variant, size }), className)
  const target = render ?? (asChild && isValidElement(children) ? children : null)
  if (isValidElement(target)) {
    const t = target as ReactElement<{ className?: string; children?: unknown }>
    return cloneElement(t, { ...shared, className: cn(classes, t.props.className), children: render ? (children ?? t.props.children) : t.props.children } as object)
  }
  return (
    <button className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...shared}>
      {children}
    </button>
  )
}

export { Button, buttonVariants }
