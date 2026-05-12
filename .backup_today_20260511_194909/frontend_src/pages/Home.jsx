import { Link } from 'react-router-dom';
import { api } from '../api';
import { useEffect, useState, useRef } from 'react';
import { useCart } from '../CartContext';

function parsePiped(title, subtitle, count) {
  const t = (title || '').split('|').slice(0, count);
  const s = (subtitle || '').split('|').slice(0, count);
  return t.map((v, i) => ({ value: v, label: s[i] || '' }));
}

function Carousel() {
  const [slides, setSlides] = useState([]);
  const [current, setCurrent] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    api.getCarousel().then(data => {
      if (data.length > 0) setSlides(data);
    }).catch(() => {});
  }, []);

  const goTo = (idx) => {
    if (idx === current || slides.length === 0) return;
    setCurrent(idx);
  };

  const next = () => goTo((current + 1) % slides.length);

  useEffect(() => {
    if (slides.length === 0) return;
    timerRef.current = setInterval(next, 5000);
    return () => clearInterval(timerRef.current);
  }, [current, slides]);

  return (
    <section className="hero-section">
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', boxShadow: '0 4px 20px rgba(123,47,255,0.2)', height: 360, background: 'linear-gradient(135deg, #7B2FFF, #A855F7)', zIndex: 1 }}>
          {slides.length === 0 ? (
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #7B2FFF, #A855F7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 14 }}>
              輪播載入中...
            </div>
          ) : (
          <>
          <style>{`
            @keyframes slideFadeIn { from { opacity: 0; } to { opacity: 1; } }
          `}</style>
          {slides.map((slide, i) => (
            <div key={slide.id || i} style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              opacity: i === current ? 1 : 0,
              animation: i === current ? 'slideFadeIn 0.5s ease forwards' : 'none',
              pointerEvents: i === current ? 'auto' : 'none',
            }}>
              <img src={slide.image_url} alt="" style={{
                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                objectFit: 'cover',
              }} />
              <div style={{
                position: 'absolute', inset: 0,
                background: 'rgba(0,0,0,0.25)',
                display: 'flex', alignItems: 'center', padding: '0 56px',
              }}>
                <div>
                  <div style={{
                    display: 'inline-block', background: 'rgba(255,255,255,0.18)',
                    color: '#fff', fontSize: 12, fontWeight: 700,
                    textTransform: 'uppercase', letterSpacing: 2,
                    padding: '4px 12px', borderRadius: 12, marginBottom: 16,
                  }}>
                    {slide.tag}
                  </div>
                  <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.4rem)', fontWeight: 900, color: '#fff', lineHeight: 1.2, marginBottom: 14, letterSpacing: -0.5 }}>
                    {slide.title}
                  </h1>
                  <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.9)', lineHeight: 1.8, marginBottom: 28, maxWidth: 480 }}>
                    {slide.description}
                  </p>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <Link to={slide.link_url || '/goods'} style={{
                      display: 'inline-flex', alignItems: 'center', gap: 8,
                      padding: '12px 28px', background: '#fff', color: '#7B2FFF',
                      border: 'none', borderRadius: 4, fontSize: 14, fontWeight: 700,
                      textDecoration: 'none', transition: 'all 0.2s',
                    }}>
                      {slide.link_text || '開始選購 →'}
                    </Link>
                    <a href="#features" style={{
                      display: 'inline-flex', alignItems: 'center', gap: 8,
                      padding: '12px 28px', background: 'rgba(255,255,255,0.15)',
                      color: '#fff', border: '1px solid rgba(255,255,255,0.4)',
                      borderRadius: 4, fontSize: 14, fontWeight: 600,
                      textDecoration: 'none',
                    }}>
                      了解更多
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Dots */}
          <div style={{
            position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)',
            display: 'flex', gap: 8,
          }}>
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => { clearInterval(timerRef.current); goTo(i); }}
                style={{
                  width: i === current ? 24 : 8, height: 8, borderRadius: 4,
                  background: i === current ? '#fff' : 'rgba(255,255,255,0.45)',
                  border: 'none', cursor: 'pointer', transition: 'all 0.3s',
                  padding: 0,
                }}
              />
            ))}
          </div>

          {/* Arrows */}
          <button
            onClick={() => { clearInterval(timerRef.current); goTo((current - 1 + slides.length) % slides.length); }}
            style={{
              position: 'absolute', top: '50%', left: 12, transform: 'translateY(-50%)',
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(0,0,0,0.35)', border: 'none', cursor: 'pointer',
              color: '#fff', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,0.6)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0.35)'}
          >
            ‹
          </button>
          <button
            onClick={() => { clearInterval(timerRef.current); next(); }}
            style={{
              position: 'absolute', top: '50%', right: 12, transform: 'translateY(-50%)',
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(0,0,0,0.35)', border: 'none', cursor: 'pointer',
              color: '#fff', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,0.6)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0.35)'}
          >
            ›
          </button>
          </>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [goods, setGoods] = useState([]);
  const [sections, setSections] = useState({});
  const [tickerData, setTickerData] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    api.getCategories().then(setCategories);
    api.getGoods().then(setGoods);
    api.getAllSections().then(setSections).catch(() => {});
    api.getHomeTicker().then(setTickerData).catch(() => {});
  }, []);

  const s = sections;

  // Parse stats
  const statsRaw = parsePiped(
    s.home_stats?.title || '50K+|4.9|99%|7|24h',
    s.home_stats?.subtitle || '滿意顧客|平均評分|出貨達成率|天鑑賞期|客服在線',
    5
  );

  // Parse features
  let features = [];
  try { features = JSON.parse(s.home_features?.extra || '[]'); } catch {}

  // Parse CTA perks
  const perksRaw = parsePiped(
    s.home_cta_perks?.title || '退貨保障|快速配送|安全支付|線上客服',
    s.home_cta_perks?.subtitle || '7 天鑑賞|24h 出貨|SSL 加密|24h 服務',
    s.home_cta_perks?.content ? s.home_cta_perks.content.split('|').length : 4
  );
  const perkIcons = (s.home_cta_perks?.content || '↩|🚚|🔒|🎧').split('|');

  // Parse testimonials
  let testimonials = [];
  try { testimonials = JSON.parse(s.home_testimonials?.extra || '[]'); } catch {}

  const tickerItems = (() => {
    if (!tickerData || !tickerData.enabled) return null;
    try {
      return typeof tickerData.items === 'string'
        ? JSON.parse(tickerData.items)
        : (Array.isArray(tickerData.items) ? tickerData.items : []);
    } catch { return []; }
  })();

  const tickerStyle = {
    background: tickerData?.bg_color || 'var(--primary)',
    color: tickerData?.font_color || '#fff',
    fontSize: tickerData?.font_size || 14,
    fontWeight: tickerData?.font_weight || '600',
  };
  const marqueeDuration = tickerData?.speed || 20;

  return (
    <div>
      {/* 廣告語滾條 */}
      {tickerItems && tickerItems.length > 0 ? (
        <div style={{
          ...tickerStyle,
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          padding: '10px 0',
          letterSpacing: 1,
        }}>
          <style>{`
            @keyframes marquee {
              0%   { transform: translateX(0); }
              100% { transform: translateX(-50%); }
            }
            .marquee-track {
              display: inline-block;
              animation: marquee ${marqueeDuration}s linear infinite;
            }
            .marquee-track:hover { animation-play-state: paused; }
          `}</style>
          <div className="marquee-track">
            {Array(2).fill(null).map((_, ki) =>
              tickerItems.map((item, i) => (
                <span key={`${ki}-${i}`} style={{ padding: '0 32px', borderRight: '1px solid rgba(255,255,255,0.4)' }}>
                  {item.icon ? `${item.icon}  ` : ''}{item.text}
                </span>
              ))
            )}
          </div>
        </div>
      ) : (
        !tickerData && (
          <div style={{
            background: 'var(--primary)',
            color: '#fff',
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            padding: '10px 0',
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: 1,
          }}>
            <style>{`
              @keyframes marquee {
                0%   { transform: translateX(0); }
                100% { transform: translateX(-50%); }
              }
              .marquee-track {
                display: inline-block;
                animation: marquee 20s linear infinite;
              }
              .marquee-track:hover { animation-play-state: paused; }
            `}</style>
            <div className="marquee-track">
              {Array(2).fill(null).map((_, ki) =>
                ['★ 全站滿千免運費', '★ 新會員首購現折 50 元', '★ 每日精選商品限時特價'].map((text, i) => (
                  <span key={`${ki}-${i}`} style={{ padding: '0 32px', borderRight: '1px solid rgba(255,255,255,0.4)' }}>
                    {text}
                  </span>
                ))
              )}
            </div>
          </div>
        )
      )}

      {/* Hero Banner */}
      <Carousel />

      {/* Stats */}
      <div className="stats-strip">
        <div className="stats-strip-inner">
          {statsRaw.map((stat, i) => (
            <div key={i} className="stats-strip-item">
              <div className="stats-strip-num">{stat.value}</div>
              <div className="stats-strip-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <section style={{ padding: '48px 24px', maxWidth: 1280, margin: '0 auto' }}>
          <div className="section-header">
            <h2>商品分類</h2>
            <Link to="/goods" className="btn-outline" style={{ fontSize: 13, padding: '7px 18px' }}>
              查看全部
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(categories.length, 4)}, 1fr)`, gap: 16 }}>
            {categories.map(c => (
              <Link
                key={c.id}
                to={`/goods?cid=${c.id}`}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)',
                  padding: '20px',
                  textAlign: 'center',
                  textDecoration: 'none',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
              >
                <div style={{ fontSize: 28, marginBottom: 10 }}>
                  {c.id === 1 ? '🔥' : c.id === 2 ? '✨' : c.id === 3 ? '⚡' : '📦'}
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>
                  {c.name}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Products */}
      <section className="showcase-section">
        <div className="section-header">
          <h2>精選商品</h2>
          <Link to="/goods" className="btn-outline" style={{ fontSize: 13, padding: '7px 18px' }}>
            查看全部 →
          </Link>
        </div>

        <div className="showcase-grid">
          {goods.slice(0, 8).map(g => (
            <div key={g.id} className="goods-card">
              <Link to={`/goods?cid=${g.cate_id}`} style={{ display: 'block' }}>
                <img
                  src={g.image || `https://picsum.photos/seed/${g.id}/400/400`}
                  alt={g.name}
                  className="goods-img"
                />
              </Link>
              <div className="goods-info">
                <div className="goods-category">{g.category_name}</div>
                <div className="goods-name">{g.name}</div>
                <p className="goods-desc" style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{g.content}</p>
                <div className="goods-bottom">
                  <div className="goods-price">${g.price}</div>
                  <button
                    className="btn-add-card"
                    onClick={() => addToCart(g)}
                    title="加入購物車"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <Link to="/goods" className="btn-outline">
            查看全部商品 →
          </Link>
        </div>
      </section>

      <hr style={{ border: 'none', borderTop: '1px solid var(--border)', maxWidth: 1280, margin: '0 auto' }} />

      {/* Features */}
      {features.length > 0 && (
        <section className="features-section">
          <div className="section-header">
            <div>
              <div className="section-tag">{s.home_features?.subtitle || '服務特色'}</div>
              <h2>{s.home_features?.title || '為什麼選擇我們'}</h2>
              <p className="section-desc">{s.home_features?.content || '每個環節都以顧客滿意為目標，購物就是這麼簡單。'}</p>
            </div>
          </div>

          <div className="features-grid">
            {features.map((f, i) => (
              <div key={i} className="feature-card">
                <div className="feature-icon-wrap">{f.icon}</div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="testimonials-section">
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            <div style={{ marginBottom: 28 }}>
              <div className="section-tag">{s.home_testimonials?.subtitle || '顧客好評'}</div>
              <h2 className="section-title">{s.home_testimonials?.title || '真實回饋'}</h2>
              <p className="section-desc">{s.home_testimonials?.content || '來自顧客的回饋，是我們最在意的事。'}</p>
            </div>

            <div className="testimonials-grid">
              {testimonials.map((t, i) => (
                <div key={i} className="testimonial-card">
                  <div className="testimonial-quote">"</div>
                  <p className="testimonial-text">{t.text}</p>
                  <div className="testimonial-footer">
                    <div className="testimonial-avatar">{t.name[0]}</div>
                    <div>
                      <div className="testimonial-name">{t.name}</div>
                      <div className="testimonial-role">{t.role}</div>
                    </div>
                    <div className="testimonial-metric">{t.metric}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="cta-section">
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div className="section-tag">{s.home_cta?.subtitle || '立即行動'}</div>
          <h2 className="section-title" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.2rem)' }}>
            {s.home_cta?.title || '準備好開始了'}
          </h2>
          <p style={{ color: 'var(--text-light)', marginBottom: 0, fontSize: '0.95rem' }}>
            {s.home_cta?.content || '瀏覽精選商品，找到適合你的那一件。'}
          </p>

          <div className="cta-perks">
            {perksRaw.map((p, i) => (
              <div key={i} className="cta-perk">
                <div className="cta-perk-icon">{perkIcons[i] || '•'}</div>
                <div className="cta-perk-title">{p.value}</div>
                <div className="cta-perk-desc">{p.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="footer-logo">
              <img src="/logo-brand.png" alt="SHOP LIX" style={{ height: 32, width: 'auto', objectFit: 'contain', flexShrink: 0 }} />
              <span>SHOP LIX 中豪易購國際貿易</span>
            </div>
            <p>致力於提供優質商品與安心的購物體驗。精挑細選，只為你的理想生活。</p>
          </div>
          <div className="footer-col">
            <h4>商品</h4>
            <Link to="/goods">全部商品</Link>
            <Link to="/about">關於我們</Link>
            <Link to="/contact">聯絡我們</Link>
            <Link to="/admin/login">後台登入</Link>
          </div>
          <div className="footer-col">
            <h4>服務</h4>
            <Link to="/intro">公司介紹</Link>
            <a href="#">使用幫助</a>
            <a href="#">隱私政策</a>
          </div>
          <div className="footer-col">
            <h4>支援</h4>
            <a href="#">服務條款</a>
            <a href="#">退貨政策</a>
            <a href="#">FAQ</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2025 SHOP LIX 中豪易購國際貿易. All rights reserved.</span>
          <span>Made in Taiwan</span>
        </div>
      </footer>
    </div>
  );
}
