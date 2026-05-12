import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';

const SECTION_GROUPS = [
  {
    group: '首頁',
    sections: [
      { key: 'hero', label: 'Hero 區', fields: ['title', 'subtitle', 'content', 'link', 'link_text', 'link2', 'link2_text'] },
      { key: 'home_stats', label: '數據統計', fields: ['title', 'subtitle', 'content'], isPiped: true },
      { key: 'home_features', label: '服務特色', fields: ['title', 'subtitle', 'content'], hasExtra: true, extraLabel: '服務特色項目', extraPlaceholder: '[{"icon":"◆","title":"標題","desc":"描述"}]' },
      { key: 'home_cta', label: '號召用語 (CTA)', fields: ['title', 'subtitle', 'content', 'link', 'link_text'] },
      { key: 'home_cta_perks', label: 'CTA 底部保障', fields: ['title', 'subtitle', 'content'], isPiped: true },
      { key: 'home_testimonials', label: '顧客好評', fields: ['title', 'subtitle', 'content'], hasExtra: true, extraLabel: '顧客評價', extraPlaceholder: '[{"text":"評價文字","name":"姓名","role":"地區","metric":"消費金額"}]' },
    ],
  },
  {
    group: '關於我們',
    sections: [
      { key: 'about_hero', label: '頁面標題', fields: ['title', 'subtitle', 'content'] },
      { key: 'about_story', label: '品牌故事', fields: ['title', 'subtitle', 'content', 'link', 'link_text'] },
      { key: 'about_stats', label: '數據統計', fields: ['title', 'subtitle', 'content'], isPiped: true },
      { key: 'about_timeline', label: '成長歷程', fields: ['title', 'subtitle'], hasExtra: true, extraLabel: '年度里程碑', extraPlaceholder: '[{"year":"2020","event":"事件描述"}]' },
      { key: 'about_values', label: '核心理念', fields: ['title', 'subtitle'], hasExtra: true, extraLabel: '價值理念', extraPlaceholder: '[{"icon":"◆","title":"標題","desc":"描述"}]' },
      { key: 'about_team', label: '核心團隊', fields: ['title', 'subtitle'], hasExtra: true, extraLabel: '團隊成員', extraPlaceholder: '[{"name":"姓名","role":"職位","desc":"個人描述"}]' },
      { key: 'about_cta', label: '底部號召', fields: ['title', 'content', 'link', 'link_text', 'link2', 'link2_text'] },
    ],
  },
  {
    group: '聯絡我們',
    sections: [
      { key: 'contact_hero', label: '頁面標題', fields: ['title', 'subtitle', 'content'] },
      { key: 'contact_info', label: '聯絡資訊', fields: ['title', 'subtitle'], hasExtra: true, extraLabel: '資訊卡片', extraPlaceholder: '[{"icon":"📍","title":"標題","content":"主要內容","sub":"副標"}]' },
      { key: 'contact_faq', label: '常見問題', fields: ['title', 'subtitle'], hasExtra: true, extraLabel: 'FAQ 項目', extraPlaceholder: '[{"q":"問題","a":"答案"}]' },
    ],
  },
  {
    group: '其他頁面',
    sections: [
      { key: 'terms_page', label: '服務條款', fields: ['title', 'subtitle', 'content'] },
      { key: 'return_policy_page', label: '退貨政策', fields: ['title', 'subtitle', 'content'] },
      { key: 'help_page', label: '使用幫助', fields: ['title', 'subtitle', 'content'] },
    ],
  },
];

const FIELD_LABELS = {
  title: '主標題',
  subtitle: '副標題 / 標籤',
  content: '內容文字',
  image: '圖片網址',
  image2: '第二圖片',
  link: '主要連結',
  link_text: '主要按鈕文字',
  link2: '次要連結',
  link2_text: '次要按鈕文字',
};

const FIELD_PLACEHOLDERS = {
  title: '例如：找到屬於你的理想生活',
  subtitle: '例如：精選生活美學',
  content: '主要內容描述...',
  link: '/goods',
  link_text: '開始選購 →',
  link2: '#features',
  link2_text: '了解更多',
};

export default function AdminPageEditor() {
  const [sections, setSections] = useState({});
  const [activeSection, setActiveSection] = useState(null);
  const [form, setForm] = useState({});
  const [extraText, setExtraText] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [jsonError, setJsonError] = useState('');

  useEffect(() => {
    api.getAllSections()
      .then(setSections)
      .catch(err => alert('載入失敗: ' + err.message))
      .finally(() => setLoading(false));
  }, []);

  const openSection = (key) => {
    const s = sections[key];
    if (!s) return;
    setActiveSection(key);
    setForm({
      title: s.title || '',
      subtitle: s.subtitle || '',
      content: s.content || '',
      image: s.image || '',
      image2: s.image2 || '',
      link: s.link || '',
      link_text: s.link_text || '',
      link2: s.link2 || '',
      link2_text: s.link2_text || '',
    });
    setExtraText(s.extra || '');
    setJsonError('');
    setMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleField = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
  };

  const handleExtraChange = (val) => {
    setExtraText(val);
    try {
      JSON.parse(val);
      setJsonError('');
    } catch {
      setJsonError('⚠ JSON 格式有誤');
    }
  };

  const handleSave = async () => {
    if (jsonError) { alert('請先修正 JSON 格式錯誤'); return; }
    setSaving(true);
    try {
      const updated = await api.adminUpdateSection(activeSection, { ...form, extra: extraText });
      setSections(prev => ({ ...prev, [activeSection]: updated }));
      setMsg('✅ 已儲存');
      setTimeout(() => setMsg(''), 2500);
    } catch (err) {
      alert('儲存失敗: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page"><div className="loading">載入中...</div></div>;

  const group = SECTION_GROUPS.find(g => g.sections.some(s => s.key === activeSection));
  const sec = group?.sections.find(s => s.key === activeSection);

  return (
    <div className="page">
      <div className="admin-card">
        <div className="admin-header">
          <h2>前台頁面編輯</h2>
          <Link to="/admin" className="btn-back">← 返回</Link>
        </div>

        {msg && <div className="success-flash">{msg}</div>}

        <div className="page-editor-layout">
          {/* Sidebar */}
          <div className="page-editor-sidebar">
            {SECTION_GROUPS.map(g => (
              <div key={g.group} className="page-editor-group">
                <div className="page-editor-group-label">{g.group}</div>
                {g.sections.map(s => (
                  <button
                    key={s.key}
                    className={`page-editor-btn ${activeSection === s.key ? 'active' : ''}`}
                    onClick={() => openSection(s.key)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* Editor */}
          <div className="page-editor-panel">
            {!activeSection ? (
              <div className="empty-state">
                <div className="empty-state-icon">✎</div>
                <h3>選擇左側區塊開始編輯</h3>
                <p>編輯完成的內容會即時更新到前台</p>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>
                      {group?.group} / {sec?.label}
                    </div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>編輯區塊</h3>
                  </div>
                  <button className="btn-primary" onClick={handleSave} disabled={saving}>
                    💾 {saving ? '儲存中...' : '儲存'}
                  </button>
                </div>

                {sec?.isPiped && (
                  <div className="page-editor-hint">
                    💡 此區塊使用 <code style={{ background: 'rgba(0,0,0,0.06)', padding: '1px 5px', borderRadius: 3, fontSize: 11 }}>{'|'}</code> 分隔多個項目<br />
                    例如：<code style={{ background: 'rgba(0,0,0,0.06)', padding: '1px 5px', borderRadius: 3, fontSize: 11 }}>項目一|項目二|項目三</code>
                  </div>
                )}

                {sec?.hasExtra && (
                  <div className="page-editor-hint">
                    💡 此區塊支援多項目，請使用 JSON 陣列格式<br />
                    例如：{'[{"icon":"◆","title":"標題","desc":"描述"}]'}
                  </div>
                )}

                {sec?.fields.map(field => (
                  <div key={field} className="page-editor-section">
                    <label>{FIELD_LABELS[field] || field}</label>
                    <textarea
                      value={form[field] || ''}
                      onChange={e => handleField(field, e.target.value)}
                      placeholder={FIELD_PLACEHOLDERS[field] || ''}
                      rows={field === 'content' ? 4 : 2}
                    />
                  </div>
                ))}

                {sec?.hasExtra && (
                  <div className="page-editor-section">
                    <label>{sec.extraLabel} <span style={{ color: '#d32f2f', fontWeight: 400 }}>(JSON)</span></label>
                    <textarea
                      className="code"
                      value={extraText}
                      onChange={e => handleExtraChange(e.target.value)}
                      placeholder={sec.extraPlaceholder}
                      rows={8}
                    />
                    {jsonError && (
                      <div style={{ color: '#d32f2f', fontSize: 12, marginTop: 6 }}>{jsonError}</div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
