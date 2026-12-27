import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { flush } from './lib/store'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // A new version that takes over a running page is picked up by one reload, but never in the middle of an exercise:
  // it waits until the learner comes back after a while. The open page keeps working, as it has loaded everything it needs.
  const hadController = !!navigator.serviceWorker.controller
  const AWAY = 60_000
  let pending = false
  let hiddenAt = Infinity
  const reload = () => {
    pending = false
    flush()
    location.reload()
  }
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return
    // Without the tab bar the app has not started, so there is nothing to interrupt.
    if (document.querySelector('.tabbar')) pending = true
    else reload()
  })
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('sw.js')
      .then((reg) => {
        // A home-screen app is resumed, not reloaded, so check for updates whenever it comes back.
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState !== 'visible') hiddenAt = Date.now()
          else if (pending && Date.now() - hiddenAt > AWAY) reload()
          else reg.update().catch(() => {})
        })
      })
      .catch((e) => console.error('service worker', e))
  })
}
