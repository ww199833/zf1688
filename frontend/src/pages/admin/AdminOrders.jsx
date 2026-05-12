import { useEffect, useState } from 'react';
import { api } from '../../api';
import { Link } from 'react-router-dom';

const DELIVERY_MAP = {
  hct: { label: '黑貓宅急便', icon: '🚚' },
  xinzhu: { label: '新竹物流', icon: '📦' },
  '711': { label: '7-11 超商取貨', icon: '🏪' },
  family: { label: '全家超商取貨', icon: '🏪' },
};

const STATUS_MAP = {
  pending: { label: '待處理', bg: '#fff3e0', color: '#f57c00' },
  confirmed: { label: '已確認', bg: '#e3f2fd', color: '#1565c0' },
  shipped: { label: '已出貨', bg: '#e8f5e9', color: '#388e3c' },
  completed: { label: '已完成', bg: '#f3e5f5', color: '#7b1fa2' },
  cancelled: { label: '已取消', bg: '#ffebee', color: '#d32f2f' },
};

function parseAddress(address = '') {
  if (!address) return { type: 'home', display: address };
  if (address.startsWith('711:')) {
    const [, rest] = address.split(':');
    const [storeName, ...restAddr] = rest.split('|');
    return { type: '711', storeName, display: restAddr.join('|') };
  }
  if (address.startsWith('family:')) {
    const [, rest] = address.split(':');
    const [storeName, ...restAddr] = rest.split('|');
    return { type: 'family', storeName, display: restAddr.join('|') };
  }
  return { type: 'home', display: address };
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = () => {
    setLoading(true);
    api.adminOrders().then(setOrders).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.adminUpdateOrder(id, { status });
      load();
    } catch (err) { alert(err.message); }
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  return (
    <div className="page">
      <div className="admin-card">
        <div className="admin-header">
          <h2>訂單管理</h2>
          <Link to="/admin" className="btn-back">← 返回</Link>
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {[['all', '全部', orders.length], ...Object.entries(STATUS_MAP).map(([k, v]) => [k, v.label, orders.filter(o => o.status === k).length])].map(([k, label, count]) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              style={{
                padding: '6px 14px',
                borderRadius: 20,
                border: '1px solid',
                borderColor: filter === k ? 'var(--primary)' : 'var(--border)',
                background: filter === k ? 'var(--primary-light)' : 'transparent',
                color: filter === k ? 'var(--primary)' : 'var(--text-muted)',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {label}（{count}）
            </button>
          ))}
        </div>

        {loading ? (
          <p className="loading">載入中...</p>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>目前沒有訂單</h3>
            <p>客戶訂單將會顯示在這裡</p>
          </div>
        ) : (
          <div className="orders-list">
            {filtered.map(o => {
              const delivery = DELIVERY_MAP[o.delivery] || { label: o.delivery || '黑貓宅急便', icon: '🚚' };
              const addrInfo = parseAddress(o.address);
              const statusInfo = STATUS_MAP[o.status] || STATUS_MAP.pending;

              return (
                <div key={o.id} className="order-card">
                  <div className="order-card-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 800 }}>訂單 #{o.id}</span>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: 12,
                        fontSize: 11,
                        fontWeight: 700,
                        background: delivery.bg || 'var(--bg-2)',
                        color: delivery.color || 'var(--text-muted)',
                      }}>
                        {delivery.icon} {delivery.label}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span className="order-date">{o.created_at?.slice(0, 16)}</span>
                      <span
                        className="order-status"
                        style={{ background: statusInfo.bg, color: statusInfo.color }}
                      >
                        {statusInfo.label}
                      </span>
                    </div>
                  </div>

                  <div className="order-card-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
                    <div className="order-field">
                      <strong>姓名：</strong>{o.name}
                    </div>
                    <div className="order-field">
                      <strong>電話：</strong>{o.phone}
                    </div>
                    {o.email && (
                      <div className="order-field">
                        <strong>Email：</strong>{o.email}
                      </div>
                    )}
                    <div className="order-field">
                      <strong>商品：</strong>{o.goods} x{o.num}
                    </div>

                    {/* 地址欄位（根據配送方式不同顯示） */}
                    {(addrInfo.type === '711' || addrInfo.type === 'family') ? (
                      <>
                        <div className="order-field">
                          <strong>超商：</strong>{addrInfo.storeName}
                        </div>
                        <div className="order-field">
                          <strong>門市地址：</strong>{addrInfo.display}
                        </div>
                      </>
                    ) : (
                      <div className="order-field" style={{ gridColumn: '1 / -1' }}>
                        <strong>收件地址：</strong>{o.address}
                      </div>
                    )}

                    {o.remark && (
                      <div className="order-field remark" style={{ gridColumn: '1 / -1' }}>
                        <strong>備註：</strong>{o.remark}
                      </div>
                    )}
                  </div>

                  <div className="order-card-actions">
                    {Object.entries(STATUS_MAP).map(([s, info]) => (
                      <button
                        key={s}
                        className={`btn-status ${o.status === s ? 'active' : ''}`}
                        onClick={() => updateStatus(o.id, s)}
                        style={o.status === s ? {
                          background: info.bg,
                          color: info.color,
                          border: 'none',
                        } : {}}
                      >
                        {info.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
