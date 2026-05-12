import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';

export default function AdminHomeTicker() {
  const [items, setItems] = useState([]);
  const [enabled, setEnabled] = useState(true);
  const [speed, setSpeed] = useState(20);
  const [fontSize, setFontSize] = useState(14);
  const [fontWeight, setFontWeight] = useState('600');
  const [fontColor, setFontColor] = useState('#ffffff');
  const [bgColor, setBgColor] = useState('#7B2FFF');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // 單一項目狀態
  const [newText, setNewText] = useState('');
  const [newIcon, setNewIcon] = useState('★');

  useEffect(() => {
    window._testClick = () => { console.log('✅ click test OK'); alert('按鈕正常！'); };
    api.adminGetHomeTicker()
      .then(data => {
        setEnabled(data.enabled !== false);
        setSpeed(data.speed || 20);
        setFontSize(data.font_size || 14);
        setFontWeight(data.font_weight || '600');
        setFontColor(data.font_color || '#ffffff');
        setBgColor(data.bg_color || '#7B2FFF');
        try {
          const parsed = typeof data.items === 'string'
            ? JSON.parse(data.items)
            : (Array.isArray(data.items) ? data.items : []);
          setItems(parsed);
        } catch {
          setItems([]);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const addItem = () => {
    const text = newText.trim();
    if (!text) return;
    setItems(prev => [...prev, { text, icon: newIcon }]);
    setNewText('');
  };

  const removeItem = (index) => {
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    setItems(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item));
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      const payload = {
        items: JSON.stringify(items),
        enabled,
        speed,
        font_size: fontSize,
        font_weight: fontWeight,
        font_color: fontColor,
        bg_color: bgColor,
      };
      console.log('[AdminHomeTicker] 儲存 payload:', payload);
      const result = await api.adminUpdateHomeTicker(payload);
      console.log('[AdminHomeTicker] 儲存成功:', result);
      setMsg('✅ 已儲存');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      console.error('[AdminHomeTicker] 儲存失敗:', err);
      setMsg('❌ 儲存失敗：' + (err.message || '未知錯誤'));
      setTimeout(() => setMsg(''), 4000);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page"><div className="loading">載入中...</div></div>;

  return (
    <div className="page">
      <div className="admin-card">
        <div className="admin-header">
          <h2>首頁橫幅設定</h2>
          <Link to="/admin" className="btn-back">← 返回</Link>
        </div>

        {msg && <div className="success-flash">{msg}</div>}

        {/* 說明 */}
        <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-light)' }}>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 0, lineHeight: 1.6 }}>
            此橫幅顯示在首頁「商品分類」上方、輪播圖下方的滾動區域。建議填入 3~5 則宣傳語句。
          </p>
        </div>

        {/* 開關 */}
        <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-light)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <label style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>顯示橫幅</label>
            <button
              onClick={() => setEnabled(v => !v)}
              style={{
                width: 48,
                height: 26,
                borderRadius: 13,
                border: 'none',
                cursor: 'pointer',
                background: enabled ? 'linear-gradient(135deg, #7B2FFF, #c084fc)' : '#ccc',
                position: 'relative',
                transition: 'background 0.2s',
                flexShrink: 0,
              }}
            >
              <span style={{
                display: 'block',
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: '#fff',
                position: 'absolute',
                top: 2,
                left: enabled ? 24 : 2,
                transition: 'left 0.2s',
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
              }} />
            </button>
            <span style={{ fontSize: 13, color: enabled ? '#2e7d32' : '#999' }}>
              {enabled ? '開啟' : '關閉'}
            </span>
          </div>
        </div>

        {/* 項目管理 */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: 1 }}>
            滾動內容
          </div>

          {/* 現有項目列表 */}
          {items.length === 0 && (
            <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)', fontSize: 14 }}>
              尚無內容，請從下方新增
            </div>
          )}

          {items.map((item, idx) => (
            <div key={idx} style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 10,
              padding: '10px 12px',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 8,
            }}>
              {/* Icon */}
              <input
                type="text"
                value={item.icon}
                onChange={e => updateItem(idx, 'icon', e.target.value)}
                style={{ width: 40, textAlign: 'center', padding: '6px 4px', fontSize: 16, border: '1px solid var(--border)', borderRadius: 6, background: 'var(--bg)', outline: 'none' }}
              />
              {/* Text */}
              <input
                type="text"
                value={item.text}
                onChange={e => updateItem(idx, 'text', e.target.value)}
                style={{ flex: 1, padding: '6px 10px', fontSize: 14, border: '1px solid var(--border)', borderRadius: 6, background: 'var(--bg)', outline: 'none', color: 'var(--text)' }}
                placeholder="輸入宣傳語，例如：全站滿千免運費"
              />
              {/* Delete */}
              <button
                onClick={() => removeItem(idx)}
                style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #e53935', background: 'none', color: '#e53935', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}
                title="刪除"
              >
                ✕
              </button>
            </div>
          ))}

          {/* 新增項目 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
            <span style={{ fontSize: 13, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>新增：</span>
            <input
              type="text"
              value={newIcon}
              onChange={e => setNewIcon(e.target.value)}
              style={{ width: 40, textAlign: 'center', padding: '8px 4px', fontSize: 16, border: '1px solid var(--border)', borderRadius: 6, background: 'var(--bg)', outline: 'none' }}
              placeholder="★"
            />
            <input
              type="text"
              value={newText}
              onChange={e => setNewText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addItem()}
              style={{ flex: 1, padding: '8px 12px', fontSize: 14, border: '1px solid var(--border)', borderRadius: 6, background: 'var(--bg)', outline: 'none', color: 'var(--text)' }}
              placeholder="輸入宣傳語後按 Enter"
            />
            <button
              onClick={addItem}
              style={{ padding: '8px 16px', borderRadius: 6, border: 'none', background: 'var(--primary)', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}
            >
              + 新增
            </button>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
            常用圖示：★ · ⚡ · 🔥 · ✦ · ❖ · ▶ · 📢
          </div>
        </div>

        {/* 樣式設定 */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: 1 }}>
            樣式設定
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* 滾動速度 */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>
                滾動速度
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="range"
                  min="5"
                  max="60"
                  value={speed}
                  onChange={e => setSpeed(Number(e.target.value))}
                  style={{ flex: 1, accentColor: '#7B2FFF' }}
                />
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', minWidth: 40, textAlign: 'right' }}>
                  {speed}s
                </span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>數值越大越慢</div>
            </div>

            {/* 字體大小 */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>
                字體大小
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="range"
                  min="11"
                  max="22"
                  value={fontSize}
                  onChange={e => setFontSize(Number(e.target.value))}
                  style={{ flex: 1, accentColor: '#7B2FFF' }}
                />
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', minWidth: 40, textAlign: 'right' }}>
                  {fontSize}px
                </span>
              </div>
            </div>

            {/* 字體粗細 */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>
                字體粗細
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                {[{ v: '400', label: '一般' }, { v: '600', label: '中等' }, { v: 'bold', label: '粗體' }].map(({ v, label }) => (
                  <button
                    key={v}
                    onClick={() => setFontWeight(v)}
                    style={{
                      flex: 1,
                      padding: '8px 0',
                      borderRadius: 6,
                      border: fontWeight === v ? '2px solid #7B2FFF' : '2px solid var(--border)',
                      background: fontWeight === v ? '#f5f0ff' : 'var(--surface)',
                      color: fontWeight === v ? '#7B2FFF' : 'var(--text)',
                      cursor: 'pointer',
                      fontSize: 13,
                      fontWeight: v === 'bold' ? 700 : Number(v),
                      transition: 'all 0.2s',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* 文字顏色 */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>
                文字顏色
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="color"
                  value={fontColor}
                  onChange={e => setFontColor(e.target.value)}
                  style={{ width: 42, height: 38, border: '1px solid var(--border)', borderRadius: 6, padding: 2, cursor: 'pointer', background: 'none' }}
                />
                <input
                  type="text"
                  value={fontColor}
                  onChange={e => setFontColor(e.target.value)}
                  onBlur={e => {
                    const val = e.target.value;
                    const valid = /^#[0-9A-Fa-f]{6}$/.test(val) || /^#[0-9A-Fa-f]{3}$/.test(val);
                    if (!valid && val.length > 0) {
                      alert('文字顏色格式有誤，請輸入有效的 HEX 顏色碼（例如 #FF5500）');
                      setFontColor(fontColor);
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 10px',
                    fontSize: 13,
                    border: '1px solid var(--border)',
                    borderRadius: 6,
                    outline: 'none',
                    color: 'var(--text)',
                    background: 'var(--surface)',
                    fontFamily: 'monospace',
                  }}
                />
              </div>
            </div>

            {/* 背景顏色 */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>
                背景顏色
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="color"
                  value={bgColor}
                  onChange={e => setBgColor(e.target.value)}
                  style={{ width: 42, height: 38, border: '1px solid var(--border)', borderRadius: 6, padding: 2, cursor: 'pointer', background: 'none' }}
                />
                <input
                  type="text"
                  value={bgColor}
                  onChange={e => setBgColor(e.target.value)}
                  onBlur={e => {
                    const val = e.target.value;
                    const valid = /^#[0-9A-Fa-f]{6}$/.test(val) || /^#[0-9A-Fa-f]{3}$/.test(val);
                    if (!valid && val.length > 0) {
                      alert('背景顏色格式有誤，請輸入有效的 HEX 顏色碼（例如 #FF5500）');
                      setBgColor(bgColor);
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 10px',
                    fontSize: 13,
                    border: '1px solid var(--border)',
                    borderRadius: 6,
                    outline: 'none',
                    color: 'var(--text)',
                    background: 'var(--surface)',
                    fontFamily: 'monospace',
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 預覽 */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>
            預覽
          </div>
          <div style={{
            background: bgColor,
            color: fontColor,
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            padding: '10px 0',
            fontSize,
            fontWeight,
            letterSpacing: 1,
            borderRadius: 6,
            border: `1px solid ${bgColor}40`,
            minHeight: 44,
            display: 'flex',
            alignItems: 'center',
          }}>
            <style>{`
              @keyframes preview-marquee {
                0%   { transform: translateX(0); }
                100% { transform: translateX(-50%); }
              }
              .preview-marquee {
                display: inline-block;
                animation: preview-marquee ${speed}s linear infinite;
              }
            `}</style>
            <div style={{ overflow: 'hidden', width: '100%' }}>
              <div className="preview-marquee">
                {items.length > 0
                  ? items.map((item, i) => (
                      <span key={i} style={{ padding: '0 32px', borderRight: '1px solid rgba(255,255,255,0.4)', display: 'inline-block' }}>
                        {item.icon ? `${item.icon}  ` : ''}{item.text}
                      </span>
                    ))
                  : <span style={{ padding: '0 16px', opacity: 0.5 }}>（尚無內容）</span>
                }
              </div>
            </div>
          </div>
        </div>

        {/* 儲存 */}
        <div style={{ padding: '16px 24px 24px', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn-primary"
            onClick={(e) => { e.stopPropagation(); handleSave(); }}
            disabled={saving}
            style={{ minWidth: 120, position: 'relative', zIndex: 10 }}
          >
            💾 {saving ? '儲存中...' : '儲存'}
          </button>
        </div>
      </div>
    </div>
  );
}
