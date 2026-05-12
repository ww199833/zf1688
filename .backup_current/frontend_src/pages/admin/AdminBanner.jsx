import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';

export default function AdminBanner() {
  const [content, setContent] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [fontSize, setFontSize] = useState(13);
  const [fontWeight, setFontWeight] = useState('bold');
  const [fontColor, setFontColor] = useState('#7B2FFF');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [bgGradient, setBgGradient] = useState('linear-gradient(90deg, #fff 0%, #f5f0ff 50%, #fff 100%)');
  const [useGradient, setUseGradient] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.adminGetBanner()
      .then(data => {
        setContent(data.content || '');
        setEnabled(data.enabled !== false);
        setFontSize(data.font_size || 13);
        setFontWeight(data.font_weight || 'bold');
        setFontColor(data.font_color || '#7B2FFF');
        setBgColor(data.bg_color || '#ffffff');
        setBgGradient(data.bg_gradient || 'linear-gradient(90deg, #fff 0%, #f5f0ff 50%, #fff 100%)');
        setUseGradient(data.use_gradient !== false);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.adminUpdateBanner({
        content,
        enabled,
        font_size: fontSize,
        font_weight: fontWeight,
        font_color: fontColor,
        bg_color: bgColor,
        bg_gradient: bgGradient,
        use_gradient: useGradient,
      });
      setMsg('✅ 已儲存');
      setTimeout(() => setMsg(''), 2500);
    } catch (err) {
      alert('儲存失敗: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const previewBg = useGradient ? bgGradient : bgColor;

  if (loading) return <div className="page"><div className="loading">載入中...</div></div>;

  return (
    <div className="page">
      <div className="admin-card">
        <div className="admin-header">
          <h2>滾動公告設定</h2>
          <Link to="/admin" className="btn-back">← 返回</Link>
        </div>

        {msg && <div className="success-flash">{msg}</div>}

        {/* 基本資訊 */}
        <div style={{ marginBottom: 0, padding: '20px 24px', borderBottom: '1px solid var(--border-light)' }}>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16, lineHeight: 1.6 }}>
            此公告會顯示在網站頂部 Logo 上方的滾動欄位，可用於展示歡迎語、優惠資訊或重要通知。
          </p>

          {/* 開關 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <label style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>顯示公告</label>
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

          {/* 公告內容 */}
          <div>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>
              公告文字內容
            </label>
            <input
              type="text"
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="例如：★ 歡迎來到中豪易購國際貿易 ★"
              style={{
                width: '100%',
                padding: '12px 16px',
                fontSize: 15,
                border: '1px solid var(--border)',
                borderRadius: 8,
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s',
                color: 'var(--text)',
                background: 'var(--surface)',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--primary)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
              可使用 ★、🔥、★ 等符號裝飾，建議控制在 50 個字以內
            </div>
          </div>
        </div>

        {/* 樣式設定 */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>
            文字樣式
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* 字體大小 */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>
                字體大小
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="range"
                  min="10"
                  max="24"
                  value={fontSize}
                  onChange={e => setFontSize(Number(e.target.value))}
                  style={{ flex: 1, accentColor: '#7B2FFF' }}
                />
                <span style={{ fontSize: 14, fontWeight: 700, color: fontColor, minWidth: 36, textAlign: 'right' }}>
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
                {['normal', 'bold'].map(w => (
                  <button
                    key={w}
                    onClick={() => setFontWeight(w)}
                    style={{
                      flex: 1,
                      padding: '8px 0',
                      borderRadius: 6,
                      border: fontWeight === w ? '2px solid #7B2FFF' : '2px solid var(--border)',
                      background: fontWeight === w ? '#f5f0ff' : 'var(--surface)',
                      color: fontWeight === w ? '#7B2FFF' : 'var(--text)',
                      fontWeight: w === 'bold' ? 700 : 400,
                      cursor: 'pointer',
                      fontSize: 13,
                      transition: 'all 0.2s',
                    }}
                  >
                    {w === 'bold' ? '粗體' : '一般'}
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
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    fontSize: 13,
                    border: '1px solid var(--border)',
                    borderRadius: 6,
                    outline: 'none',
                    color: 'var(--text)',
                    background: 'var(--surface)',
                    fontFamily: 'monospace',
                  }}
                  onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            </div>

            {/* 背景類型 */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>
                背景樣式
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                {[{ v: true, label: '漸層' }, { v: false, label: '純色' }].map(({ v, label }) => (
                  <button
                    key={String(v)}
                    onClick={() => setUseGradient(v)}
                    style={{
                      flex: 1,
                      padding: '8px 0',
                      borderRadius: 6,
                      border: useGradient === v ? '2px solid #7B2FFF' : '2px solid var(--border)',
                      background: useGradient === v ? '#f5f0ff' : 'var(--surface)',
                      color: useGradient === v ? '#7B2FFF' : 'var(--text)',
                      cursor: 'pointer',
                      fontSize: 13,
                      fontWeight: 600,
                      transition: 'all 0.2s',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 純色背景選擇（當不使用漸層時） */}
          {!useGradient && (
            <div style={{ marginTop: 16 }}>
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
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    fontSize: 13,
                    border: '1px solid var(--border)',
                    borderRadius: 6,
                    outline: 'none',
                    color: 'var(--text)',
                    background: 'var(--surface)',
                    fontFamily: 'monospace',
                  }}
                  onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            </div>
          )}

          {/* 漸層預設選擇（當使用漸層時） */}
          {useGradient && (
            <div style={{ marginTop: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>
                漸層主題
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                {[
                  { label: '淡紫白', value: 'linear-gradient(90deg, #fff 0%, #f5f0ff 50%, #fff 100%)' },
                  { label: '紫色漸層', value: 'linear-gradient(90deg, #7B2FFF, #c084fc, #7B2FFF)' },
                  { label: '暖色夕陽', value: 'linear-gradient(90deg, #fff5f5, #ffe0e0, #fff5f5)' },
                  { label: '清新綠', value: 'linear-gradient(90deg, #f0fff4, #c6f6d5, #f0fff4)' },
                  { label: '科技藍', value: 'linear-gradient(90deg, #e8f4fd, #bee3f8, #e8f4fd)' },
                  { label: '金色典雅', value: 'linear-gradient(90deg, #fffbf0, #f6e05e, #fffbf0)' },
                  { label: '玫瑰粉', value: 'linear-gradient(90deg, #fff0f5, #fed7e2, #fff0f5)' },
                  { label: '深邃黑', value: 'linear-gradient(90deg, #1a1a2e, #16213e, #1a1a2e)' },
                ].map(g => (
                  <button
                    key={g.value}
                    onClick={() => setBgGradient(g.value)}
                    style={{
                      padding: '8px 4px',
                      borderRadius: 8,
                      border: bgGradient === g.value ? '2px solid #7B2FFF' : '2px solid var(--border)',
                      background: g.value,
                      cursor: 'pointer',
                      fontSize: 11,
                      fontWeight: 600,
                      color: g.value.includes('#1a1a2e') ? '#fff' : '#555',
                      transition: 'all 0.2s',
                      minHeight: 36,
                    }}
                    title={g.label}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 預覽 */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>
            預覽
          </div>
          <div style={{
            background: previewBg,
            color: fontColor,
            textAlign: 'center',
            padding: '10px 16px',
            fontSize: fontSize,
            fontWeight: fontWeight,
            letterSpacing: 0.5,
            borderRadius: 6,
            border: `1px solid ${fontColor}30`,
            minHeight: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s',
          }}>
            {content || <span style={{ color: `${fontColor}60`, fontStyle: 'italic' }}>（尚無公告內容）</span>}
          </div>
        </div>

        {/* 儲存 */}
        <div style={{ padding: '16px 24px 24px', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            className="btn-primary"
            onClick={handleSave}
            disabled={saving}
            style={{ minWidth: 120 }}
          >
            💾 {saving ? '儲存中...' : '儲存'}
          </button>
        </div>
      </div>
    </div>
  );
}
