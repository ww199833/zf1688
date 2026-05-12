import { useEffect, useState, useRef } from 'react';
import { api } from '../../api';
import { Link } from 'react-router-dom';

function ImageUploader({ value, onChange }) {
  const [preview, setPreview] = useState(value || '');
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  // 同步外部 value 變化（例如開始編輯時）
  useEffect(() => {
    setPreview(value || '');
  }, [value]);

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await api.uploadImage(file);
      setPreview(url);
      onChange(url);
    } catch (e) {
      alert(e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) upload(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
      upload(file);
    }
  };

  const handleRemove = () => {
    if (!confirm('確定要刪除這張圖片嗎？')) return;
    setPreview('');
    onChange('');
  };

  return (
    <div style={{ marginTop: 8 }}>
      {preview && (
        <div style={{ position: 'relative', display: 'inline-block', marginBottom: 8 }}>
          <img
            src={preview}
            alt="預覽"
            style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)', display: 'block' }}
            onError={e => { e.target.style.display = 'none'; }}
          />
          <button
            type="button"
            onClick={handleRemove}
            title="刪除圖片"
            style={{
              position: 'absolute', top: -8, right: -8,
              width: 22, height: 22, borderRadius: '50%',
              background: '#ef4444', color: '#fff', border: 'none',
              cursor: 'pointer', fontSize: 12, lineHeight: 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            ✕
          </button>
        </div>
      )}

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !uploading && inputRef.current.click()}
        style={{
          border: `2px dashed ${dragging ? 'var(--primary)' : 'var(--border)'}`,
          borderRadius: 8,
          padding: '16px 12px',
          textAlign: 'center',
          cursor: uploading ? 'wait' : 'pointer',
          background: dragging ? 'rgba(0,212,170,0.05)' : 'transparent',
          transition: 'all 0.2s',
          fontSize: 13,
          color: 'var(--text-muted)',
        }}
      >
        {uploading ? (
          <span style={{ color: 'var(--primary)' }}>上傳中...</span>
        ) : preview ? (
          <span style={{ color: 'var(--text-muted)' }}>拖放新圖片或點擊更換</span>
        ) : (
          <>
            <div style={{ fontSize: 20, marginBottom: 4 }}>📷</div>
            <div>拖放圖片至此處，或 <span style={{ color: 'var(--primary)', textDecoration: 'underline' }}>點擊選擇檔案</span></div>
            <div style={{ fontSize: 11, marginTop: 4 }}>支援 JPG / PNG / GIF / WebP</div>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
}

function ImageGallery({ images, onChange, maxCount }) {
  const list = images || [];
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleAdd = async (file) => {
    if (!file) return;
    if (list.length >= maxCount) {
      alert(`最多只能上傳 ${maxCount} 張圖片`);
      return;
    }
    setUploading(true);
    try {
      const { url } = await api.uploadImage(file);
      onChange([...list, url]);
    } catch (e) {
      alert(e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = (index) => {
    const updated = list.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleDrop = (e, index) => {
    e.preventDefault();
  };

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
        {list.map((url, i) => (
          <div key={i} style={{ position: 'relative', width: 80, height: 80 }}>
            <img
              src={url}
              alt={`圖片 ${i + 1}`}
              style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }}
              onError={e => { e.target.src = 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'80\' height=\'80\'/%3E%3C/svg%3E'; }}
            />
            <button
              type="button"
              onClick={() => handleRemove(i)}
              style={{
                position: 'absolute', top: -6, right: -6,
                width: 20, height: 20, borderRadius: '50%',
                background: '#ef4444', color: '#fff', border: 'none',
                cursor: 'pointer', fontSize: 11, lineHeight: 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              ✕
            </button>
            {i === 0 && (
              <span style={{
                position: 'absolute', bottom: 4, left: 4,
                background: 'var(--primary)', color: '#fff',
                fontSize: 9, padding: '1px 4px', borderRadius: 4,
              }}>
                封面
              </span>
            )}
          </div>
        ))}

        {list.length < maxCount && (
          <div
            onClick={() => uploading || inputRef.current.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); const file = e.dataTransfer.files[0]; if (file) handleAdd(file); }}
            style={{
              width: 80, height: 80,
              border: '2px dashed var(--border)',
              borderRadius: 8,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              cursor: uploading ? 'wait' : 'pointer',
              color: 'var(--text-muted)',
              fontSize: 11,
              gap: 2,
              background: 'transparent',
              transition: 'all 0.2s',
            }}
          >
            {uploading ? (
              <span style={{ fontSize: 12, color: 'var(--primary)' }}>上傳中</span>
            ) : (
              <>
                <span style={{ fontSize: 20 }}>+</span>
                <span>{list.length}/{maxCount}</span>
              </>
            )}
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={e => { const file = e.target.files[0]; if (file) handleAdd(file); e.target.value = ''; }}
      />

      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
        已上傳 {list.length} / {maxCount} 張，拖放或點擊新增。第一張為封面圖。
      </div>
    </div>
  );
}

export default function AdminGoods() {
  const [goods, setGoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    name: '', price: '', cate_id: '', content: '',
    image: '', images: [], detail_images: [],
  });
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([api.adminGoods(), api.adminListCategories()])
      .then(([g, c]) => { setGoods(g); setCategories(c); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const parseImages = (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    try { return JSON.parse(val); } catch { return []; }
  };

  const resetForm = () => {
    setForm({ name: '', price: '', cate_id: '', content: '', image: '', images: [], detail_images: [] });
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        images: JSON.stringify(form.images),
        detail_images: JSON.stringify(form.detail_images),
      };
      if (editId) {
        await api.adminUpdateGoods(editId, payload);
        setMsg('商品已更新');
      } else {
        await api.adminAddGoods(payload);
        setMsg('商品已新增');
      }
      resetForm();
      load();
      setTimeout(() => setMsg(''), 2500);
    } catch (err) { alert(err.message); }
  };

  const startEdit = (g) => {
    const imgList = parseImages(g.images);
    const detailList = parseImages(g.detail_images);
    setForm({
      name: g.name,
      price: g.price,
      cate_id: g.cate_id || '',
      content: g.content || '',
      image: g.image || '',
      images: imgList,
      detail_images: detailList,
    });
    setEditId(g.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!confirm('確定刪除此商品？')) return;
    try {
      await api.adminDeleteGoods(id);
      load();
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="page">
      <div className="admin-card">
        <div className="admin-header">
          <h2>商品管理</h2>
          <Link to="/admin" className="btn-back">&#8592; 返回</Link>
        </div>

        {msg && <div className="success-flash">{msg}</div>}

        <form className="goods-form" onSubmit={handleSubmit}>
          <h3>{editId ? '編輯商品' : '新增商品'}</h3>
          <div className="form-row">
            <input placeholder="商品名稱 *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            <input type="number" step="0.01" placeholder="價格 *" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
            <select value={form.cate_id} onChange={e => setForm({ ...form, cate_id: e.target.value })}>
              <option value="">選擇分類</option>
              {categories.map(main => (
                <optgroup key={main.id} label={main.name}>
                  <option value={main.id}>{main.name}（主分類）</option>
                  {(main.children || []).map(sub => (
                    <option key={sub.id} value={sub.id}>　└ {sub.name}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* 舊版封面圖（向下相容） */}
          <div className="form-row">
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                封面圖（舊版，與主圖第一張相同）
              </label>
              <ImageUploader value={form.image} onChange={(url) => setForm({ ...form, image: url })} />
            </div>
          </div>

          {/* 主圖（最多 9 張） */}
          <div className="form-row">
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                商品主圖 <span style={{ fontWeight: 400, color: 'var(--primary)' }}>（最多 9 張，建議比例 1:1）</span>
              </label>
              <ImageGallery
                images={form.images}
                onChange={(imgs) => {
                  const newImages = imgs;
                  setForm(prev => ({ ...prev, images: newImages }));
                }}
                maxCount={9}
              />
            </div>
          </div>

          {/* 詳情圖（最多 20 張） */}
          <div className="form-row">
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                商品詳情圖 <span style={{ fontWeight: 400, color: 'var(--primary)' }}>（最多 20 張）</span>
              </label>
              <ImageGallery
                images={form.detail_images}
                onChange={(imgs) => {
                  const newImages = imgs;
                  setForm(prev => ({ ...prev, detail_images: newImages }));
                }}
                maxCount={20}
              />
            </div>
          </div>

          <div className="form-row">
            <textarea placeholder="商品描述（選填）" value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} rows={2} />
          </div>
          <div className="form-row">
            <button type="submit" className="btn-primary">{editId ? '更新' : '新增'}</button>
            {editId && <button type="button" className="btn-secondary" onClick={resetForm}>取消</button>}
          </div>
        </form>

        <div className="goods-table-wrap">
          <table className="goods-table">
            <thead>
              <tr><th style={{ width: 60 }}>圖片</th><th>ID</th><th>名稱</th><th>價格</th><th>分類</th><th>操作</th></tr>
            </thead>
            <tbody>
              {goods.map(g => {
                const imgList = parseImages(g.images);
                const displayImg = imgList[0] || g.image || `https://picsum.photos/seed/${g.id}/400/400`;
                return (
                  <tr key={g.id} className={editId === g.id ? 'row-editing' : ''}>
                    <td>
                      <img
                        src={displayImg}
                        alt={g.name}
                        style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)' }}
                        onError={e => { e.target.src = `https://picsum.photos/seed/${g.id}/400/400`; }}
                      />
                    </td>
                    <td>{g.id}</td>
                    <td>{g.name}</td>
                    <td>${g.price}</td>
                    <td>{g.category_name || '-'}</td>
                    <td>
                      <button className="btn-edit" onClick={() => startEdit(g)}>編輯</button>
                      <button className="btn-del" onClick={() => handleDelete(g.id)}>刪除</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {goods.length === 0 && !loading && <p className="empty-msg" style={{ padding: 20 }}>沒有商品</p>}
        </div>
      </div>
    </div>
  );
}
