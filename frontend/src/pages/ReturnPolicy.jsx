import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useI18n } from '../i18n/I18nContext';

export default function ReturnPolicy() {
  const { t } = useI18n();
  const [sections, setSections] = useState({});
  const [openFaq, setOpenFaq] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    api.getAllSections().then(setSections).catch(() => {}).finally(() => setPageLoading(false));
  }, []);

  const s = sections;
  const page = s.return_policy_page;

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
      <div style={{ textAlign: 'center', padding: '32px 0 40px', borderBottom: '1px solid var(--border)', marginBottom: 48 }}>
        <div className="section-tag">RETURN &amp; REFUND POLICY</div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)', marginBottom: 12 }}>
          {page?.title || t('return_title')}
        </h1>
        <p style={{ color: 'var(--text-light)', maxWidth: 580, margin: '0 auto', lineHeight: 1.8, fontSize: '0.95rem' }}>
          {page?.content || t('return_intro')}
        </p>
      </div>

      {/* Quick navigation cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 48 }}>
        {[
          {
            icon: '↩',
            titleKey: 'return_policy1_title',
            descKey: 'return_policy1_text',
            color: '#7B2FFF',
            bg: 'rgba(123,47,255,0.08)',
          },
          {
            icon: '💰',
            titleKey: 'return_policy2_title',
            descKey: 'return_policy2_text',
            color: '#22c55e',
            bg: 'rgba(34,197,94,0.08)',
          },
          {
            icon: '📦',
            titleKey: 'return_policy3_title',
            descKey: 'return_policy3_text',
            color: '#f59e0b',
            bg: 'rgba(245,158,11,0.08)',
          },
          {
            icon: '⚡',
            titleKey: 'return_policy4_title',
            descKey: 'return_policy4_text',
            color: '#ef4444',
            bg: 'rgba(239,68,68,0.08)',
          },
        ].map(item => (
          <div key={item.titleKey} style={{
            background: item.bg,
            border: `1px solid ${item.color}22`,
            borderRadius: 'var(--radius)',
            padding: '20px 22px',
            display: 'flex',
            gap: 14,
            alignItems: 'flex-start',
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: 8,
              background: `${item.color}18`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, flexShrink: 0,
            }}>
              {item.icon}
            </div>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>{t(item.titleKey)}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{t(item.descKey)}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main content */}
      <div style={{ maxWidth: 780, margin: '0 auto' }}>
        {/* Section 1: Eligible conditions */}
        <section style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text)', marginBottom: 16, paddingBottom: 10, borderBottom: '2px solid var(--primary)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ background: 'var(--primary)', color: '#fff', borderRadius: 4, padding: '2px 8px', fontSize: '0.75rem' }}>一</span>
            {t('return_policy1_title')}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              {
                tagKey: 'return_eligible_tag',
                tagColor: '#22c55e',
                bg: 'rgba(34,197,94,0.08)',
                items: [
                  'return_eligible_1',
                  'return_eligible_2',
                  'return_eligible_3',
                  'return_eligible_4',
                  'return_eligible_5',
                ],
              },
              {
                tagKey: 'return_not_eligible_tag',
                tagColor: '#ef4444',
                bg: 'rgba(239,68,68,0.06)',
                items: [
                  'return_not_eligible_1',
                  'return_not_eligible_2',
                  'return_not_eligible_3',
                  'return_not_eligible_4',
                  'return_not_eligible_5',
                  'return_not_eligible_6',
                ],
              },
            ].map(group => (
              <div key={group.tagKey} style={{ background: group.bg, border: `1px solid ${group.tagColor}22`, borderRadius: 'var(--radius)', padding: '20px 22px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <span style={{ background: group.tagColor, color: '#fff', borderRadius: 4, padding: '2px 8px', fontSize: '0.72rem', fontWeight: 700 }}>{t(group.tagKey)}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {group.items.map((itemKey, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                      <span style={{ color: group.tagColor, fontSize: '0.8rem', marginTop: 3, flexShrink: 0 }}>{group.tagKey === 'return_eligible_tag' ? '✓' : '✗'}</span>
                      <span style={{ fontSize: '0.88rem', color: 'var(--text-light)', lineHeight: 1.6 }}>{t(itemKey)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: How to apply */}
        <section style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text)', marginBottom: 16, paddingBottom: 10, borderBottom: '2px solid var(--primary)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ background: 'var(--primary)', color: '#fff', borderRadius: 4, padding: '2px 8px', fontSize: '0.75rem' }}>二</span>
            {t('return_policy2_title')}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {[
              { step: '01', titleKey: 'return_step1_title', descKey: 'return_step1_desc', timeKey: 'return_step1_time' },
              { step: '02', titleKey: 'return_step2_title', descKey: 'return_step2_desc', timeKey: 'return_step2_time' },
              { step: '03', titleKey: 'return_step3_title', descKey: 'return_step3_desc', timeKey: 'return_step3_time' },
              { step: '04', titleKey: 'return_step4_title', descKey: 'return_step4_desc', timeKey: 'return_step4_time' },
            ].map((item, i, arr) => (
              <div key={item.step} style={{ display: 'flex', gap: 20, paddingBottom: i < arr.length - 1 ? 24 : 0, position: 'relative' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: '50%',
                    background: 'var(--primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.78rem', fontWeight: 900, color: '#fff', flexShrink: 0,
                  }}>
                    {item.step}
                  </div>
                  {i < arr.length - 1 && (
                    <div style={{ width: 2, flex: 1, minHeight: 24, background: 'var(--border)', marginTop: 8 }} />
                  )}
                </div>
                <div style={{ paddingTop: 6, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>{t(item.titleKey)}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', background: 'var(--bg-2)', padding: '2px 8px', borderRadius: 10 }}>{t(item.timeKey)}</span>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-light)', lineHeight: 1.7, margin: 0 }}>{t(item.descKey)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Refund policy */}
        <section style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text)', marginBottom: 16, paddingBottom: 10, borderBottom: '2px solid var(--primary)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ background: 'var(--primary)', color: '#fff', borderRadius: 4, padding: '2px 8px', fontSize: '0.75rem' }}>三</span>
            {t('return_policy3_title')}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { methodKey: 'refund_credit_card', refundKey: 'refund_to_card', timeKey: 'refund_7_14_days', noteKey: 'refund_card_note' },
              { methodKey: 'refund_linepay', refundKey: 'refund_to_linepay', timeKey: 'refund_3_5_days', noteKey: '' },
              { methodKey: 'refund_jkopay', refundKey: 'refund_to_jkopay', timeKey: 'refund_3_5_days', noteKey: '' },
              { methodKey: 'refund_atm', refundKey: 'refund_to_bank', timeKey: 'refund_7_14_days', noteKey: 'refund_atm_note' },
              { methodKey: 'refund_cstore', refundKey: 'refund_to_bank', timeKey: 'refund_7_14_days', noteKey: 'refund_cstore_note' },
            ].map(item => (
              <div key={item.methodKey} style={{
                display: 'flex', alignItems: 'center', gap: 16,
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '14px 18px',
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text)' }}>{t(item.methodKey)}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>{item.noteKey ? t(item.noteKey) : ''}</div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--primary)' }}>{t(item.refundKey)}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{t(item.timeKey)}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16, padding: '14px 16px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 'var(--radius)', fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>
            ⚠ {t('return_shipping_note')}
          </div>
        </section>

        {/* Section 4: Important notes */}
        <section style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text)', marginBottom: 16, paddingBottom: 10, borderBottom: '2px solid var(--primary)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ background: 'var(--primary)', color: '#fff', borderRadius: 4, padding: '2px 8px', fontSize: '0.75rem' }}>四</span>
            {t('return_policy4_title')}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              'return_note_1',
              'return_note_2',
              'return_note_3',
              'return_note_4',
              'return_note_5',
            ].map((noteKey, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700, flexShrink: 0, marginTop: 1 }}>
                  {i + 1}
                </span>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-light)', lineHeight: 1.7 }}>{t(noteKey)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ section */}
        <section style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text)', marginBottom: 16, paddingBottom: 10, borderBottom: '2px solid var(--border)' }}>
            {t('return_faq_title')}
          </h2>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
            {[
              { qKey: 'return_faq_q1', aKey: 'return_faq_a1' },
              { qKey: 'return_faq_q2', aKey: 'return_faq_a2' },
              { qKey: 'return_faq_q3', aKey: 'return_faq_a3' },
              { qKey: 'return_faq_q4', aKey: 'return_faq_a4' },
              { qKey: 'return_faq_q5', aKey: 'return_faq_a5' },
              { qKey: 'return_faq_q6', aKey: 'return_faq_a6' },
            ].map((item, i) => (
              <div key={i} style={{ borderBottom: i < 5 ? '1px solid var(--border-light)' : 'none' }}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  style={{
                    width: '100%', padding: '16px 20px',
                    background: 'transparent', border: 'none',
                    textAlign: 'left', cursor: 'pointer',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
                  }}
                >
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: openFaq === i ? 'var(--primary)' : 'var(--text)', flex: 1 }}>
                    {t(item.qKey)}
                  </span>
                  <span style={{ fontSize: 16, color: 'var(--text-muted)', transition: 'transform 0.2s', transform: openFaq === i ? 'rotate(45deg)' : 'none', flexShrink: 0 }}>
                    +
                  </span>
                </button>
                {openFaq === i && (
                  <div style={{ padding: '0 20px 16px', fontSize: '0.85rem', color: 'var(--text-light)', lineHeight: 1.8 }}>
                    {t(item.aKey)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Footer CTA */}
      <div style={{ textAlign: 'center', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '32px', marginTop: 48 }}>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 16 }}>
          {t('return_other_questions')}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/contact" className="btn-primary-hero">{t('return_contact_support')} →</Link>
          <Link to="/terms" className="btn-ghost-hero">{t('return_terms')}</Link>
        </div>
      </div>
    </div>
  );
}
