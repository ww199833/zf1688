import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';

const PRESET_COLORS = [
  '#e53e3e', '#f59e0b', '#16a34a', '#3b82f6',
  '#7c3aed', '#ec4899', '#0ea5e9', '#64748b',
];

export default function AdminFeaturedLabels() {
  const [labels, setLabels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [msg, setMsg] = useState('');

  const [form, setForm] = useState({
    name: '',
    slug: '',
    color: '#7c3aed',
    sort_order: 99,
  });

  const load = async () => {
    try {
      const data = await api.adminListFeaturedLabels();
      setLabels(data);
    } catch {
      setMsg('讀取失敗');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm({ name: '', slug: '', color: '#7c3aed', sort_order: 99 });
    setShowForm(true);
  };

  const openEdit = (label) => {
    setEditingId(label.id);
    setForm({ name: label.name, slug: label.slug, color: label.color, sort_order: label.sort_order });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) {
      setMsg('名稱與代碼皆為必填');
      return;
    }
    setSaving(true);
    setMsg('');
    try {
      if (editingId) {
        await api.adminUpdateFeaturedLabel(editingId, form);
        setMsg('更新成功');
      } else {
        await api.adminCreateFeaturedLabel(form);
        setMsg('新增成功');
      }
      setShowForm(false);
      setEditingId(null);
      load();
    } catch (err) {
      setMsg(err.message || '儲存失敗');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`確定刪除「${name}」？\n使用此標籤的商品將被移除推薦。`)) return;
    setDeleting(id);
    try {
      await api.adminDeleteFeaturedLabel(id);
      setMsg('刪除成功');
      load();
    } catch {
      setMsg('刪除失敗');
    } finally {
      setDeleting(null);
    }
  };

  const handleNameInput = (e) => {
    const val = e.target.value;
    setForm(f => ({ ...f, name: val }));
  };

  return (
    <div className="page">
      <div className="admin-card">
        <div className="admin-header">
          <h2>推薦標籤管理</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to="/admin/featured" className="btn-secondary">← 商品推薦設定</Link>
            <button className="btn-primary" onClick={openAdd}>+ 新增標籤</button>
          </div>
        </div>

        {msg && (
          <div style={{
            padding: '10px 16px',
            background: msg.includes('失敗') ? '#FEE2E2' : '#D1FAE5',
            color: msg.includes('失敗') ? '#EF4444' : '#16A34A',
            borderRadius: 8,
            marginBottom: 16,
            fontWeight: 600,
            fontSize: 14,
          }}>
            {msg}
            <button onClick={() => setMsg('')} style={{ marginLeft: 12, background: 'none', border: 'none', cursor: 'pointer', fontWeight: 800 }}>×</button>
          </div>
        )}

        {showForm && (
          <div style={{
            background: '#f8fafc',
            border: '2px solid var(--primary)',
            borderRadius: 12,
            padding: 24,
            marginBottom: 24,
          }}>
            <h3 style={{ margin: '0 0 16px', color: 'var(--primary)' }}>
              {editingId ? '編輯標籤' : '新增標籤'}
            </h3>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-muted)' }}>顯示名稱 *</span>
                  <input
                    value={form.name}
                    onChange={handleNameInput}
                    placeholder="例如：熱銷商品"
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: '1.5px solid var(--border)',
                      fontSize: 15,
                      fontWeight: 600,
                      outline: 'none',
                    }}
                    required
                  />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-muted)' }}>代碼（英文） *</span>
                  <input
                    value={form.slug}
                    onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                    placeholder="例如：hot-sale"
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: '1.5px solid var(--border)',
                      fontSize: 15,
                      outline: 'none',
                    }}
                    required
                  />
                  <small style={{ color: 'var(--text-muted)', fontSize: 11 }}>代碼用於商品綁定，不可重複</small>
                </label>
              </div>

              <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-muted)' }}>標籤顏色</span>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 8,
                      background: form.color,
                      border: '2px solid rgba(0,0,0,0.1)',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }} title="點擊選擇顏色">
                      <input
                        type="color"
                        value={form.color}
                        onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                        style={{ opacity: 0, position: 'absolute', width: 0, height: 0 }}
                      />
                    </div>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{form.color}</span>
                  </div>
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-muted)' }}>排序（數字越小越前面）</span>
                  <input
                    type="number"
                    min="0"
                    value={form.sort_order}
                    onChange={e => setForm(f => ({ ...f, sort_order: parseInt(e.target.value) || 0 }))}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: '1.5px solid var(--border)',
                      fontSize: 15,
                      width: 80,
                      outline: 'none',
                    }}
                  />
                </label>

                <div style={{
                  padding: '8px 16px',
                  borderRadius: 20,
                  background: form.color,
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: 14,
                  letterSpacing: 2,
                  marginTop: 22,
                  textShadow: '0 1px 2px rgba(0,0,0,0.2)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                }}>
                  {form.name || '預覽'}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? '儲存中…' : '儲存'}
                </button>
                <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setEditingId(null); setMsg(''); }}>
                  取消
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>載入中…</div>
        ) : labels.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            尚無推薦標籤，點擊右上角新增
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border)' }}>
                {['排序', '預覽', '名稱', '代碼', '顏色', '操作'].map(h => (
                  <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 13, color: 'var(--text-muted)', fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {labels.map(label => (
                <tr key={label.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px', color: 'var(--text-muted)', fontSize: 13 }}>{label.sort_order}</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '4px 14px',
                      borderRadius: 20,
                      background: label.color,
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: 13,
                      letterSpacing: 1,
                      textShadow: '0 1px 2px rgba(0,0,0,0.2)',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                    }}>
                      {label.name}
                    </span>
                  </td>
                  <td style={{ padding: '12px', fontWeight: 700, fontSize: 15 }}>{label.name}</td>
                  <td style={{ padding: '12px', fontFamily: 'monospace', fontSize: 13, color: 'var(--text-muted)' }}>{label.slug}</td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                      <div style={{ width: 20, height: 20, borderRadius: 4, background: label.color }} />
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{label.color}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => openEdit(label)}
                        style={{
                          padding: '5px 14px',
                          borderRadius: 8,
                          background: 'var(--primary)',
                          color: '#fff',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: 13,
                          fontWeight: 700,
                        }}
                      >
                        編輯
                      </button>
                      <button
                        onClick={() => handleDelete(label.id, label.name)}
                        disabled={deleting === label.id}
                        style={{
                          padding: '5px 14px',
                          borderRadius: 8,
                          background: '#FEE2E2',
                          color: '#EF4444',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: 13,
                          fontWeight: 700,
                          opacity: deleting === label.id ? 0.5 : 1,
                        }}
                      >
                        {deleting === label.id ? '刪除中…' : '刪除'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
