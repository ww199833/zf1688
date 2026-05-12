import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../CartContext';

export default function GoodsDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [good, setGood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    api.getGoodsDetail(id)
      .then(g => {
        setGood(g);
        const imgs = parseImages(g.images);
        setActiveImg(imgs[0] || g.image || `https://picsum.photos/seed/${g.id}/600/600`);
      })
      .catch(() => navigate('/goods'))
      .finally(() => setLoading(false));
  }, [id]);

  const parseImages = (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    try { return JSON.parse(val); } catch { return []; }
  };

  if (loading) return (
    <div className="page">
      <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>載入中...</div>
    </div>
  );

  if (!good) return null;

  const imgList = parseImages(good.images);
  const detailList = parseImages(good.detail_images);
  const coverImg = imgList[0] || good.image || `https://picsum.photos/seed/${good.id}/600/600`;
  const allImgs = [coverImg, ...imgList.slice(1)].filter(Boolean);

  const handleAddToCart = () => {
    addToCart({ ...good, num: 1 });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="page">
      {/* Breadcrumb */}
      <div style={{ marginBottom: 24, fontSize: 13, color: 'var(--text-muted)' }}>
        <Link to="/" style={{ color: 'var(--text-muted)' }}>首頁</Link>
        <span style={{ margin: '0 8px', color: 'var(--border)' }}>/</span>
        <Link to="/goods" style={{ color: 'var(--text-muted)' }}>商品</Link>
        {good.category_name && (
          <>
            <span style={{ margin: '0 8px', color: 'var(--border)' }}>/</span>
            <span style={{ color: 'var(--primary)' }}>{good.category_name}</span>
          </>
        )}
        <span style={{ margin: '0 8px', color: 'var(--border)' }}>/</span>
        <span style={{ color: 'var(--text)' }}>{good.name}</span>
      </div>

      <div className="goods-detail-grid">
        {/* 左側：圖片 */}
        <div className="goods-detail-images">
          {/* 主圖 */}
          <div className="goods-detail-main-img-wrap">
            <img
              src={activeImg}
              alt={good.name}
              className="goods-detail-main-img"
              onError={e => { e.target.src = coverImg; }}
            />
          </div>

          {/* 縮圖列（主圖最多 9 張） */}
          {allImgs.length > 1 && (
            <div className="goods-detail-thumbs">
              {allImgs.map((img, i) => (
                <button
                  key={i}
                  className={`goods-detail-thumb-btn ${activeImg === img ? 'active' : ''}`}
                  onClick={() => setActiveImg(img)}
                >
                  <img
                    src={img}
                    alt={`圖片 ${i + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 6 }}
                    onError={e => { e.target.src = coverImg; }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 右側：資訊 */}
        <div className="goods-detail-info">
          {good.category_name && (
            <div className="goods-detail-category">{good.category_name}</div>
          )}
          <h1 className="goods-detail-name">{good.name}</h1>
          <div className="goods-detail-price">${good.price}</div>
          {good.content && (
            <p className="goods-detail-desc">{good.content}</p>
          )}

          <button
            className={`btn-primary goods-detail-add-btn ${added ? 'btn-added' : ''}`}
            onClick={handleAddToCart}
          >
            {added ? '✓ 已加入購物車' : '+ 加入購物車'}
          </button>

          <div className="goods-detail-meta">
            <div className="goods-detail-meta-item">
              <span className="goods-detail-meta-label">商品分類</span>
              <span className="goods-detail-meta-val">{good.category_name || '未分類'}</span>
            </div>
            {allImgs.length > 0 && (
              <div className="goods-detail-meta-item">
                <span className="goods-detail-meta-label">商品圖片</span>
                <span className="goods-detail-meta-val">{allImgs.length} 張</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 詳情圖 */}
      {detailList.length > 0 && (
        <div className="goods-detail-gallery">
          <h2 className="goods-detail-gallery-title">商品詳情</h2>
          <div className="goods-detail-gallery-grid">
            {detailList.map((img, i) => (
              <img
                key={i}
                src={img}
                alt={`詳情圖 ${i + 1}`}
                className="goods-detail-gallery-img"
                onError={e => { e.target.style.display = 'none'; }}
              />
            ))}
          </div>
        </div>
      )}

      {/* 返回 */}
      <div style={{ marginTop: 32, textAlign: 'center' }}>
        <Link to="/goods" className="btn-secondary">← 繼續逛逛</Link>
      </div>
    </div>
  );
}
