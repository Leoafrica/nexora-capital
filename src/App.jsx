import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import './index.css'
import { STOCK_CATEGORIES } from './data/stockCategories'
import { STOCKS } from './data/stocks'

function App() {
  const [page, setPage] = useState('home')
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(false)
  const [authInitializing, setAuthInitializing] = useState(true)
  const [authMode, setAuthMode] = useState('login')
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [active, setActive] = useState('Overview')
  const [selectedCategory, setSelectedCategory] = useState('technology')
  const [twoFactor, setTwoFactor] = useState(false)
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [activityNotifications, setActivityNotifications] = useState(true)
  const [mobileMenu, setMobileMenu] = useState(false)

  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) {
        setSession(session)
        setAuthInitializing(false)
        if (session) setPage('dashboard')
      }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      if (event === 'PASSWORD_RECOVERY') { setAuthMode('update'); setAuthMessage('Choose a new password for your account.'); setPage('auth') }
      else if (nextSession) setPage('dashboard')
      if (event === 'SIGNED_OUT') setPage('home')
    })
    return () => { mounted = false; subscription.unsubscribe() }
  }, [])

  const openAuth = (mode) => {
    setAuthMode(mode)
    setAuthMessage('')
    setPage('auth')
    setMobileMenu(false)
    window.scrollTo(0, 0)
  }

  const goDashboard = () => {
    if (!session) { openAuth('login'); return }
    setPage('dashboard')
    setActive('Overview')
    window.scrollTo(0, 0)
  }

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    setAuthLoading(true)
    setAuthMessage('')
    try {
      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: {
            data: { full_name: authName.trim() },
            emailRedirectTo: window.location.origin + import.meta.env.BASE_URL,
          },
        })
        if (error) throw error
        if (data.session) { setSession(data.session); setPage('dashboard') }
        else setAuthMessage('Your account has been created. Check your email for the confirmation link before signing in.')
      } else if (authMode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(authEmail.trim(), {
          redirectTo: window.location.origin + import.meta.env.BASE_URL,
        })
        if (error) throw error
        setAuthMessage('If an account exists for this email, a password reset link has been sent.')
      } else if (authMode === 'update') {
        const { error } = await supabase.auth.updateUser({ password: authPassword })
        if (error) throw error
        setAuthMessage('Your password has been updated successfully.')
        setPage('dashboard')
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword })
        if (error) throw error
        setSession(data.session)
        setPage('dashboard')
        setActive('Overview')
      }
    } catch (error) {
      setAuthMessage(error.message || 'Authentication could not be completed. Please try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) { setAuthMessage(error.message); return }
    setSession(null)
    setPage('home')
    window.scrollTo(0, 0)
  }

  const displayName = session?.user?.user_metadata?.full_name || session?.user?.email?.split('@')[0] || 'Nexora Member'
  const initials = displayName.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase()

  const goHome = () => {
    setPage('home')
    window.scrollTo(0, 0)
  }

  if (authInitializing) return <div className="auth-loading"><span className="brand-icon">N</span><p>Preparing your Nexora account...</p></div>

  if (page === 'auth') {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <a className="brand auth-brand" href="#home" onClick={(event) => { event.preventDefault(); goHome() }}><span className="brand-icon">N</span><span>NEXORA<small>CAPITAL & INVESTMENTS</small></span></a>
          <span className="eyebrow">YOUR NEXORA ACCOUNT</span>
          <h1>{authMode === 'signup' ? 'Create your account.' : authMode === 'reset' ? 'Reset your password.' : authMode === 'update' ? 'Choose a new password.' : 'Welcome back.'}</h1>
          <p className="auth-intro">{authMode === 'signup' ? 'Register with your email to access your Nexora customer portal.' : authMode === 'reset' ? 'Enter your email address and we will send a password reset link.' : authMode === 'update' ? 'Create a new password to secure your account.' : 'Sign in securely to continue to your customer portal.'}</p>
          <form className="auth-form" onSubmit={handleAuthSubmit}>
            {authMode === 'signup' && <label>Full name<input type="text" autoComplete="name" value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Your full name" required /></label>}
            {authMode !== 'update' && <label>Email address<input type="email" autoComplete="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="you@example.com" required /></label>}
            {authMode !== 'reset' && <label>Password<input type="password" autoComplete={authMode === 'signup' || authMode === 'update' ? 'new-password' : 'current-password'} value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} placeholder="At least 8 characters" minLength={8} required /></label>}
            {authMode === 'login' && <button type="button" className="auth-text-button" onClick={() => openAuth('reset')}>Forgot password?</button>}
            {authMessage && <div className="auth-message" role="status">{authMessage}</div>}
            <button className="auth-submit" type="submit" disabled={authLoading}>{authLoading ? 'Please wait...' : authMode === 'signup' ? 'Create account' : authMode === 'reset' ? 'Send reset link' : authMode === 'update' ? 'Update password' : 'Log in securely'}</button>
          </form>
          <div className="auth-switch">{authMode === 'signup' ? <>Already registered? <button onClick={() => openAuth('login')}>Log in</button></> : authMode === 'reset' ? <>Remembered your password? <button onClick={() => openAuth('login')}>Back to login</button></> : authMode === 'update' ? <>Password reset? <button onClick={goDashboard}>Return to account</button></> : <>New to Nexora? <button onClick={() => openAuth('signup')}>Create an account</button></>}</div>
          <button className="auth-back" onClick={goHome}>← Back to website</button>
          <p className="auth-disclaimer">The dashboard currently contains illustrative market and account information only. No deposits, withdrawals or investments are connected.</p>
        </div>
      </div>
    )
  }

  if (page === 'dashboard' && !session) return <div className="auth-loading"><p>Your session is not active.</p><button className="auth-submit" onClick={() => openAuth('login')}>Log in</button></div>

  if (page === 'dashboard') {
    return (
      <div className="dashboard">
        <aside className="dash-sidebar">
          <a className="brand" href="#" onClick={goHome}>
            <span className="brand-icon">N</span>
            <span>NEXORA<small>CAPITAL & INVESTMENTS</small></span>
          </a>

          <div className="dash-profile">
            <div className="avatar">{initials}</div>
            <div>
              <strong>{displayName}</strong>
              <small>Customer account</small>
            </div>
          </div>

          <span className="dash-label">WORKSPACE</span>
          {['Overview', 'My Portfolio', 'Stock Markets', 'Transactions'].map(item => (
            <button
              key={item}
              className={`dash-link ${active === item ? 'selected' : ''}`}
              onClick={() => setActive(item)}
            >
              {item === 'Overview' ? '⌂' : item === 'My Portfolio' ? '◈' : item === 'Stock Markets' ? '⌁' : '↔'}
              <span>{item}</span>
            </button>
          ))}

          <span className="dash-label">ACCOUNT</span>
          {['My Account', 'Settings', 'Support'].map(item => (
            <button
              key={item}
              className={`dash-link ${active === item ? 'selected' : ''}`}
              onClick={() => setActive(item)}
            >
              ◇ <span>{item}</span>
            </button>
          ))}

          <button className="dash-link logout" onClick={handleSignOut}>
            ↪ <span>Sign out</span>
          </button>
        </aside>

        <main className="dash-main">
          <header className="dash-topbar">
            <div>
              <span className="dash-greeting">NEXORA CUSTOMER PORTAL</span>
              <h2>{active}</h2>
            </div>
            <div className="dash-top-actions">
              <span className="demo-badge">CUSTOMER ACCOUNT</span>
              <div className="avatar small-avatar">{initials}</div>
            </div>
          </header>

          {active === 'Overview' && (
            <>
              <section className="welcome-banner">
                <div>
                  <span>WELCOME BACK</span>
                  <h1>Your financial journey starts here.</h1>
                  <p>Explore your portfolio and follow the markets from one place.</p>
                </div>
                <div className="welcome-symbol">N</div>
              </section>

              <section className="dash-stats">
                <article className="dash-stat">
                  <span>PORTFOLIO VALUE</span>
                  <h2>$0.00</h2>
                  <small>Demo data · No real funds</small>
                </article>
                <article className="dash-stat">
                  <span>AVAILABLE BALANCE</span>
                  <h2>$0.00</h2>
                  <small>Demo account</small>
                </article>
                <article className="dash-stat">
                  <span>TOTAL INVESTED</span>
                  <h2>$0.00</h2>
                  <small>Not yet invested</small>
                </article>
              </section>

              <section className="dash-content-grid">
                <article className="dash-panel portfolio-panel">
                  <div className="panel-heading">
                    <div>
                      <span>INVESTMENT OVERVIEW</span>
                      <h3>Portfolio performance</h3>
                    </div>
                    <span className="period-tag">DEMO</span>
                  </div>
                  <div className="empty-chart">
                    <div className="chart-line">◇</div>
                    <strong>Your investment journey begins here</strong>
                    <p>Your portfolio activity will appear here.</p>
                  </div>
                </article>

                <article className="dash-panel">
                  <div className="panel-heading">
                    <div>
                      <span>QUICK ACCESS</span>
                      <h3>Explore Nexora</h3>
                    </div>
                  </div>
                  <div className="quick-actions">
                    <button onClick={() => setActive('My Portfolio')}>◈ <span>My Portfolio</span> →</button>
                    <button onClick={() => setActive('Stock Markets')}>⌁ <span>Explore Markets</span> →</button>
                    <button onClick={() => setActive('Transactions')}>↔ <span>Transactions</span> →</button>
                  </div>
                </article>
              </section>

              <section className="dash-panel activity-panel">
                <div className="panel-heading">
                  <div>
                    <span>ACCOUNT ACTIVITY</span>
                    <h3>Recent transactions</h3>
                  </div>
                  <button className="text-action" onClick={() => setActive('Transactions')}>View all →</button>
                </div>
                <div className="empty-activity">
                  No transactions yet. Your account activity will appear here.
                </div>
              </section>
            </>
          )}

          {active === 'My Portfolio' && (
            <section className="dash-panel inner-page">
              <span>INVESTMENTS</span>
              <h3>Your portfolio</h3>
              <p>Track your investment value and performance in US dollars.</p>

              <div className="portfolio-summary-grid">
                <article className="portfolio-summary-card">
                  <span>PORTFOLIO VALUE</span>
                  <h2>$0.00</h2>
                  <small>USD · Demo balance</small>
                </article>
                <article className="portfolio-summary-card">
                  <span>TOTAL INVESTED</span>
                  <h2>$0.00</h2>
                  <small>USD · Demo amount</small>
                </article>
                <article className="portfolio-summary-card">
                  <span>PROFIT / LOSS</span>
                  <h2>$0.00</h2>
                  <small>USD · Demo performance</small>
                </article>
              </div>

              <div className="empty-activity">
                No investments in this demo account. Your holdings and performance will appear here when the investment service is configured.
              </div>
              <p className="stock-demo-note">
                All figures are illustrative. No real funds, investments or trading are connected.
              </p>
            </section>
          )}

          {active === 'Stock Markets' && (
            <section className="dash-panel inner-page">
              <span>GLOBAL MARKETS</span>
              <h3>Explore stock markets</h3>
              <p>Explore investment opportunities across global markets. Select your preferred investment currency.</p>
              <div className="market-overview">
                <div className="market-overview-heading">
                  <div>
                    <span>GLOBAL EXCHANGES</span>
                    <h3>World market overview</h3>
                  </div>
                  <span className="market-status">DEMO DATA</span>
                </div>

                <div className="global-market-grid">
                  <article className="global-market-card">
                    <span>🇺🇸 United States</span>
                    <h4>S&P 500</h4>
                    <p>US equities market</p>
                    <small>Currency: USD ($)</small>
                  </article>

                  <article className="global-market-card">
                    <span>🇯🇵 Japan</span>
                    <h4>Nikkei 225</h4>
                    <p>Japanese equities market</p>
                    <small>Currency: USD ($)</small>
                  </article>

                  <article className="global-market-card">
                    <span>🇪🇺 Europe</span>
                    <h4>EURO STOXX 50</h4>
                    <p>European equities market</p>
                    <small>Currency: USD ($)</small>
                  </article>

                  <article className="global-market-card">
                    <span>🇬🇧 United Kingdom</span>
                    <h4>FTSE 100</h4>
                    <p>UK equities market</p>
                    <small>Currency: USD ($)</small>
                  </article>

                  <article className="global-market-card">
                    <span>🇨🇳 China</span>
                    <h4>Shanghai Composite</h4>
                    <p>Chinese equities market</p>
                    <small>Currency: USD ($)</small>
                  </article>
                </div>

                <section className="stock-category-section">
                  <span className="category-eyebrow">EXPLORE BY INDUSTRY</span>
                  <h3>Stock categories</h3>
                  <p>Choose an industry to explore its investment opportunities.</p>

                  <div className="stock-category-grid">
                    {STOCK_CATEGORIES.map(category => (
                      <button
                        key={category.id}
                        className={`stock-category-card ${selectedCategory === category.id ? 'selected' : ''}`}
                        onClick={() => setSelectedCategory(category.id)}
                      >
                        <span className="category-icon">{category.icon}</span>
                        <span>{category.name}</span>
                      </button>
                    ))}
                  </div>

                  <div className="selected-category-info">
                    Selected industry: <strong>{STOCK_CATEGORIES.find(category => category.id === selectedCategory)?.name}</strong>
                  </div>

                  <div className="stock-listings">
                    <div className="stock-listings-heading">
                      <div>
                        <span>COMPANY DIRECTORY</span>
                        <h3>Explore companies</h3>
                      </div>
                      <span className="market-status">SAMPLE LISTINGS</span>
                    </div>

                    <div className="stock-list">
                      {STOCKS.filter(stock => stock.category === selectedCategory).map(stock => (
                        <article className="stock-list-card" key={stock.symbol}>
                          <div className="stock-company-info">
                            <strong>{stock.symbol}</strong>
                            <div>
                              <h4>{stock.name}</h4>
                              <span>{stock.exchange}</span>
                            </div>
                          </div>
                          <div className="stock-currency">
                            <span>{stock.market}</span>
                          </div>
                        </article>
                      ))}
                    </div>

                    <p className="stock-demo-note">
                      Illustrative company directory only. Prices, availability and trading are not connected.
                    </p>
                  </div>
                </section>

                <div className="empty-activity">
                  Market prices and trading are not connected yet. This overview is for demonstration only.
                </div>
              </div>
            </section>
          )}

          {active === 'Transactions' && (
            <section className="dash-panel inner-page">
              <span>ACCOUNT ACTIVITY</span>
              <h3>Transaction history</h3>
              <p>Monitor deposits, withdrawals and investment activity.</p>

              <div className="transaction-summary-grid">
                <article className="transaction-summary-card">
                  <span>TOTAL DEPOSITS</span>
                  <h2>$0.00</h2>
                  <small>USD · Demo amount</small>
                </article>
                <article className="transaction-summary-card">
                  <span>TOTAL WITHDRAWALS</span>
                  <h2>$0.00</h2>
                  <small>USD · Demo amount</small>
                </article>
                <article className="transaction-summary-card">
                  <span>INVESTMENT ACTIVITY</span>
                  <h2>$0.00</h2>
                  <small>USD · Demo amount</small>
                </article>
              </div>

              <div className="transaction-history-panel">
                <div className="transaction-history-heading">
                  <div>
                    <span>ACCOUNT RECORDS</span>
                    <h3>Recent activity</h3>
                  </div>
                  <span className="market-status">DEMO ACCOUNT</span>
                </div>

                <div className="empty-activity">
                  No transactions available yet. Your account activity will appear here when the platform is configured.
                </div>
              </div>

              <p className="stock-demo-note">
                All amounts are illustrative USD values. No real deposits, withdrawals or investments are connected.
              </p>
            </section>
          )}

          {active === 'My Account' && (
            <section className="dash-panel inner-page">
              <span>ACCOUNT MANAGEMENT</span>
              <h3>My Account</h3>
              <p>View your profile and account information.</p>

              <div className="account-profile-card">
                <div className="account-avatar">{initials}</div>
                <div>
                  <h3>{displayName}</h3>
                  <span>Registered customer</span>
                </div>
                <span className="market-status">CUSTOMER ACCOUNT</span>
              </div>

              <div className="account-details-grid">
                <article className="account-detail-card">
                  <span>FULL NAME</span>
                  <strong>{displayName}</strong>
                </article>
                <article className="account-detail-card">
                  <span>EMAIL ADDRESS</span>
                  <strong>{session?.user?.email || 'Not available'}</strong>
                </article>
                <article className="account-detail-card">
                  <span>PHONE NUMBER</span>
                  <strong>Not configured</strong>
                </article>
                <article className="account-detail-card">
                  <span>ACCOUNT TYPE</span>
                  <strong>Registered customer</strong>
                </article>
              </div>

              <p className="stock-demo-note">
                Your name and email are provided by your signed-in Nexora account. A phone number has not been added.
              </p>
            </section>
          )}

          {active === 'Settings' && (
            <section className="dash-panel inner-page">
              <span>ACCOUNT PREFERENCES</span>
              <h3>Settings</h3>
              <p>Manage your platform preferences and security options.</p>

              <div className="settings-group">
                <div className="settings-group-heading">
                  <span>SECURITY</span>
                  <h3>Security preferences</h3>
                </div>

                <div className="settings-option">
                  <div>
                    <strong>Two-factor authentication</strong>
                    <p>Demo preference for an additional sign-in security layer.</p>
                  </div>
                  <button
                    type="button"
                    className={`settings-toggle ${twoFactor ? 'enabled' : ''}`}
                    aria-pressed={twoFactor}
                    onClick={() => setTwoFactor(value => !value)}
                  >
                    {twoFactor ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="settings-option">
                  <div>
                    <strong>Password management</strong>
                    <p>Password changes will be available after secure account sign-in is connected.</p>
                  </div>
                  <span className="settings-status">NOT CONFIGURED</span>
                </div>
              </div>

              <div className="settings-group">
                <div className="settings-group-heading">
                  <span>NOTIFICATIONS</span>
                  <h3>Notification preferences</h3>
                </div>

                <div className="settings-option">
                  <div>
                    <strong>Email notifications</strong>
                    <p>Preference for receiving platform updates by email.</p>
                  </div>
                  <button
                    type="button"
                    className={`settings-toggle ${emailNotifications ? 'enabled' : ''}`}
                    aria-pressed={emailNotifications}
                    onClick={() => setEmailNotifications(value => !value)}
                  >
                    {emailNotifications ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="settings-option">
                  <div>
                    <strong>Account activity alerts</strong>
                    <p>Preference for account activity notifications.</p>
                  </div>
                  <button
                    type="button"
                    className={`settings-toggle ${activityNotifications ? 'enabled' : ''}`}
                    aria-pressed={activityNotifications}
                    onClick={() => setActivityNotifications(value => !value)}
                  >
                    {activityNotifications ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              <div className="settings-group">
                <div className="settings-group-heading">
                  <span>DISPLAY</span>
                  <h3>Platform preferences</h3>
                </div>
                <div className="settings-option">
                  <div>
                    <strong>Display currency</strong>
                    <p>All platform amounts use United States Dollars.</p>
                  </div>
                  <span className="settings-status">USD ($)</span>
                </div>
              </div>

              <div className="settings-group">
                <div className="settings-group-heading">
                  <span>PRIVACY</span>
                  <h3>Data and privacy</h3>
                </div>
                <p className="settings-privacy-note">
                  Personal information and privacy controls will be available when customer accounts and secure authentication are configured.
                </p>
              </div>

              <p className="stock-demo-note">
                These are demonstration preferences. They are not yet saved to a customer account or connected to actual security and notification services.
              </p>
            </section>
          )}

          {active === 'Support' && (
            <section className="dash-panel inner-page">
              <span>CUSTOMER CARE</span>
              <h3>How can we help?</h3>
              <p>Find answers to common questions or prepare an enquiry for our support team.</p>

              <div className="support-intro-card">
                <div>
                  <span>NEED ASSISTANCE?</span>
                  <h3>We're here to help.</h3>
                  <p>Browse the help topics below or prepare a support enquiry.</p>
                </div>
                <div className="support-icon">?</div>
              </div>

              <div className="support-content-grid">
                <div className="settings-group">
                  <div className="settings-group-heading">
                    <span>HELP CENTRE</span>
                    <h3>Frequently asked questions</h3>
                  </div>

                  <details className="support-faq">
                    <summary>How do I create an account?</summary>
                    <p>Customer registration will be available when secure account services are configured.</p>
                  </details>
                  <details className="support-faq">
                    <summary>How can I view my portfolio?</summary>
                    <p>Open My Portfolio from your dashboard to view the illustrative portfolio summary.</p>
                  </details>
                  <details className="support-faq">
                    <summary>Are the displayed balances real?</summary>
                    <p>No. This website currently uses demonstration data. It does not hold funds or execute investments.</p>
                  </details>
                  <details className="support-faq">
                    <summary>How can I update my account details?</summary>
                    <p>Account management features will be available after secure customer authentication is configured.</p>
                  </details>
                </div>

                <div className="settings-group support-contact-card">
                  <div className="settings-group-heading">
                    <span>CONTACT</span>
                    <h3>Support information</h3>
                  </div>
                  <div className="support-contact-item">
                    <strong>Customer enquiries</strong>
                    <p>Use the enquiry form to prepare a message for support.</p>
                  </div>
                  <div className="support-contact-item">
                    <strong>Availability</strong>
                    <p>Support hours have not yet been configured.</p>
                  </div>
                  <div className="support-contact-item">
                    <strong>Response time</strong>
                    <p>Response times will be announced when support services launch.</p>
                  </div>
                </div>
              </div>

              <div className="settings-group support-form-card">
                <div className="settings-group-heading">
                  <span>SEND AN ENQUIRY</span>
                  <h3>Contact support</h3>
                </div>
                <form onSubmit={(event) => {
                  event.preventDefault()
                  alert('This is a demo form. Support messaging is not connected yet.')
                }}>
                  <div className="support-form-grid">
                    <label>
                      Your name
                      <input type="text" placeholder="Enter your name" required />
                    </label>
                    <label>
                      Email address
                      <input type="email" placeholder="Enter your email" required />
                    </label>
                  </div>
                  <label className="support-message-label">
                    Subject
                    <input type="text" placeholder="What do you need help with?" required />
                  </label>
                  <label className="support-message-label">
                    Message
                    <textarea rows="5" placeholder="Describe your enquiry..." required />
                  </label>
                  <button type="submit" className="support-submit-button">Submit enquiry</button>
                </form>
                <p className="stock-demo-note">Demo only: this form does not send or store messages.</p>
              </div>
            </section>
          )}

          <footer className="dash-footer">
            © 2026 Nexora Capital & Investments · Investment involves risk.
          </footer>
        </main>
      </div>
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a className="brand" href="#">
          <span className="brand-icon">N</span>
          <span>NEXORA<small>CAPITAL & INVESTMENTS</small></span>
        </a>
        <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation menu" aria-expanded={mobileMenu}>☰</button>
        <div className={`nav-links ${mobileMenu ? "mobile-open" : ""}`}>
          <a href="#about" onClick={() => setMobileMenu(false)}>About</a>
          <a href="#markets" onClick={() => setMobileMenu(false)}>Markets</a>
          <a href="#services" onClick={() => setMobileMenu(false)}>Services</a>
        </div>
        <div className="nav-actions">
          <button className="login" onClick={() => openAuth('login')}>Log in</button>
          <button className="nav-button" onClick={() => openAuth('signup')}>Get Started</button>
        </div>
      </nav>

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow"><span></span> A NEW PERSPECTIVE ON WEALTH</div>
            <h1>Build your future.<br /><em>Invest with purpose.</em></h1>
            <p>Discover a smarter approach to managing wealth. Explore investment opportunities, follow global markets and take control of your financial journey.</p>
            <div className="hero-buttons">
              <button onClick={() => openAuth('signup')} className="primary-button">Explore Nexora ↗</button>
              <a href="#about" className="secondary-button">Discover More</a>
            </div>
            <div className="trust-line"><span>✦</span> A modern approach to financial growth</div>
          </div>
          <div className="hero-visual">
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>
            <div className="visual-card">
              <div className="card-top"><span>YOUR FINANCIAL JOURNEY</span><span className="gold-dot"></span></div>
              <div className="n-symbol">N</div>
              <div className="visual-title">Think beyond today.</div>
              <div className="visual-subtitle">A world of financial possibilities.</div>
              <div className="card-bottom"><span>NEXORA CAPITAL</span><span>EST. FOR TOMORROW</span></div>
            </div>
            <div className="floating-tag">✦ Global Investment Vision</div>
          </div>
        </section>

        <section className="stats">
          <div><strong>Global</strong><span>Market perspective</span></div>
          <div><strong>Modern</strong><span>Financial experience</span></div>
          <div><strong>Secure</strong><span>Technology-led design</span></div>
          <div><strong>Forward</strong><span>Thinking investments</span></div>
        </section>

        <section className="section" id="services">
          <div className="section-heading">
            <span className="eyebrow">WHAT WE ENVISION</span>
            <h2>Finance designed around <em>your ambitions.</em></h2>
            <p>One destination for exploring markets and understanding your financial opportunities.</p>
          </div>
          <div className="service-grid">
            <article className="service-card"><div className="service-icon">◈</div><h3>Investment Insights</h3><p>Explore stocks, equities and market opportunities with a clearer perspective.</p><a href="#markets">Discover more ↗</a></article>
            <article className="service-card"><div className="service-icon">⌁</div><h3>Wealth Management</h3><p>Understand your financial position and organise your long-term ambitions.</p><a href="#about">Discover more ↗</a></article>
            <article className="service-card"><div className="service-icon">◇</div><h3>Digital Finance</h3><p>A modern account experience designed for convenient financial management.</p><button onClick={() => openAuth('signup')}>Discover more ↗</button></article>
          </div>
        </section>

        <section className="market-section" id="markets">
          <span className="eyebrow">THE WORLD OF MARKETS</span>
          <h2>See the bigger <em>financial picture.</em></h2>
          <p>Stay informed about global equities, investment trends and financial markets.</p>
          <div className="market-items">
            <div>Global Equities <span>Explore →</span></div>
            <div>Stock Markets <span>Explore →</span></div>
            <div>Investment Research <span>Explore →</span></div>
          </div>
        </section>

        <section className="cta" id="register">
          <span className="eyebrow">YOUR NEXT CHAPTER</span>
          <h2>Make your financial ambitions matter.</h2>
          <p>Discover the Nexora experience.</p>
          <button onClick={() => openAuth('signup')} className="primary-button">Get Started ↗</button>
        </section>
      </main>

      <footer id="about">
        <a className="brand" href="#"><span className="brand-icon">N</span><span>NEXORA<small>CAPITAL & INVESTMENTS</small></span></a>
        <p>Building Wealth. Empowering Tomorrow.</p>
        <div className="footer-bottom"><span>© 2026 Nexora Capital & Investments</span><span>Investment involves risk. Returns are not guaranteed.</span></div>
      </footer>
    </div>
  )
}

export default App
