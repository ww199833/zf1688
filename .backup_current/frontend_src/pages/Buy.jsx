import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../CartContext';

export default function Buy() {
  const { cart, addToCart, total } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', address: '', goods: '', num: '1', remark: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.createOrder(form);
      setSuccess(true);
      setTimeout(() => navigate('/'), 2500);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div className="page">
      <div className="empty-state">
        <div className="empty-state-icon">✓</div>
        <h3>訂單已送出</h3>
        <p>感謝您的訂購！我們會儘快與您聯繫。</p>
      </div>
    </div>
  );

  return (
    <div className="page">
      <div style={{ marginBottom: 24 }}>
        <div className="section-tag">填寫訂單</div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text)' }}>確認訂單</h1>
      </div>

      <div className="buy-grid">
        <div className="order-form">
          <h3>收件人資訊</h3>
          <div className="form-group">
            <label>姓名 <span>*</span></label>
            <input className="form-control" placeholder="請輸入您的姓名" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>電話 <span>*</span></label>
            <input className="form-control" placeholder="請輸入聯絡電話" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>地址 <span>*</span></label>
            <input className="form-control" placeholder="請輸入完整收件地址" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>選擇商品 <span>*</span></label>
            <select className="form-control" value={form.goods} onChange={e => setForm({ ...form, goods: e.target.value })} required>
              <option value="">請選擇商品</option>
              {cart.length > 0 && cart.map(i => (
                <option key={i.id} value={i.name}>{i.name} - ${i.price}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>數量</label>
            <input className="form-control" type="number" value={form.num} min="1" onChange={e => setForm({ ...form, num: e.target.value })} />
          </div>
          <div className="form-group">
            <label>備註</label>
            <textarea className="form-control" placeholder="有什麼想告訴我們的？" value={form.remark} onChange={e => setForm({ ...form, remark: e.target.value })} rows={3} />
          </div>
          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: 12, fontSize: 15, marginTop: 8 }}>
            {loading ? '送出中...' : '送出訂單'}
          </button>
        </div>

        <div>
          <div className="order-summary-card">
            <h3>訂單摘要</h3>
            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>
                購物車是空的
              </div>
            ) : (
              <>
                {cart.map(item => (
                  <div key={item.id} className="order-item-row">
                    <span>{item.name} x{item.num}</span>
                    <span>${item.price * item.num}</span>
                  </div>
                ))}
                <div className="order-item-row" style={{ borderTop: '1px solid var(--border)', marginTop: 8, paddingTop: 8 }}>
                  <span>運費</span>
                  <span>{total >= 1000 ? <span style={{ color: 'var(--success)' }}>免費</span> : '$60'}</span>
                </div>
                <div className="order-total-row">
                  <span>合計</span>
                  <span className="price">${total >= 1000 ? total : total + 60}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
