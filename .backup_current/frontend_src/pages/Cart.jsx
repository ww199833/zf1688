import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../CartContext';

export default function Cart() {
  const { cart, removeFromCart, updateNum, clearCart, total } = useCart();
  const navigate = useNavigate();
  const [ordering, setOrdering] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', address: '', remark: '' });
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setOrdering(true);
    try {
      for (const item of cart) {
        await api.createOrder({
          name: form.name,
          phone: form.phone,
          address: form.address,
          goods: item.name,
          num: item.num,
          remark: form.remark,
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
        <div className="empty-state-icon">✓</div>
        <h3>訂單已送出</h3>
        <p>{msg}</p>
        <button className="btn-primary" onClick={() => navigate('/goods')} style={{ marginTop: 16 }}>
          繼續購物
        </button>
      </div>
    </div>
  );

  if (cart.length === 0) return (
    <div className="page">
      <div className="empty-state">
        <div className="empty-state-icon">🛒</div>
        <h3>購物車是空的</h3>
        <p>還沒有加入任何商品，快去逛逛吧！</p>
        <button className="btn-primary" onClick={() => navigate('/goods')} style={{ marginTop: 16 }}>
          去逛逛
        </button>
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24, alignItems: 'start' }}>
        {/* Items */}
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
              <div className="cart-item-price">${item.price}</div>
              <div className="cart-item-qty">
                <button className="qty-btn" onClick={() => updateNum(item.id, item.num - 1)}>−</button>
                <span className="cart-qty-num">{item.num}</span>
                <button className="qty-btn" onClick={() => updateNum(item.id, item.num + 1)}>+</button>
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--primary)', minWidth: 60, textAlign: 'right', flexShrink: 0 }}>
                ${item.price * item.num}
              </div>
              <button className="cart-item-remove" onClick={() => removeFromCart(item.id)}>
                移除
              </button>
            </div>
          ))}

          <div style={{ marginTop: 16, textAlign: 'right' }}>
            <button
              onClick={clearCart}
              style={{
                padding: '8px 16px',
                background: 'transparent',
                color: 'var(--text-muted)',
                border: '1px solid var(--border)',
                borderRadius: 4,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              清空購物車
            </button>
          </div>
        </div>

        {/* Summary */}
        <div>
          <div className="cart-summary">
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 16 }}>訂單摘要</h3>
            <div className="cart-summary-row">
              <span>小計</span>
              <span>${total}</span>
            </div>
            <div className="cart-summary-row">
              <span>運費</span>
              <span>{total >= 1000 ? <span style={{ color: 'var(--success)' }}>免費</span> : '$60'}</span>
            </div>
            <div className="cart-summary-total">
              <span>合計</span>
              <span className="price">${total >= 1000 ? total : total + 60}</span>
            </div>

            {total < 1000 && (
              <div style={{
                marginTop: 12,
                padding: '10px 12px',
                background: '#fff8e1',
                borderRadius: 4,
                fontSize: 12,
                color: 'var(--warning)',
                textAlign: 'center',
              }}>
                滿 $1000 即可免運，再加 ${1000 - total} ！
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
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 12 }}>收件人資訊</div>
                <div className="form-group">
                  <label>姓名 <span>*</span></label>
                  <input className="form-control" placeholder="請輸入姓名" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>電話 <span>*</span></label>
                  <input className="form-control" placeholder="請輸入電話" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>地址 <span>*</span></label>
                  <input className="form-control" placeholder="請輸入完整地址" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>備註</label>
                  <textarea className="form-control" placeholder="有什麼想告訴我們的？" value={form.remark} onChange={e => setForm({ ...form, remark: e.target.value })} rows={2} />
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <button type="submit" className="btn-primary" disabled={ordering} style={{ flex: 1, justifyContent: 'center' }}>
                    {ordering ? '送出中...' : '確認送出'}
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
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
