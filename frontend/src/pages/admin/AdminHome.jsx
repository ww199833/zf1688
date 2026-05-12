import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import { api } from '../../api';

export default function AdminHome() {
  const { logout, admin } = useAuth();
  const navigate = useNavigate();
  const [unreadConsult, setUnreadConsult] = useState(0);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const goToLatest = async () => {
    try {
      const data = await api.adminLatestUpdate();
      const section = data.section;
      if (section === 'goods') {
        navigate('/goods');
      } else if (section === 'categories') {
        navigate('/goods');
      } else if (section === 'sections') {
        navigate('/');
      } else if (section === 'consultation') {
        navigate('/');
      } else {
        navigate('/');
      }
    } catch {
      navigate('/');
    }
  };

  useEffect(() => {
    const poll = async () => {
      try {
        const data = await api.adminConsultationsUnread();
        setUnreadConsult(data.count);
      } catch {}
    };
    poll();
    const timer = setInterval(poll, 10000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="page">
      <div className="admin-card">
        <div className="admin-header">
          <h2>管理中心</h2>
          <div className="admin-header-right">
            <button className="btn-logout" onClick={goToLatest}>返回前台</button>
            <span className="admin-user">{admin?.user}</span>
            <button className="btn-logout" onClick={handleLogout}>登出</button>
          </div>
        </div>
        <div className="admin-menu">
          <Link to="/admin/carousel" className="admin-menu-item">
            <div className="admin-menu-icon">&#127910;</div>
            <div className="admin-menu-text">
              <strong>輪播圖管理</strong>
              <small>新增、編輯、刪除首頁輪播圖片</small>
            </div>
          </Link>
          <Link to="/admin/banner" className="admin-menu-item">
            <div className="admin-menu-icon">&#11088;</div>
            <div className="admin-menu-text">
              <strong>滾動公告</strong>
              <small>設定頂部橫幅的文字內容與樣式</small>
            </div>
          </Link>
          <Link to="/admin/home-ticker" className="admin-menu-item">
            <div className="admin-menu-icon">&#128293;</div>
            <div className="admin-menu-text">
              <strong>首頁橫幅</strong>
              <small>設定類目欄下方的滾動宣傳語</small>
            </div>
          </Link>
          <Link to="/admin/pages" className="admin-menu-item">
            <div className="admin-menu-icon">&#128467;</div>
            <div className="admin-menu-text">
              <strong>前台頁面編輯</strong>
              <small>編輯首頁、關於我們等頁面內容</small>
            </div>
          </Link>
          <Link to="/admin/goods" className="admin-menu-item">
            <div className="admin-menu-icon">&#128188;</div>
            <div className="admin-menu-text">
              <strong>商品管理</strong>
              <small>新增、編輯、刪除商品</small>
            </div>
          </Link>
          <Link to="/admin/featured" className="admin-menu-item">
            <div className="admin-menu-icon">&#9733;</div>
            <div className="admin-menu-text">
              <strong>商品推薦設定</strong>
              <small>設定熱銷、店家推薦、最新上架</small>
            </div>
          </Link>
          <Link to="/admin/featured-labels" className="admin-menu-item">
            <div className="admin-menu-icon">&#127991;</div>
            <div className="admin-menu-text">
              <strong>推薦標籤管理</strong>
              <small>新增、編輯、刪除自訂推薦詞</small>
            </div>
          </Link>
          <Link to="/admin/categories" className="admin-menu-item">
            <div className="admin-menu-icon">&#128193;</div>
            <div className="admin-menu-text">
              <strong>分類管理</strong>
              <small>新增、編輯、刪除分類與子分類</small>
            </div>
          </Link>
          <Link to="/admin/orders" className="admin-menu-item">
            <div className="admin-menu-icon">&#128203;</div>
            <div className="admin-menu-text">
              <strong>訂單管理</strong>
              <small>查看所有客戶訂單</small>
            </div>
          </Link>
          <Link to="/admin/consultations" className="admin-menu-item">
            <div style={{ position: 'relative' }}>
              <div className="admin-menu-icon">&#128172;</div>
              {unreadConsult > 0 && (
                <span style={{
                  position: 'absolute',
                  top: -4,
                  right: -4,
                  background: '#ef4444',
                  color: '#fff',
                  fontSize: 11,
                  fontWeight: 800,
                  minWidth: 18,
                  height: 18,
                  borderRadius: 9,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 4px',
                  border: '2px solid var(--bg)',
                }}>
                  {unreadConsult > 99 ? '99+' : unreadConsult}
                </span>
              )}
            </div>
            <div className="admin-menu-text">
              <strong>客服訊息</strong>
              <small>回覆客戶諮詢</small>
            </div>
          </Link>
          <Link to="/admin/social-links" className="admin-menu-item">
            <div className="admin-menu-icon">&#128243;</div>
            <div className="admin-menu-text">
              <strong>社群連結設定</strong>
              <small>LINE / WhatsApp / Facebook / Instagram</small>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
