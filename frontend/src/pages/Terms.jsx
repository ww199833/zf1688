import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useI18n } from '../i18n/I18nContext';

export default function Terms() {
  const { t } = useI18n();
  const [sections, setSections] = useState({});
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    api.getAllSections().then(setSections).catch(() => {}).finally(() => setPageLoading(false));
  }, []);

  const s = sections;
  const page = s.terms_page;

  if (pageLoading) return <div className="page"><div className="loading">{t('loading')}</div></div>;

  const lastUpdated = page?.subtitle || '2025 年 1 月 1 日';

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
        <div className="section-tag">TERMS OF SERVICE</div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)', marginBottom: 12 }}>
          {page?.title || t('terms_title')}
        </h1>
        <p style={{ color: 'var(--text-light)', maxWidth: 520, margin: '0 auto', lineHeight: 1.8, fontSize: '0.9rem' }}>
          {page?.content || t('terms_intro')}
        </p>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 10 }}>
          {t('terms_last_updated', { date: lastUpdated })}
        </p>
      </div>

      {/* Table of contents */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '24px 28px', marginBottom: 32 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 }}>{t('terms_toc_title')}</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 32px' }}>
          {[
            'terms_article1',
            'terms_article2',
            'terms_article3',
            'terms_article4',
            'terms_article5',
            'terms_article6',
            'terms_article7',
            'terms_article8',
            'terms_article9',
            'terms_article10',
          ].map((itemKey, i) => (
            <a key={i} href={`#article-${i + 1}`} style={{ fontSize: '0.88rem', color: 'var(--primary)', textDecoration: 'none', padding: '4px 0', display: 'block' }}>
              {t(itemKey)}
            </a>
          ))}
        </div>
      </div>

      {/* Articles */}
      <div style={{ maxWidth: 780, margin: '0 auto' }}>
        {[
          {
            id: 'article-1',
            title: '第一條　服務範圍',
            content: `本網站「SHOP LIX 中豪易購國際貿易」（以下簡稱「本平台」）提供以下服務：

一、本平台提供線上商品展示、諮詢及代購服務，商品資訊由本平台依實際狀態維護。
二、本平台保留隨時調整商品價格、庫存及服務內容之權利，調整前將於網站公告。
三、本平台之服務時間為每日 09:00–22:00，例假日照常營運（春節期間另行公告）。
四、使用者不得利用本平台從事任何違法活動，或上傳、散布侵害他人權利之內容。`,
          },
          {
            id: 'article-2',
            title: '第二條　帳號註冊與責任',
            content: `一、使用者於本平台註冊會員時，應提供真實、正確之個人資料，並負責維護其帳號及密碼之保密義務。
二、會員帳號僅限本人使用，不得轉借、轉讓或與他人共用。
三、會員應對其帳號下之所有行為負責，包括但不限於訂購、付款及留言。
四、若會員發現帳號遭盜用，應立即通知本平台客服，本平台將協助處理後續事宜。
五、本平台有權基於安全考量，暫停或終止疑似異常之帳號使用權利。`,
          },
          {
            id: 'article-3',
            title: '第三條　商品資訊與價格',
            content: `一、本平台致力於確保商品資訊之準確性，但因供應商調整、包裝更新等因素，實際商品可能與網站圖片略有差異，請以收到的實品為準。
二、商品價格以新台幣計價，並已含稅。促銷期間之優惠價格將於活動頁面標示，活動結束後即恢復原價。
三、本平台保留隨時修改商品價格之權利，修改後之價格不適用於已完成付款之訂單。
四、部分商品可能因市場供需或原廠因素而出現缺貨情形，本平台將於第一時間通知已下單之顧客並辦理退款。`,
          },
          {
            id: 'article-4',
            title: '第四條　訂單與契約成立',
            content: `一、當您完成商品選購並提交訂單後，本平台將發送確認 email 至您的註冊信箱，此時契約即視為成立。
二、本平台收到您的款項後，將於 24 小時內處理出貨事宜（不含例假日）。
三、如果您在訂單確認後需要修改或取消，請於下單後 2 小時內聯絡客服，逾時因已進入出貨流程，無法受理取消。
四、本平台有權拒絕疑似濫用促銷活動、重複下單或其他異常之訂單。
五、訂單記錄及發票資訊可於會員中心「我的訂單」頁面查看。`,
          },
          {
            id: 'article-5',
            title: '第五條　付款方式',
            content: `本平台支援以下付款方式：

一、信用卡 / 金融卡（VISA、Mastercard、JCB）
二、網路銀行轉帳
三、LINE Pay
四、街口支付
五、超商代碼繳費（繳費期限為下單後 48 小時內）
六、AFTEE 先買後付

請注意，使用超商代碼繳費逾時未繳，系統將自動取消訂單。如有退款需求，款項將於 7–14 個工作日退還至原帳戶。`,
          },
          {
            id: 'article-6',
            title: '第六條　配送與運費',
            content: `一、單筆訂單滿 ¥499 即享有免運優惠；未滿 ¥499 酌收物流處理費 ¥60。
二、配送方式說明：
　　• 宅配到府（配合物流：黑貓宅急便）：約 2–3 個工作日送達
　　• 超商取貨（7-ELEVEN、全家、萊爾富）：約 3–5 個工作日到店
三、配送地址請填寫正確，本平台不承擔因地址填寫錯誤導致之配送失敗責任。
四、包裹出貨後系統將發送追蹤碼至您的註冊信箱，您可於物流網站即時查詢配送進度。
五、偏遠地區（依物流定義）及外島地區配送時間可能延長，並可能產生額外費用。`,
          },
          {
            id: 'article-7',
            title: '第七條　智慧財產權',
            content: `一、本網站之所有內容，包括但不限於文字、圖片、影片、網站架構、程式設計及商號，均為本平台或其內容供應商之財產，受中華民國《著作權法》及《商標法》保護。
二、未經本平台書面授權，使用者不得複製、轉載、改作、散佈本網站內容，或用於商業用途。
三、使用者於本平台發表之商品評價、留言等內容，視為授權本平台非獨家使用，本平台有權用於行銷推廣用途。
四、若您認為本網站之內容侵害您的智慧財產權，請聯絡我們，我們將儘速處理。`,
          },
          {
            id: 'article-8',
            title: '第八條　隱私權保護',
            content: `一、本平台非常重視您的個人資料保護，相關蒐集、處理及利用均遵循《個人資料保護法》之規定。
二、蒐集之個人資料僅使用於：訂單處理、物流配送、客戶服務、會員管理、行銷通知等目的。
三、本平台不會將您的個人資料揭露、轉讓或出售予第三方，但以下情形不在此限：
　　• 配合司法單位合法調查
　　• 配合物流合作廠商完成配送
　　• 經您書面同意
四、您可隨時透過會員中心或聯絡客服，要求查詢、修改或刪除您的個人資料。
五、完整隱私權政策請參閱「隱私權政策」頁面。`,
          },
          {
            id: 'article-9',
            title: '第九條　服務中斷與終止',
            content: `一、本平台將盡力維持服務之正常運作，但因天災、設備故障、系統維護等原因，可能造成服務暫時中斷，請見諒。
二、本平台將提前於網站公告系統維護時間，盡量選擇離峰時段進行。
三、如有下列情形，本平台有權不經通知逕行終止您的帳號及使用權利：
　　• 違反本服務條款
　　• 從事任何違法或危害公共安全之行為
　　• 疑似洗錢或信用卡盜刷
　　• 濫用優惠活動或大量惡意退貨
四、帳號終止後，已成立之訂單不受影響，本平台仍依約履行出貨義務。`,
          },
          {
            id: 'article-10',
            title: '第十條　爭議解決與適用法律',
            content: `一、本服務條款之解釋及適用，以中華民國法律為準據法。
二、因本服務條款所生之任何爭議，雙方同意先以善意協商解決；協商不成時，授權台灣台北地方法院為第一審管轄法院。
三、本平台於必要時得於合理期間前通知使用者，修改或終止本服務條款之部分或全部內容，修改後之條款將公告於網站，不另行個別通知。
四、本服務條款之最新版本請詳見本頁頂端「最後更新日期」。繼續使用本平台即表示您接受修改後之條款。

如有任何疑問，歡迎聯絡我們：[service@example.com]，我們將儘速為您處理。`,
          },
        ].map(article => (
          <section key={article.id} id={article.id} style={{ marginBottom: 40 }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text)', marginBottom: 16, paddingBottom: 10, borderBottom: '2px solid var(--primary)', display: 'flex', alignItems: 'center', gap: 10 }}>
              {article.title}
            </h2>
            {article.content.split('\n').map((line, i) => (
              line.trim() ? (
                <p key={i} style={{ fontSize: '0.92rem', color: 'var(--text-light)', lineHeight: 1.9, marginBottom: line.match(/^[一二三四五六七八九十]、/) ? 10 : 6 }}>
                  {line.replace(/^　　/, '　　')}
                </p>
              ) : <br key={i} />
            ))}
          </section>
        ))}
      </div>

      {/* Footer CTA */}
      <div style={{ textAlign: 'center', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '32px', marginTop: 48 }}>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 16 }}>對服務條款有任何疑問？</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/contact" className="btn-primary-hero">聯絡客服 →</Link>
          <Link to="/help" className="btn-ghost-hero">使用幫助</Link>
        </div>
      </div>
    </div>
  );
}
