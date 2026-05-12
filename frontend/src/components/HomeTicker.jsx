import { useEffect, useRef } from 'react';
import { api } from '../api';

export default function HomeTicker() {
  const ref = useRef(null);

  useEffect(() => {
    api.getSection('home_ticker')
      .then(data => {
        if (ref.current && data?.content) {
          ref.current.textContent = data.content;
        }
      })
      .catch(() => {
        if (ref.current) {
          ref.current.textContent = '★ 全站滿千免運 · 新會員首購九折優惠中 ★ 每日精選商品限時特價';
        }
      });
  }, []);

  return (
    <>
      <div className="home-ticker">
        <div className="home-ticker-inner">
          <div className="home-ticker-track" ref={ref}>
            ★ 全站滿千免運 · 新會員首購九折優惠中 ★ 每日精選商品限時特價 ★ 歡迎來到中豪易購國際貿易 ★ 超過萬名顧客推薦，回購率超過九成
          </div>
        </div>
      </div>
      <style>{`
        .home-ticker {
          background: linear-gradient(90deg, #667eea, #764ba2, #667eea);
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.5px;
          overflow: hidden;
          border-bottom: 1px solid rgba(255,255,255,0.15);
          margin-top: 24px;
        }
        .home-ticker-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0;
          height: 36px;
          display: flex;
          align-items: center;
          overflow: hidden;
        }
        .home-ticker-track {
          white-space: nowrap;
          animation: tickerScroll 30s linear infinite;
          padding: 0;
        }
        @keyframes tickerScroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </>
  );
}
