import { useState, useEffect } from 'react';
import { api } from '../api';

export default function Contact() {
  const [sections, setSections] = useState({});
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    api.getAllSections().then(setSections).catch(() => {}).finally(() => setPageLoading(false));
  }, []);

  const s = sections;

  let infoCards = [];
  try { infoCards = JSON.parse(s.contact_info?.extra || '[]'); } catch {}

  let faqItems = [];
  try { faqItems = JSON.parse(s.contact_faq?.extra || '[]'); } catch {}

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    setLoading(false);
    setSent(true);
  };

  if (pageLoading) return <div className="page"><div className="loading">載入中...</div></div>;

  return (
    <div className="page">
      {/* Back button */}
      <button
        onClick={() => window.history.back()}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: 'rgba(123,47,255,0.08)', border: '1.5px solid rgba(123,47,255,0.2)',
          borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontSize: '0.85rem',
          color: 'var(--primary)', fontWeight: 600, marginBottom: 16,
        }}
      >← 返回</button>

      {/* Header */}
      <div style={{ textAlign: 'center', padding: '32px 0 40px', borderBottom: '1px solid var(--border)', marginBottom: 40 }}>
        <div className="section-tag">{s.contact_hero?.subtitle || 'GET IN TOUCH'}</div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)', marginBottom: 12 }}>
          {s.contact_hero?.title || '聯繫我們'}
        </h1>
        <p style={{ color: 'var(--text-light)', maxWidth: 520, margin: '0 auto', lineHeight: 1.8, fontSize: '0.95rem' }}>
          {s.contact_hero?.content || '有任何問題或建議，歡迎透過以下方式與我們聯繫，我們會盡快回覆您。'}
        </p>
      </div>

      {/* Info cards */}
      {infoCards.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 48 }}>
          {infoCards.map(item => (
            <div key={item.title} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 24, textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 14 }}>{item.icon}</div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--primary)', marginBottom: 6 }}>{item.title}</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>{item.content}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.sub}</div>
            </div>
          ))}
        </div>
      )}

      {/* Contact form + FAQ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>
        {/* Form */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 28 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 20, paddingBottom: 12, borderBottom: '2px solid var(--primary)' }}>傳送訊息</h3>

          {sent ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ fontSize: 48, marginBottom: 16, color: 'var(--success)' }}>✓</div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>訊息已送出</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>我們會在 24 小時內回覆您，感謝您的來信。</div>
              <button onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }); }} className="btn-secondary" style={{ marginTop: 20 }}>
                再次填寫
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>姓名 <span>*</span></label>
                  <input className="form-control" placeholder="您的姓名" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Email <span>*</span></label>
                  <input className="form-control" type="email" placeholder="電子郵件" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label>主旨 <span>*</span></label>
                <input className="form-control" placeholder="請輸入主旨" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>訊息 <span>*</span></label>
                <textarea className="form-control" placeholder="請輸入訊息內容..." rows={4} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required />
              </div>
              <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }}>
                {loading ? '傳送中...' : '送出訊息 →'}
              </button>
            </form>
          )}
        </div>

        {/* FAQ */}
        {faqItems.length > 0 && (
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 28 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
              {s.contact_faq?.title || '常見問題'}
            </h3>
            <div>
              {faqItems.map((item, i) => (
                <div key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    style={{
                      width: '100%', padding: '14px 0',
                      background: 'transparent', border: 'none',
                      textAlign: 'left', cursor: 'pointer',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: openFaq === i ? 'var(--primary)' : 'var(--text)', flex: 1 }}>{item.q}</span>
                    <span style={{ fontSize: 14, color: 'var(--text-muted)', transition: 'transform 0.2s', transform: openFaq === i ? 'rotate(45deg)' : 'none' }}>+</span>
                  </button>
                  {openFaq === i && (
                    <div style={{ padding: '0 0 14px', fontSize: '0.85rem', color: 'var(--text-light)', lineHeight: 1.7 }}>{item.a}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
