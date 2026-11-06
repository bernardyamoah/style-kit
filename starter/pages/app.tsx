import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { BLUR_FADE, STAGGER } from '@/lib/motion'
import { haptic } from '@/lib/haptics'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardEyebrow, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Segmented } from '@/components/ui/segmented'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Toaster, useToast } from '@/components/ui/toast'

// An app screen in the __STYLE__ style: every common component, wired up.
// Replace the content; keep the parts.

type Thing = { name: string; when: string }

const MODES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'auto', label: 'Auto' },
]

export default function App() {
  return (
    <Toaster>
      <Screen />
    </Toaster>
  )
}

function Screen() {
  const toast = useToast()
  // the mode the project started in (also on <html>); reading document here would break server rendering
  const [mode, setMode] = useState('__MODE__')
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [things, setThings] = useState<Thing[] | null>(null)

  useEffect(() => {
    document.documentElement.dataset.mode = mode
  }, [mode])

  // stands in for a fetch, so the skeleton has something to wait for
  useEffect(() => {
    const t = setTimeout(() => setThings([{ name: 'Netflix', when: 'in 2 days' }, { name: 'Spotify', when: 'Thursday' }]), 1200)
    return () => clearTimeout(t)
  }, [])

  const invalid = email.length > 0 && !email.includes('@')

  return (
    <main className="page">
      <motion.header className="stack" variants={BLUR_FADE} initial="hidden" animate="shown" custom={0}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="sk-eyebrow">__NAME__</span>
          <Segmented label="Colour mode" options={MODES} value={mode} onChange={setMode} />
        </div>
        <h1 className="t-display">Hi, Ama.</h1>
        <p className="t-body sk-soft">Three things renew this week. Nothing you didn’t know about.</p>
      </motion.header>

      <motion.section className="grid" variants={BLUR_FADE} initial="hidden" animate="shown" custom={STAGGER}>
        <Card render={<a href="#" />}>
          <CardHeader>
            <CardEyebrow>My own thing · 2026</CardEyebrow>
            <CardTitle>Whisper Studio</CardTitle>
            <CardDescription>Your Mac types out interviews and voice notes. Nothing leaves it.</CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardEyebrow>Coming up</CardEyebrow>
            <Badge variant="live">Live</Badge>
          </CardHeader>
          <CardContent>
          <Skeleton data={things} sample={[{ name: 'Something', when: 'soon' }]} label="Loading what’s coming up">
            {(list: Thing[]) => (
              <div className="stack" style={{ gap: 8 }}>
                {list.map((t) => (
                  <span key={t.name} className="t-small">
                    {t.name} · <span className="sk-soft">{t.when}</span>
                  </span>
                ))}
              </div>
            )}
          </Skeleton>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Remind me</CardTitle>
          </CardHeader>
          <CardContent className="stack">
          <Field data-invalid={invalid || undefined}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" type="email" placeholder="you@example.com" aria-invalid={invalid || undefined} value={email} onInput={(e) => setEmail((e.target as HTMLInputElement).value)} />
            {invalid ? <FieldError>That doesn’t look like an email.</FieldError> : <FieldDescription>We only send reminders.</FieldDescription>}
          </Field>
          <div className="row">
            <Button
              onClick={() => {
                haptic('done')
                toast('Saved. We’ll remind you 2 days before.', { action: { label: 'Undo', onClick: () => setEmail('') } })
              }}
            >
              Continue
            </Button>
            <Button variant="link" onClick={() => setOpen(true)}>
              Cancel a subscription
            </Button>
          </div>
          </CardContent>
        </Card>
      </motion.section>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>Cancel Netflix?</SheetTitle>
          <SheetDescription>You’ll keep it until 14 Nov. We’ll stop reminding you after that.</SheetDescription>
        </SheetHeader>
        <SheetFooter className="row">
          <Button
            onClick={() => {
              setOpen(false)
              toast('Cancelled. You’ll save GH₵ 1,680 a year.')
            }}
          >
            Cancel it
          </Button>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Keep it
          </Button>
        </SheetFooter>
        </SheetContent>
      </Sheet>
    </main>
  )
}
