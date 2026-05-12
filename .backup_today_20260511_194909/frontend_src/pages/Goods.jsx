import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../CartContext';

export default function Goods() {
  const [allGoods, setAllGoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchParams] = useSearchParams();
  const categorySlug = searchParams.get('category') || '';
  const categoryId = searchParams.get('cid') || '';
  const q = searchParams.get('q') || '';
  const { addToCart } = useCart();

  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (categorySlug) {
      api.getGoods(undefined, categorySlug).then(setAllGoods);
    } else if (categoryId) {
      api.getGoods(Number(categoryId)).then(setAllGoods);
    } else {
      api.getGoods().then(setAllGoods);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categorySlug, categoryId]);

  const findCat = (slug, id) => {
    if (id) {
      for (const cat of categories) {
        if (cat.id === id) return cat;
        if (cat.children) {
          for (const sub of cat.children) {
            if (sub.id === id) return { ...sub, parent: cat };
          }
        }
      }
      return null;
    }
    if (!slug) return null;
    for (const cat of categories) {
      if (cat.slug === slug) return cat;
      if (cat.children) {
        for (const sub of cat.children) {
          if (sub.slug === slug) return { ...sub, parent: cat };
        }
      }
    }
    return null;
  };

  const currentCat = findCat(categorySlug, Number(categoryId) || null);
  const parentCat = currentCat?.parent || (currentCat ? { name: currentCat.name, slug: currentCat.slug, children: currentCat.children } : null);
  const isParentCat = currentCat && !currentCat.parent_id;
  const subCats = currentCat?.children || (currentCat?.parent ? (currentCat.parent.children || []) : []);

  const displayed = allGoods.filter(g => {
    if (q) {
      return g.name.includes(q) || (g.content || '').includes(q);
    }
    return true;
  });

  const parseImages = (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    try { return JSON.parse(val); } catch { return []; }
  };

  const getCategoryName = () => {
    if (q) return null;
    if (!categorySlug && !categoryId) return '全部商品';
    if (currentCat) {
      if (currentCat.parent) {
        return currentCat.parent.name;
      }
      return currentCat.name;
    }
    return '全部商品';
  };

  const getSubName = () => {
    if (!currentCat || !currentCat.parent) return null;
    return currentCat.name;
  };

  const catName = getCategoryName();
  const subName = getSubName();

  return (
    <div className="goods-page-wrap">
      {/* Breadcrumb */}
      <div style={{ marginBottom: 24, fontSize: 14, color: 'var(--text-muted)' }}>
        <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>首頁</Link>
        {catName && (
          <>
            <span style={{ margin: '0 10px', color: 'var(--border)' }}>/</span>
            {subName ? (
              <>
                <Link to={`/goods?category=${currentCat.parent?.slug || ''}`} style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>{catName}</Link>
                <span style={{ margin: '0 10px', color: 'var(--border)' }}>/</span>
                <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{subName}</span>
              </>
            ) : (
              <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{catName}</span>
            )}
          </>
        )}
      </div>

      {/* Search result */}
      {q && (
        <div style={{ marginBottom: 20, fontSize: 14, color: 'var(--text-light)' }}>
          搜尋「<strong style={{ color: 'var(--text)' }}>{q}</strong>」結果：共 {displayed.length} 件商品
        </div>
      )}

      {/* Subcategory filter chips */}
      {!q && subCats.length > 0 && (categorySlug || categoryId) && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          <button
            onClick={() => window.location.href = categorySlug ? `/goods?category=${categorySlug}` : '/goods'}
            style={{
              padding: '6px 16px',
              borderRadius: 20,
              border: '2px solid var(--primary)',
              background: 'transparent',
              color: 'var(--primary)',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: 13,
            }}
          >
            全部 {catName}
          </button>
          {subCats.map(sub => (
            <button
              key={sub.id}
              onClick={() => window.location.href = `/goods?category=${sub.slug}`}
              style={{
                padding: '6px 16px',
                borderRadius: 20,
                border: 'none',
                background: 'var(--text-light)',
                color: '#fff',
                fontWeight: 500,
                cursor: 'pointer',
                fontSize: 13,
                opacity: subName === sub.name ? 1 : 0.8,
              }}
            >
              {sub.name}
            </button>
          ))}
        </div>
      )}

      {/* Grid */}
      <div className="goods-grid">
        {displayed.map(g => {
          const imgList = parseImages(g.images);
          const coverImg = imgList[0] || g.image || `https://picsum.photos/seed/${g.id}/400/400`;
          return (
            <div key={g.id} className="goods-card">
              <Link to={`/goods/${g.id}`} className="goods-img-link">
                <img
                  src={coverImg}
                  alt={g.name}
                  className="goods-img"
                />
                {imgList.length > 1 && (
                  <div className="goods-img-dots">
                    {imgList.slice(0, imgList.length > 5 ? 5 : imgList.length).map((_, i) => (
                      <span key={i} className={`goods-img-dot ${i === 0 ? 'active' : ''}`} />
                    ))}
                  </div>
                )}
              </Link>
              <div className="goods-info">
                <div className="goods-category">{g.category_name || '未分類'}</div>
                <div className="goods-name">{g.name}</div>
                <p className="goods-desc">{g.content}</p>
                <div className="goods-bottom">
                  <div className="goods-price">${g.price}</div>
                  <button className="btn-add-card" onClick={() => addToCart(g)} title="加入購物車">
                    +
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {displayed.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <h3>沒有找到商品</h3>
          <p>嘗試其他分類或關鍵字</p>
          <Link to="/goods" className="btn-primary" style={{ marginTop: 16 }}>
            查看全部商品
          </Link>
        </div>
      )}
    </div>
  );
}
