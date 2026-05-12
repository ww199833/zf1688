import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function CategoryNav() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoverCat, setHoverCat] = useState(null);
  const hoverTimerRef = useRef(null);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  useEffect(() => {
    api.getCategories()
      .then(data => { setCategories(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{
        margin: '32px auto 0',
        maxWidth: 1280,
        padding: '0 32px',
        display: 'flex',
        gap: 8,
        flexWrap: 'wrap',
      }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{
            width: 100, height: 36, borderRadius: 8,
            background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.5s infinite',
          }} />
        ))}
        <style>{`
          @keyframes shimmer {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
        `}</style>
      </div>
    );
  }

  if (categories.length === 0) return null;

  return (
    <div style={{
      margin: '32px auto 0',
      maxWidth: 1280,
      padding: '0 32px',
    }}>
      {/* 分隔線標題 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
        <span style={{ fontSize: 22, fontWeight: 900, color: 'var(--primary)', letterSpacing: 6, whiteSpace: 'nowrap', textShadow: '0 1px 0 rgba(255,255,255,0.9), 0 2px 12px rgba(100,80,200,0.35)' }}>
          商　品　分　類
        </span>
        <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      </div>

      {/* 標籤列 */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 8,
        justifyContent: 'center',
      }}>
        <Link
          to="/goods"
          style={{
            padding: '8px 20px',
            borderRadius: 20,
            background: 'var(--primary)',
            color: '#fff',
            fontSize: 15,
            fontWeight: 900,
            textDecoration: 'none',
            transition: 'background 0.2s',
            letterSpacing: 1,
            textShadow: '0 1px 3px rgba(0,0,0,0.35)',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-dark)'}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--primary)'}
        >
          全部商品
        </Link>

        {categories.map((cat) => {
          const hasChildren = cat.children && cat.children.length > 0;
          return (
            <div
              key={cat.id}
              style={{ position: 'relative' }}
              onMouseEnter={() => {
                clearHoverTimer();
                hasChildren && setHoverCat(cat.id);
              }}
              onMouseLeave={() => {
                hoverTimerRef.current = setTimeout(() => setHoverCat(null), 200);
              }}
            >
              {hasChildren ? (
                <div style={{
                  padding: '8px 20px',
                  borderRadius: 20,
                  background: hoverCat === cat.id ? 'var(--primary-light)' : 'var(--bg-secondary)',
                  color: hoverCat === cat.id ? 'var(--primary)' : 'var(--text)',
                  fontSize: 15,
                  fontWeight: 900,
                  border: '1px solid',
                  borderColor: hoverCat === cat.id ? 'var(--primary-border)' : 'var(--border)',
                  cursor: 'default',
                  transition: 'all 0.2s',
                  letterSpacing: 1,
                  userSelect: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  textShadow: '0 1px 0 rgba(255,255,255,0.9), 0 3px 8px rgba(0,0,0,0.22)',
                }}>
                  {cat.name}
                  <svg
                    width="12" height="12" viewBox="0 0 24 24" fill="none"
                    stroke={hoverCat === cat.id ? 'var(--primary)' : 'currentColor'}
                    strokeWidth="2.5" strokeLinecap="round"
                    style={{ transition: 'transform 0.2s', transform: hoverCat === cat.id ? 'rotate(180deg)' : 'rotate(0deg)' }}
                  >
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </div>
              ) : (
                <Link
                  to={`/goods?category=${cat.slug}`}
                  style={{
                    padding: '8px 20px',
                    borderRadius: 20,
                    background: 'var(--bg-secondary)',
                    color: 'var(--text)',
                    fontSize: 15,
                    fontWeight: 900,
                    textDecoration: 'none',
                    border: '1px solid var(--border)',
                    transition: 'all 0.2s',
                    letterSpacing: 1,
                    display: 'inline-block',
                    textShadow: '0 1px 0 rgba(255,255,255,0.9), 0 3px 8px rgba(0,0,0,0.22)',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'var(--primary-light)';
                    e.currentTarget.style.borderColor = 'var(--primary-border)';
                    e.currentTarget.style.color = 'var(--primary)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'var(--bg-secondary)';
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.color = 'var(--text)';
                  }}
                >
                  {cat.name}
                </Link>
              )}

              {/* 子分類下拉 */}
              {hasChildren && hoverCat === cat.id && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
                    minWidth: 160,
                    zIndex: 200,
                    padding: '6px 0',
                    whiteSpace: 'nowrap',
                  }}
                  onMouseEnter={clearHoverTimer}
                  onMouseLeave={() => {
                    hoverTimerRef.current = setTimeout(() => setHoverCat(null), 200);
                  }}
                >
                  {cat.children.map(child => (
                    <Link
                      key={child.id}
                      to={`/goods?category=${child.slug}`}
                      style={{
                        display: 'block',
                        padding: '10px 20px',
                        fontSize: 14,
                        fontWeight: 800,
                        color: 'var(--text)',
                        textDecoration: 'none',
                        transition: 'background 0.15s, color 0.15s',
                        borderRadius: 0,
                        letterSpacing: 0.5,
                        textShadow: '0 1px 0 rgba(255,255,255,0.8), 0 2px 4px rgba(0,0,0,0.15)',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.background = 'var(--primary-light)';
                        e.currentTarget.style.color = 'var(--primary)';
                        e.currentTarget.style.textShadow = '0 1px 3px rgba(100,80,200,0.25)';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background = 'none';
                        e.currentTarget.style.color = 'var(--text)';
                        e.currentTarget.style.textShadow = '0 1px 0 rgba(255,255,255,0.8), 0 2px 4px rgba(0,0,0,0.15)';
                      }}
                    >
                      {child.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
