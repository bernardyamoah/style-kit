import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
// the __STYLE__ style from style-kit: fonts, then tokens and the shared .sk-* layer
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/globals.css'
import App from './app'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* reducedMotion "user": Motion drops transforms when the OS asks for less motion */}
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)
