import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// every face the three styles use, all three styles' tokens, then Tailwind
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-900.css'
import '@fontsource-variable/dm-sans/wght.css'
import '@fontsource-variable/geist'
import '@fontsource-variable/newsreader'
import '@fontsource/caveat/latin-500.css'
import '@fontsource/caveat/latin-700.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import '../../css/kit.css'
import './tailwind.css'
import './site.css'
import App from './app'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
