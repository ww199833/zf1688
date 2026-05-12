import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function CategoryNav() {
  const [categories, setCategories] = useState([]);
  const [clickedCat, setClickedCat] = useState(null);
  const [hoverCat, setHoverCat] = useState(null);

  useEffect(() => {
    api.getCategories().then(setCategories);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest('.category-nav')) {
        setClickedCat(null);
      }
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  return (
    <div className="category-nav">
      <div className="category-nav-inner">
        {categories.map((cat) => {
          const hasChildren = cat.children && cat.children.length > 0;
          return (
            <div key={cat.id} className="category-nav-item" style={{ position: 'relative' }}
              onClick={(e) => {
                e.stopPropagation();
                if (hasChildren) {
                  const next = clickedCat === cat.id ? null : cat.id;
                  setClickedCat(next);
                }
              }}
              onMouseEnter={() => hasChildren && setHoverCat(cat.id)}
              onMouseLeave={() => hasChildren && setHoverCat(null)}
            >
              {hasChildren ? (
                <button
                  onClick={e => { e.stopPropagation(); e.preventDefault(); }}
                  style={{
                    padding: '14px 18px',
                    fontSize: 17,
                    fontWeight: 800,
                    color: (clickedCat === cat.id || hoverCat === cat.id) ? '#fff' : 'var(--text)',
                    background: (clickedCat === cat.id || hoverCat === cat.id) ? 'linear-gradient(135deg, #ff6b6b, #ee5a24)' : 'none',
                    border: 'none',
                    borderRadius: 6,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s',
                  }}
                >
                  {cat.name}
                </button>
              ) : (
                <Link to={`/goods?category=${cat.slug}`} style={{
                  padding: '14px 18px',
                  fontSize: 17,
                  fontWeight: 800,
                  color: 'var(--text)',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  transition: 'color 0.2s',
                  display: 'inline-block',
                }}>
                  {cat.name}
                </Link>
              )}

              {/* 子分類下拉 */}
              {(clickedCat === cat.id || hoverCat === cat.id) && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                  minWidth: 180,
                  zIndex: 1000,
                  padding: '8px 0',
                }}>
                  <Link to={`/goods?category=${cat.slug}`} style={{
                    display: 'block',
                    padding: '10px 18px',
                    fontSize: 14,
                    fontWeight: 600,
                    color: 'var(--text)',
                    textDecoration: 'none',
                    borderBottom: '1px solid var(--border)',
                    transition: 'background 0.15s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--primary)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    看全部 {cat.name}
                  </Link>
                  {cat.children.map(child => (
                    <Link key={child.id} to={`/goods?category=${child.slug}`} style={{
                      display: 'block',
                      padding: '10px 18px',
                      fontSize: 14,
                      fontWeight: 500,
                      color: 'var(--text)',
                      textDecoration: 'none',
                      borderBottom: '1px solid var(--border)',
                      transition: 'background 0.15s',
                    }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = '#fff'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--text)'; }}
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

      <style>{`
        .category-nav {
          background: var(--surface);
          border-bottom: 1px solid var(--border);
          padding: 0;
          width: 100%;
        }
        .category-nav-inner {
          max-width: 1280px;
          margin: 0 auto;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 0;
          flex-wrap: wrap;
        }
        .category-nav-item {
          display: flex;
          align-items: center;
        }
      `}</style>
    </div>
  );
}
