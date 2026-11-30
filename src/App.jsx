
import { useEffect, useState } from 'react'
import './App.css'

import db from './database/db'

import Clients from './components/Clients'
import Materials from './components/Materials'
import Workers from './components/Workers'
import Engineers from './components/Engineers'

// ==========================================
// PASSWORD HASHING
// ==========================================

async function hashPassword(password, salt) {
  const encoder = new TextEncoder()

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  )

  const result = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: 310000,
      hash: 'SHA-256'
    },
    key,
    256
  )

  return Array.from(new Uint8Array(result))
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')
}

function createSalt() {
  return crypto.getRandomValues(new Uint8Array(16))
}

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')
}

function hexToBytes(hex) {
  return new Uint8Array(
    hex.match(/.{2}/g).map(byte => parseInt(byte, 16))
  )
}

// ==========================================
// DASHBOARD MODULES
// ==========================================

const modules = [
  {
    name: 'Clients',
    icon: '👥',
    description: 'Manage company clients'
  },
  {
    name: 'Materials',
    icon: '📦',
    description: 'Manage construction materials'
  },
  {
    name: 'Workers',
    icon: '👷',
    description: 'Manage workers and labour'
  },
  {
    name: 'Engineer',
    icon: '👨‍💻',
    description: 'Manage company engineers'
  }
]

// ==========================================
// MAIN APP
// ==========================================

function App() {
  const [loading, setLoading] = useState(true)
  const [hasPassword, setHasPassword] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [forgotPassword, setForgotPassword] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [processing, setProcessing] = useState(false)

  const [activePage, setActivePage] = useState('Dashboard')

  // ==========================================
  // NAVIGATION
  // ==========================================

  function openPage(page) {
    setActivePage(page)
  }

  function backToDashboard() {
    setActivePage('Dashboard')
  }

  // ==========================================
  // CHECK EXISTING SESSION
  // ==========================================

  useEffect(() => {
    async function initialize() {
      try {
        const credential = await db.settings.get('password')
        const session = await db.settings.get('session')

        setHasPassword(!!credential)
        setIsLoggedIn(
          !!credential && session?.loggedIn === true
        )
      } catch (err) {
        console.error('Database initialization error:', err)
        setError('Unable to access local database.')
      } finally {
        setLoading(false)
      }
    }

    initialize()
  }, [])

  // ==========================================
  // CREATE PASSWORD
  // ==========================================

  async function handleSetup(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setProcessing(true)

    try {
      const salt = createSalt()
      const hash = await hashPassword(password, salt)

      await db.transaction('rw', db.settings, async () => {
        await db.settings.put({
          key: 'password',
          salt: bytesToHex(salt),
          hash
        })

        await db.settings.put({
          key: 'session',
          loggedIn: true
        })
      })

      setHasPassword(true)
      setIsLoggedIn(true)
      setPassword('')
      setConfirmPassword('')
      setActivePage('Dashboard')
    } catch (err) {
      console.error(err)
      setError('Could not save password. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  // ==========================================
  // LOGIN
  // ==========================================

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setProcessing(true)

    try {
      const credential = await db.settings.get('password')

      if (!credential) {
        setHasPassword(false)
        setError('Password setup is required.')
        return
      }

      const salt = hexToBytes(credential.salt)
      const hash = await hashPassword(password, salt)

      if (hash !== credential.hash) {
        setError('Incorrect password. Please try again.')
        return
      }

      await db.settings.put({
        key: 'session',
        loggedIn: true
      })

      setIsLoggedIn(true)
      setPassword('')
      setActivePage('Dashboard')
    } catch (err) {
      console.error(err)
      setError('Login failed. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  // ==========================================
  // RESET PASSWORD
  // ==========================================

  async function handlePasswordReset(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (password.length < 8) {
      setError('New password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('New passwords do not match.')
      return
    }

    setProcessing(true)

    try {
      const existingCredential = await db.settings.get('password')

      if (!existingCredential) {
        setError('No existing password was found.')
        setHasPassword(false)
        setForgotPassword(false)
        return
      }

      const salt = createSalt()
      const hash = await hashPassword(password, salt)

      await db.settings.put({
        key: 'password',
        salt: bytesToHex(salt),
        hash
      })

      setPassword('')
      setConfirmPassword('')
      setForgotPassword(false)
      setShowPassword(false)

      setSuccess(
        'Password updated successfully. You can now log in with your new password.'
      )
    } catch (err) {
      console.error(err)
      setError('Could not update password. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  // ==========================================
  // FORGOT PASSWORD
  // ==========================================

  function openForgotPassword() {
    setForgotPassword(true)
    setPassword('')
    setConfirmPassword('')
    setError('')
    setSuccess('')
    setShowPassword(false)
  }

  // ==========================================
  // BACK TO LOGIN
  // ==========================================

  function backToLogin() {
    setForgotPassword(false)
    setPassword('')
    setConfirmPassword('')
    setError('')
    setSuccess('')
    setShowPassword(false)
  }

  // ==========================================
  // LOGOUT
  // ==========================================

  async function handleLogout() {
    const confirmed = window.confirm(
      'Are you sure you want to log out?'
    )

    if (!confirmed) return

    try {
      await db.settings.put({
        key: 'session',
        loggedIn: false
      })

      setIsLoggedIn(false)
      setActivePage('Dashboard')
      setPassword('')
      setError('')
      setSuccess('')
    } catch (err) {
      console.error(err)
      alert('Unable to log out. Please try again.')
    }
  }

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Loading Zain Khiljee Construction...</p>
      </div>
    )
  }

  // ==========================================
  // ACTIVE COMPONENT
  // ==========================================

  function renderActivePage() {
    switch (activePage) {

      case 'Clients':
        return <Clients onBack={backToDashboard} />

      case 'Materials':
        return <Materials onBack={backToDashboard} />

      case 'Workers':
        return <Workers onBack={backToDashboard} />

      case 'Engineer':
        return <Engineers onBack={backToDashboard} />

      default:
        return (
          <div className="dashboard">

            <header className="dashboard-header">

              <div className="brand">
                <div className="brand-icon">ZK</div>

                <div className="brand-info">
                  <h2>Zain Khiljee</h2>
                  <span>CONSTRUCTION COMPANY</span>
                </div>
              </div>

              <button
                className="logout-btn"
                onClick={handleLogout}
              >
                <span>↪</span> Logout
              </button>

            </header>

            <main className="dashboard-content">

              <div className="welcome-card">

                <div className="welcome-icon">🏗️</div>

                <h1>Welcome to Zain Khiljee Construction</h1>

                <p>
                  Your company management system is ready.
                </p>

                <div className="status">
                  <span></span>
                  Secure local session active
                </div>

              </div>

              <h2 className="section-title">Dashboard</h2>

              <div className="dashboard-grid">

                {modules.map(module => (
                  <button
                    type="button"
                    className="module-card"
                    key={module.name}
                    onClick={() => openPage(
                      module.name === 'Engineer'
                        ? 'Engineer'
                        : module.name
                    )}
                  >

                    <span className="module-icon">
                      {module.icon}
                    </span>

                    <h3>{module.name}</h3>

                    <p>{module.description}</p>

                  </button>
                ))}

              </div>

            </main>

            <footer className="footer">
              © {new Date().getFullYear()} Zain Khiljee Construction Company
            </footer>

          </div>
        )
    }
  }

  // ==========================================
  // SHOW DASHBOARD / MODULES
  // ==========================================

  if (isLoggedIn) {
    return renderActivePage()
  }

  // ==========================================
  // AUTHENTICATION PAGE
  // ==========================================

  const pageTitle = !hasPassword
    ? 'Secure Your Software'
    : forgotPassword
      ? 'Reset Password'
      : 'Welcome Back'

  const pageDescription = !hasPassword
    ? 'Create a password to protect your company data. You will only need to do this once.'
    : forgotPassword
      ? 'Enter a new password. No verification is required.'
      : 'Enter your password to access your company software.'

  return (
    <div className="auth-page">

      <div className="auth-container">

        <div className="auth-brand">

          <div className="logo-box">ZK</div>

          <h1>ZAIN KHILJEE</h1>

          <p>CONSTRUCTION COMPANY</p>

          <div className="brand-line"></div>

          <span>BUILDING A BETTER TOMORROW</span>

        </div>

        <div className="auth-card">

          <div className="lock-icon">
            {!hasPassword
              ? '🔒'
              : forgotPassword
                ? '🔑'
                : '🔐'}
          </div>

          <h2>{pageTitle}</h2>

          <p className="auth-description">
            {pageDescription}
          </p>

          <form
            onSubmit={
              !hasPassword
                ? handleSetup
                : forgotPassword
                  ? handlePasswordReset
                  : handleLogin
            }
          >

            <label htmlFor="password">
              {forgotPassword
                ? 'New Password'
                : hasPassword
                  ? 'Password'
                  : 'Create Password'}
            </label>

            <div className="password-input">

              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder={
                  forgotPassword
                    ? 'Enter new password'
                    : hasPassword
                      ? 'Enter your password'
                      : 'Create a password'
                }
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete={
                  !hasPassword || forgotPassword
                    ? 'new-password'
                    : 'current-password'
                }
              />

              <button
                type="button"
                className="show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>

            </div>

            {(!hasPassword || forgotPassword) && (
              <>

                <label
                  htmlFor="confirm-password"
                  className="confirm-label"
                >
                  Confirm Password
                </label>

                <input
                  id="confirm-password"
                  className="confirm-input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter password again"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />

                <p className="password-hint">
                  Use at least 8 characters.
                </p>

              </>
            )}

            {error && (
              <div className="message error-message">
                {error}
              </div>
            )}

            {success && (
              <div className="message success-message">
                {success}
              </div>
            )}

            <button
              className="submit-btn"
              type="submit"
              disabled={processing}
            >
              {processing
                ? 'Please wait...'
                : !hasPassword
                  ? 'Create Password →'
                  : forgotPassword
                    ? 'Update Password →'
                    : 'Login to Software →'}
            </button>

          </form>

          {hasPassword && !forgotPassword && (
            <button
              type="button"
              className="forgot-password-btn"
              onClick={openForgotPassword}
            >
              Forgot Password?
            </button>
          )}

          {hasPassword && forgotPassword && (
            <button
              type="button"
              className="back-login-btn"
              onClick={backToLogin}
            >
              ← Back to Login
            </button>
          )}

          <div className="security-note">
            <span>🔒</span>
            Your password is hashed and stored locally.
          </div>

        </div>

        <p className="auth-footer">
          © {new Date().getFullYear()} Zain Khiljee Construction Company
        </p>

      </div>

    </div>
  )
}

export default App
