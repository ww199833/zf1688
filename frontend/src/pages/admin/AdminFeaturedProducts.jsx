import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';

export default function AdminFeaturedProducts() {
  const [goods, setGoods] = useState([]);
  const [labels, setLabels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState({});
  const [filter, setFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.all([api.adminGoods(), api.adminListFeaturedLabels()])
      .then(([goodsData, labelsData]) => {
        setGoods(goodsData);
        setLabels(labelsData);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (id, value) => {
    setDirty(prev => ({ ...prev, [id]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    if (Object.keys(dirty).length === 0) return;
    setSaving(true);
    try {
      const updates = Object.entries(dirty).map(([id, featured]) => ({ id: Number(id), featured }));
      await api.adminBatchFeaturedGoods(updates);
      setGoods(prev => prev.map(g => ({ ...g, featured: dirty[g.id] !== undefined ? dirty[g.id] : g.featured })));
      setDirty({});
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      alert('儲存失敗：' + e.message);
    } finally {
      setSaving(false);
    }
  };

  const getValue = (g) => dirty[g.id] !== undefined ? dirty[g.id] : (g.featured || '');
  const getLabel = (slug) => labels.find(l => l.slug === slug);

  const filtered = goods.filter(g => {
    const matchText = !filter || g.name.includes(filter) || (g.category_name || '').includes(filter);
    const matchType = !typeFilter || getValue(g) === typeFilter;
    return matchText && matchType;
  });

  return (
    <div className="page">
      <div className="admin-card">
        <div className="admin-header">
          <h2>商品推薦設定</h2>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <Link to="/admin/featured-labels" style={{
              fontSize: 13,
              color: 'var(--primary)',
              textDecoration: 'none',
              fontWeight: 600,
              border: '1px solid var(--primary)',
              padding: '6px 14px',
              borderRadius: 8,
            }}>
              ＋ 推薦標籤管理
            </Link>
            <Link to="/admin/goods" style={{ fontSize: 13, color: 'var(--primary)', textDecoration: 'none' }}>
              ← 返回商品管理
            </Link>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 24, flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="搜尋商品名稱或分類..."
            value={filter}
            onChange={e => setFilter(e.target.value)}
            style={{
              border: '1px solid var(--border)',
              borderRadius: 8,
              padding: '8px 14px',
              fontSize: 13,
              width: 240,
              outline: 'none',
            }}
          />
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            style={{
              border: '1px solid var(--border)',
              borderRadius: 8,
              padding: '8px 14px',
              fontSize: 13,
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="">全部狀態</option>
            <option value="">無標記</option>
            {labels.map(l => (
              <option key={l.slug} value={l.slug}>{l.name}</option>
            ))}
          </select>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, alignItems: 'center' }}>
            {Object.keys(dirty).length > 0 && (
              <span style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>
                已修改 {Object.keys(dirty).length} 項
              </span>
            )}
            {saved && (
              <span style={{ fontSize: 12, color: '#10B981', fontWeight: 600 }}>✓ 儲存成功</span>
            )}
            <button
              onClick={handleSave}
              disabled={saving || Object.keys(dirty).length === 0}
              style={{
                background: saving || Object.keys(dirty).length === 0 ? '#ccc' : 'var(--primary)',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                padding: '8px 20px',
                fontSize: 13,
                fontWeight: 600,
                cursor: saving || Object.keys(dirty).length === 0 ? 'not-allowed' : 'pointer',
                transition: 'background 0.2s',
              }}
            >
              {saving ? '儲存中...' : '儲存變更'}
            </button>
          </div>
        </div>

        {/* Summary stats */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
          {labels.map(l => {
            const count = goods.filter(g => (g.featured || '') === l.slug).length;
            return (
              <div key={l.slug} style={{
                background: l.color + '22',
                color: l.color,
                borderRadius: 8,
                padding: '8px 14px',
                fontSize: 12,
                fontWeight: 700,
                display: 'flex',
                gap: 8,
                alignItems: 'center',
                border: `1px solid ${l.color}44`,
              }}>
                <span>{l.name}</span>
                <span style={{ background: l.color, color: '#fff', borderRadius: 10, padding: '1px 7px', fontSize: 11 }}>
                  {count}
                </span>
              </div>
            );
          })}
          <div style={{
            background: 'var(--bg-3)',
            color: 'var(--text-muted)',
            borderRadius: 8,
            padding: '8px 14px',
            fontSize: 12,
            fontWeight: 700,
            display: 'flex',
            gap: 8,
            alignItems: 'center',
          }}>
            <span>無標記</span>
            <span style={{ background: 'var(--border)', color: 'var(--text)', borderRadius: 10, padding: '1px 7px', fontSize: 11 }}>
              {goods.filter(g => !(g.featured || '')).length}
            </span>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>載入中...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--bg-3)', borderBottom: '2px solid var(--border)' }}>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>商品圖</th>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)' }}>商品名稱</th>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)' }}>分類</th>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)' }}>價格</th>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)' }}>目前狀態</th>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)' }}>設定推薦</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
                      沒有找到商品
                    </td>
                  </tr>
                ) : filtered.map((g) => {
                  const current = getValue(g);
                  const label = getLabel(current);
                  const isDirty = dirty[g.id] !== undefined;
                  return (
                    <tr key={g.id} style={{ borderBottom: '1px solid var(--border)', background: isDirty ? 'rgba(123,47,255,0.03)' : 'transparent' }}>
                      <td style={{ padding: '10px 12px' }}>
                        <img
                          src={g.image || `https://picsum.photos/seed/${g.id}/80/80`}
                          alt={g.name}
                          style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)', display: 'block' }}
                          onError={e => { e.target.style.display = 'none'; }}
                        />
                      </td>
                      <td style={{ padding: '10px 12px', maxWidth: 200 }}>
                        <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.name}</div>
                      </td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{g.category_name || '-'}</td>
                      <td style={{ padding: '10px 12px', fontWeight: 600, whiteSpace: 'nowrap' }}>${g.price?.toLocaleString()}</td>
                      <td style={{ padding: '10px 12px' }}>
                        {label ? (
                          <span style={{
                            background: label.color + '22',
                            color: label.color,
                            borderRadius: 4,
                            padding: '2px 8px',
                            fontSize: 12,
                            fontWeight: 700,
                            whiteSpace: 'nowrap',
                            border: `1px solid ${label.color}44`,
                          }}>
                            {label.name}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>無</span>
                        )}
                      </td>
                      <td style={{ padding: '10px 12px' }}>
                        <select
                          value={current}
                          onChange={e => handleChange(g.id, e.target.value)}
                          style={{
                            border: `1px solid ${isDirty ? 'var(--primary)' : 'var(--border)'}`,
                            borderRadius: 6,
                            padding: '5px 10px',
                            fontSize: 13,
                            cursor: 'pointer',
                            outline: 'none',
                            background: isDirty ? 'rgba(123,47,255,0.06)' : 'white',
                            minWidth: 130,
                          }}
                        >
                          <option value="">無</option>
                          {labels.map(l => (
                            <option key={l.slug} value={l.slug}>{l.name}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
