export default function Intro() {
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

      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, var(--surface) 0%, rgba(0,212,170,0.05) 100%)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: '48px 40px',
        marginBottom: 32,
        textAlign: 'center',
      }}>
        <div style={{
          display: 'inline-block',
          width: 64,
          height: 64,
          background: 'linear-gradient(135deg, var(--primary), #00b4d8)',
          borderRadius: 16,
          marginBottom: 20,
          lineHeight: '64px',
          fontSize: 28,
          boxShadow: '0 8px 32px rgba(0,212,170,0.25)',
        }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: 'middle' }}>
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text)', marginBottom: 12, letterSpacing: '-0.5px' }}>
          關於中豪易購國際貿易
        </h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', maxWidth: 560, margin: '0 auto', lineHeight: 1.7 }}>
          中豪易購國際貿易成立於 2020 年，致力於為亞洲消費者提供優質、平價的生活用品與時尚商品。
          我們相信，每個人都值得擁有更好的生活。
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
        {[
          { value: '50,000+', label: '註冊會員', icon: '👥' },
          { value: '500+', label: '精選商品', icon: '🏷️' },
          { value: '98%', label: '顧客滿意度', icon: '⭐' },
          { value: '7 天', label: '快速到貨', icon: '🚚' },
        ].map(stat => (
          <div key={stat.label} style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 14,
            padding: '24px 20px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{stat.icon}</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)', marginBottom: 4 }}>{stat.value}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Values */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
        {[
          {
            icon: (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            ),
            title: '品質保證',
            desc: '所有商品均經過嚴格品管，確保每位顧客收到的都是最好的品質。',
          },
          {
            icon: (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            ),
            title: '快速配送',
            desc: '全台灣配送，訂單確認後 3-5 個工作天內送達，急速處理不延誤。',
          },
          {
            icon: (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            ),
            title: '用心服務',
            desc: '專業客服團隊，365 天全年無休，随时為您解答任何疑問。',
          },
        ].map(item => (
          <div key={item.title} style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 14,
            padding: '28px 24px',
          }}>
            <div style={{
              width: 52,
              height: 52,
              background: 'rgba(0,212,170,0.1)',
              borderRadius: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)',
              marginBottom: 16,
            }}>
              {item.icon}
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>{item.title}</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.65 }}>{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Company Photos */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--text)', marginBottom: 16 }}>公司環境</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {[
            {
              src: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=80',
              title: '總部大樓',
              desc: '台北市信義區旗艦辦公室',
            },
            {
              src: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=600&q=80',
              title: '倉儲中心',
              desc: '現代化物流倉儲管理',
            },
            {
              src: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&q=80',
              title: '團隊合影',
              desc: '充滿活力的工作夥伴',
            },
            {
              src: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=600&q=80',
              title: '客服部門',
              desc: '專業客服團隊時刻待命',
            },
            {
              src: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=600&q=80',
              title: '工作環境',
              desc: '舒適明亮的辦公空間',
            },
            {
              src: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=600&q=80',
              title: '品牌形象',
              desc: '持續創新的企業精神',
            },
          ].map(photo => (
            <div key={photo.title} style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              overflow: 'hidden',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}>
              <div style={{ height: 180, overflow: 'hidden', position: 'relative' }}>
                <img
                  src={photo.src}
                  alt={photo.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 50%)',
                }} />
              </div>
              <div style={{ padding: '14px 16px' }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>{photo.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{photo.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Team / Contact */}
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: '40px',
        textAlign: 'center',
      }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text)', marginBottom: 12 }}>聯絡我們</h2>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 24, lineHeight: 1.7 }}>
          有任何問題或建議，歡迎透過以下方式與我們聯繫
        </p>
        <div style={{ display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap' }}>
          {[
            { label: '客服信箱', value: 'service@shoplix.tw', icon: '✉️' },
            { label: '客服電話', value: '02-2885-1234', icon: '📞' },
            { label: '服務時間', value: '週一至週五 09:00-18:00', icon: '🕐' },
          ].map(item => (
            <div key={item.label} style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '16px 24px',
              minWidth: 200,
            }}>
              <div style={{ fontSize: 20, marginBottom: 6 }}>{item.icon}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{item.label}</div>
              <div style={{ fontSize: 14, color: 'var(--text)', fontWeight: 700 }}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
