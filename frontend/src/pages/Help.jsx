import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useI18n } from '../i18n/I18nContext';

const CATEGORIES = [
  {
    key: 'shopping',
    icon: '🛒',
    labelKey: 'help_cat_shopping',
    color: '#7B2FFF',
    bg: 'rgba(123,47,255,0.08)',
    topics: [
      { qKey: 'help_shopping_q1', aKey: 'help_shopping_a1' },
      { qKey: 'help_shopping_q2', aKey: 'help_shopping_a2' },
      { qKey: 'help_shopping_q3', aKey: 'help_shopping_a3' },
      { qKey: 'help_shopping_q4', aKey: 'help_shopping_a4' },
    ],
  },
  {
    key: 'order',
    icon: '📦',
    labelKey: 'help_cat_order',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.08)',
    topics: [
      { qKey: 'help_order_q1', aKey: 'help_order_a1' },
      { qKey: 'help_order_q2', aKey: 'help_order_a2' },
      { qKey: 'help_order_q3', aKey: 'help_order_a3' },
      { qKey: 'help_order_q4', aKey: 'help_order_a4' },
      { qKey: 'help_order_q5', aKey: 'help_order_a5' },
    ],
  },
  {
    key: 'payment',
    icon: '💳',
    labelKey: 'help_cat_payment',
    color: '#22c55e',
    bg: 'rgba(34,197,94,0.08)',
    topics: [
      { qKey: 'help_payment_q1', aKey: 'help_payment_a1' },
      { qKey: 'help_payment_q2', aKey: 'help_payment_a2' },
      { qKey: 'help_payment_q3', aKey: 'help_payment_a3' },
      { qKey: 'help_payment_q4', aKey: 'help_payment_a4' },
    ],
  },
  {
    key: 'shipping',
    icon: '🚚',
    labelKey: 'help_cat_shipping',
    color: '#3b82f6',
    bg: 'rgba(59,130,246,0.08)',
    topics: [
      { qKey: 'help_shipping_q1', aKey: 'help_shipping_a1' },
      { qKey: 'help_shipping_q2', aKey: 'help_shipping_a2' },
      { qKey: 'help_shipping_q3', aKey: 'help_shipping_a3' },
      { qKey: 'help_shipping_q4', aKey: 'help_shipping_a4' },
      { qKey: 'help_shipping_q5', aKey: 'help_shipping_a5' },
    ],
  },
  {
    key: 'return',
    icon: '↩',
    labelKey: 'help_cat_return',
    color: '#ef4444',
    bg: 'rgba(239,68,68,0.08)',
    topics: [
      { qKey: 'help_return_q1', aKey: 'help_return_a1' },
      { qKey: 'help_return_q2', aKey: 'help_return_a2' },
      { qKey: 'help_return_q3', aKey: 'help_return_a3' },
      { qKey: 'help_return_q4', aKey: 'help_return_a4' },
      { qKey: 'help_return_q5', aKey: 'help_return_a5' },
    ],
  },
  {
    key: 'account',
    icon: '👤',
    labelKey: 'help_cat_account',
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.08)',
    topics: [
      { qKey: 'help_account_q1', aKey: 'help_account_a1' },
      { qKey: 'help_account_q2', aKey: 'help_account_a2' },
      { qKey: 'help_account_q3', aKey: 'help_account_a3' },
      { qKey: 'help_account_q4', aKey: 'help_account_a4' },
      { qKey: 'help_account_q5', aKey: 'help_account_a5' },
    ],
  },
];

export default function Help() {
  const { t } = useI18n();
  const [sections, setSections] = useState({});
  const [pageLoading, setPageLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].key);
  const [openTopics, setOpenTopics] = useState({});
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.getAllSections().then(setSections).catch(() => {}).finally(() => setPageLoading(false));
  }, []);

  const s = sections;
  const page = s.help_page;

  const activeCat = CATEGORIES.find(c => c.key === activeCategory);

  const filteredCategories = search.trim()
    ? CATEGORIES.filter(cat =>
        cat.topics.some(topic =>
          t(topic.qKey).toLowerCase().includes(search.toLowerCase()) ||
          t(topic.aKey).toLowerCase().includes(search.toLowerCase())
        )
      )
    : null;

  const displayCategories = filteredCategories || CATEGORIES;
  const displayTopics = filteredCategories
    ? filteredCategories.flatMap(cat =>
        cat.topics.map(topic => ({ ...topic, cat: t(cat.labelKey), catKey: cat.key }))
      )
    : (activeCat?.topics || []);

  if (pageLoading) return <div className="page"><div className="loading">{t('loading')}</div></div>;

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
        <div className="section-tag">HELP CENTER</div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)', marginBottom: 12 }}>
          {page?.title || t('help_title')}
        </h1>
        <p style={{ color: 'var(--text-light)', maxWidth: 480, margin: '0 auto 24px', lineHeight: 1.8, fontSize: '0.9rem' }}>
          {page?.content || t('help_intro')}
        </p>

        {/* Search */}
        <div style={{ maxWidth: 480, margin: '0 auto', position: 'relative' }}>
          <svg style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            className="form-control"
            type="text"
            placeholder={t('help_search_placeholder')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: 42, width: '100%' }}
          />
        </div>
      </div>

      {search.trim() ? (
        /* Search results */
        <div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 20 }}>
            {t('help_search_results', { count: displayTopics.length })}
          </div>
          {displayTopics.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>{t('help_no_results')}</div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{t('help_no_results_hint')}</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 780, margin: '0 auto' }}>
              {displayTopics.map((topic, i) => (
                <div key={i} style={{
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', overflow: 'hidden',
                }}>
                  <button
                    onClick={() => setOpenTopics(prev => ({ ...prev, [i]: !prev[i] }))}
                    style={{
                      width: '100%', padding: '16px 20px',
                      background: 'transparent', border: 'none',
                      textAlign: 'left', cursor: 'pointer',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#fff', background: '#7B2FFF', padding: '2px 6px', borderRadius: 3, marginRight: 8 }}>{topic.cat}</span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600, color: openTopics[i] ? 'var(--primary)' : 'var(--text)' }}>{t(topic.qKey)}</span>
                    </div>
                    <span style={{ fontSize: 16, color: 'var(--text-muted)', transition: 'transform 0.2s', transform: openTopics[i] ? 'rotate(45deg)' : 'none', flexShrink: 0 }}>
                      +
                    </span>
                  </button>
                  {openTopics[i] && (
                    <div style={{ padding: '0 20px 16px', fontSize: '0.85rem', color: 'var(--text-light)', lineHeight: 1.8, whiteSpace: 'pre-line' }}>
                      {t(topic.aKey)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Normal category view */
        <div>
          {/* Quick links */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginBottom: 40, maxWidth: 780, margin: '0 auto 40px' }}>
            {[
              { icon: '📦', label: t('help_link_orders'), link: '/cart' },
              { icon: '↩', label: t('help_link_returns'), link: '/return-policy' },
              { icon: '💳', label: t('help_link_payment'), link: '/payment' },
              { icon: '🚚', label: t('help_link_shipping'), link: '/shipping' },
              { icon: '✉', label: t('help_link_contact'), link: '/contact' },
              { icon: '👤', label: t('help_link_account'), link: '/login' },
            ].map(item => (
              <Link key={item.label} to={item.link} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '12px 16px',
                textDecoration: 'none', transition: 'transform 0.15s, box-shadow 0.15s',
                fontSize: '0.88rem', fontWeight: 600, color: 'var(--text)',
              }}>
                <span style={{ fontSize: 18 }}>{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </div>

          {/* Category tabs */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 32 }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat.key}
                onClick={() => { setActiveCategory(cat.key); setOpenTopics({}); }}
                style={{
                  padding: '8px 18px',
                  borderRadius: 24,
                  border: `2px solid ${activeCategory === cat.key ? cat.color : 'var(--border)'}`,
                  background: activeCategory === cat.key ? cat.bg : 'transparent',
                  color: activeCategory === cat.key ? cat.color : 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  transition: 'all 0.2s',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}
              >
                <span>{cat.icon}</span>
                {t(cat.labelKey)}
              </button>
            ))}
          </div>

          {/* Topic list */}
          {activeCat && (
            <div style={{ maxWidth: 780, margin: '0 auto' }}>
              {displayTopics.map((topic, i) => (
                <div key={i} style={{
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', marginBottom: 8,
                }}>
                  <button
                    onClick={() => setOpenTopics(prev => ({ ...prev, [i]: !prev[i] }))}
                    style={{
                      width: '100%', padding: '16px 20px',
                      background: 'transparent', border: 'none',
                      textAlign: 'left', cursor: 'pointer',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
                    }}
                  >
                    <span style={{ fontSize: '0.92rem', fontWeight: 600, color: openTopics[i] ? 'var(--primary)' : 'var(--text)', flex: 1 }}>
                      {t(topic.qKey)}
                    </span>
                    <span style={{ fontSize: 16, color: 'var(--text-muted)', transition: 'transform 0.2s', transform: openTopics[i] ? 'rotate(45deg)' : 'none', flexShrink: 0 }}>
                      +
                    </span>
                  </button>
                  {openTopics[i] && (
                    <div style={{ padding: '0 20px 16px', fontSize: '0.88rem', color: 'var(--text-light)', lineHeight: 1.85, whiteSpace: 'pre-line', borderTop: '1px solid var(--border-light)', paddingTop: 14 }}>
                      {t(topic.aKey)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Still need help */}
      <div style={{ textAlign: 'center', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '40px 32px', marginTop: 48 }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>💬</div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>
          {t('help_no_answer')}
        </h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 20 }}>
          {t('help_support_intro')}<br />
          {t('help_support_hours')}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/contact" className="btn-primary-hero">{t('help_send_message')} →</Link>
          <a href="mailto:service@example.com" className="btn-ghost-hero">{t('help_email_support')}</a>
        </div>
      </div>
    </div>
  );
}
