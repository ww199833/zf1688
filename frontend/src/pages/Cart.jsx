import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../CartContext';

const DELIVERY_OPTIONS = [
  { value: 'hct', label: '黑貓宅急便', icon: '🚚', desc: '1-2天' },
  { value: 'xinzhu', label: '新竹物流', icon: '📦', desc: '2-3天' },
  { value: '711', label: '7-11 超商取貨', icon: '🏪', desc: '3-5天' },
  { value: 'family', label: '全家超商取貨', icon: '🏪', desc: '3-5天' },
];

export default function Cart() {
  const { cart, removeFromCart, updateNum, clearCart, total } = useCart();
  const navigate = useNavigate();
  const [ordering, setOrdering] = useState(false);
  const [form, setForm] = useState({
    name: '', phone: '', email: '',
    delivery: 'hct',
    address: '', remark: '',
    storeName: '', storeAddress: '',
  });
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState('');
  const [errors, setErrors] = useState({});

  const isConvenience = form.delivery === '711' || form.delivery === 'family';
  const isHome = form.delivery === 'hct' || form.delivery === 'xinzhu';
  const shipping = total >= 1000 ? 0 : 60;
  const grandTotal = total + shipping;

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = '請填寫姓名';
    if (!form.phone.trim()) errs.phone = '請填寫電話';
    if (!form.phone.match(/^[\d\-\+\s]{7,20}$/)) errs.phone = '電話格式不正確';
    if (!form.email.trim()) errs.email = '請填寫 Email';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errs.email = 'Email 格式不正確';
    if (isHome && !form.address.trim()) errs.address = '請填寫收件地址';
    if (isConvenience && !form.storeName.trim()) errs.storeName = '請填寫超商門市名稱';
    if (isConvenience && !form.storeAddress.trim()) errs.storeAddress = '請填寫超商門市地址';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!validate()) return;
    setOrdering(true);
    try {
      const deliveryAddress = isConvenience
        ? `${form.delivery}:${form.storeName}|${form.storeAddress}`
        : form.address;

      for (const item of cart) {
        await api.createOrder({
          name: form.name,
          phone: form.phone,
          email: form.email,
          address: deliveryAddress,
          goods: item.name,
          num: item.num,
          product_id: item.id,
          remark: form.remark,
          delivery: form.delivery,
        });
      }
      clearCart();
      setShowForm(false);
      setMsg('訂單已送出，我們會儘快聯繫您！');
      setTimeout(() => setMsg(''), 4000);
    } catch (err) {
      alert(err.message);
    } finally {
      setOrdering(false);
    }
  };

  if (msg) return (
    <div className="page">
      <div className="empty-state">
        <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
        <h3>訂單已送出</h3>
        <p>{msg}</p>
        <Link to="/goods" className="btn-primary" style={{ marginTop: 16, display: 'inline-flex', padding: '12px 32px', textDecoration: 'none' }}>
          繼續購物
        </Link>
      </div>
    </div>
  );

  if (cart.length === 0) return (
    <div className="page">
      <div className="empty-state">
        <div className="empty-state-icon">🛒</div>
        <h3>購物車是空的</h3>
        <p>還沒有加入任何商品，快去逛逛吧！</p>
        <Link to="/goods" className="btn-primary" style={{ marginTop: 16, display: 'inline-flex', padding: '12px 32px', textDecoration: 'none' }}>
          去逛逛
        </Link>
      </div>
    </div>
  );

  return (
    <div className="page">
      <div style={{ marginBottom: 24 }}>
        <div className="section-tag">購物車</div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text)' }}>
          我的購物車 <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--text-muted)' }}>({cart.length} 件商品)</span>
        </h1>
      </div>

      <div className="cart-layout">
        {/* 左側：商品列表 */}
        <div>
          {cart.map(item => (
            <div key={item.id} className="cart-item">
              <img
                src={item.image || `https://picsum.photos/seed/${item.id}/80/80`}
                alt={item.name}
                className="cart-item-img"
              />
              <div className="cart-item-info">
                <div className="cart-item-name">{item.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.content}</div>
              </div>
              <div className="cart-item-price">NT$ {item.price}</div>
              <div className="cart-item-qty">
                <button className="qty-btn" onClick={() => updateNum(item.id, item.num - 1)}>−</button>
                <span className="cart-qty-num">{item.num}</span>
                <button className="qty-btn" onClick={() => updateNum(item.id, item.num + 1)}>+</button>
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--primary)', minWidth: 80, textAlign: 'right', flexShrink: 0 }}>
                NT$ {item.price * item.num}
              </div>
              <button className="cart-item-remove" onClick={() => removeFromCart(item.id)}>移除</button>
            </div>
          ))}

          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              onClick={clearCart}
              style={{
                padding: '8px 16px',
                background: 'transparent',
                color: 'var(--text-muted)',
                border: '1px solid var(--border)',
                borderRadius: 4,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              清空購物車
            </button>
            <Link to="/goods" style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 700 }}>
              ← 繼續購物
            </Link>
          </div>
        </div>

        {/* 右側：結帳摘要 + 表單 */}
        <div>
          <div className="cart-summary">
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 16 }}>訂單摘要</h3>
            <div className="cart-summary-row">
              <span>小計</span><span>NT$ {total}</span>
            </div>
            <div className="cart-summary-row">
              <span>運費</span>
              <span style={{ color: shipping === 0 ? 'var(--success)' : 'var(--text)' }}>
                {shipping === 0 ? '免費' : `NT$ ${shipping}`}
              </span>
            </div>
            <div className="cart-summary-total">
              <span>合計</span>
              <span className="price">NT$ {grandTotal}</span>
            </div>

            {shipping > 0 && (
              <div style={{
                marginTop: 12,
                padding: '10px 12px',
                background: '#fff8e1',
                borderRadius: 4,
                fontSize: 12,
                color: 'var(--warning)',
                textAlign: 'center',
              }}>
                滿 NT$ 1000 免運，再加 NT$ {1000 - total}
              </div>
            )}

            {!showForm ? (
              <button
                className="btn-primary"
                onClick={() => setShowForm(true)}
                style={{ width: '100%', marginTop: 16, padding: 12, fontSize: 15, justifyContent: 'center' }}
              >
                填寫訂單資訊
              </button>
            ) : (
              <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
                {/* 收件人資訊 */}
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 }}>
                  👤 收件人資訊
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>姓名 <span>*</span></label>
                    <input className={`form-control ${errors.name ? 'input-error' : ''}`} placeholder="王大明" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                    {errors.name && <div className="error-msg">{errors.name}</div>}
                  </div>
                  <div className="form-group">
                    <label>電話 <span>*</span></label>
                    <input className={`form-control ${errors.phone ? 'input-error' : ''}`} placeholder="0912-345-678" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                    {errors.phone && <div className="error-msg">{errors.phone}</div>}
                  </div>
                </div>
                <div className="form-group">
                  <label>Email <span>*</span></label>
                  <input className={`form-control ${errors.email ? 'input-error' : ''}`} type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                  {errors.email && <div className="error-msg">{errors.email}</div>}
                </div>

                {/* 配送方式 */}
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: 0.5, margin: '16px 0 12px' }}>
                  🚚 配送方式
                </div>
                <div className="delivery-options">
                  {DELIVERY_OPTIONS.map(opt => (
                    <label key={opt.value} className={`delivery-opt ${form.delivery === opt.value ? 'selected' : ''}`}>
                      <input type="radio" name="delivery" value={opt.value} checked={form.delivery === opt.value} onChange={e => setForm({ ...form, delivery: e.target.value })} style={{ display: 'none' }} />
                      <span style={{ fontSize: 16 }}>{opt.icon}</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 12 }}>{opt.label}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>

                {/* 配送地址 */}
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: 0.5, margin: '16px 0 12px' }}>
                  📍 配送地址
                </div>
                {isConvenience ? (
                  <>
                    <div className="form-group">
                      <label>超商門市名稱 <span>*</span></label>
                      <input className={`form-control ${errors.storeName ? 'input-error' : ''}`} placeholder={`例：${form.delivery === '711' ? '7-11' : '全家'} 中正店`} value={form.storeName} onChange={e => setForm({ ...form, storeName: e.target.value })} />
                      {errors.storeName && <div className="error-msg">{errors.storeName}</div>}
                    </div>
                    <div className="form-group">
                      <label>超商門市地址 <span>*</span></label>
                      <input className={`form-control ${errors.storeAddress ? 'input-error' : ''}`} placeholder="台北市中正區重慶南路一段" value={form.storeAddress} onChange={e => setForm({ ...form, storeAddress: e.target.value })} />
                      {errors.storeAddress && <div className="error-msg">{errors.storeAddress}</div>}
                    </div>
                  </>
                ) : (
                  <div className="form-group">
                    <label>收件地址 <span>*</span></label>
                    <input className={`form-control ${errors.address ? 'input-error' : ''}`} placeholder="請填寫完整收件地址" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
                    {errors.address && <div className="error-msg">{errors.address}</div>}
                  </div>
                )}

                {/* 備註 */}
                <div className="form-group" style={{ marginTop: 16 }}>
                  <label>備註</label>
                  <textarea className="form-control" placeholder="有什麼想告訴我們的？" value={form.remark} onChange={e => setForm({ ...form, remark: e.target.value })} rows={2} />
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button type="submit" className="btn-primary" disabled={ordering} style={{ flex: 1, justifyContent: 'center' }}>
                    {ordering ? '送出中...' : `確認送出（NT$ ${grandTotal}）`}
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setErrors({}); }}>
                    取消
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
