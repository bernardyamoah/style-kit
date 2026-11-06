import { motion } from 'motion/react'
import { BLUR_FADE } from '@/lib/motion'
import { haptic } from '@/lib/haptics'
import { Button } from '@/components/ui/button'

// A blank page in the __STYLE__ style. Read DESIGN.md, then replace this.

export default function App() {
  return (
    <main className="page">
      <motion.header className="stack" variants={BLUR_FADE} initial="hidden" animate="shown" custom={0}>
        <span className="sk-eyebrow">__NAME__</span>
        <h1 className="t-display">Hello, world.</h1>
        <p className="t-body sk-soft">A new project in the __STYLE__ style. Design it in Pencil first, then build it here.</p>
        <div className="row">
          <Button onClick={() => haptic('tap')}>Say hi</Button>
          <Button variant="link" render={<a href="https://github.com/emilkowalski/skills" />}>How things move</Button>
        </div>
      </motion.header>
    </main>
  )
}
