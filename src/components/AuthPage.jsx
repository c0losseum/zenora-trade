import React, { useState, useEffect } from 'react';
import { useTrading } from '../context/TradingContext';
import { TrendingUp, Lock, Mail, User, ShieldCheck, Check, X, Eye, EyeOff } from 'lucide-react';

const AuthPage = () => {
  const { handleLogin, handleRegister } = useTrading();
  const [isLogin, setIsLogin] = useState(true);
  
  // Form input states
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Password Requirement States
  const [reqs, setReqs] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    symbol: false
  });

  // Track password changes to validate requirements
  useEffect(() => {
    if (isLogin) return; // No need to validate on login screen
    
    setReqs({
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      symbol: /[^A-Za-z0-9]/.test(password)
    });
  }, [password, isLogin]);

  // Check if all registration requirements are met
  const allReqsMet = reqs.length && reqs.upper && reqs.lower && reqs.number && reqs.symbol;

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (isLogin) {
      // Login flow
      const result = handleLogin(username, password);
      if (result !== true) {
        setErrorMsg(result); // Show error message from context
      }
    } else {
      // Registration flow
      if (!allReqsMet) {
        setErrorMsg('Password belum memenuhi seluruh syarat keamanan!');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Konfirmasi password tidak cocok!');
        return;
      }
      
      const result = handleRegister(username, email, password);
      if (result !== true) {
        setErrorMsg(result); // Show error message from context
      }
    }
  };

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    setUsername('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setErrorMsg('');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      background: 'radial-gradient(circle at center, #0a0f24 0%, #060913 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Visual background glowing orbs */}
      <div style={{
        position: 'absolute',
        top: '20%',
        left: '25%',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'rgba(0, 240, 255, 0.07)',
        filter: 'blur(80px)',
        pointerEvents: 'none'
      }}></div>
      <div style={{
        position: 'absolute',
        bottom: '20%',
        right: '25%',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'rgba(140, 82, 255, 0.06)',
        filter: 'blur(80px)',
        pointerEvents: 'none'
      }}></div>

      {/* Main glass card wrapper */}
      <div className="glass-panel glow-cyan" style={{
        width: '100%',
        maxWidth: '450px',
        padding: '32px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
      }}>
        {/* Brand logo header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(0, 240, 255, 0.4)'
          }}>
            <TrendingUp size={26} color="#060913" strokeWidth={2.5} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              background: 'linear-gradient(90deg, #fff, #a5b4fc)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              margin: 0
            }}>
              ZENORA <span style={{ color: 'var(--color-primary)' }}>TRADE</span>
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px', fontWeight: 500 }}>
              {isLogin ? 'Masuk ke akun latihan trading Anda' : 'Buat akun latihan trading baru Anda'}
            </p>
          </div>
        </div>

        {/* Tab selector */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          background: 'var(--bg-input)',
          padding: '4px',
          borderRadius: '8px',
          border: '1px solid var(--border-color)'
        }}>
          <button
            onClick={() => { if (!isLogin) toggleAuthMode(); }}
            style={{
              padding: '10px',
              border: 'none',
              borderRadius: '6px',
              background: isLogin ? 'var(--bg-card-hover)' : 'transparent',
              color: isLogin ? 'var(--color-primary)' : 'var(--text-muted)',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            Masuk (Login)
          </button>
          <button
            onClick={() => { if (isLogin) toggleAuthMode(); }}
            style={{
              padding: '10px',
              border: 'none',
              borderRadius: '6px',
              background: !isLogin ? 'var(--bg-card-hover)' : 'transparent',
              color: !isLogin ? 'var(--color-primary)' : 'var(--text-muted)',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            Daftar (Register)
          </button>
        </div>

        {/* Error message alert */}
        {errorMsg && (
          <div style={{
            background: 'var(--color-danger-bg)',
            border: '1px solid rgba(255, 91, 91, 0.25)',
            color: 'var(--color-danger)',
            padding: '12px',
            borderRadius: '8px',
            fontSize: '0.8rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <X size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form elements */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Username Input */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">{isLogin ? 'Username atau Email' : 'Username'}</label>
            <div className="input-wrapper">
              <span style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }}>
                <User size={16} />
              </span>
              <input
                type="text"
                required
                className="form-input"
                style={{ paddingLeft: '44px' }}
                placeholder={isLogin ? 'Masukkan username / email...' : 'Pilih username baru...'}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          {/* Email Input - Only for Register */}
          {!isLogin && (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Alamat Email</label>
              <div className="input-wrapper">
                <span style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }}>
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  required
                  className="form-input"
                  style={{ paddingLeft: '44px' }}
                  placeholder="Masukkan alamat email aktif..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Password Input */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Password</label>
            <div className="input-wrapper">
              <span style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }}>
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                className="form-input"
                style={{ paddingLeft: '44px', paddingRight: '44px' }}
                placeholder="Masukkan password..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '16px',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex'
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Password checklist validation - Only for Register */}
          {!isLogin && (
            <div style={{
              background: 'rgba(255,255,255,0.01)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '12px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
                Syarat Keamanan Password:
              </span>
              
              {/* Checklist items */}
              {[
                { label: 'Minimal 8 karakter', val: reqs.length },
                { label: 'Mengandung Huruf Besar (A-Z)', val: reqs.upper },
                { label: 'Mengandung Huruf Kecil (a-z)', val: reqs.lower },
                { label: 'Mengandung Angka (0-9)', val: reqs.number },
                { label: 'Mengandung Simbol Khusus (!@#$%)', val: reqs.symbol }
              ].map((item, idx) => (
                <div 
                  key={idx} 
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px', 
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    color: item.val ? 'var(--color-success)' : 'var(--color-danger)',
                    transition: 'color 0.2s'
                  }}
                >
                  {item.val ? (
                    <Check size={12} strokeWidth={3} />
                  ) : (
                    <X size={12} strokeWidth={3} />
                  )}
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          )}

          {/* Confirm Password Input - Only for Register */}
          {!isLogin && (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Konfirmasi Password</label>
              <div className="input-wrapper">
                <span style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }}>
                  <Lock size={16} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="form-input"
                  style={{ paddingLeft: '44px' }}
                  placeholder="Ketik ulang password..."
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="btn-trade"
            disabled={!isLogin && !allReqsMet}
            style={{
              background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
              color: 'var(--text-inverse)',
              opacity: (!isLogin && !allReqsMet) ? 0.5 : 1,
              cursor: (!isLogin && !allReqsMet) ? 'not-allowed' : 'pointer',
              marginTop: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <span>{isLogin ? 'Masuk ke Platform' : 'Daftar & Masuk'}</span>
          </button>
        </form>

        {/* Demo credentials hint (Login Mode Only) */}
        {isLogin && (
          <div style={{
            background: 'rgba(0, 240, 255, 0.02)',
            border: '1px dashed var(--color-primary-glow)',
            borderRadius: '8px',
            padding: '12px',
            fontSize: '0.75rem',
            textAlign: 'center',
            color: 'var(--text-muted)'
          }}>
            💡 *Petunjuk Akun Demo Latihan:*<br />
            Username: <strong style={{ color: '#fff' }}>admin</strong> &nbsp;|&nbsp; Password: <strong style={{ color: '#fff' }}>Admin123!</strong>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthPage;
