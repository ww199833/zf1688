import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../CartContext';
import { useI18n } from '../i18n/I18nContext';

export default function Navbar() {
  const { cart } = useCart();
  const { lang, setLang, languages } = useI18n();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [langOpen, setLangOpen] = useState(false);
  const cartCount = cart.reduce((s, i) => s + i.num, 0);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/goods?q=${encodeURIComponent(search.trim())}`);
      setSearch('');
    }
  };

  return (
    <>
      {/* Top Banner */}
      <div className="top-banner">
        <span style={{ letterSpacing: 5, fontWeight: 700 }}>SHOP LIX</span>
        <span style={{ margin: '0 10px', opacity: 0.5 }}>|</span>
        中豪易購國際貿易 · 全站滿千免運 · 新會員首購九折優惠中
      </div>

      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-inner">
          {/* Logo */}
          <Link to="/" className="nav-logo">
            <span style={{
              display: 'inline-block',
              width: 14,
              height: 14,
              background: 'var(--primary)',
              borderRadius: '50%',
              boxShadow: '0 0 8px var(--primary)',
              flexShrink: 0,
            }} />
            <span className="nav-logo-text">SHOP <span style={{ color: 'var(--primary)' }}>LIX</span></span>
            <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)', letterSpacing: 2, marginLeft: 10 }}>中豪易購國際貿易</span>
          </Link>

          {/* Center nav links */}
          <div className="nav-links" style={{ justifyContent: 'center' }}>
            <Link to="/" className="nav-link">首頁</Link>
            <Link to="/about" className="nav-link">關於我們</Link>
            <Link to="/contact" className="nav-link">聯絡我們</Link>
          </div>

          {/* Right actions */}
          <div className="nav-actions">
            {/* Search */}
            <form className="nav-search" onSubmit={handleSearch}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="搜尋商品..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </form>

            {/* Envelope */}
            <Link to="/contact" title="聯絡我們" style={{ display: 'flex', alignItems: 'center', color: 'var(--text)', textDecoration: 'none', padding: '0 8px' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </Link>

            {/* Language Switcher */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setLangOpen(!langOpen)}
                title="切換語言"
                style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '7px 10px', color: 'var(--text)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--primary)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text)'}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </button>

              {langOpen && (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 6px)', right: 0,
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                  overflow: 'hidden', zIndex: 9999, minWidth: 140,
                }}>
                  {languages.map(l => (
                    <button
                      key={l.code}
                      onClick={() => { setLang(l.code); setLangOpen(false); }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        width: '100%', padding: '11px 16px',
                        background: lang === l.code ? 'var(--primary)' : 'transparent',
                        color: lang === l.code ? '#fff' : 'var(--text)',
                        border: 'none', cursor: 'pointer', fontSize: 14,
                        fontFamily: 'inherit', fontWeight: lang === l.code ? 700 : 500,
                        transition: 'background 0.15s',
                        textAlign: 'left',
                      }}
                      onMouseEnter={e => { if (lang !== l.code) { e.currentTarget.style.background = 'var(--bg)'; }}}
                      onMouseLeave={e => { if (lang !== l.code) { e.currentTarget.style.background = 'transparent'; }}}
                    >
                      <span style={{ fontSize: 18 }}>{l.flag}</span>
                      {l.native}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Member / Login */}
            <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '7px 12px', color: 'var(--text)', textDecoration: 'none', fontSize: 13, fontWeight: 600, border: '1px solid var(--border)', borderRadius: 20, transition: 'all 0.2s', whiteSpace: 'nowrap' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.color = 'var(--primary)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text)'; }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              會員
            </Link>

            {/* Cart */}
            <Link to="/cart" style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 4, padding: '6px 14px', color: 'var(--primary)', fontWeight: 700, fontSize: 14, border: '1.5px solid var(--primary)', borderRadius: 20, textDecoration: 'none', transition: 'all 0.2s', whiteSpace: 'nowrap' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--primary)'; }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              購物車
              {cartCount > 0 && (
                <span style={{ position: 'absolute', top: -6, right: -6, background: '#FF5722', color: '#fff', fontSize: 10, fontWeight: 800, width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>
    </>
  );
}
