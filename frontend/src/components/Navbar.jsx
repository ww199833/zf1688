import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../CartContext';
import { useViewMode } from '../ViewModeContext';
import { useI18n } from '../i18n/I18nContext';

const API = import.meta.env.VITE_API_URL || '';

export default function Navbar() {
  const { cart } = useCart();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [banner, setBanner] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef(null);
  const { viewMode } = useViewMode();
  const { lang, switchLang, languages } = useI18n();
  const isMobileView = viewMode === 'mobile';
  const cartCount = cart.reduce((s, i) => s + i.num, 0);

  useEffect(() => {
    fetch(`${API}/api/banner`)
      .then(r => r.json())
      .then(data => setBanner(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [drawerOpen]);

  useEffect(() => {
    const handler = (e) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const bannerData = banner || {};
  const bannerEnabled = bannerData.enabled !== false;
  const bannerContent = bannerData.content || '★ 歡迎來到中豪易購國際貿易 ★';
  const bannerBg = bannerData.use_gradient !== false
    ? (bannerData.bg_gradient || 'linear-gradient(90deg, #fff 0%, #f5f0ff 50%, #fff 100%)')
    : (bannerData.bg_color || '#ffffff');
  const bannerFontSize = bannerData.font_size || 13;
  const bannerFontWeight = bannerData.font_weight || 'bold';
  const bannerFontColor = bannerData.font_color || '#7B2FFF';

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/goods?q=${encodeURIComponent(search.trim())}`);
      setSearch('');
    }
  };

  const handleLangSwitch = (code) => {
    switchLang(code);
    setLangMenuOpen(false);
  };

  const currentLang = languages.find(l => l.code === lang) || languages[0];

  const navLinks = [
    { to: '/', label: '首頁' },
    { to: '/intro', label: '公司介紹' },
    { to: '/contact', label: '聯絡我們' },
    { to: '/about', label: '關於我們' },
    { to: '/terms', label: '服務條款' },
    { to: '/help', label: '幫助中心' },
    { to: '/login', label: '登入 / 註冊' },
  ];

  if (isMobileView) {
    return (
      <>
        {/* Top Banner */}
        {bannerEnabled && (
          <div className="top-banner" style={{
            background: bannerBg, color: bannerFontColor,
            fontSize: bannerFontSize, fontWeight: bannerFontWeight,
          }}>
            <span>{bannerContent}</span>
          </div>
        )}

        {/* Mobile Header */}
        <header className="navbar-mobile">
          {/* Hamburger */}
          <button className="navbar-hamburger" onClick={() => setDrawerOpen(true)} aria-label="選單">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>

          {/* Logo */}
          <Link to="/" className="navbar-mobile-logo">
            <img src="/logo-brand.png" alt="SHOP LIX" />
            <span className="navbar-mobile-logo-text">SHOP LIX 中豪易購國際貿易</span>
          </Link>

          {/* Right: Lang + Cart */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Lang Switch */}
            <div ref={langMenuRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setLangMenuOpen(v => !v)}
                style={{
                  background: 'none', border: '1px solid #ddd', borderRadius: '6px',
                  padding: '4px 8px', cursor: 'pointer', fontSize: '12px', fontWeight: 600,
                  color: '#7B2FFF', display: 'flex', alignItems: 'center', gap: '4px',
                }}
              >
                {currentLang.flag} {currentLang.label}
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>
              {langMenuOpen && (
                <div style={{
                  position: 'absolute', right: 0, top: 'calc(100% + 4px)',
                  background: '#fff', border: '1px solid #e0e0e0', borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.12)', zIndex: 9999, overflow: 'hidden',
                  minWidth: '120px',
                }}>
                  {languages.map(l => (
                    <button
                      key={l.code}
                      onClick={() => handleLangSwitch(l.code)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        width: '100%', padding: '10px 14px', background: 'none',
                        border: 'none', cursor: 'pointer', fontSize: '13px',
                        color: l.code === lang ? '#7B2FFF' : '#333',
                        fontWeight: l.code === lang ? 700 : 400,
                        textAlign: 'left',
                      }}
                    >
                      {l.flag} {l.native}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Cart */}
            <Link to="/cart" className="navbar-mobile-cart" title="購物車">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="1.8">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
              {cartCount > 0 && <span className="nav-icon-badge">{cartCount}</span>}
            </Link>
          </div>
        </header>

        {/* Mobile Search Bar */}
        <div className="navbar-mobile-search-wrap">
          <form className="navbar-mobile-search" onSubmit={handleSearch}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              placeholder="搜尋商品..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </form>
        </div>

        {/* Slide-in Drawer */}
        {drawerOpen && (
          <div className="navbar-drawer-overlay" onClick={() => setDrawerOpen(false)}>
            <nav className="navbar-drawer" onClick={e => e.stopPropagation()}>
              <div className="navbar-drawer-header">
                <span>選單</span>
                <button onClick={() => setDrawerOpen(false)} aria-label="關閉">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>
              <div className="navbar-drawer-links">
                {navLinks.map(link => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="navbar-drawer-link"
                    onClick={() => setDrawerOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="navbar-drawer-footer">
                <span>SHOP LIX 中豪易購國際貿易</span>
              </div>
            </nav>
          </div>
        )}
      </>
    );
  }

  // ─── Desktop Navbar ───
  return (
    <div className="navbar-wrapper">
      {/* Top Banner */}
      <div className="top-banner" style={{
        background: bannerBg, color: bannerFontColor,
        fontSize: bannerFontSize, fontWeight: bannerFontWeight,
        display: bannerEnabled ? 'flex' : 'none',
      }}>
        <span>{bannerContent}</span>
      </div>

      <header className="navbar">
        <div className="navbar-inner">
          <div className="nav-logo-row">
            <nav className="nav-links-above">
              <Link to="/" className="nav-link">首頁</Link>
              <Link to="/intro" className="nav-link">公司介紹</Link>
              <Link to="/contact" className="nav-link">聯絡我們</Link>
            </nav>

            <div className="nav-logo-group">
              <Link to="/" className="nav-logo-icon">
                <img src="/logo-brand.png" alt="SHOP LIX" />
              </Link>
              <Link to="/" className="nav-logo">
                <span className="nav-logo-text">SHOP LIX 中豪易購國際貿易</span>
              </Link>
            </div>
          </div>

          <div className="nav-mid-trust">
            <div className="trust-item">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>
              <span>安心退換</span>
            </div>
            <div className="trust-divider"></div>
            <div className="trust-item">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F5C842" strokeWidth="2"><rect x="1" y="3" width="15" height="13" rx="2" ry="2"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
              <span>滿990免運</span>
            </div>
            <div className="trust-divider"></div>
            <div className="trust-item">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7B2FFF" strokeWidth="2"><path d="M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>
              <span>100% 正品</span>
            </div>
          </div>

          <div className="nav-right-group">
            {/* Language Switcher */}
            <div ref={langMenuRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setLangMenuOpen(v => !v)}
                title="切換語言"
                style={{
                  background: 'none', border: '1.5px solid #e0d4ff', borderRadius: '8px',
                  padding: '5px 10px', cursor: 'pointer', fontSize: '12px', fontWeight: 700,
                  color: '#7B2FFF', display: 'flex', alignItems: 'center', gap: '5px',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#f5f0ff'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="2" y1="12" x2="22" y2="12"/>
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                </svg>
                {currentLang.label}
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>
              {langMenuOpen && (
                <div style={{
                  position: 'absolute', right: 0, top: 'calc(100% + 6px)',
                  background: '#fff', border: '1px solid #ede8ff', borderRadius: '10px',
                  boxShadow: '0 6px 20px rgba(123,47,255,0.15)', zIndex: 9999,
                  overflow: 'hidden', minWidth: '140px',
                }}>
                  {languages.map(l => (
                    <button
                      key={l.code}
                      onClick={() => handleLangSwitch(l.code)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        width: '100%', padding: '10px 16px', background: 'none',
                        border: 'none', cursor: 'pointer', fontSize: '13px',
                        color: l.code === lang ? '#7B2FFF' : '#555',
                        fontWeight: l.code === lang ? 700 : 400,
                        textAlign: 'left',
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => { if (l.code !== lang) e.currentTarget.style.background = '#f9f5ff'; }}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="2" y1="12" x2="22" y2="12"/>
                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                      </svg>
                      <span style={{ flex: 1 }}>{l.native}</span>
                      {l.code === lang && (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7B2FFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form className="nav-search" onSubmit={handleSearch}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                type="text"
                placeholder="搜尋商品..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </form>

            <Link to="/cart" className="nav-icon-btn" title="購物車">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="1.8">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
              {cartCount > 0 && <span className="nav-icon-badge">{cartCount}</span>}
            </Link>
          </div>
        </div>
      </header>
    </div>
  );
}
