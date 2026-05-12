i000mport { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';

export default function AdminHome() {
  const { logout, admin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="page">
      <div className="admin-card">
        <div className="admin-header">
          <h2>管理中心</h2>
          <div className="admin-header-right">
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
        </div>
      </div>
    </div>
  );
}
