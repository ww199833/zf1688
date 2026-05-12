import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { api } from '../api';

const DELIVERY_OPTIONS = [
  { value: 'hct', label: '黑貓宅急便', icon: '🚚', desc: '預計 1-2 天到貨' },
  { value: 'xinzhu', label: '新竹物流', icon: '📦', desc: '預計 2-3 天到貨' },
  { value: '711', label: '7-11 超商取貨', icon: '🏪', desc: '預計 3-5 天到貨' },
  { value: 'family', label: '全家超商取貨', icon: '🏪', desc: '預計 3-5 天到貨' },
];

function DeliveryBadge({ value }) {
  const opt = DELIVERY_OPTIONS.find(o => o.value === value);
  if (!opt) return null;
  return <span style={{ fontSize: 12, background: 'var(--bg2)', padding: '2px 8px', borderRadius: 4, color: 'var(--text-muted)' }}>{opt.label}</span>;
}

function StepIndicator({ current }) {
  const steps = ['填寫資訊', '確認訂單', '完成'];
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 32 }}>
      {steps.map((label, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: i <= current ? 'var(--primary)' : 'var(--bg2)',
            color: i <= current ? '#fff' : 'var(--text-muted)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 14,
            transition: 'all 0.3s',
          }}>
            {i < current ? '✓' : i + 1}
          </div>
          <span style={{ marginLeft: 8, fontSize: 14, fontWeight: i === current ? 700 : 400, color: i <= current ? 'var(--text)' : 'var(--text-muted)' }}>
            {label}
          </span>
          {i < steps.length - 1 && (
            <div style={{ width: 40, height: 2, background: i < current ? 'var(--primary)' : 'var(--border)', margin: '0 12px', transition: 'all 0.3s' }} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function Buy() {
  const navigate = useNavigate();
  const location = useLocation();
  const product = location.state?.product;

  const [step, setStep] = useState(product ? 0 : -1);
  const [loading, setLoading] = useState(false);
  const [orderDone, setOrderDone] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    delivery: 'hct',
    address: '',
    storeName: '',
    storeAddress: '',
    remark: '',
  });

  const [errors, setErrors] = useState({});

  // If no product and no cart, redirect to goods
  const [cartItems, setCartItems] = useState([]);
  useEffect(() => {
    if (!product) {
      const saved = localStorage.getItem('cart');
      setCartItems(saved ? JSON.parse(saved) : []);
    }
  }, [product]);

  const isConvenience = form.delivery === '711' || form.delivery === 'family';
  const isHome = form.delivery === 'hct' || form.delivery === 'xinzhu';

  const subtotal = product ? product.price * product.num : cartItems.reduce((s, i) => s + i.price * i.num, 0);
  const shipping = subtotal >= 1000 ? 0 : 60;
  const total = subtotal + shipping;
  const items = product ? [{ ...product }] : cartItems;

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

  async function handleSubmit() {
    if (!validate()) return;
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleConfirm() {
    setLoading(true);
    try {
      const deliveryAddress = isConvenience
        ? `${form.delivery}:${form.storeName}|${form.storeAddress}`
        : form.address;

      const payload = {
        name: form.name,
        phone: form.phone,
        email: form.email,
        address: deliveryAddress,
        remark: form.remark,
        delivery: form.delivery,
      };

      if (product) {
        payload.goods = product.name;
        payload.num = product.num;
        payload.product_id = product.id;
        const res = await api.createOrder(payload);
        setOrderId(res.id);
      } else {
        // Send one order per cart item
        for (const item of cartItems) {
          await api.createOrder({
            ...payload,
            goods: item.name,
            num: item.num,
            product_id: item.id,
          });
        }
        // Clear cart
        localStorage.removeItem('cart');
        window.dispatchEvent(new Event('cart-updated'));
      }

      setStep(2);
      setOrderDone(true);
      setTimeout(() => navigate('/goods'), 4000);
    } catch (err) {
      alert(err.message);
      setStep(0);
    } finally {
      setLoading(false);
    }
  }

  // ── No items state ──
  if (!product && cartItems.length === 0 && step === -1) {
    return (
      <div className="page">
        <div className="empty-state">
          <div className="empty-state-icon">🛒</div>
          <h3>購物車是空的</h3>
          <p>還沒有選擇任何商品</p>
          <Link to="/goods" className="btn-primary" style={{ marginTop: 16, display: 'inline-block', padding: '12px 32px', textDecoration: 'none' }}>
            前往購物
          </Link>
        </div>
      </div>
    );
  }

  // ── Step 2: Confirmation ──
  if (step === 1) {
    const deliveryOpt = DELIVERY_OPTIONS.find(o => o.value === form.delivery);
    const displayAddress = isConvenience
      ? `${form.storeName}（${form.storeAddress}）`
      : form.address;

    return (
      <div className="page">
        <StepIndicator current={1} />
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: 20 }}>訂單確認</h2>

          {/* 收件人資訊摘要 */}
          <div className="order-confirm-section">
            <div className="order-confirm-title">收件人資訊</div>
            <div className="order-confirm-grid">
              <div><span className="label">姓名</span><span>{form.name}</span></div>
              <div><span className="label">電話</span><span>{form.phone}</span></div>
              <div><span className="label">Email</span><span>{form.email}</span></div>
              <div><span className="label">配送方式</span><span>{deliveryOpt?.icon} {deliveryOpt?.label}</span></div>
              <div style={{ gridColumn: '1 / -1' }}><span className="label">收件地址</span><span>{displayAddress}</span></div>
              {form.remark && <div style={{ gridColumn: '1 / -1' }}><span className="label">備註</span><span>{form.remark}</span></div>}
            </div>
            <button className="btn-text" onClick={() => setStep(0)} style={{ marginTop: 8 }}>
              ✏️ 修改資訊
            </button>
          </div>

          {/* 商品摘要 */}
          <div className="order-confirm-section">
            <div className="order-confirm-title">商品明細</div>
            {items.map(item => (
              <div key={item.id} className="order-confirm-item">
                <img src={item.image || `https://picsum.photos/seed/${item.id}/60/60`} alt={item.name} style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 8 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>x {item.num}</div>
                </div>
                <div style={{ fontWeight: 700, color: 'var(--primary)' }}>NT$ {item.price * item.num}</div>
              </div>
            ))}
          </div>

          {/* 金額摘要 */}
          <div className="order-confirm-section">
            <div className="order-confirm-title">金額明細</div>
            <div className="order-price-row"><span>小計</span><span>NT$ {subtotal}</span></div>
            <div className="order-price-row"><span>運費</span><span>{shipping === 0 ? <span style={{ color: 'var(--success)' }}>免費</span> : `NT$ ${shipping}`}</span></div>
            <div className="order-price-total"><span>合計</span><span className="price">NT$ {total}</span></div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            <button className="btn-secondary" onClick={() => setStep(0)} style={{ flex: 1, justifyContent: 'center', padding: 14 }}>
              上一步
            </button>
            <button className="btn-primary" onClick={handleConfirm} disabled={loading} style={{ flex: 2, justifyContent: 'center', padding: 14 }}>
              {loading ? '處理中...' : `確認送出（NT$ ${total}）`}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Step 3: Done ──
  if (step === 2) {
    return (
      <div className="page">
        <div className="empty-state">
          <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
          <h3>訂單已送出！</h3>
          <p style={{ marginTop: 8, color: 'var(--text-muted)' }}>感謝您的訂購，我們會儘快與您聯繫</p>
          {orderId && <p style={{ marginTop: 4, color: 'var(--text-muted)', fontSize: 13 }}>訂單編號：#{orderId}</p>}
          <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'center' }}>
            <Link to="/goods" className="btn-primary" style={{ padding: '12px 24px', textDecoration: 'none' }}>繼續購物</Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Step 0: Form ──
  return (
    <div className="page">
      <StepIndicator current={0} />

      <div className="buy-layout">
        {/* 左側：表單 */}
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 20 }}>填寫訂單資訊</h2>

          {/* 收件人資訊 */}
          <div className="buy-section">
            <div className="buy-section-title">👤 收件人資訊</div>
            <div className="form-row">
              <div className="form-group">
                <label>姓名 <span className="required">*</span></label>
                <input className={`form-control ${errors.name ? 'input-error' : ''}`} placeholder="王大明" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                {errors.name && <div className="error-msg">{errors.name}</div>}
              </div>
              <div className="form-group">
                <label>電話 <span className="required">*</span></label>
                <input className={`form-control ${errors.phone ? 'input-error' : ''}`} placeholder="0912-345-678" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                {errors.phone && <div className="error-msg">{errors.phone}</div>}
              </div>
            </div>
            <div className="form-group">
              <label>Email <span className="required">*</span></label>
              <input className={`form-control ${errors.email ? 'input-error' : ''}`} type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              {errors.email && <div className="error-msg">{errors.email}</div>}
            </div>
          </div>

          {/* 配送方式 */}
          <div className="buy-section">
            <div className="buy-section-title">🚚 配送方式</div>
            <div className="delivery-grid">
              {DELIVERY_OPTIONS.map(opt => (
                <label key={opt.value} className={`delivery-card ${form.delivery === opt.value ? 'selected' : ''}`}>
                  <input type="radio" name="delivery" value={opt.value} checked={form.delivery === opt.value} onChange={e => setForm({ ...form, delivery: e.target.value })} style={{ display: 'none' }} />
                  <div style={{ fontSize: 20, marginBottom: 4 }}>{opt.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{opt.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{opt.desc}</div>
                </label>
              ))}
            </div>
          </div>

          {/* 配送地址 */}
          <div className="buy-section">
            <div className="buy-section-title">📍 配送地址</div>
            {isConvenience ? (
              <>
                <div className="form-group">
                  <label>超商門市名稱 <span className="required">*</span></label>
                  <input className={`form-control ${errors.storeName ? 'input-error' : ''}`} placeholder={`例：${form.delivery === '711' ? '7-11' : '全家'} 中正店`} value={form.storeName} onChange={e => setForm({ ...form, storeName: e.target.value })} />
                  {errors.storeName && <div className="error-msg">{errors.storeName}</div>}
                </div>
                <div className="form-group">
                  <label>超商門市地址 <span className="required">*</span></label>
                  <input className={`form-control ${errors.storeAddress ? 'input-error' : ''}`} placeholder="台北市中正區重慶南路一段" value={form.storeAddress} onChange={e => setForm({ ...form, storeAddress: e.target.value })} />
                  {errors.storeAddress && <div className="error-msg">{errors.storeAddress}</div>}
                </div>
              </>
            ) : (
              <div className="form-group">
                <label>收件地址 <span className="required">*</span></label>
                <input className={`form-control ${errors.address ? 'input-error' : ''}`} placeholder="請填寫完整收件地址" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
                {errors.address && <div className="error-msg">{errors.address}</div>}
              </div>
            )}
          </div>

          {/* 備註 */}
          <div className="buy-section">
            <div className="buy-section-title">📝 備註（選填）</div>
            <div className="form-group">
              <textarea className="form-control" placeholder="有什麼想告訴我們的？" value={form.remark} onChange={e => setForm({ ...form, remark: e.target.value })} rows={3} style={{ resize: 'vertical' }} />
            </div>
          </div>

          <button className="btn-primary" onClick={handleSubmit} style={{ width: '100%', justifyContent: 'center', padding: 14, fontSize: 16, marginTop: 8 }}>
            確認資訊 → 下一步
          </button>
        </div>

        {/* 右側：商品摘要 */}
        <div className="buy-summary">
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>商品摘要</h3>
          {items.map(item => (
            <div key={item.id} className="buy-summary-item">
              <img src={item.image || `https://picsum.photos/seed/${item.id}/60/60`} alt={item.name} className="buy-summary-img" />
              <div className="buy-summary-info">
                <div className="buy-summary-name">{item.name}</div>
                <div className="buy-summary-qty">x {item.num}</div>
              </div>
              <div className="buy-summary-price">NT$ {item.price * item.num}</div>
            </div>
          ))}
          <div className="buy-summary-divider" />
          <div className="buy-summary-row">
            <span>小計</span><span>NT$ {subtotal}</span>
          </div>
          <div className="buy-summary-row">
            <span>運費</span>
            <span style={{ color: shipping === 0 ? 'var(--success)' : 'var(--text)' }}>
              {shipping === 0 ? '免費' : `NT$ ${shipping}`}
            </span>
          </div>
          {subtotal < 1000 && (
            <div style={{ marginTop: 8, padding: '8px 10px', background: '#fff8e1', borderRadius: 4, fontSize: 12, color: '#f59e0b' }}>
              滿 NT$ 1000 免運，再加 NT$ {1000 - subtotal}
            </div>
          )}
          <div className="buy-summary-total">
            <span>合計</span>
            <span className="price" style={{ fontSize: 18 }}>NT$ {total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
