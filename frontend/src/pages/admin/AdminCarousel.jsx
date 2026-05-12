import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';

export default function AdminCarousel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [editId, setEditId] = useState(null);
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const emptyForm = {
    image_url: '',
    tag: '',
    title: '',
    description: '',
    link_url: '/goods',
    link_text: '開始選購 →',
    sort_order: 0,
    enabled: true,
  };
  const [form, setForm] = useState(emptyForm);

  const load = () => {
    setLoading(true);
    api.adminCarousel()
      .then(setItems)
      .catch(err => alert('載入失敗: ' + err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleField = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const data = await api.uploadImage(file);
      setForm(f => ({ ...f, image_url: data.url }));
      setMsg('✅ 圖片上傳成功');
      setTimeout(() => setMsg(''), 2000);
    } catch (err) {
      alert('上傳失敗: ' + err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const startEdit = (item) => {
    setEditId(item.id);
    setForm({
      image_url: item.image_url || '',
      tag: item.tag || '',
      title: item.title || '',
      description: item.description || '',
      link_url: item.link_url || '/goods',
      link_text: item.link_text || '開始選購 →',
      sort_order: item.sort_order || 0,
      enabled: item.enabled,
    });
    setMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startAdd = () => {
    setEditId(null);
    setForm({ ...emptyForm, sort_order: items.length > 0 ? Math.max(...items.map(i => i.sort_order)) + 1 : 1 });
    setMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditId(null);
    setForm(emptyForm);
  };

  const handleSave = async () => {
    if (!form.title.trim()) { alert('請填寫標題'); return; }
    if (!form.image_url.trim()) { alert('請上傳圖片'); return; }
    setSaving(true);
    try {
      let updated;
      if (editId) {
        updated = await api.adminUpdateCarousel(editId, form);
        setItems(prev => prev.map(i => i.id === editId ? updated : i));
        setMsg('✅ 已更新');
      } else {
        updated = await api.adminAddCarousel(form);
        setItems(prev => [...prev, updated]);
        setMsg('✅ 已新增');
      }
      setEditId(null);
      setForm(emptyForm);
      setTimeout(() => setMsg(''), 2500);
    } catch (err) {
      alert('儲存失敗: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('確定要刪除這張輪播圖？')) return;
    try {
      await api.adminDeleteCarousel(id);
      setItems(prev => prev.filter(i => i.id !== id));
      setMsg('✅ 已刪除');
      setTimeout(() => setMsg(''), 2500);
    } catch (err) {
      alert('刪除失敗: ' + err.message);
    }
  };

  const toggleEnabled = async (item) => {
    try {
      const updated = await api.adminUpdateCarousel(item.id, { ...item, enabled: !item.enabled });
      setItems(prev => prev.map(i => i.id === item.id ? updated : i));
    } catch (err) {
      alert('更新失敗: ' + err.message);
    }
  };

  if (loading) return <div className="page"><div className="loading">載入中...</div></div>;

  return (
    <div className="page">
      <div className="admin-card">
        <div className="admin-header">
          <h2>輪播圖管理</h2>
          <Link to="/admin" className="btn-back">← 返回</Link>
        </div>

        {msg && <div className="success-flash">{msg}</div>}

        {/* Edit / Add Form */}
        <div style={{ background: 'var(--bg-2)', borderRadius: 8, padding: 24, marginBottom: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, color: 'var(--text)' }}>
            {editId ? '✏ 編輯輪播圖' : '+ 新增輪播圖'}
          </div>

          {/* Image Upload */}
          <div className="page-editor-section">
            <label>輪播圖片（必填）</label>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
              {form.image_url && (
                <img src={form.image_url} alt="preview"
                  style={{ width: 160, height: 90, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)' }} />
              )}
              <div>
                <input
                  type="file" accept="image/*" ref={fileInputRef}
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
                <button
                  className="btn-secondary"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  {uploading ? '上傳中...' : '📁 上傳圖片'}
                </button>
                {form.image_url && (
                  <button className="btn-secondary"
                    onClick={() => handleField('image_url', '')}
                    style={{ marginLeft: 8, color: '#d32f2f' }}>
                    移除
                  </button>
                )}
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                  建議尺寸 1400×500px 或等比例，支援 jpg / png / gif / webp
                </div>
              </div>
            </div>
          </div>

          {/* Fields */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="page-editor-section">
              <label>標籤（小型灰色文字）</label>
              <textarea value={form.tag} onChange={e => handleField('tag', e.target.value)}
                placeholder="例如：限時特惠" rows={2} />
            </div>
            <div className="page-editor-section">
              <label>標題（主要大字）</label>
              <textarea value={form.title} onChange={e => handleField('title', e.target.value)}
                placeholder="例如：全館滿千免運" rows={2} />
            </div>
          </div>

          <div className="page-editor-section">
            <label>副標題 / 描述</label>
            <textarea value={form.description} onChange={e => handleField('description', e.target.value)}
              placeholder="例如：全站消費滿千免運費，優惠活動火熱進行中！" rows={3} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 16, alignItems: 'center' }}>
            <div className="page-editor-section">
              <label>按鈕連結</label>
              <input type="text" value={form.link_url} onChange={e => handleField('link_url', e.target.value)}
                placeholder="/goods 或 https://..." />
            </div>
            <div className="page-editor-section">
              <label>按鈕文字</label>
              <input type="text" value={form.link_text} onChange={e => handleField('link_text', e.target.value)}
                placeholder="開始選購 →" />
            </div>
            <div className="page-editor-section">
              <label>排序（數字越小越前面）</label>
              <input type="number" value={form.sort_order} onChange={e => handleField('sort_order', parseInt(e.target.value) || 0)} />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.enabled} onChange={e => handleField('enabled', e.target.checked)} />
              <span style={{ fontSize: 14 }}>顯示於前台</span>
            </label>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              💾 {saving ? '儲存中...' : editId ? '更新' : '新增'}
            </button>
            {editId && (
              <button className="btn-secondary" onClick={cancelEdit}>取消</button>
            )}
            <button className="btn-secondary" onClick={startAdd} style={{ marginLeft: 'auto' }}>+ 新增一張</button>
          </div>
        </div>

        {/* List */}
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, color: 'var(--text)' }}>
          目前共 {items.length} 張輪播圖
        </div>

        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
            尚無輪播圖，請點上方「新增」按鈕新增
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {items.map((item, idx) => (
              <div key={item.id} style={{
                display: 'flex', alignItems: 'center', gap: 16,
                background: 'var(--bg-2)', borderRadius: 8, padding: 12,
                border: editId === item.id ? '2px solid var(--primary)' : '1px solid var(--border)',
                opacity: item.enabled ? 1 : 0.5,
              }}>
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.title}
                      style={{ width: 200, height: 112, objectFit: 'cover', borderRadius: 6 }} />
                  ) : (
                    <div style={{ width: 200, height: 112, background: '#ddd', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: 12 }}>
                      尚未上傳圖片
                    </div>
                  )}
                  <div style={{
                    position: 'absolute', bottom: 6, left: 6,
                    background: 'rgba(0,0,0,0.6)', color: '#fff',
                    fontSize: 11, padding: '2px 8px', borderRadius: 4,
                  }}>
                    #{item.sort_order || idx + 1}
                  </div>
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    {item.tag && (
                      <span style={{ fontSize: 11, background: 'var(--border)', color: 'var(--text-muted)', padding: '2px 8px', borderRadius: 10 }}>
                        {item.tag}
                      </span>
                    )}
                    <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>
                      {item.title || '(未填標題)'}
                    </span>
                    {!item.enabled && (
                      <span style={{ fontSize: 11, background: '#ffcdd2', color: '#c62828', padding: '2px 8px', borderRadius: 10 }}>
                        已隱藏
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.description || '（無描述）'}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    連結：{item.link_url} {item.link_text ? `· "${item.link_text}"` : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
                  <button className="btn-secondary" style={{ fontSize: 13, padding: '6px 12px' }}
                    onClick={() => startEdit(item)}>編輯</button>
                  <button className="btn-secondary" style={{ fontSize: 13, padding: '6px 12px' }}
                    onClick={() => toggleEnabled(item)}>
                    {item.enabled ? '隱藏' : '顯示'}
                  </button>
                  <button className="btn-secondary" style={{ fontSize: 13, padding: '6px 12px', color: '#d32f2f' }}
                    onClick={() => handleDelete(item.id)}>刪除</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
