'use client'

import type { ComponentProps, ReactElement } from 'react'
import { Skeleton as Measured } from 'skullet/react'
import type { SkeletonProps as MeasuredProps } from 'skullet/react'
import { cn } from 'cn'

// shadcn's Skeleton: a block you size with classes, <Skeleton className="h-4 w-48" />.
// Give it data or loading and skullet draws the skeleton from the real layout
// instead, so nothing moves when the content arrives:
//   <Skeleton data={user} sample={SAMPLE}>{(user) => <Profile user={user} />}</Skeleton>
// Colours come from --skullet-base, --skullet-highlight and --skullet-radius,
// which every style sets (dark mode included).

function Skeleton(props: ComponentProps<'div'>): ReactElement
function Skeleton<T>(props: MeasuredProps<T>): ReactElement
function Skeleton(props: ComponentProps<'div'> | MeasuredProps<unknown>) {
  if ('data' in props || 'loading' in props) return <Measured {...(props as MeasuredProps<unknown>)} />
  const { className, ...rest } = props as ComponentProps<'div'>
  return <div data-slot="skeleton" className={cn('animate-pulse rounded-(--skullet-radius) bg-(--skullet-base) motion-reduce:animate-none', className)} {...rest} />
}

export { Skeleton }
