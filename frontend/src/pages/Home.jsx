import { Link } from 'react-router-dom';
import { api } from '../api';
import { useEffect, useState, useRef } from 'react';
import { useCart } from '../CartContext';
import { useI18n } from '../i18n/I18nContext';

function parsePiped(title, subtitle, count) {
  const t = (title || '').split('|').slice(0, count);
  const s = (subtitle || '').split('|').slice(0, count);
  return t.map((v, i) => ({ value: v, label: s[i] || '' }));
}

function Carousel({ t }) {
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
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }} className="hero-carousel-outer">
        <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', boxShadow: '0 4px 20px rgba(123,47,255,0.2)', height: 360, background: 'linear-gradient(135deg, #7B2FFF, #A855F7)', zIndex: 1 }}>
          {slides.length === 0 ? (
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #7B2FFF, #A855F7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 14 }}>
              {t('carousel_loading')}
            </div>
          ) : (
          <>
          <style>{`
            @keyframes slideFadeIn { from { opacity: 0; } to { opacity: 1; } }
            @media (max-width: 768px) {
              .hero-carousel-wrap > div { height: 280px !important; }
            }
            @media (max-width: 480px) {
              .hero-carousel-wrap > div { height: 240px !important; }
            }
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
                      {slide.link_text || t('carousel_shop_now')}
                    </Link>
                    <a href="#features" style={{
                      display: 'inline-flex', alignItems: 'center', gap: 8,
                      padding: '12px 28px', background: 'rgba(255,255,255,0.15)',
                      color: '#fff', border: '1px solid rgba(255,255,255,0.4)',
                      borderRadius: 4, fontSize: 14, fontWeight: 600,
                      textDecoration: 'none',
                    }}>
                      {t('hero_cta2')}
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

function ProductCard({ g, addToCart, label, t }) {
  return (
    <div className="goods-card">
      <Link to={`/goods?cid=${g.cate_id}`} style={{ display: 'block', position: 'relative' }}>
        {label && (
          <span style={{
            position: 'absolute', top: 8, left: 8, zIndex: 2,
            background: label.color, color: '#fff',
            fontSize: 10, fontWeight: 700,
            padding: '2px 7px', borderRadius: 4,
            letterSpacing: 0.5,
            textShadow: '0 1px 2px rgba(0,0,0,0.2)',
            boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
          }}>
            {label.name}
          </span>
        )}
        <img
          src={g.image || `https://picsum.photos/seed/${g.id}/400/400`}
          alt={g.name}
          className="goods-img"
        />
      </Link>
      <div className="goods-info">
        <div className="goods-category">{g.category_name}</div>
        <div className="goods-name">{g.name}</div>
        <p className="goods-desc" style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
          {g.content}
        </p>
        <div className="goods-bottom">
          <div className="goods-price">${g.price?.toLocaleString()}</div>
          <button className="btn-add-card" onClick={() => addToCart(g)} title={t('add_to_cart')}>+</button>
        </div>
      </div>
    </div>
  );
}

function FeaturedSection({ title, subtitle, products, addToCart, label, t }) {
  if (!products || products.length === 0) return null;
  const typeClass = label ? `featured-${label.slug}` : '';
  return (
    <div className={`featured-section-wrap ${typeClass}`}>
      <div className="featured-section-inner">
        <div className="section-header">
          <div>
            {subtitle && <div className="section-tag" style={label ? { background: label.color + '22', color: label.color, border: `1px solid ${label.color}44` } : {}}>{subtitle}</div>}
            <h2>{title}</h2>
          </div>
          <Link to="/goods" className="btn-outline" style={{ fontSize: 13, padding: '7px 18px' }}>
            {t('view_all')} →
          </Link>
        </div>
        <div className="showcase-grid">
          {products.map(g => (
            <ProductCard key={g.id} g={g} addToCart={addToCart} label={label} t={t} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { t } = useI18n();
  const [categories, setCategories] = useState([]);
  const [goods, setGoods] = useState([]);
  const [sections, setSections] = useState({});
  const [featuredLabels, setFeaturedLabels] = useState([]);
  const [featuredGoodsMap, setFeaturedGoodsMap] = useState({});
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const labels = await api.getFeaturedLabels();
        setFeaturedLabels(labels);
        const goodsResults = await Promise.all(labels.map(l => api.getFeaturedGoods(l.slug)));
        const map = {};
        labels.forEach((l, i) => { map[l.slug] = goodsResults[i] || []; });
        setFeaturedGoodsMap(map);
      } catch {}
    };
    api.getCategories().then(setCategories);
    api.getGoods().then(setGoods);
    api.getAllSections().then(setSections).catch(() => {});
    fetchFeatured();
  }, []);

  const s = sections;

  // Parse stats
  const statsRaw = parsePiped(
    s.home_stats?.title || '50K+|4.9|99%|7|24h',
    s.home_stats?.subtitle || `${t('home_stats_satisfied')}|${t('home_stats_rating')}|${t('home_stats_delivery')}|${t('home_stats_days')}|${t('home_stats_support')}`,
    5
  );

  // Parse features
  let features = [];
  try { features = JSON.parse(s.home_features?.extra || '[]'); } catch {}

  // Parse CTA perks
  const perksRaw = parsePiped(
    s.home_cta_perks?.title || `${t('perk_returns')}|${t('perk_shipping')}|${t('perk_payment')}|${t('perk_support')}`,
    s.home_cta_perks?.subtitle || `${t('perk_returns_sub')}|${t('perk_shipping_sub')}|${t('perk_payment_sub')}|${t('perk_support_sub')}`,
    s.home_cta_perks?.content ? s.home_cta_perks.content.split('|').length : 4
  );
  const perkIcons = (s.home_cta_perks?.content || '↩|🚚|🔒|🎧').split('|');

  // Parse testimonials
  let testimonials = [];
  try { testimonials = JSON.parse(s.home_testimonials?.extra || '[]'); } catch {}

  return (
    <div>
      {/* Hero Banner */}
      <Carousel t={t} />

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
        <section style={{ padding: '48px 24px', maxWidth: 1280, margin: '0 auto' }} className="home-categories-section">
          <div className="section-header">
            <h2>{t('categories')}</h2>
            <Link to="/goods" className="btn-outline" style={{ fontSize: 13, padding: '7px 18px' }}>
              {t('view_all')}
            </Link>
          </div>
          <div className="home-categories-grid" style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(categories.length, 4)}, 1fr)`, gap: 16 }}>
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

      {/* 熱銷商品 */}
      {/* 動態推薦區塊（依據後台設定的推薦標籤） */}
      {featuredLabels.map(label => {
        const products = featuredGoodsMap[label.slug] || [];
        if (products.length === 0) return null;
        const titleMap = {
          hot: t('home_hot_title'),
          recommend: t('home_recommend_title'),
          new: t('home_new_title'),
        };
        const subtitleMap = {
          hot: t('home_hot_subtitle'),
          recommend: t('home_recommend_subtitle'),
          new: t('home_new_subtitle'),
        };
        return (
          <FeaturedSection
            key={label.slug}
            title={titleMap[label.slug] || label.name}
            subtitle={subtitleMap[label.slug]}
            products={products}
            addToCart={addToCart}
            label={label}
            t={t}
          />
        );
      })}

      <hr style={{ border: 'none', borderTop: '1px solid var(--border)', maxWidth: 1280, margin: '0 auto' }} />

      {/* Features */}
      {features.length > 0 && (
        <section className="features-section">
          <div className="section-header">
            <div>
              <div className="section-tag">{s.home_features?.subtitle || t('features_subtitle')}</div>
              <h2>{s.home_features?.title || t('features_title')}</h2>
              <p className="section-desc">{s.home_features?.content || t('features_desc')}</p>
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
          <div style={{ maxWidth: 1280, margin: '0 auto' }} className="home-testimonials-inner">
            <div style={{ marginBottom: 28 }}>
              <div className="section-tag">{s.home_testimonials?.subtitle || t('testimonials_subtitle')}</div>
              <h2 className="section-title">{s.home_testimonials?.title || t('testimonials_title')}</h2>
              <p className="section-desc">{s.home_testimonials?.content || t('testimonials_desc')}</p>
            </div>

            <div className="testimonials-grid">
              {testimonials.map((t_item, i) => (
                <div key={i} className="testimonial-card">
                  <div className="testimonial-quote">"</div>
                  <p className="testimonial-text">{t_item.text}</p>
                  <div className="testimonial-footer">
                    <div className="testimonial-avatar">{t_item.name[0]}</div>
                    <div>
                      <div className="testimonial-name">{t_item.name}</div>
                      <div className="testimonial-role">{t_item.role}</div>
                    </div>
                    <div className="testimonial-metric">{t_item.metric}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="cta-section">
        <div style={{ maxWidth: 1280, margin: '0 auto' }} className="home-cta-inner">
          <div className="section-tag">{s.home_cta?.subtitle || t('cta_subtitle')}</div>
          <h2 className="section-title" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.2rem)' }}>
            {s.home_cta?.title || t('cta_title')}
          </h2>
          <p style={{ color: 'var(--text-light)', marginBottom: 0, fontSize: '0.95rem' }}>
            {s.home_cta?.content || t('cta_desc')}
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
              <span>{t('footer_brand_name')}</span>
            </div>
            <p>{t('footer_brand_tagline')}</p>
          </div>
          <div className="footer-col">
            <h4>{t('footer_col_products')}</h4>
            <Link to="/goods">{t('footer_all_products')}</Link>
            <Link to="/about">{t('footer_about_us')}</Link>
            <Link to="/contact">{t('footer_contact_us')}</Link>
            <Link to="/admin/login">{t('footer_admin_login')}</Link>
          </div>
          <div className="footer-col">
            <h4>{t('footer_col_services')}</h4>
            <Link to="/intro">{t('footer_company_intro')}</Link>
            <Link to="/help">{t('footer_help')}</Link>
            <Link to="/terms">{t('footer_privacy')}</Link>
          </div>
          <div className="footer-col">
            <h4>{t('footer_col_support')}</h4>
            <Link to="/terms">{t('footer_terms')}</Link>
            <Link to="/return-policy">{t('footer_returns')}</Link>
            <Link to="/help">{t('footer_faq_link')}</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2025 {t('footer_brand_name')}. {t('footer_copyright')}.</span>
          <span>{t('footer_made_in_taiwan')}</span>
        </div>
      </footer>
    </div>
  );
}
