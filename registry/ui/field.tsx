'use client'

import { useMemo } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Label } from './label'

// shadcn's Field family, in the style's tokens: a label, the control, a line of
// help, and the error that replaces it.
//   <Field data-invalid>
//     <FieldLabel htmlFor="email">Email</FieldLabel>
//     <Input id="email" aria-invalid />
//     <FieldError>That doesn't look like an email.</FieldError>
//   </Field>

function FieldSet({ className, ...props }: ComponentProps<'fieldset'>) {
  return <fieldset data-slot="field-set" className={cn('m-0 flex flex-col gap-4 border-0 p-0', className)} {...props} />
}

function FieldLegend({ className, variant = 'legend', ...props }: ComponentProps<'legend'> & { variant?: 'legend' | 'label' }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn('mb-1.5 p-0 text-ink data-[variant=label]:font-field-label data-[variant=legend]:t-title', className)}
      {...props}
    />
  )
}

function FieldGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="field-group" className={cn('group/field-group @container/field-group flex w-full flex-col gap-5 *:data-[slot=field-group]:gap-4', className)} {...props} />
}

const fieldVariants = cva('group/field flex w-full gap-2', {
  variants: {
    orientation: {
      vertical: 'flex-col *:w-full [&>.sr-only]:w-auto',
      horizontal: 'flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto',
      responsive:
        'flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto',
    },
  },
  defaultVariants: { orientation: 'vertical' },
})

function Field({ className, orientation = 'vertical', ...props }: ComponentProps<'div'> & VariantProps<typeof fieldVariants>) {
  return <div role="group" data-slot="field" data-orientation={orientation} className={cn(fieldVariants({ orientation }), className)} {...props} />
}

function FieldContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="field-content" className={cn('group/field-content flex flex-1 flex-col gap-0.5', className)} {...props} />
}

function FieldLabel({ className, ...props }: ComponentProps<typeof Label>) {
  return <Label data-slot="field-label" className={cn('group/field-label peer/field-label flex w-fit gap-2 group-data-[disabled=true]/field:opacity-50', className)} {...props} />
}

function FieldTitle({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="field-label" className={cn('flex w-fit items-center gap-2 font-field-label text-ink group-data-[disabled=true]/field:opacity-50', className)} {...props} />
}

function FieldDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="field-description"
      className={cn('m-0 t-small text-ink-soft [&>a]:text-accent-text [&>a]:underline [&>a]:underline-offset-4', 'group-has-data-[slot=field-error]/field:hidden', className)}
      {...props}
    />
  )
}

function FieldSeparator({ children, className, ...props }: ComponentProps<'div'> & { children?: ReactNode }) {
  return (
    <div data-slot="field-separator" data-content={!!children} className={cn('relative -my-2 h-5 t-small', className)} {...props}>
      <div className="absolute inset-x-0 top-1/2 h-px bg-line" aria-hidden="true" />
      {children && (
        <span className="relative mx-auto block w-fit bg-paper px-2 text-ink-soft" data-slot="field-separator-content">
          {children}
        </span>
      )}
    </div>
  )
}

function FieldError({ className, children, errors, ...props }: ComponentProps<'div'> & { errors?: Array<{ message?: string } | undefined> }) {
  const content = useMemo(() => {
    if (children) return children
    if (!errors?.length) return null
    const unique = [...new Map(errors.map((e) => [e?.message, e])).values()]
    if (unique.length === 1) return unique[0]?.message
    return <ul className="ml-4 flex list-disc flex-col gap-1">{unique.map((e, i) => e?.message && <li key={i}>{e.message}</li>)}</ul>
  }, [children, errors])
  if (!content) return null
  return (
    <div role="alert" data-slot="field-error" className={cn('t-small text-danger', className)} {...props}>
      {content}
    </div>
  )
}

export { Field, FieldLabel, FieldDescription, FieldError, FieldGroup, FieldLegend, FieldSeparator, FieldSet, FieldContent, FieldTitle }
