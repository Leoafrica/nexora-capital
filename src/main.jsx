import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = {
      hasError: false,
      errorDetails: '',
      showDetails: new URLSearchParams(window.location.search).get('debug') === '1',
      copied: false,
    }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    const details = [
      'Nexora customer website diagnostic report',
      `Time: ${new Date().toISOString()}`,
      `Path: ${window.location.pathname}`,
      `Error: ${error?.message || String(error)}`,
      error?.stack ? `Stack:\n${error.stack}` : '',
      info?.componentStack ? `React component stack:\n${info.componentStack}` : '',
    ].filter(Boolean).join('\n\n')
    console.error('Nexora customer app rendering error:', error, info)
    this.setState({ errorDetails: details })
  }

  async copyDetails() {
    const text = this.state.errorDetails || 'Error details are not available yet.'
    try {
      await navigator.clipboard.writeText(text)
      this.setState({ copied: true })
    } catch {
      this.setState({ showDetails: true, copied: false })
      const field = document.getElementById('nexora-error-details')
      if (field) {
        field.focus()
        field.select()
      }
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '24px', background: '#f7f8fa', color: '#17243a', fontFamily: 'Arial, sans-serif' }}>
          <section style={{ width: '100%', maxWidth: '460px', padding: '30px', borderRadius: '18px', background: '#fff', border: '1px solid #e5e8ee', textAlign: 'center', boxShadow: '0 12px 36px rgba(20,35,55,.08)' }}>
            <div style={{ width: '48px', height: '48px', margin: '0 auto 16px', display: 'grid', placeItems: 'center', borderRadius: '14px', background: '#f3ead8', color: '#98743a', fontSize: '22px', fontWeight: 800 }}>N</div>
            <h1 style={{ margin: '0 0 10px', fontSize: '21px' }}>Nexora is having trouble loading</h1>
            <p style={{ margin: '0 0 22px', color: '#647084', lineHeight: 1.6 }}>Please reload the page. Your account information has not been changed by this display error.</p>
            <button onClick={() => window.location.reload()} style={{ border: 0, borderRadius: '10px', padding: '13px 22px', background: '#14243b', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Reload website</button>
            <div style={{ marginTop: '18px' }}>
              <button onClick={() => this.setState((state) => ({ showDetails: !state.showDetails }))} style={{ border: 0, background: 'transparent', color: '#806332', fontWeight: 700, padding: '8px', cursor: 'pointer' }}>{this.state.showDetails ? 'Hide technical details' : 'Show technical details'}</button>
            </div>
            {this.state.showDetails && (
              <div style={{ marginTop: '10px', textAlign: 'left' }}>
                <p style={{ color: '#647084', fontSize: '13px', lineHeight: 1.5 }}>Copy these details and send them to support so the loading problem can be identified.</p>
                <textarea id="nexora-error-details" readOnly value={this.state.errorDetails || 'Collecting error details…'} style={{ boxSizing: 'border-box', width: '100%', minHeight: '150px', padding: '10px', border: '1px solid #d9dee7', borderRadius: '8px', color: '#344054', background: '#f8fafc', fontSize: '11px', resize: 'vertical' }} />
                <button onClick={() => this.copyDetails()} style={{ marginTop: '10px', border: 0, borderRadius: '9px', padding: '11px 16px', background: '#f3ead8', color: '#705326', fontWeight: 700, cursor: 'pointer' }}>{this.state.copied ? 'Copied' : 'Copy error details'}</button>
              </div>
            )}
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
