import { useEffect, useState } from 'react';
import { api } from '../../api';
import { Link } from 'react-router-dom';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const STATUS_MAP = {
    pending: { label: '待處理', cls: 'status-pending' },
    confirmed: { label: '已確認', cls: 'status-confirmed' },
    shipped: { label: '已出貨', cls: 'status-shipped' },
    completed: { label: '已完成', cls: 'status-completed' },
    cancelled: { label: '已取消', cls: 'status-cancelled' },
  };

  return (
    <div className="page">
      <div className="admin-card">
        <div className="admin-header">
          <h2>訂單管理</h2>
          <Link to="/admin" className="btn-back">← 返回</Link>
        </div>

        {loading ? (
          <p className="loading">載入中...</p>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>目前沒有訂單</h3>
            <p>客戶訂單將會顯示在這裡</p>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(o => (
              <div key={o.id} className="order-card">
                <div className="order-card-header">
                  <span>訂單 #{o.id}</span>
                  <span className="order-date">{o.created_at?.slice(0, 16)}</span>
                  <span className={`order-status ${STATUS_MAP[o.status]?.cls || ''}`}>
                    {STATUS_MAP[o.status]?.label || o.status}
                  </span>
                </div>
                <div className="order-card-body">
                  <div className="order-field"><strong>姓名：</strong>{o.name}</div>
                  <div className="order-field"><strong>電話：</strong>{o.phone}</div>
                  <div className="order-field"><strong>商品：</strong>{o.goods} x{o.num}</div>
                  <div className="order-field"><strong>地址：</strong>{o.address}</div>
                  {o.remark && <div className="order-field remark"><strong>備註：</strong>{o.remark}</div>}
                </div>
                <div className="order-card-actions">
                  {Object.entries(STATUS_MAP).map(([s, info]) => (
                    <button
                      key={s}
                      className={`btn-status ${o.status === s ? 'active' : ''}`}
                      onClick={() => updateStatus(o.id, s)}
                      style={o.status === s ? {
                        background: s === 'pending' ? '#fff3e0' : s === 'confirmed' ? '#e3f2fd' : s === 'shipped' ? '#e8f5e9' : s === 'completed' ? '#f3e5f5' : '#ffebee',
                        color: s === 'pending' ? '#f57c00' : s === 'confirmed' ? '#1565c0' : s === 'shipped' ? '#388e3c' : s === 'completed' ? '#7b1fa2' : '#d32f2f',
                        border: 'none'
                      } : {}}
                    >
                      {info.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
