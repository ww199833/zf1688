import { useEffect, useState, Component } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';

class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) return (
      <div style={{ padding: 24, color: 'red' }}>
        載入錯誤，請<a href="javascript:location.reload()">重新整理頁面</a>
      </div>
    );
    return this.props.children;
  }
}

const PLATFORMS = [
  {
    key: 'line',
    label: 'LINE',
    color: '#00B800',
    bgLight: '#E8F8E8',
    placeholder: '輸入 LINE ID，例如：baby66899',
    hint: '將自動生成 line.me/ti/p/~ID 連結',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff">
        <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .632.283.632.63 0 .344-.283.629-.632.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.976C23.176 14.393 24 12.458 24 10.314" />
      </svg>
    ),
  },
  {
    key: 'whatsapp',
    label: 'WhatsApp',
    color: '#25D366',
    bgLight: '#E8F8E0',
    placeholder: '輸入 WhatsApp 號碼，例如：85263408205',
    hint: '將自動生成 wa.me/號碼 連結',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413" />
      </svg>
    ),
  },
  {
    key: 'facebook',
    label: 'Facebook',
    color: '#1877F2',
    bgLight: '#E8F0FF',
    placeholder: '輸入 Facebook 粉絲專頁網址，例如：https://www.facebook.com/ying.mei.923171',
    hint: '直接填入完整的 Facebook 專頁網址',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    key: 'instagram',
    label: 'Instagram',
    color: '#E1306C',
    bgLight: '#FFE8F0',
    placeholder: '輸入 Instagram 帳號名稱，例如：oy19128',
    hint: '將自動生成 instagram.com/帳號 連結',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
  },
  {
    key: 'wechat',
    label: '微信',
    color: '#07C160',
    bgLight: '#E8F8EE',
    placeholder: '輸入微信號，例如：Lz09621',
    hint: '填入微信號 + 上傳 QR Code，顧客點擊按鈕即可看到二維碼',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff">
        <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.78.78 0 0 1 .653.089l1.738 1.014a.29.29 0 0 0 .151.049c.142 0 .257-.117.257-.261 0-.06-.022-.12-.039-.177l-.358-1.357a.53.53 0 0 1-.023-.205.506.506 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89a5.755 5.755 0 0 0-.406-.032zm-1.834 2.994c.536 0 .97.44.97.983a.976.976 0 0 1-.97.983.976.976 0 0 1-.97-.983c0-.542.434-.983.97-.983zm4.857 0c.536 0 .97.44.97.983a.976.976 0 0 1-.97.983.976.976 0 0 1-.97-.983c0-.542.434-.983.97-.983z"/>
      </svg>
    ),
  },
];

export default function AdminSocialLinks() {
  const [links, setLinks] = useState({ line: '', whatsapp: '', facebook: '', instagram: '', wechat: '', wechat_qr: '' });
  const [saving, setSaving] = useState(false);
  const [uploadingQR, setUploadingQR] = useState(false);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.adminGetSocialLinks()
      .then(data => { if (data && typeof data === 'object') setLinks(data); })
      .catch(err => console.error('[SocialLinks] load failed:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (key, value) => {
    setLinks(prev => ({ ...prev, [key]: value }));
    setMsg('');
  };

  const handleQRUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingQR(true);
    try {
      const result = await api.adminUploadWechatQR(file);
      setLinks(prev => ({ ...prev, wechat_qr: String(result.url || '') }));
      setMsg('✅ 二維碼上傳成功，請記得按「儲存設定」！');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      console.error('[QR Upload] failed:', err);
      alert('上傳失敗：' + (err.message || '未知錯誤'));
    } finally {
      setUploadingQR(false);
      e.target.value = '';
    }
  };

  const handleQRDelete = async () => {
    try {
      await api.adminDeleteWechatQR();
      setLinks(prev => ({ ...prev, wechat_qr: '' }));
      setMsg('✅ 二維碼已刪除');
      setTimeout(() => setMsg(''), 2500);
    } catch (err) {
      alert('刪除失敗：' + err.message);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const fresh = await api.adminGetSocialLinks().catch(() => ({}));
      const merged = { ...fresh, ...links };
      const result = await api.adminUpdateSocialLinks(merged);
      setLinks(result);
      setMsg('✅ 儲存成功');
      setTimeout(() => setMsg(''), 2500);
    } catch (e) {
      console.error('Save failed:', e);
      alert('儲存失敗：' + (e.message || '未知錯誤'));
    } finally {
      setSaving(false);
    }
  };

  const hasContent = Object.values(links || {}).some(v => typeof v === 'string' && v.trim());

  if (loading) return <div className="page"><div className="loading">載入中...</div></div>;

  return (
    <ErrorBoundary>
    <div className="page">
      <div className="admin-card">
        <div className="admin-header">
          <h2>社群連結設定</h2>
          <Link to="/admin" className="btn-back">← 返回</Link>
        </div>

        {msg && <div className="success-flash">{msg}</div>}

        <div style={{ padding: '20px 24px 0' }}>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24, lineHeight: 1.7 }}>
            設定「小美客服」按鈕展開的社群連結，讓顧客能快速透過 LINE、WhatsApp、Facebook、Instagram、微信聯繫您。<br />
            所有連結都會以新分頁開啟。
          </p>

          {hasContent && (
            <div style={{
              background: 'linear-gradient(135deg, #f0f4ff 0%, #fdf4ff 100%)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              padding: '14px 18px',
              marginBottom: 24,
              fontSize: 13,
              color: 'var(--text-muted)',
              lineHeight: 1.7,
            }}>
              <strong style={{ color: 'var(--primary)', display: 'block', marginBottom: 6 }}>目前的連結</strong>
              {links.line && <div>LINE：<a href={`https://line.me/ti/p/~${links.line}`} target="_blank" rel="noopener noreferrer" style={{ color: '#00B800' }}>line.me/ti/p/~{links.line}</a></div>}
              {links.whatsapp && <div>WhatsApp：<a href={`https://wa.me/${links.whatsapp}`} target="_blank" rel="noopener noreferrer" style={{ color: '#25D366' }}>wa.me/{links.whatsapp}</a></div>}
              {links.facebook && <div>Facebook：<a href={links.facebook} target="_blank" rel="noopener noreferrer" style={{ color: '#1877F2' }}>{links.facebook}</a></div>}
              {links.instagram && <div>Instagram：<a href={`https://www.instagram.com/${links.instagram}`} target="_blank" rel="noopener noreferrer" style={{ color: '#E1306C' }}>instagram.com/{links.instagram}</a></div>}
              {links.wechat && <div>微信：<span style={{ color: '#07C160' }}>微信號：{links.wechat}</span></div>}
            </div>
          )}

          {PLATFORMS.map(p => (
            <div key={p.key} style={{ marginBottom: 28 }}>
              {/* Platform header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: p.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: `0 3px 8px ${p.color}44`,
                }}>
                  {p.icon}
                </div>
                <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>{p.label}</span>
                {links[p.key] && (
                  <span style={{
                    background: p.bgLight,
                    color: p.color,
                    borderRadius: 6,
                    padding: '2px 8px',
                    fontSize: 11,
                    fontWeight: 700,
                  }}>
                    已設定
                  </span>
                )}
              </div>

              {/* 微信特殊：二維碼上傳 */}
              {p.key === 'wechat' && (
                <div style={{ marginTop: 12, paddingLeft: 46 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 600 }}>微信 QR Code 二維碼</div>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    {links.wechat_qr && (
                      <div style={{ position: 'relative', display: 'inline-block' }}>
                        <img
                          src={links.wechat_qr}
                          alt="微信 QR Code"
                          onError={e => { e.target.style.display = 'none'; }}
                          style={{ width: 96, height: 96, borderRadius: 10, border: '2px solid #e0e0e0', objectFit: 'cover' }}
                        />
                        <button
                          onClick={handleQRDelete}
                          title="刪除二維碼"
                          style={{
                            position: 'absolute', top: -8, right: -8,
                            width: 22, height: 22, borderRadius: '50%',
                            background: '#ff4d4f', color: '#fff', border: 'none',
                            cursor: 'pointer', fontSize: 14, lineHeight: 1,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                          }}
                        >✕</button>
                      </div>
                    )}
                    <label style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      padding: '8px 16px', borderRadius: 10,
                      background: uploadingQR ? '#eee' : '#f0f8f4',
                      border: '1.5px dashed #07C160', color: '#07C160',
                      fontSize: 13, fontWeight: 600, cursor: uploadingQR ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s',
                    }}>
                      {uploadingQR ? '上傳中...' : '📤 上傳二維碼'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleQRUpload}
                        disabled={uploadingQR}
                        style={{ display: 'none' }}
                      />
                    </label>
                    {!links.wechat_qr && (
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', alignSelf: 'center' }}>
                        支援 JPG / PNG / WebP，建議尺寸 200×200 以上
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Input */}
              <div style={{ paddingLeft: 46 }}>
                <input
                  type="text"
                  value={links[p.key] || ''}
                  onChange={e => handleChange(p.key, e.target.value)}
                  placeholder={p.placeholder}
                  style={{
                    width: '100%',
                    padding: '11px 16px',
                    fontSize: 14,
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.2s',
                    background: 'var(--surface)',
                    color: 'var(--text)',
                  }}
                  onFocus={e => e.target.style.borderColor = p.color}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, marginBottom: 0 }}>
                  {p.hint}
                </p>
              </div>
            </div>
          ))}

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 12,
            paddingTop: 8,
            paddingBottom: 24,
            borderTop: '1px solid var(--border-light)',
            marginTop: 8,
          }}>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                background: saving ? '#ccc' : 'linear-gradient(135deg, var(--primary), #00b4d8)',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                padding: '11px 32px',
                fontSize: 14,
                fontWeight: 700,
                cursor: saving ? 'not-allowed' : 'pointer',
                boxShadow: saving ? 'none' : '0 4px 14px rgba(123,47,255,0.3)',
                transition: 'all 0.2s',
              }}
            >
              {saving ? '儲存中...' : '💾 儲存設定'}
            </button>
          </div>
        </div>
      </div>
    </div>
    </ErrorBoundary>
  );
}
