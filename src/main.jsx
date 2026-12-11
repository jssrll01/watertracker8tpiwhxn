import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App.jsx'
import { AppProvider } from './store/AppStore.jsx'
import { ToastProvider } from './components/ui/index.js'
import { installInteractions } from './utils/interactions.js'
import { watchSystem } from './utils/applySettings.js'
import { initPWA } from './utils/pwa.js'

installInteractions()
watchSystem()
initPWA()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </AppProvider>
  </StrictMode>
)
