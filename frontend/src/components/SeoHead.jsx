import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SEO_DATA = {
  '/': {
    title: 'SHOPLIX 梨子購物網 - 線上購物第一選擇',
    description: 'SHOPLIX 梨子購物網，嚴選生活用品、美妝保健商品，快速配送、優質客服，滿足您的多元購物需求。',
  },
  '/goods': {
    title: '商品列表 | SHOPLIX 梨子購物網',
    description: '瀏覽 SHOPLIX 精選商品，包括生活用品、美妝保養、保健食品等，優惠不斷更新。',
  },
  '/cart': {
    title: '購物車 | SHOPLIX 梨子購物網',
    description: 'SH SHOPLIX 購物車，確認商品明細與優惠，準備結帳。',
  },
  '/buy': {
    title: '結帳 | SHOPLIX 梨子購物網',
    description: 'SHOPLIX 安全結帳頁面，填寫配送資訊，完成訂購。',
  },
  '/intro': {
    title: '品牌故事 | SHOPLIX 梨子購物網',
    description: '了解 SHOPLIX 梨子購物網的品牌理念與故事，我們致力於提供最優質的線上購物體驗。',
  },
  '/about': {
    title: '關於我們 | SHOPLIX 梨子購物網',
    description: '認識 SHOPLIX 梨子購物網的團隊與服務，我們用心對待每一位顧客。',
  },
  '/contact': {
    title: '聯絡我們 | SHOPLIX 梨子購物網',
    description: '聯繫 SHOPLIX 梨子購物網客服，提供線上客服LINE等多種聯絡方式，歡迎隨時與我們聯繫。',
  },
  '/terms': {
    title: '服務條款 | SHOPLIX 梨子購物網',
    description: 'SHOPLIX 梨子購物網服務條款，請在使用前仔細閱讀。',
  },
  '/return-policy': {
    title: '退換貨政策 | SHOPLIX 梨子購物網',
    description: 'SHOPLIX 退換貨政策說明，了解七天鑑賞期與退貨流程。',
  },
  '/help': {
    title: '常見問題 | SHOPLIX 梨子購物網',
    description: 'SHOPLIX 常見問題FAQ，解答您的購物疑惑，包含配送、付款、退貨等問題。',
  },
  '/login': {
    title: '登入 | SHOPLIX 梨子購物網',
    description: '登入 SHOPLIX 梨子購物網帳戶，管理訂單與個人資料。',
  },
  '/register': {
    title: '註冊 | SHOPLIX 梨子購物網',
    description: '註冊 SHOPLIX 梨子購物網帳戶，開始享受線上購物樂趣。',
  },
};

const BASE_URL = 'https://yourdomain.com';
const BASE_TITLE = 'SHOPLIX 梨子購物網';
const BASE_DESC = 'SHOPLIX 梨子購物網 - 線上購物、生活用品、美妝保健，滿足您的多元需求。';

export default function SeoHead({ customTitle, customDesc, customImage, product }) {
  const location = useLocation();
  const path = location.pathname;

  useEffect(() => {
    const seo = SEO_DATA[path] || {};
    const title = customTitle || seo.title || BASE_TITLE;
    const desc = customDesc || seo.description || BASE_DESC;
    const image = customImage || `${BASE_URL}/og-image.png`;
    const canonical = `${BASE_URL}${path}`;

    document.title = title;

    const updateMeta = (name, content) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.name = name;
        document.head.appendChild(el);
      }
      el.content = content;
    };

    const updateProperty = (name, content) => {
      let el = document.querySelector(`meta[property="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('property', name);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    const updateLink = (rel, content) => {
      let el = document.querySelector(`link[rel="${rel}"]`);
      if (!el) {
        el = document.createElement('link');
        el.rel = rel;
        document.head.appendChild(el);
      }
      el.href = content;
    };

    updateMeta('description', desc);
    updateProperty('og:title', title);
    updateProperty('og:description', desc);
    updateProperty('og:url', canonical);
    updateProperty('og:image', image);
    updateProperty('og:type', product ? 'product' : 'website');
    updateLink('canonical', canonical);

    // Twitter
    updateMeta('twitter:title', title);
    updateMeta('twitter:description', desc);
    updateMeta('twitter:image', image);
  }, [path, customTitle, customDesc, customImage, product]);

  return null;
}
