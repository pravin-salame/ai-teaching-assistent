import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
              <span>🎓</span>
            </div>
            <h1>AI Teaching Assistant</h1>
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
            <div className="qr-code">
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
    </div>
  );
}
