import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../CartContext';
import CategoryNav from './CategoryNav';

const API = import.meta.env.VITE_API_URL || '';

export default function Navbar() {
  const { cart } = useCart();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [banner, setBanner] = useState(null);
  const cartCount = cart.reduce((s, i) => s + i.num, 0);

  useEffect(() => {
    fetch(`${API}/api/banner`)
      .then(r => r.json())
      .then(data => {
        setBanner(data);
      })
      .catch(() => {});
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

  return (
    <div className="navbar-wrapper">
      {/* Top Banner */}
      <div className="top-banner" style={{
        background: bannerBg,
        color: bannerFontColor,
        fontSize: bannerFontSize,
        fontWeight: bannerFontWeight,
        display: bannerEnabled ? 'flex' : 'none',
      }}>
        <span>{bannerContent}</span>
      </div>

      {/* Main Navigation */}
      <header className="navbar">
        <div className="navbar-inner">
          {/* Logo + Links Column */}
          <div className="nav-logo-col">
            {/* Logo */}
            <Link to="/" className="nav-logo">
              <img src="/logo-brand.png" alt="SHOP LIX" className="nav-logo-img" />
              <span className="nav-logo-text">SHOP LIX 中豪易購國際貿易</span>
            </Link>

            {/* Navigation Links below Logo */}
            <nav className="nav-links">
              <Link to="/" className="nav-link">首頁</Link>
              <Link to="/intro" className="nav-link">公司介紹</Link>
              <Link to="/contact" className="nav-link">聯絡我們</Link>
            </nav>
          </div>

          {/* Right side: Search + Actions */}
          <div className="nav-right-group">
            {/* Search */}
            <form className="nav-search" onSubmit={handleSearch}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="搜尋商品..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </form>

            <Link to="/cart" className="nav-icon-btn" title="購物車">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              {cartCount > 0 && <span className="nav-icon-badge">{cartCount}</span>}
            </Link>
          </div>
        </div>
      </header>

      <CategoryNav />
    </div>
  );
}
