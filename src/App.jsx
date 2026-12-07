import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import './index.css'
import { STOCK_CATEGORIES } from './data/stockCategories'
import { STOCKS } from './data/stocks'
import { submitCustomerTierDetails, reviewCustomerTier3, loadCustomerWorkspace, loadStaffWorkspace, setStaffRole, setCustomerAccountStatus, creditCustomerAccount, reviewWithdrawal, updateSupportTicket, publishAnnouncement, submitInvestmentOrder, saveInvestmentProduct, reviewInvestmentOrder, markNotificationRead, sendPasswordResetLink, submitWithdrawalRequest, saveMarketInstrument, addToWatchlist, removeFromWatchlist, updateCustomerProfile, uploadCustomerProfilePhoto, changeCustomerPassword, submitSupportTicket, calculateInvestedValue, calculatePortfolioValue, formatMoney } from './lib/account'

const signupCountries = [
  { code: 'NG', name: 'Nigeria', dial: '+234' }, { code: 'GH', name: 'Ghana', dial: '+233' }, { code: 'KE', name: 'Kenya', dial: '+254' }, { code: 'ZA', name: 'South Africa', dial: '+27' }, { code: 'US', name: 'United States', dial: '+1' }, { code: 'GB', name: 'United Kingdom', dial: '+44' }, { code: 'CA', name: 'Canada', dial: '+1' }, { code: 'IN', name: 'India', dial: '+91' }, { code: 'AE', name: 'United Arab Emirates', dial: '+971' }, { code: 'AU', name: 'Australia', dial: '+61' }, { code: 'DE', name: 'Germany', dial: '+49' }, { code: 'FR', name: 'France', dial: '+33' }, { code: 'CN', name: 'China', dial: '+86' }, { code: 'TR', name: 'Türkiye', dial: '+90' }, { code: 'BR', name: 'Brazil', dial: '+55' },
]

const detectSignupCountry = () => {
  const localeRegion = navigator.language?.match(/-([A-Z]{2})$/i)?.[1]?.toUpperCase()
  if (signupCountries.some(country => country.code === localeRegion)) return localeRegion
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  const timezoneCountry = {
    'Africa/Lagos': 'NG', 'Africa/Accra': 'GH', 'Africa/Nairobi': 'KE', 'Africa/Johannesburg': 'ZA',
    'Europe/London': 'GB', 'Europe/Berlin': 'DE', 'Europe/Paris': 'FR', 'Asia/Kolkata': 'IN',
    'Asia/Dubai': 'AE', 'Asia/Shanghai': 'CN', 'Europe/Istanbul': 'TR', 'America/Toronto': 'CA',
    'America/Vancouver': 'CA', 'Australia/Sydney': 'AU', 'America/New_York': 'US',
    'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US',
    'America/Sao_Paulo': 'BR',
  }
  return timezoneCountry[timezone] || ''
}

function handleShareReceipt(event) {
  const receipt = event.currentTarget.closest('.receipt-wrap')?.querySelector('.receipt-paper')
  if (!receipt) return
  const text = receipt.innerText.trim()
  const shareData = { title: 'Nexora account receipt', text }
  if (navigator.share) {
    navigator.share(shareData).catch(error => {
      if (error.name !== 'AbortError') console.error('Receipt sharing failed:', error)
    })
  } else if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(() => window.alert('Receipt details copied. You can now paste and share them.')).catch(() => window.alert('Sharing is not available in this browser.'))
  } else {
    window.alert('Sharing is not available in this browser.')
  }
}

function handleDownloadReceipt(event) {
  const receipt = event.currentTarget.closest('.receipt-wrap')?.querySelector('.receipt-paper')
  if (!receipt) return
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    window.alert('Allow pop-ups for this site to save your receipt as a PDF.')
    return
  }
  printWindow.document.open()
  printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nexora Receipt</title><style>
    *{box-sizing:border-box}body{margin:0;padding:28px;background:#f4f6f9;font-family:Arial,sans-serif;color:#25344b}
    .receipt-paper{max-width:490px;margin:0 auto;padding:24px;background:#fff;border:1px solid #e4e8ee}
    .receipt-company{display:flex;align-items:center;justify-content:center;gap:10px;padding-bottom:18px}
    .receipt-logo{width:38px;height:38px;display:grid;place-items:center;border-radius:11px;background:#f5eddd;border:1px solid #e6d6b5;color:#967233;font-weight:850;font-size:20px}
    .receipt-company>div{display:flex;flex-direction:column;gap:3px}.receipt-company>div strong{font-size:15px;letter-spacing:2px}.receipt-company>div small{font-size:9px;letter-spacing:1.4px;color:#8c754a}
    .receipt-heading{text-align:center;display:flex;flex-direction:column;gap:5px;padding:13px 0;border-top:1px dashed #d9dee6;border-bottom:1px dashed #d9dee6}
    .receipt-heading strong{font-size:12px;letter-spacing:1px}.receipt-heading small,.receipt-amount>small{font-size:9px;letter-spacing:1px;color:#8b95a4}
    .receipt-amount{display:flex;flex-direction:column;align-items:center;gap:6px;padding:19px 0}.receipt-amount>strong{font-size:29px}
    .receipt-status{display:inline-block;padding:5px 10px;border-radius:20px;font-size:9px;font-weight:800}.receipt-status.pending{background:#fbf3e3;color:#98712f}.receipt-status.complete{background:#e9f6ef;color:#287b56}
    .receipt-rule{border-top:1px dashed #d5dbe4;margin:8px 0 12px}.receipt-line{display:flex;justify-content:space-between;gap:14px;padding:7px 0}
    .receipt-line>span{font-size:11px;color:#8993a1;flex:0 0 38%}.receipt-line>strong{font-size:11px;text-align:right;overflow-wrap:anywhere}
    .receipt-pending-text{color:#9a742f}.receipt-complete-text{color:#287b56}
    .receipt-note{padding:9px 0 4px}.receipt-note>strong{font-size:10px;text-transform:uppercase;letter-spacing:.5px;color:#6e7b8e}.receipt-note p{font-size:11px;line-height:1.6;color:#566477;margin:5px 0 0}
    .receipt-footer{margin-top:16px;padding-top:12px;border-top:1px dashed #d5dbe4;text-align:center;font-size:8px;letter-spacing:1.2px;color:#a0a8b3;font-weight:750}
    @page{size:auto;margin:12mm}@media print{body{padding:0;background:#fff}.receipt-paper{border:0;box-shadow:none;max-width:none}}
  </style></head><body>${receipt.outerHTML}</body></html>`)
  printWindow.document.close()
  printWindow.focus()
  printWindow.setTimeout(() => printWindow.print(), 350)
}

function WorldCurrencyOverview() {
  const [rates, setRates] = useState({})
  const [rateDate, setRateDate] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const currencies = [
    { flag: '🇺🇸', country: 'United States', code: 'USD', symbol: '
  const [page, setPage] = useState('home')
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(false)
  const [authInitializing, setAuthInitializing] = useState(true)
  const [authMode, setAuthMode] = useState('login')
  const [authName, setAuthName] = useState('')
  const [authPhone, setAuthPhone] = useState('')
  const [authCountry, setAuthCountry] = useState(detectSignupCountry)
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [authOtp, setAuthOtp] = useState('')
  const [active, setActiveState] = useState(() => {
    try { return localStorage.getItem('nexora_customer_active_page') || 'Overview' } catch { return 'Overview' }
  })
  const [activeHistory, setActiveHistory] = useState([])
  const setActive = (next) => {
    setActiveHistory(previous => active === next ? previous : [...previous.slice(-19), active])
    setActiveState(next)
  }
  const goBack = () => {
    setActiveHistory(previous => {
      const next = previous[previous.length - 1] || 'Overview'
      setActiveState(next)
      return previous.slice(0, -1)
    })
  }
  const [accountSection, setAccountSection] = useState('menu')
  const [selectedCategory, setSelectedCategory] = useState('technology')
  const [mfaFactors, setMfaFactors] = useState([])
  const [mfaFactorId, setMfaFactorId] = useState('')
  const [mfaChallengeId, setMfaChallengeId] = useState('')
  const [mfaCode, setMfaCode] = useState('')
  const [mfaQr, setMfaQr] = useState('')
  const [mfaSecret, setMfaSecret] = useState('')
  const [mfaBusy, setMfaBusy] = useState(false)
  const [mfaMessage, setMfaMessage] = useState('')
  const [mfaError, setMfaError] = useState('')
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [activityNotifications, setActivityNotifications] = useState(true)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [workspace, setWorkspace] = useState({ profile: null, account: null, positions: [], transactions: [], withdrawals: [], tickets: [], notifications: [], announcements: [], roles: [], products: [], orders: [] })
  const [workspaceLoading, setWorkspaceLoading] = useState(false)
  const [workspaceError, setWorkspaceError] = useState('')
  const [supportBusy, setSupportBusy] = useState(false)
  const [supportMessage, setSupportMessage] = useState('')
  const [staffWorkspace, setStaffWorkspace] = useState({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [] })
  const [staffLoading, setStaffLoading] = useState(false)
  const [staffError, setStaffError] = useState('')
  const [staffActionBusy, setStaffActionBusy] = useState(false)
  const [staffActionMessage, setStaffActionMessage] = useState('')
  const [orderBusy, setOrderBusy] = useState(false)
  const [orderMessage, setOrderMessage] = useState('')
  const [withdrawalBusy, setWithdrawalBusy] = useState(false)
  const [withdrawalMessage, setWithdrawalMessage] = useState('')
  const [selectedWithdrawalMethod, setSelectedWithdrawalMethod] = useState('bank_transfer')
  const [selectedDepositMethod, setSelectedDepositMethod] = useState('')
  const [balanceVisible, setBalanceVisible] = useState(false)
  const [profileBusy, setProfileBusy] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoMessage, setPhotoMessage] = useState('')
  const [tierMessage, setTierMessage] = useState('')
  const [tierBusy, setTierBusy] = useState(false)
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')

  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (mounted) {
        setSession(session)
        setAuthInitializing(false)
        if (session) await continueAfterLogin(session)
      }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      if (event === 'PASSWORD_RECOVERY') { setAuthMode('update'); setAuthMessage('Choose a new password for your account.'); setPage('auth') }
      else if (event === 'SIGNED_OUT') { setPage('home'); setMfaCode(''); setMfaChallengeId('') }
    })
    return () => { mounted = false; subscription.unsubscribe() }
  }, [])

  const resendSignupCode = async () => {
    setAuthLoading(true)
    setAuthMessage('')
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email: authEmail.trim() })
      if (error) throw error
      setAuthMessage('A new verification code has been sent. Check your inbox.')
    } catch (error) {
      setAuthMessage(error.message || 'A new code could not be sent. Please wait and try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  const openAuth = (mode) => {
    setAuthMode(mode)
    setAuthOtp('')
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

  const continueAfterLogin = async (activeSession) => {
    try {
      const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      if (error) throw error
      if (data.nextLevel === 'aal2' && data.currentLevel !== 'aal2') {
        const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors()
        if (factorsError) throw factorsError
        const factor = factors.totp.find(item => item.status === 'verified')
        if (!factor) throw new Error('An authenticator is required, but no verified factor was found.')
        const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: factor.id })
        if (challengeError) throw challengeError
        setMfaFactorId(factor.id)
        setMfaChallengeId(challenge.id)
        setMfaCode('')
        setMfaError('')
        setPage('mfa')
      } else {
        setPage('dashboard')
      }
    } catch (error) {
      setMfaError(error.message || 'Could not check authenticator status.')
      setPage('mfa')
    }
  }

  const submitMfaChallenge = async (event) => {
    event.preventDefault()
    if (!mfaFactorId || !mfaChallengeId || !mfaCode.trim()) return
    setMfaBusy(true)
    setMfaError('')
    try {
      const { error } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: mfaChallengeId,
        code: mfaCode.trim(),
      })
      if (error) throw error
      setMfaCode('')
      setMfaChallengeId('')
      setMfaError('')
      setPage('dashboard')
      setActive('Overview')
    } catch (error) {
      setMfaError(error.message || 'The authenticator code was not accepted.')
    } finally {
      setMfaBusy(false)
    }
  }

  const loadMfaFactors = async () => {
    const { data, error } = await supabase.auth.mfa.listFactors()
    if (error) throw error
    const factors = data.totp || []
    setMfaFactors(factors)
    return factors
  }

  const startAuthenticatorSetup = async () => {
    setMfaBusy(true)
    setMfaMessage('')
    setMfaError('')
    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'Nexora Authenticator',
      })
      if (error) throw error
      setMfaFactorId(data.id)
      setMfaQr(data.totp.qr_code)
      setMfaSecret(data.totp.secret)
      setMfaMessage('Scan the QR code with your authenticator app, then enter its current 6-digit code below.')
    } catch (error) {
      setMfaError(error.message || 'Could not start authenticator setup.')
    } finally {
      setMfaBusy(false)
    }
  }

  const verifyAuthenticatorSetup = async (event) => {
    event.preventDefault()
    if (!mfaFactorId || !mfaCode.trim()) return
    setMfaBusy(true)
    setMfaError('')
    try {
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: mfaFactorId })
      if (challengeError) throw challengeError
      const { error } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challenge.id,
        code: mfaCode.trim(),
      })
      if (error) throw error
      setMfaQr('')
      setMfaSecret('')
      setMfaCode('')
      setMfaFactorId('')
      setMfaMessage('Authenticator enabled successfully. You will need a code from your authenticator app when signing in.')
      await loadMfaFactors()
    } catch (error) {
      setMfaError(error.message || 'The code could not be verified. Try the latest code from your app.')
    } finally {
      setMfaBusy(false)
    }
  }

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    setAuthLoading(true)
    setAuthMessage('')
    try {
      if (authMode === 'verify') {
        const { data, error } = await supabase.auth.verifyOtp({ email: authEmail.trim(), token: authOtp.trim(), type: 'email' })
        if (error) throw error
        setAuthOtp('')
        setSession(data.session)
        await continueAfterLogin(data.session)
      } else if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: {
            data: { full_name: authName.trim(), phone: `${signupCountries.find(country => country.code === authCountry)?.dial || ''}${authPhone.replace(/\D/g, '').replace(/^0+/, '')}`, country_code: authCountry },
            emailRedirectTo: window.location.origin + import.meta.env.BASE_URL,
          },
        })
        if (error) throw error
        if (data.session) { setSession(data.session); await continueAfterLogin(data.session) }
        else { setAuthMode('verify'); setAuthMessage('We sent a 6-digit verification code to your email. Enter it below to activate your account.') }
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
        await continueAfterLogin(data.session)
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
    setActiveState('Overview')
    setActiveHistory([])
    try { localStorage.removeItem('nexora_customer_active_page') } catch {}
    window.scrollTo(0, 0)
  }

  const displayName = session?.user?.user_metadata?.full_name || session?.user?.email?.split('@')[0] || 'Nexora Member'
  const nameParts = displayName.trim().split(/\s+/).filter(Boolean)
  const initials = nameParts.map(part => part[0]).join('').slice(0, 2).toUpperCase()
  const profileAvatarUrl = workspace.profile?.avatar_path ? supabase.storage.from('profile-photos').getPublicUrl(workspace.profile.avatar_path).data.publicUrl : ''
  const completedTotal = (types) => (workspace.transactions || []).filter(item => types.includes(item.transaction_type) && item.status === 'completed').reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const accountCurrency = workspace.account?.account_currency || 'USD'

  useEffect(() => {
    if (session?.user?.id && page === 'dashboard') {
      try { localStorage.setItem('nexora_customer_active_page', active) } catch {}
    }
  }, [active, session?.user?.id, page])

  useEffect(() => {
    if (active !== 'My Account') setAccountSection('menu')
  }, [active])

  useEffect(() => {
    if (active === 'Settings' && session) {
      loadMfaFactors().catch(error => setMfaError(error.message || 'Could not load authenticator status.'))
    }
  }, [active, session])

  useEffect(() => {
    if (!session?.user?.id) {
      setWorkspace({ profile: null, account: null, positions: [], transactions: [], withdrawals: [], tickets: [], notifications: [], announcements: [], roles: [] })
      return
    }
    let activeRequest = true
    setWorkspaceLoading(true)
    setWorkspaceError('')
    loadCustomerWorkspace(session.user.id)
      .then(data => { if (activeRequest) setWorkspace(data) })
      .catch(error => { if (activeRequest) setWorkspaceError(error.message || 'Could not load your account information.') })
      .finally(() => { if (activeRequest) setWorkspaceLoading(false) })
    return () => { activeRequest = false }
  }, [session?.user?.id, active])

  useEffect(() => {
    const staffRoles = (workspace.roles || []).filter(role => ['admin', 'manager', 'cashier', 'password_support'].includes(role))
    if (!session?.user?.id || !staffRoles.length) {
      setStaffWorkspace({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [] })
      return
    }
    let activeRequest = true
    setStaffLoading(true)
    setStaffError('')
    loadStaffWorkspace(staffRoles)
      .then(data => { if (activeRequest) setStaffWorkspace(data) })
      .catch(error => { if (activeRequest) setStaffError(error.message || 'Staff records could not be loaded.') })
      .finally(() => { if (activeRequest) setStaffLoading(false) })
    return () => { activeRequest = false }
  }, [session?.user?.id, (workspace.roles || []).join('|')])

  const refreshStaffWorkspace = async () => {
    const refreshed = await loadCustomerWorkspace(session.user.id)
    setWorkspace(refreshed)
    if ((refreshed.roles || []).length) setStaffWorkspace(await loadStaffWorkspace(refreshed.roles))
    else setStaffWorkspace({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [], products: [], orders: [], contacts: [], marketInstruments: [] })
  }

  const runStaffAction = async (action, message) => {
    setStaffActionBusy(true)
    setStaffActionMessage('')
    setStaffError('')
    try {
      await action()
      await refreshStaffWorkspace()
      setStaffActionMessage(message)
    } catch (error) {
      setStaffActionMessage(error.message || 'The staff action could not be completed.')
    } finally {
      setStaffActionBusy(false)
    }
  }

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
          <h1>{authMode === 'signup' ? 'Create your account.' : authMode === 'verify' ? 'Verify your email.' : authMode === 'reset' ? 'Reset your password.' : authMode === 'update' ? 'Choose a new password.' : 'Welcome back.'}</h1>
          <p className="auth-intro">{authMode === 'signup' ? 'Register with your email to access your Nexora customer portal.' : authMode === 'verify' ? `Enter the 6-digit code sent to ${authEmail}.` : authMode === 'reset' ? 'Enter your email address and we will send a password reset link.' : authMode === 'update' ? 'Create a new password to secure your account.' : 'Sign in securely to continue to your customer portal.'}</p>
          <form className="auth-form" onSubmit={handleAuthSubmit}>
            {authMode === 'signup' && <label>Full name<input type="text" autoComplete="name" value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Your full name" required /></label>}\n            {authMode === 'signup' && <><label>Country<select value={authCountry} onChange={(event) => setAuthCountry(event.target.value)} required><option value="" disabled>Select your country</option>{signupCountries.map(country => <option key={country.code} value={country.code}>{country.name} ({country.dial})</option>)}</select></label><label>Phone number<input type="tel" autoComplete="tel-national" inputMode="tel" value={authPhone} onChange={(event) => setAuthPhone(event.target.value.replace(/[^0-9 ]/g, '').slice(0, 18))} placeholder="Enter your phone number" required /></label></>}
            {authMode !== 'update' && <label>Email address<input type="email" autoComplete="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="you@example.com" required disabled={authMode === 'verify'} /></label>}
            {authMode === 'verify' && <label>Email verification code<input type="text" inputMode="numeric" autoComplete="one-time-code" value={authOtp} onChange={(event) => setAuthOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Enter 6-digit code" minLength={6} maxLength={6} pattern="[0-9]{6}" required /></label>}
            {authMode !== 'reset' && authMode !== 'verify' && <label>Password<input type="password" autoComplete={authMode === 'signup' || authMode === 'update' ? 'new-password' : 'current-password'} value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} placeholder="At least 8 characters" minLength={8} required /></label>}
            {authMode === 'login' && <button type="button" className="auth-text-button" onClick={() => openAuth('reset')}>Forgot password?</button>}
            {authMessage && <div className="auth-message" role="status">{authMessage}</div>}
            <button className="auth-submit" type="submit" disabled={authLoading}>{authLoading ? 'Please wait...' : authMode === 'signup' ? 'Create account' : authMode === 'verify' ? 'Verify email' : authMode === 'reset' ? 'Send reset link' : authMode === 'update' ? 'Update password' : 'Log in securely'}</button>
            {authMode === 'verify' && <button type="button" className="auth-text-button" onClick={resendSignupCode} disabled={authLoading}>Resend verification code</button>}
          </form>
          <div className="auth-switch">{authMode === 'signup' ? <>Already registered? <button onClick={() => openAuth('login')}>Log in</button></> : authMode === 'verify' ? <>Entered the wrong email? <button onClick={() => openAuth('signup')}>Go back</button></> : authMode === 'reset' ? <>Remembered your password? <button onClick={() => openAuth('login')}>Back to login</button></> : authMode === 'update' ? <>Password reset? <button onClick={goDashboard}>Return to account</button></> : <>New to Nexora? <button onClick={() => openAuth('signup')}>Create an account</button></>}</div>
          <button className="auth-back" onClick={goHome}>← Back to website</button>
          <p className="auth-disclaimer">Nexora is currently being configured. Deposits, withdrawals and investment services are not connected yet.</p>
        </div>
      </div>
    )
  }

  if (page === 'mfa') {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <a className="brand auth-brand" href="#home" onClick={(event) => { event.preventDefault(); goHome() }}><span className="brand-icon">N</span><span>NEXORA<small>CAPITAL & INVESTMENTS</small></span></a>
          <span className="eyebrow">EXTRA ACCOUNT SECURITY</span>
          <h1>Verify it's you.</h1>
          <p className="auth-intro">Enter the current 6-digit code from your authenticator app to finish signing in.</p>
          <form className="auth-form" onSubmit={submitMfaChallenge}>
            <label>Authenticator code<input inputMode="numeric" autoComplete="one-time-code" value={mfaCode} onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" minLength={6} maxLength={6} required /></label>
            {mfaError && <div className="auth-message" role="alert">{mfaError}</div>}
            <button className="auth-submit" type="submit" disabled={mfaBusy || mfaCode.length !== 6}>{mfaBusy ? 'Verifying...' : 'Verify and continue'}</button>
          </form>
          <button className="auth-back" onClick={handleSignOut}>Cancel and sign out</button>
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
            <div className="avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
            <div className="dash-profile-status">
              <small>{workspace.account?.account_status === 'active' ? 'Active customer' : 'Account setup in progress'}</small>
            </div>
            <button type="button" className="dash-profile-initials" onClick={() => setActive('My Account')} aria-label="Open your profile and account details">{initials}</button>
          </div>

          <span className="dash-label">WORKSPACE</span>
          {['Overview', 'My Portfolio', 'Investment Products', 'Stock Markets', 'Transactions', 'Withdrawals', 'Notifications'].map(item => (
            <button
              key={item}
              className={`dash-link ${active === item ? 'selected' : ''}`}
              onClick={() => setActive(item)}
            >
              {item === 'Overview' ? '⌂' : item === 'My Portfolio' ? '◈' : item === 'Stock Markets' ? '⌁' : item === 'Investment Products' ? '◉' : '↔'}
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

          {(workspace.roles || []).length > 0 && (
            <>
              <span className="dash-label">STAFF</span>
              <button className={`dash-link ${active === 'Staff Workspace' ? 'selected' : ''}`} onClick={() => setActive('Staff Workspace')}>▦ <span>Staff Workspace</span></button>
            </>
          )}

          <button className="dash-link logout" onClick={handleSignOut}>
            ↪ <span>Sign out</span>
          </button>
        </aside>

        <main className="dash-main">
          <header className="dash-topbar">
            <div className="dash-heading-group">
              <button type="button" className="dash-back-button" onClick={goBack} aria-label="Go back">← Back</button>
              <div>
                <span className="dash-greeting">NEXORA CUSTOMER PORTAL</span>
                <h2>{active}</h2>
              </div>
            </div>
            <div className="dash-top-actions">
              <button
                type="button"
                className="notification-bell"
                aria-label={`Open notifications${(workspace.notifications || []).filter(item => !item.read_at).length ? `, ${(workspace.notifications || []).filter(item => !item.read_at).length} unread` : ''}`}
                title="Notifications"
                onClick={() => setActive('Notifications')}
              >
                <span aria-hidden="true">♧</span>
                {(workspace.notifications || []).filter(item => !item.read_at).length > 0 && <i>{(workspace.notifications || []).filter(item => !item.read_at).length > 9 ? '9+' : (workspace.notifications || []).filter(item => !item.read_at).length}</i>}
              </button>
              <span className="demo-badge">{workspace.account?.account_status?.toUpperCase() || 'ACCOUNT SETUP'}</span>
              <div className="avatar small-avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
            </div>
          </header>

          {workspaceError && <div className="auth-message" role="alert">{workspaceError}</div>}
          {workspaceLoading && <div className="auth-message" role="status">Refreshing your account records...</div>}

          {active === 'Overview' && (
            <>
              <section className="dash-stats">
                <article className="dash-stat">
                  <span>PORTFOLIO VALUE</span>
                  <h2>{formatMoney(calculatePortfolioValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>{(workspace.positions || []).length} recorded holdings</small>
                </article>
                <article className="dash-stat">
                  <span>AVAILABLE BALANCE</span>
                  <h2>{workspace.account?.account_status === 'active' ? formatMoney(workspace.availableBalance, workspace.account?.account_currency || 'USD') : '—'}</h2>
                  <small>{workspace.account?.account_status === 'active' ? 'After open withdrawal requests' : 'Available after account activation'}</small>
                </article>
                <article className="dash-stat">
                  <span>TOTAL INVESTED</span>
                  <h2>{formatMoney(calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>Based on recorded portfolio positions</small>
                </article>
                {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                  <article className="dash-stat bonus-balance-stat">
                    <span>BONUS</span>
                    <h2>{formatMoney(100, 'USD')}</h2>
                    <small>Pending · $100 qualifying deposit required</small>
                  </article>
                )}
              </section>

              <section className="mobile-service-grid" aria-label="Quick banking services">
                <button onClick={() => setActive('Deposits')}><span className="mobile-service-icon">＋</span><strong>Deposit</strong></button>
                <button onClick={() => setActive('Withdrawals')}><span className="mobile-service-icon">⇧</span><strong>Withdraw</strong></button>
                <button onClick={() => setActive('Investment Products')}><span className="mobile-service-icon">▤</span><strong>Invest</strong></button>
                <button onClick={() => setActive('Stock Markets')}><span className="mobile-service-icon">⌁</span><strong>Markets</strong></button>
                <button onClick={() => setActive('Transactions')}><span className="mobile-service-icon">↔</span><strong>History</strong></button>
              </section>

              <section className="dash-content-grid">
                <article className="dash-panel portfolio-panel">
                  <div className="panel-heading">
                    <div>
                      <span>INVESTMENT OVERVIEW</span>
                      <h3>Portfolio performance</h3>
                    </div>
                    <span className="period-tag">SETUP IN PROGRESS</span>
                  </div>
                  <div className="empty-chart">
                    <div className="chart-line">◇</div>
                    <strong>{(workspace.positions || []).length ? 'Your portfolio is taking shape' : 'Your investment journey begins here'}</strong>
                    <p>{(workspace.positions || []).length ? 'Your recorded holdings and market valuations are shown in My Portfolio.' : 'Your portfolio activity will appear here after verified investment records are added.'}</p>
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
                  {(workspace.transactions || []).length ? `${(workspace.transactions || []).length} transaction records are available in your account.` : 'No transactions yet. Your account activity will appear here.'}
                </div>
              </section>
            </>
          )}

          {active === 'My Portfolio' && (
            <section className="portfolio-page">
              <div className="portfolio-page-heading">
                <div>
                  <span>WEALTH MANAGEMENT</span>
                  <h3>My Portfolio</h3>
                  <p>View your recorded investments, holdings and portfolio activity in one place.</p>
                </div>
                <div className="portfolio-page-actions">
                  <button className="portfolio-outline-button" onClick={() => setActive('Stock Markets')}>Explore markets</button>
                  <button className="portfolio-primary-button" onClick={() => setActive('Investment Products')}>Explore investments</button>
                </div>
              </div>

              <div className="portfolio-summary-grid">
                <article className="portfolio-summary-card portfolio-value-card">
                  <span>TOTAL PORTFOLIO VALUE</span>
                  <h2>{formatMoney(calculatePortfolioValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>{(workspace.positions || []).length} recorded holdings</small>
                </article>
                <article className="portfolio-summary-card">
                  <span>AMOUNT INVESTED</span>
                  <h2>{formatMoney(calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>From recorded position cost basis</small>
                </article>
                <article className="portfolio-summary-card">
                  <span>UNREALISED PROFIT / LOSS</span>
                  <h2>{(workspace.positions || []).length && workspace.positions.every(position => {
                    const quote = position.market_instruments?.market_quotes
                    return Number((Array.isArray(quote) ? quote[0]?.price : quote?.price) || 0) > 0
                  }) ? formatMoney(calculatePortfolioValue(workspace.positions) - calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD') : '—'}</h2>
                  <small>Shown when current market quotes are available</small>
                </article>
              </div>

              <div className="portfolio-section-card">
                <div className="portfolio-section-heading">
                  <div><span>YOUR ASSETS</span><h4>Holdings</h4></div>
                  <span className="portfolio-count">{(workspace.positions || []).length} positions</span>
                </div>
                {workspaceLoading ? (
                  <div className="portfolio-empty-state"><strong>Loading your holdings…</strong><p>Your latest portfolio records are being retrieved.</p></div>
                ) : (workspace.positions || []).length ? (
                  <div className="portfolio-holdings-list">
                    {(workspace.positions || []).map(position => {
                      const quoteRecord = position.market_instruments?.market_quotes
                      const currentPrice = Number((Array.isArray(quoteRecord) ? quoteRecord[0]?.price : quoteRecord?.price) || 0)
                      const quantity = Number(position.quantity || 0)
                      const cost = Number(position.average_cost || 0)
                      const marketValue = quantity * (currentPrice > 0 ? currentPrice : cost)
                      const title = position.market_instruments?.name || position.investment_products?.name || 'Investment holding'
                      const symbol = position.market_instruments?.symbol || position.currency || 'ASSET'
                      return (
                        <article className="portfolio-holding-row" key={position.id}>
                          <div className="portfolio-asset-icon">{title.slice(0,1).toUpperCase()}</div>
                          <div className="portfolio-asset-name"><strong>{title}</strong><small>{symbol} · {position.position_status?.replaceAll('_',' ') || 'open'}</small></div>
                          <div className="portfolio-holding-metric"><small>Quantity</small><strong>{quantity.toLocaleString('en-US', { maximumFractionDigits: 6 })}</strong></div>
                          <div className="portfolio-holding-metric"><small>Average cost</small><strong>{formatMoney(cost, position.currency || 'USD')}</strong></div>
                          <div className="portfolio-holding-metric"><small>{currentPrice > 0 ? 'Market value' : 'Recorded cost value'}</small><strong>{formatMoney(marketValue, position.currency || 'USD')}</strong></div>
                        </article>
                      )
                    })}
                  </div>
                ) : (
                  <div className="portfolio-empty-state">
                    <div className="portfolio-empty-icon">◈</div>
                    <strong>Your portfolio is ready for your first holding</strong>
                    <p>When an investment is reviewed and recorded in your account, it will appear here with its quantity, cost and available market valuation.</p>
                    <div className="portfolio-empty-actions">
                      <button className="portfolio-primary-button" onClick={() => setActive('Investment Products')}>Browse investment products</button>
                      <button className="portfolio-outline-button" onClick={() => setActive('Stock Markets')}>View markets</button>
                    </div>
                  </div>
                )}
              </div>

              <div className="portfolio-section-card">
                <div className="portfolio-section-heading">
                  <div><span>PORTFOLIO ACTIVITY</span><h4>Investment requests</h4></div>
                  <button className="portfolio-text-button" onClick={() => setActive('Investment Products')}>Explore products →</button>
                </div>
                {(workspace.orders || []).length ? (
                  <div className="portfolio-orders-list">
                    {(workspace.orders || []).slice(0,5).map(order => (
                      <article className="portfolio-order-row" key={order.id}>
                        <div><strong>{order.investment_products?.name || order.market_instruments?.name || order.market_instruments?.symbol || 'Investment request'}</strong><small>{new Date(order.created_at).toLocaleDateString()}</small></div>
                        <strong>{formatMoney(order.amount, order.currency)}</strong>
                        <span className={`portfolio-order-status status-${order.status}`}>{order.status.replaceAll('_',' ')}</span>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="portfolio-activity-empty">No investment requests yet. Your submitted product and market requests, with their review status, will appear here.</div>
                )}
              </div>
              <p className="portfolio-disclaimer">Portfolio figures are calculated from records in your account. Market values and profit/loss are shown only when current quote data is available. Investment values can rise or fall.</p>
            </section>
          )}

          {active === 'Investment Products' && (
            <section className="dash-panel inner-page">
              <span>INVESTMENT OPPORTUNITIES</span>
              <h3>Investment products</h3>
              <p>Review product information and submit an investment request for staff review.</p>
              {orderMessage && <div className="auth-message" role="status">{orderMessage}</div>}
              <div className="product-grid">
                {(workspace.products || []).map(product => <article className="investment-product-card" key={product.id}>
                  <div className="product-card-top"><span>{product.category}</span><span className="market-status">{(product.risk_level || 'RISK NOT SET').replaceAll('_',' ').toUpperCase()}</span></div>
                  <h3>{product.name}</h3>
                  <p>{product.description || 'Product information will be updated by Nexora.'}</p>
                  <div className="product-meta"><span>Minimum</span><strong>{Number(product.minimum_amount) > 0 ? formatMoney(product.minimum_amount, product.currency) : 'To be confirmed'}</strong></div>
                  <div className="product-meta"><span>Currency</span><strong>{product.currency}</strong></div>
                  {product.term_label && <div className="product-meta"><span>Term</span><strong>{product.term_label}</strong></div>}
                  {Number(product.minimum_amount) > 0 ? <form className="staff-action-form" onSubmit={async event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    setOrderBusy(true)
                    setOrderMessage('')
                    try {
                      await submitInvestmentOrder({ userId: session.user.id, productId: product.id, amount: Number(values.get('amount')), currency: product.currency, note: String(values.get('note') || '') })
                      const updated = await loadCustomerWorkspace(session.user.id)
                      setWorkspace(updated)
                      setOrderMessage('Your investment request has been submitted for review. No funds have been taken.')
                      form.reset()
                    } catch (error) {
                      setOrderMessage(error.message || 'Your investment request could not be submitted.')
                    } finally {
                      setOrderBusy(false)
                    }
                  }}>
                    <label>Amount ({product.currency})<input name="amount" type="number" min={product.minimum_amount} step="0.01" required placeholder={String(product.minimum_amount)} /></label>
                    <label>Note (optional)<input name="note" maxLength="500" placeholder="Add a note for the team" /></label>
                    <button className="support-submit-button" type="submit" disabled={orderBusy || workspace.account?.account_status !== 'active'}>{orderBusy ? 'Submitting...' : workspace.account?.account_status === 'active' ? 'Request investment' : 'Account activation required'}</button>
                  </form> : <p className="stock-demo-note">Investment details and minimum amount are being configured. Requests are not yet available.</p>}
                </article>)}
                {!(workspace.products || []).length && <div className="empty-activity">Investment products are being prepared. Published opportunities will appear here when available.</div>}
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>YOUR REQUESTS</span><h3>Investment request history</h3></div></div>
                {(workspace.orders || []).map(order => <article className="support-contact-item" key={order.id}>
                  <strong>{order.investment_products?.name || 'Investment request'} · {order.status.replaceAll('_',' ').toUpperCase()}</strong>
                  <p>{formatMoney(order.amount,order.currency)} · {new Date(order.created_at).toLocaleString()}</p>
                </article>)}
                {!(workspace.orders || []).length && <p className="settings-privacy-note">No investment requests have been submitted yet.</p>}
              </div>
              <p className="stock-demo-note">Submitting a request does not execute a trade or debit your account. Execution will only be enabled after the appropriate regulated investment and settlement services are connected.</p>
            </section>
          )}

          {active === 'Stock Markets' && (
            <section className="dash-panel inner-page market-page">
              <header className="market-page-header">
                <div>
                  <span className="market-page-eyebrow">NEXORA · INVESTMENT MARKETS</span>
                  <h3>Explore the markets</h3>
                  <p>Browse listed companies and configured instruments, then submit an investment request for team review.</p>
                </div>
                <div className="market-page-mark" aria-hidden="true">N</div>
              </header>
              <div className="market-data-disclaimer"><span className="market-data-dot"></span> Market data connected <span>·</span> Delayed quotes; some listings awaiting coverage</div>
              {orderMessage && <div className="auth-message" role="status">{orderMessage}</div>}
              <div className="market-overview">
                <div className="market-overview-heading">
                  <div>
                    <span>GLOBAL EXCHANGES</span>
                    <h3>World market overview</h3>
                  </div>
                  <span className="market-status">REFERENCE MARKETS</span>
                </div>

                <WorldCurrencyOverview />


                <section className="stock-category-section">
                  <span className="category-eyebrow">NEXORA MARKET CATALOGUE</span>
                  <h3>Connected market instruments</h3>
                  <p>Explore available market instruments, review the latest available prices and send an investment request to our team.</p>
                  <div className="stock-list">
                    {(workspace.instruments || []).map(instrument => {
                      const quoteRecord = instrument.market_quotes
                      const quote = Array.isArray(quoteRecord) ? quoteRecord[0] : quoteRecord
                      const saved = workspace.watchlist.some(item => item.instrument_id === instrument.id)
                      return <article className="stock-list-card instrument-card" key={instrument.id}>
                        <div className="stock-company-info"><strong>{instrument.symbol}</strong><div><h4>{instrument.name}</h4><span>{instrument.exchange || instrument.asset_type}</span></div></div>
                        <div className="stock-currency instrument-quote"><span>{quote?.price != null ? formatMoney(quote.price,instrument.currency) : '—'}</span><small>{quote?.as_of ? `Updated ${new Date(quote.as_of).toLocaleString()}${quote.is_delayed ? ' · Delayed' : ''}` : 'Quote unavailable'}</small>{quote?.change_percent != null && <small className={Number(quote.change_percent) >= 0 ? 'market-change-positive' : 'market-change-negative'}>{Number(quote.change_percent) > 0 ? '+' : ''}{Number(quote.change_percent).toFixed(2)}% today</small>}</div>
                        <button className="watchlist-action" type="button" onClick={async () => {
                          try {
                            if (saved) {
                              const row = workspace.watchlist.find(item => item.instrument_id === instrument.id)
                              await removeFromWatchlist(row.id)
                            } else await addToWatchlist(session.user.id,instrument.id)
                            setWorkspace(await loadCustomerWorkspace(session.user.id))
                          } catch (error) { setWorkspaceError(error.message || 'Watchlist could not be updated.') }
                        }}>{saved ? 'Remove from watchlist' : 'Add to watchlist'}</button>
                        <details className="market-request-details">
                          <summary>Request investment review</summary>
                          <form className="market-request-form" onSubmit={async event => {
                          event.preventDefault()
                          const form = event.currentTarget
                          const values = new FormData(form)
                          setOrderBusy(true)
                          setOrderMessage('')
                          try {
                            await submitInvestmentOrder({ userId: session.user.id, instrumentId: instrument.id, amount: Number(values.get('amount')), currency: instrument.currency, note: String(values.get('note') || ''), orderType: 'buy' })
                            setWorkspace(await loadCustomerWorkspace(session.user.id))
                            setOrderMessage('Your market investment request has been sent to our team. It remains pending review; no trade or account debit has taken place.')
                            form.reset()
                          } catch (error) {
                            setOrderMessage(error.message || 'Your market request could not be submitted.')
                          } finally {
                            setOrderBusy(false)
                          }
                        }}>
                          <label>Investment amount ({instrument.currency})<input name="amount" type="number" min="0.01" step="0.01" required placeholder="Enter amount" /></label>
                          <label>Message to investment team <span className="optional-label">Optional</span><input name="note" maxLength="500" placeholder="Add a note or instruction" /></label>
                          <button className="market-request-button" type="submit" disabled={orderBusy || workspace.account?.account_status !== 'active'}>{orderBusy ? 'Sending request…' : workspace.account?.account_status === 'active' ? 'Send investment request' : 'Account activation required'}</button>
                          </form>
                        </details>
                      </article>
                    })}
                    {!(workspace.instruments || []).length && <div className="empty-activity">The market catalogue is being configured. Instruments added by Nexora administrators will appear here.</div>}
                  </div>
                </section>
                <section className="stock-category-section">
                  <span className="category-eyebrow">YOUR SAVED MARKETS</span>
                  <h3>Watchlist</h3>
                  {(workspace.watchlist || []).map(item => <article className="support-contact-item" key={item.id}>
                    <strong>{item.market_instruments?.symbol || 'Instrument'} · {item.market_instruments?.name || 'Market item'}</strong>
                    <p>{item.market_instruments?.exchange || 'Exchange not set'} · {item.market_instruments?.currency || ''}</p>
                  </article>)}
                  {!(workspace.watchlist || []).length && <p className="settings-privacy-note">Add instruments to your watchlist to keep them together.</p>}
                </section>
                <div className="empty-activity">
                  Market catalogue only. Live quotes, order execution and settlement are not connected.
                </div>
              </div>
            </section>
          )}

          {active === 'Deposits' && (
            <section className="dash-panel inner-page">
              <span>ACCOUNT SERVICES</span>
              <h3>Deposit</h3>
              <p>Review the status of deposit services for your Nexora account.</p>
              <div className="deposit-bonus-reminder">
                <strong>Tier 1 welcome bonus: $100</strong>
                <p>A qualifying deposit of at least $100 is required. Deposit services are not yet active, so no payment should be sent until verified instructions are displayed here.</p>
              </div>
              <div className="settings-group deposit-methods-panel">
                <div className="settings-group-heading"><span>ADD FUNDS</span><h3>Choose a deposit method</h3></div>
                <p>Select your preferred method. Payment instructions will be added after the receiving accounts and processing arrangements are configured.</p>
                <div className="deposit-method-grid">
                  {[
                    { name: 'Bank Transfer', detail: 'Domestic bank payment', icon: '↗' },
                    { name: 'Western Union', detail: 'International money transfer', icon: 'W' },
                    { name: 'Zelle', detail: 'US bank-to-bank payments', icon: 'Z' },
                    { name: 'Venmo', detail: 'Digital wallet payments', icon: 'V' },
                    { name: 'Gift Card', detail: 'Gift card deposit option', icon: '▧' },
                  ].map(method => (
                    <button type="button" key={method.name} className={`deposit-method-card ${selectedDepositMethod === method.name ? 'selected' : ''}`} onClick={() => setSelectedDepositMethod(method.name)}>
                      <span className="deposit-method-icon">{method.icon}</span>
                      <span className="deposit-method-copy"><strong>{method.name}</strong><small>{method.detail}</small></span>
                      <span className="deposit-method-status">Coming soon</span>
                    </button>
                  ))}
                </div>
                {selectedDepositMethod && (
                  <div className="deposit-method-notice" role="status">
                    <strong>{selectedDepositMethod}</strong>
                    <p>This deposit method is being configured. No payment details or transfer instructions are available yet. Please do not send money or gift cards.</p>
                  </div>
                )}
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>ACCOUNT RECORDS</span><h3>Recent deposits</h3></div></div>
                {(workspace.transactions || []).filter(item => item.transaction_type === 'deposit').length ? (workspace.transactions || []).filter(item => item.transaction_type === 'deposit').map(item => (
                  <article className="support-contact-item" key={item.id}>
                    <strong>{formatMoney(item.amount,item.currency)} · {item.status.toUpperCase()}</strong>
                    <p>{item.description || item.reference || 'Account deposit'} · {new Date(item.created_at).toLocaleString()}</p>
                  </article>
                )) : <div className="empty-activity">No deposit records yet.</div>}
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
                  <h2>{formatMoney(completedTotal(['deposit']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card">
                  <span>TOTAL WITHDRAWALS</span>
                  <h2>{formatMoney(completedTotal(['withdrawal']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card">
                  <span>INVESTMENT ACTIVITY</span>
                  <h2>{formatMoney(completedTotal(['investment','redemption']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card bonus-total-card">
                  <span>TOTAL BONUS</span>
                  <h2>{formatMoney((workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 100 : 0, 'USD')}</h2>
                  <small>{(workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 'Pending · Awaiting qualifying deposit' : 'No bonus currently available'}</small>
                </article>
              </div>

              <div className="transaction-history-panel">
                <div className="transaction-history-heading">
                  <div>
                    <span>ACCOUNT RECORDS</span>
                    <h3>Recent activity</h3>
                  </div>
                  <span className="market-status">SETUP IN PROGRESS ACCOUNT</span>
                </div>

                {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                  <details className="account-record bonus-record">
                    <summary>
                      <span className="record-brand-mark">N</span>
                      <span className="record-main-copy"><strong>Tier 1 Welcome Bonus</strong><small>Nexora Capital & Investments · Bonus offer</small></span>
                      <span className="record-amount bonus-amount">+{formatMoney(100, 'USD')}<small>Pending</small></span>
                      <span className="record-chevron" aria-hidden="true">⌄</span>
                    </summary>
                    <div className="receipt-wrap">
                      <div className="receipt-paper">
                        <div className="receipt-company">
                          <span className="receipt-logo">N</span>
                          <div><strong>NEXORA</strong><small>CAPITAL & INVESTMENTS</small></div>
                        </div>
                        <div className="receipt-heading"><strong>BONUS OFFER RECEIPT</strong><small>OFFICIAL ACCOUNT RECORD</small></div>
                        <div className="receipt-amount"><small>OFFER VALUE</small><strong>{formatMoney(100, 'USD')}</strong><span className="receipt-status pending">PENDING</span></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-line"><span>Company</span><strong>Nexora Capital & Investments</strong></div>
                        <div className="receipt-line"><span>Offer</span><strong>Tier 1 Welcome Bonus</strong></div>
                        <div className="receipt-line"><span>Offer ID</span><strong>NEX-BONUS-T1</strong></div>
                        <div className="receipt-line"><span>Record date</span><strong>{new Date().toLocaleDateString()}</strong></div>
                        <div className="receipt-line"><span>Status</span><strong className="receipt-pending-text">Awaiting qualifying deposit</strong></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-note"><strong>Qualification requirement</strong><p>A qualifying deposit of at least $100 is required before this offer can be reviewed for crediting.</p></div>
                        <div className="receipt-note"><strong>Account balance notice</strong><p>This is a pending promotional offer only. It is not a completed payment, cash balance or credited reward.</p></div>
                        <div className="receipt-footer">KEEP THIS RECORD FOR YOUR REFERENCE</div>
                      </div>
                      <div className="receipt-actions">
                        <button type="button" className="receipt-action-button" onClick={handleShareReceipt}>↗ Share receipt</button>
                        <button type="button" className="receipt-action-button receipt-download-button" onClick={handleDownloadReceipt}>↓ Download PDF</button>
                      </div>
                      <p className="receipt-action-hint">Download opens your device's print menu. Choose “Save as PDF”.</p>
                    </div>
                  </details>
                )}
                {(workspace.transactions || []).length ? (workspace.transactions || []).map(item => (
                  <details className="account-record" key={item.id}>
                    <summary>
                      <span className="record-type-mark">{item.transaction_type === 'deposit' ? '↓' : item.transaction_type === 'withdrawal' ? '↑' : item.transaction_type === 'investment' ? '◈' : '↔'}</span>
                      <span className="record-main-copy"><strong>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</strong><small>{item.description || item.reference || 'Account transaction'}</small></span>
                      <span className="record-amount">{formatMoney(item.amount,item.currency)}<small className={item.status === 'completed' ? 'record-complete-status' : 'record-pending-status'}>{item.status.replaceAll('_',' ')}</small></span>
                      <span className="record-chevron" aria-hidden="true">⌄</span>
                    </summary>
                    <div className="receipt-wrap">
                      <div className="receipt-paper">
                        <div className="receipt-company">
                          <span className="receipt-logo">N</span>
                          <div><strong>NEXORA</strong><small>CAPITAL & INVESTMENTS</small></div>
                        </div>
                        <div className="receipt-heading"><strong>ACCOUNT ACTIVITY RECORD</strong><small>TRANSACTION DETAILS</small></div>
                        <div className="receipt-amount"><small>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</small><strong>{formatMoney(item.amount,item.currency)}</strong><span className={`receipt-status ${item.status === 'completed' ? 'complete' : 'pending'}`}>{item.status.replaceAll('_',' ').toUpperCase()}</span></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-line"><span>Company</span><strong>Nexora Capital & Investments</strong></div>
                        <div className="receipt-line"><span>Record ID</span><strong>{item.reference || `NX-${String(item.id).slice(-10).toUpperCase()}`}</strong></div>
                        <div className="receipt-line"><span>Transaction type</span><strong>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</strong></div>
                        <div className="receipt-line"><span>Amount</span><strong>{formatMoney(item.amount,item.currency)}</strong></div>
                        <div className="receipt-line"><span>Date & time</span><strong>{new Date(item.created_at).toLocaleString()}</strong></div>
                        <div className="receipt-line"><span>Status</span><strong className={item.status === 'completed' ? 'receipt-complete-text' : 'receipt-pending-text'}>{item.status.replaceAll('_',' ').toUpperCase()}</strong></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-note"><strong>Description</strong><p>{item.description || 'No additional description provided.'}</p></div>
                        <div className="receipt-footer">KEEP THIS RECORD FOR YOUR REFERENCE</div>
                      </div>
                    </div>
                  </details>
                )) : <div className="empty-activity">{workspaceLoading ? 'Loading transaction history...' : 'No transactions available yet. Your account activity will appear here when transactions are recorded.'}</div>}
              </div>

              <p className="stock-demo-note">
                Account amounts are not live yet. Deposits, withdrawals and investments are still being configured.
              </p>
            </section>
          )}

          {active === 'My Account' && (
            <section className="me-page">
              {accountSection === 'menu' && <>
              <div className="me-profile-header">
                <label className="me-avatar me-avatar-upload" title="Change profile photo">
                  {profileAvatarUrl ? <img src={profileAvatarUrl} alt="Your profile" /> : initials}
                  <span aria-hidden="true">✎</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose profile photo" onChange={async event => {
                    const file = event.target.files?.[0]
                    if (!file) return
                    setPhotoBusy(true)
                    setPhotoMessage('')
                    try {
                      await uploadCustomerProfilePhoto({ userId: session.user.id, file, previousPath: workspace.profile?.avatar_path })
                      setWorkspace(await loadCustomerWorkspace(session.user.id))
                      setPhotoMessage('Profile photo updated.')
                    } catch (error) {
                      setPhotoMessage(error.message || 'Your profile photo could not be updated.')
                    } finally {
                      setPhotoBusy(false)
                      event.target.value = ''
                    }
                  }} disabled={photoBusy} />
                </label>
                <div className="me-profile-copy">
                  <strong>{displayName}</strong>
                  <span className="me-tier-badge">{(workspace.profile?.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</span>
                </div>
                <div className="me-header-actions">
                  <button type="button" aria-label="Support" onClick={() => setActive('Support')}>♧</button>
                  <button type="button" aria-label="Settings" onClick={() => setActive('Settings')}>⚙</button>
                </div>
              </div>

              {(photoBusy || photoMessage) && <div className="auth-message" role="status">{photoBusy ? 'Uploading profile photo...' : photoMessage}</div>}

              <div className="me-section-label">ACCOUNT OVERVIEW</div>
              <div className="me-balance-card">
                <div><span>Total Balance</span><button type="button" className="me-eye-button" aria-label={balanceVisible ? 'Hide balance' : 'Show balance'} onClick={() => setBalanceVisible(value => !value)}>{balanceVisible ? '◉' : '◉̸'}</button></div>
                <strong>{balanceVisible ? (workspace.account?.account_status === 'active' ? formatMoney(workspace.totalBalance, workspace.account?.account_currency || 'USD') : '—') : '••••••'}</strong>
                <small>{balanceVisible && workspace.account?.account_status === 'active' ? `Available to withdraw: ${formatMoney(workspace.availableBalance, workspace.account?.account_currency || 'USD')}` : '›'}</small>
              </div>

              <div className="me-section-label">QUICK ACCESS</div>
              <div className="me-quick-actions">
                <button type="button" onClick={() => setActive('Transactions')}><span>▤</span><strong>Transactions</strong></button>
                <button type="button" onClick={() => setAccountSection('limits')}><span>◷</span><strong>Account Limits</strong></button>
                <button type="button" onClick={() => setActive('Settings')}><span>⬟</span><strong>Security Center</strong></button>
              </div>

              {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                <button type="button" className="me-promo-card" onClick={() => setActive('Deposits')}>
                  <span className="me-promo-icon">✦</span>
                  <span><strong>$100 Tier 1 Welcome Offer</strong><small>Pending · qualifying deposit required</small></span>
                  <b>›</b>
                </button>
              )}

              <div className="me-section-label">ACCOUNT & SERVICES</div>
              <div className="me-menu-list">
                <button type="button" onClick={() => setAccountSection('personal')}><span>♙</span><strong>Personal Information</strong><b>›</b></button>
                <button type="button" onClick={() => setAccountSection('verification')}><span>▣</span><strong>Account Verification</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Deposits')}><span>＋</span><strong>Deposit</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Withdrawals')}><span>↗</span><strong>Withdraw</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Settings')}><span>⚙</span><strong>Settings & Password</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Support')}><span>♧</span><strong>Help & Support</strong><b>›</b></button>
                <button type="button" className="me-signout-row" onClick={handleSignOut}><span>↪</span><strong>Sign Out</strong><b>›</b></button>
              </div>
              </>}

              {accountSection === 'personal' && <div className="me-details-section" id="nexora-personal-details">
              <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
              <span>ACCOUNT MANAGEMENT</span>
              <h3>Personal Information</h3>
              <p>View and update your account details.</p>

              <div className="account-profile-card">
                <div className="account-avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
                <div>
                  <h3>{displayName}</h3>
                  <span>Registered customer</span>
                </div>
                <span className="market-status">CUSTOMER ACCOUNT</span>
              </div>

              <div className="tier-bonus-offer">
                <div className="tier-bonus-top"><span>TIER 1 WELCOME OFFER</span><strong>$100</strong></div>
                <h3>Welcome bonus available</h3>
                <p>Make a qualifying deposit of at least <strong>$100</strong> to become eligible to claim this $100 bonus.</p>
                <small>This is a pending promotional offer, not part of your available balance. It will only be credited after the qualifying deposit is received and verified, subject to the published offer terms.</small>
                <button type="button" className="auth-text-button" onClick={() => setActive('Deposits')}>View deposit options</button>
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
                  <strong>{workspace.profile?.phone || 'Not configured'}</strong>
                </article>
                <article className="account-detail-card">
                  <span>ACCOUNT TIER</span>
                  <strong>{(workspace.profile?.account_tier || 'tier_1').replace('_', ' ').toUpperCase()}</strong>
                </article>
              </div>

              {profileMessage && <div className="auth-message" role="status">{profileMessage}</div>}
              <div className="settings-group">
                <div className="settings-group-heading"><span>PERSONAL DETAILS</span><h3>Update your profile</h3></div>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  setProfileBusy(true)
                  setProfileMessage('')
                  try {
                    await updateCustomerProfile({ userId: session.user.id, fullName: String(values.get('full_name')), phone: String(values.get('phone') || ''), countryCode: String(values.get('country_code') || '') })
                    setWorkspace(await loadCustomerWorkspace(session.user.id))
                    setProfileMessage('Your profile has been updated.')
                  } catch (error) { setProfileMessage(error.message || 'Your profile could not be updated.') }
                  finally { setProfileBusy(false) }
                }}>
                  <label>Full name<input name="full_name" required maxLength="120" defaultValue={workspace.profile?.full_name || displayName} /></label>
                  <label>Phone number<input name="phone" maxLength="40" defaultValue={workspace.profile?.phone || ''} placeholder="Phone number" /></label>
                  <label>Country code<input name="country_code" maxLength="3" defaultValue={workspace.profile?.country_code || ''} placeholder="NG" /></label>
                  <button className="support-submit-button" type="submit" disabled={profileBusy}>{profileBusy ? 'Saving...' : 'Save profile'}</button>
                </form>
              </div>
              <p className="stock-demo-note">Your email address is managed by secure sign-in settings. Profile changes are saved to your Nexora account.</p>

              </div>}

              {accountSection === 'verification' && <div className="me-details-section">
              <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
              <div className="tier-verification-panel" id="nexora-tier-panel">
                <div className="tier-heading"><div><span>ACCOUNT VERIFICATION</span><h3>Your account tier</h3></div><strong className={`tier-pill ${workspace.profile?.account_tier || 'tier_1'}`}>{(workspace.profile?.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</strong></div>
                <div className="tier-progress-track"><span className={`tier-progress-fill ${workspace.profile?.account_tier || 'tier_1'}`}></span></div>
                <div className="tier-steps"><span className={(workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 'current' : 'complete'}>Tier 1</span><span className={workspace.profile?.account_tier === 'tier_2' || workspace.profile?.account_tier === 'tier_3' ? 'complete' : ''}>Tier 2</span><span className={workspace.profile?.account_tier === 'tier_3' ? 'current' : ''}>Tier 3</span></div>
                <p>{workspace.profile?.account_tier === 'tier_3' ? 'Your identity verification has been approved.' : workspace.profile?.tier3_status === 'pending' ? 'Your documents have been submitted and are awaiting administrator review.' : workspace.profile?.tier3_status === 'rejected' ? 'Your Tier 3 verification was not approved. Review the note below and submit updated documents.' : workspace.profile?.account_tier === 'tier_2' ? 'Tier 2 reached. Submit identity and proof-of-address documents for Tier 3 review.' : 'Complete your personal details below to progress to Tier 2.'}</p>
                {workspace.profile?.tier3_review_note && <small className="tier-review-note">Review note: {workspace.profile.tier3_review_note}</small>}
              </div>
              <div className="settings-group">
                <div className="settings-group-heading"><span>TIER 2</span><h3>Personal verification details</h3></div>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  setTierBusy(true); setTierMessage('')
                  try {
                    await submitCustomerTierDetails({ userId: session.user.id, dateOfBirth: String(values.get('date_of_birth') || ''), residentialAddress: String(values.get('residential_address') || ''), identityFile: values.get('identity_document'), proofFile: values.get('proof_of_address') })
                    setWorkspace(await loadCustomerWorkspace(session.user.id))
                    setTierMessage('Your verification details have been submitted.')
                  } catch (error) { setTierMessage(error.message || 'Your verification details could not be saved.') }
                  finally { setTierBusy(false) }
                }}>
                  <label>Date of birth<input name="date_of_birth" type="date" max={new Date().toISOString().slice(0,10)} defaultValue={workspace.profile?.date_of_birth || ''} required /></label>
                  <label>Residential address<textarea name="residential_address" rows="2" maxLength="500" defaultValue={workspace.profile?.residential_address || ''} placeholder="House number, street, city, state and postal code" required /></label>
                  <div className="tier-upload-grid">
                    <label>Identity document (PDF, JPG or PNG)<input name="identity_document" type="file" accept=".pdf,image/jpeg,image/png"  /></label>
                    <label>Proof of address (PDF, JPG or PNG)<input name="proof_of_address" type="file" accept=".pdf,image/jpeg,image/png"  /></label>
                  </div>
                  <small className="stock-demo-note">Upload a government-issued ID and a recent proof of address. Maximum 10 MB each. Files are stored privately and are visible only to you and authorized administrators.</small>
                  {tierMessage && <div className="auth-message" role="status">{tierMessage}</div>}
                  <button className="support-submit-button" type="submit" disabled={tierBusy || workspace.profile?.tier3_status === 'pending' || workspace.profile?.tier3_status === 'verified'}>{tierBusy ? 'Submitting...' : workspace.profile?.tier3_status === 'pending' ? 'Awaiting review' : workspace.profile?.tier3_status === 'verified' ? 'Tier 3 verified' : 'Save Tier 2 details / submit documents'}</button>
                </form>
              </div>
              </div>}

              {accountSection === 'limits' && <div className="me-details-section">
                <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
                <span>ACCOUNT LIMITS</span>
                <h3>Limits by account tier</h3>
                <p>Your account tier determines the standard transaction limits available to your account.</p>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 1</span><h3>Basic account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(1000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(1000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 2</span><h3>Enhanced account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 3</span><h3>Fully verified account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(100000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(100000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <p className="stock-demo-note">These are the standard limits currently displayed for each tier. They are informational and are not yet enforced by live deposit or payout providers. Actual service limits may depend on verification, provider availability and applicable requirements.</p>
              </div>}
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
                    <strong>Authenticator app (TOTP)</strong>
                    <p>Protect your account with a rotating 6-digit code from Google Authenticator, Microsoft Authenticator, Authy or another compatible app.</p>
                    <div className="mfa-status">{mfaFactors.some(factor => factor.status === 'verified') ? 'AUTHENTICATOR ACTIVE' : 'NOT SET UP'}</div>
                  </div>
                  <button type="button" className="settings-toggle enabled" disabled={mfaBusy || mfaFactors.some(factor => factor.status === 'verified')} onClick={startAuthenticatorSetup}>
                    {mfaFactors.some(factor => factor.status === 'verified') ? 'ACTIVE' : mfaBusy ? 'PLEASE WAIT' : 'SET UP'}
                  </button>
                </div>
                {mfaQr && (
                  <div className="mfa-setup-panel">
                    <h4>1. Scan this QR code</h4>
                    <p>Open your authenticator app, add an account, then scan this code.</p>
                    <img className="mfa-qr" src={mfaQr} alt="Authenticator setup QR code" />
                    <details>
                      <summary>Can't scan? Enter setup key manually</summary>
                      <code className="mfa-secret">{mfaSecret}</code>
                    </details>
                    <form className="mfa-verify-form" onSubmit={verifyAuthenticatorSetup}>
                      <label>2. Enter the 6-digit code from your app<input inputMode="numeric" autoComplete="one-time-code" value={mfaCode} onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" minLength={6} maxLength={6} required /></label>
                      <button className="auth-submit" type="submit" disabled={mfaBusy || mfaCode.length !== 6}>{mfaBusy ? 'Verifying...' : 'Enable authenticator'}</button>
                    </form>
                  </div>
                )}
                {mfaMessage && <div className="auth-message" role="status">{mfaMessage}</div>}
                {mfaError && <div className="auth-message" role="alert">{mfaError}</div>}

                <div className="settings-option">
                  <div>
                    <strong>Password management</strong>
                    <p>Change your password while signed in. Use at least 8 characters.</p>
                  </div>
                  <span className="settings-status">AVAILABLE</span>
                </div>
                {passwordMessage && <div className="auth-message" role="status">{passwordMessage}</div>}
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setPasswordBusy(true)
                  setPasswordMessage('')
                  try {
                    await changeCustomerPassword(String(values.get('new_password')))
                    form.reset()
                    setPasswordMessage('Your password has been updated.')
                  } catch (error) { setPasswordMessage(error.message || 'Your password could not be updated.') }
                  finally { setPasswordBusy(false) }
                }}>
                  <label>New password<input name="new_password" type="password" minLength="8" autoComplete="new-password" required placeholder="At least 8 characters" /></label>
                  <button className="support-submit-button" type="submit" disabled={passwordBusy}>{passwordBusy ? 'Updating...' : 'Update password'}</button>
                </form>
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
                Authenticator setup is secured by Supabase Auth. Keep your authenticator app and setup key private. If you lose access to your authenticator, contact support before removing your factor.
              </p>
            </section>
          )}

          {active === 'Withdrawals' && (
            <section className="dash-panel inner-page">
              <span>ACCOUNT SERVICES</span>
              <h3>Withdrawals</h3>
              <p>Review withdrawal requests associated with your account.</p>
              {withdrawalMessage && <div className="auth-message" role="status">{withdrawalMessage}</div>}
              <div className="settings-group">
                <div className="settings-group-heading"><span>REQUEST A PAYOUT</span><h3>Submit withdrawal request</h3></div>
                <p>Requests are checked against your settled account balance and reviewed by the finance team.</p>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setWithdrawalBusy(true)
                  setWithdrawalMessage('')
                  try {
                    await submitWithdrawalRequest({
                      amount: Number(values.get('amount')),
                      currency: workspace.account?.account_currency || 'USD',
                      method: String(values.get('method')),
                      destination: JSON.stringify(Object.fromEntries([...values.entries()].filter(([key, value]) => !['amount', 'method'].includes(key) && String(value).trim()).map(([key, value]) => [key, String(value).trim()]))),
                    })
                    const updated = await loadCustomerWorkspace(session.user.id)
                    setWorkspace(updated)
                    setWithdrawalMessage('Your withdrawal request has been submitted for finance review.')
                    form.reset()
                  } catch (error) {
                    setWithdrawalMessage(error.message || 'Your withdrawal request could not be submitted.')
                  } finally {
                    setWithdrawalBusy(false)
                  }
                }}>
                  <label>Amount ({workspace.account?.account_currency || 'USD'})<input name="amount" type="number" min="0.01" step="0.01" required placeholder="Enter amount" /></label>
                  <label>Payout method<select name="method" value={selectedWithdrawalMethod} onChange={event => setSelectedWithdrawalMethod(event.target.value)} required>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="bep20">USDT (BEP20)</option>
                    <option value="solana">Solana (SOL)</option>
                    <option value="bitcoin">Bitcoin (BTC)</option>
                    <option value="zelle">Zelle</option>
                  </select></label>
                  {selectedWithdrawalMethod === 'bank_transfer' && <>
                    <label>Account holder name<input name="account_holder" autoComplete="name" required placeholder="Name on bank account" /></label>
                    <label>Bank name<input name="bank_name" required placeholder="Receiving bank" /></label>
                    <label>Country<input name="bank_country" required placeholder="Bank country" /></label>
                    <label>Account number / IBAN<input name="account_number" required placeholder="Account number or IBAN" /></label>
                    <label>SWIFT / BIC or routing code<input name="bank_code" placeholder="SWIFT, BIC or routing code (if applicable)" /></label>
                  </>}
                  {selectedWithdrawalMethod === 'credit_card' && <>
                    <label>Cardholder name<input name="cardholder_name" autoComplete="cc-name" required placeholder="Name on card" /></label>
                    <label>Card issuer / bank<input name="card_issuer" required placeholder="Card issuing bank" /></label>
                    <label>Card network<select name="card_network" defaultValue="" required><option value="" disabled>Select network</option><option>Visa</option><option>Mastercard</option><option>American Express</option><option>Discover</option><option>Other</option></select></label>
                    <label>Last 4 digits only<input name="card_last4" inputMode="numeric" pattern="[0-9]{4}" maxLength="4" required placeholder="1234" /></label>
                    <p className="stock-demo-note">Never enter the full card number, expiry date, CVV, PIN or OTP. Card payouts may require a supported provider or refund to the original card.</p>
                  </>}
                  {selectedWithdrawalMethod === 'bep20' && <>
                    <label>USDT BEP20 wallet address<input name="wallet_address" required placeholder="Paste your BNB Smart Chain (BEP20) address" /></label>
                    <label>Network confirmation<input value="BNB Smart Chain (BEP20)" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'solana' && <>
                    <label>Solana wallet address<input name="wallet_address" required placeholder="Paste your Solana (SOL) address" /></label>
                    <label>Network confirmation<input value="Solana network" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'bitcoin' && <>
                    <label>Bitcoin wallet address<input name="wallet_address" required placeholder="Paste your BTC receiving address" /></label>
                    <label>Asset / network confirmation<input value="Bitcoin (BTC) network" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'zelle' && <>
                    <label>Zelle registered email or US phone<input name="zelle_contact" required placeholder="Email address or US phone linked to Zelle" /></label>
                    <label>Recipient full name<input name="recipient_name" required placeholder="Name registered with Zelle" /></label>
                  </>}
                  <button className="support-submit-button" type="submit" disabled={withdrawalBusy || workspace.account?.account_status !== 'active'}>{withdrawalBusy ? 'Submitting...' : workspace.account?.account_status === 'active' ? 'Submit withdrawal request' : 'Account activation required'}</button>
                </form>
                <p className="stock-demo-note">Never enter your banking password, card PIN, OTP or wallet recovery phrase. Submitting a request does not mean a payout has been made.</p>
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>WITHDRAWAL HISTORY</span><h3>Your requests</h3></div></div>
                {(workspace.withdrawals || []).length ? (workspace.withdrawals || []).map(item => (
                  <div className="support-contact-item" key={item.id}>
                    <strong>{formatMoney(item.amount, item.currency)} · {item.status.replaceAll('_', ' ').toUpperCase()}</strong>
                    <p>{item.payout_method} · {new Date(item.created_at).toLocaleString()}</p>
                  </div>
                )) : <div className="empty-activity">You have no withdrawal requests yet.</div>}
              </div>
              <p className="stock-demo-note">Withdrawal processing will be enabled after a verified payment and settlement provider is connected. No payout can be made from this page yet.</p>
            </section>
          )}

          {active === 'Notifications' && (
            <section className="dash-panel inner-page">
              <span>YOUR UPDATES</span>
              <h3>Notifications</h3>
              <p>Account alerts and Nexora announcements.</p>
              {[...(workspace.notifications || []).map(item => ({ ...item, kind: 'notification' })), ...(workspace.announcements || []).map(item => ({ ...item, kind: 'announcement' }))].sort((a,b) => new Date(b.created_at || b.published_at) - new Date(a.created_at || a.published_at)).map(item => (
                <article className="support-contact-item" key={item.id}>
                  <strong>{item.title}</strong>
                  <p>{item.body}</p>
                  <small>{new Date(item.created_at || item.published_at).toLocaleString()}</small>
                  {item.kind === 'notification' && <button type="button" className="auth-text-button" disabled={Boolean(item.read_at)} onClick={async () => {
                    try {
                      await markNotificationRead(item.id)
                      setWorkspace(await loadCustomerWorkspace(session.user.id))
                    } catch (error) { setWorkspaceError(error.message || 'Could not update notification.') }
                  }}>{item.read_at ? 'Read' : 'Mark as read'}</button>}
                </article>
              ))}
              {!(workspace.notifications || []).length && !(workspace.announcements || []).length && <div className="empty-activity">You're all caught up. New account updates will appear here.</div>}
            </section>
          )}

          {active === 'Staff Workspace' && (workspace.roles || []).length > 0 && (
            <section className="dash-panel inner-page staff-workspace">
              <span>RESTRICTED STAFF AREA</span>
              <h3>Staff workspace</h3>
              <p>Secure operations for the permissions assigned to your account.</p>
              {staffLoading && <div className="auth-message" role="status">Loading authorized staff records...</div>}
              {staffError && <div className="auth-message" role="alert">{staffError}</div>}
              {staffActionMessage && <div className="auth-message" role="status">{staffActionMessage}</div>}
              <div className="dash-stats">
                <article className="dash-stat"><span>CUSTOMER PROFILES</span><h2>{(staffWorkspace.customers || []).length}</h2><small>Latest 100 profiles</small></article>
                <article className="dash-stat"><span>ACCOUNT RECORDS</span><h2>{(staffWorkspace.accounts || []).length}</h2><small>Latest 100 accounts</small></article>
                {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <article className="dash-stat"><span>WITHDRAWAL REQUESTS</span><h2>{(staffWorkspace.withdrawals || []).length}</h2><small>Latest 100 requests</small></article>}
              </div>

              {(workspace.roles || []).some(role => ['admin','manager'].includes(role)) && <>
                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>MARKET CATALOGUE</span><h3>Add a market instrument</h3></div>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => saveMarketInstrument({
                      symbol: String(values.get('symbol')), name: String(values.get('name')),
                      asset_type: String(values.get('asset_type')), exchange: String(values.get('exchange')),
                      currency: String(values.get('currency')), country_code: String(values.get('country_code')),
                      sector: String(values.get('sector')), description: String(values.get('description')),
                      is_active: values.get('is_active') === 'on',
                    }), 'Market instrument saved.')
                    form.reset()
                  }}>
                    <div className="staff-form-columns">
                      <label>Ticker symbol<input name="symbol" required maxLength="24" placeholder="AAPL" /></label>
                      <label>Instrument name<input name="name" required maxLength="160" placeholder="Apple Inc." /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Asset type<select name="asset_type" defaultValue="equity"><option value="equity">Equity</option><option value="etf">ETF</option><option value="bond">Bond</option><option value="fund">Fund</option><option value="crypto">Crypto</option><option value="index">Index</option><option value="commodity">Commodity</option></select></label>
                      <label>Exchange<input name="exchange" maxLength="80" placeholder="NASDAQ" /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Currency<select name="currency" defaultValue="USD"><option>USD</option><option>NGN</option><option>GBP</option><option>EUR</option></select></label>
                      <label>Country code<input name="country_code" maxLength="3" placeholder="US" /></label>
                    </div>
                    <label>Sector<input name="sector" maxLength="100" placeholder="Technology" /></label>
                    <label>Description<textarea name="description" rows="2" maxLength="2000" /></label>
                    <label className="staff-checkbox-label"><input name="is_active" type="checkbox" defaultChecked /> Active in customer catalogue</label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Save market instrument'}</button>
                  </form>
                  {staffWorkspace.marketInstruments?.map(instrument => <article className="support-contact-item" key={instrument.id}>
                    <strong>{instrument.symbol} · {instrument.name}</strong>
                    <p>{instrument.exchange || 'Exchange not set'} · {instrument.currency} · {instrument.is_active ? 'Active' : 'Hidden'}</p>
                    <button type="button" className="auth-text-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => saveMarketInstrument({ ...instrument, is_active: !instrument.is_active }), instrument.is_active ? 'Instrument hidden from customers.' : 'Instrument activated.')}>{instrument.is_active ? 'Hide instrument' : 'Activate instrument'}</button>
                  </article>)}
                </div>


                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>PRODUCT CATALOGUE</span><h3>Create an investment product</h3></div>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => saveInvestmentProduct({
                      name: String(values.get('name')), category: String(values.get('category')),
                      description: String(values.get('description')), currency: String(values.get('currency')),
                      minimum_amount: Number(values.get('minimum_amount')), risk_level: String(values.get('risk_level')),
                      term_label: String(values.get('term_label')), is_published: values.get('is_published') === 'on',
                    }), 'Investment product saved.')
                    form.reset()
                  }}>
                    <label>Product name<input name="name" required maxLength="120" placeholder="Global Equity Fund" /></label>
                    <label>Category<input name="category" required maxLength="80" placeholder="Equities" /></label>
                    <label>Description<textarea name="description" rows="3" maxLength="4000" placeholder="Explain the product, its risks and terms." /></label>
                    <div className="staff-form-columns">
                      <label>Currency<select name="currency" defaultValue="USD"><option>USD</option><option>NGN</option><option>GBP</option><option>EUR</option></select></label>
                      <label>Minimum amount<input name="minimum_amount" type="number" min="0" step="0.01" defaultValue="0" required /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Risk level<select name="risk_level" defaultValue="moderate"><option value="low">Low</option><option value="moderate">Moderate</option><option value="high">High</option><option value="very_high">Very high</option></select></label>
                      <label>Term label<input name="term_label" maxLength="120" placeholder="Open-ended" /></label>
                    </div>
                    <label className="staff-checkbox-label"><input name="is_published" type="checkbox" /> Publish to customers</label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Save investment product'}</button>
                  </form>
                  <div className="staff-record-list">
                    {staffWorkspace.products?.map(product => <article className="support-contact-item" key={product.id}>
                      <strong>{product.name} · {product.is_published ? 'PUBLISHED' : 'DRAFT'}</strong>
                      <p>{product.category} · Minimum {formatMoney(product.minimum_amount,product.currency)} · {product.risk_level || 'Risk not set'}</p>
                      <button className="auth-text-button" type="button" disabled={staffActionBusy} onClick={() => runStaffAction(() => saveInvestmentProduct({ ...product, is_published: !product.is_published }), product.is_published ? 'Product unpublished.' : 'Product published.')}>{product.is_published ? 'Unpublish' : 'Publish'}</button>
                    </article>)}
                  </div>
                </div>


                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>ADMINISTRATION</span><h3>Staff role management</h3></div>
                  <p>Grant or remove staff permissions. Only administrators can change roles.</p>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => setStaffRole(String(values.get('user_id')), String(values.get('role')), values.get('action') === 'grant'), 'Staff permissions updated.')
                    event.currentTarget.reset()
                  }}>
                    <label>Account
                      <select name="user_id" required defaultValue=""><option value="" disabled>Select a user</option>{(staffWorkspace.staffUsers || []).map(user => <option key={user.user_id} value={user.user_id}>{user.email || user.full_name || user.user_id}</option>)}</select>
                    </label>
                    <label>Role
                      <select name="role" defaultValue="manager"><option value="manager">Manager</option><option value="cashier">Cashier</option><option value="password_support">Password support</option><option value="admin">Administrator</option></select>
                    </label>
                    <label>Action
                      <select name="action" defaultValue="grant"><option value="grant">Grant role</option><option value="revoke">Remove role</option></select>
                    </label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy || !(staffWorkspace.staffUsers || []).length}>{staffActionBusy ? 'Saving...' : 'Save staff access'}</button>
                  </form>
                  <div className="staff-record-list">
                    {(staffWorkspace.staffUsers || []).filter(user => user.roles?.length).map(user => <article className="support-contact-item" key={user.user_id}>
                      <strong>{user.email || user.full_name || 'Nexora user'}</strong>
                      <p>{user.roles.join(' · ')}</p>
                    </article>)}
                  </div>
                </div>

                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>COMMUNICATIONS</span><h3>Publish an announcement</h3></div>
                  <p>Publishing sends an in-app notification to every registered account.</p>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => publishAnnouncement(String(values.get('title')), String(values.get('body'))), 'Announcement published and notifications created.')
                    form.reset()
                  }}>
                    <label>Announcement title<input name="title" maxLength="160" required placeholder="Platform update" /></label>
                    <label>Message<textarea name="body" rows="4" maxLength="4000" required placeholder="Write the update for customers..." /></label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Publishing...' : 'Publish announcement'}</button>
                  </form>
                </div>
              </>}

              {(workspace.roles || []).some(role => ['admin','manager'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>ACCOUNT OPERATIONS</span><h3>Customer account status</h3></div>
                <form className="staff-action-form" onSubmit={event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  runStaffAction(() => setCustomerAccountStatus(String(values.get('user_id')), String(values.get('status'))), 'Customer account status updated.')
                  event.currentTarget.reset()
                }}>
                  <label>Customer<select name="user_id" required defaultValue=""><option value="" disabled>Select a customer</option>{(staffWorkspace.accounts || []).map(account => <option key={account.user_id} value={account.user_id}>{account.account_reference || account.user_id.slice(0,8)} · {account.account_status}</option>)}</select></label>
                  <label>New status<select name="status" defaultValue="active"><option value="pending">Pending</option><option value="active">Active</option><option value="restricted">Restricted</option><option value="closed">Closed</option></select></label>
                  <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Update account status'}</button>
                </form>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>INVESTMENT OPERATIONS</span><h3>Investment order review</h3></div>
                {staffWorkspace.orders?.map(order => <article className="staff-record" key={order.id}>
                  <div><strong>{order.investment_products?.name || 'Investment order'} · {order.status.replaceAll('_',' ').toUpperCase()}</strong><p>{formatMoney(order.amount,order.currency)} · Customer {order.user_id.slice(0,8)}</p><small>{new Date(order.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => reviewInvestmentOrder(order.id,String(values.get('status')),String(values.get('note'))),'Investment order review saved and customer notified.')
                  }}>
                    <select name="status" defaultValue={order.status === 'submitted' ? 'under_review' : order.status}><option value="under_review">Under review</option><option value="approved">Approve request</option><option value="rejected">Reject request</option></select>
                    <input name="note" maxLength="1000" placeholder="Internal note" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Save review</button>
                  </form>
                </article>)}
                {!staffWorkspace.orders?.length && <p className="settings-privacy-note">No investment orders recorded.</p>}
                <p className="stock-demo-note">Approval is not trade execution. Executed status is reserved for a verified trading integration.</p>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>FINANCE OPERATIONS</span><h3>Withdrawal review queue</h3></div>
                {(staffWorkspace.withdrawals || []).map(item => <article className="staff-record" key={item.id}>
                  <div><strong>{formatMoney(item.amount, item.currency)} · {item.status.replaceAll('_',' ').toUpperCase()}</strong><p>Customer {item.user_id.slice(0,8)} · {item.payout_method}</p><p>Destination: {item.payout_details?.destination || 'Not provided'}</p><small>{new Date(item.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => reviewWithdrawal(item.id, String(values.get('status')), String(values.get('note'))), 'Withdrawal review saved. The customer has been notified.')
                  }}>
                    <select name="status" defaultValue={item.status === 'submitted' ? 'under_review' : item.status}><option value="under_review">Under review</option><option value="approved">Approve request</option><option value="rejected">Reject request</option><option value="processing">Processing</option></select>
                    <input name="note" placeholder="Optional staff note" maxLength="1000" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Save review</button>
                  </form>
                </article>)}
                {!(staffWorkspace.withdrawals || []).length && <p className="settings-privacy-note">No withdrawal requests recorded.</p>}
                <p className="stock-demo-note">Staff can review requests but cannot mark them paid. Final payout confirmation must come from a verified payment provider.</p>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','password_support'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>CUSTOMER CARE</span><h3>Support ticket queue</h3></div>
                {(staffWorkspace.tickets || []).map(ticket => <article className="staff-record" key={ticket.id}>
                  <div><strong>{ticket.subject} · {ticket.status.replaceAll('_',' ').toUpperCase()}</strong><p>{ticket.message}</p><small>Customer {ticket.user_id.slice(0,8)} · {new Date(ticket.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => updateSupportTicket(ticket.id, String(values.get('status')), String(values.get('note'))), 'Support ticket updated and customer notified.')
                  }}>
                    <select name="status" defaultValue={ticket.status}><option value="open">Open</option><option value="in_progress">In progress</option><option value="waiting_customer">Waiting for customer</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select>
                    <input name="note" placeholder="Internal note (not sent)" maxLength="1000" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Update ticket</button>
                  </form>
                </article>)}
                {!(staffWorkspace.tickets || []).length && <p className="settings-privacy-note">No support tickets recorded.</p>}
              </div>}

              <div className="settings-group">
                <div className="settings-group-heading"><span>CUSTOMER DIRECTORY</span><h3>Recent customer accounts</h3></div>
                {(staffWorkspace.customers || []).map(customer => {
                  const account = staffWorkspace.accounts.find(item => item.user_id === customer.user_id)
                  return <article className="support-contact-item" key={customer.user_id}>
                    <strong>{customer.full_name || 'Nexora customer'}</strong>
                    <p>{account?.account_reference || 'Account reference pending'} · {account?.account_status || 'Status pending'} · {(customer.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</p>
                    <small>{customer.phone || 'No phone provided'} · Joined {new Date(customer.created_at).toLocaleDateString()}</small>
                    {(staffWorkspace.contacts || []).find(contact => contact.user_id === customer.user_id)?.email && <p>{staffWorkspace.contacts.find(contact => contact.user_id === customer.user_id).email}</p>}
                    {(workspace.roles || []).includes('password_support') && (staffWorkspace.contacts || []).find(contact => contact.user_id === customer.user_id)?.email && <button type="button" className="auth-text-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => sendPasswordResetLink(staffWorkspace.contacts.find(contact => contact.user_id === customer.user_id).email), 'Secure password reset email sent.')}>Send password reset link</button>}
                    
                    {(workspace.roles || []).includes('admin') && customer.tier3_status === 'pending' && <div className="tier-admin-review">
                      <strong>Tier 3 verification pending</strong>
                      <div className="tier-document-links">
                        {customer.identity_document_url && <a href={customer.identity_document_url} target="_blank" rel="noreferrer">View identity document</a>}
                        {customer.proof_of_address_url && <a href={customer.proof_of_address_url} target="_blank" rel="noreferrer">View proof of address</a>}
                      </div>
                      <button type="button" className="support-submit-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => reviewCustomerTier3(customer.user_id, true, ''), 'Tier 3 verification approved.')}>Approve Tier 3</button>
                      <form className="staff-action-form" onSubmit={event => { event.preventDefault(); const note = String(new FormData(event.currentTarget).get('note') || ''); runStaffAction(() => reviewCustomerTier3(customer.user_id, false, note), 'Tier 3 verification declined.'); event.currentTarget.reset() }}>
                        <label>Decline note<input name="note" maxLength="500" placeholder="Reason for declining (required)" required /></label>
                        <button type="submit" className="auth-text-button" disabled={staffActionBusy}>Decline documents</button>
                      </form>
                    </div>}

                    {(workspace.roles || []).includes('admin') && account && <form className="staff-action-form" onSubmit={event => {
                      event.preventDefault()
                      const values = new FormData(event.currentTarget)
                      const amount = Number(values.get('amount'))
                      const description = String(values.get('description') || '')
                      runStaffAction(() => creditCustomerAccount(customer.user_id, amount, description), 'Customer account credited successfully.')
                      event.currentTarget.reset()
                    }}>
                      <label>Credit amount ({account.account_currency})<input name="amount" type="number" min="0.01" max="1000000000" step="0.01" required placeholder="Enter amount" /></label>
                      <label>Credit description<input name="description" maxLength="250" placeholder="Reason for credit (optional)" /></label>
                      <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Processing...' : 'Credit account'}</button>
                    </form>}
                  </article>
                })}
                {!(staffWorkspace.customers || []).length && <p className="settings-privacy-note">No customer profiles are available to this staff account.</p>}
              </div>
              <p className="stock-demo-note">Administrative changes are recorded in the audit log. Password support staff can direct customers to secure password reset; staff never see customer passwords.</p>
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
                    <p>Open My Portfolio from your dashboard to view your portfolio summary.</p>
                  </details>
                  <details className="support-faq">
                    <summary>Are the displayed balances real?</summary>
                    <p>Not yet. Account services are still being configured. The website does not currently hold funds or execute investments.</p>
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

              <div className="settings-group">
                <div className="settings-group-heading"><span>YOUR REQUESTS</span><h3>Support history</h3></div>
                {(workspace.tickets || []).length ? (workspace.tickets || []).map(ticket => (
                  <article className="support-contact-item" key={ticket.id}>
                    <strong>{ticket.subject} · {ticket.status.replaceAll('_', ' ').toUpperCase()}</strong>
                    <p>{ticket.message}</p>
                  </article>
                )) : <p className="settings-privacy-note">Your support requests will appear here after submission.</p>}
              </div>

              <div className="settings-group support-form-card">
                <div className="settings-group-heading">
                  <span>SEND AN ENQUIRY</span>
                  <h3>Contact support</h3>
                </div>
                <form onSubmit={async (event) => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setSupportBusy(true)
                  setSupportMessage('')
                  try {
                    await submitSupportTicket({
                      userId: session.user.id,
                      subject: String(values.get('subject') || ''),
                      message: String(values.get('message') || ''),
                    })
                    form.reset()
                    setSupportMessage('Your support request has been submitted.')
                  } catch (error) {
                    setSupportMessage(error.message || 'Your request could not be submitted.')
                  } finally {
                    setSupportBusy(false)
                  }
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
                    <input type="text" name="subject" placeholder="What do you need help with?" required />
                  </label>
                  <label className="support-message-label">
                    Message
                    <textarea name="message" rows="5" placeholder="Describe your enquiry..." required />
                  </label>
                  <button type="submit" className="support-submit-button" disabled={supportBusy}>{supportBusy ? "Submitting..." : "Submit enquiry"}</button>
                </form>
                {supportMessage && <p className="auth-message" role="status">{supportMessage}</p>}
                <p className="stock-demo-note">Your support request is stored securely in your Nexora account.</p>
              </div>
            </section>
          )}

          <footer className="dash-footer">
            © 2026 Nexora Capital & Investments · Investment involves risk.
          </footer>
        </main>
        <nav className="mobile-bottom-nav" aria-label="Main account navigation">
          <button className={active === 'Overview' ? 'active' : ''} onClick={() => setActive('Overview')}><span>⌂</span><small>Home</small></button>
          <button className={active === 'My Portfolio' ? 'active' : ''} onClick={() => setActive('My Portfolio')}><span>◈</span><small>Wealth</small></button>
          <button className={active === 'Stock Markets' ? 'active' : ''} onClick={() => setActive('Stock Markets')}><span>⌁</span><small>Markets</small></button>
          <button className={active === 'Transactions' ? 'active' : ''} onClick={() => setActive('Transactions')}><span>↔</span><small>Activity</small></button>
          <button className={active === 'My Account' ? 'active' : ''} onClick={() => setActive('My Account')}><span>◎</span><small>Me</small></button>
        </nav>
      </div>
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a className="brand" href="#home" onClick={() => setMobileMenu(false)} aria-label="Nexora Capital home">
          <span className="brand-icon">N</span>
          <span>NEXORA<small>CAPITAL & INVESTMENTS</small></span>
        </a>
        <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation menu" aria-expanded={mobileMenu}>☰</button>
        <div className={`nav-links ${mobileMenu ? "mobile-open" : ""}`}>
          <a href="#home" onClick={() => setMobileMenu(false)}>Home</a>
          <a href="#about" onClick={() => setMobileMenu(false)}>About</a>
          <a href="#markets" onClick={() => setMobileMenu(false)}>Markets</a>
          <a href="#services" onClick={() => setMobileMenu(false)}>Services</a>
          <a href="#register" onClick={() => setMobileMenu(false)}>Contact</a>
        </div>
        <div className="nav-actions">
          <button className="login" onClick={() => { setMobileMenu(false); openAuth('login') }}>Client Login</button>
          <button className="nav-button" onClick={() => { setMobileMenu(false); openAuth('signup') }}>Open an Account</button>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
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

        <section className="stats" id="about">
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
, base: true },
    { flag: '🇳🇬', country: 'Nigeria', code: 'NGN', symbol: '₦' },
    { flag: '🇬🇧', country: 'United Kingdom', code: 'GBP', symbol: '£' },
    { flag: '🇪🇺', country: 'Eurozone', code: 'EUR', symbol: '€' },
    { flag: '🇨🇦', country: 'Canada', code: 'CAD', symbol: 'C
  const [page, setPage] = useState('home')
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(false)
  const [authInitializing, setAuthInitializing] = useState(true)
  const [authMode, setAuthMode] = useState('login')
  const [authName, setAuthName] = useState('')
  const [authPhone, setAuthPhone] = useState('')
  const [authCountry, setAuthCountry] = useState(detectSignupCountry)
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [authOtp, setAuthOtp] = useState('')
  const [active, setActiveState] = useState(() => {
    try { return localStorage.getItem('nexora_customer_active_page') || 'Overview' } catch { return 'Overview' }
  })
  const [activeHistory, setActiveHistory] = useState([])
  const setActive = (next) => {
    setActiveHistory(previous => active === next ? previous : [...previous.slice(-19), active])
    setActiveState(next)
  }
  const goBack = () => {
    setActiveHistory(previous => {
      const next = previous[previous.length - 1] || 'Overview'
      setActiveState(next)
      return previous.slice(0, -1)
    })
  }
  const [accountSection, setAccountSection] = useState('menu')
  const [selectedCategory, setSelectedCategory] = useState('technology')
  const [mfaFactors, setMfaFactors] = useState([])
  const [mfaFactorId, setMfaFactorId] = useState('')
  const [mfaChallengeId, setMfaChallengeId] = useState('')
  const [mfaCode, setMfaCode] = useState('')
  const [mfaQr, setMfaQr] = useState('')
  const [mfaSecret, setMfaSecret] = useState('')
  const [mfaBusy, setMfaBusy] = useState(false)
  const [mfaMessage, setMfaMessage] = useState('')
  const [mfaError, setMfaError] = useState('')
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [activityNotifications, setActivityNotifications] = useState(true)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [workspace, setWorkspace] = useState({ profile: null, account: null, positions: [], transactions: [], withdrawals: [], tickets: [], notifications: [], announcements: [], roles: [], products: [], orders: [] })
  const [workspaceLoading, setWorkspaceLoading] = useState(false)
  const [workspaceError, setWorkspaceError] = useState('')
  const [supportBusy, setSupportBusy] = useState(false)
  const [supportMessage, setSupportMessage] = useState('')
  const [staffWorkspace, setStaffWorkspace] = useState({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [] })
  const [staffLoading, setStaffLoading] = useState(false)
  const [staffError, setStaffError] = useState('')
  const [staffActionBusy, setStaffActionBusy] = useState(false)
  const [staffActionMessage, setStaffActionMessage] = useState('')
  const [orderBusy, setOrderBusy] = useState(false)
  const [orderMessage, setOrderMessage] = useState('')
  const [withdrawalBusy, setWithdrawalBusy] = useState(false)
  const [withdrawalMessage, setWithdrawalMessage] = useState('')
  const [selectedWithdrawalMethod, setSelectedWithdrawalMethod] = useState('bank_transfer')
  const [selectedDepositMethod, setSelectedDepositMethod] = useState('')
  const [balanceVisible, setBalanceVisible] = useState(false)
  const [profileBusy, setProfileBusy] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoMessage, setPhotoMessage] = useState('')
  const [tierMessage, setTierMessage] = useState('')
  const [tierBusy, setTierBusy] = useState(false)
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')

  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (mounted) {
        setSession(session)
        setAuthInitializing(false)
        if (session) await continueAfterLogin(session)
      }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      if (event === 'PASSWORD_RECOVERY') { setAuthMode('update'); setAuthMessage('Choose a new password for your account.'); setPage('auth') }
      else if (event === 'SIGNED_OUT') { setPage('home'); setMfaCode(''); setMfaChallengeId('') }
    })
    return () => { mounted = false; subscription.unsubscribe() }
  }, [])

  const resendSignupCode = async () => {
    setAuthLoading(true)
    setAuthMessage('')
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email: authEmail.trim() })
      if (error) throw error
      setAuthMessage('A new verification code has been sent. Check your inbox.')
    } catch (error) {
      setAuthMessage(error.message || 'A new code could not be sent. Please wait and try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  const openAuth = (mode) => {
    setAuthMode(mode)
    setAuthOtp('')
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

  const continueAfterLogin = async (activeSession) => {
    try {
      const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      if (error) throw error
      if (data.nextLevel === 'aal2' && data.currentLevel !== 'aal2') {
        const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors()
        if (factorsError) throw factorsError
        const factor = factors.totp.find(item => item.status === 'verified')
        if (!factor) throw new Error('An authenticator is required, but no verified factor was found.')
        const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: factor.id })
        if (challengeError) throw challengeError
        setMfaFactorId(factor.id)
        setMfaChallengeId(challenge.id)
        setMfaCode('')
        setMfaError('')
        setPage('mfa')
      } else {
        setPage('dashboard')
      }
    } catch (error) {
      setMfaError(error.message || 'Could not check authenticator status.')
      setPage('mfa')
    }
  }

  const submitMfaChallenge = async (event) => {
    event.preventDefault()
    if (!mfaFactorId || !mfaChallengeId || !mfaCode.trim()) return
    setMfaBusy(true)
    setMfaError('')
    try {
      const { error } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: mfaChallengeId,
        code: mfaCode.trim(),
      })
      if (error) throw error
      setMfaCode('')
      setMfaChallengeId('')
      setMfaError('')
      setPage('dashboard')
      setActive('Overview')
    } catch (error) {
      setMfaError(error.message || 'The authenticator code was not accepted.')
    } finally {
      setMfaBusy(false)
    }
  }

  const loadMfaFactors = async () => {
    const { data, error } = await supabase.auth.mfa.listFactors()
    if (error) throw error
    const factors = data.totp || []
    setMfaFactors(factors)
    return factors
  }

  const startAuthenticatorSetup = async () => {
    setMfaBusy(true)
    setMfaMessage('')
    setMfaError('')
    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'Nexora Authenticator',
      })
      if (error) throw error
      setMfaFactorId(data.id)
      setMfaQr(data.totp.qr_code)
      setMfaSecret(data.totp.secret)
      setMfaMessage('Scan the QR code with your authenticator app, then enter its current 6-digit code below.')
    } catch (error) {
      setMfaError(error.message || 'Could not start authenticator setup.')
    } finally {
      setMfaBusy(false)
    }
  }

  const verifyAuthenticatorSetup = async (event) => {
    event.preventDefault()
    if (!mfaFactorId || !mfaCode.trim()) return
    setMfaBusy(true)
    setMfaError('')
    try {
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: mfaFactorId })
      if (challengeError) throw challengeError
      const { error } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challenge.id,
        code: mfaCode.trim(),
      })
      if (error) throw error
      setMfaQr('')
      setMfaSecret('')
      setMfaCode('')
      setMfaFactorId('')
      setMfaMessage('Authenticator enabled successfully. You will need a code from your authenticator app when signing in.')
      await loadMfaFactors()
    } catch (error) {
      setMfaError(error.message || 'The code could not be verified. Try the latest code from your app.')
    } finally {
      setMfaBusy(false)
    }
  }

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    setAuthLoading(true)
    setAuthMessage('')
    try {
      if (authMode === 'verify') {
        const { data, error } = await supabase.auth.verifyOtp({ email: authEmail.trim(), token: authOtp.trim(), type: 'email' })
        if (error) throw error
        setAuthOtp('')
        setSession(data.session)
        await continueAfterLogin(data.session)
      } else if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: {
            data: { full_name: authName.trim(), phone: `${signupCountries.find(country => country.code === authCountry)?.dial || ''}${authPhone.replace(/\D/g, '').replace(/^0+/, '')}`, country_code: authCountry },
            emailRedirectTo: window.location.origin + import.meta.env.BASE_URL,
          },
        })
        if (error) throw error
        if (data.session) { setSession(data.session); await continueAfterLogin(data.session) }
        else { setAuthMode('verify'); setAuthMessage('We sent a 6-digit verification code to your email. Enter it below to activate your account.') }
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
        await continueAfterLogin(data.session)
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
    setActiveState('Overview')
    setActiveHistory([])
    try { localStorage.removeItem('nexora_customer_active_page') } catch {}
    window.scrollTo(0, 0)
  }

  const displayName = session?.user?.user_metadata?.full_name || session?.user?.email?.split('@')[0] || 'Nexora Member'
  const nameParts = displayName.trim().split(/\s+/).filter(Boolean)
  const initials = nameParts.map(part => part[0]).join('').slice(0, 2).toUpperCase()
  const profileAvatarUrl = workspace.profile?.avatar_path ? supabase.storage.from('profile-photos').getPublicUrl(workspace.profile.avatar_path).data.publicUrl : ''
  const completedTotal = (types) => (workspace.transactions || []).filter(item => types.includes(item.transaction_type) && item.status === 'completed').reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const accountCurrency = workspace.account?.account_currency || 'USD'

  useEffect(() => {
    if (session?.user?.id && page === 'dashboard') {
      try { localStorage.setItem('nexora_customer_active_page', active) } catch {}
    }
  }, [active, session?.user?.id, page])

  useEffect(() => {
    if (active !== 'My Account') setAccountSection('menu')
  }, [active])

  useEffect(() => {
    if (active === 'Settings' && session) {
      loadMfaFactors().catch(error => setMfaError(error.message || 'Could not load authenticator status.'))
    }
  }, [active, session])

  useEffect(() => {
    if (!session?.user?.id) {
      setWorkspace({ profile: null, account: null, positions: [], transactions: [], withdrawals: [], tickets: [], notifications: [], announcements: [], roles: [] })
      return
    }
    let activeRequest = true
    setWorkspaceLoading(true)
    setWorkspaceError('')
    loadCustomerWorkspace(session.user.id)
      .then(data => { if (activeRequest) setWorkspace(data) })
      .catch(error => { if (activeRequest) setWorkspaceError(error.message || 'Could not load your account information.') })
      .finally(() => { if (activeRequest) setWorkspaceLoading(false) })
    return () => { activeRequest = false }
  }, [session?.user?.id, active])

  useEffect(() => {
    const staffRoles = (workspace.roles || []).filter(role => ['admin', 'manager', 'cashier', 'password_support'].includes(role))
    if (!session?.user?.id || !staffRoles.length) {
      setStaffWorkspace({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [] })
      return
    }
    let activeRequest = true
    setStaffLoading(true)
    setStaffError('')
    loadStaffWorkspace(staffRoles)
      .then(data => { if (activeRequest) setStaffWorkspace(data) })
      .catch(error => { if (activeRequest) setStaffError(error.message || 'Staff records could not be loaded.') })
      .finally(() => { if (activeRequest) setStaffLoading(false) })
    return () => { activeRequest = false }
  }, [session?.user?.id, (workspace.roles || []).join('|')])

  const refreshStaffWorkspace = async () => {
    const refreshed = await loadCustomerWorkspace(session.user.id)
    setWorkspace(refreshed)
    if ((refreshed.roles || []).length) setStaffWorkspace(await loadStaffWorkspace(refreshed.roles))
    else setStaffWorkspace({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [], products: [], orders: [], contacts: [], marketInstruments: [] })
  }

  const runStaffAction = async (action, message) => {
    setStaffActionBusy(true)
    setStaffActionMessage('')
    setStaffError('')
    try {
      await action()
      await refreshStaffWorkspace()
      setStaffActionMessage(message)
    } catch (error) {
      setStaffActionMessage(error.message || 'The staff action could not be completed.')
    } finally {
      setStaffActionBusy(false)
    }
  }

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
          <h1>{authMode === 'signup' ? 'Create your account.' : authMode === 'verify' ? 'Verify your email.' : authMode === 'reset' ? 'Reset your password.' : authMode === 'update' ? 'Choose a new password.' : 'Welcome back.'}</h1>
          <p className="auth-intro">{authMode === 'signup' ? 'Register with your email to access your Nexora customer portal.' : authMode === 'verify' ? `Enter the 6-digit code sent to ${authEmail}.` : authMode === 'reset' ? 'Enter your email address and we will send a password reset link.' : authMode === 'update' ? 'Create a new password to secure your account.' : 'Sign in securely to continue to your customer portal.'}</p>
          <form className="auth-form" onSubmit={handleAuthSubmit}>
            {authMode === 'signup' && <label>Full name<input type="text" autoComplete="name" value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Your full name" required /></label>}\n            {authMode === 'signup' && <><label>Country<select value={authCountry} onChange={(event) => setAuthCountry(event.target.value)} required><option value="" disabled>Select your country</option>{signupCountries.map(country => <option key={country.code} value={country.code}>{country.name} ({country.dial})</option>)}</select></label><label>Phone number<input type="tel" autoComplete="tel-national" inputMode="tel" value={authPhone} onChange={(event) => setAuthPhone(event.target.value.replace(/[^0-9 ]/g, '').slice(0, 18))} placeholder="Enter your phone number" required /></label></>}
            {authMode !== 'update' && <label>Email address<input type="email" autoComplete="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="you@example.com" required disabled={authMode === 'verify'} /></label>}
            {authMode === 'verify' && <label>Email verification code<input type="text" inputMode="numeric" autoComplete="one-time-code" value={authOtp} onChange={(event) => setAuthOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Enter 6-digit code" minLength={6} maxLength={6} pattern="[0-9]{6}" required /></label>}
            {authMode !== 'reset' && authMode !== 'verify' && <label>Password<input type="password" autoComplete={authMode === 'signup' || authMode === 'update' ? 'new-password' : 'current-password'} value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} placeholder="At least 8 characters" minLength={8} required /></label>}
            {authMode === 'login' && <button type="button" className="auth-text-button" onClick={() => openAuth('reset')}>Forgot password?</button>}
            {authMessage && <div className="auth-message" role="status">{authMessage}</div>}
            <button className="auth-submit" type="submit" disabled={authLoading}>{authLoading ? 'Please wait...' : authMode === 'signup' ? 'Create account' : authMode === 'verify' ? 'Verify email' : authMode === 'reset' ? 'Send reset link' : authMode === 'update' ? 'Update password' : 'Log in securely'}</button>
            {authMode === 'verify' && <button type="button" className="auth-text-button" onClick={resendSignupCode} disabled={authLoading}>Resend verification code</button>}
          </form>
          <div className="auth-switch">{authMode === 'signup' ? <>Already registered? <button onClick={() => openAuth('login')}>Log in</button></> : authMode === 'verify' ? <>Entered the wrong email? <button onClick={() => openAuth('signup')}>Go back</button></> : authMode === 'reset' ? <>Remembered your password? <button onClick={() => openAuth('login')}>Back to login</button></> : authMode === 'update' ? <>Password reset? <button onClick={goDashboard}>Return to account</button></> : <>New to Nexora? <button onClick={() => openAuth('signup')}>Create an account</button></>}</div>
          <button className="auth-back" onClick={goHome}>← Back to website</button>
          <p className="auth-disclaimer">Nexora is currently being configured. Deposits, withdrawals and investment services are not connected yet.</p>
        </div>
      </div>
    )
  }

  if (page === 'mfa') {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <a className="brand auth-brand" href="#home" onClick={(event) => { event.preventDefault(); goHome() }}><span className="brand-icon">N</span><span>NEXORA<small>CAPITAL & INVESTMENTS</small></span></a>
          <span className="eyebrow">EXTRA ACCOUNT SECURITY</span>
          <h1>Verify it's you.</h1>
          <p className="auth-intro">Enter the current 6-digit code from your authenticator app to finish signing in.</p>
          <form className="auth-form" onSubmit={submitMfaChallenge}>
            <label>Authenticator code<input inputMode="numeric" autoComplete="one-time-code" value={mfaCode} onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" minLength={6} maxLength={6} required /></label>
            {mfaError && <div className="auth-message" role="alert">{mfaError}</div>}
            <button className="auth-submit" type="submit" disabled={mfaBusy || mfaCode.length !== 6}>{mfaBusy ? 'Verifying...' : 'Verify and continue'}</button>
          </form>
          <button className="auth-back" onClick={handleSignOut}>Cancel and sign out</button>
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
            <div className="avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
            <div className="dash-profile-status">
              <small>{workspace.account?.account_status === 'active' ? 'Active customer' : 'Account setup in progress'}</small>
            </div>
            <button type="button" className="dash-profile-initials" onClick={() => setActive('My Account')} aria-label="Open your profile and account details">{initials}</button>
          </div>

          <span className="dash-label">WORKSPACE</span>
          {['Overview', 'My Portfolio', 'Investment Products', 'Stock Markets', 'Transactions', 'Withdrawals', 'Notifications'].map(item => (
            <button
              key={item}
              className={`dash-link ${active === item ? 'selected' : ''}`}
              onClick={() => setActive(item)}
            >
              {item === 'Overview' ? '⌂' : item === 'My Portfolio' ? '◈' : item === 'Stock Markets' ? '⌁' : item === 'Investment Products' ? '◉' : '↔'}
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

          {(workspace.roles || []).length > 0 && (
            <>
              <span className="dash-label">STAFF</span>
              <button className={`dash-link ${active === 'Staff Workspace' ? 'selected' : ''}`} onClick={() => setActive('Staff Workspace')}>▦ <span>Staff Workspace</span></button>
            </>
          )}

          <button className="dash-link logout" onClick={handleSignOut}>
            ↪ <span>Sign out</span>
          </button>
        </aside>

        <main className="dash-main">
          <header className="dash-topbar">
            <div className="dash-heading-group">
              <button type="button" className="dash-back-button" onClick={goBack} aria-label="Go back">← Back</button>
              <div>
                <span className="dash-greeting">NEXORA CUSTOMER PORTAL</span>
                <h2>{active}</h2>
              </div>
            </div>
            <div className="dash-top-actions">
              <button
                type="button"
                className="notification-bell"
                aria-label={`Open notifications${(workspace.notifications || []).filter(item => !item.read_at).length ? `, ${(workspace.notifications || []).filter(item => !item.read_at).length} unread` : ''}`}
                title="Notifications"
                onClick={() => setActive('Notifications')}
              >
                <span aria-hidden="true">♧</span>
                {(workspace.notifications || []).filter(item => !item.read_at).length > 0 && <i>{(workspace.notifications || []).filter(item => !item.read_at).length > 9 ? '9+' : (workspace.notifications || []).filter(item => !item.read_at).length}</i>}
              </button>
              <span className="demo-badge">{workspace.account?.account_status?.toUpperCase() || 'ACCOUNT SETUP'}</span>
              <div className="avatar small-avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
            </div>
          </header>

          {workspaceError && <div className="auth-message" role="alert">{workspaceError}</div>}
          {workspaceLoading && <div className="auth-message" role="status">Refreshing your account records...</div>}

          {active === 'Overview' && (
            <>
              <section className="dash-stats">
                <article className="dash-stat">
                  <span>PORTFOLIO VALUE</span>
                  <h2>{formatMoney(calculatePortfolioValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>{(workspace.positions || []).length} recorded holdings</small>
                </article>
                <article className="dash-stat">
                  <span>AVAILABLE BALANCE</span>
                  <h2>{workspace.account?.account_status === 'active' ? formatMoney(workspace.availableBalance, workspace.account?.account_currency || 'USD') : '—'}</h2>
                  <small>{workspace.account?.account_status === 'active' ? 'After open withdrawal requests' : 'Available after account activation'}</small>
                </article>
                <article className="dash-stat">
                  <span>TOTAL INVESTED</span>
                  <h2>{formatMoney(calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>Based on recorded portfolio positions</small>
                </article>
                {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                  <article className="dash-stat bonus-balance-stat">
                    <span>BONUS</span>
                    <h2>{formatMoney(100, 'USD')}</h2>
                    <small>Pending · $100 qualifying deposit required</small>
                  </article>
                )}
              </section>

              <section className="mobile-service-grid" aria-label="Quick banking services">
                <button onClick={() => setActive('Deposits')}><span className="mobile-service-icon">＋</span><strong>Deposit</strong></button>
                <button onClick={() => setActive('Withdrawals')}><span className="mobile-service-icon">⇧</span><strong>Withdraw</strong></button>
                <button onClick={() => setActive('Investment Products')}><span className="mobile-service-icon">▤</span><strong>Invest</strong></button>
                <button onClick={() => setActive('Stock Markets')}><span className="mobile-service-icon">⌁</span><strong>Markets</strong></button>
                <button onClick={() => setActive('Transactions')}><span className="mobile-service-icon">↔</span><strong>History</strong></button>
              </section>

              <section className="dash-content-grid">
                <article className="dash-panel portfolio-panel">
                  <div className="panel-heading">
                    <div>
                      <span>INVESTMENT OVERVIEW</span>
                      <h3>Portfolio performance</h3>
                    </div>
                    <span className="period-tag">SETUP IN PROGRESS</span>
                  </div>
                  <div className="empty-chart">
                    <div className="chart-line">◇</div>
                    <strong>{(workspace.positions || []).length ? 'Your portfolio is taking shape' : 'Your investment journey begins here'}</strong>
                    <p>{(workspace.positions || []).length ? 'Your recorded holdings and market valuations are shown in My Portfolio.' : 'Your portfolio activity will appear here after verified investment records are added.'}</p>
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
                  {(workspace.transactions || []).length ? `${(workspace.transactions || []).length} transaction records are available in your account.` : 'No transactions yet. Your account activity will appear here.'}
                </div>
              </section>
            </>
          )}

          {active === 'My Portfolio' && (
            <section className="portfolio-page">
              <div className="portfolio-page-heading">
                <div>
                  <span>WEALTH MANAGEMENT</span>
                  <h3>My Portfolio</h3>
                  <p>View your recorded investments, holdings and portfolio activity in one place.</p>
                </div>
                <div className="portfolio-page-actions">
                  <button className="portfolio-outline-button" onClick={() => setActive('Stock Markets')}>Explore markets</button>
                  <button className="portfolio-primary-button" onClick={() => setActive('Investment Products')}>Explore investments</button>
                </div>
              </div>

              <div className="portfolio-summary-grid">
                <article className="portfolio-summary-card portfolio-value-card">
                  <span>TOTAL PORTFOLIO VALUE</span>
                  <h2>{formatMoney(calculatePortfolioValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>{(workspace.positions || []).length} recorded holdings</small>
                </article>
                <article className="portfolio-summary-card">
                  <span>AMOUNT INVESTED</span>
                  <h2>{formatMoney(calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>From recorded position cost basis</small>
                </article>
                <article className="portfolio-summary-card">
                  <span>UNREALISED PROFIT / LOSS</span>
                  <h2>{(workspace.positions || []).length && workspace.positions.every(position => {
                    const quote = position.market_instruments?.market_quotes
                    return Number((Array.isArray(quote) ? quote[0]?.price : quote?.price) || 0) > 0
                  }) ? formatMoney(calculatePortfolioValue(workspace.positions) - calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD') : '—'}</h2>
                  <small>Shown when current market quotes are available</small>
                </article>
              </div>

              <div className="portfolio-section-card">
                <div className="portfolio-section-heading">
                  <div><span>YOUR ASSETS</span><h4>Holdings</h4></div>
                  <span className="portfolio-count">{(workspace.positions || []).length} positions</span>
                </div>
                {workspaceLoading ? (
                  <div className="portfolio-empty-state"><strong>Loading your holdings…</strong><p>Your latest portfolio records are being retrieved.</p></div>
                ) : (workspace.positions || []).length ? (
                  <div className="portfolio-holdings-list">
                    {(workspace.positions || []).map(position => {
                      const quoteRecord = position.market_instruments?.market_quotes
                      const currentPrice = Number((Array.isArray(quoteRecord) ? quoteRecord[0]?.price : quoteRecord?.price) || 0)
                      const quantity = Number(position.quantity || 0)
                      const cost = Number(position.average_cost || 0)
                      const marketValue = quantity * (currentPrice > 0 ? currentPrice : cost)
                      const title = position.market_instruments?.name || position.investment_products?.name || 'Investment holding'
                      const symbol = position.market_instruments?.symbol || position.currency || 'ASSET'
                      return (
                        <article className="portfolio-holding-row" key={position.id}>
                          <div className="portfolio-asset-icon">{title.slice(0,1).toUpperCase()}</div>
                          <div className="portfolio-asset-name"><strong>{title}</strong><small>{symbol} · {position.position_status?.replaceAll('_',' ') || 'open'}</small></div>
                          <div className="portfolio-holding-metric"><small>Quantity</small><strong>{quantity.toLocaleString('en-US', { maximumFractionDigits: 6 })}</strong></div>
                          <div className="portfolio-holding-metric"><small>Average cost</small><strong>{formatMoney(cost, position.currency || 'USD')}</strong></div>
                          <div className="portfolio-holding-metric"><small>{currentPrice > 0 ? 'Market value' : 'Recorded cost value'}</small><strong>{formatMoney(marketValue, position.currency || 'USD')}</strong></div>
                        </article>
                      )
                    })}
                  </div>
                ) : (
                  <div className="portfolio-empty-state">
                    <div className="portfolio-empty-icon">◈</div>
                    <strong>Your portfolio is ready for your first holding</strong>
                    <p>When an investment is reviewed and recorded in your account, it will appear here with its quantity, cost and available market valuation.</p>
                    <div className="portfolio-empty-actions">
                      <button className="portfolio-primary-button" onClick={() => setActive('Investment Products')}>Browse investment products</button>
                      <button className="portfolio-outline-button" onClick={() => setActive('Stock Markets')}>View markets</button>
                    </div>
                  </div>
                )}
              </div>

              <div className="portfolio-section-card">
                <div className="portfolio-section-heading">
                  <div><span>PORTFOLIO ACTIVITY</span><h4>Investment requests</h4></div>
                  <button className="portfolio-text-button" onClick={() => setActive('Investment Products')}>Explore products →</button>
                </div>
                {(workspace.orders || []).length ? (
                  <div className="portfolio-orders-list">
                    {(workspace.orders || []).slice(0,5).map(order => (
                      <article className="portfolio-order-row" key={order.id}>
                        <div><strong>{order.investment_products?.name || order.market_instruments?.name || order.market_instruments?.symbol || 'Investment request'}</strong><small>{new Date(order.created_at).toLocaleDateString()}</small></div>
                        <strong>{formatMoney(order.amount, order.currency)}</strong>
                        <span className={`portfolio-order-status status-${order.status}`}>{order.status.replaceAll('_',' ')}</span>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="portfolio-activity-empty">No investment requests yet. Your submitted product and market requests, with their review status, will appear here.</div>
                )}
              </div>
              <p className="portfolio-disclaimer">Portfolio figures are calculated from records in your account. Market values and profit/loss are shown only when current quote data is available. Investment values can rise or fall.</p>
            </section>
          )}

          {active === 'Investment Products' && (
            <section className="dash-panel inner-page">
              <span>INVESTMENT OPPORTUNITIES</span>
              <h3>Investment products</h3>
              <p>Review product information and submit an investment request for staff review.</p>
              {orderMessage && <div className="auth-message" role="status">{orderMessage}</div>}
              <div className="product-grid">
                {(workspace.products || []).map(product => <article className="investment-product-card" key={product.id}>
                  <div className="product-card-top"><span>{product.category}</span><span className="market-status">{(product.risk_level || 'RISK NOT SET').replaceAll('_',' ').toUpperCase()}</span></div>
                  <h3>{product.name}</h3>
                  <p>{product.description || 'Product information will be updated by Nexora.'}</p>
                  <div className="product-meta"><span>Minimum</span><strong>{Number(product.minimum_amount) > 0 ? formatMoney(product.minimum_amount, product.currency) : 'To be confirmed'}</strong></div>
                  <div className="product-meta"><span>Currency</span><strong>{product.currency}</strong></div>
                  {product.term_label && <div className="product-meta"><span>Term</span><strong>{product.term_label}</strong></div>}
                  {Number(product.minimum_amount) > 0 ? <form className="staff-action-form" onSubmit={async event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    setOrderBusy(true)
                    setOrderMessage('')
                    try {
                      await submitInvestmentOrder({ userId: session.user.id, productId: product.id, amount: Number(values.get('amount')), currency: product.currency, note: String(values.get('note') || '') })
                      const updated = await loadCustomerWorkspace(session.user.id)
                      setWorkspace(updated)
                      setOrderMessage('Your investment request has been submitted for review. No funds have been taken.')
                      form.reset()
                    } catch (error) {
                      setOrderMessage(error.message || 'Your investment request could not be submitted.')
                    } finally {
                      setOrderBusy(false)
                    }
                  }}>
                    <label>Amount ({product.currency})<input name="amount" type="number" min={product.minimum_amount} step="0.01" required placeholder={String(product.minimum_amount)} /></label>
                    <label>Note (optional)<input name="note" maxLength="500" placeholder="Add a note for the team" /></label>
                    <button className="support-submit-button" type="submit" disabled={orderBusy || workspace.account?.account_status !== 'active'}>{orderBusy ? 'Submitting...' : workspace.account?.account_status === 'active' ? 'Request investment' : 'Account activation required'}</button>
                  </form> : <p className="stock-demo-note">Investment details and minimum amount are being configured. Requests are not yet available.</p>}
                </article>)}
                {!(workspace.products || []).length && <div className="empty-activity">Investment products are being prepared. Published opportunities will appear here when available.</div>}
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>YOUR REQUESTS</span><h3>Investment request history</h3></div></div>
                {(workspace.orders || []).map(order => <article className="support-contact-item" key={order.id}>
                  <strong>{order.investment_products?.name || 'Investment request'} · {order.status.replaceAll('_',' ').toUpperCase()}</strong>
                  <p>{formatMoney(order.amount,order.currency)} · {new Date(order.created_at).toLocaleString()}</p>
                </article>)}
                {!(workspace.orders || []).length && <p className="settings-privacy-note">No investment requests have been submitted yet.</p>}
              </div>
              <p className="stock-demo-note">Submitting a request does not execute a trade or debit your account. Execution will only be enabled after the appropriate regulated investment and settlement services are connected.</p>
            </section>
          )}

          {active === 'Stock Markets' && (
            <section className="dash-panel inner-page market-page">
              <header className="market-page-header">
                <div>
                  <span className="market-page-eyebrow">NEXORA · INVESTMENT MARKETS</span>
                  <h3>Explore the markets</h3>
                  <p>Browse listed companies and configured instruments, then submit an investment request for team review.</p>
                </div>
                <div className="market-page-mark" aria-hidden="true">N</div>
              </header>
              <div className="market-data-disclaimer"><span className="market-data-dot"></span> Market data connected <span>·</span> Delayed quotes; some listings awaiting coverage</div>
              {orderMessage && <div className="auth-message" role="status">{orderMessage}</div>}
              <div className="market-overview">
                <div className="market-overview-heading">
                  <div>
                    <span>GLOBAL EXCHANGES</span>
                    <h3>World market overview</h3>
                  </div>
                  <span className="market-status">REFERENCE MARKETS</span>
                </div>

                <div className="global-market-grid">
                  <article className="global-market-card">
                    <span>🇺🇸 United States</span>
                    <h4>S&P 500</h4>
                    <p>US equities market</p>
                    <small>Reference index · Quote unavailable</small>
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
                  <span className="category-eyebrow">NEXORA MARKET CATALOGUE</span>
                  <h3>Connected market instruments</h3>
                  <p>Explore available market instruments, review the latest available prices and send an investment request to our team.</p>
                  <div className="stock-list">
                    {(workspace.instruments || []).map(instrument => {
                      const quoteRecord = instrument.market_quotes
                      const quote = Array.isArray(quoteRecord) ? quoteRecord[0] : quoteRecord
                      const saved = workspace.watchlist.some(item => item.instrument_id === instrument.id)
                      return <article className="stock-list-card instrument-card" key={instrument.id}>
                        <div className="stock-company-info"><strong>{instrument.symbol}</strong><div><h4>{instrument.name}</h4><span>{instrument.exchange || instrument.asset_type}</span></div></div>
                        <div className="stock-currency instrument-quote"><span>{quote?.price != null ? formatMoney(quote.price,instrument.currency) : '—'}</span><small>{quote?.as_of ? `Updated ${new Date(quote.as_of).toLocaleString()}${quote.is_delayed ? ' · Delayed' : ''}` : 'Quote unavailable'}</small>{quote?.change_percent != null && <small className={Number(quote.change_percent) >= 0 ? 'market-change-positive' : 'market-change-negative'}>{Number(quote.change_percent) > 0 ? '+' : ''}{Number(quote.change_percent).toFixed(2)}% today</small>}</div>
                        <button className="watchlist-action" type="button" onClick={async () => {
                          try {
                            if (saved) {
                              const row = workspace.watchlist.find(item => item.instrument_id === instrument.id)
                              await removeFromWatchlist(row.id)
                            } else await addToWatchlist(session.user.id,instrument.id)
                            setWorkspace(await loadCustomerWorkspace(session.user.id))
                          } catch (error) { setWorkspaceError(error.message || 'Watchlist could not be updated.') }
                        }}>{saved ? 'Remove from watchlist' : 'Add to watchlist'}</button>
                        <details className="market-request-details">
                          <summary>Request investment review</summary>
                          <form className="market-request-form" onSubmit={async event => {
                          event.preventDefault()
                          const form = event.currentTarget
                          const values = new FormData(form)
                          setOrderBusy(true)
                          setOrderMessage('')
                          try {
                            await submitInvestmentOrder({ userId: session.user.id, instrumentId: instrument.id, amount: Number(values.get('amount')), currency: instrument.currency, note: String(values.get('note') || ''), orderType: 'buy' })
                            setWorkspace(await loadCustomerWorkspace(session.user.id))
                            setOrderMessage('Your market investment request has been sent to our team. It remains pending review; no trade or account debit has taken place.')
                            form.reset()
                          } catch (error) {
                            setOrderMessage(error.message || 'Your market request could not be submitted.')
                          } finally {
                            setOrderBusy(false)
                          }
                        }}>
                          <label>Investment amount ({instrument.currency})<input name="amount" type="number" min="0.01" step="0.01" required placeholder="Enter amount" /></label>
                          <label>Message to investment team <span className="optional-label">Optional</span><input name="note" maxLength="500" placeholder="Add a note or instruction" /></label>
                          <button className="market-request-button" type="submit" disabled={orderBusy || workspace.account?.account_status !== 'active'}>{orderBusy ? 'Sending request…' : workspace.account?.account_status === 'active' ? 'Send investment request' : 'Account activation required'}</button>
                          </form>
                        </details>
                      </article>
                    })}
                    {!(workspace.instruments || []).length && <div className="empty-activity">The market catalogue is being configured. Instruments added by Nexora administrators will appear here.</div>}
                  </div>
                </section>
                <section className="stock-category-section">
                  <span className="category-eyebrow">YOUR SAVED MARKETS</span>
                  <h3>Watchlist</h3>
                  {(workspace.watchlist || []).map(item => <article className="support-contact-item" key={item.id}>
                    <strong>{item.market_instruments?.symbol || 'Instrument'} · {item.market_instruments?.name || 'Market item'}</strong>
                    <p>{item.market_instruments?.exchange || 'Exchange not set'} · {item.market_instruments?.currency || ''}</p>
                  </article>)}
                  {!(workspace.watchlist || []).length && <p className="settings-privacy-note">Add instruments to your watchlist to keep them together.</p>}
                </section>
                <div className="empty-activity">
                  Market catalogue only. Live quotes, order execution and settlement are not connected.
                </div>
              </div>
            </section>
          )}

          {active === 'Deposits' && (
            <section className="dash-panel inner-page">
              <span>ACCOUNT SERVICES</span>
              <h3>Deposit</h3>
              <p>Review the status of deposit services for your Nexora account.</p>
              <div className="deposit-bonus-reminder">
                <strong>Tier 1 welcome bonus: $100</strong>
                <p>A qualifying deposit of at least $100 is required. Deposit services are not yet active, so no payment should be sent until verified instructions are displayed here.</p>
              </div>
              <div className="settings-group deposit-methods-panel">
                <div className="settings-group-heading"><span>ADD FUNDS</span><h3>Choose a deposit method</h3></div>
                <p>Select your preferred method. Payment instructions will be added after the receiving accounts and processing arrangements are configured.</p>
                <div className="deposit-method-grid">
                  {[
                    { name: 'Bank Transfer', detail: 'Domestic bank payment', icon: '↗' },
                    { name: 'Western Union', detail: 'International money transfer', icon: 'W' },
                    { name: 'Zelle', detail: 'US bank-to-bank payments', icon: 'Z' },
                    { name: 'Venmo', detail: 'Digital wallet payments', icon: 'V' },
                    { name: 'Gift Card', detail: 'Gift card deposit option', icon: '▧' },
                  ].map(method => (
                    <button type="button" key={method.name} className={`deposit-method-card ${selectedDepositMethod === method.name ? 'selected' : ''}`} onClick={() => setSelectedDepositMethod(method.name)}>
                      <span className="deposit-method-icon">{method.icon}</span>
                      <span className="deposit-method-copy"><strong>{method.name}</strong><small>{method.detail}</small></span>
                      <span className="deposit-method-status">Coming soon</span>
                    </button>
                  ))}
                </div>
                {selectedDepositMethod && (
                  <div className="deposit-method-notice" role="status">
                    <strong>{selectedDepositMethod}</strong>
                    <p>This deposit method is being configured. No payment details or transfer instructions are available yet. Please do not send money or gift cards.</p>
                  </div>
                )}
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>ACCOUNT RECORDS</span><h3>Recent deposits</h3></div></div>
                {(workspace.transactions || []).filter(item => item.transaction_type === 'deposit').length ? (workspace.transactions || []).filter(item => item.transaction_type === 'deposit').map(item => (
                  <article className="support-contact-item" key={item.id}>
                    <strong>{formatMoney(item.amount,item.currency)} · {item.status.toUpperCase()}</strong>
                    <p>{item.description || item.reference || 'Account deposit'} · {new Date(item.created_at).toLocaleString()}</p>
                  </article>
                )) : <div className="empty-activity">No deposit records yet.</div>}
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
                  <h2>{formatMoney(completedTotal(['deposit']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card">
                  <span>TOTAL WITHDRAWALS</span>
                  <h2>{formatMoney(completedTotal(['withdrawal']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card">
                  <span>INVESTMENT ACTIVITY</span>
                  <h2>{formatMoney(completedTotal(['investment','redemption']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card bonus-total-card">
                  <span>TOTAL BONUS</span>
                  <h2>{formatMoney((workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 100 : 0, 'USD')}</h2>
                  <small>{(workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 'Pending · Awaiting qualifying deposit' : 'No bonus currently available'}</small>
                </article>
              </div>

              <div className="transaction-history-panel">
                <div className="transaction-history-heading">
                  <div>
                    <span>ACCOUNT RECORDS</span>
                    <h3>Recent activity</h3>
                  </div>
                  <span className="market-status">SETUP IN PROGRESS ACCOUNT</span>
                </div>

                {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                  <details className="account-record bonus-record">
                    <summary>
                      <span className="record-brand-mark">N</span>
                      <span className="record-main-copy"><strong>Tier 1 Welcome Bonus</strong><small>Nexora Capital & Investments · Bonus offer</small></span>
                      <span className="record-amount bonus-amount">+{formatMoney(100, 'USD')}<small>Pending</small></span>
                      <span className="record-chevron" aria-hidden="true">⌄</span>
                    </summary>
                    <div className="receipt-wrap">
                      <div className="receipt-paper">
                        <div className="receipt-company">
                          <span className="receipt-logo">N</span>
                          <div><strong>NEXORA</strong><small>CAPITAL & INVESTMENTS</small></div>
                        </div>
                        <div className="receipt-heading"><strong>BONUS OFFER RECEIPT</strong><small>OFFICIAL ACCOUNT RECORD</small></div>
                        <div className="receipt-amount"><small>OFFER VALUE</small><strong>{formatMoney(100, 'USD')}</strong><span className="receipt-status pending">PENDING</span></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-line"><span>Company</span><strong>Nexora Capital & Investments</strong></div>
                        <div className="receipt-line"><span>Offer</span><strong>Tier 1 Welcome Bonus</strong></div>
                        <div className="receipt-line"><span>Offer ID</span><strong>NEX-BONUS-T1</strong></div>
                        <div className="receipt-line"><span>Record date</span><strong>{new Date().toLocaleDateString()}</strong></div>
                        <div className="receipt-line"><span>Status</span><strong className="receipt-pending-text">Awaiting qualifying deposit</strong></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-note"><strong>Qualification requirement</strong><p>A qualifying deposit of at least $100 is required before this offer can be reviewed for crediting.</p></div>
                        <div className="receipt-note"><strong>Account balance notice</strong><p>This is a pending promotional offer only. It is not a completed payment, cash balance or credited reward.</p></div>
                        <div className="receipt-footer">KEEP THIS RECORD FOR YOUR REFERENCE</div>
                      </div>
                      <div className="receipt-actions">
                        <button type="button" className="receipt-action-button" onClick={handleShareReceipt}>↗ Share receipt</button>
                        <button type="button" className="receipt-action-button receipt-download-button" onClick={handleDownloadReceipt}>↓ Download PDF</button>
                      </div>
                      <p className="receipt-action-hint">Download opens your device's print menu. Choose “Save as PDF”.</p>
                    </div>
                  </details>
                )}
                {(workspace.transactions || []).length ? (workspace.transactions || []).map(item => (
                  <details className="account-record" key={item.id}>
                    <summary>
                      <span className="record-type-mark">{item.transaction_type === 'deposit' ? '↓' : item.transaction_type === 'withdrawal' ? '↑' : item.transaction_type === 'investment' ? '◈' : '↔'}</span>
                      <span className="record-main-copy"><strong>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</strong><small>{item.description || item.reference || 'Account transaction'}</small></span>
                      <span className="record-amount">{formatMoney(item.amount,item.currency)}<small className={item.status === 'completed' ? 'record-complete-status' : 'record-pending-status'}>{item.status.replaceAll('_',' ')}</small></span>
                      <span className="record-chevron" aria-hidden="true">⌄</span>
                    </summary>
                    <div className="receipt-wrap">
                      <div className="receipt-paper">
                        <div className="receipt-company">
                          <span className="receipt-logo">N</span>
                          <div><strong>NEXORA</strong><small>CAPITAL & INVESTMENTS</small></div>
                        </div>
                        <div className="receipt-heading"><strong>ACCOUNT ACTIVITY RECORD</strong><small>TRANSACTION DETAILS</small></div>
                        <div className="receipt-amount"><small>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</small><strong>{formatMoney(item.amount,item.currency)}</strong><span className={`receipt-status ${item.status === 'completed' ? 'complete' : 'pending'}`}>{item.status.replaceAll('_',' ').toUpperCase()}</span></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-line"><span>Company</span><strong>Nexora Capital & Investments</strong></div>
                        <div className="receipt-line"><span>Record ID</span><strong>{item.reference || `NX-${String(item.id).slice(-10).toUpperCase()}`}</strong></div>
                        <div className="receipt-line"><span>Transaction type</span><strong>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</strong></div>
                        <div className="receipt-line"><span>Amount</span><strong>{formatMoney(item.amount,item.currency)}</strong></div>
                        <div className="receipt-line"><span>Date & time</span><strong>{new Date(item.created_at).toLocaleString()}</strong></div>
                        <div className="receipt-line"><span>Status</span><strong className={item.status === 'completed' ? 'receipt-complete-text' : 'receipt-pending-text'}>{item.status.replaceAll('_',' ').toUpperCase()}</strong></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-note"><strong>Description</strong><p>{item.description || 'No additional description provided.'}</p></div>
                        <div className="receipt-footer">KEEP THIS RECORD FOR YOUR REFERENCE</div>
                      </div>
                    </div>
                  </details>
                )) : <div className="empty-activity">{workspaceLoading ? 'Loading transaction history...' : 'No transactions available yet. Your account activity will appear here when transactions are recorded.'}</div>}
              </div>

              <p className="stock-demo-note">
                Account amounts are not live yet. Deposits, withdrawals and investments are still being configured.
              </p>
            </section>
          )}

          {active === 'My Account' && (
            <section className="me-page">
              {accountSection === 'menu' && <>
              <div className="me-profile-header">
                <label className="me-avatar me-avatar-upload" title="Change profile photo">
                  {profileAvatarUrl ? <img src={profileAvatarUrl} alt="Your profile" /> : initials}
                  <span aria-hidden="true">✎</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose profile photo" onChange={async event => {
                    const file = event.target.files?.[0]
                    if (!file) return
                    setPhotoBusy(true)
                    setPhotoMessage('')
                    try {
                      await uploadCustomerProfilePhoto({ userId: session.user.id, file, previousPath: workspace.profile?.avatar_path })
                      setWorkspace(await loadCustomerWorkspace(session.user.id))
                      setPhotoMessage('Profile photo updated.')
                    } catch (error) {
                      setPhotoMessage(error.message || 'Your profile photo could not be updated.')
                    } finally {
                      setPhotoBusy(false)
                      event.target.value = ''
                    }
                  }} disabled={photoBusy} />
                </label>
                <div className="me-profile-copy">
                  <strong>{displayName}</strong>
                  <span className="me-tier-badge">{(workspace.profile?.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</span>
                </div>
                <div className="me-header-actions">
                  <button type="button" aria-label="Support" onClick={() => setActive('Support')}>♧</button>
                  <button type="button" aria-label="Settings" onClick={() => setActive('Settings')}>⚙</button>
                </div>
              </div>

              {(photoBusy || photoMessage) && <div className="auth-message" role="status">{photoBusy ? 'Uploading profile photo...' : photoMessage}</div>}

              <div className="me-section-label">ACCOUNT OVERVIEW</div>
              <div className="me-balance-card">
                <div><span>Total Balance</span><button type="button" className="me-eye-button" aria-label={balanceVisible ? 'Hide balance' : 'Show balance'} onClick={() => setBalanceVisible(value => !value)}>{balanceVisible ? '◉' : '◉̸'}</button></div>
                <strong>{balanceVisible ? (workspace.account?.account_status === 'active' ? formatMoney(workspace.totalBalance, workspace.account?.account_currency || 'USD') : '—') : '••••••'}</strong>
                <small>{balanceVisible && workspace.account?.account_status === 'active' ? `Available to withdraw: ${formatMoney(workspace.availableBalance, workspace.account?.account_currency || 'USD')}` : '›'}</small>
              </div>

              <div className="me-section-label">QUICK ACCESS</div>
              <div className="me-quick-actions">
                <button type="button" onClick={() => setActive('Transactions')}><span>▤</span><strong>Transactions</strong></button>
                <button type="button" onClick={() => setAccountSection('limits')}><span>◷</span><strong>Account Limits</strong></button>
                <button type="button" onClick={() => setActive('Settings')}><span>⬟</span><strong>Security Center</strong></button>
              </div>

              {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                <button type="button" className="me-promo-card" onClick={() => setActive('Deposits')}>
                  <span className="me-promo-icon">✦</span>
                  <span><strong>$100 Tier 1 Welcome Offer</strong><small>Pending · qualifying deposit required</small></span>
                  <b>›</b>
                </button>
              )}

              <div className="me-section-label">ACCOUNT & SERVICES</div>
              <div className="me-menu-list">
                <button type="button" onClick={() => setAccountSection('personal')}><span>♙</span><strong>Personal Information</strong><b>›</b></button>
                <button type="button" onClick={() => setAccountSection('verification')}><span>▣</span><strong>Account Verification</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Deposits')}><span>＋</span><strong>Deposit</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Withdrawals')}><span>↗</span><strong>Withdraw</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Settings')}><span>⚙</span><strong>Settings & Password</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Support')}><span>♧</span><strong>Help & Support</strong><b>›</b></button>
                <button type="button" className="me-signout-row" onClick={handleSignOut}><span>↪</span><strong>Sign Out</strong><b>›</b></button>
              </div>
              </>}

              {accountSection === 'personal' && <div className="me-details-section" id="nexora-personal-details">
              <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
              <span>ACCOUNT MANAGEMENT</span>
              <h3>Personal Information</h3>
              <p>View and update your account details.</p>

              <div className="account-profile-card">
                <div className="account-avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
                <div>
                  <h3>{displayName}</h3>
                  <span>Registered customer</span>
                </div>
                <span className="market-status">CUSTOMER ACCOUNT</span>
              </div>

              <div className="tier-bonus-offer">
                <div className="tier-bonus-top"><span>TIER 1 WELCOME OFFER</span><strong>$100</strong></div>
                <h3>Welcome bonus available</h3>
                <p>Make a qualifying deposit of at least <strong>$100</strong> to become eligible to claim this $100 bonus.</p>
                <small>This is a pending promotional offer, not part of your available balance. It will only be credited after the qualifying deposit is received and verified, subject to the published offer terms.</small>
                <button type="button" className="auth-text-button" onClick={() => setActive('Deposits')}>View deposit options</button>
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
                  <strong>{workspace.profile?.phone || 'Not configured'}</strong>
                </article>
                <article className="account-detail-card">
                  <span>ACCOUNT TIER</span>
                  <strong>{(workspace.profile?.account_tier || 'tier_1').replace('_', ' ').toUpperCase()}</strong>
                </article>
              </div>

              {profileMessage && <div className="auth-message" role="status">{profileMessage}</div>}
              <div className="settings-group">
                <div className="settings-group-heading"><span>PERSONAL DETAILS</span><h3>Update your profile</h3></div>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  setProfileBusy(true)
                  setProfileMessage('')
                  try {
                    await updateCustomerProfile({ userId: session.user.id, fullName: String(values.get('full_name')), phone: String(values.get('phone') || ''), countryCode: String(values.get('country_code') || '') })
                    setWorkspace(await loadCustomerWorkspace(session.user.id))
                    setProfileMessage('Your profile has been updated.')
                  } catch (error) { setProfileMessage(error.message || 'Your profile could not be updated.') }
                  finally { setProfileBusy(false) }
                }}>
                  <label>Full name<input name="full_name" required maxLength="120" defaultValue={workspace.profile?.full_name || displayName} /></label>
                  <label>Phone number<input name="phone" maxLength="40" defaultValue={workspace.profile?.phone || ''} placeholder="Phone number" /></label>
                  <label>Country code<input name="country_code" maxLength="3" defaultValue={workspace.profile?.country_code || ''} placeholder="NG" /></label>
                  <button className="support-submit-button" type="submit" disabled={profileBusy}>{profileBusy ? 'Saving...' : 'Save profile'}</button>
                </form>
              </div>
              <p className="stock-demo-note">Your email address is managed by secure sign-in settings. Profile changes are saved to your Nexora account.</p>

              </div>}

              {accountSection === 'verification' && <div className="me-details-section">
              <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
              <div className="tier-verification-panel" id="nexora-tier-panel">
                <div className="tier-heading"><div><span>ACCOUNT VERIFICATION</span><h3>Your account tier</h3></div><strong className={`tier-pill ${workspace.profile?.account_tier || 'tier_1'}`}>{(workspace.profile?.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</strong></div>
                <div className="tier-progress-track"><span className={`tier-progress-fill ${workspace.profile?.account_tier || 'tier_1'}`}></span></div>
                <div className="tier-steps"><span className={(workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 'current' : 'complete'}>Tier 1</span><span className={workspace.profile?.account_tier === 'tier_2' || workspace.profile?.account_tier === 'tier_3' ? 'complete' : ''}>Tier 2</span><span className={workspace.profile?.account_tier === 'tier_3' ? 'current' : ''}>Tier 3</span></div>
                <p>{workspace.profile?.account_tier === 'tier_3' ? 'Your identity verification has been approved.' : workspace.profile?.tier3_status === 'pending' ? 'Your documents have been submitted and are awaiting administrator review.' : workspace.profile?.tier3_status === 'rejected' ? 'Your Tier 3 verification was not approved. Review the note below and submit updated documents.' : workspace.profile?.account_tier === 'tier_2' ? 'Tier 2 reached. Submit identity and proof-of-address documents for Tier 3 review.' : 'Complete your personal details below to progress to Tier 2.'}</p>
                {workspace.profile?.tier3_review_note && <small className="tier-review-note">Review note: {workspace.profile.tier3_review_note}</small>}
              </div>
              <div className="settings-group">
                <div className="settings-group-heading"><span>TIER 2</span><h3>Personal verification details</h3></div>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  setTierBusy(true); setTierMessage('')
                  try {
                    await submitCustomerTierDetails({ userId: session.user.id, dateOfBirth: String(values.get('date_of_birth') || ''), residentialAddress: String(values.get('residential_address') || ''), identityFile: values.get('identity_document'), proofFile: values.get('proof_of_address') })
                    setWorkspace(await loadCustomerWorkspace(session.user.id))
                    setTierMessage('Your verification details have been submitted.')
                  } catch (error) { setTierMessage(error.message || 'Your verification details could not be saved.') }
                  finally { setTierBusy(false) }
                }}>
                  <label>Date of birth<input name="date_of_birth" type="date" max={new Date().toISOString().slice(0,10)} defaultValue={workspace.profile?.date_of_birth || ''} required /></label>
                  <label>Residential address<textarea name="residential_address" rows="2" maxLength="500" defaultValue={workspace.profile?.residential_address || ''} placeholder="House number, street, city, state and postal code" required /></label>
                  <div className="tier-upload-grid">
                    <label>Identity document (PDF, JPG or PNG)<input name="identity_document" type="file" accept=".pdf,image/jpeg,image/png"  /></label>
                    <label>Proof of address (PDF, JPG or PNG)<input name="proof_of_address" type="file" accept=".pdf,image/jpeg,image/png"  /></label>
                  </div>
                  <small className="stock-demo-note">Upload a government-issued ID and a recent proof of address. Maximum 10 MB each. Files are stored privately and are visible only to you and authorized administrators.</small>
                  {tierMessage && <div className="auth-message" role="status">{tierMessage}</div>}
                  <button className="support-submit-button" type="submit" disabled={tierBusy || workspace.profile?.tier3_status === 'pending' || workspace.profile?.tier3_status === 'verified'}>{tierBusy ? 'Submitting...' : workspace.profile?.tier3_status === 'pending' ? 'Awaiting review' : workspace.profile?.tier3_status === 'verified' ? 'Tier 3 verified' : 'Save Tier 2 details / submit documents'}</button>
                </form>
              </div>
              </div>}

              {accountSection === 'limits' && <div className="me-details-section">
                <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
                <span>ACCOUNT LIMITS</span>
                <h3>Limits by account tier</h3>
                <p>Your account tier determines the standard transaction limits available to your account.</p>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 1</span><h3>Basic account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(1000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(1000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 2</span><h3>Enhanced account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 3</span><h3>Fully verified account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(100000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(100000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <p className="stock-demo-note">These are the standard limits currently displayed for each tier. They are informational and are not yet enforced by live deposit or payout providers. Actual service limits may depend on verification, provider availability and applicable requirements.</p>
              </div>}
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
                    <strong>Authenticator app (TOTP)</strong>
                    <p>Protect your account with a rotating 6-digit code from Google Authenticator, Microsoft Authenticator, Authy or another compatible app.</p>
                    <div className="mfa-status">{mfaFactors.some(factor => factor.status === 'verified') ? 'AUTHENTICATOR ACTIVE' : 'NOT SET UP'}</div>
                  </div>
                  <button type="button" className="settings-toggle enabled" disabled={mfaBusy || mfaFactors.some(factor => factor.status === 'verified')} onClick={startAuthenticatorSetup}>
                    {mfaFactors.some(factor => factor.status === 'verified') ? 'ACTIVE' : mfaBusy ? 'PLEASE WAIT' : 'SET UP'}
                  </button>
                </div>
                {mfaQr && (
                  <div className="mfa-setup-panel">
                    <h4>1. Scan this QR code</h4>
                    <p>Open your authenticator app, add an account, then scan this code.</p>
                    <img className="mfa-qr" src={mfaQr} alt="Authenticator setup QR code" />
                    <details>
                      <summary>Can't scan? Enter setup key manually</summary>
                      <code className="mfa-secret">{mfaSecret}</code>
                    </details>
                    <form className="mfa-verify-form" onSubmit={verifyAuthenticatorSetup}>
                      <label>2. Enter the 6-digit code from your app<input inputMode="numeric" autoComplete="one-time-code" value={mfaCode} onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" minLength={6} maxLength={6} required /></label>
                      <button className="auth-submit" type="submit" disabled={mfaBusy || mfaCode.length !== 6}>{mfaBusy ? 'Verifying...' : 'Enable authenticator'}</button>
                    </form>
                  </div>
                )}
                {mfaMessage && <div className="auth-message" role="status">{mfaMessage}</div>}
                {mfaError && <div className="auth-message" role="alert">{mfaError}</div>}

                <div className="settings-option">
                  <div>
                    <strong>Password management</strong>
                    <p>Change your password while signed in. Use at least 8 characters.</p>
                  </div>
                  <span className="settings-status">AVAILABLE</span>
                </div>
                {passwordMessage && <div className="auth-message" role="status">{passwordMessage}</div>}
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setPasswordBusy(true)
                  setPasswordMessage('')
                  try {
                    await changeCustomerPassword(String(values.get('new_password')))
                    form.reset()
                    setPasswordMessage('Your password has been updated.')
                  } catch (error) { setPasswordMessage(error.message || 'Your password could not be updated.') }
                  finally { setPasswordBusy(false) }
                }}>
                  <label>New password<input name="new_password" type="password" minLength="8" autoComplete="new-password" required placeholder="At least 8 characters" /></label>
                  <button className="support-submit-button" type="submit" disabled={passwordBusy}>{passwordBusy ? 'Updating...' : 'Update password'}</button>
                </form>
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
                Authenticator setup is secured by Supabase Auth. Keep your authenticator app and setup key private. If you lose access to your authenticator, contact support before removing your factor.
              </p>
            </section>
          )}

          {active === 'Withdrawals' && (
            <section className="dash-panel inner-page">
              <span>ACCOUNT SERVICES</span>
              <h3>Withdrawals</h3>
              <p>Review withdrawal requests associated with your account.</p>
              {withdrawalMessage && <div className="auth-message" role="status">{withdrawalMessage}</div>}
              <div className="settings-group">
                <div className="settings-group-heading"><span>REQUEST A PAYOUT</span><h3>Submit withdrawal request</h3></div>
                <p>Requests are checked against your settled account balance and reviewed by the finance team.</p>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setWithdrawalBusy(true)
                  setWithdrawalMessage('')
                  try {
                    await submitWithdrawalRequest({
                      amount: Number(values.get('amount')),
                      currency: workspace.account?.account_currency || 'USD',
                      method: String(values.get('method')),
                      destination: JSON.stringify(Object.fromEntries([...values.entries()].filter(([key, value]) => !['amount', 'method'].includes(key) && String(value).trim()).map(([key, value]) => [key, String(value).trim()]))),
                    })
                    const updated = await loadCustomerWorkspace(session.user.id)
                    setWorkspace(updated)
                    setWithdrawalMessage('Your withdrawal request has been submitted for finance review.')
                    form.reset()
                  } catch (error) {
                    setWithdrawalMessage(error.message || 'Your withdrawal request could not be submitted.')
                  } finally {
                    setWithdrawalBusy(false)
                  }
                }}>
                  <label>Amount ({workspace.account?.account_currency || 'USD'})<input name="amount" type="number" min="0.01" step="0.01" required placeholder="Enter amount" /></label>
                  <label>Payout method<select name="method" value={selectedWithdrawalMethod} onChange={event => setSelectedWithdrawalMethod(event.target.value)} required>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="bep20">USDT (BEP20)</option>
                    <option value="solana">Solana (SOL)</option>
                    <option value="bitcoin">Bitcoin (BTC)</option>
                    <option value="zelle">Zelle</option>
                  </select></label>
                  {selectedWithdrawalMethod === 'bank_transfer' && <>
                    <label>Account holder name<input name="account_holder" autoComplete="name" required placeholder="Name on bank account" /></label>
                    <label>Bank name<input name="bank_name" required placeholder="Receiving bank" /></label>
                    <label>Country<input name="bank_country" required placeholder="Bank country" /></label>
                    <label>Account number / IBAN<input name="account_number" required placeholder="Account number or IBAN" /></label>
                    <label>SWIFT / BIC or routing code<input name="bank_code" placeholder="SWIFT, BIC or routing code (if applicable)" /></label>
                  </>}
                  {selectedWithdrawalMethod === 'credit_card' && <>
                    <label>Cardholder name<input name="cardholder_name" autoComplete="cc-name" required placeholder="Name on card" /></label>
                    <label>Card issuer / bank<input name="card_issuer" required placeholder="Card issuing bank" /></label>
                    <label>Card network<select name="card_network" defaultValue="" required><option value="" disabled>Select network</option><option>Visa</option><option>Mastercard</option><option>American Express</option><option>Discover</option><option>Other</option></select></label>
                    <label>Last 4 digits only<input name="card_last4" inputMode="numeric" pattern="[0-9]{4}" maxLength="4" required placeholder="1234" /></label>
                    <p className="stock-demo-note">Never enter the full card number, expiry date, CVV, PIN or OTP. Card payouts may require a supported provider or refund to the original card.</p>
                  </>}
                  {selectedWithdrawalMethod === 'bep20' && <>
                    <label>USDT BEP20 wallet address<input name="wallet_address" required placeholder="Paste your BNB Smart Chain (BEP20) address" /></label>
                    <label>Network confirmation<input value="BNB Smart Chain (BEP20)" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'solana' && <>
                    <label>Solana wallet address<input name="wallet_address" required placeholder="Paste your Solana (SOL) address" /></label>
                    <label>Network confirmation<input value="Solana network" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'bitcoin' && <>
                    <label>Bitcoin wallet address<input name="wallet_address" required placeholder="Paste your BTC receiving address" /></label>
                    <label>Asset / network confirmation<input value="Bitcoin (BTC) network" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'zelle' && <>
                    <label>Zelle registered email or US phone<input name="zelle_contact" required placeholder="Email address or US phone linked to Zelle" /></label>
                    <label>Recipient full name<input name="recipient_name" required placeholder="Name registered with Zelle" /></label>
                  </>}
                  <button className="support-submit-button" type="submit" disabled={withdrawalBusy || workspace.account?.account_status !== 'active'}>{withdrawalBusy ? 'Submitting...' : workspace.account?.account_status === 'active' ? 'Submit withdrawal request' : 'Account activation required'}</button>
                </form>
                <p className="stock-demo-note">Never enter your banking password, card PIN, OTP or wallet recovery phrase. Submitting a request does not mean a payout has been made.</p>
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>WITHDRAWAL HISTORY</span><h3>Your requests</h3></div></div>
                {(workspace.withdrawals || []).length ? (workspace.withdrawals || []).map(item => (
                  <div className="support-contact-item" key={item.id}>
                    <strong>{formatMoney(item.amount, item.currency)} · {item.status.replaceAll('_', ' ').toUpperCase()}</strong>
                    <p>{item.payout_method} · {new Date(item.created_at).toLocaleString()}</p>
                  </div>
                )) : <div className="empty-activity">You have no withdrawal requests yet.</div>}
              </div>
              <p className="stock-demo-note">Withdrawal processing will be enabled after a verified payment and settlement provider is connected. No payout can be made from this page yet.</p>
            </section>
          )}

          {active === 'Notifications' && (
            <section className="dash-panel inner-page">
              <span>YOUR UPDATES</span>
              <h3>Notifications</h3>
              <p>Account alerts and Nexora announcements.</p>
              {[...(workspace.notifications || []).map(item => ({ ...item, kind: 'notification' })), ...(workspace.announcements || []).map(item => ({ ...item, kind: 'announcement' }))].sort((a,b) => new Date(b.created_at || b.published_at) - new Date(a.created_at || a.published_at)).map(item => (
                <article className="support-contact-item" key={item.id}>
                  <strong>{item.title}</strong>
                  <p>{item.body}</p>
                  <small>{new Date(item.created_at || item.published_at).toLocaleString()}</small>
                  {item.kind === 'notification' && <button type="button" className="auth-text-button" disabled={Boolean(item.read_at)} onClick={async () => {
                    try {
                      await markNotificationRead(item.id)
                      setWorkspace(await loadCustomerWorkspace(session.user.id))
                    } catch (error) { setWorkspaceError(error.message || 'Could not update notification.') }
                  }}>{item.read_at ? 'Read' : 'Mark as read'}</button>}
                </article>
              ))}
              {!(workspace.notifications || []).length && !(workspace.announcements || []).length && <div className="empty-activity">You're all caught up. New account updates will appear here.</div>}
            </section>
          )}

          {active === 'Staff Workspace' && (workspace.roles || []).length > 0 && (
            <section className="dash-panel inner-page staff-workspace">
              <span>RESTRICTED STAFF AREA</span>
              <h3>Staff workspace</h3>
              <p>Secure operations for the permissions assigned to your account.</p>
              {staffLoading && <div className="auth-message" role="status">Loading authorized staff records...</div>}
              {staffError && <div className="auth-message" role="alert">{staffError}</div>}
              {staffActionMessage && <div className="auth-message" role="status">{staffActionMessage}</div>}
              <div className="dash-stats">
                <article className="dash-stat"><span>CUSTOMER PROFILES</span><h2>{(staffWorkspace.customers || []).length}</h2><small>Latest 100 profiles</small></article>
                <article className="dash-stat"><span>ACCOUNT RECORDS</span><h2>{(staffWorkspace.accounts || []).length}</h2><small>Latest 100 accounts</small></article>
                {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <article className="dash-stat"><span>WITHDRAWAL REQUESTS</span><h2>{(staffWorkspace.withdrawals || []).length}</h2><small>Latest 100 requests</small></article>}
              </div>

              {(workspace.roles || []).some(role => ['admin','manager'].includes(role)) && <>
                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>MARKET CATALOGUE</span><h3>Add a market instrument</h3></div>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => saveMarketInstrument({
                      symbol: String(values.get('symbol')), name: String(values.get('name')),
                      asset_type: String(values.get('asset_type')), exchange: String(values.get('exchange')),
                      currency: String(values.get('currency')), country_code: String(values.get('country_code')),
                      sector: String(values.get('sector')), description: String(values.get('description')),
                      is_active: values.get('is_active') === 'on',
                    }), 'Market instrument saved.')
                    form.reset()
                  }}>
                    <div className="staff-form-columns">
                      <label>Ticker symbol<input name="symbol" required maxLength="24" placeholder="AAPL" /></label>
                      <label>Instrument name<input name="name" required maxLength="160" placeholder="Apple Inc." /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Asset type<select name="asset_type" defaultValue="equity"><option value="equity">Equity</option><option value="etf">ETF</option><option value="bond">Bond</option><option value="fund">Fund</option><option value="crypto">Crypto</option><option value="index">Index</option><option value="commodity">Commodity</option></select></label>
                      <label>Exchange<input name="exchange" maxLength="80" placeholder="NASDAQ" /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Currency<select name="currency" defaultValue="USD"><option>USD</option><option>NGN</option><option>GBP</option><option>EUR</option></select></label>
                      <label>Country code<input name="country_code" maxLength="3" placeholder="US" /></label>
                    </div>
                    <label>Sector<input name="sector" maxLength="100" placeholder="Technology" /></label>
                    <label>Description<textarea name="description" rows="2" maxLength="2000" /></label>
                    <label className="staff-checkbox-label"><input name="is_active" type="checkbox" defaultChecked /> Active in customer catalogue</label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Save market instrument'}</button>
                  </form>
                  {staffWorkspace.marketInstruments?.map(instrument => <article className="support-contact-item" key={instrument.id}>
                    <strong>{instrument.symbol} · {instrument.name}</strong>
                    <p>{instrument.exchange || 'Exchange not set'} · {instrument.currency} · {instrument.is_active ? 'Active' : 'Hidden'}</p>
                    <button type="button" className="auth-text-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => saveMarketInstrument({ ...instrument, is_active: !instrument.is_active }), instrument.is_active ? 'Instrument hidden from customers.' : 'Instrument activated.')}>{instrument.is_active ? 'Hide instrument' : 'Activate instrument'}</button>
                  </article>)}
                </div>


                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>PRODUCT CATALOGUE</span><h3>Create an investment product</h3></div>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => saveInvestmentProduct({
                      name: String(values.get('name')), category: String(values.get('category')),
                      description: String(values.get('description')), currency: String(values.get('currency')),
                      minimum_amount: Number(values.get('minimum_amount')), risk_level: String(values.get('risk_level')),
                      term_label: String(values.get('term_label')), is_published: values.get('is_published') === 'on',
                    }), 'Investment product saved.')
                    form.reset()
                  }}>
                    <label>Product name<input name="name" required maxLength="120" placeholder="Global Equity Fund" /></label>
                    <label>Category<input name="category" required maxLength="80" placeholder="Equities" /></label>
                    <label>Description<textarea name="description" rows="3" maxLength="4000" placeholder="Explain the product, its risks and terms." /></label>
                    <div className="staff-form-columns">
                      <label>Currency<select name="currency" defaultValue="USD"><option>USD</option><option>NGN</option><option>GBP</option><option>EUR</option></select></label>
                      <label>Minimum amount<input name="minimum_amount" type="number" min="0" step="0.01" defaultValue="0" required /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Risk level<select name="risk_level" defaultValue="moderate"><option value="low">Low</option><option value="moderate">Moderate</option><option value="high">High</option><option value="very_high">Very high</option></select></label>
                      <label>Term label<input name="term_label" maxLength="120" placeholder="Open-ended" /></label>
                    </div>
                    <label className="staff-checkbox-label"><input name="is_published" type="checkbox" /> Publish to customers</label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Save investment product'}</button>
                  </form>
                  <div className="staff-record-list">
                    {staffWorkspace.products?.map(product => <article className="support-contact-item" key={product.id}>
                      <strong>{product.name} · {product.is_published ? 'PUBLISHED' : 'DRAFT'}</strong>
                      <p>{product.category} · Minimum {formatMoney(product.minimum_amount,product.currency)} · {product.risk_level || 'Risk not set'}</p>
                      <button className="auth-text-button" type="button" disabled={staffActionBusy} onClick={() => runStaffAction(() => saveInvestmentProduct({ ...product, is_published: !product.is_published }), product.is_published ? 'Product unpublished.' : 'Product published.')}>{product.is_published ? 'Unpublish' : 'Publish'}</button>
                    </article>)}
                  </div>
                </div>


                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>ADMINISTRATION</span><h3>Staff role management</h3></div>
                  <p>Grant or remove staff permissions. Only administrators can change roles.</p>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => setStaffRole(String(values.get('user_id')), String(values.get('role')), values.get('action') === 'grant'), 'Staff permissions updated.')
                    event.currentTarget.reset()
                  }}>
                    <label>Account
                      <select name="user_id" required defaultValue=""><option value="" disabled>Select a user</option>{(staffWorkspace.staffUsers || []).map(user => <option key={user.user_id} value={user.user_id}>{user.email || user.full_name || user.user_id}</option>)}</select>
                    </label>
                    <label>Role
                      <select name="role" defaultValue="manager"><option value="manager">Manager</option><option value="cashier">Cashier</option><option value="password_support">Password support</option><option value="admin">Administrator</option></select>
                    </label>
                    <label>Action
                      <select name="action" defaultValue="grant"><option value="grant">Grant role</option><option value="revoke">Remove role</option></select>
                    </label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy || !(staffWorkspace.staffUsers || []).length}>{staffActionBusy ? 'Saving...' : 'Save staff access'}</button>
                  </form>
                  <div className="staff-record-list">
                    {(staffWorkspace.staffUsers || []).filter(user => user.roles?.length).map(user => <article className="support-contact-item" key={user.user_id}>
                      <strong>{user.email || user.full_name || 'Nexora user'}</strong>
                      <p>{user.roles.join(' · ')}</p>
                    </article>)}
                  </div>
                </div>

                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>COMMUNICATIONS</span><h3>Publish an announcement</h3></div>
                  <p>Publishing sends an in-app notification to every registered account.</p>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => publishAnnouncement(String(values.get('title')), String(values.get('body'))), 'Announcement published and notifications created.')
                    form.reset()
                  }}>
                    <label>Announcement title<input name="title" maxLength="160" required placeholder="Platform update" /></label>
                    <label>Message<textarea name="body" rows="4" maxLength="4000" required placeholder="Write the update for customers..." /></label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Publishing...' : 'Publish announcement'}</button>
                  </form>
                </div>
              </>}

              {(workspace.roles || []).some(role => ['admin','manager'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>ACCOUNT OPERATIONS</span><h3>Customer account status</h3></div>
                <form className="staff-action-form" onSubmit={event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  runStaffAction(() => setCustomerAccountStatus(String(values.get('user_id')), String(values.get('status'))), 'Customer account status updated.')
                  event.currentTarget.reset()
                }}>
                  <label>Customer<select name="user_id" required defaultValue=""><option value="" disabled>Select a customer</option>{(staffWorkspace.accounts || []).map(account => <option key={account.user_id} value={account.user_id}>{account.account_reference || account.user_id.slice(0,8)} · {account.account_status}</option>)}</select></label>
                  <label>New status<select name="status" defaultValue="active"><option value="pending">Pending</option><option value="active">Active</option><option value="restricted">Restricted</option><option value="closed">Closed</option></select></label>
                  <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Update account status'}</button>
                </form>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>INVESTMENT OPERATIONS</span><h3>Investment order review</h3></div>
                {staffWorkspace.orders?.map(order => <article className="staff-record" key={order.id}>
                  <div><strong>{order.investment_products?.name || 'Investment order'} · {order.status.replaceAll('_',' ').toUpperCase()}</strong><p>{formatMoney(order.amount,order.currency)} · Customer {order.user_id.slice(0,8)}</p><small>{new Date(order.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => reviewInvestmentOrder(order.id,String(values.get('status')),String(values.get('note'))),'Investment order review saved and customer notified.')
                  }}>
                    <select name="status" defaultValue={order.status === 'submitted' ? 'under_review' : order.status}><option value="under_review">Under review</option><option value="approved">Approve request</option><option value="rejected">Reject request</option></select>
                    <input name="note" maxLength="1000" placeholder="Internal note" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Save review</button>
                  </form>
                </article>)}
                {!staffWorkspace.orders?.length && <p className="settings-privacy-note">No investment orders recorded.</p>}
                <p className="stock-demo-note">Approval is not trade execution. Executed status is reserved for a verified trading integration.</p>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>FINANCE OPERATIONS</span><h3>Withdrawal review queue</h3></div>
                {(staffWorkspace.withdrawals || []).map(item => <article className="staff-record" key={item.id}>
                  <div><strong>{formatMoney(item.amount, item.currency)} · {item.status.replaceAll('_',' ').toUpperCase()}</strong><p>Customer {item.user_id.slice(0,8)} · {item.payout_method}</p><p>Destination: {item.payout_details?.destination || 'Not provided'}</p><small>{new Date(item.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => reviewWithdrawal(item.id, String(values.get('status')), String(values.get('note'))), 'Withdrawal review saved. The customer has been notified.')
                  }}>
                    <select name="status" defaultValue={item.status === 'submitted' ? 'under_review' : item.status}><option value="under_review">Under review</option><option value="approved">Approve request</option><option value="rejected">Reject request</option><option value="processing">Processing</option></select>
                    <input name="note" placeholder="Optional staff note" maxLength="1000" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Save review</button>
                  </form>
                </article>)}
                {!(staffWorkspace.withdrawals || []).length && <p className="settings-privacy-note">No withdrawal requests recorded.</p>}
                <p className="stock-demo-note">Staff can review requests but cannot mark them paid. Final payout confirmation must come from a verified payment provider.</p>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','password_support'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>CUSTOMER CARE</span><h3>Support ticket queue</h3></div>
                {(staffWorkspace.tickets || []).map(ticket => <article className="staff-record" key={ticket.id}>
                  <div><strong>{ticket.subject} · {ticket.status.replaceAll('_',' ').toUpperCase()}</strong><p>{ticket.message}</p><small>Customer {ticket.user_id.slice(0,8)} · {new Date(ticket.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => updateSupportTicket(ticket.id, String(values.get('status')), String(values.get('note'))), 'Support ticket updated and customer notified.')
                  }}>
                    <select name="status" defaultValue={ticket.status}><option value="open">Open</option><option value="in_progress">In progress</option><option value="waiting_customer">Waiting for customer</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select>
                    <input name="note" placeholder="Internal note (not sent)" maxLength="1000" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Update ticket</button>
                  </form>
                </article>)}
                {!(staffWorkspace.tickets || []).length && <p className="settings-privacy-note">No support tickets recorded.</p>}
              </div>}

              <div className="settings-group">
                <div className="settings-group-heading"><span>CUSTOMER DIRECTORY</span><h3>Recent customer accounts</h3></div>
                {(staffWorkspace.customers || []).map(customer => {
                  const account = staffWorkspace.accounts.find(item => item.user_id === customer.user_id)
                  return <article className="support-contact-item" key={customer.user_id}>
                    <strong>{customer.full_name || 'Nexora customer'}</strong>
                    <p>{account?.account_reference || 'Account reference pending'} · {account?.account_status || 'Status pending'} · {(customer.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</p>
                    <small>{customer.phone || 'No phone provided'} · Joined {new Date(customer.created_at).toLocaleDateString()}</small>
                    {(staffWorkspace.contacts || []).find(contact => contact.user_id === customer.user_id)?.email && <p>{staffWorkspace.contacts.find(contact => contact.user_id === customer.user_id).email}</p>}
                    {(workspace.roles || []).includes('password_support') && (staffWorkspace.contacts || []).find(contact => contact.user_id === customer.user_id)?.email && <button type="button" className="auth-text-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => sendPasswordResetLink(staffWorkspace.contacts.find(contact => contact.user_id === customer.user_id).email), 'Secure password reset email sent.')}>Send password reset link</button>}
                    
                    {(workspace.roles || []).includes('admin') && customer.tier3_status === 'pending' && <div className="tier-admin-review">
                      <strong>Tier 3 verification pending</strong>
                      <div className="tier-document-links">
                        {customer.identity_document_url && <a href={customer.identity_document_url} target="_blank" rel="noreferrer">View identity document</a>}
                        {customer.proof_of_address_url && <a href={customer.proof_of_address_url} target="_blank" rel="noreferrer">View proof of address</a>}
                      </div>
                      <button type="button" className="support-submit-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => reviewCustomerTier3(customer.user_id, true, ''), 'Tier 3 verification approved.')}>Approve Tier 3</button>
                      <form className="staff-action-form" onSubmit={event => { event.preventDefault(); const note = String(new FormData(event.currentTarget).get('note') || ''); runStaffAction(() => reviewCustomerTier3(customer.user_id, false, note), 'Tier 3 verification declined.'); event.currentTarget.reset() }}>
                        <label>Decline note<input name="note" maxLength="500" placeholder="Reason for declining (required)" required /></label>
                        <button type="submit" className="auth-text-button" disabled={staffActionBusy}>Decline documents</button>
                      </form>
                    </div>}

                    {(workspace.roles || []).includes('admin') && account && <form className="staff-action-form" onSubmit={event => {
                      event.preventDefault()
                      const values = new FormData(event.currentTarget)
                      const amount = Number(values.get('amount'))
                      const description = String(values.get('description') || '')
                      runStaffAction(() => creditCustomerAccount(customer.user_id, amount, description), 'Customer account credited successfully.')
                      event.currentTarget.reset()
                    }}>
                      <label>Credit amount ({account.account_currency})<input name="amount" type="number" min="0.01" max="1000000000" step="0.01" required placeholder="Enter amount" /></label>
                      <label>Credit description<input name="description" maxLength="250" placeholder="Reason for credit (optional)" /></label>
                      <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Processing...' : 'Credit account'}</button>
                    </form>}
                  </article>
                })}
                {!(staffWorkspace.customers || []).length && <p className="settings-privacy-note">No customer profiles are available to this staff account.</p>}
              </div>
              <p className="stock-demo-note">Administrative changes are recorded in the audit log. Password support staff can direct customers to secure password reset; staff never see customer passwords.</p>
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
                    <p>Open My Portfolio from your dashboard to view your portfolio summary.</p>
                  </details>
                  <details className="support-faq">
                    <summary>Are the displayed balances real?</summary>
                    <p>Not yet. Account services are still being configured. The website does not currently hold funds or execute investments.</p>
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

              <div className="settings-group">
                <div className="settings-group-heading"><span>YOUR REQUESTS</span><h3>Support history</h3></div>
                {(workspace.tickets || []).length ? (workspace.tickets || []).map(ticket => (
                  <article className="support-contact-item" key={ticket.id}>
                    <strong>{ticket.subject} · {ticket.status.replaceAll('_', ' ').toUpperCase()}</strong>
                    <p>{ticket.message}</p>
                  </article>
                )) : <p className="settings-privacy-note">Your support requests will appear here after submission.</p>}
              </div>

              <div className="settings-group support-form-card">
                <div className="settings-group-heading">
                  <span>SEND AN ENQUIRY</span>
                  <h3>Contact support</h3>
                </div>
                <form onSubmit={async (event) => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setSupportBusy(true)
                  setSupportMessage('')
                  try {
                    await submitSupportTicket({
                      userId: session.user.id,
                      subject: String(values.get('subject') || ''),
                      message: String(values.get('message') || ''),
                    })
                    form.reset()
                    setSupportMessage('Your support request has been submitted.')
                  } catch (error) {
                    setSupportMessage(error.message || 'Your request could not be submitted.')
                  } finally {
                    setSupportBusy(false)
                  }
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
                    <input type="text" name="subject" placeholder="What do you need help with?" required />
                  </label>
                  <label className="support-message-label">
                    Message
                    <textarea name="message" rows="5" placeholder="Describe your enquiry..." required />
                  </label>
                  <button type="submit" className="support-submit-button" disabled={supportBusy}>{supportBusy ? "Submitting..." : "Submit enquiry"}</button>
                </form>
                {supportMessage && <p className="auth-message" role="status">{supportMessage}</p>}
                <p className="stock-demo-note">Your support request is stored securely in your Nexora account.</p>
              </div>
            </section>
          )}

          <footer className="dash-footer">
            © 2026 Nexora Capital & Investments · Investment involves risk.
          </footer>
        </main>
        <nav className="mobile-bottom-nav" aria-label="Main account navigation">
          <button className={active === 'Overview' ? 'active' : ''} onClick={() => setActive('Overview')}><span>⌂</span><small>Home</small></button>
          <button className={active === 'My Portfolio' ? 'active' : ''} onClick={() => setActive('My Portfolio')}><span>◈</span><small>Wealth</small></button>
          <button className={active === 'Stock Markets' ? 'active' : ''} onClick={() => setActive('Stock Markets')}><span>⌁</span><small>Markets</small></button>
          <button className={active === 'Transactions' ? 'active' : ''} onClick={() => setActive('Transactions')}><span>↔</span><small>Activity</small></button>
          <button className={active === 'My Account' ? 'active' : ''} onClick={() => setActive('My Account')}><span>◎</span><small>Me</small></button>
        </nav>
      </div>
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a className="brand" href="#home" onClick={() => setMobileMenu(false)} aria-label="Nexora Capital home">
          <span className="brand-icon">N</span>
          <span>NEXORA<small>CAPITAL & INVESTMENTS</small></span>
        </a>
        <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation menu" aria-expanded={mobileMenu}>☰</button>
        <div className={`nav-links ${mobileMenu ? "mobile-open" : ""}`}>
          <a href="#home" onClick={() => setMobileMenu(false)}>Home</a>
          <a href="#about" onClick={() => setMobileMenu(false)}>About</a>
          <a href="#markets" onClick={() => setMobileMenu(false)}>Markets</a>
          <a href="#services" onClick={() => setMobileMenu(false)}>Services</a>
          <a href="#register" onClick={() => setMobileMenu(false)}>Contact</a>
        </div>
        <div className="nav-actions">
          <button className="login" onClick={() => { setMobileMenu(false); openAuth('login') }}>Client Login</button>
          <button className="nav-button" onClick={() => { setMobileMenu(false); openAuth('signup') }}>Open an Account</button>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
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

        <section className="stats" id="about">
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
 },
    { flag: '🇯🇵', country: 'Japan', code: 'JPY', symbol: '¥' },
    { flag: '🇨🇳', country: 'China', code: 'CNY', symbol: '¥' },
    { flag: '🇮🇳', country: 'India', code: 'INR', symbol: '₹' },
    { flag: '🇦🇪', country: 'United Arab Emirates', code: 'AED', symbol: 'د.إ' },
    { flag: '🇿🇦', country: 'South Africa', code: 'ZAR', symbol: 'R' },
    { flag: '🇬🇭', country: 'Ghana', code: 'GHS', symbol: 'GH₵' },
    { flag: '🇰🇪', country: 'Kenya', code: 'KES', symbol: 'KSh' },
    { flag: '🇦🇺', country: 'Australia', code: 'AUD', symbol: 'A
  const [page, setPage] = useState('home')
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(false)
  const [authInitializing, setAuthInitializing] = useState(true)
  const [authMode, setAuthMode] = useState('login')
  const [authName, setAuthName] = useState('')
  const [authPhone, setAuthPhone] = useState('')
  const [authCountry, setAuthCountry] = useState(detectSignupCountry)
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [authOtp, setAuthOtp] = useState('')
  const [active, setActiveState] = useState(() => {
    try { return localStorage.getItem('nexora_customer_active_page') || 'Overview' } catch { return 'Overview' }
  })
  const [activeHistory, setActiveHistory] = useState([])
  const setActive = (next) => {
    setActiveHistory(previous => active === next ? previous : [...previous.slice(-19), active])
    setActiveState(next)
  }
  const goBack = () => {
    setActiveHistory(previous => {
      const next = previous[previous.length - 1] || 'Overview'
      setActiveState(next)
      return previous.slice(0, -1)
    })
  }
  const [accountSection, setAccountSection] = useState('menu')
  const [selectedCategory, setSelectedCategory] = useState('technology')
  const [mfaFactors, setMfaFactors] = useState([])
  const [mfaFactorId, setMfaFactorId] = useState('')
  const [mfaChallengeId, setMfaChallengeId] = useState('')
  const [mfaCode, setMfaCode] = useState('')
  const [mfaQr, setMfaQr] = useState('')
  const [mfaSecret, setMfaSecret] = useState('')
  const [mfaBusy, setMfaBusy] = useState(false)
  const [mfaMessage, setMfaMessage] = useState('')
  const [mfaError, setMfaError] = useState('')
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [activityNotifications, setActivityNotifications] = useState(true)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [workspace, setWorkspace] = useState({ profile: null, account: null, positions: [], transactions: [], withdrawals: [], tickets: [], notifications: [], announcements: [], roles: [], products: [], orders: [] })
  const [workspaceLoading, setWorkspaceLoading] = useState(false)
  const [workspaceError, setWorkspaceError] = useState('')
  const [supportBusy, setSupportBusy] = useState(false)
  const [supportMessage, setSupportMessage] = useState('')
  const [staffWorkspace, setStaffWorkspace] = useState({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [] })
  const [staffLoading, setStaffLoading] = useState(false)
  const [staffError, setStaffError] = useState('')
  const [staffActionBusy, setStaffActionBusy] = useState(false)
  const [staffActionMessage, setStaffActionMessage] = useState('')
  const [orderBusy, setOrderBusy] = useState(false)
  const [orderMessage, setOrderMessage] = useState('')
  const [withdrawalBusy, setWithdrawalBusy] = useState(false)
  const [withdrawalMessage, setWithdrawalMessage] = useState('')
  const [selectedWithdrawalMethod, setSelectedWithdrawalMethod] = useState('bank_transfer')
  const [selectedDepositMethod, setSelectedDepositMethod] = useState('')
  const [balanceVisible, setBalanceVisible] = useState(false)
  const [profileBusy, setProfileBusy] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoMessage, setPhotoMessage] = useState('')
  const [tierMessage, setTierMessage] = useState('')
  const [tierBusy, setTierBusy] = useState(false)
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')

  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (mounted) {
        setSession(session)
        setAuthInitializing(false)
        if (session) await continueAfterLogin(session)
      }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      if (event === 'PASSWORD_RECOVERY') { setAuthMode('update'); setAuthMessage('Choose a new password for your account.'); setPage('auth') }
      else if (event === 'SIGNED_OUT') { setPage('home'); setMfaCode(''); setMfaChallengeId('') }
    })
    return () => { mounted = false; subscription.unsubscribe() }
  }, [])

  const resendSignupCode = async () => {
    setAuthLoading(true)
    setAuthMessage('')
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email: authEmail.trim() })
      if (error) throw error
      setAuthMessage('A new verification code has been sent. Check your inbox.')
    } catch (error) {
      setAuthMessage(error.message || 'A new code could not be sent. Please wait and try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  const openAuth = (mode) => {
    setAuthMode(mode)
    setAuthOtp('')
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

  const continueAfterLogin = async (activeSession) => {
    try {
      const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      if (error) throw error
      if (data.nextLevel === 'aal2' && data.currentLevel !== 'aal2') {
        const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors()
        if (factorsError) throw factorsError
        const factor = factors.totp.find(item => item.status === 'verified')
        if (!factor) throw new Error('An authenticator is required, but no verified factor was found.')
        const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: factor.id })
        if (challengeError) throw challengeError
        setMfaFactorId(factor.id)
        setMfaChallengeId(challenge.id)
        setMfaCode('')
        setMfaError('')
        setPage('mfa')
      } else {
        setPage('dashboard')
      }
    } catch (error) {
      setMfaError(error.message || 'Could not check authenticator status.')
      setPage('mfa')
    }
  }

  const submitMfaChallenge = async (event) => {
    event.preventDefault()
    if (!mfaFactorId || !mfaChallengeId || !mfaCode.trim()) return
    setMfaBusy(true)
    setMfaError('')
    try {
      const { error } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: mfaChallengeId,
        code: mfaCode.trim(),
      })
      if (error) throw error
      setMfaCode('')
      setMfaChallengeId('')
      setMfaError('')
      setPage('dashboard')
      setActive('Overview')
    } catch (error) {
      setMfaError(error.message || 'The authenticator code was not accepted.')
    } finally {
      setMfaBusy(false)
    }
  }

  const loadMfaFactors = async () => {
    const { data, error } = await supabase.auth.mfa.listFactors()
    if (error) throw error
    const factors = data.totp || []
    setMfaFactors(factors)
    return factors
  }

  const startAuthenticatorSetup = async () => {
    setMfaBusy(true)
    setMfaMessage('')
    setMfaError('')
    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'Nexora Authenticator',
      })
      if (error) throw error
      setMfaFactorId(data.id)
      setMfaQr(data.totp.qr_code)
      setMfaSecret(data.totp.secret)
      setMfaMessage('Scan the QR code with your authenticator app, then enter its current 6-digit code below.')
    } catch (error) {
      setMfaError(error.message || 'Could not start authenticator setup.')
    } finally {
      setMfaBusy(false)
    }
  }

  const verifyAuthenticatorSetup = async (event) => {
    event.preventDefault()
    if (!mfaFactorId || !mfaCode.trim()) return
    setMfaBusy(true)
    setMfaError('')
    try {
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: mfaFactorId })
      if (challengeError) throw challengeError
      const { error } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challenge.id,
        code: mfaCode.trim(),
      })
      if (error) throw error
      setMfaQr('')
      setMfaSecret('')
      setMfaCode('')
      setMfaFactorId('')
      setMfaMessage('Authenticator enabled successfully. You will need a code from your authenticator app when signing in.')
      await loadMfaFactors()
    } catch (error) {
      setMfaError(error.message || 'The code could not be verified. Try the latest code from your app.')
    } finally {
      setMfaBusy(false)
    }
  }

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    setAuthLoading(true)
    setAuthMessage('')
    try {
      if (authMode === 'verify') {
        const { data, error } = await supabase.auth.verifyOtp({ email: authEmail.trim(), token: authOtp.trim(), type: 'email' })
        if (error) throw error
        setAuthOtp('')
        setSession(data.session)
        await continueAfterLogin(data.session)
      } else if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: {
            data: { full_name: authName.trim(), phone: `${signupCountries.find(country => country.code === authCountry)?.dial || ''}${authPhone.replace(/\D/g, '').replace(/^0+/, '')}`, country_code: authCountry },
            emailRedirectTo: window.location.origin + import.meta.env.BASE_URL,
          },
        })
        if (error) throw error
        if (data.session) { setSession(data.session); await continueAfterLogin(data.session) }
        else { setAuthMode('verify'); setAuthMessage('We sent a 6-digit verification code to your email. Enter it below to activate your account.') }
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
        await continueAfterLogin(data.session)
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
    setActiveState('Overview')
    setActiveHistory([])
    try { localStorage.removeItem('nexora_customer_active_page') } catch {}
    window.scrollTo(0, 0)
  }

  const displayName = session?.user?.user_metadata?.full_name || session?.user?.email?.split('@')[0] || 'Nexora Member'
  const nameParts = displayName.trim().split(/\s+/).filter(Boolean)
  const initials = nameParts.map(part => part[0]).join('').slice(0, 2).toUpperCase()
  const profileAvatarUrl = workspace.profile?.avatar_path ? supabase.storage.from('profile-photos').getPublicUrl(workspace.profile.avatar_path).data.publicUrl : ''
  const completedTotal = (types) => (workspace.transactions || []).filter(item => types.includes(item.transaction_type) && item.status === 'completed').reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const accountCurrency = workspace.account?.account_currency || 'USD'

  useEffect(() => {
    if (session?.user?.id && page === 'dashboard') {
      try { localStorage.setItem('nexora_customer_active_page', active) } catch {}
    }
  }, [active, session?.user?.id, page])

  useEffect(() => {
    if (active !== 'My Account') setAccountSection('menu')
  }, [active])

  useEffect(() => {
    if (active === 'Settings' && session) {
      loadMfaFactors().catch(error => setMfaError(error.message || 'Could not load authenticator status.'))
    }
  }, [active, session])

  useEffect(() => {
    if (!session?.user?.id) {
      setWorkspace({ profile: null, account: null, positions: [], transactions: [], withdrawals: [], tickets: [], notifications: [], announcements: [], roles: [] })
      return
    }
    let activeRequest = true
    setWorkspaceLoading(true)
    setWorkspaceError('')
    loadCustomerWorkspace(session.user.id)
      .then(data => { if (activeRequest) setWorkspace(data) })
      .catch(error => { if (activeRequest) setWorkspaceError(error.message || 'Could not load your account information.') })
      .finally(() => { if (activeRequest) setWorkspaceLoading(false) })
    return () => { activeRequest = false }
  }, [session?.user?.id, active])

  useEffect(() => {
    const staffRoles = (workspace.roles || []).filter(role => ['admin', 'manager', 'cashier', 'password_support'].includes(role))
    if (!session?.user?.id || !staffRoles.length) {
      setStaffWorkspace({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [] })
      return
    }
    let activeRequest = true
    setStaffLoading(true)
    setStaffError('')
    loadStaffWorkspace(staffRoles)
      .then(data => { if (activeRequest) setStaffWorkspace(data) })
      .catch(error => { if (activeRequest) setStaffError(error.message || 'Staff records could not be loaded.') })
      .finally(() => { if (activeRequest) setStaffLoading(false) })
    return () => { activeRequest = false }
  }, [session?.user?.id, (workspace.roles || []).join('|')])

  const refreshStaffWorkspace = async () => {
    const refreshed = await loadCustomerWorkspace(session.user.id)
    setWorkspace(refreshed)
    if ((refreshed.roles || []).length) setStaffWorkspace(await loadStaffWorkspace(refreshed.roles))
    else setStaffWorkspace({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [], products: [], orders: [], contacts: [], marketInstruments: [] })
  }

  const runStaffAction = async (action, message) => {
    setStaffActionBusy(true)
    setStaffActionMessage('')
    setStaffError('')
    try {
      await action()
      await refreshStaffWorkspace()
      setStaffActionMessage(message)
    } catch (error) {
      setStaffActionMessage(error.message || 'The staff action could not be completed.')
    } finally {
      setStaffActionBusy(false)
    }
  }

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
          <h1>{authMode === 'signup' ? 'Create your account.' : authMode === 'verify' ? 'Verify your email.' : authMode === 'reset' ? 'Reset your password.' : authMode === 'update' ? 'Choose a new password.' : 'Welcome back.'}</h1>
          <p className="auth-intro">{authMode === 'signup' ? 'Register with your email to access your Nexora customer portal.' : authMode === 'verify' ? `Enter the 6-digit code sent to ${authEmail}.` : authMode === 'reset' ? 'Enter your email address and we will send a password reset link.' : authMode === 'update' ? 'Create a new password to secure your account.' : 'Sign in securely to continue to your customer portal.'}</p>
          <form className="auth-form" onSubmit={handleAuthSubmit}>
            {authMode === 'signup' && <label>Full name<input type="text" autoComplete="name" value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Your full name" required /></label>}\n            {authMode === 'signup' && <><label>Country<select value={authCountry} onChange={(event) => setAuthCountry(event.target.value)} required><option value="" disabled>Select your country</option>{signupCountries.map(country => <option key={country.code} value={country.code}>{country.name} ({country.dial})</option>)}</select></label><label>Phone number<input type="tel" autoComplete="tel-national" inputMode="tel" value={authPhone} onChange={(event) => setAuthPhone(event.target.value.replace(/[^0-9 ]/g, '').slice(0, 18))} placeholder="Enter your phone number" required /></label></>}
            {authMode !== 'update' && <label>Email address<input type="email" autoComplete="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="you@example.com" required disabled={authMode === 'verify'} /></label>}
            {authMode === 'verify' && <label>Email verification code<input type="text" inputMode="numeric" autoComplete="one-time-code" value={authOtp} onChange={(event) => setAuthOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Enter 6-digit code" minLength={6} maxLength={6} pattern="[0-9]{6}" required /></label>}
            {authMode !== 'reset' && authMode !== 'verify' && <label>Password<input type="password" autoComplete={authMode === 'signup' || authMode === 'update' ? 'new-password' : 'current-password'} value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} placeholder="At least 8 characters" minLength={8} required /></label>}
            {authMode === 'login' && <button type="button" className="auth-text-button" onClick={() => openAuth('reset')}>Forgot password?</button>}
            {authMessage && <div className="auth-message" role="status">{authMessage}</div>}
            <button className="auth-submit" type="submit" disabled={authLoading}>{authLoading ? 'Please wait...' : authMode === 'signup' ? 'Create account' : authMode === 'verify' ? 'Verify email' : authMode === 'reset' ? 'Send reset link' : authMode === 'update' ? 'Update password' : 'Log in securely'}</button>
            {authMode === 'verify' && <button type="button" className="auth-text-button" onClick={resendSignupCode} disabled={authLoading}>Resend verification code</button>}
          </form>
          <div className="auth-switch">{authMode === 'signup' ? <>Already registered? <button onClick={() => openAuth('login')}>Log in</button></> : authMode === 'verify' ? <>Entered the wrong email? <button onClick={() => openAuth('signup')}>Go back</button></> : authMode === 'reset' ? <>Remembered your password? <button onClick={() => openAuth('login')}>Back to login</button></> : authMode === 'update' ? <>Password reset? <button onClick={goDashboard}>Return to account</button></> : <>New to Nexora? <button onClick={() => openAuth('signup')}>Create an account</button></>}</div>
          <button className="auth-back" onClick={goHome}>← Back to website</button>
          <p className="auth-disclaimer">Nexora is currently being configured. Deposits, withdrawals and investment services are not connected yet.</p>
        </div>
      </div>
    )
  }

  if (page === 'mfa') {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <a className="brand auth-brand" href="#home" onClick={(event) => { event.preventDefault(); goHome() }}><span className="brand-icon">N</span><span>NEXORA<small>CAPITAL & INVESTMENTS</small></span></a>
          <span className="eyebrow">EXTRA ACCOUNT SECURITY</span>
          <h1>Verify it's you.</h1>
          <p className="auth-intro">Enter the current 6-digit code from your authenticator app to finish signing in.</p>
          <form className="auth-form" onSubmit={submitMfaChallenge}>
            <label>Authenticator code<input inputMode="numeric" autoComplete="one-time-code" value={mfaCode} onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" minLength={6} maxLength={6} required /></label>
            {mfaError && <div className="auth-message" role="alert">{mfaError}</div>}
            <button className="auth-submit" type="submit" disabled={mfaBusy || mfaCode.length !== 6}>{mfaBusy ? 'Verifying...' : 'Verify and continue'}</button>
          </form>
          <button className="auth-back" onClick={handleSignOut}>Cancel and sign out</button>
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
            <div className="avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
            <div className="dash-profile-status">
              <small>{workspace.account?.account_status === 'active' ? 'Active customer' : 'Account setup in progress'}</small>
            </div>
            <button type="button" className="dash-profile-initials" onClick={() => setActive('My Account')} aria-label="Open your profile and account details">{initials}</button>
          </div>

          <span className="dash-label">WORKSPACE</span>
          {['Overview', 'My Portfolio', 'Investment Products', 'Stock Markets', 'Transactions', 'Withdrawals', 'Notifications'].map(item => (
            <button
              key={item}
              className={`dash-link ${active === item ? 'selected' : ''}`}
              onClick={() => setActive(item)}
            >
              {item === 'Overview' ? '⌂' : item === 'My Portfolio' ? '◈' : item === 'Stock Markets' ? '⌁' : item === 'Investment Products' ? '◉' : '↔'}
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

          {(workspace.roles || []).length > 0 && (
            <>
              <span className="dash-label">STAFF</span>
              <button className={`dash-link ${active === 'Staff Workspace' ? 'selected' : ''}`} onClick={() => setActive('Staff Workspace')}>▦ <span>Staff Workspace</span></button>
            </>
          )}

          <button className="dash-link logout" onClick={handleSignOut}>
            ↪ <span>Sign out</span>
          </button>
        </aside>

        <main className="dash-main">
          <header className="dash-topbar">
            <div className="dash-heading-group">
              <button type="button" className="dash-back-button" onClick={goBack} aria-label="Go back">← Back</button>
              <div>
                <span className="dash-greeting">NEXORA CUSTOMER PORTAL</span>
                <h2>{active}</h2>
              </div>
            </div>
            <div className="dash-top-actions">
              <button
                type="button"
                className="notification-bell"
                aria-label={`Open notifications${(workspace.notifications || []).filter(item => !item.read_at).length ? `, ${(workspace.notifications || []).filter(item => !item.read_at).length} unread` : ''}`}
                title="Notifications"
                onClick={() => setActive('Notifications')}
              >
                <span aria-hidden="true">♧</span>
                {(workspace.notifications || []).filter(item => !item.read_at).length > 0 && <i>{(workspace.notifications || []).filter(item => !item.read_at).length > 9 ? '9+' : (workspace.notifications || []).filter(item => !item.read_at).length}</i>}
              </button>
              <span className="demo-badge">{workspace.account?.account_status?.toUpperCase() || 'ACCOUNT SETUP'}</span>
              <div className="avatar small-avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
            </div>
          </header>

          {workspaceError && <div className="auth-message" role="alert">{workspaceError}</div>}
          {workspaceLoading && <div className="auth-message" role="status">Refreshing your account records...</div>}

          {active === 'Overview' && (
            <>
              <section className="dash-stats">
                <article className="dash-stat">
                  <span>PORTFOLIO VALUE</span>
                  <h2>{formatMoney(calculatePortfolioValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>{(workspace.positions || []).length} recorded holdings</small>
                </article>
                <article className="dash-stat">
                  <span>AVAILABLE BALANCE</span>
                  <h2>{workspace.account?.account_status === 'active' ? formatMoney(workspace.availableBalance, workspace.account?.account_currency || 'USD') : '—'}</h2>
                  <small>{workspace.account?.account_status === 'active' ? 'After open withdrawal requests' : 'Available after account activation'}</small>
                </article>
                <article className="dash-stat">
                  <span>TOTAL INVESTED</span>
                  <h2>{formatMoney(calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>Based on recorded portfolio positions</small>
                </article>
                {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                  <article className="dash-stat bonus-balance-stat">
                    <span>BONUS</span>
                    <h2>{formatMoney(100, 'USD')}</h2>
                    <small>Pending · $100 qualifying deposit required</small>
                  </article>
                )}
              </section>

              <section className="mobile-service-grid" aria-label="Quick banking services">
                <button onClick={() => setActive('Deposits')}><span className="mobile-service-icon">＋</span><strong>Deposit</strong></button>
                <button onClick={() => setActive('Withdrawals')}><span className="mobile-service-icon">⇧</span><strong>Withdraw</strong></button>
                <button onClick={() => setActive('Investment Products')}><span className="mobile-service-icon">▤</span><strong>Invest</strong></button>
                <button onClick={() => setActive('Stock Markets')}><span className="mobile-service-icon">⌁</span><strong>Markets</strong></button>
                <button onClick={() => setActive('Transactions')}><span className="mobile-service-icon">↔</span><strong>History</strong></button>
              </section>

              <section className="dash-content-grid">
                <article className="dash-panel portfolio-panel">
                  <div className="panel-heading">
                    <div>
                      <span>INVESTMENT OVERVIEW</span>
                      <h3>Portfolio performance</h3>
                    </div>
                    <span className="period-tag">SETUP IN PROGRESS</span>
                  </div>
                  <div className="empty-chart">
                    <div className="chart-line">◇</div>
                    <strong>{(workspace.positions || []).length ? 'Your portfolio is taking shape' : 'Your investment journey begins here'}</strong>
                    <p>{(workspace.positions || []).length ? 'Your recorded holdings and market valuations are shown in My Portfolio.' : 'Your portfolio activity will appear here after verified investment records are added.'}</p>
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
                  {(workspace.transactions || []).length ? `${(workspace.transactions || []).length} transaction records are available in your account.` : 'No transactions yet. Your account activity will appear here.'}
                </div>
              </section>
            </>
          )}

          {active === 'My Portfolio' && (
            <section className="portfolio-page">
              <div className="portfolio-page-heading">
                <div>
                  <span>WEALTH MANAGEMENT</span>
                  <h3>My Portfolio</h3>
                  <p>View your recorded investments, holdings and portfolio activity in one place.</p>
                </div>
                <div className="portfolio-page-actions">
                  <button className="portfolio-outline-button" onClick={() => setActive('Stock Markets')}>Explore markets</button>
                  <button className="portfolio-primary-button" onClick={() => setActive('Investment Products')}>Explore investments</button>
                </div>
              </div>

              <div className="portfolio-summary-grid">
                <article className="portfolio-summary-card portfolio-value-card">
                  <span>TOTAL PORTFOLIO VALUE</span>
                  <h2>{formatMoney(calculatePortfolioValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>{(workspace.positions || []).length} recorded holdings</small>
                </article>
                <article className="portfolio-summary-card">
                  <span>AMOUNT INVESTED</span>
                  <h2>{formatMoney(calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>From recorded position cost basis</small>
                </article>
                <article className="portfolio-summary-card">
                  <span>UNREALISED PROFIT / LOSS</span>
                  <h2>{(workspace.positions || []).length && workspace.positions.every(position => {
                    const quote = position.market_instruments?.market_quotes
                    return Number((Array.isArray(quote) ? quote[0]?.price : quote?.price) || 0) > 0
                  }) ? formatMoney(calculatePortfolioValue(workspace.positions) - calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD') : '—'}</h2>
                  <small>Shown when current market quotes are available</small>
                </article>
              </div>

              <div className="portfolio-section-card">
                <div className="portfolio-section-heading">
                  <div><span>YOUR ASSETS</span><h4>Holdings</h4></div>
                  <span className="portfolio-count">{(workspace.positions || []).length} positions</span>
                </div>
                {workspaceLoading ? (
                  <div className="portfolio-empty-state"><strong>Loading your holdings…</strong><p>Your latest portfolio records are being retrieved.</p></div>
                ) : (workspace.positions || []).length ? (
                  <div className="portfolio-holdings-list">
                    {(workspace.positions || []).map(position => {
                      const quoteRecord = position.market_instruments?.market_quotes
                      const currentPrice = Number((Array.isArray(quoteRecord) ? quoteRecord[0]?.price : quoteRecord?.price) || 0)
                      const quantity = Number(position.quantity || 0)
                      const cost = Number(position.average_cost || 0)
                      const marketValue = quantity * (currentPrice > 0 ? currentPrice : cost)
                      const title = position.market_instruments?.name || position.investment_products?.name || 'Investment holding'
                      const symbol = position.market_instruments?.symbol || position.currency || 'ASSET'
                      return (
                        <article className="portfolio-holding-row" key={position.id}>
                          <div className="portfolio-asset-icon">{title.slice(0,1).toUpperCase()}</div>
                          <div className="portfolio-asset-name"><strong>{title}</strong><small>{symbol} · {position.position_status?.replaceAll('_',' ') || 'open'}</small></div>
                          <div className="portfolio-holding-metric"><small>Quantity</small><strong>{quantity.toLocaleString('en-US', { maximumFractionDigits: 6 })}</strong></div>
                          <div className="portfolio-holding-metric"><small>Average cost</small><strong>{formatMoney(cost, position.currency || 'USD')}</strong></div>
                          <div className="portfolio-holding-metric"><small>{currentPrice > 0 ? 'Market value' : 'Recorded cost value'}</small><strong>{formatMoney(marketValue, position.currency || 'USD')}</strong></div>
                        </article>
                      )
                    })}
                  </div>
                ) : (
                  <div className="portfolio-empty-state">
                    <div className="portfolio-empty-icon">◈</div>
                    <strong>Your portfolio is ready for your first holding</strong>
                    <p>When an investment is reviewed and recorded in your account, it will appear here with its quantity, cost and available market valuation.</p>
                    <div className="portfolio-empty-actions">
                      <button className="portfolio-primary-button" onClick={() => setActive('Investment Products')}>Browse investment products</button>
                      <button className="portfolio-outline-button" onClick={() => setActive('Stock Markets')}>View markets</button>
                    </div>
                  </div>
                )}
              </div>

              <div className="portfolio-section-card">
                <div className="portfolio-section-heading">
                  <div><span>PORTFOLIO ACTIVITY</span><h4>Investment requests</h4></div>
                  <button className="portfolio-text-button" onClick={() => setActive('Investment Products')}>Explore products →</button>
                </div>
                {(workspace.orders || []).length ? (
                  <div className="portfolio-orders-list">
                    {(workspace.orders || []).slice(0,5).map(order => (
                      <article className="portfolio-order-row" key={order.id}>
                        <div><strong>{order.investment_products?.name || order.market_instruments?.name || order.market_instruments?.symbol || 'Investment request'}</strong><small>{new Date(order.created_at).toLocaleDateString()}</small></div>
                        <strong>{formatMoney(order.amount, order.currency)}</strong>
                        <span className={`portfolio-order-status status-${order.status}`}>{order.status.replaceAll('_',' ')}</span>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="portfolio-activity-empty">No investment requests yet. Your submitted product and market requests, with their review status, will appear here.</div>
                )}
              </div>
              <p className="portfolio-disclaimer">Portfolio figures are calculated from records in your account. Market values and profit/loss are shown only when current quote data is available. Investment values can rise or fall.</p>
            </section>
          )}

          {active === 'Investment Products' && (
            <section className="dash-panel inner-page">
              <span>INVESTMENT OPPORTUNITIES</span>
              <h3>Investment products</h3>
              <p>Review product information and submit an investment request for staff review.</p>
              {orderMessage && <div className="auth-message" role="status">{orderMessage}</div>}
              <div className="product-grid">
                {(workspace.products || []).map(product => <article className="investment-product-card" key={product.id}>
                  <div className="product-card-top"><span>{product.category}</span><span className="market-status">{(product.risk_level || 'RISK NOT SET').replaceAll('_',' ').toUpperCase()}</span></div>
                  <h3>{product.name}</h3>
                  <p>{product.description || 'Product information will be updated by Nexora.'}</p>
                  <div className="product-meta"><span>Minimum</span><strong>{Number(product.minimum_amount) > 0 ? formatMoney(product.minimum_amount, product.currency) : 'To be confirmed'}</strong></div>
                  <div className="product-meta"><span>Currency</span><strong>{product.currency}</strong></div>
                  {product.term_label && <div className="product-meta"><span>Term</span><strong>{product.term_label}</strong></div>}
                  {Number(product.minimum_amount) > 0 ? <form className="staff-action-form" onSubmit={async event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    setOrderBusy(true)
                    setOrderMessage('')
                    try {
                      await submitInvestmentOrder({ userId: session.user.id, productId: product.id, amount: Number(values.get('amount')), currency: product.currency, note: String(values.get('note') || '') })
                      const updated = await loadCustomerWorkspace(session.user.id)
                      setWorkspace(updated)
                      setOrderMessage('Your investment request has been submitted for review. No funds have been taken.')
                      form.reset()
                    } catch (error) {
                      setOrderMessage(error.message || 'Your investment request could not be submitted.')
                    } finally {
                      setOrderBusy(false)
                    }
                  }}>
                    <label>Amount ({product.currency})<input name="amount" type="number" min={product.minimum_amount} step="0.01" required placeholder={String(product.minimum_amount)} /></label>
                    <label>Note (optional)<input name="note" maxLength="500" placeholder="Add a note for the team" /></label>
                    <button className="support-submit-button" type="submit" disabled={orderBusy || workspace.account?.account_status !== 'active'}>{orderBusy ? 'Submitting...' : workspace.account?.account_status === 'active' ? 'Request investment' : 'Account activation required'}</button>
                  </form> : <p className="stock-demo-note">Investment details and minimum amount are being configured. Requests are not yet available.</p>}
                </article>)}
                {!(workspace.products || []).length && <div className="empty-activity">Investment products are being prepared. Published opportunities will appear here when available.</div>}
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>YOUR REQUESTS</span><h3>Investment request history</h3></div></div>
                {(workspace.orders || []).map(order => <article className="support-contact-item" key={order.id}>
                  <strong>{order.investment_products?.name || 'Investment request'} · {order.status.replaceAll('_',' ').toUpperCase()}</strong>
                  <p>{formatMoney(order.amount,order.currency)} · {new Date(order.created_at).toLocaleString()}</p>
                </article>)}
                {!(workspace.orders || []).length && <p className="settings-privacy-note">No investment requests have been submitted yet.</p>}
              </div>
              <p className="stock-demo-note">Submitting a request does not execute a trade or debit your account. Execution will only be enabled after the appropriate regulated investment and settlement services are connected.</p>
            </section>
          )}

          {active === 'Stock Markets' && (
            <section className="dash-panel inner-page market-page">
              <header className="market-page-header">
                <div>
                  <span className="market-page-eyebrow">NEXORA · INVESTMENT MARKETS</span>
                  <h3>Explore the markets</h3>
                  <p>Browse listed companies and configured instruments, then submit an investment request for team review.</p>
                </div>
                <div className="market-page-mark" aria-hidden="true">N</div>
              </header>
              <div className="market-data-disclaimer"><span className="market-data-dot"></span> Market data connected <span>·</span> Delayed quotes; some listings awaiting coverage</div>
              {orderMessage && <div className="auth-message" role="status">{orderMessage}</div>}
              <div className="market-overview">
                <div className="market-overview-heading">
                  <div>
                    <span>GLOBAL EXCHANGES</span>
                    <h3>World market overview</h3>
                  </div>
                  <span className="market-status">REFERENCE MARKETS</span>
                </div>

                <div className="global-market-grid">
                  <article className="global-market-card">
                    <span>🇺🇸 United States</span>
                    <h4>S&P 500</h4>
                    <p>US equities market</p>
                    <small>Reference index · Quote unavailable</small>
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
                  <span className="category-eyebrow">NEXORA MARKET CATALOGUE</span>
                  <h3>Connected market instruments</h3>
                  <p>Explore available market instruments, review the latest available prices and send an investment request to our team.</p>
                  <div className="stock-list">
                    {(workspace.instruments || []).map(instrument => {
                      const quoteRecord = instrument.market_quotes
                      const quote = Array.isArray(quoteRecord) ? quoteRecord[0] : quoteRecord
                      const saved = workspace.watchlist.some(item => item.instrument_id === instrument.id)
                      return <article className="stock-list-card instrument-card" key={instrument.id}>
                        <div className="stock-company-info"><strong>{instrument.symbol}</strong><div><h4>{instrument.name}</h4><span>{instrument.exchange || instrument.asset_type}</span></div></div>
                        <div className="stock-currency instrument-quote"><span>{quote?.price != null ? formatMoney(quote.price,instrument.currency) : '—'}</span><small>{quote?.as_of ? `Updated ${new Date(quote.as_of).toLocaleString()}${quote.is_delayed ? ' · Delayed' : ''}` : 'Quote unavailable'}</small>{quote?.change_percent != null && <small className={Number(quote.change_percent) >= 0 ? 'market-change-positive' : 'market-change-negative'}>{Number(quote.change_percent) > 0 ? '+' : ''}{Number(quote.change_percent).toFixed(2)}% today</small>}</div>
                        <button className="watchlist-action" type="button" onClick={async () => {
                          try {
                            if (saved) {
                              const row = workspace.watchlist.find(item => item.instrument_id === instrument.id)
                              await removeFromWatchlist(row.id)
                            } else await addToWatchlist(session.user.id,instrument.id)
                            setWorkspace(await loadCustomerWorkspace(session.user.id))
                          } catch (error) { setWorkspaceError(error.message || 'Watchlist could not be updated.') }
                        }}>{saved ? 'Remove from watchlist' : 'Add to watchlist'}</button>
                        <details className="market-request-details">
                          <summary>Request investment review</summary>
                          <form className="market-request-form" onSubmit={async event => {
                          event.preventDefault()
                          const form = event.currentTarget
                          const values = new FormData(form)
                          setOrderBusy(true)
                          setOrderMessage('')
                          try {
                            await submitInvestmentOrder({ userId: session.user.id, instrumentId: instrument.id, amount: Number(values.get('amount')), currency: instrument.currency, note: String(values.get('note') || ''), orderType: 'buy' })
                            setWorkspace(await loadCustomerWorkspace(session.user.id))
                            setOrderMessage('Your market investment request has been sent to our team. It remains pending review; no trade or account debit has taken place.')
                            form.reset()
                          } catch (error) {
                            setOrderMessage(error.message || 'Your market request could not be submitted.')
                          } finally {
                            setOrderBusy(false)
                          }
                        }}>
                          <label>Investment amount ({instrument.currency})<input name="amount" type="number" min="0.01" step="0.01" required placeholder="Enter amount" /></label>
                          <label>Message to investment team <span className="optional-label">Optional</span><input name="note" maxLength="500" placeholder="Add a note or instruction" /></label>
                          <button className="market-request-button" type="submit" disabled={orderBusy || workspace.account?.account_status !== 'active'}>{orderBusy ? 'Sending request…' : workspace.account?.account_status === 'active' ? 'Send investment request' : 'Account activation required'}</button>
                          </form>
                        </details>
                      </article>
                    })}
                    {!(workspace.instruments || []).length && <div className="empty-activity">The market catalogue is being configured. Instruments added by Nexora administrators will appear here.</div>}
                  </div>
                </section>
                <section className="stock-category-section">
                  <span className="category-eyebrow">YOUR SAVED MARKETS</span>
                  <h3>Watchlist</h3>
                  {(workspace.watchlist || []).map(item => <article className="support-contact-item" key={item.id}>
                    <strong>{item.market_instruments?.symbol || 'Instrument'} · {item.market_instruments?.name || 'Market item'}</strong>
                    <p>{item.market_instruments?.exchange || 'Exchange not set'} · {item.market_instruments?.currency || ''}</p>
                  </article>)}
                  {!(workspace.watchlist || []).length && <p className="settings-privacy-note">Add instruments to your watchlist to keep them together.</p>}
                </section>
                <div className="empty-activity">
                  Market catalogue only. Live quotes, order execution and settlement are not connected.
                </div>
              </div>
            </section>
          )}

          {active === 'Deposits' && (
            <section className="dash-panel inner-page">
              <span>ACCOUNT SERVICES</span>
              <h3>Deposit</h3>
              <p>Review the status of deposit services for your Nexora account.</p>
              <div className="deposit-bonus-reminder">
                <strong>Tier 1 welcome bonus: $100</strong>
                <p>A qualifying deposit of at least $100 is required. Deposit services are not yet active, so no payment should be sent until verified instructions are displayed here.</p>
              </div>
              <div className="settings-group deposit-methods-panel">
                <div className="settings-group-heading"><span>ADD FUNDS</span><h3>Choose a deposit method</h3></div>
                <p>Select your preferred method. Payment instructions will be added after the receiving accounts and processing arrangements are configured.</p>
                <div className="deposit-method-grid">
                  {[
                    { name: 'Bank Transfer', detail: 'Domestic bank payment', icon: '↗' },
                    { name: 'Western Union', detail: 'International money transfer', icon: 'W' },
                    { name: 'Zelle', detail: 'US bank-to-bank payments', icon: 'Z' },
                    { name: 'Venmo', detail: 'Digital wallet payments', icon: 'V' },
                    { name: 'Gift Card', detail: 'Gift card deposit option', icon: '▧' },
                  ].map(method => (
                    <button type="button" key={method.name} className={`deposit-method-card ${selectedDepositMethod === method.name ? 'selected' : ''}`} onClick={() => setSelectedDepositMethod(method.name)}>
                      <span className="deposit-method-icon">{method.icon}</span>
                      <span className="deposit-method-copy"><strong>{method.name}</strong><small>{method.detail}</small></span>
                      <span className="deposit-method-status">Coming soon</span>
                    </button>
                  ))}
                </div>
                {selectedDepositMethod && (
                  <div className="deposit-method-notice" role="status">
                    <strong>{selectedDepositMethod}</strong>
                    <p>This deposit method is being configured. No payment details or transfer instructions are available yet. Please do not send money or gift cards.</p>
                  </div>
                )}
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>ACCOUNT RECORDS</span><h3>Recent deposits</h3></div></div>
                {(workspace.transactions || []).filter(item => item.transaction_type === 'deposit').length ? (workspace.transactions || []).filter(item => item.transaction_type === 'deposit').map(item => (
                  <article className="support-contact-item" key={item.id}>
                    <strong>{formatMoney(item.amount,item.currency)} · {item.status.toUpperCase()}</strong>
                    <p>{item.description || item.reference || 'Account deposit'} · {new Date(item.created_at).toLocaleString()}</p>
                  </article>
                )) : <div className="empty-activity">No deposit records yet.</div>}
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
                  <h2>{formatMoney(completedTotal(['deposit']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card">
                  <span>TOTAL WITHDRAWALS</span>
                  <h2>{formatMoney(completedTotal(['withdrawal']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card">
                  <span>INVESTMENT ACTIVITY</span>
                  <h2>{formatMoney(completedTotal(['investment','redemption']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card bonus-total-card">
                  <span>TOTAL BONUS</span>
                  <h2>{formatMoney((workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 100 : 0, 'USD')}</h2>
                  <small>{(workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 'Pending · Awaiting qualifying deposit' : 'No bonus currently available'}</small>
                </article>
              </div>

              <div className="transaction-history-panel">
                <div className="transaction-history-heading">
                  <div>
                    <span>ACCOUNT RECORDS</span>
                    <h3>Recent activity</h3>
                  </div>
                  <span className="market-status">SETUP IN PROGRESS ACCOUNT</span>
                </div>

                {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                  <details className="account-record bonus-record">
                    <summary>
                      <span className="record-brand-mark">N</span>
                      <span className="record-main-copy"><strong>Tier 1 Welcome Bonus</strong><small>Nexora Capital & Investments · Bonus offer</small></span>
                      <span className="record-amount bonus-amount">+{formatMoney(100, 'USD')}<small>Pending</small></span>
                      <span className="record-chevron" aria-hidden="true">⌄</span>
                    </summary>
                    <div className="receipt-wrap">
                      <div className="receipt-paper">
                        <div className="receipt-company">
                          <span className="receipt-logo">N</span>
                          <div><strong>NEXORA</strong><small>CAPITAL & INVESTMENTS</small></div>
                        </div>
                        <div className="receipt-heading"><strong>BONUS OFFER RECEIPT</strong><small>OFFICIAL ACCOUNT RECORD</small></div>
                        <div className="receipt-amount"><small>OFFER VALUE</small><strong>{formatMoney(100, 'USD')}</strong><span className="receipt-status pending">PENDING</span></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-line"><span>Company</span><strong>Nexora Capital & Investments</strong></div>
                        <div className="receipt-line"><span>Offer</span><strong>Tier 1 Welcome Bonus</strong></div>
                        <div className="receipt-line"><span>Offer ID</span><strong>NEX-BONUS-T1</strong></div>
                        <div className="receipt-line"><span>Record date</span><strong>{new Date().toLocaleDateString()}</strong></div>
                        <div className="receipt-line"><span>Status</span><strong className="receipt-pending-text">Awaiting qualifying deposit</strong></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-note"><strong>Qualification requirement</strong><p>A qualifying deposit of at least $100 is required before this offer can be reviewed for crediting.</p></div>
                        <div className="receipt-note"><strong>Account balance notice</strong><p>This is a pending promotional offer only. It is not a completed payment, cash balance or credited reward.</p></div>
                        <div className="receipt-footer">KEEP THIS RECORD FOR YOUR REFERENCE</div>
                      </div>
                      <div className="receipt-actions">
                        <button type="button" className="receipt-action-button" onClick={handleShareReceipt}>↗ Share receipt</button>
                        <button type="button" className="receipt-action-button receipt-download-button" onClick={handleDownloadReceipt}>↓ Download PDF</button>
                      </div>
                      <p className="receipt-action-hint">Download opens your device's print menu. Choose “Save as PDF”.</p>
                    </div>
                  </details>
                )}
                {(workspace.transactions || []).length ? (workspace.transactions || []).map(item => (
                  <details className="account-record" key={item.id}>
                    <summary>
                      <span className="record-type-mark">{item.transaction_type === 'deposit' ? '↓' : item.transaction_type === 'withdrawal' ? '↑' : item.transaction_type === 'investment' ? '◈' : '↔'}</span>
                      <span className="record-main-copy"><strong>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</strong><small>{item.description || item.reference || 'Account transaction'}</small></span>
                      <span className="record-amount">{formatMoney(item.amount,item.currency)}<small className={item.status === 'completed' ? 'record-complete-status' : 'record-pending-status'}>{item.status.replaceAll('_',' ')}</small></span>
                      <span className="record-chevron" aria-hidden="true">⌄</span>
                    </summary>
                    <div className="receipt-wrap">
                      <div className="receipt-paper">
                        <div className="receipt-company">
                          <span className="receipt-logo">N</span>
                          <div><strong>NEXORA</strong><small>CAPITAL & INVESTMENTS</small></div>
                        </div>
                        <div className="receipt-heading"><strong>ACCOUNT ACTIVITY RECORD</strong><small>TRANSACTION DETAILS</small></div>
                        <div className="receipt-amount"><small>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</small><strong>{formatMoney(item.amount,item.currency)}</strong><span className={`receipt-status ${item.status === 'completed' ? 'complete' : 'pending'}`}>{item.status.replaceAll('_',' ').toUpperCase()}</span></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-line"><span>Company</span><strong>Nexora Capital & Investments</strong></div>
                        <div className="receipt-line"><span>Record ID</span><strong>{item.reference || `NX-${String(item.id).slice(-10).toUpperCase()}`}</strong></div>
                        <div className="receipt-line"><span>Transaction type</span><strong>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</strong></div>
                        <div className="receipt-line"><span>Amount</span><strong>{formatMoney(item.amount,item.currency)}</strong></div>
                        <div className="receipt-line"><span>Date & time</span><strong>{new Date(item.created_at).toLocaleString()}</strong></div>
                        <div className="receipt-line"><span>Status</span><strong className={item.status === 'completed' ? 'receipt-complete-text' : 'receipt-pending-text'}>{item.status.replaceAll('_',' ').toUpperCase()}</strong></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-note"><strong>Description</strong><p>{item.description || 'No additional description provided.'}</p></div>
                        <div className="receipt-footer">KEEP THIS RECORD FOR YOUR REFERENCE</div>
                      </div>
                    </div>
                  </details>
                )) : <div className="empty-activity">{workspaceLoading ? 'Loading transaction history...' : 'No transactions available yet. Your account activity will appear here when transactions are recorded.'}</div>}
              </div>

              <p className="stock-demo-note">
                Account amounts are not live yet. Deposits, withdrawals and investments are still being configured.
              </p>
            </section>
          )}

          {active === 'My Account' && (
            <section className="me-page">
              {accountSection === 'menu' && <>
              <div className="me-profile-header">
                <label className="me-avatar me-avatar-upload" title="Change profile photo">
                  {profileAvatarUrl ? <img src={profileAvatarUrl} alt="Your profile" /> : initials}
                  <span aria-hidden="true">✎</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose profile photo" onChange={async event => {
                    const file = event.target.files?.[0]
                    if (!file) return
                    setPhotoBusy(true)
                    setPhotoMessage('')
                    try {
                      await uploadCustomerProfilePhoto({ userId: session.user.id, file, previousPath: workspace.profile?.avatar_path })
                      setWorkspace(await loadCustomerWorkspace(session.user.id))
                      setPhotoMessage('Profile photo updated.')
                    } catch (error) {
                      setPhotoMessage(error.message || 'Your profile photo could not be updated.')
                    } finally {
                      setPhotoBusy(false)
                      event.target.value = ''
                    }
                  }} disabled={photoBusy} />
                </label>
                <div className="me-profile-copy">
                  <strong>{displayName}</strong>
                  <span className="me-tier-badge">{(workspace.profile?.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</span>
                </div>
                <div className="me-header-actions">
                  <button type="button" aria-label="Support" onClick={() => setActive('Support')}>♧</button>
                  <button type="button" aria-label="Settings" onClick={() => setActive('Settings')}>⚙</button>
                </div>
              </div>

              {(photoBusy || photoMessage) && <div className="auth-message" role="status">{photoBusy ? 'Uploading profile photo...' : photoMessage}</div>}

              <div className="me-section-label">ACCOUNT OVERVIEW</div>
              <div className="me-balance-card">
                <div><span>Total Balance</span><button type="button" className="me-eye-button" aria-label={balanceVisible ? 'Hide balance' : 'Show balance'} onClick={() => setBalanceVisible(value => !value)}>{balanceVisible ? '◉' : '◉̸'}</button></div>
                <strong>{balanceVisible ? (workspace.account?.account_status === 'active' ? formatMoney(workspace.totalBalance, workspace.account?.account_currency || 'USD') : '—') : '••••••'}</strong>
                <small>{balanceVisible && workspace.account?.account_status === 'active' ? `Available to withdraw: ${formatMoney(workspace.availableBalance, workspace.account?.account_currency || 'USD')}` : '›'}</small>
              </div>

              <div className="me-section-label">QUICK ACCESS</div>
              <div className="me-quick-actions">
                <button type="button" onClick={() => setActive('Transactions')}><span>▤</span><strong>Transactions</strong></button>
                <button type="button" onClick={() => setAccountSection('limits')}><span>◷</span><strong>Account Limits</strong></button>
                <button type="button" onClick={() => setActive('Settings')}><span>⬟</span><strong>Security Center</strong></button>
              </div>

              {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                <button type="button" className="me-promo-card" onClick={() => setActive('Deposits')}>
                  <span className="me-promo-icon">✦</span>
                  <span><strong>$100 Tier 1 Welcome Offer</strong><small>Pending · qualifying deposit required</small></span>
                  <b>›</b>
                </button>
              )}

              <div className="me-section-label">ACCOUNT & SERVICES</div>
              <div className="me-menu-list">
                <button type="button" onClick={() => setAccountSection('personal')}><span>♙</span><strong>Personal Information</strong><b>›</b></button>
                <button type="button" onClick={() => setAccountSection('verification')}><span>▣</span><strong>Account Verification</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Deposits')}><span>＋</span><strong>Deposit</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Withdrawals')}><span>↗</span><strong>Withdraw</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Settings')}><span>⚙</span><strong>Settings & Password</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Support')}><span>♧</span><strong>Help & Support</strong><b>›</b></button>
                <button type="button" className="me-signout-row" onClick={handleSignOut}><span>↪</span><strong>Sign Out</strong><b>›</b></button>
              </div>
              </>}

              {accountSection === 'personal' && <div className="me-details-section" id="nexora-personal-details">
              <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
              <span>ACCOUNT MANAGEMENT</span>
              <h3>Personal Information</h3>
              <p>View and update your account details.</p>

              <div className="account-profile-card">
                <div className="account-avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
                <div>
                  <h3>{displayName}</h3>
                  <span>Registered customer</span>
                </div>
                <span className="market-status">CUSTOMER ACCOUNT</span>
              </div>

              <div className="tier-bonus-offer">
                <div className="tier-bonus-top"><span>TIER 1 WELCOME OFFER</span><strong>$100</strong></div>
                <h3>Welcome bonus available</h3>
                <p>Make a qualifying deposit of at least <strong>$100</strong> to become eligible to claim this $100 bonus.</p>
                <small>This is a pending promotional offer, not part of your available balance. It will only be credited after the qualifying deposit is received and verified, subject to the published offer terms.</small>
                <button type="button" className="auth-text-button" onClick={() => setActive('Deposits')}>View deposit options</button>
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
                  <strong>{workspace.profile?.phone || 'Not configured'}</strong>
                </article>
                <article className="account-detail-card">
                  <span>ACCOUNT TIER</span>
                  <strong>{(workspace.profile?.account_tier || 'tier_1').replace('_', ' ').toUpperCase()}</strong>
                </article>
              </div>

              {profileMessage && <div className="auth-message" role="status">{profileMessage}</div>}
              <div className="settings-group">
                <div className="settings-group-heading"><span>PERSONAL DETAILS</span><h3>Update your profile</h3></div>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  setProfileBusy(true)
                  setProfileMessage('')
                  try {
                    await updateCustomerProfile({ userId: session.user.id, fullName: String(values.get('full_name')), phone: String(values.get('phone') || ''), countryCode: String(values.get('country_code') || '') })
                    setWorkspace(await loadCustomerWorkspace(session.user.id))
                    setProfileMessage('Your profile has been updated.')
                  } catch (error) { setProfileMessage(error.message || 'Your profile could not be updated.') }
                  finally { setProfileBusy(false) }
                }}>
                  <label>Full name<input name="full_name" required maxLength="120" defaultValue={workspace.profile?.full_name || displayName} /></label>
                  <label>Phone number<input name="phone" maxLength="40" defaultValue={workspace.profile?.phone || ''} placeholder="Phone number" /></label>
                  <label>Country code<input name="country_code" maxLength="3" defaultValue={workspace.profile?.country_code || ''} placeholder="NG" /></label>
                  <button className="support-submit-button" type="submit" disabled={profileBusy}>{profileBusy ? 'Saving...' : 'Save profile'}</button>
                </form>
              </div>
              <p className="stock-demo-note">Your email address is managed by secure sign-in settings. Profile changes are saved to your Nexora account.</p>

              </div>}

              {accountSection === 'verification' && <div className="me-details-section">
              <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
              <div className="tier-verification-panel" id="nexora-tier-panel">
                <div className="tier-heading"><div><span>ACCOUNT VERIFICATION</span><h3>Your account tier</h3></div><strong className={`tier-pill ${workspace.profile?.account_tier || 'tier_1'}`}>{(workspace.profile?.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</strong></div>
                <div className="tier-progress-track"><span className={`tier-progress-fill ${workspace.profile?.account_tier || 'tier_1'}`}></span></div>
                <div className="tier-steps"><span className={(workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 'current' : 'complete'}>Tier 1</span><span className={workspace.profile?.account_tier === 'tier_2' || workspace.profile?.account_tier === 'tier_3' ? 'complete' : ''}>Tier 2</span><span className={workspace.profile?.account_tier === 'tier_3' ? 'current' : ''}>Tier 3</span></div>
                <p>{workspace.profile?.account_tier === 'tier_3' ? 'Your identity verification has been approved.' : workspace.profile?.tier3_status === 'pending' ? 'Your documents have been submitted and are awaiting administrator review.' : workspace.profile?.tier3_status === 'rejected' ? 'Your Tier 3 verification was not approved. Review the note below and submit updated documents.' : workspace.profile?.account_tier === 'tier_2' ? 'Tier 2 reached. Submit identity and proof-of-address documents for Tier 3 review.' : 'Complete your personal details below to progress to Tier 2.'}</p>
                {workspace.profile?.tier3_review_note && <small className="tier-review-note">Review note: {workspace.profile.tier3_review_note}</small>}
              </div>
              <div className="settings-group">
                <div className="settings-group-heading"><span>TIER 2</span><h3>Personal verification details</h3></div>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  setTierBusy(true); setTierMessage('')
                  try {
                    await submitCustomerTierDetails({ userId: session.user.id, dateOfBirth: String(values.get('date_of_birth') || ''), residentialAddress: String(values.get('residential_address') || ''), identityFile: values.get('identity_document'), proofFile: values.get('proof_of_address') })
                    setWorkspace(await loadCustomerWorkspace(session.user.id))
                    setTierMessage('Your verification details have been submitted.')
                  } catch (error) { setTierMessage(error.message || 'Your verification details could not be saved.') }
                  finally { setTierBusy(false) }
                }}>
                  <label>Date of birth<input name="date_of_birth" type="date" max={new Date().toISOString().slice(0,10)} defaultValue={workspace.profile?.date_of_birth || ''} required /></label>
                  <label>Residential address<textarea name="residential_address" rows="2" maxLength="500" defaultValue={workspace.profile?.residential_address || ''} placeholder="House number, street, city, state and postal code" required /></label>
                  <div className="tier-upload-grid">
                    <label>Identity document (PDF, JPG or PNG)<input name="identity_document" type="file" accept=".pdf,image/jpeg,image/png"  /></label>
                    <label>Proof of address (PDF, JPG or PNG)<input name="proof_of_address" type="file" accept=".pdf,image/jpeg,image/png"  /></label>
                  </div>
                  <small className="stock-demo-note">Upload a government-issued ID and a recent proof of address. Maximum 10 MB each. Files are stored privately and are visible only to you and authorized administrators.</small>
                  {tierMessage && <div className="auth-message" role="status">{tierMessage}</div>}
                  <button className="support-submit-button" type="submit" disabled={tierBusy || workspace.profile?.tier3_status === 'pending' || workspace.profile?.tier3_status === 'verified'}>{tierBusy ? 'Submitting...' : workspace.profile?.tier3_status === 'pending' ? 'Awaiting review' : workspace.profile?.tier3_status === 'verified' ? 'Tier 3 verified' : 'Save Tier 2 details / submit documents'}</button>
                </form>
              </div>
              </div>}

              {accountSection === 'limits' && <div className="me-details-section">
                <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
                <span>ACCOUNT LIMITS</span>
                <h3>Limits by account tier</h3>
                <p>Your account tier determines the standard transaction limits available to your account.</p>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 1</span><h3>Basic account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(1000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(1000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 2</span><h3>Enhanced account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 3</span><h3>Fully verified account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(100000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(100000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <p className="stock-demo-note">These are the standard limits currently displayed for each tier. They are informational and are not yet enforced by live deposit or payout providers. Actual service limits may depend on verification, provider availability and applicable requirements.</p>
              </div>}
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
                    <strong>Authenticator app (TOTP)</strong>
                    <p>Protect your account with a rotating 6-digit code from Google Authenticator, Microsoft Authenticator, Authy or another compatible app.</p>
                    <div className="mfa-status">{mfaFactors.some(factor => factor.status === 'verified') ? 'AUTHENTICATOR ACTIVE' : 'NOT SET UP'}</div>
                  </div>
                  <button type="button" className="settings-toggle enabled" disabled={mfaBusy || mfaFactors.some(factor => factor.status === 'verified')} onClick={startAuthenticatorSetup}>
                    {mfaFactors.some(factor => factor.status === 'verified') ? 'ACTIVE' : mfaBusy ? 'PLEASE WAIT' : 'SET UP'}
                  </button>
                </div>
                {mfaQr && (
                  <div className="mfa-setup-panel">
                    <h4>1. Scan this QR code</h4>
                    <p>Open your authenticator app, add an account, then scan this code.</p>
                    <img className="mfa-qr" src={mfaQr} alt="Authenticator setup QR code" />
                    <details>
                      <summary>Can't scan? Enter setup key manually</summary>
                      <code className="mfa-secret">{mfaSecret}</code>
                    </details>
                    <form className="mfa-verify-form" onSubmit={verifyAuthenticatorSetup}>
                      <label>2. Enter the 6-digit code from your app<input inputMode="numeric" autoComplete="one-time-code" value={mfaCode} onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" minLength={6} maxLength={6} required /></label>
                      <button className="auth-submit" type="submit" disabled={mfaBusy || mfaCode.length !== 6}>{mfaBusy ? 'Verifying...' : 'Enable authenticator'}</button>
                    </form>
                  </div>
                )}
                {mfaMessage && <div className="auth-message" role="status">{mfaMessage}</div>}
                {mfaError && <div className="auth-message" role="alert">{mfaError}</div>}

                <div className="settings-option">
                  <div>
                    <strong>Password management</strong>
                    <p>Change your password while signed in. Use at least 8 characters.</p>
                  </div>
                  <span className="settings-status">AVAILABLE</span>
                </div>
                {passwordMessage && <div className="auth-message" role="status">{passwordMessage}</div>}
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setPasswordBusy(true)
                  setPasswordMessage('')
                  try {
                    await changeCustomerPassword(String(values.get('new_password')))
                    form.reset()
                    setPasswordMessage('Your password has been updated.')
                  } catch (error) { setPasswordMessage(error.message || 'Your password could not be updated.') }
                  finally { setPasswordBusy(false) }
                }}>
                  <label>New password<input name="new_password" type="password" minLength="8" autoComplete="new-password" required placeholder="At least 8 characters" /></label>
                  <button className="support-submit-button" type="submit" disabled={passwordBusy}>{passwordBusy ? 'Updating...' : 'Update password'}</button>
                </form>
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
                Authenticator setup is secured by Supabase Auth. Keep your authenticator app and setup key private. If you lose access to your authenticator, contact support before removing your factor.
              </p>
            </section>
          )}

          {active === 'Withdrawals' && (
            <section className="dash-panel inner-page">
              <span>ACCOUNT SERVICES</span>
              <h3>Withdrawals</h3>
              <p>Review withdrawal requests associated with your account.</p>
              {withdrawalMessage && <div className="auth-message" role="status">{withdrawalMessage}</div>}
              <div className="settings-group">
                <div className="settings-group-heading"><span>REQUEST A PAYOUT</span><h3>Submit withdrawal request</h3></div>
                <p>Requests are checked against your settled account balance and reviewed by the finance team.</p>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setWithdrawalBusy(true)
                  setWithdrawalMessage('')
                  try {
                    await submitWithdrawalRequest({
                      amount: Number(values.get('amount')),
                      currency: workspace.account?.account_currency || 'USD',
                      method: String(values.get('method')),
                      destination: JSON.stringify(Object.fromEntries([...values.entries()].filter(([key, value]) => !['amount', 'method'].includes(key) && String(value).trim()).map(([key, value]) => [key, String(value).trim()]))),
                    })
                    const updated = await loadCustomerWorkspace(session.user.id)
                    setWorkspace(updated)
                    setWithdrawalMessage('Your withdrawal request has been submitted for finance review.')
                    form.reset()
                  } catch (error) {
                    setWithdrawalMessage(error.message || 'Your withdrawal request could not be submitted.')
                  } finally {
                    setWithdrawalBusy(false)
                  }
                }}>
                  <label>Amount ({workspace.account?.account_currency || 'USD'})<input name="amount" type="number" min="0.01" step="0.01" required placeholder="Enter amount" /></label>
                  <label>Payout method<select name="method" value={selectedWithdrawalMethod} onChange={event => setSelectedWithdrawalMethod(event.target.value)} required>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="bep20">USDT (BEP20)</option>
                    <option value="solana">Solana (SOL)</option>
                    <option value="bitcoin">Bitcoin (BTC)</option>
                    <option value="zelle">Zelle</option>
                  </select></label>
                  {selectedWithdrawalMethod === 'bank_transfer' && <>
                    <label>Account holder name<input name="account_holder" autoComplete="name" required placeholder="Name on bank account" /></label>
                    <label>Bank name<input name="bank_name" required placeholder="Receiving bank" /></label>
                    <label>Country<input name="bank_country" required placeholder="Bank country" /></label>
                    <label>Account number / IBAN<input name="account_number" required placeholder="Account number or IBAN" /></label>
                    <label>SWIFT / BIC or routing code<input name="bank_code" placeholder="SWIFT, BIC or routing code (if applicable)" /></label>
                  </>}
                  {selectedWithdrawalMethod === 'credit_card' && <>
                    <label>Cardholder name<input name="cardholder_name" autoComplete="cc-name" required placeholder="Name on card" /></label>
                    <label>Card issuer / bank<input name="card_issuer" required placeholder="Card issuing bank" /></label>
                    <label>Card network<select name="card_network" defaultValue="" required><option value="" disabled>Select network</option><option>Visa</option><option>Mastercard</option><option>American Express</option><option>Discover</option><option>Other</option></select></label>
                    <label>Last 4 digits only<input name="card_last4" inputMode="numeric" pattern="[0-9]{4}" maxLength="4" required placeholder="1234" /></label>
                    <p className="stock-demo-note">Never enter the full card number, expiry date, CVV, PIN or OTP. Card payouts may require a supported provider or refund to the original card.</p>
                  </>}
                  {selectedWithdrawalMethod === 'bep20' && <>
                    <label>USDT BEP20 wallet address<input name="wallet_address" required placeholder="Paste your BNB Smart Chain (BEP20) address" /></label>
                    <label>Network confirmation<input value="BNB Smart Chain (BEP20)" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'solana' && <>
                    <label>Solana wallet address<input name="wallet_address" required placeholder="Paste your Solana (SOL) address" /></label>
                    <label>Network confirmation<input value="Solana network" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'bitcoin' && <>
                    <label>Bitcoin wallet address<input name="wallet_address" required placeholder="Paste your BTC receiving address" /></label>
                    <label>Asset / network confirmation<input value="Bitcoin (BTC) network" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'zelle' && <>
                    <label>Zelle registered email or US phone<input name="zelle_contact" required placeholder="Email address or US phone linked to Zelle" /></label>
                    <label>Recipient full name<input name="recipient_name" required placeholder="Name registered with Zelle" /></label>
                  </>}
                  <button className="support-submit-button" type="submit" disabled={withdrawalBusy || workspace.account?.account_status !== 'active'}>{withdrawalBusy ? 'Submitting...' : workspace.account?.account_status === 'active' ? 'Submit withdrawal request' : 'Account activation required'}</button>
                </form>
                <p className="stock-demo-note">Never enter your banking password, card PIN, OTP or wallet recovery phrase. Submitting a request does not mean a payout has been made.</p>
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>WITHDRAWAL HISTORY</span><h3>Your requests</h3></div></div>
                {(workspace.withdrawals || []).length ? (workspace.withdrawals || []).map(item => (
                  <div className="support-contact-item" key={item.id}>
                    <strong>{formatMoney(item.amount, item.currency)} · {item.status.replaceAll('_', ' ').toUpperCase()}</strong>
                    <p>{item.payout_method} · {new Date(item.created_at).toLocaleString()}</p>
                  </div>
                )) : <div className="empty-activity">You have no withdrawal requests yet.</div>}
              </div>
              <p className="stock-demo-note">Withdrawal processing will be enabled after a verified payment and settlement provider is connected. No payout can be made from this page yet.</p>
            </section>
          )}

          {active === 'Notifications' && (
            <section className="dash-panel inner-page">
              <span>YOUR UPDATES</span>
              <h3>Notifications</h3>
              <p>Account alerts and Nexora announcements.</p>
              {[...(workspace.notifications || []).map(item => ({ ...item, kind: 'notification' })), ...(workspace.announcements || []).map(item => ({ ...item, kind: 'announcement' }))].sort((a,b) => new Date(b.created_at || b.published_at) - new Date(a.created_at || a.published_at)).map(item => (
                <article className="support-contact-item" key={item.id}>
                  <strong>{item.title}</strong>
                  <p>{item.body}</p>
                  <small>{new Date(item.created_at || item.published_at).toLocaleString()}</small>
                  {item.kind === 'notification' && <button type="button" className="auth-text-button" disabled={Boolean(item.read_at)} onClick={async () => {
                    try {
                      await markNotificationRead(item.id)
                      setWorkspace(await loadCustomerWorkspace(session.user.id))
                    } catch (error) { setWorkspaceError(error.message || 'Could not update notification.') }
                  }}>{item.read_at ? 'Read' : 'Mark as read'}</button>}
                </article>
              ))}
              {!(workspace.notifications || []).length && !(workspace.announcements || []).length && <div className="empty-activity">You're all caught up. New account updates will appear here.</div>}
            </section>
          )}

          {active === 'Staff Workspace' && (workspace.roles || []).length > 0 && (
            <section className="dash-panel inner-page staff-workspace">
              <span>RESTRICTED STAFF AREA</span>
              <h3>Staff workspace</h3>
              <p>Secure operations for the permissions assigned to your account.</p>
              {staffLoading && <div className="auth-message" role="status">Loading authorized staff records...</div>}
              {staffError && <div className="auth-message" role="alert">{staffError}</div>}
              {staffActionMessage && <div className="auth-message" role="status">{staffActionMessage}</div>}
              <div className="dash-stats">
                <article className="dash-stat"><span>CUSTOMER PROFILES</span><h2>{(staffWorkspace.customers || []).length}</h2><small>Latest 100 profiles</small></article>
                <article className="dash-stat"><span>ACCOUNT RECORDS</span><h2>{(staffWorkspace.accounts || []).length}</h2><small>Latest 100 accounts</small></article>
                {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <article className="dash-stat"><span>WITHDRAWAL REQUESTS</span><h2>{(staffWorkspace.withdrawals || []).length}</h2><small>Latest 100 requests</small></article>}
              </div>

              {(workspace.roles || []).some(role => ['admin','manager'].includes(role)) && <>
                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>MARKET CATALOGUE</span><h3>Add a market instrument</h3></div>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => saveMarketInstrument({
                      symbol: String(values.get('symbol')), name: String(values.get('name')),
                      asset_type: String(values.get('asset_type')), exchange: String(values.get('exchange')),
                      currency: String(values.get('currency')), country_code: String(values.get('country_code')),
                      sector: String(values.get('sector')), description: String(values.get('description')),
                      is_active: values.get('is_active') === 'on',
                    }), 'Market instrument saved.')
                    form.reset()
                  }}>
                    <div className="staff-form-columns">
                      <label>Ticker symbol<input name="symbol" required maxLength="24" placeholder="AAPL" /></label>
                      <label>Instrument name<input name="name" required maxLength="160" placeholder="Apple Inc." /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Asset type<select name="asset_type" defaultValue="equity"><option value="equity">Equity</option><option value="etf">ETF</option><option value="bond">Bond</option><option value="fund">Fund</option><option value="crypto">Crypto</option><option value="index">Index</option><option value="commodity">Commodity</option></select></label>
                      <label>Exchange<input name="exchange" maxLength="80" placeholder="NASDAQ" /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Currency<select name="currency" defaultValue="USD"><option>USD</option><option>NGN</option><option>GBP</option><option>EUR</option></select></label>
                      <label>Country code<input name="country_code" maxLength="3" placeholder="US" /></label>
                    </div>
                    <label>Sector<input name="sector" maxLength="100" placeholder="Technology" /></label>
                    <label>Description<textarea name="description" rows="2" maxLength="2000" /></label>
                    <label className="staff-checkbox-label"><input name="is_active" type="checkbox" defaultChecked /> Active in customer catalogue</label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Save market instrument'}</button>
                  </form>
                  {staffWorkspace.marketInstruments?.map(instrument => <article className="support-contact-item" key={instrument.id}>
                    <strong>{instrument.symbol} · {instrument.name}</strong>
                    <p>{instrument.exchange || 'Exchange not set'} · {instrument.currency} · {instrument.is_active ? 'Active' : 'Hidden'}</p>
                    <button type="button" className="auth-text-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => saveMarketInstrument({ ...instrument, is_active: !instrument.is_active }), instrument.is_active ? 'Instrument hidden from customers.' : 'Instrument activated.')}>{instrument.is_active ? 'Hide instrument' : 'Activate instrument'}</button>
                  </article>)}
                </div>


                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>PRODUCT CATALOGUE</span><h3>Create an investment product</h3></div>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => saveInvestmentProduct({
                      name: String(values.get('name')), category: String(values.get('category')),
                      description: String(values.get('description')), currency: String(values.get('currency')),
                      minimum_amount: Number(values.get('minimum_amount')), risk_level: String(values.get('risk_level')),
                      term_label: String(values.get('term_label')), is_published: values.get('is_published') === 'on',
                    }), 'Investment product saved.')
                    form.reset()
                  }}>
                    <label>Product name<input name="name" required maxLength="120" placeholder="Global Equity Fund" /></label>
                    <label>Category<input name="category" required maxLength="80" placeholder="Equities" /></label>
                    <label>Description<textarea name="description" rows="3" maxLength="4000" placeholder="Explain the product, its risks and terms." /></label>
                    <div className="staff-form-columns">
                      <label>Currency<select name="currency" defaultValue="USD"><option>USD</option><option>NGN</option><option>GBP</option><option>EUR</option></select></label>
                      <label>Minimum amount<input name="minimum_amount" type="number" min="0" step="0.01" defaultValue="0" required /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Risk level<select name="risk_level" defaultValue="moderate"><option value="low">Low</option><option value="moderate">Moderate</option><option value="high">High</option><option value="very_high">Very high</option></select></label>
                      <label>Term label<input name="term_label" maxLength="120" placeholder="Open-ended" /></label>
                    </div>
                    <label className="staff-checkbox-label"><input name="is_published" type="checkbox" /> Publish to customers</label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Save investment product'}</button>
                  </form>
                  <div className="staff-record-list">
                    {staffWorkspace.products?.map(product => <article className="support-contact-item" key={product.id}>
                      <strong>{product.name} · {product.is_published ? 'PUBLISHED' : 'DRAFT'}</strong>
                      <p>{product.category} · Minimum {formatMoney(product.minimum_amount,product.currency)} · {product.risk_level || 'Risk not set'}</p>
                      <button className="auth-text-button" type="button" disabled={staffActionBusy} onClick={() => runStaffAction(() => saveInvestmentProduct({ ...product, is_published: !product.is_published }), product.is_published ? 'Product unpublished.' : 'Product published.')}>{product.is_published ? 'Unpublish' : 'Publish'}</button>
                    </article>)}
                  </div>
                </div>


                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>ADMINISTRATION</span><h3>Staff role management</h3></div>
                  <p>Grant or remove staff permissions. Only administrators can change roles.</p>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => setStaffRole(String(values.get('user_id')), String(values.get('role')), values.get('action') === 'grant'), 'Staff permissions updated.')
                    event.currentTarget.reset()
                  }}>
                    <label>Account
                      <select name="user_id" required defaultValue=""><option value="" disabled>Select a user</option>{(staffWorkspace.staffUsers || []).map(user => <option key={user.user_id} value={user.user_id}>{user.email || user.full_name || user.user_id}</option>)}</select>
                    </label>
                    <label>Role
                      <select name="role" defaultValue="manager"><option value="manager">Manager</option><option value="cashier">Cashier</option><option value="password_support">Password support</option><option value="admin">Administrator</option></select>
                    </label>
                    <label>Action
                      <select name="action" defaultValue="grant"><option value="grant">Grant role</option><option value="revoke">Remove role</option></select>
                    </label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy || !(staffWorkspace.staffUsers || []).length}>{staffActionBusy ? 'Saving...' : 'Save staff access'}</button>
                  </form>
                  <div className="staff-record-list">
                    {(staffWorkspace.staffUsers || []).filter(user => user.roles?.length).map(user => <article className="support-contact-item" key={user.user_id}>
                      <strong>{user.email || user.full_name || 'Nexora user'}</strong>
                      <p>{user.roles.join(' · ')}</p>
                    </article>)}
                  </div>
                </div>

                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>COMMUNICATIONS</span><h3>Publish an announcement</h3></div>
                  <p>Publishing sends an in-app notification to every registered account.</p>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => publishAnnouncement(String(values.get('title')), String(values.get('body'))), 'Announcement published and notifications created.')
                    form.reset()
                  }}>
                    <label>Announcement title<input name="title" maxLength="160" required placeholder="Platform update" /></label>
                    <label>Message<textarea name="body" rows="4" maxLength="4000" required placeholder="Write the update for customers..." /></label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Publishing...' : 'Publish announcement'}</button>
                  </form>
                </div>
              </>}

              {(workspace.roles || []).some(role => ['admin','manager'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>ACCOUNT OPERATIONS</span><h3>Customer account status</h3></div>
                <form className="staff-action-form" onSubmit={event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  runStaffAction(() => setCustomerAccountStatus(String(values.get('user_id')), String(values.get('status'))), 'Customer account status updated.')
                  event.currentTarget.reset()
                }}>
                  <label>Customer<select name="user_id" required defaultValue=""><option value="" disabled>Select a customer</option>{(staffWorkspace.accounts || []).map(account => <option key={account.user_id} value={account.user_id}>{account.account_reference || account.user_id.slice(0,8)} · {account.account_status}</option>)}</select></label>
                  <label>New status<select name="status" defaultValue="active"><option value="pending">Pending</option><option value="active">Active</option><option value="restricted">Restricted</option><option value="closed">Closed</option></select></label>
                  <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Update account status'}</button>
                </form>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>INVESTMENT OPERATIONS</span><h3>Investment order review</h3></div>
                {staffWorkspace.orders?.map(order => <article className="staff-record" key={order.id}>
                  <div><strong>{order.investment_products?.name || 'Investment order'} · {order.status.replaceAll('_',' ').toUpperCase()}</strong><p>{formatMoney(order.amount,order.currency)} · Customer {order.user_id.slice(0,8)}</p><small>{new Date(order.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => reviewInvestmentOrder(order.id,String(values.get('status')),String(values.get('note'))),'Investment order review saved and customer notified.')
                  }}>
                    <select name="status" defaultValue={order.status === 'submitted' ? 'under_review' : order.status}><option value="under_review">Under review</option><option value="approved">Approve request</option><option value="rejected">Reject request</option></select>
                    <input name="note" maxLength="1000" placeholder="Internal note" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Save review</button>
                  </form>
                </article>)}
                {!staffWorkspace.orders?.length && <p className="settings-privacy-note">No investment orders recorded.</p>}
                <p className="stock-demo-note">Approval is not trade execution. Executed status is reserved for a verified trading integration.</p>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>FINANCE OPERATIONS</span><h3>Withdrawal review queue</h3></div>
                {(staffWorkspace.withdrawals || []).map(item => <article className="staff-record" key={item.id}>
                  <div><strong>{formatMoney(item.amount, item.currency)} · {item.status.replaceAll('_',' ').toUpperCase()}</strong><p>Customer {item.user_id.slice(0,8)} · {item.payout_method}</p><p>Destination: {item.payout_details?.destination || 'Not provided'}</p><small>{new Date(item.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => reviewWithdrawal(item.id, String(values.get('status')), String(values.get('note'))), 'Withdrawal review saved. The customer has been notified.')
                  }}>
                    <select name="status" defaultValue={item.status === 'submitted' ? 'under_review' : item.status}><option value="under_review">Under review</option><option value="approved">Approve request</option><option value="rejected">Reject request</option><option value="processing">Processing</option></select>
                    <input name="note" placeholder="Optional staff note" maxLength="1000" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Save review</button>
                  </form>
                </article>)}
                {!(staffWorkspace.withdrawals || []).length && <p className="settings-privacy-note">No withdrawal requests recorded.</p>}
                <p className="stock-demo-note">Staff can review requests but cannot mark them paid. Final payout confirmation must come from a verified payment provider.</p>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','password_support'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>CUSTOMER CARE</span><h3>Support ticket queue</h3></div>
                {(staffWorkspace.tickets || []).map(ticket => <article className="staff-record" key={ticket.id}>
                  <div><strong>{ticket.subject} · {ticket.status.replaceAll('_',' ').toUpperCase()}</strong><p>{ticket.message}</p><small>Customer {ticket.user_id.slice(0,8)} · {new Date(ticket.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => updateSupportTicket(ticket.id, String(values.get('status')), String(values.get('note'))), 'Support ticket updated and customer notified.')
                  }}>
                    <select name="status" defaultValue={ticket.status}><option value="open">Open</option><option value="in_progress">In progress</option><option value="waiting_customer">Waiting for customer</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select>
                    <input name="note" placeholder="Internal note (not sent)" maxLength="1000" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Update ticket</button>
                  </form>
                </article>)}
                {!(staffWorkspace.tickets || []).length && <p className="settings-privacy-note">No support tickets recorded.</p>}
              </div>}

              <div className="settings-group">
                <div className="settings-group-heading"><span>CUSTOMER DIRECTORY</span><h3>Recent customer accounts</h3></div>
                {(staffWorkspace.customers || []).map(customer => {
                  const account = staffWorkspace.accounts.find(item => item.user_id === customer.user_id)
                  return <article className="support-contact-item" key={customer.user_id}>
                    <strong>{customer.full_name || 'Nexora customer'}</strong>
                    <p>{account?.account_reference || 'Account reference pending'} · {account?.account_status || 'Status pending'} · {(customer.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</p>
                    <small>{customer.phone || 'No phone provided'} · Joined {new Date(customer.created_at).toLocaleDateString()}</small>
                    {(staffWorkspace.contacts || []).find(contact => contact.user_id === customer.user_id)?.email && <p>{staffWorkspace.contacts.find(contact => contact.user_id === customer.user_id).email}</p>}
                    {(workspace.roles || []).includes('password_support') && (staffWorkspace.contacts || []).find(contact => contact.user_id === customer.user_id)?.email && <button type="button" className="auth-text-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => sendPasswordResetLink(staffWorkspace.contacts.find(contact => contact.user_id === customer.user_id).email), 'Secure password reset email sent.')}>Send password reset link</button>}
                    
                    {(workspace.roles || []).includes('admin') && customer.tier3_status === 'pending' && <div className="tier-admin-review">
                      <strong>Tier 3 verification pending</strong>
                      <div className="tier-document-links">
                        {customer.identity_document_url && <a href={customer.identity_document_url} target="_blank" rel="noreferrer">View identity document</a>}
                        {customer.proof_of_address_url && <a href={customer.proof_of_address_url} target="_blank" rel="noreferrer">View proof of address</a>}
                      </div>
                      <button type="button" className="support-submit-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => reviewCustomerTier3(customer.user_id, true, ''), 'Tier 3 verification approved.')}>Approve Tier 3</button>
                      <form className="staff-action-form" onSubmit={event => { event.preventDefault(); const note = String(new FormData(event.currentTarget).get('note') || ''); runStaffAction(() => reviewCustomerTier3(customer.user_id, false, note), 'Tier 3 verification declined.'); event.currentTarget.reset() }}>
                        <label>Decline note<input name="note" maxLength="500" placeholder="Reason for declining (required)" required /></label>
                        <button type="submit" className="auth-text-button" disabled={staffActionBusy}>Decline documents</button>
                      </form>
                    </div>}

                    {(workspace.roles || []).includes('admin') && account && <form className="staff-action-form" onSubmit={event => {
                      event.preventDefault()
                      const values = new FormData(event.currentTarget)
                      const amount = Number(values.get('amount'))
                      const description = String(values.get('description') || '')
                      runStaffAction(() => creditCustomerAccount(customer.user_id, amount, description), 'Customer account credited successfully.')
                      event.currentTarget.reset()
                    }}>
                      <label>Credit amount ({account.account_currency})<input name="amount" type="number" min="0.01" max="1000000000" step="0.01" required placeholder="Enter amount" /></label>
                      <label>Credit description<input name="description" maxLength="250" placeholder="Reason for credit (optional)" /></label>
                      <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Processing...' : 'Credit account'}</button>
                    </form>}
                  </article>
                })}
                {!(staffWorkspace.customers || []).length && <p className="settings-privacy-note">No customer profiles are available to this staff account.</p>}
              </div>
              <p className="stock-demo-note">Administrative changes are recorded in the audit log. Password support staff can direct customers to secure password reset; staff never see customer passwords.</p>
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
                    <p>Open My Portfolio from your dashboard to view your portfolio summary.</p>
                  </details>
                  <details className="support-faq">
                    <summary>Are the displayed balances real?</summary>
                    <p>Not yet. Account services are still being configured. The website does not currently hold funds or execute investments.</p>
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

              <div className="settings-group">
                <div className="settings-group-heading"><span>YOUR REQUESTS</span><h3>Support history</h3></div>
                {(workspace.tickets || []).length ? (workspace.tickets || []).map(ticket => (
                  <article className="support-contact-item" key={ticket.id}>
                    <strong>{ticket.subject} · {ticket.status.replaceAll('_', ' ').toUpperCase()}</strong>
                    <p>{ticket.message}</p>
                  </article>
                )) : <p className="settings-privacy-note">Your support requests will appear here after submission.</p>}
              </div>

              <div className="settings-group support-form-card">
                <div className="settings-group-heading">
                  <span>SEND AN ENQUIRY</span>
                  <h3>Contact support</h3>
                </div>
                <form onSubmit={async (event) => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setSupportBusy(true)
                  setSupportMessage('')
                  try {
                    await submitSupportTicket({
                      userId: session.user.id,
                      subject: String(values.get('subject') || ''),
                      message: String(values.get('message') || ''),
                    })
                    form.reset()
                    setSupportMessage('Your support request has been submitted.')
                  } catch (error) {
                    setSupportMessage(error.message || 'Your request could not be submitted.')
                  } finally {
                    setSupportBusy(false)
                  }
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
                    <input type="text" name="subject" placeholder="What do you need help with?" required />
                  </label>
                  <label className="support-message-label">
                    Message
                    <textarea name="message" rows="5" placeholder="Describe your enquiry..." required />
                  </label>
                  <button type="submit" className="support-submit-button" disabled={supportBusy}>{supportBusy ? "Submitting..." : "Submit enquiry"}</button>
                </form>
                {supportMessage && <p className="auth-message" role="status">{supportMessage}</p>}
                <p className="stock-demo-note">Your support request is stored securely in your Nexora account.</p>
              </div>
            </section>
          )}

          <footer className="dash-footer">
            © 2026 Nexora Capital & Investments · Investment involves risk.
          </footer>
        </main>
        <nav className="mobile-bottom-nav" aria-label="Main account navigation">
          <button className={active === 'Overview' ? 'active' : ''} onClick={() => setActive('Overview')}><span>⌂</span><small>Home</small></button>
          <button className={active === 'My Portfolio' ? 'active' : ''} onClick={() => setActive('My Portfolio')}><span>◈</span><small>Wealth</small></button>
          <button className={active === 'Stock Markets' ? 'active' : ''} onClick={() => setActive('Stock Markets')}><span>⌁</span><small>Markets</small></button>
          <button className={active === 'Transactions' ? 'active' : ''} onClick={() => setActive('Transactions')}><span>↔</span><small>Activity</small></button>
          <button className={active === 'My Account' ? 'active' : ''} onClick={() => setActive('My Account')}><span>◎</span><small>Me</small></button>
        </nav>
      </div>
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a className="brand" href="#home" onClick={() => setMobileMenu(false)} aria-label="Nexora Capital home">
          <span className="brand-icon">N</span>
          <span>NEXORA<small>CAPITAL & INVESTMENTS</small></span>
        </a>
        <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation menu" aria-expanded={mobileMenu}>☰</button>
        <div className={`nav-links ${mobileMenu ? "mobile-open" : ""}`}>
          <a href="#home" onClick={() => setMobileMenu(false)}>Home</a>
          <a href="#about" onClick={() => setMobileMenu(false)}>About</a>
          <a href="#markets" onClick={() => setMobileMenu(false)}>Markets</a>
          <a href="#services" onClick={() => setMobileMenu(false)}>Services</a>
          <a href="#register" onClick={() => setMobileMenu(false)}>Contact</a>
        </div>
        <div className="nav-actions">
          <button className="login" onClick={() => { setMobileMenu(false); openAuth('login') }}>Client Login</button>
          <button className="nav-button" onClick={() => { setMobileMenu(false); openAuth('signup') }}>Open an Account</button>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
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

        <section className="stats" id="about">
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
 },
    { flag: '🇨🇭', country: 'Switzerland', code: 'CHF', symbol: 'CHF' },
    { flag: '🇧🇷', country: 'Brazil', code: 'BRL', symbol: 'R
  const [page, setPage] = useState('home')
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(false)
  const [authInitializing, setAuthInitializing] = useState(true)
  const [authMode, setAuthMode] = useState('login')
  const [authName, setAuthName] = useState('')
  const [authPhone, setAuthPhone] = useState('')
  const [authCountry, setAuthCountry] = useState(detectSignupCountry)
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [authOtp, setAuthOtp] = useState('')
  const [active, setActiveState] = useState(() => {
    try { return localStorage.getItem('nexora_customer_active_page') || 'Overview' } catch { return 'Overview' }
  })
  const [activeHistory, setActiveHistory] = useState([])
  const setActive = (next) => {
    setActiveHistory(previous => active === next ? previous : [...previous.slice(-19), active])
    setActiveState(next)
  }
  const goBack = () => {
    setActiveHistory(previous => {
      const next = previous[previous.length - 1] || 'Overview'
      setActiveState(next)
      return previous.slice(0, -1)
    })
  }
  const [accountSection, setAccountSection] = useState('menu')
  const [selectedCategory, setSelectedCategory] = useState('technology')
  const [mfaFactors, setMfaFactors] = useState([])
  const [mfaFactorId, setMfaFactorId] = useState('')
  const [mfaChallengeId, setMfaChallengeId] = useState('')
  const [mfaCode, setMfaCode] = useState('')
  const [mfaQr, setMfaQr] = useState('')
  const [mfaSecret, setMfaSecret] = useState('')
  const [mfaBusy, setMfaBusy] = useState(false)
  const [mfaMessage, setMfaMessage] = useState('')
  const [mfaError, setMfaError] = useState('')
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [activityNotifications, setActivityNotifications] = useState(true)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [workspace, setWorkspace] = useState({ profile: null, account: null, positions: [], transactions: [], withdrawals: [], tickets: [], notifications: [], announcements: [], roles: [], products: [], orders: [] })
  const [workspaceLoading, setWorkspaceLoading] = useState(false)
  const [workspaceError, setWorkspaceError] = useState('')
  const [supportBusy, setSupportBusy] = useState(false)
  const [supportMessage, setSupportMessage] = useState('')
  const [staffWorkspace, setStaffWorkspace] = useState({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [] })
  const [staffLoading, setStaffLoading] = useState(false)
  const [staffError, setStaffError] = useState('')
  const [staffActionBusy, setStaffActionBusy] = useState(false)
  const [staffActionMessage, setStaffActionMessage] = useState('')
  const [orderBusy, setOrderBusy] = useState(false)
  const [orderMessage, setOrderMessage] = useState('')
  const [withdrawalBusy, setWithdrawalBusy] = useState(false)
  const [withdrawalMessage, setWithdrawalMessage] = useState('')
  const [selectedWithdrawalMethod, setSelectedWithdrawalMethod] = useState('bank_transfer')
  const [selectedDepositMethod, setSelectedDepositMethod] = useState('')
  const [balanceVisible, setBalanceVisible] = useState(false)
  const [profileBusy, setProfileBusy] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoMessage, setPhotoMessage] = useState('')
  const [tierMessage, setTierMessage] = useState('')
  const [tierBusy, setTierBusy] = useState(false)
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')

  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (mounted) {
        setSession(session)
        setAuthInitializing(false)
        if (session) await continueAfterLogin(session)
      }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      if (event === 'PASSWORD_RECOVERY') { setAuthMode('update'); setAuthMessage('Choose a new password for your account.'); setPage('auth') }
      else if (event === 'SIGNED_OUT') { setPage('home'); setMfaCode(''); setMfaChallengeId('') }
    })
    return () => { mounted = false; subscription.unsubscribe() }
  }, [])

  const resendSignupCode = async () => {
    setAuthLoading(true)
    setAuthMessage('')
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email: authEmail.trim() })
      if (error) throw error
      setAuthMessage('A new verification code has been sent. Check your inbox.')
    } catch (error) {
      setAuthMessage(error.message || 'A new code could not be sent. Please wait and try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  const openAuth = (mode) => {
    setAuthMode(mode)
    setAuthOtp('')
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

  const continueAfterLogin = async (activeSession) => {
    try {
      const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      if (error) throw error
      if (data.nextLevel === 'aal2' && data.currentLevel !== 'aal2') {
        const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors()
        if (factorsError) throw factorsError
        const factor = factors.totp.find(item => item.status === 'verified')
        if (!factor) throw new Error('An authenticator is required, but no verified factor was found.')
        const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: factor.id })
        if (challengeError) throw challengeError
        setMfaFactorId(factor.id)
        setMfaChallengeId(challenge.id)
        setMfaCode('')
        setMfaError('')
        setPage('mfa')
      } else {
        setPage('dashboard')
      }
    } catch (error) {
      setMfaError(error.message || 'Could not check authenticator status.')
      setPage('mfa')
    }
  }

  const submitMfaChallenge = async (event) => {
    event.preventDefault()
    if (!mfaFactorId || !mfaChallengeId || !mfaCode.trim()) return
    setMfaBusy(true)
    setMfaError('')
    try {
      const { error } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: mfaChallengeId,
        code: mfaCode.trim(),
      })
      if (error) throw error
      setMfaCode('')
      setMfaChallengeId('')
      setMfaError('')
      setPage('dashboard')
      setActive('Overview')
    } catch (error) {
      setMfaError(error.message || 'The authenticator code was not accepted.')
    } finally {
      setMfaBusy(false)
    }
  }

  const loadMfaFactors = async () => {
    const { data, error } = await supabase.auth.mfa.listFactors()
    if (error) throw error
    const factors = data.totp || []
    setMfaFactors(factors)
    return factors
  }

  const startAuthenticatorSetup = async () => {
    setMfaBusy(true)
    setMfaMessage('')
    setMfaError('')
    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'Nexora Authenticator',
      })
      if (error) throw error
      setMfaFactorId(data.id)
      setMfaQr(data.totp.qr_code)
      setMfaSecret(data.totp.secret)
      setMfaMessage('Scan the QR code with your authenticator app, then enter its current 6-digit code below.')
    } catch (error) {
      setMfaError(error.message || 'Could not start authenticator setup.')
    } finally {
      setMfaBusy(false)
    }
  }

  const verifyAuthenticatorSetup = async (event) => {
    event.preventDefault()
    if (!mfaFactorId || !mfaCode.trim()) return
    setMfaBusy(true)
    setMfaError('')
    try {
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: mfaFactorId })
      if (challengeError) throw challengeError
      const { error } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challenge.id,
        code: mfaCode.trim(),
      })
      if (error) throw error
      setMfaQr('')
      setMfaSecret('')
      setMfaCode('')
      setMfaFactorId('')
      setMfaMessage('Authenticator enabled successfully. You will need a code from your authenticator app when signing in.')
      await loadMfaFactors()
    } catch (error) {
      setMfaError(error.message || 'The code could not be verified. Try the latest code from your app.')
    } finally {
      setMfaBusy(false)
    }
  }

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    setAuthLoading(true)
    setAuthMessage('')
    try {
      if (authMode === 'verify') {
        const { data, error } = await supabase.auth.verifyOtp({ email: authEmail.trim(), token: authOtp.trim(), type: 'email' })
        if (error) throw error
        setAuthOtp('')
        setSession(data.session)
        await continueAfterLogin(data.session)
      } else if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: {
            data: { full_name: authName.trim(), phone: `${signupCountries.find(country => country.code === authCountry)?.dial || ''}${authPhone.replace(/\D/g, '').replace(/^0+/, '')}`, country_code: authCountry },
            emailRedirectTo: window.location.origin + import.meta.env.BASE_URL,
          },
        })
        if (error) throw error
        if (data.session) { setSession(data.session); await continueAfterLogin(data.session) }
        else { setAuthMode('verify'); setAuthMessage('We sent a 6-digit verification code to your email. Enter it below to activate your account.') }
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
        await continueAfterLogin(data.session)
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
    setActiveState('Overview')
    setActiveHistory([])
    try { localStorage.removeItem('nexora_customer_active_page') } catch {}
    window.scrollTo(0, 0)
  }

  const displayName = session?.user?.user_metadata?.full_name || session?.user?.email?.split('@')[0] || 'Nexora Member'
  const nameParts = displayName.trim().split(/\s+/).filter(Boolean)
  const initials = nameParts.map(part => part[0]).join('').slice(0, 2).toUpperCase()
  const profileAvatarUrl = workspace.profile?.avatar_path ? supabase.storage.from('profile-photos').getPublicUrl(workspace.profile.avatar_path).data.publicUrl : ''
  const completedTotal = (types) => (workspace.transactions || []).filter(item => types.includes(item.transaction_type) && item.status === 'completed').reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const accountCurrency = workspace.account?.account_currency || 'USD'

  useEffect(() => {
    if (session?.user?.id && page === 'dashboard') {
      try { localStorage.setItem('nexora_customer_active_page', active) } catch {}
    }
  }, [active, session?.user?.id, page])

  useEffect(() => {
    if (active !== 'My Account') setAccountSection('menu')
  }, [active])

  useEffect(() => {
    if (active === 'Settings' && session) {
      loadMfaFactors().catch(error => setMfaError(error.message || 'Could not load authenticator status.'))
    }
  }, [active, session])

  useEffect(() => {
    if (!session?.user?.id) {
      setWorkspace({ profile: null, account: null, positions: [], transactions: [], withdrawals: [], tickets: [], notifications: [], announcements: [], roles: [] })
      return
    }
    let activeRequest = true
    setWorkspaceLoading(true)
    setWorkspaceError('')
    loadCustomerWorkspace(session.user.id)
      .then(data => { if (activeRequest) setWorkspace(data) })
      .catch(error => { if (activeRequest) setWorkspaceError(error.message || 'Could not load your account information.') })
      .finally(() => { if (activeRequest) setWorkspaceLoading(false) })
    return () => { activeRequest = false }
  }, [session?.user?.id, active])

  useEffect(() => {
    const staffRoles = (workspace.roles || []).filter(role => ['admin', 'manager', 'cashier', 'password_support'].includes(role))
    if (!session?.user?.id || !staffRoles.length) {
      setStaffWorkspace({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [] })
      return
    }
    let activeRequest = true
    setStaffLoading(true)
    setStaffError('')
    loadStaffWorkspace(staffRoles)
      .then(data => { if (activeRequest) setStaffWorkspace(data) })
      .catch(error => { if (activeRequest) setStaffError(error.message || 'Staff records could not be loaded.') })
      .finally(() => { if (activeRequest) setStaffLoading(false) })
    return () => { activeRequest = false }
  }, [session?.user?.id, (workspace.roles || []).join('|')])

  const refreshStaffWorkspace = async () => {
    const refreshed = await loadCustomerWorkspace(session.user.id)
    setWorkspace(refreshed)
    if ((refreshed.roles || []).length) setStaffWorkspace(await loadStaffWorkspace(refreshed.roles))
    else setStaffWorkspace({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [], products: [], orders: [], contacts: [], marketInstruments: [] })
  }

  const runStaffAction = async (action, message) => {
    setStaffActionBusy(true)
    setStaffActionMessage('')
    setStaffError('')
    try {
      await action()
      await refreshStaffWorkspace()
      setStaffActionMessage(message)
    } catch (error) {
      setStaffActionMessage(error.message || 'The staff action could not be completed.')
    } finally {
      setStaffActionBusy(false)
    }
  }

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
          <h1>{authMode === 'signup' ? 'Create your account.' : authMode === 'verify' ? 'Verify your email.' : authMode === 'reset' ? 'Reset your password.' : authMode === 'update' ? 'Choose a new password.' : 'Welcome back.'}</h1>
          <p className="auth-intro">{authMode === 'signup' ? 'Register with your email to access your Nexora customer portal.' : authMode === 'verify' ? `Enter the 6-digit code sent to ${authEmail}.` : authMode === 'reset' ? 'Enter your email address and we will send a password reset link.' : authMode === 'update' ? 'Create a new password to secure your account.' : 'Sign in securely to continue to your customer portal.'}</p>
          <form className="auth-form" onSubmit={handleAuthSubmit}>
            {authMode === 'signup' && <label>Full name<input type="text" autoComplete="name" value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Your full name" required /></label>}\n            {authMode === 'signup' && <><label>Country<select value={authCountry} onChange={(event) => setAuthCountry(event.target.value)} required><option value="" disabled>Select your country</option>{signupCountries.map(country => <option key={country.code} value={country.code}>{country.name} ({country.dial})</option>)}</select></label><label>Phone number<input type="tel" autoComplete="tel-national" inputMode="tel" value={authPhone} onChange={(event) => setAuthPhone(event.target.value.replace(/[^0-9 ]/g, '').slice(0, 18))} placeholder="Enter your phone number" required /></label></>}
            {authMode !== 'update' && <label>Email address<input type="email" autoComplete="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="you@example.com" required disabled={authMode === 'verify'} /></label>}
            {authMode === 'verify' && <label>Email verification code<input type="text" inputMode="numeric" autoComplete="one-time-code" value={authOtp} onChange={(event) => setAuthOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Enter 6-digit code" minLength={6} maxLength={6} pattern="[0-9]{6}" required /></label>}
            {authMode !== 'reset' && authMode !== 'verify' && <label>Password<input type="password" autoComplete={authMode === 'signup' || authMode === 'update' ? 'new-password' : 'current-password'} value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} placeholder="At least 8 characters" minLength={8} required /></label>}
            {authMode === 'login' && <button type="button" className="auth-text-button" onClick={() => openAuth('reset')}>Forgot password?</button>}
            {authMessage && <div className="auth-message" role="status">{authMessage}</div>}
            <button className="auth-submit" type="submit" disabled={authLoading}>{authLoading ? 'Please wait...' : authMode === 'signup' ? 'Create account' : authMode === 'verify' ? 'Verify email' : authMode === 'reset' ? 'Send reset link' : authMode === 'update' ? 'Update password' : 'Log in securely'}</button>
            {authMode === 'verify' && <button type="button" className="auth-text-button" onClick={resendSignupCode} disabled={authLoading}>Resend verification code</button>}
          </form>
          <div className="auth-switch">{authMode === 'signup' ? <>Already registered? <button onClick={() => openAuth('login')}>Log in</button></> : authMode === 'verify' ? <>Entered the wrong email? <button onClick={() => openAuth('signup')}>Go back</button></> : authMode === 'reset' ? <>Remembered your password? <button onClick={() => openAuth('login')}>Back to login</button></> : authMode === 'update' ? <>Password reset? <button onClick={goDashboard}>Return to account</button></> : <>New to Nexora? <button onClick={() => openAuth('signup')}>Create an account</button></>}</div>
          <button className="auth-back" onClick={goHome}>← Back to website</button>
          <p className="auth-disclaimer">Nexora is currently being configured. Deposits, withdrawals and investment services are not connected yet.</p>
        </div>
      </div>
    )
  }

  if (page === 'mfa') {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <a className="brand auth-brand" href="#home" onClick={(event) => { event.preventDefault(); goHome() }}><span className="brand-icon">N</span><span>NEXORA<small>CAPITAL & INVESTMENTS</small></span></a>
          <span className="eyebrow">EXTRA ACCOUNT SECURITY</span>
          <h1>Verify it's you.</h1>
          <p className="auth-intro">Enter the current 6-digit code from your authenticator app to finish signing in.</p>
          <form className="auth-form" onSubmit={submitMfaChallenge}>
            <label>Authenticator code<input inputMode="numeric" autoComplete="one-time-code" value={mfaCode} onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" minLength={6} maxLength={6} required /></label>
            {mfaError && <div className="auth-message" role="alert">{mfaError}</div>}
            <button className="auth-submit" type="submit" disabled={mfaBusy || mfaCode.length !== 6}>{mfaBusy ? 'Verifying...' : 'Verify and continue'}</button>
          </form>
          <button className="auth-back" onClick={handleSignOut}>Cancel and sign out</button>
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
            <div className="avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
            <div className="dash-profile-status">
              <small>{workspace.account?.account_status === 'active' ? 'Active customer' : 'Account setup in progress'}</small>
            </div>
            <button type="button" className="dash-profile-initials" onClick={() => setActive('My Account')} aria-label="Open your profile and account details">{initials}</button>
          </div>

          <span className="dash-label">WORKSPACE</span>
          {['Overview', 'My Portfolio', 'Investment Products', 'Stock Markets', 'Transactions', 'Withdrawals', 'Notifications'].map(item => (
            <button
              key={item}
              className={`dash-link ${active === item ? 'selected' : ''}`}
              onClick={() => setActive(item)}
            >
              {item === 'Overview' ? '⌂' : item === 'My Portfolio' ? '◈' : item === 'Stock Markets' ? '⌁' : item === 'Investment Products' ? '◉' : '↔'}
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

          {(workspace.roles || []).length > 0 && (
            <>
              <span className="dash-label">STAFF</span>
              <button className={`dash-link ${active === 'Staff Workspace' ? 'selected' : ''}`} onClick={() => setActive('Staff Workspace')}>▦ <span>Staff Workspace</span></button>
            </>
          )}

          <button className="dash-link logout" onClick={handleSignOut}>
            ↪ <span>Sign out</span>
          </button>
        </aside>

        <main className="dash-main">
          <header className="dash-topbar">
            <div className="dash-heading-group">
              <button type="button" className="dash-back-button" onClick={goBack} aria-label="Go back">← Back</button>
              <div>
                <span className="dash-greeting">NEXORA CUSTOMER PORTAL</span>
                <h2>{active}</h2>
              </div>
            </div>
            <div className="dash-top-actions">
              <button
                type="button"
                className="notification-bell"
                aria-label={`Open notifications${(workspace.notifications || []).filter(item => !item.read_at).length ? `, ${(workspace.notifications || []).filter(item => !item.read_at).length} unread` : ''}`}
                title="Notifications"
                onClick={() => setActive('Notifications')}
              >
                <span aria-hidden="true">♧</span>
                {(workspace.notifications || []).filter(item => !item.read_at).length > 0 && <i>{(workspace.notifications || []).filter(item => !item.read_at).length > 9 ? '9+' : (workspace.notifications || []).filter(item => !item.read_at).length}</i>}
              </button>
              <span className="demo-badge">{workspace.account?.account_status?.toUpperCase() || 'ACCOUNT SETUP'}</span>
              <div className="avatar small-avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
            </div>
          </header>

          {workspaceError && <div className="auth-message" role="alert">{workspaceError}</div>}
          {workspaceLoading && <div className="auth-message" role="status">Refreshing your account records...</div>}

          {active === 'Overview' && (
            <>
              <section className="dash-stats">
                <article className="dash-stat">
                  <span>PORTFOLIO VALUE</span>
                  <h2>{formatMoney(calculatePortfolioValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>{(workspace.positions || []).length} recorded holdings</small>
                </article>
                <article className="dash-stat">
                  <span>AVAILABLE BALANCE</span>
                  <h2>{workspace.account?.account_status === 'active' ? formatMoney(workspace.availableBalance, workspace.account?.account_currency || 'USD') : '—'}</h2>
                  <small>{workspace.account?.account_status === 'active' ? 'After open withdrawal requests' : 'Available after account activation'}</small>
                </article>
                <article className="dash-stat">
                  <span>TOTAL INVESTED</span>
                  <h2>{formatMoney(calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>Based on recorded portfolio positions</small>
                </article>
                {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                  <article className="dash-stat bonus-balance-stat">
                    <span>BONUS</span>
                    <h2>{formatMoney(100, 'USD')}</h2>
                    <small>Pending · $100 qualifying deposit required</small>
                  </article>
                )}
              </section>

              <section className="mobile-service-grid" aria-label="Quick banking services">
                <button onClick={() => setActive('Deposits')}><span className="mobile-service-icon">＋</span><strong>Deposit</strong></button>
                <button onClick={() => setActive('Withdrawals')}><span className="mobile-service-icon">⇧</span><strong>Withdraw</strong></button>
                <button onClick={() => setActive('Investment Products')}><span className="mobile-service-icon">▤</span><strong>Invest</strong></button>
                <button onClick={() => setActive('Stock Markets')}><span className="mobile-service-icon">⌁</span><strong>Markets</strong></button>
                <button onClick={() => setActive('Transactions')}><span className="mobile-service-icon">↔</span><strong>History</strong></button>
              </section>

              <section className="dash-content-grid">
                <article className="dash-panel portfolio-panel">
                  <div className="panel-heading">
                    <div>
                      <span>INVESTMENT OVERVIEW</span>
                      <h3>Portfolio performance</h3>
                    </div>
                    <span className="period-tag">SETUP IN PROGRESS</span>
                  </div>
                  <div className="empty-chart">
                    <div className="chart-line">◇</div>
                    <strong>{(workspace.positions || []).length ? 'Your portfolio is taking shape' : 'Your investment journey begins here'}</strong>
                    <p>{(workspace.positions || []).length ? 'Your recorded holdings and market valuations are shown in My Portfolio.' : 'Your portfolio activity will appear here after verified investment records are added.'}</p>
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
                  {(workspace.transactions || []).length ? `${(workspace.transactions || []).length} transaction records are available in your account.` : 'No transactions yet. Your account activity will appear here.'}
                </div>
              </section>
            </>
          )}

          {active === 'My Portfolio' && (
            <section className="portfolio-page">
              <div className="portfolio-page-heading">
                <div>
                  <span>WEALTH MANAGEMENT</span>
                  <h3>My Portfolio</h3>
                  <p>View your recorded investments, holdings and portfolio activity in one place.</p>
                </div>
                <div className="portfolio-page-actions">
                  <button className="portfolio-outline-button" onClick={() => setActive('Stock Markets')}>Explore markets</button>
                  <button className="portfolio-primary-button" onClick={() => setActive('Investment Products')}>Explore investments</button>
                </div>
              </div>

              <div className="portfolio-summary-grid">
                <article className="portfolio-summary-card portfolio-value-card">
                  <span>TOTAL PORTFOLIO VALUE</span>
                  <h2>{formatMoney(calculatePortfolioValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>{(workspace.positions || []).length} recorded holdings</small>
                </article>
                <article className="portfolio-summary-card">
                  <span>AMOUNT INVESTED</span>
                  <h2>{formatMoney(calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>From recorded position cost basis</small>
                </article>
                <article className="portfolio-summary-card">
                  <span>UNREALISED PROFIT / LOSS</span>
                  <h2>{(workspace.positions || []).length && workspace.positions.every(position => {
                    const quote = position.market_instruments?.market_quotes
                    return Number((Array.isArray(quote) ? quote[0]?.price : quote?.price) || 0) > 0
                  }) ? formatMoney(calculatePortfolioValue(workspace.positions) - calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD') : '—'}</h2>
                  <small>Shown when current market quotes are available</small>
                </article>
              </div>

              <div className="portfolio-section-card">
                <div className="portfolio-section-heading">
                  <div><span>YOUR ASSETS</span><h4>Holdings</h4></div>
                  <span className="portfolio-count">{(workspace.positions || []).length} positions</span>
                </div>
                {workspaceLoading ? (
                  <div className="portfolio-empty-state"><strong>Loading your holdings…</strong><p>Your latest portfolio records are being retrieved.</p></div>
                ) : (workspace.positions || []).length ? (
                  <div className="portfolio-holdings-list">
                    {(workspace.positions || []).map(position => {
                      const quoteRecord = position.market_instruments?.market_quotes
                      const currentPrice = Number((Array.isArray(quoteRecord) ? quoteRecord[0]?.price : quoteRecord?.price) || 0)
                      const quantity = Number(position.quantity || 0)
                      const cost = Number(position.average_cost || 0)
                      const marketValue = quantity * (currentPrice > 0 ? currentPrice : cost)
                      const title = position.market_instruments?.name || position.investment_products?.name || 'Investment holding'
                      const symbol = position.market_instruments?.symbol || position.currency || 'ASSET'
                      return (
                        <article className="portfolio-holding-row" key={position.id}>
                          <div className="portfolio-asset-icon">{title.slice(0,1).toUpperCase()}</div>
                          <div className="portfolio-asset-name"><strong>{title}</strong><small>{symbol} · {position.position_status?.replaceAll('_',' ') || 'open'}</small></div>
                          <div className="portfolio-holding-metric"><small>Quantity</small><strong>{quantity.toLocaleString('en-US', { maximumFractionDigits: 6 })}</strong></div>
                          <div className="portfolio-holding-metric"><small>Average cost</small><strong>{formatMoney(cost, position.currency || 'USD')}</strong></div>
                          <div className="portfolio-holding-metric"><small>{currentPrice > 0 ? 'Market value' : 'Recorded cost value'}</small><strong>{formatMoney(marketValue, position.currency || 'USD')}</strong></div>
                        </article>
                      )
                    })}
                  </div>
                ) : (
                  <div className="portfolio-empty-state">
                    <div className="portfolio-empty-icon">◈</div>
                    <strong>Your portfolio is ready for your first holding</strong>
                    <p>When an investment is reviewed and recorded in your account, it will appear here with its quantity, cost and available market valuation.</p>
                    <div className="portfolio-empty-actions">
                      <button className="portfolio-primary-button" onClick={() => setActive('Investment Products')}>Browse investment products</button>
                      <button className="portfolio-outline-button" onClick={() => setActive('Stock Markets')}>View markets</button>
                    </div>
                  </div>
                )}
              </div>

              <div className="portfolio-section-card">
                <div className="portfolio-section-heading">
                  <div><span>PORTFOLIO ACTIVITY</span><h4>Investment requests</h4></div>
                  <button className="portfolio-text-button" onClick={() => setActive('Investment Products')}>Explore products →</button>
                </div>
                {(workspace.orders || []).length ? (
                  <div className="portfolio-orders-list">
                    {(workspace.orders || []).slice(0,5).map(order => (
                      <article className="portfolio-order-row" key={order.id}>
                        <div><strong>{order.investment_products?.name || order.market_instruments?.name || order.market_instruments?.symbol || 'Investment request'}</strong><small>{new Date(order.created_at).toLocaleDateString()}</small></div>
                        <strong>{formatMoney(order.amount, order.currency)}</strong>
                        <span className={`portfolio-order-status status-${order.status}`}>{order.status.replaceAll('_',' ')}</span>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="portfolio-activity-empty">No investment requests yet. Your submitted product and market requests, with their review status, will appear here.</div>
                )}
              </div>
              <p className="portfolio-disclaimer">Portfolio figures are calculated from records in your account. Market values and profit/loss are shown only when current quote data is available. Investment values can rise or fall.</p>
            </section>
          )}

          {active === 'Investment Products' && (
            <section className="dash-panel inner-page">
              <span>INVESTMENT OPPORTUNITIES</span>
              <h3>Investment products</h3>
              <p>Review product information and submit an investment request for staff review.</p>
              {orderMessage && <div className="auth-message" role="status">{orderMessage}</div>}
              <div className="product-grid">
                {(workspace.products || []).map(product => <article className="investment-product-card" key={product.id}>
                  <div className="product-card-top"><span>{product.category}</span><span className="market-status">{(product.risk_level || 'RISK NOT SET').replaceAll('_',' ').toUpperCase()}</span></div>
                  <h3>{product.name}</h3>
                  <p>{product.description || 'Product information will be updated by Nexora.'}</p>
                  <div className="product-meta"><span>Minimum</span><strong>{Number(product.minimum_amount) > 0 ? formatMoney(product.minimum_amount, product.currency) : 'To be confirmed'}</strong></div>
                  <div className="product-meta"><span>Currency</span><strong>{product.currency}</strong></div>
                  {product.term_label && <div className="product-meta"><span>Term</span><strong>{product.term_label}</strong></div>}
                  {Number(product.minimum_amount) > 0 ? <form className="staff-action-form" onSubmit={async event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    setOrderBusy(true)
                    setOrderMessage('')
                    try {
                      await submitInvestmentOrder({ userId: session.user.id, productId: product.id, amount: Number(values.get('amount')), currency: product.currency, note: String(values.get('note') || '') })
                      const updated = await loadCustomerWorkspace(session.user.id)
                      setWorkspace(updated)
                      setOrderMessage('Your investment request has been submitted for review. No funds have been taken.')
                      form.reset()
                    } catch (error) {
                      setOrderMessage(error.message || 'Your investment request could not be submitted.')
                    } finally {
                      setOrderBusy(false)
                    }
                  }}>
                    <label>Amount ({product.currency})<input name="amount" type="number" min={product.minimum_amount} step="0.01" required placeholder={String(product.minimum_amount)} /></label>
                    <label>Note (optional)<input name="note" maxLength="500" placeholder="Add a note for the team" /></label>
                    <button className="support-submit-button" type="submit" disabled={orderBusy || workspace.account?.account_status !== 'active'}>{orderBusy ? 'Submitting...' : workspace.account?.account_status === 'active' ? 'Request investment' : 'Account activation required'}</button>
                  </form> : <p className="stock-demo-note">Investment details and minimum amount are being configured. Requests are not yet available.</p>}
                </article>)}
                {!(workspace.products || []).length && <div className="empty-activity">Investment products are being prepared. Published opportunities will appear here when available.</div>}
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>YOUR REQUESTS</span><h3>Investment request history</h3></div></div>
                {(workspace.orders || []).map(order => <article className="support-contact-item" key={order.id}>
                  <strong>{order.investment_products?.name || 'Investment request'} · {order.status.replaceAll('_',' ').toUpperCase()}</strong>
                  <p>{formatMoney(order.amount,order.currency)} · {new Date(order.created_at).toLocaleString()}</p>
                </article>)}
                {!(workspace.orders || []).length && <p className="settings-privacy-note">No investment requests have been submitted yet.</p>}
              </div>
              <p className="stock-demo-note">Submitting a request does not execute a trade or debit your account. Execution will only be enabled after the appropriate regulated investment and settlement services are connected.</p>
            </section>
          )}

          {active === 'Stock Markets' && (
            <section className="dash-panel inner-page market-page">
              <header className="market-page-header">
                <div>
                  <span className="market-page-eyebrow">NEXORA · INVESTMENT MARKETS</span>
                  <h3>Explore the markets</h3>
                  <p>Browse listed companies and configured instruments, then submit an investment request for team review.</p>
                </div>
                <div className="market-page-mark" aria-hidden="true">N</div>
              </header>
              <div className="market-data-disclaimer"><span className="market-data-dot"></span> Market data connected <span>·</span> Delayed quotes; some listings awaiting coverage</div>
              {orderMessage && <div className="auth-message" role="status">{orderMessage}</div>}
              <div className="market-overview">
                <div className="market-overview-heading">
                  <div>
                    <span>GLOBAL EXCHANGES</span>
                    <h3>World market overview</h3>
                  </div>
                  <span className="market-status">REFERENCE MARKETS</span>
                </div>

                <div className="global-market-grid">
                  <article className="global-market-card">
                    <span>🇺🇸 United States</span>
                    <h4>S&P 500</h4>
                    <p>US equities market</p>
                    <small>Reference index · Quote unavailable</small>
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
                  <span className="category-eyebrow">NEXORA MARKET CATALOGUE</span>
                  <h3>Connected market instruments</h3>
                  <p>Explore available market instruments, review the latest available prices and send an investment request to our team.</p>
                  <div className="stock-list">
                    {(workspace.instruments || []).map(instrument => {
                      const quoteRecord = instrument.market_quotes
                      const quote = Array.isArray(quoteRecord) ? quoteRecord[0] : quoteRecord
                      const saved = workspace.watchlist.some(item => item.instrument_id === instrument.id)
                      return <article className="stock-list-card instrument-card" key={instrument.id}>
                        <div className="stock-company-info"><strong>{instrument.symbol}</strong><div><h4>{instrument.name}</h4><span>{instrument.exchange || instrument.asset_type}</span></div></div>
                        <div className="stock-currency instrument-quote"><span>{quote?.price != null ? formatMoney(quote.price,instrument.currency) : '—'}</span><small>{quote?.as_of ? `Updated ${new Date(quote.as_of).toLocaleString()}${quote.is_delayed ? ' · Delayed' : ''}` : 'Quote unavailable'}</small>{quote?.change_percent != null && <small className={Number(quote.change_percent) >= 0 ? 'market-change-positive' : 'market-change-negative'}>{Number(quote.change_percent) > 0 ? '+' : ''}{Number(quote.change_percent).toFixed(2)}% today</small>}</div>
                        <button className="watchlist-action" type="button" onClick={async () => {
                          try {
                            if (saved) {
                              const row = workspace.watchlist.find(item => item.instrument_id === instrument.id)
                              await removeFromWatchlist(row.id)
                            } else await addToWatchlist(session.user.id,instrument.id)
                            setWorkspace(await loadCustomerWorkspace(session.user.id))
                          } catch (error) { setWorkspaceError(error.message || 'Watchlist could not be updated.') }
                        }}>{saved ? 'Remove from watchlist' : 'Add to watchlist'}</button>
                        <details className="market-request-details">
                          <summary>Request investment review</summary>
                          <form className="market-request-form" onSubmit={async event => {
                          event.preventDefault()
                          const form = event.currentTarget
                          const values = new FormData(form)
                          setOrderBusy(true)
                          setOrderMessage('')
                          try {
                            await submitInvestmentOrder({ userId: session.user.id, instrumentId: instrument.id, amount: Number(values.get('amount')), currency: instrument.currency, note: String(values.get('note') || ''), orderType: 'buy' })
                            setWorkspace(await loadCustomerWorkspace(session.user.id))
                            setOrderMessage('Your market investment request has been sent to our team. It remains pending review; no trade or account debit has taken place.')
                            form.reset()
                          } catch (error) {
                            setOrderMessage(error.message || 'Your market request could not be submitted.')
                          } finally {
                            setOrderBusy(false)
                          }
                        }}>
                          <label>Investment amount ({instrument.currency})<input name="amount" type="number" min="0.01" step="0.01" required placeholder="Enter amount" /></label>
                          <label>Message to investment team <span className="optional-label">Optional</span><input name="note" maxLength="500" placeholder="Add a note or instruction" /></label>
                          <button className="market-request-button" type="submit" disabled={orderBusy || workspace.account?.account_status !== 'active'}>{orderBusy ? 'Sending request…' : workspace.account?.account_status === 'active' ? 'Send investment request' : 'Account activation required'}</button>
                          </form>
                        </details>
                      </article>
                    })}
                    {!(workspace.instruments || []).length && <div className="empty-activity">The market catalogue is being configured. Instruments added by Nexora administrators will appear here.</div>}
                  </div>
                </section>
                <section className="stock-category-section">
                  <span className="category-eyebrow">YOUR SAVED MARKETS</span>
                  <h3>Watchlist</h3>
                  {(workspace.watchlist || []).map(item => <article className="support-contact-item" key={item.id}>
                    <strong>{item.market_instruments?.symbol || 'Instrument'} · {item.market_instruments?.name || 'Market item'}</strong>
                    <p>{item.market_instruments?.exchange || 'Exchange not set'} · {item.market_instruments?.currency || ''}</p>
                  </article>)}
                  {!(workspace.watchlist || []).length && <p className="settings-privacy-note">Add instruments to your watchlist to keep them together.</p>}
                </section>
                <div className="empty-activity">
                  Market catalogue only. Live quotes, order execution and settlement are not connected.
                </div>
              </div>
            </section>
          )}

          {active === 'Deposits' && (
            <section className="dash-panel inner-page">
              <span>ACCOUNT SERVICES</span>
              <h3>Deposit</h3>
              <p>Review the status of deposit services for your Nexora account.</p>
              <div className="deposit-bonus-reminder">
                <strong>Tier 1 welcome bonus: $100</strong>
                <p>A qualifying deposit of at least $100 is required. Deposit services are not yet active, so no payment should be sent until verified instructions are displayed here.</p>
              </div>
              <div className="settings-group deposit-methods-panel">
                <div className="settings-group-heading"><span>ADD FUNDS</span><h3>Choose a deposit method</h3></div>
                <p>Select your preferred method. Payment instructions will be added after the receiving accounts and processing arrangements are configured.</p>
                <div className="deposit-method-grid">
                  {[
                    { name: 'Bank Transfer', detail: 'Domestic bank payment', icon: '↗' },
                    { name: 'Western Union', detail: 'International money transfer', icon: 'W' },
                    { name: 'Zelle', detail: 'US bank-to-bank payments', icon: 'Z' },
                    { name: 'Venmo', detail: 'Digital wallet payments', icon: 'V' },
                    { name: 'Gift Card', detail: 'Gift card deposit option', icon: '▧' },
                  ].map(method => (
                    <button type="button" key={method.name} className={`deposit-method-card ${selectedDepositMethod === method.name ? 'selected' : ''}`} onClick={() => setSelectedDepositMethod(method.name)}>
                      <span className="deposit-method-icon">{method.icon}</span>
                      <span className="deposit-method-copy"><strong>{method.name}</strong><small>{method.detail}</small></span>
                      <span className="deposit-method-status">Coming soon</span>
                    </button>
                  ))}
                </div>
                {selectedDepositMethod && (
                  <div className="deposit-method-notice" role="status">
                    <strong>{selectedDepositMethod}</strong>
                    <p>This deposit method is being configured. No payment details or transfer instructions are available yet. Please do not send money or gift cards.</p>
                  </div>
                )}
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>ACCOUNT RECORDS</span><h3>Recent deposits</h3></div></div>
                {(workspace.transactions || []).filter(item => item.transaction_type === 'deposit').length ? (workspace.transactions || []).filter(item => item.transaction_type === 'deposit').map(item => (
                  <article className="support-contact-item" key={item.id}>
                    <strong>{formatMoney(item.amount,item.currency)} · {item.status.toUpperCase()}</strong>
                    <p>{item.description || item.reference || 'Account deposit'} · {new Date(item.created_at).toLocaleString()}</p>
                  </article>
                )) : <div className="empty-activity">No deposit records yet.</div>}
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
                  <h2>{formatMoney(completedTotal(['deposit']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card">
                  <span>TOTAL WITHDRAWALS</span>
                  <h2>{formatMoney(completedTotal(['withdrawal']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card">
                  <span>INVESTMENT ACTIVITY</span>
                  <h2>{formatMoney(completedTotal(['investment','redemption']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card bonus-total-card">
                  <span>TOTAL BONUS</span>
                  <h2>{formatMoney((workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 100 : 0, 'USD')}</h2>
                  <small>{(workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 'Pending · Awaiting qualifying deposit' : 'No bonus currently available'}</small>
                </article>
              </div>

              <div className="transaction-history-panel">
                <div className="transaction-history-heading">
                  <div>
                    <span>ACCOUNT RECORDS</span>
                    <h3>Recent activity</h3>
                  </div>
                  <span className="market-status">SETUP IN PROGRESS ACCOUNT</span>
                </div>

                {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                  <details className="account-record bonus-record">
                    <summary>
                      <span className="record-brand-mark">N</span>
                      <span className="record-main-copy"><strong>Tier 1 Welcome Bonus</strong><small>Nexora Capital & Investments · Bonus offer</small></span>
                      <span className="record-amount bonus-amount">+{formatMoney(100, 'USD')}<small>Pending</small></span>
                      <span className="record-chevron" aria-hidden="true">⌄</span>
                    </summary>
                    <div className="receipt-wrap">
                      <div className="receipt-paper">
                        <div className="receipt-company">
                          <span className="receipt-logo">N</span>
                          <div><strong>NEXORA</strong><small>CAPITAL & INVESTMENTS</small></div>
                        </div>
                        <div className="receipt-heading"><strong>BONUS OFFER RECEIPT</strong><small>OFFICIAL ACCOUNT RECORD</small></div>
                        <div className="receipt-amount"><small>OFFER VALUE</small><strong>{formatMoney(100, 'USD')}</strong><span className="receipt-status pending">PENDING</span></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-line"><span>Company</span><strong>Nexora Capital & Investments</strong></div>
                        <div className="receipt-line"><span>Offer</span><strong>Tier 1 Welcome Bonus</strong></div>
                        <div className="receipt-line"><span>Offer ID</span><strong>NEX-BONUS-T1</strong></div>
                        <div className="receipt-line"><span>Record date</span><strong>{new Date().toLocaleDateString()}</strong></div>
                        <div className="receipt-line"><span>Status</span><strong className="receipt-pending-text">Awaiting qualifying deposit</strong></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-note"><strong>Qualification requirement</strong><p>A qualifying deposit of at least $100 is required before this offer can be reviewed for crediting.</p></div>
                        <div className="receipt-note"><strong>Account balance notice</strong><p>This is a pending promotional offer only. It is not a completed payment, cash balance or credited reward.</p></div>
                        <div className="receipt-footer">KEEP THIS RECORD FOR YOUR REFERENCE</div>
                      </div>
                      <div className="receipt-actions">
                        <button type="button" className="receipt-action-button" onClick={handleShareReceipt}>↗ Share receipt</button>
                        <button type="button" className="receipt-action-button receipt-download-button" onClick={handleDownloadReceipt}>↓ Download PDF</button>
                      </div>
                      <p className="receipt-action-hint">Download opens your device's print menu. Choose “Save as PDF”.</p>
                    </div>
                  </details>
                )}
                {(workspace.transactions || []).length ? (workspace.transactions || []).map(item => (
                  <details className="account-record" key={item.id}>
                    <summary>
                      <span className="record-type-mark">{item.transaction_type === 'deposit' ? '↓' : item.transaction_type === 'withdrawal' ? '↑' : item.transaction_type === 'investment' ? '◈' : '↔'}</span>
                      <span className="record-main-copy"><strong>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</strong><small>{item.description || item.reference || 'Account transaction'}</small></span>
                      <span className="record-amount">{formatMoney(item.amount,item.currency)}<small className={item.status === 'completed' ? 'record-complete-status' : 'record-pending-status'}>{item.status.replaceAll('_',' ')}</small></span>
                      <span className="record-chevron" aria-hidden="true">⌄</span>
                    </summary>
                    <div className="receipt-wrap">
                      <div className="receipt-paper">
                        <div className="receipt-company">
                          <span className="receipt-logo">N</span>
                          <div><strong>NEXORA</strong><small>CAPITAL & INVESTMENTS</small></div>
                        </div>
                        <div className="receipt-heading"><strong>ACCOUNT ACTIVITY RECORD</strong><small>TRANSACTION DETAILS</small></div>
                        <div className="receipt-amount"><small>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</small><strong>{formatMoney(item.amount,item.currency)}</strong><span className={`receipt-status ${item.status === 'completed' ? 'complete' : 'pending'}`}>{item.status.replaceAll('_',' ').toUpperCase()}</span></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-line"><span>Company</span><strong>Nexora Capital & Investments</strong></div>
                        <div className="receipt-line"><span>Record ID</span><strong>{item.reference || `NX-${String(item.id).slice(-10).toUpperCase()}`}</strong></div>
                        <div className="receipt-line"><span>Transaction type</span><strong>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</strong></div>
                        <div className="receipt-line"><span>Amount</span><strong>{formatMoney(item.amount,item.currency)}</strong></div>
                        <div className="receipt-line"><span>Date & time</span><strong>{new Date(item.created_at).toLocaleString()}</strong></div>
                        <div className="receipt-line"><span>Status</span><strong className={item.status === 'completed' ? 'receipt-complete-text' : 'receipt-pending-text'}>{item.status.replaceAll('_',' ').toUpperCase()}</strong></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-note"><strong>Description</strong><p>{item.description || 'No additional description provided.'}</p></div>
                        <div className="receipt-footer">KEEP THIS RECORD FOR YOUR REFERENCE</div>
                      </div>
                    </div>
                  </details>
                )) : <div className="empty-activity">{workspaceLoading ? 'Loading transaction history...' : 'No transactions available yet. Your account activity will appear here when transactions are recorded.'}</div>}
              </div>

              <p className="stock-demo-note">
                Account amounts are not live yet. Deposits, withdrawals and investments are still being configured.
              </p>
            </section>
          )}

          {active === 'My Account' && (
            <section className="me-page">
              {accountSection === 'menu' && <>
              <div className="me-profile-header">
                <label className="me-avatar me-avatar-upload" title="Change profile photo">
                  {profileAvatarUrl ? <img src={profileAvatarUrl} alt="Your profile" /> : initials}
                  <span aria-hidden="true">✎</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose profile photo" onChange={async event => {
                    const file = event.target.files?.[0]
                    if (!file) return
                    setPhotoBusy(true)
                    setPhotoMessage('')
                    try {
                      await uploadCustomerProfilePhoto({ userId: session.user.id, file, previousPath: workspace.profile?.avatar_path })
                      setWorkspace(await loadCustomerWorkspace(session.user.id))
                      setPhotoMessage('Profile photo updated.')
                    } catch (error) {
                      setPhotoMessage(error.message || 'Your profile photo could not be updated.')
                    } finally {
                      setPhotoBusy(false)
                      event.target.value = ''
                    }
                  }} disabled={photoBusy} />
                </label>
                <div className="me-profile-copy">
                  <strong>{displayName}</strong>
                  <span className="me-tier-badge">{(workspace.profile?.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</span>
                </div>
                <div className="me-header-actions">
                  <button type="button" aria-label="Support" onClick={() => setActive('Support')}>♧</button>
                  <button type="button" aria-label="Settings" onClick={() => setActive('Settings')}>⚙</button>
                </div>
              </div>

              {(photoBusy || photoMessage) && <div className="auth-message" role="status">{photoBusy ? 'Uploading profile photo...' : photoMessage}</div>}

              <div className="me-section-label">ACCOUNT OVERVIEW</div>
              <div className="me-balance-card">
                <div><span>Total Balance</span><button type="button" className="me-eye-button" aria-label={balanceVisible ? 'Hide balance' : 'Show balance'} onClick={() => setBalanceVisible(value => !value)}>{balanceVisible ? '◉' : '◉̸'}</button></div>
                <strong>{balanceVisible ? (workspace.account?.account_status === 'active' ? formatMoney(workspace.totalBalance, workspace.account?.account_currency || 'USD') : '—') : '••••••'}</strong>
                <small>{balanceVisible && workspace.account?.account_status === 'active' ? `Available to withdraw: ${formatMoney(workspace.availableBalance, workspace.account?.account_currency || 'USD')}` : '›'}</small>
              </div>

              <div className="me-section-label">QUICK ACCESS</div>
              <div className="me-quick-actions">
                <button type="button" onClick={() => setActive('Transactions')}><span>▤</span><strong>Transactions</strong></button>
                <button type="button" onClick={() => setAccountSection('limits')}><span>◷</span><strong>Account Limits</strong></button>
                <button type="button" onClick={() => setActive('Settings')}><span>⬟</span><strong>Security Center</strong></button>
              </div>

              {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                <button type="button" className="me-promo-card" onClick={() => setActive('Deposits')}>
                  <span className="me-promo-icon">✦</span>
                  <span><strong>$100 Tier 1 Welcome Offer</strong><small>Pending · qualifying deposit required</small></span>
                  <b>›</b>
                </button>
              )}

              <div className="me-section-label">ACCOUNT & SERVICES</div>
              <div className="me-menu-list">
                <button type="button" onClick={() => setAccountSection('personal')}><span>♙</span><strong>Personal Information</strong><b>›</b></button>
                <button type="button" onClick={() => setAccountSection('verification')}><span>▣</span><strong>Account Verification</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Deposits')}><span>＋</span><strong>Deposit</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Withdrawals')}><span>↗</span><strong>Withdraw</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Settings')}><span>⚙</span><strong>Settings & Password</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Support')}><span>♧</span><strong>Help & Support</strong><b>›</b></button>
                <button type="button" className="me-signout-row" onClick={handleSignOut}><span>↪</span><strong>Sign Out</strong><b>›</b></button>
              </div>
              </>}

              {accountSection === 'personal' && <div className="me-details-section" id="nexora-personal-details">
              <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
              <span>ACCOUNT MANAGEMENT</span>
              <h3>Personal Information</h3>
              <p>View and update your account details.</p>

              <div className="account-profile-card">
                <div className="account-avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
                <div>
                  <h3>{displayName}</h3>
                  <span>Registered customer</span>
                </div>
                <span className="market-status">CUSTOMER ACCOUNT</span>
              </div>

              <div className="tier-bonus-offer">
                <div className="tier-bonus-top"><span>TIER 1 WELCOME OFFER</span><strong>$100</strong></div>
                <h3>Welcome bonus available</h3>
                <p>Make a qualifying deposit of at least <strong>$100</strong> to become eligible to claim this $100 bonus.</p>
                <small>This is a pending promotional offer, not part of your available balance. It will only be credited after the qualifying deposit is received and verified, subject to the published offer terms.</small>
                <button type="button" className="auth-text-button" onClick={() => setActive('Deposits')}>View deposit options</button>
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
                  <strong>{workspace.profile?.phone || 'Not configured'}</strong>
                </article>
                <article className="account-detail-card">
                  <span>ACCOUNT TIER</span>
                  <strong>{(workspace.profile?.account_tier || 'tier_1').replace('_', ' ').toUpperCase()}</strong>
                </article>
              </div>

              {profileMessage && <div className="auth-message" role="status">{profileMessage}</div>}
              <div className="settings-group">
                <div className="settings-group-heading"><span>PERSONAL DETAILS</span><h3>Update your profile</h3></div>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  setProfileBusy(true)
                  setProfileMessage('')
                  try {
                    await updateCustomerProfile({ userId: session.user.id, fullName: String(values.get('full_name')), phone: String(values.get('phone') || ''), countryCode: String(values.get('country_code') || '') })
                    setWorkspace(await loadCustomerWorkspace(session.user.id))
                    setProfileMessage('Your profile has been updated.')
                  } catch (error) { setProfileMessage(error.message || 'Your profile could not be updated.') }
                  finally { setProfileBusy(false) }
                }}>
                  <label>Full name<input name="full_name" required maxLength="120" defaultValue={workspace.profile?.full_name || displayName} /></label>
                  <label>Phone number<input name="phone" maxLength="40" defaultValue={workspace.profile?.phone || ''} placeholder="Phone number" /></label>
                  <label>Country code<input name="country_code" maxLength="3" defaultValue={workspace.profile?.country_code || ''} placeholder="NG" /></label>
                  <button className="support-submit-button" type="submit" disabled={profileBusy}>{profileBusy ? 'Saving...' : 'Save profile'}</button>
                </form>
              </div>
              <p className="stock-demo-note">Your email address is managed by secure sign-in settings. Profile changes are saved to your Nexora account.</p>

              </div>}

              {accountSection === 'verification' && <div className="me-details-section">
              <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
              <div className="tier-verification-panel" id="nexora-tier-panel">
                <div className="tier-heading"><div><span>ACCOUNT VERIFICATION</span><h3>Your account tier</h3></div><strong className={`tier-pill ${workspace.profile?.account_tier || 'tier_1'}`}>{(workspace.profile?.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</strong></div>
                <div className="tier-progress-track"><span className={`tier-progress-fill ${workspace.profile?.account_tier || 'tier_1'}`}></span></div>
                <div className="tier-steps"><span className={(workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 'current' : 'complete'}>Tier 1</span><span className={workspace.profile?.account_tier === 'tier_2' || workspace.profile?.account_tier === 'tier_3' ? 'complete' : ''}>Tier 2</span><span className={workspace.profile?.account_tier === 'tier_3' ? 'current' : ''}>Tier 3</span></div>
                <p>{workspace.profile?.account_tier === 'tier_3' ? 'Your identity verification has been approved.' : workspace.profile?.tier3_status === 'pending' ? 'Your documents have been submitted and are awaiting administrator review.' : workspace.profile?.tier3_status === 'rejected' ? 'Your Tier 3 verification was not approved. Review the note below and submit updated documents.' : workspace.profile?.account_tier === 'tier_2' ? 'Tier 2 reached. Submit identity and proof-of-address documents for Tier 3 review.' : 'Complete your personal details below to progress to Tier 2.'}</p>
                {workspace.profile?.tier3_review_note && <small className="tier-review-note">Review note: {workspace.profile.tier3_review_note}</small>}
              </div>
              <div className="settings-group">
                <div className="settings-group-heading"><span>TIER 2</span><h3>Personal verification details</h3></div>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  setTierBusy(true); setTierMessage('')
                  try {
                    await submitCustomerTierDetails({ userId: session.user.id, dateOfBirth: String(values.get('date_of_birth') || ''), residentialAddress: String(values.get('residential_address') || ''), identityFile: values.get('identity_document'), proofFile: values.get('proof_of_address') })
                    setWorkspace(await loadCustomerWorkspace(session.user.id))
                    setTierMessage('Your verification details have been submitted.')
                  } catch (error) { setTierMessage(error.message || 'Your verification details could not be saved.') }
                  finally { setTierBusy(false) }
                }}>
                  <label>Date of birth<input name="date_of_birth" type="date" max={new Date().toISOString().slice(0,10)} defaultValue={workspace.profile?.date_of_birth || ''} required /></label>
                  <label>Residential address<textarea name="residential_address" rows="2" maxLength="500" defaultValue={workspace.profile?.residential_address || ''} placeholder="House number, street, city, state and postal code" required /></label>
                  <div className="tier-upload-grid">
                    <label>Identity document (PDF, JPG or PNG)<input name="identity_document" type="file" accept=".pdf,image/jpeg,image/png"  /></label>
                    <label>Proof of address (PDF, JPG or PNG)<input name="proof_of_address" type="file" accept=".pdf,image/jpeg,image/png"  /></label>
                  </div>
                  <small className="stock-demo-note">Upload a government-issued ID and a recent proof of address. Maximum 10 MB each. Files are stored privately and are visible only to you and authorized administrators.</small>
                  {tierMessage && <div className="auth-message" role="status">{tierMessage}</div>}
                  <button className="support-submit-button" type="submit" disabled={tierBusy || workspace.profile?.tier3_status === 'pending' || workspace.profile?.tier3_status === 'verified'}>{tierBusy ? 'Submitting...' : workspace.profile?.tier3_status === 'pending' ? 'Awaiting review' : workspace.profile?.tier3_status === 'verified' ? 'Tier 3 verified' : 'Save Tier 2 details / submit documents'}</button>
                </form>
              </div>
              </div>}

              {accountSection === 'limits' && <div className="me-details-section">
                <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
                <span>ACCOUNT LIMITS</span>
                <h3>Limits by account tier</h3>
                <p>Your account tier determines the standard transaction limits available to your account.</p>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 1</span><h3>Basic account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(1000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(1000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 2</span><h3>Enhanced account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 3</span><h3>Fully verified account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(100000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(100000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <p className="stock-demo-note">These are the standard limits currently displayed for each tier. They are informational and are not yet enforced by live deposit or payout providers. Actual service limits may depend on verification, provider availability and applicable requirements.</p>
              </div>}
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
                    <strong>Authenticator app (TOTP)</strong>
                    <p>Protect your account with a rotating 6-digit code from Google Authenticator, Microsoft Authenticator, Authy or another compatible app.</p>
                    <div className="mfa-status">{mfaFactors.some(factor => factor.status === 'verified') ? 'AUTHENTICATOR ACTIVE' : 'NOT SET UP'}</div>
                  </div>
                  <button type="button" className="settings-toggle enabled" disabled={mfaBusy || mfaFactors.some(factor => factor.status === 'verified')} onClick={startAuthenticatorSetup}>
                    {mfaFactors.some(factor => factor.status === 'verified') ? 'ACTIVE' : mfaBusy ? 'PLEASE WAIT' : 'SET UP'}
                  </button>
                </div>
                {mfaQr && (
                  <div className="mfa-setup-panel">
                    <h4>1. Scan this QR code</h4>
                    <p>Open your authenticator app, add an account, then scan this code.</p>
                    <img className="mfa-qr" src={mfaQr} alt="Authenticator setup QR code" />
                    <details>
                      <summary>Can't scan? Enter setup key manually</summary>
                      <code className="mfa-secret">{mfaSecret}</code>
                    </details>
                    <form className="mfa-verify-form" onSubmit={verifyAuthenticatorSetup}>
                      <label>2. Enter the 6-digit code from your app<input inputMode="numeric" autoComplete="one-time-code" value={mfaCode} onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" minLength={6} maxLength={6} required /></label>
                      <button className="auth-submit" type="submit" disabled={mfaBusy || mfaCode.length !== 6}>{mfaBusy ? 'Verifying...' : 'Enable authenticator'}</button>
                    </form>
                  </div>
                )}
                {mfaMessage && <div className="auth-message" role="status">{mfaMessage}</div>}
                {mfaError && <div className="auth-message" role="alert">{mfaError}</div>}

                <div className="settings-option">
                  <div>
                    <strong>Password management</strong>
                    <p>Change your password while signed in. Use at least 8 characters.</p>
                  </div>
                  <span className="settings-status">AVAILABLE</span>
                </div>
                {passwordMessage && <div className="auth-message" role="status">{passwordMessage}</div>}
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setPasswordBusy(true)
                  setPasswordMessage('')
                  try {
                    await changeCustomerPassword(String(values.get('new_password')))
                    form.reset()
                    setPasswordMessage('Your password has been updated.')
                  } catch (error) { setPasswordMessage(error.message || 'Your password could not be updated.') }
                  finally { setPasswordBusy(false) }
                }}>
                  <label>New password<input name="new_password" type="password" minLength="8" autoComplete="new-password" required placeholder="At least 8 characters" /></label>
                  <button className="support-submit-button" type="submit" disabled={passwordBusy}>{passwordBusy ? 'Updating...' : 'Update password'}</button>
                </form>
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
                Authenticator setup is secured by Supabase Auth. Keep your authenticator app and setup key private. If you lose access to your authenticator, contact support before removing your factor.
              </p>
            </section>
          )}

          {active === 'Withdrawals' && (
            <section className="dash-panel inner-page">
              <span>ACCOUNT SERVICES</span>
              <h3>Withdrawals</h3>
              <p>Review withdrawal requests associated with your account.</p>
              {withdrawalMessage && <div className="auth-message" role="status">{withdrawalMessage}</div>}
              <div className="settings-group">
                <div className="settings-group-heading"><span>REQUEST A PAYOUT</span><h3>Submit withdrawal request</h3></div>
                <p>Requests are checked against your settled account balance and reviewed by the finance team.</p>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setWithdrawalBusy(true)
                  setWithdrawalMessage('')
                  try {
                    await submitWithdrawalRequest({
                      amount: Number(values.get('amount')),
                      currency: workspace.account?.account_currency || 'USD',
                      method: String(values.get('method')),
                      destination: JSON.stringify(Object.fromEntries([...values.entries()].filter(([key, value]) => !['amount', 'method'].includes(key) && String(value).trim()).map(([key, value]) => [key, String(value).trim()]))),
                    })
                    const updated = await loadCustomerWorkspace(session.user.id)
                    setWorkspace(updated)
                    setWithdrawalMessage('Your withdrawal request has been submitted for finance review.')
                    form.reset()
                  } catch (error) {
                    setWithdrawalMessage(error.message || 'Your withdrawal request could not be submitted.')
                  } finally {
                    setWithdrawalBusy(false)
                  }
                }}>
                  <label>Amount ({workspace.account?.account_currency || 'USD'})<input name="amount" type="number" min="0.01" step="0.01" required placeholder="Enter amount" /></label>
                  <label>Payout method<select name="method" value={selectedWithdrawalMethod} onChange={event => setSelectedWithdrawalMethod(event.target.value)} required>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="bep20">USDT (BEP20)</option>
                    <option value="solana">Solana (SOL)</option>
                    <option value="bitcoin">Bitcoin (BTC)</option>
                    <option value="zelle">Zelle</option>
                  </select></label>
                  {selectedWithdrawalMethod === 'bank_transfer' && <>
                    <label>Account holder name<input name="account_holder" autoComplete="name" required placeholder="Name on bank account" /></label>
                    <label>Bank name<input name="bank_name" required placeholder="Receiving bank" /></label>
                    <label>Country<input name="bank_country" required placeholder="Bank country" /></label>
                    <label>Account number / IBAN<input name="account_number" required placeholder="Account number or IBAN" /></label>
                    <label>SWIFT / BIC or routing code<input name="bank_code" placeholder="SWIFT, BIC or routing code (if applicable)" /></label>
                  </>}
                  {selectedWithdrawalMethod === 'credit_card' && <>
                    <label>Cardholder name<input name="cardholder_name" autoComplete="cc-name" required placeholder="Name on card" /></label>
                    <label>Card issuer / bank<input name="card_issuer" required placeholder="Card issuing bank" /></label>
                    <label>Card network<select name="card_network" defaultValue="" required><option value="" disabled>Select network</option><option>Visa</option><option>Mastercard</option><option>American Express</option><option>Discover</option><option>Other</option></select></label>
                    <label>Last 4 digits only<input name="card_last4" inputMode="numeric" pattern="[0-9]{4}" maxLength="4" required placeholder="1234" /></label>
                    <p className="stock-demo-note">Never enter the full card number, expiry date, CVV, PIN or OTP. Card payouts may require a supported provider or refund to the original card.</p>
                  </>}
                  {selectedWithdrawalMethod === 'bep20' && <>
                    <label>USDT BEP20 wallet address<input name="wallet_address" required placeholder="Paste your BNB Smart Chain (BEP20) address" /></label>
                    <label>Network confirmation<input value="BNB Smart Chain (BEP20)" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'solana' && <>
                    <label>Solana wallet address<input name="wallet_address" required placeholder="Paste your Solana (SOL) address" /></label>
                    <label>Network confirmation<input value="Solana network" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'bitcoin' && <>
                    <label>Bitcoin wallet address<input name="wallet_address" required placeholder="Paste your BTC receiving address" /></label>
                    <label>Asset / network confirmation<input value="Bitcoin (BTC) network" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'zelle' && <>
                    <label>Zelle registered email or US phone<input name="zelle_contact" required placeholder="Email address or US phone linked to Zelle" /></label>
                    <label>Recipient full name<input name="recipient_name" required placeholder="Name registered with Zelle" /></label>
                  </>}
                  <button className="support-submit-button" type="submit" disabled={withdrawalBusy || workspace.account?.account_status !== 'active'}>{withdrawalBusy ? 'Submitting...' : workspace.account?.account_status === 'active' ? 'Submit withdrawal request' : 'Account activation required'}</button>
                </form>
                <p className="stock-demo-note">Never enter your banking password, card PIN, OTP or wallet recovery phrase. Submitting a request does not mean a payout has been made.</p>
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>WITHDRAWAL HISTORY</span><h3>Your requests</h3></div></div>
                {(workspace.withdrawals || []).length ? (workspace.withdrawals || []).map(item => (
                  <div className="support-contact-item" key={item.id}>
                    <strong>{formatMoney(item.amount, item.currency)} · {item.status.replaceAll('_', ' ').toUpperCase()}</strong>
                    <p>{item.payout_method} · {new Date(item.created_at).toLocaleString()}</p>
                  </div>
                )) : <div className="empty-activity">You have no withdrawal requests yet.</div>}
              </div>
              <p className="stock-demo-note">Withdrawal processing will be enabled after a verified payment and settlement provider is connected. No payout can be made from this page yet.</p>
            </section>
          )}

          {active === 'Notifications' && (
            <section className="dash-panel inner-page">
              <span>YOUR UPDATES</span>
              <h3>Notifications</h3>
              <p>Account alerts and Nexora announcements.</p>
              {[...(workspace.notifications || []).map(item => ({ ...item, kind: 'notification' })), ...(workspace.announcements || []).map(item => ({ ...item, kind: 'announcement' }))].sort((a,b) => new Date(b.created_at || b.published_at) - new Date(a.created_at || a.published_at)).map(item => (
                <article className="support-contact-item" key={item.id}>
                  <strong>{item.title}</strong>
                  <p>{item.body}</p>
                  <small>{new Date(item.created_at || item.published_at).toLocaleString()}</small>
                  {item.kind === 'notification' && <button type="button" className="auth-text-button" disabled={Boolean(item.read_at)} onClick={async () => {
                    try {
                      await markNotificationRead(item.id)
                      setWorkspace(await loadCustomerWorkspace(session.user.id))
                    } catch (error) { setWorkspaceError(error.message || 'Could not update notification.') }
                  }}>{item.read_at ? 'Read' : 'Mark as read'}</button>}
                </article>
              ))}
              {!(workspace.notifications || []).length && !(workspace.announcements || []).length && <div className="empty-activity">You're all caught up. New account updates will appear here.</div>}
            </section>
          )}

          {active === 'Staff Workspace' && (workspace.roles || []).length > 0 && (
            <section className="dash-panel inner-page staff-workspace">
              <span>RESTRICTED STAFF AREA</span>
              <h3>Staff workspace</h3>
              <p>Secure operations for the permissions assigned to your account.</p>
              {staffLoading && <div className="auth-message" role="status">Loading authorized staff records...</div>}
              {staffError && <div className="auth-message" role="alert">{staffError}</div>}
              {staffActionMessage && <div className="auth-message" role="status">{staffActionMessage}</div>}
              <div className="dash-stats">
                <article className="dash-stat"><span>CUSTOMER PROFILES</span><h2>{(staffWorkspace.customers || []).length}</h2><small>Latest 100 profiles</small></article>
                <article className="dash-stat"><span>ACCOUNT RECORDS</span><h2>{(staffWorkspace.accounts || []).length}</h2><small>Latest 100 accounts</small></article>
                {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <article className="dash-stat"><span>WITHDRAWAL REQUESTS</span><h2>{(staffWorkspace.withdrawals || []).length}</h2><small>Latest 100 requests</small></article>}
              </div>

              {(workspace.roles || []).some(role => ['admin','manager'].includes(role)) && <>
                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>MARKET CATALOGUE</span><h3>Add a market instrument</h3></div>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => saveMarketInstrument({
                      symbol: String(values.get('symbol')), name: String(values.get('name')),
                      asset_type: String(values.get('asset_type')), exchange: String(values.get('exchange')),
                      currency: String(values.get('currency')), country_code: String(values.get('country_code')),
                      sector: String(values.get('sector')), description: String(values.get('description')),
                      is_active: values.get('is_active') === 'on',
                    }), 'Market instrument saved.')
                    form.reset()
                  }}>
                    <div className="staff-form-columns">
                      <label>Ticker symbol<input name="symbol" required maxLength="24" placeholder="AAPL" /></label>
                      <label>Instrument name<input name="name" required maxLength="160" placeholder="Apple Inc." /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Asset type<select name="asset_type" defaultValue="equity"><option value="equity">Equity</option><option value="etf">ETF</option><option value="bond">Bond</option><option value="fund">Fund</option><option value="crypto">Crypto</option><option value="index">Index</option><option value="commodity">Commodity</option></select></label>
                      <label>Exchange<input name="exchange" maxLength="80" placeholder="NASDAQ" /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Currency<select name="currency" defaultValue="USD"><option>USD</option><option>NGN</option><option>GBP</option><option>EUR</option></select></label>
                      <label>Country code<input name="country_code" maxLength="3" placeholder="US" /></label>
                    </div>
                    <label>Sector<input name="sector" maxLength="100" placeholder="Technology" /></label>
                    <label>Description<textarea name="description" rows="2" maxLength="2000" /></label>
                    <label className="staff-checkbox-label"><input name="is_active" type="checkbox" defaultChecked /> Active in customer catalogue</label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Save market instrument'}</button>
                  </form>
                  {staffWorkspace.marketInstruments?.map(instrument => <article className="support-contact-item" key={instrument.id}>
                    <strong>{instrument.symbol} · {instrument.name}</strong>
                    <p>{instrument.exchange || 'Exchange not set'} · {instrument.currency} · {instrument.is_active ? 'Active' : 'Hidden'}</p>
                    <button type="button" className="auth-text-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => saveMarketInstrument({ ...instrument, is_active: !instrument.is_active }), instrument.is_active ? 'Instrument hidden from customers.' : 'Instrument activated.')}>{instrument.is_active ? 'Hide instrument' : 'Activate instrument'}</button>
                  </article>)}
                </div>


                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>PRODUCT CATALOGUE</span><h3>Create an investment product</h3></div>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => saveInvestmentProduct({
                      name: String(values.get('name')), category: String(values.get('category')),
                      description: String(values.get('description')), currency: String(values.get('currency')),
                      minimum_amount: Number(values.get('minimum_amount')), risk_level: String(values.get('risk_level')),
                      term_label: String(values.get('term_label')), is_published: values.get('is_published') === 'on',
                    }), 'Investment product saved.')
                    form.reset()
                  }}>
                    <label>Product name<input name="name" required maxLength="120" placeholder="Global Equity Fund" /></label>
                    <label>Category<input name="category" required maxLength="80" placeholder="Equities" /></label>
                    <label>Description<textarea name="description" rows="3" maxLength="4000" placeholder="Explain the product, its risks and terms." /></label>
                    <div className="staff-form-columns">
                      <label>Currency<select name="currency" defaultValue="USD"><option>USD</option><option>NGN</option><option>GBP</option><option>EUR</option></select></label>
                      <label>Minimum amount<input name="minimum_amount" type="number" min="0" step="0.01" defaultValue="0" required /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Risk level<select name="risk_level" defaultValue="moderate"><option value="low">Low</option><option value="moderate">Moderate</option><option value="high">High</option><option value="very_high">Very high</option></select></label>
                      <label>Term label<input name="term_label" maxLength="120" placeholder="Open-ended" /></label>
                    </div>
                    <label className="staff-checkbox-label"><input name="is_published" type="checkbox" /> Publish to customers</label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Save investment product'}</button>
                  </form>
                  <div className="staff-record-list">
                    {staffWorkspace.products?.map(product => <article className="support-contact-item" key={product.id}>
                      <strong>{product.name} · {product.is_published ? 'PUBLISHED' : 'DRAFT'}</strong>
                      <p>{product.category} · Minimum {formatMoney(product.minimum_amount,product.currency)} · {product.risk_level || 'Risk not set'}</p>
                      <button className="auth-text-button" type="button" disabled={staffActionBusy} onClick={() => runStaffAction(() => saveInvestmentProduct({ ...product, is_published: !product.is_published }), product.is_published ? 'Product unpublished.' : 'Product published.')}>{product.is_published ? 'Unpublish' : 'Publish'}</button>
                    </article>)}
                  </div>
                </div>


                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>ADMINISTRATION</span><h3>Staff role management</h3></div>
                  <p>Grant or remove staff permissions. Only administrators can change roles.</p>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => setStaffRole(String(values.get('user_id')), String(values.get('role')), values.get('action') === 'grant'), 'Staff permissions updated.')
                    event.currentTarget.reset()
                  }}>
                    <label>Account
                      <select name="user_id" required defaultValue=""><option value="" disabled>Select a user</option>{(staffWorkspace.staffUsers || []).map(user => <option key={user.user_id} value={user.user_id}>{user.email || user.full_name || user.user_id}</option>)}</select>
                    </label>
                    <label>Role
                      <select name="role" defaultValue="manager"><option value="manager">Manager</option><option value="cashier">Cashier</option><option value="password_support">Password support</option><option value="admin">Administrator</option></select>
                    </label>
                    <label>Action
                      <select name="action" defaultValue="grant"><option value="grant">Grant role</option><option value="revoke">Remove role</option></select>
                    </label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy || !(staffWorkspace.staffUsers || []).length}>{staffActionBusy ? 'Saving...' : 'Save staff access'}</button>
                  </form>
                  <div className="staff-record-list">
                    {(staffWorkspace.staffUsers || []).filter(user => user.roles?.length).map(user => <article className="support-contact-item" key={user.user_id}>
                      <strong>{user.email || user.full_name || 'Nexora user'}</strong>
                      <p>{user.roles.join(' · ')}</p>
                    </article>)}
                  </div>
                </div>

                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>COMMUNICATIONS</span><h3>Publish an announcement</h3></div>
                  <p>Publishing sends an in-app notification to every registered account.</p>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => publishAnnouncement(String(values.get('title')), String(values.get('body'))), 'Announcement published and notifications created.')
                    form.reset()
                  }}>
                    <label>Announcement title<input name="title" maxLength="160" required placeholder="Platform update" /></label>
                    <label>Message<textarea name="body" rows="4" maxLength="4000" required placeholder="Write the update for customers..." /></label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Publishing...' : 'Publish announcement'}</button>
                  </form>
                </div>
              </>}

              {(workspace.roles || []).some(role => ['admin','manager'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>ACCOUNT OPERATIONS</span><h3>Customer account status</h3></div>
                <form className="staff-action-form" onSubmit={event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  runStaffAction(() => setCustomerAccountStatus(String(values.get('user_id')), String(values.get('status'))), 'Customer account status updated.')
                  event.currentTarget.reset()
                }}>
                  <label>Customer<select name="user_id" required defaultValue=""><option value="" disabled>Select a customer</option>{(staffWorkspace.accounts || []).map(account => <option key={account.user_id} value={account.user_id}>{account.account_reference || account.user_id.slice(0,8)} · {account.account_status}</option>)}</select></label>
                  <label>New status<select name="status" defaultValue="active"><option value="pending">Pending</option><option value="active">Active</option><option value="restricted">Restricted</option><option value="closed">Closed</option></select></label>
                  <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Update account status'}</button>
                </form>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>INVESTMENT OPERATIONS</span><h3>Investment order review</h3></div>
                {staffWorkspace.orders?.map(order => <article className="staff-record" key={order.id}>
                  <div><strong>{order.investment_products?.name || 'Investment order'} · {order.status.replaceAll('_',' ').toUpperCase()}</strong><p>{formatMoney(order.amount,order.currency)} · Customer {order.user_id.slice(0,8)}</p><small>{new Date(order.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => reviewInvestmentOrder(order.id,String(values.get('status')),String(values.get('note'))),'Investment order review saved and customer notified.')
                  }}>
                    <select name="status" defaultValue={order.status === 'submitted' ? 'under_review' : order.status}><option value="under_review">Under review</option><option value="approved">Approve request</option><option value="rejected">Reject request</option></select>
                    <input name="note" maxLength="1000" placeholder="Internal note" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Save review</button>
                  </form>
                </article>)}
                {!staffWorkspace.orders?.length && <p className="settings-privacy-note">No investment orders recorded.</p>}
                <p className="stock-demo-note">Approval is not trade execution. Executed status is reserved for a verified trading integration.</p>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>FINANCE OPERATIONS</span><h3>Withdrawal review queue</h3></div>
                {(staffWorkspace.withdrawals || []).map(item => <article className="staff-record" key={item.id}>
                  <div><strong>{formatMoney(item.amount, item.currency)} · {item.status.replaceAll('_',' ').toUpperCase()}</strong><p>Customer {item.user_id.slice(0,8)} · {item.payout_method}</p><p>Destination: {item.payout_details?.destination || 'Not provided'}</p><small>{new Date(item.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => reviewWithdrawal(item.id, String(values.get('status')), String(values.get('note'))), 'Withdrawal review saved. The customer has been notified.')
                  }}>
                    <select name="status" defaultValue={item.status === 'submitted' ? 'under_review' : item.status}><option value="under_review">Under review</option><option value="approved">Approve request</option><option value="rejected">Reject request</option><option value="processing">Processing</option></select>
                    <input name="note" placeholder="Optional staff note" maxLength="1000" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Save review</button>
                  </form>
                </article>)}
                {!(staffWorkspace.withdrawals || []).length && <p className="settings-privacy-note">No withdrawal requests recorded.</p>}
                <p className="stock-demo-note">Staff can review requests but cannot mark them paid. Final payout confirmation must come from a verified payment provider.</p>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','password_support'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>CUSTOMER CARE</span><h3>Support ticket queue</h3></div>
                {(staffWorkspace.tickets || []).map(ticket => <article className="staff-record" key={ticket.id}>
                  <div><strong>{ticket.subject} · {ticket.status.replaceAll('_',' ').toUpperCase()}</strong><p>{ticket.message}</p><small>Customer {ticket.user_id.slice(0,8)} · {new Date(ticket.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => updateSupportTicket(ticket.id, String(values.get('status')), String(values.get('note'))), 'Support ticket updated and customer notified.')
                  }}>
                    <select name="status" defaultValue={ticket.status}><option value="open">Open</option><option value="in_progress">In progress</option><option value="waiting_customer">Waiting for customer</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select>
                    <input name="note" placeholder="Internal note (not sent)" maxLength="1000" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Update ticket</button>
                  </form>
                </article>)}
                {!(staffWorkspace.tickets || []).length && <p className="settings-privacy-note">No support tickets recorded.</p>}
              </div>}

              <div className="settings-group">
                <div className="settings-group-heading"><span>CUSTOMER DIRECTORY</span><h3>Recent customer accounts</h3></div>
                {(staffWorkspace.customers || []).map(customer => {
                  const account = staffWorkspace.accounts.find(item => item.user_id === customer.user_id)
                  return <article className="support-contact-item" key={customer.user_id}>
                    <strong>{customer.full_name || 'Nexora customer'}</strong>
                    <p>{account?.account_reference || 'Account reference pending'} · {account?.account_status || 'Status pending'} · {(customer.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</p>
                    <small>{customer.phone || 'No phone provided'} · Joined {new Date(customer.created_at).toLocaleDateString()}</small>
                    {(staffWorkspace.contacts || []).find(contact => contact.user_id === customer.user_id)?.email && <p>{staffWorkspace.contacts.find(contact => contact.user_id === customer.user_id).email}</p>}
                    {(workspace.roles || []).includes('password_support') && (staffWorkspace.contacts || []).find(contact => contact.user_id === customer.user_id)?.email && <button type="button" className="auth-text-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => sendPasswordResetLink(staffWorkspace.contacts.find(contact => contact.user_id === customer.user_id).email), 'Secure password reset email sent.')}>Send password reset link</button>}
                    
                    {(workspace.roles || []).includes('admin') && customer.tier3_status === 'pending' && <div className="tier-admin-review">
                      <strong>Tier 3 verification pending</strong>
                      <div className="tier-document-links">
                        {customer.identity_document_url && <a href={customer.identity_document_url} target="_blank" rel="noreferrer">View identity document</a>}
                        {customer.proof_of_address_url && <a href={customer.proof_of_address_url} target="_blank" rel="noreferrer">View proof of address</a>}
                      </div>
                      <button type="button" className="support-submit-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => reviewCustomerTier3(customer.user_id, true, ''), 'Tier 3 verification approved.')}>Approve Tier 3</button>
                      <form className="staff-action-form" onSubmit={event => { event.preventDefault(); const note = String(new FormData(event.currentTarget).get('note') || ''); runStaffAction(() => reviewCustomerTier3(customer.user_id, false, note), 'Tier 3 verification declined.'); event.currentTarget.reset() }}>
                        <label>Decline note<input name="note" maxLength="500" placeholder="Reason for declining (required)" required /></label>
                        <button type="submit" className="auth-text-button" disabled={staffActionBusy}>Decline documents</button>
                      </form>
                    </div>}

                    {(workspace.roles || []).includes('admin') && account && <form className="staff-action-form" onSubmit={event => {
                      event.preventDefault()
                      const values = new FormData(event.currentTarget)
                      const amount = Number(values.get('amount'))
                      const description = String(values.get('description') || '')
                      runStaffAction(() => creditCustomerAccount(customer.user_id, amount, description), 'Customer account credited successfully.')
                      event.currentTarget.reset()
                    }}>
                      <label>Credit amount ({account.account_currency})<input name="amount" type="number" min="0.01" max="1000000000" step="0.01" required placeholder="Enter amount" /></label>
                      <label>Credit description<input name="description" maxLength="250" placeholder="Reason for credit (optional)" /></label>
                      <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Processing...' : 'Credit account'}</button>
                    </form>}
                  </article>
                })}
                {!(staffWorkspace.customers || []).length && <p className="settings-privacy-note">No customer profiles are available to this staff account.</p>}
              </div>
              <p className="stock-demo-note">Administrative changes are recorded in the audit log. Password support staff can direct customers to secure password reset; staff never see customer passwords.</p>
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
                    <p>Open My Portfolio from your dashboard to view your portfolio summary.</p>
                  </details>
                  <details className="support-faq">
                    <summary>Are the displayed balances real?</summary>
                    <p>Not yet. Account services are still being configured. The website does not currently hold funds or execute investments.</p>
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

              <div className="settings-group">
                <div className="settings-group-heading"><span>YOUR REQUESTS</span><h3>Support history</h3></div>
                {(workspace.tickets || []).length ? (workspace.tickets || []).map(ticket => (
                  <article className="support-contact-item" key={ticket.id}>
                    <strong>{ticket.subject} · {ticket.status.replaceAll('_', ' ').toUpperCase()}</strong>
                    <p>{ticket.message}</p>
                  </article>
                )) : <p className="settings-privacy-note">Your support requests will appear here after submission.</p>}
              </div>

              <div className="settings-group support-form-card">
                <div className="settings-group-heading">
                  <span>SEND AN ENQUIRY</span>
                  <h3>Contact support</h3>
                </div>
                <form onSubmit={async (event) => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setSupportBusy(true)
                  setSupportMessage('')
                  try {
                    await submitSupportTicket({
                      userId: session.user.id,
                      subject: String(values.get('subject') || ''),
                      message: String(values.get('message') || ''),
                    })
                    form.reset()
                    setSupportMessage('Your support request has been submitted.')
                  } catch (error) {
                    setSupportMessage(error.message || 'Your request could not be submitted.')
                  } finally {
                    setSupportBusy(false)
                  }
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
                    <input type="text" name="subject" placeholder="What do you need help with?" required />
                  </label>
                  <label className="support-message-label">
                    Message
                    <textarea name="message" rows="5" placeholder="Describe your enquiry..." required />
                  </label>
                  <button type="submit" className="support-submit-button" disabled={supportBusy}>{supportBusy ? "Submitting..." : "Submit enquiry"}</button>
                </form>
                {supportMessage && <p className="auth-message" role="status">{supportMessage}</p>}
                <p className="stock-demo-note">Your support request is stored securely in your Nexora account.</p>
              </div>
            </section>
          )}

          <footer className="dash-footer">
            © 2026 Nexora Capital & Investments · Investment involves risk.
          </footer>
        </main>
        <nav className="mobile-bottom-nav" aria-label="Main account navigation">
          <button className={active === 'Overview' ? 'active' : ''} onClick={() => setActive('Overview')}><span>⌂</span><small>Home</small></button>
          <button className={active === 'My Portfolio' ? 'active' : ''} onClick={() => setActive('My Portfolio')}><span>◈</span><small>Wealth</small></button>
          <button className={active === 'Stock Markets' ? 'active' : ''} onClick={() => setActive('Stock Markets')}><span>⌁</span><small>Markets</small></button>
          <button className={active === 'Transactions' ? 'active' : ''} onClick={() => setActive('Transactions')}><span>↔</span><small>Activity</small></button>
          <button className={active === 'My Account' ? 'active' : ''} onClick={() => setActive('My Account')}><span>◎</span><small>Me</small></button>
        </nav>
      </div>
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a className="brand" href="#home" onClick={() => setMobileMenu(false)} aria-label="Nexora Capital home">
          <span className="brand-icon">N</span>
          <span>NEXORA<small>CAPITAL & INVESTMENTS</small></span>
        </a>
        <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation menu" aria-expanded={mobileMenu}>☰</button>
        <div className={`nav-links ${mobileMenu ? "mobile-open" : ""}`}>
          <a href="#home" onClick={() => setMobileMenu(false)}>Home</a>
          <a href="#about" onClick={() => setMobileMenu(false)}>About</a>
          <a href="#markets" onClick={() => setMobileMenu(false)}>Markets</a>
          <a href="#services" onClick={() => setMobileMenu(false)}>Services</a>
          <a href="#register" onClick={() => setMobileMenu(false)}>Contact</a>
        </div>
        <div className="nav-actions">
          <button className="login" onClick={() => { setMobileMenu(false); openAuth('login') }}>Client Login</button>
          <button className="nav-button" onClick={() => { setMobileMenu(false); openAuth('signup') }}>Open an Account</button>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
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

        <section className="stats" id="about">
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
 },
    { flag: '🇹🇷', country: 'Türkiye', code: 'TRY', symbol: '₺' },
  ]
  useEffect(() => {
    let active = true
    const loadRates = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await fetch('https://api.frankfurter.dev/v2/rates?base=USD&quotes=NGN,GBP,EUR,CAD,JPY,CNY,INR,AED,ZAR,GHS,KES,AUD,CHF,BRL,TRY')
        if (!response.ok) throw new Error('Exchange rates are temporarily unavailable.')
        const payload = await response.json()
        const nextRates = {}
        if (Array.isArray(payload)) {
          payload.forEach(item => { if (item.quote && Number.isFinite(Number(item.rate))) nextRates[item.quote] = Number(item.rate) })
          if (payload[0]?.date) setRateDate(payload[0].date)
        } else {
          Object.entries(payload.rates || {}).forEach(([code, value]) => { nextRates[code] = Number(value) })
          if (payload.date) setRateDate(payload.date)
        }
        if (!Object.keys(nextRates).length) throw new Error('No exchange rates were returned.')
        if (active) setRates(nextRates)
      } catch (err) {
        if (active) setError(err.message || 'Exchange rates could not be loaded.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadRates()
    return () => { active = false }
  }, [])
  return <div className="global-market-grid currency-rate-grid">
    {currencies.map(currency => {
      const rate = currency.base ? 1 : rates[currency.code]
      return <article className="global-market-card currency-rate-card" key={currency.code}>
        <span>{currency.flag} {currency.country}</span>
        <h4>{currency.code}</h4>
        <p>{rate != null ? `1 USD = ${currency.symbol}${Number(rate).toLocaleString('en-US', { maximumFractionDigits: 4 })}` : loading ? 'Loading exchange rate…' : 'Rate unavailable'}</p>
        <small>{currency.base ? 'Base currency' : error && rate == null ? 'Please try again later' : rate != null ? `Reference rate · ${rateDate || 'Latest available'}` : 'Daily reference rate'}</small>
      </article>
    })}
  </div>
}

function App() {
  const [page, setPage] = useState('home')
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(false)
  const [authInitializing, setAuthInitializing] = useState(true)
  const [authMode, setAuthMode] = useState('login')
  const [authName, setAuthName] = useState('')
  const [authPhone, setAuthPhone] = useState('')
  const [authCountry, setAuthCountry] = useState(detectSignupCountry)
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [authOtp, setAuthOtp] = useState('')
  const [active, setActiveState] = useState(() => {
    try { return localStorage.getItem('nexora_customer_active_page') || 'Overview' } catch { return 'Overview' }
  })
  const [activeHistory, setActiveHistory] = useState([])
  const setActive = (next) => {
    setActiveHistory(previous => active === next ? previous : [...previous.slice(-19), active])
    setActiveState(next)
  }
  const goBack = () => {
    setActiveHistory(previous => {
      const next = previous[previous.length - 1] || 'Overview'
      setActiveState(next)
      return previous.slice(0, -1)
    })
  }
  const [accountSection, setAccountSection] = useState('menu')
  const [selectedCategory, setSelectedCategory] = useState('technology')
  const [mfaFactors, setMfaFactors] = useState([])
  const [mfaFactorId, setMfaFactorId] = useState('')
  const [mfaChallengeId, setMfaChallengeId] = useState('')
  const [mfaCode, setMfaCode] = useState('')
  const [mfaQr, setMfaQr] = useState('')
  const [mfaSecret, setMfaSecret] = useState('')
  const [mfaBusy, setMfaBusy] = useState(false)
  const [mfaMessage, setMfaMessage] = useState('')
  const [mfaError, setMfaError] = useState('')
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [activityNotifications, setActivityNotifications] = useState(true)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [workspace, setWorkspace] = useState({ profile: null, account: null, positions: [], transactions: [], withdrawals: [], tickets: [], notifications: [], announcements: [], roles: [], products: [], orders: [] })
  const [workspaceLoading, setWorkspaceLoading] = useState(false)
  const [workspaceError, setWorkspaceError] = useState('')
  const [supportBusy, setSupportBusy] = useState(false)
  const [supportMessage, setSupportMessage] = useState('')
  const [staffWorkspace, setStaffWorkspace] = useState({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [] })
  const [staffLoading, setStaffLoading] = useState(false)
  const [staffError, setStaffError] = useState('')
  const [staffActionBusy, setStaffActionBusy] = useState(false)
  const [staffActionMessage, setStaffActionMessage] = useState('')
  const [orderBusy, setOrderBusy] = useState(false)
  const [orderMessage, setOrderMessage] = useState('')
  const [withdrawalBusy, setWithdrawalBusy] = useState(false)
  const [withdrawalMessage, setWithdrawalMessage] = useState('')
  const [selectedWithdrawalMethod, setSelectedWithdrawalMethod] = useState('bank_transfer')
  const [selectedDepositMethod, setSelectedDepositMethod] = useState('')
  const [balanceVisible, setBalanceVisible] = useState(false)
  const [profileBusy, setProfileBusy] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoMessage, setPhotoMessage] = useState('')
  const [tierMessage, setTierMessage] = useState('')
  const [tierBusy, setTierBusy] = useState(false)
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')

  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (mounted) {
        setSession(session)
        setAuthInitializing(false)
        if (session) await continueAfterLogin(session)
      }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      if (event === 'PASSWORD_RECOVERY') { setAuthMode('update'); setAuthMessage('Choose a new password for your account.'); setPage('auth') }
      else if (event === 'SIGNED_OUT') { setPage('home'); setMfaCode(''); setMfaChallengeId('') }
    })
    return () => { mounted = false; subscription.unsubscribe() }
  }, [])

  const resendSignupCode = async () => {
    setAuthLoading(true)
    setAuthMessage('')
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email: authEmail.trim() })
      if (error) throw error
      setAuthMessage('A new verification code has been sent. Check your inbox.')
    } catch (error) {
      setAuthMessage(error.message || 'A new code could not be sent. Please wait and try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  const openAuth = (mode) => {
    setAuthMode(mode)
    setAuthOtp('')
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

  const continueAfterLogin = async (activeSession) => {
    try {
      const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      if (error) throw error
      if (data.nextLevel === 'aal2' && data.currentLevel !== 'aal2') {
        const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors()
        if (factorsError) throw factorsError
        const factor = factors.totp.find(item => item.status === 'verified')
        if (!factor) throw new Error('An authenticator is required, but no verified factor was found.')
        const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: factor.id })
        if (challengeError) throw challengeError
        setMfaFactorId(factor.id)
        setMfaChallengeId(challenge.id)
        setMfaCode('')
        setMfaError('')
        setPage('mfa')
      } else {
        setPage('dashboard')
      }
    } catch (error) {
      setMfaError(error.message || 'Could not check authenticator status.')
      setPage('mfa')
    }
  }

  const submitMfaChallenge = async (event) => {
    event.preventDefault()
    if (!mfaFactorId || !mfaChallengeId || !mfaCode.trim()) return
    setMfaBusy(true)
    setMfaError('')
    try {
      const { error } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: mfaChallengeId,
        code: mfaCode.trim(),
      })
      if (error) throw error
      setMfaCode('')
      setMfaChallengeId('')
      setMfaError('')
      setPage('dashboard')
      setActive('Overview')
    } catch (error) {
      setMfaError(error.message || 'The authenticator code was not accepted.')
    } finally {
      setMfaBusy(false)
    }
  }

  const loadMfaFactors = async () => {
    const { data, error } = await supabase.auth.mfa.listFactors()
    if (error) throw error
    const factors = data.totp || []
    setMfaFactors(factors)
    return factors
  }

  const startAuthenticatorSetup = async () => {
    setMfaBusy(true)
    setMfaMessage('')
    setMfaError('')
    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'Nexora Authenticator',
      })
      if (error) throw error
      setMfaFactorId(data.id)
      setMfaQr(data.totp.qr_code)
      setMfaSecret(data.totp.secret)
      setMfaMessage('Scan the QR code with your authenticator app, then enter its current 6-digit code below.')
    } catch (error) {
      setMfaError(error.message || 'Could not start authenticator setup.')
    } finally {
      setMfaBusy(false)
    }
  }

  const verifyAuthenticatorSetup = async (event) => {
    event.preventDefault()
    if (!mfaFactorId || !mfaCode.trim()) return
    setMfaBusy(true)
    setMfaError('')
    try {
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: mfaFactorId })
      if (challengeError) throw challengeError
      const { error } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challenge.id,
        code: mfaCode.trim(),
      })
      if (error) throw error
      setMfaQr('')
      setMfaSecret('')
      setMfaCode('')
      setMfaFactorId('')
      setMfaMessage('Authenticator enabled successfully. You will need a code from your authenticator app when signing in.')
      await loadMfaFactors()
    } catch (error) {
      setMfaError(error.message || 'The code could not be verified. Try the latest code from your app.')
    } finally {
      setMfaBusy(false)
    }
  }

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    setAuthLoading(true)
    setAuthMessage('')
    try {
      if (authMode === 'verify') {
        const { data, error } = await supabase.auth.verifyOtp({ email: authEmail.trim(), token: authOtp.trim(), type: 'email' })
        if (error) throw error
        setAuthOtp('')
        setSession(data.session)
        await continueAfterLogin(data.session)
      } else if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: {
            data: { full_name: authName.trim(), phone: `${signupCountries.find(country => country.code === authCountry)?.dial || ''}${authPhone.replace(/\D/g, '').replace(/^0+/, '')}`, country_code: authCountry },
            emailRedirectTo: window.location.origin + import.meta.env.BASE_URL,
          },
        })
        if (error) throw error
        if (data.session) { setSession(data.session); await continueAfterLogin(data.session) }
        else { setAuthMode('verify'); setAuthMessage('We sent a 6-digit verification code to your email. Enter it below to activate your account.') }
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
        await continueAfterLogin(data.session)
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
    setActiveState('Overview')
    setActiveHistory([])
    try { localStorage.removeItem('nexora_customer_active_page') } catch {}
    window.scrollTo(0, 0)
  }

  const displayName = session?.user?.user_metadata?.full_name || session?.user?.email?.split('@')[0] || 'Nexora Member'
  const nameParts = displayName.trim().split(/\s+/).filter(Boolean)
  const initials = nameParts.map(part => part[0]).join('').slice(0, 2).toUpperCase()
  const profileAvatarUrl = workspace.profile?.avatar_path ? supabase.storage.from('profile-photos').getPublicUrl(workspace.profile.avatar_path).data.publicUrl : ''
  const completedTotal = (types) => (workspace.transactions || []).filter(item => types.includes(item.transaction_type) && item.status === 'completed').reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const accountCurrency = workspace.account?.account_currency || 'USD'

  useEffect(() => {
    if (session?.user?.id && page === 'dashboard') {
      try { localStorage.setItem('nexora_customer_active_page', active) } catch {}
    }
  }, [active, session?.user?.id, page])

  useEffect(() => {
    if (active !== 'My Account') setAccountSection('menu')
  }, [active])

  useEffect(() => {
    if (active === 'Settings' && session) {
      loadMfaFactors().catch(error => setMfaError(error.message || 'Could not load authenticator status.'))
    }
  }, [active, session])

  useEffect(() => {
    if (!session?.user?.id) {
      setWorkspace({ profile: null, account: null, positions: [], transactions: [], withdrawals: [], tickets: [], notifications: [], announcements: [], roles: [] })
      return
    }
    let activeRequest = true
    setWorkspaceLoading(true)
    setWorkspaceError('')
    loadCustomerWorkspace(session.user.id)
      .then(data => { if (activeRequest) setWorkspace(data) })
      .catch(error => { if (activeRequest) setWorkspaceError(error.message || 'Could not load your account information.') })
      .finally(() => { if (activeRequest) setWorkspaceLoading(false) })
    return () => { activeRequest = false }
  }, [session?.user?.id, active])

  useEffect(() => {
    const staffRoles = (workspace.roles || []).filter(role => ['admin', 'manager', 'cashier', 'password_support'].includes(role))
    if (!session?.user?.id || !staffRoles.length) {
      setStaffWorkspace({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [] })
      return
    }
    let activeRequest = true
    setStaffLoading(true)
    setStaffError('')
    loadStaffWorkspace(staffRoles)
      .then(data => { if (activeRequest) setStaffWorkspace(data) })
      .catch(error => { if (activeRequest) setStaffError(error.message || 'Staff records could not be loaded.') })
      .finally(() => { if (activeRequest) setStaffLoading(false) })
    return () => { activeRequest = false }
  }, [session?.user?.id, (workspace.roles || []).join('|')])

  const refreshStaffWorkspace = async () => {
    const refreshed = await loadCustomerWorkspace(session.user.id)
    setWorkspace(refreshed)
    if ((refreshed.roles || []).length) setStaffWorkspace(await loadStaffWorkspace(refreshed.roles))
    else setStaffWorkspace({ customers: [], accounts: [], withdrawals: [], transactions: [], tickets: [], staffUsers: [], products: [], orders: [], contacts: [], marketInstruments: [] })
  }

  const runStaffAction = async (action, message) => {
    setStaffActionBusy(true)
    setStaffActionMessage('')
    setStaffError('')
    try {
      await action()
      await refreshStaffWorkspace()
      setStaffActionMessage(message)
    } catch (error) {
      setStaffActionMessage(error.message || 'The staff action could not be completed.')
    } finally {
      setStaffActionBusy(false)
    }
  }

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
          <h1>{authMode === 'signup' ? 'Create your account.' : authMode === 'verify' ? 'Verify your email.' : authMode === 'reset' ? 'Reset your password.' : authMode === 'update' ? 'Choose a new password.' : 'Welcome back.'}</h1>
          <p className="auth-intro">{authMode === 'signup' ? 'Register with your email to access your Nexora customer portal.' : authMode === 'verify' ? `Enter the 6-digit code sent to ${authEmail}.` : authMode === 'reset' ? 'Enter your email address and we will send a password reset link.' : authMode === 'update' ? 'Create a new password to secure your account.' : 'Sign in securely to continue to your customer portal.'}</p>
          <form className="auth-form" onSubmit={handleAuthSubmit}>
            {authMode === 'signup' && <label>Full name<input type="text" autoComplete="name" value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Your full name" required /></label>}\n            {authMode === 'signup' && <><label>Country<select value={authCountry} onChange={(event) => setAuthCountry(event.target.value)} required><option value="" disabled>Select your country</option>{signupCountries.map(country => <option key={country.code} value={country.code}>{country.name} ({country.dial})</option>)}</select></label><label>Phone number<input type="tel" autoComplete="tel-national" inputMode="tel" value={authPhone} onChange={(event) => setAuthPhone(event.target.value.replace(/[^0-9 ]/g, '').slice(0, 18))} placeholder="Enter your phone number" required /></label></>}
            {authMode !== 'update' && <label>Email address<input type="email" autoComplete="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="you@example.com" required disabled={authMode === 'verify'} /></label>}
            {authMode === 'verify' && <label>Email verification code<input type="text" inputMode="numeric" autoComplete="one-time-code" value={authOtp} onChange={(event) => setAuthOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Enter 6-digit code" minLength={6} maxLength={6} pattern="[0-9]{6}" required /></label>}
            {authMode !== 'reset' && authMode !== 'verify' && <label>Password<input type="password" autoComplete={authMode === 'signup' || authMode === 'update' ? 'new-password' : 'current-password'} value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} placeholder="At least 8 characters" minLength={8} required /></label>}
            {authMode === 'login' && <button type="button" className="auth-text-button" onClick={() => openAuth('reset')}>Forgot password?</button>}
            {authMessage && <div className="auth-message" role="status">{authMessage}</div>}
            <button className="auth-submit" type="submit" disabled={authLoading}>{authLoading ? 'Please wait...' : authMode === 'signup' ? 'Create account' : authMode === 'verify' ? 'Verify email' : authMode === 'reset' ? 'Send reset link' : authMode === 'update' ? 'Update password' : 'Log in securely'}</button>
            {authMode === 'verify' && <button type="button" className="auth-text-button" onClick={resendSignupCode} disabled={authLoading}>Resend verification code</button>}
          </form>
          <div className="auth-switch">{authMode === 'signup' ? <>Already registered? <button onClick={() => openAuth('login')}>Log in</button></> : authMode === 'verify' ? <>Entered the wrong email? <button onClick={() => openAuth('signup')}>Go back</button></> : authMode === 'reset' ? <>Remembered your password? <button onClick={() => openAuth('login')}>Back to login</button></> : authMode === 'update' ? <>Password reset? <button onClick={goDashboard}>Return to account</button></> : <>New to Nexora? <button onClick={() => openAuth('signup')}>Create an account</button></>}</div>
          <button className="auth-back" onClick={goHome}>← Back to website</button>
          <p className="auth-disclaimer">Nexora is currently being configured. Deposits, withdrawals and investment services are not connected yet.</p>
        </div>
      </div>
    )
  }

  if (page === 'mfa') {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <a className="brand auth-brand" href="#home" onClick={(event) => { event.preventDefault(); goHome() }}><span className="brand-icon">N</span><span>NEXORA<small>CAPITAL & INVESTMENTS</small></span></a>
          <span className="eyebrow">EXTRA ACCOUNT SECURITY</span>
          <h1>Verify it's you.</h1>
          <p className="auth-intro">Enter the current 6-digit code from your authenticator app to finish signing in.</p>
          <form className="auth-form" onSubmit={submitMfaChallenge}>
            <label>Authenticator code<input inputMode="numeric" autoComplete="one-time-code" value={mfaCode} onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" minLength={6} maxLength={6} required /></label>
            {mfaError && <div className="auth-message" role="alert">{mfaError}</div>}
            <button className="auth-submit" type="submit" disabled={mfaBusy || mfaCode.length !== 6}>{mfaBusy ? 'Verifying...' : 'Verify and continue'}</button>
          </form>
          <button className="auth-back" onClick={handleSignOut}>Cancel and sign out</button>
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
            <div className="avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
            <div className="dash-profile-status">
              <small>{workspace.account?.account_status === 'active' ? 'Active customer' : 'Account setup in progress'}</small>
            </div>
            <button type="button" className="dash-profile-initials" onClick={() => setActive('My Account')} aria-label="Open your profile and account details">{initials}</button>
          </div>

          <span className="dash-label">WORKSPACE</span>
          {['Overview', 'My Portfolio', 'Investment Products', 'Stock Markets', 'Transactions', 'Withdrawals', 'Notifications'].map(item => (
            <button
              key={item}
              className={`dash-link ${active === item ? 'selected' : ''}`}
              onClick={() => setActive(item)}
            >
              {item === 'Overview' ? '⌂' : item === 'My Portfolio' ? '◈' : item === 'Stock Markets' ? '⌁' : item === 'Investment Products' ? '◉' : '↔'}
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

          {(workspace.roles || []).length > 0 && (
            <>
              <span className="dash-label">STAFF</span>
              <button className={`dash-link ${active === 'Staff Workspace' ? 'selected' : ''}`} onClick={() => setActive('Staff Workspace')}>▦ <span>Staff Workspace</span></button>
            </>
          )}

          <button className="dash-link logout" onClick={handleSignOut}>
            ↪ <span>Sign out</span>
          </button>
        </aside>

        <main className="dash-main">
          <header className="dash-topbar">
            <div className="dash-heading-group">
              <button type="button" className="dash-back-button" onClick={goBack} aria-label="Go back">← Back</button>
              <div>
                <span className="dash-greeting">NEXORA CUSTOMER PORTAL</span>
                <h2>{active}</h2>
              </div>
            </div>
            <div className="dash-top-actions">
              <button
                type="button"
                className="notification-bell"
                aria-label={`Open notifications${(workspace.notifications || []).filter(item => !item.read_at).length ? `, ${(workspace.notifications || []).filter(item => !item.read_at).length} unread` : ''}`}
                title="Notifications"
                onClick={() => setActive('Notifications')}
              >
                <span aria-hidden="true">♧</span>
                {(workspace.notifications || []).filter(item => !item.read_at).length > 0 && <i>{(workspace.notifications || []).filter(item => !item.read_at).length > 9 ? '9+' : (workspace.notifications || []).filter(item => !item.read_at).length}</i>}
              </button>
              <span className="demo-badge">{workspace.account?.account_status?.toUpperCase() || 'ACCOUNT SETUP'}</span>
              <div className="avatar small-avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
            </div>
          </header>

          {workspaceError && <div className="auth-message" role="alert">{workspaceError}</div>}
          {workspaceLoading && <div className="auth-message" role="status">Refreshing your account records...</div>}

          {active === 'Overview' && (
            <>
              <section className="dash-stats">
                <article className="dash-stat">
                  <span>PORTFOLIO VALUE</span>
                  <h2>{formatMoney(calculatePortfolioValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>{(workspace.positions || []).length} recorded holdings</small>
                </article>
                <article className="dash-stat">
                  <span>AVAILABLE BALANCE</span>
                  <h2>{workspace.account?.account_status === 'active' ? formatMoney(workspace.availableBalance, workspace.account?.account_currency || 'USD') : '—'}</h2>
                  <small>{workspace.account?.account_status === 'active' ? 'After open withdrawal requests' : 'Available after account activation'}</small>
                </article>
                <article className="dash-stat">
                  <span>TOTAL INVESTED</span>
                  <h2>{formatMoney(calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>Based on recorded portfolio positions</small>
                </article>
                {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                  <article className="dash-stat bonus-balance-stat">
                    <span>BONUS</span>
                    <h2>{formatMoney(100, 'USD')}</h2>
                    <small>Pending · $100 qualifying deposit required</small>
                  </article>
                )}
              </section>

              <section className="mobile-service-grid" aria-label="Quick banking services">
                <button onClick={() => setActive('Deposits')}><span className="mobile-service-icon">＋</span><strong>Deposit</strong></button>
                <button onClick={() => setActive('Withdrawals')}><span className="mobile-service-icon">⇧</span><strong>Withdraw</strong></button>
                <button onClick={() => setActive('Investment Products')}><span className="mobile-service-icon">▤</span><strong>Invest</strong></button>
                <button onClick={() => setActive('Stock Markets')}><span className="mobile-service-icon">⌁</span><strong>Markets</strong></button>
                <button onClick={() => setActive('Transactions')}><span className="mobile-service-icon">↔</span><strong>History</strong></button>
              </section>

              <section className="dash-content-grid">
                <article className="dash-panel portfolio-panel">
                  <div className="panel-heading">
                    <div>
                      <span>INVESTMENT OVERVIEW</span>
                      <h3>Portfolio performance</h3>
                    </div>
                    <span className="period-tag">SETUP IN PROGRESS</span>
                  </div>
                  <div className="empty-chart">
                    <div className="chart-line">◇</div>
                    <strong>{(workspace.positions || []).length ? 'Your portfolio is taking shape' : 'Your investment journey begins here'}</strong>
                    <p>{(workspace.positions || []).length ? 'Your recorded holdings and market valuations are shown in My Portfolio.' : 'Your portfolio activity will appear here after verified investment records are added.'}</p>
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
                  {(workspace.transactions || []).length ? `${(workspace.transactions || []).length} transaction records are available in your account.` : 'No transactions yet. Your account activity will appear here.'}
                </div>
              </section>
            </>
          )}

          {active === 'My Portfolio' && (
            <section className="portfolio-page">
              <div className="portfolio-page-heading">
                <div>
                  <span>WEALTH MANAGEMENT</span>
                  <h3>My Portfolio</h3>
                  <p>View your recorded investments, holdings and portfolio activity in one place.</p>
                </div>
                <div className="portfolio-page-actions">
                  <button className="portfolio-outline-button" onClick={() => setActive('Stock Markets')}>Explore markets</button>
                  <button className="portfolio-primary-button" onClick={() => setActive('Investment Products')}>Explore investments</button>
                </div>
              </div>

              <div className="portfolio-summary-grid">
                <article className="portfolio-summary-card portfolio-value-card">
                  <span>TOTAL PORTFOLIO VALUE</span>
                  <h2>{formatMoney(calculatePortfolioValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>{(workspace.positions || []).length} recorded holdings</small>
                </article>
                <article className="portfolio-summary-card">
                  <span>AMOUNT INVESTED</span>
                  <h2>{formatMoney(calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD')}</h2>
                  <small>From recorded position cost basis</small>
                </article>
                <article className="portfolio-summary-card">
                  <span>UNREALISED PROFIT / LOSS</span>
                  <h2>{(workspace.positions || []).length && workspace.positions.every(position => {
                    const quote = position.market_instruments?.market_quotes
                    return Number((Array.isArray(quote) ? quote[0]?.price : quote?.price) || 0) > 0
                  }) ? formatMoney(calculatePortfolioValue(workspace.positions) - calculateInvestedValue(workspace.positions), workspace.account?.account_currency || 'USD') : '—'}</h2>
                  <small>Shown when current market quotes are available</small>
                </article>
              </div>

              <div className="portfolio-section-card">
                <div className="portfolio-section-heading">
                  <div><span>YOUR ASSETS</span><h4>Holdings</h4></div>
                  <span className="portfolio-count">{(workspace.positions || []).length} positions</span>
                </div>
                {workspaceLoading ? (
                  <div className="portfolio-empty-state"><strong>Loading your holdings…</strong><p>Your latest portfolio records are being retrieved.</p></div>
                ) : (workspace.positions || []).length ? (
                  <div className="portfolio-holdings-list">
                    {(workspace.positions || []).map(position => {
                      const quoteRecord = position.market_instruments?.market_quotes
                      const currentPrice = Number((Array.isArray(quoteRecord) ? quoteRecord[0]?.price : quoteRecord?.price) || 0)
                      const quantity = Number(position.quantity || 0)
                      const cost = Number(position.average_cost || 0)
                      const marketValue = quantity * (currentPrice > 0 ? currentPrice : cost)
                      const title = position.market_instruments?.name || position.investment_products?.name || 'Investment holding'
                      const symbol = position.market_instruments?.symbol || position.currency || 'ASSET'
                      return (
                        <article className="portfolio-holding-row" key={position.id}>
                          <div className="portfolio-asset-icon">{title.slice(0,1).toUpperCase()}</div>
                          <div className="portfolio-asset-name"><strong>{title}</strong><small>{symbol} · {position.position_status?.replaceAll('_',' ') || 'open'}</small></div>
                          <div className="portfolio-holding-metric"><small>Quantity</small><strong>{quantity.toLocaleString('en-US', { maximumFractionDigits: 6 })}</strong></div>
                          <div className="portfolio-holding-metric"><small>Average cost</small><strong>{formatMoney(cost, position.currency || 'USD')}</strong></div>
                          <div className="portfolio-holding-metric"><small>{currentPrice > 0 ? 'Market value' : 'Recorded cost value'}</small><strong>{formatMoney(marketValue, position.currency || 'USD')}</strong></div>
                        </article>
                      )
                    })}
                  </div>
                ) : (
                  <div className="portfolio-empty-state">
                    <div className="portfolio-empty-icon">◈</div>
                    <strong>Your portfolio is ready for your first holding</strong>
                    <p>When an investment is reviewed and recorded in your account, it will appear here with its quantity, cost and available market valuation.</p>
                    <div className="portfolio-empty-actions">
                      <button className="portfolio-primary-button" onClick={() => setActive('Investment Products')}>Browse investment products</button>
                      <button className="portfolio-outline-button" onClick={() => setActive('Stock Markets')}>View markets</button>
                    </div>
                  </div>
                )}
              </div>

              <div className="portfolio-section-card">
                <div className="portfolio-section-heading">
                  <div><span>PORTFOLIO ACTIVITY</span><h4>Investment requests</h4></div>
                  <button className="portfolio-text-button" onClick={() => setActive('Investment Products')}>Explore products →</button>
                </div>
                {(workspace.orders || []).length ? (
                  <div className="portfolio-orders-list">
                    {(workspace.orders || []).slice(0,5).map(order => (
                      <article className="portfolio-order-row" key={order.id}>
                        <div><strong>{order.investment_products?.name || order.market_instruments?.name || order.market_instruments?.symbol || 'Investment request'}</strong><small>{new Date(order.created_at).toLocaleDateString()}</small></div>
                        <strong>{formatMoney(order.amount, order.currency)}</strong>
                        <span className={`portfolio-order-status status-${order.status}`}>{order.status.replaceAll('_',' ')}</span>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="portfolio-activity-empty">No investment requests yet. Your submitted product and market requests, with their review status, will appear here.</div>
                )}
              </div>
              <p className="portfolio-disclaimer">Portfolio figures are calculated from records in your account. Market values and profit/loss are shown only when current quote data is available. Investment values can rise or fall.</p>
            </section>
          )}

          {active === 'Investment Products' && (
            <section className="dash-panel inner-page">
              <span>INVESTMENT OPPORTUNITIES</span>
              <h3>Investment products</h3>
              <p>Review product information and submit an investment request for staff review.</p>
              {orderMessage && <div className="auth-message" role="status">{orderMessage}</div>}
              <div className="product-grid">
                {(workspace.products || []).map(product => <article className="investment-product-card" key={product.id}>
                  <div className="product-card-top"><span>{product.category}</span><span className="market-status">{(product.risk_level || 'RISK NOT SET').replaceAll('_',' ').toUpperCase()}</span></div>
                  <h3>{product.name}</h3>
                  <p>{product.description || 'Product information will be updated by Nexora.'}</p>
                  <div className="product-meta"><span>Minimum</span><strong>{Number(product.minimum_amount) > 0 ? formatMoney(product.minimum_amount, product.currency) : 'To be confirmed'}</strong></div>
                  <div className="product-meta"><span>Currency</span><strong>{product.currency}</strong></div>
                  {product.term_label && <div className="product-meta"><span>Term</span><strong>{product.term_label}</strong></div>}
                  {Number(product.minimum_amount) > 0 ? <form className="staff-action-form" onSubmit={async event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    setOrderBusy(true)
                    setOrderMessage('')
                    try {
                      await submitInvestmentOrder({ userId: session.user.id, productId: product.id, amount: Number(values.get('amount')), currency: product.currency, note: String(values.get('note') || '') })
                      const updated = await loadCustomerWorkspace(session.user.id)
                      setWorkspace(updated)
                      setOrderMessage('Your investment request has been submitted for review. No funds have been taken.')
                      form.reset()
                    } catch (error) {
                      setOrderMessage(error.message || 'Your investment request could not be submitted.')
                    } finally {
                      setOrderBusy(false)
                    }
                  }}>
                    <label>Amount ({product.currency})<input name="amount" type="number" min={product.minimum_amount} step="0.01" required placeholder={String(product.minimum_amount)} /></label>
                    <label>Note (optional)<input name="note" maxLength="500" placeholder="Add a note for the team" /></label>
                    <button className="support-submit-button" type="submit" disabled={orderBusy || workspace.account?.account_status !== 'active'}>{orderBusy ? 'Submitting...' : workspace.account?.account_status === 'active' ? 'Request investment' : 'Account activation required'}</button>
                  </form> : <p className="stock-demo-note">Investment details and minimum amount are being configured. Requests are not yet available.</p>}
                </article>)}
                {!(workspace.products || []).length && <div className="empty-activity">Investment products are being prepared. Published opportunities will appear here when available.</div>}
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>YOUR REQUESTS</span><h3>Investment request history</h3></div></div>
                {(workspace.orders || []).map(order => <article className="support-contact-item" key={order.id}>
                  <strong>{order.investment_products?.name || 'Investment request'} · {order.status.replaceAll('_',' ').toUpperCase()}</strong>
                  <p>{formatMoney(order.amount,order.currency)} · {new Date(order.created_at).toLocaleString()}</p>
                </article>)}
                {!(workspace.orders || []).length && <p className="settings-privacy-note">No investment requests have been submitted yet.</p>}
              </div>
              <p className="stock-demo-note">Submitting a request does not execute a trade or debit your account. Execution will only be enabled after the appropriate regulated investment and settlement services are connected.</p>
            </section>
          )}

          {active === 'Stock Markets' && (
            <section className="dash-panel inner-page market-page">
              <header className="market-page-header">
                <div>
                  <span className="market-page-eyebrow">NEXORA · INVESTMENT MARKETS</span>
                  <h3>Explore the markets</h3>
                  <p>Browse listed companies and configured instruments, then submit an investment request for team review.</p>
                </div>
                <div className="market-page-mark" aria-hidden="true">N</div>
              </header>
              <div className="market-data-disclaimer"><span className="market-data-dot"></span> Market data connected <span>·</span> Delayed quotes; some listings awaiting coverage</div>
              {orderMessage && <div className="auth-message" role="status">{orderMessage}</div>}
              <div className="market-overview">
                <div className="market-overview-heading">
                  <div>
                    <span>GLOBAL EXCHANGES</span>
                    <h3>World market overview</h3>
                  </div>
                  <span className="market-status">REFERENCE MARKETS</span>
                </div>

                <div className="global-market-grid">
                  <article className="global-market-card">
                    <span>🇺🇸 United States</span>
                    <h4>S&P 500</h4>
                    <p>US equities market</p>
                    <small>Reference index · Quote unavailable</small>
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
                  <span className="category-eyebrow">NEXORA MARKET CATALOGUE</span>
                  <h3>Connected market instruments</h3>
                  <p>Explore available market instruments, review the latest available prices and send an investment request to our team.</p>
                  <div className="stock-list">
                    {(workspace.instruments || []).map(instrument => {
                      const quoteRecord = instrument.market_quotes
                      const quote = Array.isArray(quoteRecord) ? quoteRecord[0] : quoteRecord
                      const saved = workspace.watchlist.some(item => item.instrument_id === instrument.id)
                      return <article className="stock-list-card instrument-card" key={instrument.id}>
                        <div className="stock-company-info"><strong>{instrument.symbol}</strong><div><h4>{instrument.name}</h4><span>{instrument.exchange || instrument.asset_type}</span></div></div>
                        <div className="stock-currency instrument-quote"><span>{quote?.price != null ? formatMoney(quote.price,instrument.currency) : '—'}</span><small>{quote?.as_of ? `Updated ${new Date(quote.as_of).toLocaleString()}${quote.is_delayed ? ' · Delayed' : ''}` : 'Quote unavailable'}</small>{quote?.change_percent != null && <small className={Number(quote.change_percent) >= 0 ? 'market-change-positive' : 'market-change-negative'}>{Number(quote.change_percent) > 0 ? '+' : ''}{Number(quote.change_percent).toFixed(2)}% today</small>}</div>
                        <button className="watchlist-action" type="button" onClick={async () => {
                          try {
                            if (saved) {
                              const row = workspace.watchlist.find(item => item.instrument_id === instrument.id)
                              await removeFromWatchlist(row.id)
                            } else await addToWatchlist(session.user.id,instrument.id)
                            setWorkspace(await loadCustomerWorkspace(session.user.id))
                          } catch (error) { setWorkspaceError(error.message || 'Watchlist could not be updated.') }
                        }}>{saved ? 'Remove from watchlist' : 'Add to watchlist'}</button>
                        <details className="market-request-details">
                          <summary>Request investment review</summary>
                          <form className="market-request-form" onSubmit={async event => {
                          event.preventDefault()
                          const form = event.currentTarget
                          const values = new FormData(form)
                          setOrderBusy(true)
                          setOrderMessage('')
                          try {
                            await submitInvestmentOrder({ userId: session.user.id, instrumentId: instrument.id, amount: Number(values.get('amount')), currency: instrument.currency, note: String(values.get('note') || ''), orderType: 'buy' })
                            setWorkspace(await loadCustomerWorkspace(session.user.id))
                            setOrderMessage('Your market investment request has been sent to our team. It remains pending review; no trade or account debit has taken place.')
                            form.reset()
                          } catch (error) {
                            setOrderMessage(error.message || 'Your market request could not be submitted.')
                          } finally {
                            setOrderBusy(false)
                          }
                        }}>
                          <label>Investment amount ({instrument.currency})<input name="amount" type="number" min="0.01" step="0.01" required placeholder="Enter amount" /></label>
                          <label>Message to investment team <span className="optional-label">Optional</span><input name="note" maxLength="500" placeholder="Add a note or instruction" /></label>
                          <button className="market-request-button" type="submit" disabled={orderBusy || workspace.account?.account_status !== 'active'}>{orderBusy ? 'Sending request…' : workspace.account?.account_status === 'active' ? 'Send investment request' : 'Account activation required'}</button>
                          </form>
                        </details>
                      </article>
                    })}
                    {!(workspace.instruments || []).length && <div className="empty-activity">The market catalogue is being configured. Instruments added by Nexora administrators will appear here.</div>}
                  </div>
                </section>
                <section className="stock-category-section">
                  <span className="category-eyebrow">YOUR SAVED MARKETS</span>
                  <h3>Watchlist</h3>
                  {(workspace.watchlist || []).map(item => <article className="support-contact-item" key={item.id}>
                    <strong>{item.market_instruments?.symbol || 'Instrument'} · {item.market_instruments?.name || 'Market item'}</strong>
                    <p>{item.market_instruments?.exchange || 'Exchange not set'} · {item.market_instruments?.currency || ''}</p>
                  </article>)}
                  {!(workspace.watchlist || []).length && <p className="settings-privacy-note">Add instruments to your watchlist to keep them together.</p>}
                </section>
                <div className="empty-activity">
                  Market catalogue only. Live quotes, order execution and settlement are not connected.
                </div>
              </div>
            </section>
          )}

          {active === 'Deposits' && (
            <section className="dash-panel inner-page">
              <span>ACCOUNT SERVICES</span>
              <h3>Deposit</h3>
              <p>Review the status of deposit services for your Nexora account.</p>
              <div className="deposit-bonus-reminder">
                <strong>Tier 1 welcome bonus: $100</strong>
                <p>A qualifying deposit of at least $100 is required. Deposit services are not yet active, so no payment should be sent until verified instructions are displayed here.</p>
              </div>
              <div className="settings-group deposit-methods-panel">
                <div className="settings-group-heading"><span>ADD FUNDS</span><h3>Choose a deposit method</h3></div>
                <p>Select your preferred method. Payment instructions will be added after the receiving accounts and processing arrangements are configured.</p>
                <div className="deposit-method-grid">
                  {[
                    { name: 'Bank Transfer', detail: 'Domestic bank payment', icon: '↗' },
                    { name: 'Western Union', detail: 'International money transfer', icon: 'W' },
                    { name: 'Zelle', detail: 'US bank-to-bank payments', icon: 'Z' },
                    { name: 'Venmo', detail: 'Digital wallet payments', icon: 'V' },
                    { name: 'Gift Card', detail: 'Gift card deposit option', icon: '▧' },
                  ].map(method => (
                    <button type="button" key={method.name} className={`deposit-method-card ${selectedDepositMethod === method.name ? 'selected' : ''}`} onClick={() => setSelectedDepositMethod(method.name)}>
                      <span className="deposit-method-icon">{method.icon}</span>
                      <span className="deposit-method-copy"><strong>{method.name}</strong><small>{method.detail}</small></span>
                      <span className="deposit-method-status">Coming soon</span>
                    </button>
                  ))}
                </div>
                {selectedDepositMethod && (
                  <div className="deposit-method-notice" role="status">
                    <strong>{selectedDepositMethod}</strong>
                    <p>This deposit method is being configured. No payment details or transfer instructions are available yet. Please do not send money or gift cards.</p>
                  </div>
                )}
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>ACCOUNT RECORDS</span><h3>Recent deposits</h3></div></div>
                {(workspace.transactions || []).filter(item => item.transaction_type === 'deposit').length ? (workspace.transactions || []).filter(item => item.transaction_type === 'deposit').map(item => (
                  <article className="support-contact-item" key={item.id}>
                    <strong>{formatMoney(item.amount,item.currency)} · {item.status.toUpperCase()}</strong>
                    <p>{item.description || item.reference || 'Account deposit'} · {new Date(item.created_at).toLocaleString()}</p>
                  </article>
                )) : <div className="empty-activity">No deposit records yet.</div>}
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
                  <h2>{formatMoney(completedTotal(['deposit']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card">
                  <span>TOTAL WITHDRAWALS</span>
                  <h2>{formatMoney(completedTotal(['withdrawal']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card">
                  <span>INVESTMENT ACTIVITY</span>
                  <h2>{formatMoney(completedTotal(['investment','redemption']), accountCurrency)}</h2>
                  <small>{accountCurrency} · Completed ledger records</small>
                </article>
                <article className="transaction-summary-card bonus-total-card">
                  <span>TOTAL BONUS</span>
                  <h2>{formatMoney((workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 100 : 0, 'USD')}</h2>
                  <small>{(workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 'Pending · Awaiting qualifying deposit' : 'No bonus currently available'}</small>
                </article>
              </div>

              <div className="transaction-history-panel">
                <div className="transaction-history-heading">
                  <div>
                    <span>ACCOUNT RECORDS</span>
                    <h3>Recent activity</h3>
                  </div>
                  <span className="market-status">SETUP IN PROGRESS ACCOUNT</span>
                </div>

                {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                  <details className="account-record bonus-record">
                    <summary>
                      <span className="record-brand-mark">N</span>
                      <span className="record-main-copy"><strong>Tier 1 Welcome Bonus</strong><small>Nexora Capital & Investments · Bonus offer</small></span>
                      <span className="record-amount bonus-amount">+{formatMoney(100, 'USD')}<small>Pending</small></span>
                      <span className="record-chevron" aria-hidden="true">⌄</span>
                    </summary>
                    <div className="receipt-wrap">
                      <div className="receipt-paper">
                        <div className="receipt-company">
                          <span className="receipt-logo">N</span>
                          <div><strong>NEXORA</strong><small>CAPITAL & INVESTMENTS</small></div>
                        </div>
                        <div className="receipt-heading"><strong>BONUS OFFER RECEIPT</strong><small>OFFICIAL ACCOUNT RECORD</small></div>
                        <div className="receipt-amount"><small>OFFER VALUE</small><strong>{formatMoney(100, 'USD')}</strong><span className="receipt-status pending">PENDING</span></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-line"><span>Company</span><strong>Nexora Capital & Investments</strong></div>
                        <div className="receipt-line"><span>Offer</span><strong>Tier 1 Welcome Bonus</strong></div>
                        <div className="receipt-line"><span>Offer ID</span><strong>NEX-BONUS-T1</strong></div>
                        <div className="receipt-line"><span>Record date</span><strong>{new Date().toLocaleDateString()}</strong></div>
                        <div className="receipt-line"><span>Status</span><strong className="receipt-pending-text">Awaiting qualifying deposit</strong></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-note"><strong>Qualification requirement</strong><p>A qualifying deposit of at least $100 is required before this offer can be reviewed for crediting.</p></div>
                        <div className="receipt-note"><strong>Account balance notice</strong><p>This is a pending promotional offer only. It is not a completed payment, cash balance or credited reward.</p></div>
                        <div className="receipt-footer">KEEP THIS RECORD FOR YOUR REFERENCE</div>
                      </div>
                      <div className="receipt-actions">
                        <button type="button" className="receipt-action-button" onClick={handleShareReceipt}>↗ Share receipt</button>
                        <button type="button" className="receipt-action-button receipt-download-button" onClick={handleDownloadReceipt}>↓ Download PDF</button>
                      </div>
                      <p className="receipt-action-hint">Download opens your device's print menu. Choose “Save as PDF”.</p>
                    </div>
                  </details>
                )}
                {(workspace.transactions || []).length ? (workspace.transactions || []).map(item => (
                  <details className="account-record" key={item.id}>
                    <summary>
                      <span className="record-type-mark">{item.transaction_type === 'deposit' ? '↓' : item.transaction_type === 'withdrawal' ? '↑' : item.transaction_type === 'investment' ? '◈' : '↔'}</span>
                      <span className="record-main-copy"><strong>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</strong><small>{item.description || item.reference || 'Account transaction'}</small></span>
                      <span className="record-amount">{formatMoney(item.amount,item.currency)}<small className={item.status === 'completed' ? 'record-complete-status' : 'record-pending-status'}>{item.status.replaceAll('_',' ')}</small></span>
                      <span className="record-chevron" aria-hidden="true">⌄</span>
                    </summary>
                    <div className="receipt-wrap">
                      <div className="receipt-paper">
                        <div className="receipt-company">
                          <span className="receipt-logo">N</span>
                          <div><strong>NEXORA</strong><small>CAPITAL & INVESTMENTS</small></div>
                        </div>
                        <div className="receipt-heading"><strong>ACCOUNT ACTIVITY RECORD</strong><small>TRANSACTION DETAILS</small></div>
                        <div className="receipt-amount"><small>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</small><strong>{formatMoney(item.amount,item.currency)}</strong><span className={`receipt-status ${item.status === 'completed' ? 'complete' : 'pending'}`}>{item.status.replaceAll('_',' ').toUpperCase()}</span></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-line"><span>Company</span><strong>Nexora Capital & Investments</strong></div>
                        <div className="receipt-line"><span>Record ID</span><strong>{item.reference || `NX-${String(item.id).slice(-10).toUpperCase()}`}</strong></div>
                        <div className="receipt-line"><span>Transaction type</span><strong>{item.transaction_type.replaceAll('_',' ').toUpperCase()}</strong></div>
                        <div className="receipt-line"><span>Amount</span><strong>{formatMoney(item.amount,item.currency)}</strong></div>
                        <div className="receipt-line"><span>Date & time</span><strong>{new Date(item.created_at).toLocaleString()}</strong></div>
                        <div className="receipt-line"><span>Status</span><strong className={item.status === 'completed' ? 'receipt-complete-text' : 'receipt-pending-text'}>{item.status.replaceAll('_',' ').toUpperCase()}</strong></div>
                        <div className="receipt-rule"></div>
                        <div className="receipt-note"><strong>Description</strong><p>{item.description || 'No additional description provided.'}</p></div>
                        <div className="receipt-footer">KEEP THIS RECORD FOR YOUR REFERENCE</div>
                      </div>
                    </div>
                  </details>
                )) : <div className="empty-activity">{workspaceLoading ? 'Loading transaction history...' : 'No transactions available yet. Your account activity will appear here when transactions are recorded.'}</div>}
              </div>

              <p className="stock-demo-note">
                Account amounts are not live yet. Deposits, withdrawals and investments are still being configured.
              </p>
            </section>
          )}

          {active === 'My Account' && (
            <section className="me-page">
              {accountSection === 'menu' && <>
              <div className="me-profile-header">
                <label className="me-avatar me-avatar-upload" title="Change profile photo">
                  {profileAvatarUrl ? <img src={profileAvatarUrl} alt="Your profile" /> : initials}
                  <span aria-hidden="true">✎</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose profile photo" onChange={async event => {
                    const file = event.target.files?.[0]
                    if (!file) return
                    setPhotoBusy(true)
                    setPhotoMessage('')
                    try {
                      await uploadCustomerProfilePhoto({ userId: session.user.id, file, previousPath: workspace.profile?.avatar_path })
                      setWorkspace(await loadCustomerWorkspace(session.user.id))
                      setPhotoMessage('Profile photo updated.')
                    } catch (error) {
                      setPhotoMessage(error.message || 'Your profile photo could not be updated.')
                    } finally {
                      setPhotoBusy(false)
                      event.target.value = ''
                    }
                  }} disabled={photoBusy} />
                </label>
                <div className="me-profile-copy">
                  <strong>{displayName}</strong>
                  <span className="me-tier-badge">{(workspace.profile?.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</span>
                </div>
                <div className="me-header-actions">
                  <button type="button" aria-label="Support" onClick={() => setActive('Support')}>♧</button>
                  <button type="button" aria-label="Settings" onClick={() => setActive('Settings')}>⚙</button>
                </div>
              </div>

              {(photoBusy || photoMessage) && <div className="auth-message" role="status">{photoBusy ? 'Uploading profile photo...' : photoMessage}</div>}

              <div className="me-section-label">ACCOUNT OVERVIEW</div>
              <div className="me-balance-card">
                <div><span>Total Balance</span><button type="button" className="me-eye-button" aria-label={balanceVisible ? 'Hide balance' : 'Show balance'} onClick={() => setBalanceVisible(value => !value)}>{balanceVisible ? '◉' : '◉̸'}</button></div>
                <strong>{balanceVisible ? (workspace.account?.account_status === 'active' ? formatMoney(workspace.totalBalance, workspace.account?.account_currency || 'USD') : '—') : '••••••'}</strong>
                <small>{balanceVisible && workspace.account?.account_status === 'active' ? `Available to withdraw: ${formatMoney(workspace.availableBalance, workspace.account?.account_currency || 'USD')}` : '›'}</small>
              </div>

              <div className="me-section-label">QUICK ACCESS</div>
              <div className="me-quick-actions">
                <button type="button" onClick={() => setActive('Transactions')}><span>▤</span><strong>Transactions</strong></button>
                <button type="button" onClick={() => setAccountSection('limits')}><span>◷</span><strong>Account Limits</strong></button>
                <button type="button" onClick={() => setActive('Settings')}><span>⬟</span><strong>Security Center</strong></button>
              </div>

              {(workspace.profile?.account_tier || 'tier_1') === 'tier_1' && (
                <button type="button" className="me-promo-card" onClick={() => setActive('Deposits')}>
                  <span className="me-promo-icon">✦</span>
                  <span><strong>$100 Tier 1 Welcome Offer</strong><small>Pending · qualifying deposit required</small></span>
                  <b>›</b>
                </button>
              )}

              <div className="me-section-label">ACCOUNT & SERVICES</div>
              <div className="me-menu-list">
                <button type="button" onClick={() => setAccountSection('personal')}><span>♙</span><strong>Personal Information</strong><b>›</b></button>
                <button type="button" onClick={() => setAccountSection('verification')}><span>▣</span><strong>Account Verification</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Deposits')}><span>＋</span><strong>Deposit</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Withdrawals')}><span>↗</span><strong>Withdraw</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Settings')}><span>⚙</span><strong>Settings & Password</strong><b>›</b></button>
                <button type="button" onClick={() => setActive('Support')}><span>♧</span><strong>Help & Support</strong><b>›</b></button>
                <button type="button" className="me-signout-row" onClick={handleSignOut}><span>↪</span><strong>Sign Out</strong><b>›</b></button>
              </div>
              </>}

              {accountSection === 'personal' && <div className="me-details-section" id="nexora-personal-details">
              <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
              <span>ACCOUNT MANAGEMENT</span>
              <h3>Personal Information</h3>
              <p>View and update your account details.</p>

              <div className="account-profile-card">
                <div className="account-avatar">{profileAvatarUrl ? <img src={profileAvatarUrl} alt="" /> : initials}</div>
                <div>
                  <h3>{displayName}</h3>
                  <span>Registered customer</span>
                </div>
                <span className="market-status">CUSTOMER ACCOUNT</span>
              </div>

              <div className="tier-bonus-offer">
                <div className="tier-bonus-top"><span>TIER 1 WELCOME OFFER</span><strong>$100</strong></div>
                <h3>Welcome bonus available</h3>
                <p>Make a qualifying deposit of at least <strong>$100</strong> to become eligible to claim this $100 bonus.</p>
                <small>This is a pending promotional offer, not part of your available balance. It will only be credited after the qualifying deposit is received and verified, subject to the published offer terms.</small>
                <button type="button" className="auth-text-button" onClick={() => setActive('Deposits')}>View deposit options</button>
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
                  <strong>{workspace.profile?.phone || 'Not configured'}</strong>
                </article>
                <article className="account-detail-card">
                  <span>ACCOUNT TIER</span>
                  <strong>{(workspace.profile?.account_tier || 'tier_1').replace('_', ' ').toUpperCase()}</strong>
                </article>
              </div>

              {profileMessage && <div className="auth-message" role="status">{profileMessage}</div>}
              <div className="settings-group">
                <div className="settings-group-heading"><span>PERSONAL DETAILS</span><h3>Update your profile</h3></div>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  setProfileBusy(true)
                  setProfileMessage('')
                  try {
                    await updateCustomerProfile({ userId: session.user.id, fullName: String(values.get('full_name')), phone: String(values.get('phone') || ''), countryCode: String(values.get('country_code') || '') })
                    setWorkspace(await loadCustomerWorkspace(session.user.id))
                    setProfileMessage('Your profile has been updated.')
                  } catch (error) { setProfileMessage(error.message || 'Your profile could not be updated.') }
                  finally { setProfileBusy(false) }
                }}>
                  <label>Full name<input name="full_name" required maxLength="120" defaultValue={workspace.profile?.full_name || displayName} /></label>
                  <label>Phone number<input name="phone" maxLength="40" defaultValue={workspace.profile?.phone || ''} placeholder="Phone number" /></label>
                  <label>Country code<input name="country_code" maxLength="3" defaultValue={workspace.profile?.country_code || ''} placeholder="NG" /></label>
                  <button className="support-submit-button" type="submit" disabled={profileBusy}>{profileBusy ? 'Saving...' : 'Save profile'}</button>
                </form>
              </div>
              <p className="stock-demo-note">Your email address is managed by secure sign-in settings. Profile changes are saved to your Nexora account.</p>

              </div>}

              {accountSection === 'verification' && <div className="me-details-section">
              <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
              <div className="tier-verification-panel" id="nexora-tier-panel">
                <div className="tier-heading"><div><span>ACCOUNT VERIFICATION</span><h3>Your account tier</h3></div><strong className={`tier-pill ${workspace.profile?.account_tier || 'tier_1'}`}>{(workspace.profile?.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</strong></div>
                <div className="tier-progress-track"><span className={`tier-progress-fill ${workspace.profile?.account_tier || 'tier_1'}`}></span></div>
                <div className="tier-steps"><span className={(workspace.profile?.account_tier || 'tier_1') === 'tier_1' ? 'current' : 'complete'}>Tier 1</span><span className={workspace.profile?.account_tier === 'tier_2' || workspace.profile?.account_tier === 'tier_3' ? 'complete' : ''}>Tier 2</span><span className={workspace.profile?.account_tier === 'tier_3' ? 'current' : ''}>Tier 3</span></div>
                <p>{workspace.profile?.account_tier === 'tier_3' ? 'Your identity verification has been approved.' : workspace.profile?.tier3_status === 'pending' ? 'Your documents have been submitted and are awaiting administrator review.' : workspace.profile?.tier3_status === 'rejected' ? 'Your Tier 3 verification was not approved. Review the note below and submit updated documents.' : workspace.profile?.account_tier === 'tier_2' ? 'Tier 2 reached. Submit identity and proof-of-address documents for Tier 3 review.' : 'Complete your personal details below to progress to Tier 2.'}</p>
                {workspace.profile?.tier3_review_note && <small className="tier-review-note">Review note: {workspace.profile.tier3_review_note}</small>}
              </div>
              <div className="settings-group">
                <div className="settings-group-heading"><span>TIER 2</span><h3>Personal verification details</h3></div>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  setTierBusy(true); setTierMessage('')
                  try {
                    await submitCustomerTierDetails({ userId: session.user.id, dateOfBirth: String(values.get('date_of_birth') || ''), residentialAddress: String(values.get('residential_address') || ''), identityFile: values.get('identity_document'), proofFile: values.get('proof_of_address') })
                    setWorkspace(await loadCustomerWorkspace(session.user.id))
                    setTierMessage('Your verification details have been submitted.')
                  } catch (error) { setTierMessage(error.message || 'Your verification details could not be saved.') }
                  finally { setTierBusy(false) }
                }}>
                  <label>Date of birth<input name="date_of_birth" type="date" max={new Date().toISOString().slice(0,10)} defaultValue={workspace.profile?.date_of_birth || ''} required /></label>
                  <label>Residential address<textarea name="residential_address" rows="2" maxLength="500" defaultValue={workspace.profile?.residential_address || ''} placeholder="House number, street, city, state and postal code" required /></label>
                  <div className="tier-upload-grid">
                    <label>Identity document (PDF, JPG or PNG)<input name="identity_document" type="file" accept=".pdf,image/jpeg,image/png"  /></label>
                    <label>Proof of address (PDF, JPG or PNG)<input name="proof_of_address" type="file" accept=".pdf,image/jpeg,image/png"  /></label>
                  </div>
                  <small className="stock-demo-note">Upload a government-issued ID and a recent proof of address. Maximum 10 MB each. Files are stored privately and are visible only to you and authorized administrators.</small>
                  {tierMessage && <div className="auth-message" role="status">{tierMessage}</div>}
                  <button className="support-submit-button" type="submit" disabled={tierBusy || workspace.profile?.tier3_status === 'pending' || workspace.profile?.tier3_status === 'verified'}>{tierBusy ? 'Submitting...' : workspace.profile?.tier3_status === 'pending' ? 'Awaiting review' : workspace.profile?.tier3_status === 'verified' ? 'Tier 3 verified' : 'Save Tier 2 details / submit documents'}</button>
                </form>
              </div>
              </div>}

              {accountSection === 'limits' && <div className="me-details-section">
                <button type="button" className="auth-text-button" onClick={() => setAccountSection('menu')}>‹ Back to My Account</button>
                <span>ACCOUNT LIMITS</span>
                <h3>Limits by account tier</h3>
                <p>Your account tier determines the standard transaction limits available to your account.</p>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 1</span><h3>Basic account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(1000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(1000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 2</span><h3>Enhanced account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(5000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <div className="settings-group">
                  <div className="settings-group-heading"><span>TIER 3</span><h3>Fully verified account</h3></div>
                  <div className="account-details-grid">
                    <article className="account-detail-card"><span>DAILY DEPOSIT LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY DEPOSIT LIMIT</span><strong>{formatMoney(100000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>DAILY WITHDRAWAL LIMIT</span><strong>{formatMoney(25000, accountCurrency)}</strong></article>
                    <article className="account-detail-card"><span>MONTHLY WITHDRAWAL LIMIT</span><strong>{formatMoney(100000, accountCurrency)}</strong></article>
                  </div>
                </div>
                <p className="stock-demo-note">These are the standard limits currently displayed for each tier. They are informational and are not yet enforced by live deposit or payout providers. Actual service limits may depend on verification, provider availability and applicable requirements.</p>
              </div>}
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
                    <strong>Authenticator app (TOTP)</strong>
                    <p>Protect your account with a rotating 6-digit code from Google Authenticator, Microsoft Authenticator, Authy or another compatible app.</p>
                    <div className="mfa-status">{mfaFactors.some(factor => factor.status === 'verified') ? 'AUTHENTICATOR ACTIVE' : 'NOT SET UP'}</div>
                  </div>
                  <button type="button" className="settings-toggle enabled" disabled={mfaBusy || mfaFactors.some(factor => factor.status === 'verified')} onClick={startAuthenticatorSetup}>
                    {mfaFactors.some(factor => factor.status === 'verified') ? 'ACTIVE' : mfaBusy ? 'PLEASE WAIT' : 'SET UP'}
                  </button>
                </div>
                {mfaQr && (
                  <div className="mfa-setup-panel">
                    <h4>1. Scan this QR code</h4>
                    <p>Open your authenticator app, add an account, then scan this code.</p>
                    <img className="mfa-qr" src={mfaQr} alt="Authenticator setup QR code" />
                    <details>
                      <summary>Can't scan? Enter setup key manually</summary>
                      <code className="mfa-secret">{mfaSecret}</code>
                    </details>
                    <form className="mfa-verify-form" onSubmit={verifyAuthenticatorSetup}>
                      <label>2. Enter the 6-digit code from your app<input inputMode="numeric" autoComplete="one-time-code" value={mfaCode} onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" minLength={6} maxLength={6} required /></label>
                      <button className="auth-submit" type="submit" disabled={mfaBusy || mfaCode.length !== 6}>{mfaBusy ? 'Verifying...' : 'Enable authenticator'}</button>
                    </form>
                  </div>
                )}
                {mfaMessage && <div className="auth-message" role="status">{mfaMessage}</div>}
                {mfaError && <div className="auth-message" role="alert">{mfaError}</div>}

                <div className="settings-option">
                  <div>
                    <strong>Password management</strong>
                    <p>Change your password while signed in. Use at least 8 characters.</p>
                  </div>
                  <span className="settings-status">AVAILABLE</span>
                </div>
                {passwordMessage && <div className="auth-message" role="status">{passwordMessage}</div>}
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setPasswordBusy(true)
                  setPasswordMessage('')
                  try {
                    await changeCustomerPassword(String(values.get('new_password')))
                    form.reset()
                    setPasswordMessage('Your password has been updated.')
                  } catch (error) { setPasswordMessage(error.message || 'Your password could not be updated.') }
                  finally { setPasswordBusy(false) }
                }}>
                  <label>New password<input name="new_password" type="password" minLength="8" autoComplete="new-password" required placeholder="At least 8 characters" /></label>
                  <button className="support-submit-button" type="submit" disabled={passwordBusy}>{passwordBusy ? 'Updating...' : 'Update password'}</button>
                </form>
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
                Authenticator setup is secured by Supabase Auth. Keep your authenticator app and setup key private. If you lose access to your authenticator, contact support before removing your factor.
              </p>
            </section>
          )}

          {active === 'Withdrawals' && (
            <section className="dash-panel inner-page">
              <span>ACCOUNT SERVICES</span>
              <h3>Withdrawals</h3>
              <p>Review withdrawal requests associated with your account.</p>
              {withdrawalMessage && <div className="auth-message" role="status">{withdrawalMessage}</div>}
              <div className="settings-group">
                <div className="settings-group-heading"><span>REQUEST A PAYOUT</span><h3>Submit withdrawal request</h3></div>
                <p>Requests are checked against your settled account balance and reviewed by the finance team.</p>
                <form className="staff-action-form" onSubmit={async event => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setWithdrawalBusy(true)
                  setWithdrawalMessage('')
                  try {
                    await submitWithdrawalRequest({
                      amount: Number(values.get('amount')),
                      currency: workspace.account?.account_currency || 'USD',
                      method: String(values.get('method')),
                      destination: JSON.stringify(Object.fromEntries([...values.entries()].filter(([key, value]) => !['amount', 'method'].includes(key) && String(value).trim()).map(([key, value]) => [key, String(value).trim()]))),
                    })
                    const updated = await loadCustomerWorkspace(session.user.id)
                    setWorkspace(updated)
                    setWithdrawalMessage('Your withdrawal request has been submitted for finance review.')
                    form.reset()
                  } catch (error) {
                    setWithdrawalMessage(error.message || 'Your withdrawal request could not be submitted.')
                  } finally {
                    setWithdrawalBusy(false)
                  }
                }}>
                  <label>Amount ({workspace.account?.account_currency || 'USD'})<input name="amount" type="number" min="0.01" step="0.01" required placeholder="Enter amount" /></label>
                  <label>Payout method<select name="method" value={selectedWithdrawalMethod} onChange={event => setSelectedWithdrawalMethod(event.target.value)} required>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="bep20">USDT (BEP20)</option>
                    <option value="solana">Solana (SOL)</option>
                    <option value="bitcoin">Bitcoin (BTC)</option>
                    <option value="zelle">Zelle</option>
                  </select></label>
                  {selectedWithdrawalMethod === 'bank_transfer' && <>
                    <label>Account holder name<input name="account_holder" autoComplete="name" required placeholder="Name on bank account" /></label>
                    <label>Bank name<input name="bank_name" required placeholder="Receiving bank" /></label>
                    <label>Country<input name="bank_country" required placeholder="Bank country" /></label>
                    <label>Account number / IBAN<input name="account_number" required placeholder="Account number or IBAN" /></label>
                    <label>SWIFT / BIC or routing code<input name="bank_code" placeholder="SWIFT, BIC or routing code (if applicable)" /></label>
                  </>}
                  {selectedWithdrawalMethod === 'credit_card' && <>
                    <label>Cardholder name<input name="cardholder_name" autoComplete="cc-name" required placeholder="Name on card" /></label>
                    <label>Card issuer / bank<input name="card_issuer" required placeholder="Card issuing bank" /></label>
                    <label>Card network<select name="card_network" defaultValue="" required><option value="" disabled>Select network</option><option>Visa</option><option>Mastercard</option><option>American Express</option><option>Discover</option><option>Other</option></select></label>
                    <label>Last 4 digits only<input name="card_last4" inputMode="numeric" pattern="[0-9]{4}" maxLength="4" required placeholder="1234" /></label>
                    <p className="stock-demo-note">Never enter the full card number, expiry date, CVV, PIN or OTP. Card payouts may require a supported provider or refund to the original card.</p>
                  </>}
                  {selectedWithdrawalMethod === 'bep20' && <>
                    <label>USDT BEP20 wallet address<input name="wallet_address" required placeholder="Paste your BNB Smart Chain (BEP20) address" /></label>
                    <label>Network confirmation<input value="BNB Smart Chain (BEP20)" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'solana' && <>
                    <label>Solana wallet address<input name="wallet_address" required placeholder="Paste your Solana (SOL) address" /></label>
                    <label>Network confirmation<input value="Solana network" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'bitcoin' && <>
                    <label>Bitcoin wallet address<input name="wallet_address" required placeholder="Paste your BTC receiving address" /></label>
                    <label>Asset / network confirmation<input value="Bitcoin (BTC) network" readOnly /></label>
                  </>}
                  {selectedWithdrawalMethod === 'zelle' && <>
                    <label>Zelle registered email or US phone<input name="zelle_contact" required placeholder="Email address or US phone linked to Zelle" /></label>
                    <label>Recipient full name<input name="recipient_name" required placeholder="Name registered with Zelle" /></label>
                  </>}
                  <button className="support-submit-button" type="submit" disabled={withdrawalBusy || workspace.account?.account_status !== 'active'}>{withdrawalBusy ? 'Submitting...' : workspace.account?.account_status === 'active' ? 'Submit withdrawal request' : 'Account activation required'}</button>
                </form>
                <p className="stock-demo-note">Never enter your banking password, card PIN, OTP or wallet recovery phrase. Submitting a request does not mean a payout has been made.</p>
              </div>
              <div className="transaction-history-panel">
                <div className="transaction-history-heading"><div><span>WITHDRAWAL HISTORY</span><h3>Your requests</h3></div></div>
                {(workspace.withdrawals || []).length ? (workspace.withdrawals || []).map(item => (
                  <div className="support-contact-item" key={item.id}>
                    <strong>{formatMoney(item.amount, item.currency)} · {item.status.replaceAll('_', ' ').toUpperCase()}</strong>
                    <p>{item.payout_method} · {new Date(item.created_at).toLocaleString()}</p>
                  </div>
                )) : <div className="empty-activity">You have no withdrawal requests yet.</div>}
              </div>
              <p className="stock-demo-note">Withdrawal processing will be enabled after a verified payment and settlement provider is connected. No payout can be made from this page yet.</p>
            </section>
          )}

          {active === 'Notifications' && (
            <section className="dash-panel inner-page">
              <span>YOUR UPDATES</span>
              <h3>Notifications</h3>
              <p>Account alerts and Nexora announcements.</p>
              {[...(workspace.notifications || []).map(item => ({ ...item, kind: 'notification' })), ...(workspace.announcements || []).map(item => ({ ...item, kind: 'announcement' }))].sort((a,b) => new Date(b.created_at || b.published_at) - new Date(a.created_at || a.published_at)).map(item => (
                <article className="support-contact-item" key={item.id}>
                  <strong>{item.title}</strong>
                  <p>{item.body}</p>
                  <small>{new Date(item.created_at || item.published_at).toLocaleString()}</small>
                  {item.kind === 'notification' && <button type="button" className="auth-text-button" disabled={Boolean(item.read_at)} onClick={async () => {
                    try {
                      await markNotificationRead(item.id)
                      setWorkspace(await loadCustomerWorkspace(session.user.id))
                    } catch (error) { setWorkspaceError(error.message || 'Could not update notification.') }
                  }}>{item.read_at ? 'Read' : 'Mark as read'}</button>}
                </article>
              ))}
              {!(workspace.notifications || []).length && !(workspace.announcements || []).length && <div className="empty-activity">You're all caught up. New account updates will appear here.</div>}
            </section>
          )}

          {active === 'Staff Workspace' && (workspace.roles || []).length > 0 && (
            <section className="dash-panel inner-page staff-workspace">
              <span>RESTRICTED STAFF AREA</span>
              <h3>Staff workspace</h3>
              <p>Secure operations for the permissions assigned to your account.</p>
              {staffLoading && <div className="auth-message" role="status">Loading authorized staff records...</div>}
              {staffError && <div className="auth-message" role="alert">{staffError}</div>}
              {staffActionMessage && <div className="auth-message" role="status">{staffActionMessage}</div>}
              <div className="dash-stats">
                <article className="dash-stat"><span>CUSTOMER PROFILES</span><h2>{(staffWorkspace.customers || []).length}</h2><small>Latest 100 profiles</small></article>
                <article className="dash-stat"><span>ACCOUNT RECORDS</span><h2>{(staffWorkspace.accounts || []).length}</h2><small>Latest 100 accounts</small></article>
                {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <article className="dash-stat"><span>WITHDRAWAL REQUESTS</span><h2>{(staffWorkspace.withdrawals || []).length}</h2><small>Latest 100 requests</small></article>}
              </div>

              {(workspace.roles || []).some(role => ['admin','manager'].includes(role)) && <>
                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>MARKET CATALOGUE</span><h3>Add a market instrument</h3></div>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => saveMarketInstrument({
                      symbol: String(values.get('symbol')), name: String(values.get('name')),
                      asset_type: String(values.get('asset_type')), exchange: String(values.get('exchange')),
                      currency: String(values.get('currency')), country_code: String(values.get('country_code')),
                      sector: String(values.get('sector')), description: String(values.get('description')),
                      is_active: values.get('is_active') === 'on',
                    }), 'Market instrument saved.')
                    form.reset()
                  }}>
                    <div className="staff-form-columns">
                      <label>Ticker symbol<input name="symbol" required maxLength="24" placeholder="AAPL" /></label>
                      <label>Instrument name<input name="name" required maxLength="160" placeholder="Apple Inc." /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Asset type<select name="asset_type" defaultValue="equity"><option value="equity">Equity</option><option value="etf">ETF</option><option value="bond">Bond</option><option value="fund">Fund</option><option value="crypto">Crypto</option><option value="index">Index</option><option value="commodity">Commodity</option></select></label>
                      <label>Exchange<input name="exchange" maxLength="80" placeholder="NASDAQ" /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Currency<select name="currency" defaultValue="USD"><option>USD</option><option>NGN</option><option>GBP</option><option>EUR</option></select></label>
                      <label>Country code<input name="country_code" maxLength="3" placeholder="US" /></label>
                    </div>
                    <label>Sector<input name="sector" maxLength="100" placeholder="Technology" /></label>
                    <label>Description<textarea name="description" rows="2" maxLength="2000" /></label>
                    <label className="staff-checkbox-label"><input name="is_active" type="checkbox" defaultChecked /> Active in customer catalogue</label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Save market instrument'}</button>
                  </form>
                  {staffWorkspace.marketInstruments?.map(instrument => <article className="support-contact-item" key={instrument.id}>
                    <strong>{instrument.symbol} · {instrument.name}</strong>
                    <p>{instrument.exchange || 'Exchange not set'} · {instrument.currency} · {instrument.is_active ? 'Active' : 'Hidden'}</p>
                    <button type="button" className="auth-text-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => saveMarketInstrument({ ...instrument, is_active: !instrument.is_active }), instrument.is_active ? 'Instrument hidden from customers.' : 'Instrument activated.')}>{instrument.is_active ? 'Hide instrument' : 'Activate instrument'}</button>
                  </article>)}
                </div>


                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>PRODUCT CATALOGUE</span><h3>Create an investment product</h3></div>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => saveInvestmentProduct({
                      name: String(values.get('name')), category: String(values.get('category')),
                      description: String(values.get('description')), currency: String(values.get('currency')),
                      minimum_amount: Number(values.get('minimum_amount')), risk_level: String(values.get('risk_level')),
                      term_label: String(values.get('term_label')), is_published: values.get('is_published') === 'on',
                    }), 'Investment product saved.')
                    form.reset()
                  }}>
                    <label>Product name<input name="name" required maxLength="120" placeholder="Global Equity Fund" /></label>
                    <label>Category<input name="category" required maxLength="80" placeholder="Equities" /></label>
                    <label>Description<textarea name="description" rows="3" maxLength="4000" placeholder="Explain the product, its risks and terms." /></label>
                    <div className="staff-form-columns">
                      <label>Currency<select name="currency" defaultValue="USD"><option>USD</option><option>NGN</option><option>GBP</option><option>EUR</option></select></label>
                      <label>Minimum amount<input name="minimum_amount" type="number" min="0" step="0.01" defaultValue="0" required /></label>
                    </div>
                    <div className="staff-form-columns">
                      <label>Risk level<select name="risk_level" defaultValue="moderate"><option value="low">Low</option><option value="moderate">Moderate</option><option value="high">High</option><option value="very_high">Very high</option></select></label>
                      <label>Term label<input name="term_label" maxLength="120" placeholder="Open-ended" /></label>
                    </div>
                    <label className="staff-checkbox-label"><input name="is_published" type="checkbox" /> Publish to customers</label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Save investment product'}</button>
                  </form>
                  <div className="staff-record-list">
                    {staffWorkspace.products?.map(product => <article className="support-contact-item" key={product.id}>
                      <strong>{product.name} · {product.is_published ? 'PUBLISHED' : 'DRAFT'}</strong>
                      <p>{product.category} · Minimum {formatMoney(product.minimum_amount,product.currency)} · {product.risk_level || 'Risk not set'}</p>
                      <button className="auth-text-button" type="button" disabled={staffActionBusy} onClick={() => runStaffAction(() => saveInvestmentProduct({ ...product, is_published: !product.is_published }), product.is_published ? 'Product unpublished.' : 'Product published.')}>{product.is_published ? 'Unpublish' : 'Publish'}</button>
                    </article>)}
                  </div>
                </div>


                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>ADMINISTRATION</span><h3>Staff role management</h3></div>
                  <p>Grant or remove staff permissions. Only administrators can change roles.</p>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => setStaffRole(String(values.get('user_id')), String(values.get('role')), values.get('action') === 'grant'), 'Staff permissions updated.')
                    event.currentTarget.reset()
                  }}>
                    <label>Account
                      <select name="user_id" required defaultValue=""><option value="" disabled>Select a user</option>{(staffWorkspace.staffUsers || []).map(user => <option key={user.user_id} value={user.user_id}>{user.email || user.full_name || user.user_id}</option>)}</select>
                    </label>
                    <label>Role
                      <select name="role" defaultValue="manager"><option value="manager">Manager</option><option value="cashier">Cashier</option><option value="password_support">Password support</option><option value="admin">Administrator</option></select>
                    </label>
                    <label>Action
                      <select name="action" defaultValue="grant"><option value="grant">Grant role</option><option value="revoke">Remove role</option></select>
                    </label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy || !(staffWorkspace.staffUsers || []).length}>{staffActionBusy ? 'Saving...' : 'Save staff access'}</button>
                  </form>
                  <div className="staff-record-list">
                    {(staffWorkspace.staffUsers || []).filter(user => user.roles?.length).map(user => <article className="support-contact-item" key={user.user_id}>
                      <strong>{user.email || user.full_name || 'Nexora user'}</strong>
                      <p>{user.roles.join(' · ')}</p>
                    </article>)}
                  </div>
                </div>

                <div className="settings-group staff-admin-tools">
                  <div className="settings-group-heading"><span>COMMUNICATIONS</span><h3>Publish an announcement</h3></div>
                  <p>Publishing sends an in-app notification to every registered account.</p>
                  <form className="staff-action-form" onSubmit={event => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const values = new FormData(form)
                    runStaffAction(() => publishAnnouncement(String(values.get('title')), String(values.get('body'))), 'Announcement published and notifications created.')
                    form.reset()
                  }}>
                    <label>Announcement title<input name="title" maxLength="160" required placeholder="Platform update" /></label>
                    <label>Message<textarea name="body" rows="4" maxLength="4000" required placeholder="Write the update for customers..." /></label>
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Publishing...' : 'Publish announcement'}</button>
                  </form>
                </div>
              </>}

              {(workspace.roles || []).some(role => ['admin','manager'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>ACCOUNT OPERATIONS</span><h3>Customer account status</h3></div>
                <form className="staff-action-form" onSubmit={event => {
                  event.preventDefault()
                  const values = new FormData(event.currentTarget)
                  runStaffAction(() => setCustomerAccountStatus(String(values.get('user_id')), String(values.get('status'))), 'Customer account status updated.')
                  event.currentTarget.reset()
                }}>
                  <label>Customer<select name="user_id" required defaultValue=""><option value="" disabled>Select a customer</option>{(staffWorkspace.accounts || []).map(account => <option key={account.user_id} value={account.user_id}>{account.account_reference || account.user_id.slice(0,8)} · {account.account_status}</option>)}</select></label>
                  <label>New status<select name="status" defaultValue="active"><option value="pending">Pending</option><option value="active">Active</option><option value="restricted">Restricted</option><option value="closed">Closed</option></select></label>
                  <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Saving...' : 'Update account status'}</button>
                </form>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>INVESTMENT OPERATIONS</span><h3>Investment order review</h3></div>
                {staffWorkspace.orders?.map(order => <article className="staff-record" key={order.id}>
                  <div><strong>{order.investment_products?.name || 'Investment order'} · {order.status.replaceAll('_',' ').toUpperCase()}</strong><p>{formatMoney(order.amount,order.currency)} · Customer {order.user_id.slice(0,8)}</p><small>{new Date(order.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => reviewInvestmentOrder(order.id,String(values.get('status')),String(values.get('note'))),'Investment order review saved and customer notified.')
                  }}>
                    <select name="status" defaultValue={order.status === 'submitted' ? 'under_review' : order.status}><option value="under_review">Under review</option><option value="approved">Approve request</option><option value="rejected">Reject request</option></select>
                    <input name="note" maxLength="1000" placeholder="Internal note" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Save review</button>
                  </form>
                </article>)}
                {!staffWorkspace.orders?.length && <p className="settings-privacy-note">No investment orders recorded.</p>}
                <p className="stock-demo-note">Approval is not trade execution. Executed status is reserved for a verified trading integration.</p>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','cashier'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>FINANCE OPERATIONS</span><h3>Withdrawal review queue</h3></div>
                {(staffWorkspace.withdrawals || []).map(item => <article className="staff-record" key={item.id}>
                  <div><strong>{formatMoney(item.amount, item.currency)} · {item.status.replaceAll('_',' ').toUpperCase()}</strong><p>Customer {item.user_id.slice(0,8)} · {item.payout_method}</p><p>Destination: {item.payout_details?.destination || 'Not provided'}</p><small>{new Date(item.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => reviewWithdrawal(item.id, String(values.get('status')), String(values.get('note'))), 'Withdrawal review saved. The customer has been notified.')
                  }}>
                    <select name="status" defaultValue={item.status === 'submitted' ? 'under_review' : item.status}><option value="under_review">Under review</option><option value="approved">Approve request</option><option value="rejected">Reject request</option><option value="processing">Processing</option></select>
                    <input name="note" placeholder="Optional staff note" maxLength="1000" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Save review</button>
                  </form>
                </article>)}
                {!(staffWorkspace.withdrawals || []).length && <p className="settings-privacy-note">No withdrawal requests recorded.</p>}
                <p className="stock-demo-note">Staff can review requests but cannot mark them paid. Final payout confirmation must come from a verified payment provider.</p>
              </div>}

              {(workspace.roles || []).some(role => ['admin','manager','password_support'].includes(role)) && <div className="settings-group staff-admin-tools">
                <div className="settings-group-heading"><span>CUSTOMER CARE</span><h3>Support ticket queue</h3></div>
                {(staffWorkspace.tickets || []).map(ticket => <article className="staff-record" key={ticket.id}>
                  <div><strong>{ticket.subject} · {ticket.status.replaceAll('_',' ').toUpperCase()}</strong><p>{ticket.message}</p><small>Customer {ticket.user_id.slice(0,8)} · {new Date(ticket.created_at).toLocaleString()}</small></div>
                  <form onSubmit={event => {
                    event.preventDefault()
                    const values = new FormData(event.currentTarget)
                    runStaffAction(() => updateSupportTicket(ticket.id, String(values.get('status')), String(values.get('note'))), 'Support ticket updated and customer notified.')
                  }}>
                    <select name="status" defaultValue={ticket.status}><option value="open">Open</option><option value="in_progress">In progress</option><option value="waiting_customer">Waiting for customer</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select>
                    <input name="note" placeholder="Internal note (not sent)" maxLength="1000" />
                    <button className="support-submit-button" type="submit" disabled={staffActionBusy}>Update ticket</button>
                  </form>
                </article>)}
                {!(staffWorkspace.tickets || []).length && <p className="settings-privacy-note">No support tickets recorded.</p>}
              </div>}

              <div className="settings-group">
                <div className="settings-group-heading"><span>CUSTOMER DIRECTORY</span><h3>Recent customer accounts</h3></div>
                {(staffWorkspace.customers || []).map(customer => {
                  const account = staffWorkspace.accounts.find(item => item.user_id === customer.user_id)
                  return <article className="support-contact-item" key={customer.user_id}>
                    <strong>{customer.full_name || 'Nexora customer'}</strong>
                    <p>{account?.account_reference || 'Account reference pending'} · {account?.account_status || 'Status pending'} · {(customer.account_tier || 'tier_1').replace('_',' ').toUpperCase()}</p>
                    <small>{customer.phone || 'No phone provided'} · Joined {new Date(customer.created_at).toLocaleDateString()}</small>
                    {(staffWorkspace.contacts || []).find(contact => contact.user_id === customer.user_id)?.email && <p>{staffWorkspace.contacts.find(contact => contact.user_id === customer.user_id).email}</p>}
                    {(workspace.roles || []).includes('password_support') && (staffWorkspace.contacts || []).find(contact => contact.user_id === customer.user_id)?.email && <button type="button" className="auth-text-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => sendPasswordResetLink(staffWorkspace.contacts.find(contact => contact.user_id === customer.user_id).email), 'Secure password reset email sent.')}>Send password reset link</button>}
                    
                    {(workspace.roles || []).includes('admin') && customer.tier3_status === 'pending' && <div className="tier-admin-review">
                      <strong>Tier 3 verification pending</strong>
                      <div className="tier-document-links">
                        {customer.identity_document_url && <a href={customer.identity_document_url} target="_blank" rel="noreferrer">View identity document</a>}
                        {customer.proof_of_address_url && <a href={customer.proof_of_address_url} target="_blank" rel="noreferrer">View proof of address</a>}
                      </div>
                      <button type="button" className="support-submit-button" disabled={staffActionBusy} onClick={() => runStaffAction(() => reviewCustomerTier3(customer.user_id, true, ''), 'Tier 3 verification approved.')}>Approve Tier 3</button>
                      <form className="staff-action-form" onSubmit={event => { event.preventDefault(); const note = String(new FormData(event.currentTarget).get('note') || ''); runStaffAction(() => reviewCustomerTier3(customer.user_id, false, note), 'Tier 3 verification declined.'); event.currentTarget.reset() }}>
                        <label>Decline note<input name="note" maxLength="500" placeholder="Reason for declining (required)" required /></label>
                        <button type="submit" className="auth-text-button" disabled={staffActionBusy}>Decline documents</button>
                      </form>
                    </div>}

                    {(workspace.roles || []).includes('admin') && account && <form className="staff-action-form" onSubmit={event => {
                      event.preventDefault()
                      const values = new FormData(event.currentTarget)
                      const amount = Number(values.get('amount'))
                      const description = String(values.get('description') || '')
                      runStaffAction(() => creditCustomerAccount(customer.user_id, amount, description), 'Customer account credited successfully.')
                      event.currentTarget.reset()
                    }}>
                      <label>Credit amount ({account.account_currency})<input name="amount" type="number" min="0.01" max="1000000000" step="0.01" required placeholder="Enter amount" /></label>
                      <label>Credit description<input name="description" maxLength="250" placeholder="Reason for credit (optional)" /></label>
                      <button className="support-submit-button" type="submit" disabled={staffActionBusy}>{staffActionBusy ? 'Processing...' : 'Credit account'}</button>
                    </form>}
                  </article>
                })}
                {!(staffWorkspace.customers || []).length && <p className="settings-privacy-note">No customer profiles are available to this staff account.</p>}
              </div>
              <p className="stock-demo-note">Administrative changes are recorded in the audit log. Password support staff can direct customers to secure password reset; staff never see customer passwords.</p>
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
                    <p>Open My Portfolio from your dashboard to view your portfolio summary.</p>
                  </details>
                  <details className="support-faq">
                    <summary>Are the displayed balances real?</summary>
                    <p>Not yet. Account services are still being configured. The website does not currently hold funds or execute investments.</p>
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

              <div className="settings-group">
                <div className="settings-group-heading"><span>YOUR REQUESTS</span><h3>Support history</h3></div>
                {(workspace.tickets || []).length ? (workspace.tickets || []).map(ticket => (
                  <article className="support-contact-item" key={ticket.id}>
                    <strong>{ticket.subject} · {ticket.status.replaceAll('_', ' ').toUpperCase()}</strong>
                    <p>{ticket.message}</p>
                  </article>
                )) : <p className="settings-privacy-note">Your support requests will appear here after submission.</p>}
              </div>

              <div className="settings-group support-form-card">
                <div className="settings-group-heading">
                  <span>SEND AN ENQUIRY</span>
                  <h3>Contact support</h3>
                </div>
                <form onSubmit={async (event) => {
                  event.preventDefault()
                  const form = event.currentTarget
                  const values = new FormData(form)
                  setSupportBusy(true)
                  setSupportMessage('')
                  try {
                    await submitSupportTicket({
                      userId: session.user.id,
                      subject: String(values.get('subject') || ''),
                      message: String(values.get('message') || ''),
                    })
                    form.reset()
                    setSupportMessage('Your support request has been submitted.')
                  } catch (error) {
                    setSupportMessage(error.message || 'Your request could not be submitted.')
                  } finally {
                    setSupportBusy(false)
                  }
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
                    <input type="text" name="subject" placeholder="What do you need help with?" required />
                  </label>
                  <label className="support-message-label">
                    Message
                    <textarea name="message" rows="5" placeholder="Describe your enquiry..." required />
                  </label>
                  <button type="submit" className="support-submit-button" disabled={supportBusy}>{supportBusy ? "Submitting..." : "Submit enquiry"}</button>
                </form>
                {supportMessage && <p className="auth-message" role="status">{supportMessage}</p>}
                <p className="stock-demo-note">Your support request is stored securely in your Nexora account.</p>
              </div>
            </section>
          )}

          <footer className="dash-footer">
            © 2026 Nexora Capital & Investments · Investment involves risk.
          </footer>
        </main>
        <nav className="mobile-bottom-nav" aria-label="Main account navigation">
          <button className={active === 'Overview' ? 'active' : ''} onClick={() => setActive('Overview')}><span>⌂</span><small>Home</small></button>
          <button className={active === 'My Portfolio' ? 'active' : ''} onClick={() => setActive('My Portfolio')}><span>◈</span><small>Wealth</small></button>
          <button className={active === 'Stock Markets' ? 'active' : ''} onClick={() => setActive('Stock Markets')}><span>⌁</span><small>Markets</small></button>
          <button className={active === 'Transactions' ? 'active' : ''} onClick={() => setActive('Transactions')}><span>↔</span><small>Activity</small></button>
          <button className={active === 'My Account' ? 'active' : ''} onClick={() => setActive('My Account')}><span>◎</span><small>Me</small></button>
        </nav>
      </div>
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a className="brand" href="#home" onClick={() => setMobileMenu(false)} aria-label="Nexora Capital home">
          <span className="brand-icon">N</span>
          <span>NEXORA<small>CAPITAL & INVESTMENTS</small></span>
        </a>
        <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation menu" aria-expanded={mobileMenu}>☰</button>
        <div className={`nav-links ${mobileMenu ? "mobile-open" : ""}`}>
          <a href="#home" onClick={() => setMobileMenu(false)}>Home</a>
          <a href="#about" onClick={() => setMobileMenu(false)}>About</a>
          <a href="#markets" onClick={() => setMobileMenu(false)}>Markets</a>
          <a href="#services" onClick={() => setMobileMenu(false)}>Services</a>
          <a href="#register" onClick={() => setMobileMenu(false)}>Contact</a>
        </div>
        <div className="nav-actions">
          <button className="login" onClick={() => { setMobileMenu(false); openAuth('login') }}>Client Login</button>
          <button className="nav-button" onClick={() => { setMobileMenu(false); openAuth('signup') }}>Open an Account</button>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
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

        <section className="stats" id="about">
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
