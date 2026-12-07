import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error('Nexora customer app rendering error:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '24px', background: '#f7f8fa', color: '#17243a', fontFamily: 'Arial, sans-serif' }}>
          <section style={{ width: '100%', maxWidth: '420px', padding: '30px', borderRadius: '18px', background: '#fff', border: '1px solid #e5e8ee', textAlign: 'center', boxShadow: '0 12px 36px rgba(20,35,55,.08)' }}>
            <div style={{ width: '48px', height: '48px', margin: '0 auto 16px', display: 'grid', placeItems: 'center', borderRadius: '14px', background: '#f3ead8', color: '#98743a', fontSize: '22px', fontWeight: 800 }}>N</div>
            <h1 style={{ margin: '0 0 10px', fontSize: '21px' }}>Nexora is having trouble loading</h1>
            <p style={{ margin: '0 0 22px', color: '#647084', lineHeight: 1.6 }}>Please reload the page. Your account information has not been changed by this display error.</p>
            <button onClick={() => window.location.reload()} style={{ border: 0, borderRadius: '10px', padding: '13px 22px', background: '#14243b', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Reload website</button>
          </section>
        </main>
      )
    }
    return this.props.children
  }
}

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  try {
    const key = 'nexora_preload_recovery'
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1')
      window.location.reload()
      return
    }
  } catch {
    // Keep the fallback available if browser storage is restricted.
  }
  document.getElementById('root').innerHTML = '<main style="min-height:100vh;display:grid;place-items:center;padding:24px;font-family:Arial,sans-serif;text-align:center"><div><h2>Nexora needs to refresh</h2><p>Please reload this page to continue.</p><button onclick="window.location.reload()">Reload website</button></div></main>'
})

const root = createRoot(document.getElementById('root'))
root.render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
)

try {
  sessionStorage.removeItem('nexora_preload_recovery')
} catch {
  // Storage can be unavailable in private browsing.
}
