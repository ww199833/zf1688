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
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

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

  const parseColors = (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    try { return JSON.parse(val); } catch { return []; }
  };

  const parseSizes = (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    try { return JSON.parse(val); } catch { return []; }
  };

  const handleAddToCart = () => {
    addToCart({ ...good, num: quantity });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const colors = parseColors(good?.colors);
  const sizes = parseSizes(good?.sizes);
  const hasOptions = colors.length > 0 || sizes.length > 0;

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

  return (
    <div className="page">
      {/* Breadcrumb */}
      <div style={{ marginBottom: 32, fontSize: 14, color: 'var(--text-muted)' }}>
        <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>首頁</Link>
        <span style={{ margin: '0 10px', color: 'var(--border)' }}>/</span>
        <Link to="/goods" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>商品</Link>
        {good.category_name && (
          <>
            <span style={{ margin: '0 10px', color: 'var(--border)' }}>/</span>
            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{good.category_name}</span>
          </>
        )}
        <span style={{ margin: '0 10px', color: 'var(--border)' }}>/</span>
        <span style={{ color: 'var(--text)', fontWeight: 600 }}>{good.name}</span>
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
          <div className="goods-detail-price">NT$ {good.price}</div>
          {good.content && (
            <p className="goods-detail-desc">{good.content}</p>
          )}

          {/* 顏色選擇 */}
          {colors.length > 0 && (
            <div className="goods-option-section">
              <div className="goods-option-label">顏色</div>
              <div className="goods-color-options">
                {colors.map((color, i) => (
                  <button
                    key={i}
                    className={`goods-color-btn ${selectedColor === color.name ? 'active' : ''}`}
                    onClick={() => setSelectedColor(color.name)}
                    title={color.name}
                  >
                    <span
                      className="goods-color-circle"
                      style={{ backgroundColor: color.value || color.name }}
                    />
                    <span className="goods-color-name">{color.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 尺寸選擇 */}
          {sizes.length > 0 && (
            <div className="goods-option-section">
              <div className="goods-option-label">尺寸</div>
              <div className="goods-size-options">
                {sizes.map((size, i) => (
                  <button
                    key={i}
                    className={`goods-size-btn ${selectedSize === size ? 'active' : ''}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 數量選擇 */}
          <div className="goods-option-section">
            <div className="goods-option-label">數量</div>
            <div className="goods-qty-selector">
              <button
                className="goods-qty-btn"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >−</button>
              <span className="goods-qty-value">{quantity}</span>
              <button
                className="goods-qty-btn"
                onClick={() => setQuantity(quantity + 1)}
              >+</button>
            </div>
          </div>

          {/* 行動按鈕 */}
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button
              className={`btn-primary goods-detail-add-btn ${added ? 'btn-added' : ''}`}
              onClick={handleAddToCart}
              style={{ flex: 1 }}
            >
              {added ? '✓ 已加入購物車' : '加入購物車'}
            </button>
            <button
              className="btn-buy-now"
              onClick={() => navigate('/buy', { state: { product: { ...good, num: quantity } } })}
              style={{ flex: 1 }}
            >
              直接購買
            </button>
          </div>

          {/* 預計到貨 */}
          <div className="goods-delivery-info">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12,6 12,12 16,14"/>
            </svg>
            預計 3-5 個工作天到貨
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
