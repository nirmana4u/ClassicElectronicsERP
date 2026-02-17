import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import logoImg from '../assets/logo.png';

export default function LoginPage() {
  const { login } = useAuth();

  // Step 1: Username → Step 2: Location → Step 3: Password
  const [step, setStep] = useState(1);
  const [userName, setUserName] = useState('');
  const [locations, setLocations] = useState([]);
  const [locationCode, setLocationCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  /* ── Step 1: fetch allowed locations ── */
  const handleUserNameNext = async () => {
    if (!userName.trim()) {
      setError('Username is required.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const locs = await authService.getAllowedLocations(userName.trim());
      const locList = Array.isArray(locs) ? locs : locs.$values || [];
      if (locList.length === 0) {
        setError('No allowed locations found for this user, or user does not exist.');
        return;
      }
      setLocations(locList);
      setLocationCode(locList[0]);
      setStep(2);
    } catch (err) {
      setError(err.message || 'Failed to fetch locations.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Step 2 → 3 ── */
  const handleLocationNext = () => {
    if (!locationCode) {
      setError('Please select a location.');
      return;
    }
    setError('');
    setStep(3);
  };

  /* ── Step 3: login ── */
  const handleLogin = async () => {
    if (!password) {
      setError('Password is required.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await login({ userName: userName.trim(), locationCode, password });
      // AuthContext will set user → App.jsx will redirect to dashboard
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setError('');
    if (step === 3) { setPassword(''); setStep(2); }
    else if (step === 2) { setLocationCode(''); setLocations([]); setStep(1); }
  };

  const handleKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    if (step === 1) handleUserNameNext();
    else if (step === 2) handleLocationNext();
    else if (step === 3) handleLogin();
  };

  return (
    <div className="login-wrapper">
      {/* Background decoration */}
      <div className="login-bg-decoration">
        <div className="login-bg-circle c1"></div>
        <div className="login-bg-circle c2"></div>
        <div className="login-bg-circle c3"></div>
      </div>

      <div className="login-card">
        {/* Brand */}
        <div className="login-brand">
          <img src={logoImg} alt="Classic Electronics" className="login-brand-logo" />
          <h1 className="login-brand-title">Classic Electronics</h1>
          <p className="login-brand-sub">Login to your system</p>
        </div>

        {/* Step indicator */}
        <div className="login-steps">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={'login-step-dot' + (s === step ? ' active' : '') + (s < step ? ' done' : '')}
            >
              {s < step ? <i className="bi bi-check"></i> : s}
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="login-error">
            <i className="bi bi-exclamation-triangle"></i>
            {error}
          </div>
        )}

        {/* Step 1: Username */}
        {step === 1 && (
          <div className="login-step-body" onKeyDown={handleKeyDown}>
            <div className="login-field-label">
              <i className="bi bi-person"></i> Username
            </div>
            <div className="login-input-wrap">
              <input
                type="text"
                className="login-input"
                placeholder="Enter your username"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                autoFocus
                maxLength={50}
              />
            </div>
            <button className="login-btn" onClick={handleUserNameNext} disabled={loading}>
              {loading ? (
                <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Checking…</>
              ) : (
                <>Next <i className="bi bi-arrow-right"></i></>
              )}
            </button>
          </div>
        )}

        {/* Step 2: Location */}
        {step === 2 && (
          <div className="login-step-body" onKeyDown={handleKeyDown}>
            <div className="login-user-badge">
              <i className="bi bi-person-check"></i>
              <span>{userName}</span>
            </div>
            <div className="login-field-label">
              <i className="bi bi-geo-alt"></i> Select Location
            </div>
            <div className="login-location-grid">
              {locations.map((loc) => (
                <button
                  key={loc}
                  className={'login-location-card' + (locationCode === loc ? ' selected' : '')}
                  onClick={() => setLocationCode(loc)}
                >
                  <i className="bi bi-building"></i>
                  <span>{loc}</span>
                </button>
              ))}
            </div>
            <div className="login-btn-row">
              <button className="login-btn secondary" onClick={handleBack}>
                <i className="bi bi-arrow-left"></i> Back
              </button>
              <button className="login-btn" onClick={handleLocationNext} disabled={!locationCode}>
                Next <i className="bi bi-arrow-right"></i>
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Password */}
        {step === 3 && (
          <div className="login-step-body" onKeyDown={handleKeyDown}>
            <div className="login-user-badge">
              <i className="bi bi-person-check"></i>
              <span>{userName}</span>
              <span className="login-user-badge-loc">
                <i className="bi bi-geo-alt-fill"></i> {locationCode}
              </span>
            </div>
            <div className="login-field-label">
              <i className="bi bi-shield-lock"></i> Password
            </div>
            <div className="login-input-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                className="login-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
              <button
                className="login-eye-btn"
                onClick={() => setShowPassword(!showPassword)}
                type="button"
                tabIndex={-1}
              >
                <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>
            <div className="login-btn-row">
              <button className="login-btn secondary" onClick={handleBack}>
                <i className="bi bi-arrow-left"></i> Back
              </button>
              <button className="login-btn" onClick={handleLogin} disabled={loading}>
                {loading ? (
                  <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Signing in…</>
                ) : (
                  <><i className="bi bi-box-arrow-in-right"></i> Sign In</>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="login-footer">
          © 2026 Classic Electronics System — All rights reserved
        </div>
      </div>
    </div>
  );
}
