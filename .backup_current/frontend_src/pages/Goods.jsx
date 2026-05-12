import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../CartContext';

export default function Goods() {
  const [categories, setCategories] = useState([]);
  const [allGoods, setAllGoods] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const cid = searchParams.get('cid') || '';
  const q = searchParams.get('q') || '';
  const { addToCart } = useCart();

  // Get flat list of all subcategories under a main category
  const getSubIds = (mainCat) => (mainCat.children || []).map(c => c.id);

  // Resolve current category name for breadcrumb
  const getCurrentCatName = () => {
    if (!cid) return null;
    for (const main of categories) {
      if (String(main.id) === cid) return main.name;
      for (const sub of main.children || []) {
        if (String(sub.id) === cid) return sub.name;
      }
    }
    return null;
  };

  useEffect(() => {
    api.getCategories().then(setCategories);
  }, []);

  useEffect(() => {
    if (cid) {
      const all = [];
      const mainCat = categories.find(c => String(c.id) === cid);
      if (mainCat) {
        // Show main + all subcategories' goods
        const ids = [mainCat.id, ...getSubIds(mainCat)];
        Promise.all(ids.map(id => api.getGoods(id))).then(results => {
          const map = {};
          results.flat().forEach(g => { map[g.id] = g; });
          setAllGoods(Object.values(map));
        });
      } else {
        // Subcategory
        api.getGoods(cid).then(setAllGoods);
      }
    } else {
      api.getGoods().then(setAllGoods);
    }
  }, [cid, categories]);

  const displayed = q
    ? allGoods.filter(g => g.name.includes(q) || (g.content || '').includes(q))
    : allGoods;

  const currentCatName = getCurrentCatName();

  const parseImages = (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    try { return JSON.parse(val); } catch { return []; }
  };

  return (
    <div className="goods-page-wrap">
      {/* Breadcrumb */}
      <div style={{ marginBottom: 20, fontSize: 13, color: 'var(--text-muted)' }}>
        <Link to="/" style={{ color: 'var(--text-muted)' }}>首頁</Link>
        <span style={{ margin: '0 8px', color: 'var(--border)' }}>/</span>
        <span style={{ color: 'var(--text)' }}>全部商品</span>
        {currentCatName && (
          <>
            <span style={{ margin: '0 8px', color: 'var(--border)' }}>/</span>
            <span style={{ color: 'var(--primary)' }}>{currentCatName}</span>
          </>
        )}
      </div>

      {/* Category filter */}
      <div className="category-row">
        <Link to="/goods" className={`category-pill ${!cid ? 'active' : ''}`}>全部</Link>
        {categories.map(main => (
          <span key={main.id} className="cat-pill-group">
            <Link
              to={`/goods?cid=${main.id}`}
              className={`category-pill ${cid == main.id ? 'active' : ''}`}
            >
              {main.name}
            </Link>
            {(main.children || []).length > 0 && (
              <div className="cat-sub-pills">
                {(main.children || []).map(sub => (
                  <Link
                    key={sub.id}
                    to={`/goods?cid=${sub.id}`}
                    className={`category-pill cat-sub-pill ${cid == sub.id ? 'active' : ''}`}
                  >
                    {sub.name}
                  </Link>
                ))}
              </div>
            )}
          </span>
        ))}
      </div>

      {/* Search result */}
      {q && (
        <div style={{ marginBottom: 20, fontSize: 14, color: 'var(--text-light)' }}>
          搜尋「<strong style={{ color: 'var(--text)' }}>{q}</strong>」結果：共 {displayed.length} 件商品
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
