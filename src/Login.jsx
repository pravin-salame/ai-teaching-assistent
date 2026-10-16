import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, AlertCircle, MapPin, Award, Heart } from 'lucide-react';

export const SCHOOL_LOGO = 'https://www.stpaulcollegenagpur.com/Content/Images/new-img/stpaulcollege-logo.png';
export const QUOTE = 'Teach once, Learn anytime, Revise anywhere';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      if ((username === 'RudranshSalame' && password === 'StudentOfClass#5') || (username === 'demo' && password === 'Demo#123')) {
        onLogin(username);
      } else {
        setError('Invalid username or password.');
      }
      setLoading(false);
    }, 500);
  }

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="bg-blob blob-1"></div>
        <div className="bg-blob blob-2"></div>
      </div>
      <div className="login-content">
        <div className="login-card">
          <div className="login-header">
            <div className="logo-mark">
              {logoFailed ? <span>🎓</span> : <img src={SCHOOL_LOGO} alt="St Paul School logo" referrerPolicy="no-referrer" onError={() => setLogoFailed(true)} />}
            </div>
            <h1>AI Teaching Assistant</h1>
            <p className="quote">“{QUOTE}”</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {error && (
              <div className="error-alert">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="username">Username</label>
              <div className="input-wrapper">
                <Mail size={16} className="input-icon" />
                <input
                  data-tip="Enter your school username"
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  required
                  disabled={loading}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••••"
                  required
                  disabled={loading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  data-tip={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className={`login-btn ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Authenticating...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="login-footer">
            <p>Demo credentials:</p>
            <code>Username: demo</code>
            <code>Password: Demo#123</code>
          </div>
        </div>
        <aside className="login-side">
          <div className="qr-section">
            <div className="qr-code" data-tip="Scan with your phone camera">
              <img
                src="/QR_ai_teaching_assistent.png"
                alt="Scan to access AI Teaching Assistant"
                onError={(event) => {
                  event.currentTarget.closest('.qr-section').hidden = true;
                }}
              />
            </div>
            <h3>Scan to Access AI Teaching Assistant</h3>
            <p>
              Scan this QR code with your phone to quickly access
              your AI Teaching Assistant dashboard.
            </p>
          </div>

          <div className="login-features">
            <div className="feature-item">
              <span className="feature-icon">📚</span>
              <h3>Learn Better</h3>
              <p>Access curated lessons anytime</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🎤</span>
              <h3>Record Lessons</h3>
              <p>Teacher voice capture & transcription</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">✅</span>
              <h3>Smart Review</h3>
              <p>Multi-stage approval workflow</p>
            </div>
          </div>
        </aside>
      </div>
      <Credits />
    </div>
  );
}

export function Credits() {
  const year = new Date().getFullYear();
  return (
    <footer className="credits">
      <p className="quote credits-quote">“{QUOTE}”</p>
      <section className="credits-col">
        <h4>About the project</h4>
        <strong>AI Teaching Assistant</strong>
        <p>Teachers record a lesson, the school reviews and approves it, and students revise it anytime from any device.</p>
        <span className="credits-badge">🔬 Science Exhibition Project {year}</span>
      </section>
      <section className="credits-col">
        <h4>Developer</h4>
        <div className="credits-dev">
          <div className="credits-avatar" data-tip="Rudransh Pravin Salame · Class 5th C">RS</div>
          <div>
            <strong className="credits-name">Rudransh Pravin Salame</strong>
            <span>Student, Class 5th C</span>
            <em className="credits-sub">Guided by teachers and parents</em>
          </div>
        </div>
      </section>
      <section className="credits-col">
        <h4>Our school</h4>
        <strong>St Paul School, Hudkeshwar</strong>
        <span><MapPin size={14} /> Hudkeshwar Road, Nagpur, Maharashtra 440034</span>
        <span><Award size={14} /> CBSE-affiliated · since 2005</span>
      </section>
      <p className="credits-copy">
        © {year} Rudransh Pravin Salame · All rights reserved.
        <span>Made with <Heart size={12} fill="currentColor" /> for the students and teachers of St Paul School.</span>
      </p>
    </footer>
  );
}
