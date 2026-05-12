import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useUser } from '../UserContext';
import { useI18n } from '../i18n/I18nContext';

export default function Register() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { login } = useUser();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      await api.register(form.name, form.email, form.password);
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setErr(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="member-page">
      {/* Status Bar */}
      <div className="member-status-bar">
        <span className="member-status-time">9:41</span>
        <div className="member-status-icons">
          <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
            <rect x="0" y="4" width="3" height="8" rx="1"/>
            <rect x="4" y="2" width="3" height="10" rx="1"/>
            <rect x="8" y="0" width="3" height="12" rx="1"/>
            <rect x="12" y="4" width="3" height="8" rx="1" opacity="0.4"/>
          </svg>
          <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor">
            <path d="M8.5 0C4.91 0 2 2.69 2 6C2 9.31 4.91 12 8.5 12C12.09 12 15 9.31 15 6C15 2.69 12.09 0 8.5 0ZM8.5 10.67C6.02 10.67 4.17 8.97 4.17 6.67C4.17 4.37 6.02 2.67 8.5 2.67C10.98 2.67 12.83 4.37 12.83 6.67C12.83 8.97 10.98 10.67 8.5 10.67Z"/>
            <path d="M8.5 3.33C7.05 3.33 5.83 4.39 5.83 6C5.83 7.61 7.05 8.67 8.5 8.67C9.95 8.67 11.17 7.61 11.17 6C11.17 4.39 9.95 3.33 8.5 3.33Z" opacity="0.6"/>
          </svg>
          <svg width="25" height="12" viewBox="0 0 25 12" fill="currentColor">
            <rect x="0" y="3" width="21" height="6" rx="1.5"/>
            <rect x="22" y="4.5" width="2" height="3" rx="0.5"/>
          </svg>
        </div>
      </div>

      {/* Header */}
      <div className="member-header">
        <button className="member-back-btn" onClick={() => navigate(-1)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <h1 className="member-header-title">{t('member_go_register')}</h1>
        <div style={{ width: 40 }} />
      </div>

      {/* Content */}
      <div className="member-content">
        {/* Logo */}
        <div className="member-logo">
          <img src="/logo-brand.png" alt="SHOP LIX" className="member-logo-icon" />
          <div className="member-logo-text-only">
            <span className="member-logo-main">{t('member_logo_main')}</span>
            <span className="member-logo-sub">{t('member_logo_sub')}</span>
          </div>
        </div>

        {/* Form */}
        <form className="member-form" onSubmit={handleSubmit}>
          {err && <div className="member-error">{err}</div>}

          <div className="member-input-group">
            <label className="member-label">{t('name')}</label>
            <input
              type="text"
              className="member-input"
              placeholder={t('member_name_placeholder')}
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              required
              autoComplete="name"
            />
          </div>

          <div className="member-input-group">
            <label className="member-label">{t('email')}</label>
            <input
              type="email"
              className="member-input"
              placeholder={t('member_email_placeholder')}
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
              autoComplete="email"
            />
          </div>

          <div className="member-input-group">
            <label className="member-label">{t('password')}</label>
            <div className="member-password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                className="member-input"
                placeholder={t('member_password_placeholder')}
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                className="member-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button type="submit" className="member-submit-btn" disabled={loading}>
            {loading ? t('member_register_loading') : t('member_go_register')}
          </button>
        </form>

        {/* Footer Link */}
        <div className="member-footer-link">
          {t('member_has_account')}<Link to="/login">{t('member_go_login')}</Link>
        </div>
      </div>
    </div>
  );
}
