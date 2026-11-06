import { cloneElement, isValidElement } from 'react'
import type { ComponentProps, ReactElement } from 'react'
import { cn } from 'cn'

// shadcn's Card (header, title, description, action, content, footer), in the
// style's tokens: a thing you can pick up. Rendered as a link it lifts on hover,
// a hard 12px shadow on the desk, a deeper soft one in quiet.

const LIFT =
  'cursor-pointer no-underline transition-[translate,transform,box-shadow] duration-(--spring-drop-dur) ease-(--spring-drop) ' +
  'hover:translate-y-(--card-lift-y) hover:shadow-lift active:press active:duration-(--dur-press) ' +
  'motion-reduce:hover:translate-none motion-reduce:active:transform-none'

type CardProps = ComponentProps<'div'> & {
  size?: 'default' | 'sm'
  /** Render as another element; a link lifts on hover: render={<a href="/work" />} */
  render?: ReactElement
}

function Card({ className, size = 'default', render, ...props }: CardProps) {
  const classes = cn(
    'group/card flex flex-col gap-(--card-spacing) py-(--card-spacing) [--card-spacing:22px] data-[size=sm]:[--card-spacing:14px] overflow-hidden bg-surface text-ink border-card rounded-card shadow-card',
    render && LIFT,
    className,
  )
  const shared = { 'data-slot': 'card', 'data-size': size, ...props, className: classes }
  if (isValidElement(render)) {
    const r = render as ReactElement<{ className?: string }>
    return cloneElement(r, { ...shared, className: cn(classes, r.props.className) } as object)
  }
  return <div {...shared} />
}

function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn('group/card-header grid auto-rows-min items-start gap-2 px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto]', className)}
      {...props}
    />
  )
}

/** Not in shadcn: the small label above a title. */
function CardEyebrow({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-eyebrow" className={cn('t-eyebrow text-ink-soft', className)} {...props} />
}

function CardTitle({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-title" className={cn('t-h2 group-data-[size=sm]/card:t-title', className)} {...props} />
}

function CardDescription({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-description" className={cn('t-small text-ink-soft', className)} {...props} />
}

function CardAction({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-action" className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)} {...props} />
}

function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('px-(--card-spacing)', className)} {...props} />
}

function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-footer" className={cn('flex items-center gap-2 px-(--card-spacing)', className)} {...props} />
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent, CardEyebrow }
