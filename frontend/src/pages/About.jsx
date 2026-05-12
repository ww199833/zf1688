import { Link } from 'react-router-dom';
import { api } from '../api';
import { useEffect, useState } from 'react';

function parsePiped(title, subtitle, count) {
  const t = (title || '').split('|').slice(0, count);
  const s = (subtitle || '').split('|').slice(0, count);
  return t.map((v, i) => ({ value: v, label: s[i] || '' }));
}

export default function About() {
  const [sections, setSections] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAllSections().then(setSections).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const s = sections;

  let timeline = [];
  try { timeline = JSON.parse(s.about_timeline?.extra || '[]'); } catch {}

  let values = [];
  try { values = JSON.parse(s.about_values?.extra || '[]'); } catch {}

  let team = [];
  try { team = JSON.parse(s.about_team?.extra || '[]'); } catch {}

  const aboutStats = parsePiped(
    s.about_stats?.title || '5萬+|4.9★|50+|99%',
    s.about_stats?.subtitle || '滿意顧客|平均評分|精選品牌|出貨達成率',
    4
  );

  if (loading) return <div className="page"><div className="loading">載入中...</div></div>;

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

      {/* Page Header */}
      <div style={{ textAlign: 'center', padding: '32px 0 40px', borderBottom: '1px solid var(--border)', marginBottom: 40 }}>
        <div className="section-tag">{s.about_hero?.subtitle || 'ABOUT US'}</div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)', marginBottom: 12 }}>
          {s.about_hero?.title || '關於我們'}
        </h1>
        <p style={{ color: 'var(--text-light)', maxWidth: 520, margin: '0 auto', lineHeight: 1.8, fontSize: '0.95rem' }}>
          {s.about_hero?.content || '我們相信好的生活，來自每一個用心的選擇。從成立第一天起，就致力於為顧客找到兼具質感與實用性的好物。'}
        </p>
      </div>

      {/* Story */}
      <section style={{ marginBottom: 48 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'center' }}>
          <div>
            <div className="section-tag">{s.about_story?.subtitle || 'OUR STORY'}</div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text)', marginBottom: 16, lineHeight: 1.3 }}>
              {s.about_story?.title || '用心挑選，只為你的理想生活'}
            </h2>
            {(s.about_story?.content || '').split('\n\n').map((para, i) => (
              <p key={i} style={{ fontSize: '0.95rem', color: 'var(--text-light)', lineHeight: 1.9, marginBottom: 14 }}>
                {para}
              </p>
            ))}
            <Link to={s.about_story?.link || '/goods'} className="btn-primary-hero" style={{ display: 'inline-flex', marginTop: 8 }}>
              {s.about_story?.link_text || '探索商品 →'}
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {aboutStats.map((item, i) => (
              <div key={i} style={{
                background: 'var(--bg-2)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                padding: '20px',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--primary)', marginBottom: 6 }}>{item.value}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      {timeline.length > 0 && (
        <section style={{ marginBottom: 48 }}>
          <div className="section-header">
            <div>
              <div className="section-tag">{s.about_timeline?.subtitle || 'MILESTONE'}</div>
              <h2>{s.about_timeline?.title || '成長足跡'}</h2>
            </div>
          </div>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: 88, top: 0, bottom: 0, width: 1, background: 'linear-gradient(to bottom, var(--primary), transparent)' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {timeline.map((item, i) => (
                <div key={item.year} style={{ display: 'flex', gap: 28, paddingBottom: i < timeline.length - 1 ? 24 : 0 }}>
                  <div style={{ width: 80, textAlign: 'right', flexShrink: 0, paddingTop: 2 }}>
                    <span style={{ fontSize: '11px', fontWeight: 800, color: '#fff', background: 'var(--primary)', padding: '3px 10px', borderRadius: 4 }}>{item.year}</span>
                  </div>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--primary)', flexShrink: 0, marginTop: 6, position: 'relative', zIndex: 1 }} />
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-light)', lineHeight: 1.7, paddingTop: 2 }}>{item.event}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Values */}
      {values.length > 0 && (
        <section style={{ marginBottom: 48 }}>
          <div className="section-header">
            <div>
              <div className="section-tag">{s.about_values?.subtitle || 'VALUES'}</div>
              <h2>{s.about_values?.title || '核心理念'}</h2>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
            {values.map(v => (
              <div key={v.title} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 24 }}>
                <div style={{ width: 44, height: 44, background: 'var(--primary-light)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, marginBottom: 16 }}>{v.icon}</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>{v.title}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-light)', lineHeight: 1.75 }}>{v.desc}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Team */}
      {team.length > 0 && (
        <section style={{ marginBottom: 48 }}>
          <div className="section-header">
            <div>
              <div className="section-tag">{s.about_team?.subtitle || 'TEAM'}</div>
              <h2>{s.about_team?.title || '核心團隊'}</h2>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            {team.map(t => (
              <div key={t.name} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 24, textAlign: 'center' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', fontWeight: 800, color: '#fff', margin: '0 auto 14px', boxShadow: '0 4px 12px rgba(255,87,34,0.2)' }}>{t.name[0]}</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>{t.name}</div>
                <div style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>{t.role}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>{t.desc}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section style={{ textAlign: 'center', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 40 }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text)', marginBottom: 12 }}>
          {s.about_cta?.title || '歡迎與我們一起探索好物'}
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 24 }}>
          {s.about_cta?.content || '有任何問題，隨時歡迎聯繫客服團隊。'}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to={s.about_cta?.link || '/goods'} className="btn-primary-hero">{s.about_cta?.link_text || '開始選購 →'}</Link>
          <Link to={s.about_cta?.link2 || '/contact'} className="btn-ghost-hero">{s.about_cta?.link2_text || '聯繫我們'}</Link>
        </div>
      </section>
    </div>
  );
}
