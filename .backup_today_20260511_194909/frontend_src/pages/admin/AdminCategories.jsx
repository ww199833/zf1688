import { useEffect, useState } from 'react';
import { api } from '../../api';
import { Link } from 'react-router-dom';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editParentId, setEditParentId] = useState(null);
  const [newName, setNewName] = useState('');
  const [newParentId, setNewParentId] = useState(null);
  const [msg, setMsg] = useState('');
  const [addingTo, setAddingTo] = useState(null); // parent id or 'root'

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.adminListCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const showMsg = (text) => { setMsg(text); setTimeout(() => setMsg(''), 2500); };

  const startEdit = (cat, parentId = null) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditParentId(parentId);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName('');
    setEditParentId(null);
  };

  const handleEdit = async (id) => {
    if (!editName.trim()) return;
    try {
      await api.adminUpdateCategory(id, { name: editName.trim(), parent_id: editParentId });
      cancelEdit();
      load();
      showMsg('分類已更新');
    } catch (e) { alert(e.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('確定刪除此分類？子分類會移至最上層，商品將取消分類。')) return;
    try {
      await api.adminDeleteCategory(id);
      load();
      showMsg('分類已刪除');
    } catch (e) { alert(e.message); }
  };

  const handleAdd = async (parentId = null) => {
    const name = newName.trim();
    if (!name) return;
    try {
      await api.adminAddCategory({ name, parent_id: parentId });
      setNewName('');
      setAddingTo(null);
      load();
      showMsg('分類已新增');
    } catch (e) { alert(e.message); }
  };

  const renderCategory = (cat, depth = 0, parentId = null) => {
    const isEditing = editingId === cat.id;
    return (
      <div key={cat.id}>
        <div className="cat-row" style={{ paddingLeft: depth * 24 + 16 }}>
          {depth > 0 && <span className="cat-connector">└</span>}
          {isEditing ? (
            <div className="cat-edit-inline">
              <select
                value={editParentId ?? ''}
                onChange={e => setEditParentId(e.target.value === '' ? null : Number(e.target.value))}
                style={{ width: 140, marginRight: 8 }}
              >
                <option value="">主分類</option>
                {flattenCats().filter(c => c.id !== cat.id).map(c => (
                  <option key={c.id} value={c.id}>{'　'.repeat(c.depth)}{c.name}</option>
                ))}
              </select>
              <input
                value={editName}
                onChange={e => setEditName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleEdit(cat.id)}
                style={{ flex: 1, maxWidth: 200 }}
                autoFocus
              />
              <button className="btn-primary" style={{ padding: '6px 14px', fontSize: 13 }} onClick={() => handleEdit(cat.id)}>儲存</button>
              <button className="btn-secondary" style={{ padding: '6px 14px', fontSize: 13, marginLeft: 6 }} onClick={cancelEdit}>取消</button>
            </div>
          ) : (
            <>
              <span className="cat-name">{cat.name}</span>
              <div className="cat-actions">
                <button className="btn-edit" onClick={() => startEdit(cat, parentId)}>編輯</button>
                <button className="btn-del" onClick={() => handleDelete(cat.id)}>刪除</button>
                <button className="btn-add-sub" onClick={() => { setAddingTo(cat.id); setNewName(''); }}>+ 子分類</button>
              </div>
            </>
          )}
        </div>
        {/* Add sub-category inline */}
        {addingTo === cat.id && (
          <div className="cat-add-inline" style={{ paddingLeft: (depth + 1) * 24 + 16 }}>
            <span className="cat-connector">└</span>
            <input
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder={`新增「${cat.name}」的子分類`}
              onKeyDown={e => { if (e.key === 'Enter') handleAdd(cat.id); if (e.key === 'Escape') setAddingTo(null); }}
              autoFocus
              style={{ maxWidth: 240 }}
            />
            <button className="btn-primary" style={{ padding: '6px 14px', fontSize: 13, marginLeft: 6 }} onClick={() => handleAdd(cat.id)}>新增</button>
            <button className="btn-secondary" style={{ padding: '6px 14px', fontSize: 13, marginLeft: 4 }} onClick={() => setAddingTo(null)}>取消</button>
          </div>
        )}
        {cat.children && cat.children.map(child => renderCategory(child, depth + 1, cat.id))}
      </div>
    );
  };

  const flattenCats = (cats = categories, depth = 0, result = []) => {
    for (const cat of cats) {
      result.push({ ...cat, depth });
      if (cat.children) flattenCats(cat.children, depth + 1, result);
    }
    return result;
  };

  return (
    <div className="page">
      <div className="admin-card">
        <div className="admin-header">
          <h2>分類管理</h2>
          <Link to="/admin" className="btn-back">&#8592; 返回</Link>
        </div>

        {msg && <div className="success-flash">{msg}</div>}

        {/* Add root category */}
        <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontWeight: 600, width: 80 }}>新增主分類</span>
          <input
            value={addingTo === 'root' ? newName : ''}
            onChange={e => { setAddingTo('root'); setNewName(e.target.value); }}
            placeholder="分類名稱"
            onKeyDown={e => { if (e.key === 'Enter') handleAdd(null); if (e.key === 'Escape') { setAddingTo(null); setNewName(''); } }}
            style={{ maxWidth: 240 }}
          />
          <button className="btn-primary" style={{ padding: '6px 16px', fontSize: 13 }} onClick={() => handleAdd(null)}>新增</button>
        </div>

        <div className="cat-list">
          {loading ? (
            <p style={{ padding: 24, color: 'var(--text-muted)' }}>載入中...</p>
          ) : categories.length === 0 ? (
            <p style={{ padding: 24, color: 'var(--text-muted)' }}>尚無分類，請新增。</p>
          ) : (
            categories.map(cat => renderCategory(cat))
          )}
        </div>
      </div>
    </div>
  );
}
