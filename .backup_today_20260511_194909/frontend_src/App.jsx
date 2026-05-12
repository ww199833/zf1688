import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { UserProvider } from './UserContext';
import { CartProvider } from './CartContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Goods from './pages/Goods';
import Cart from './pages/Cart';
import Buy from './pages/Buy';
import Intro from './pages/Intro';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './pages/admin/AdminLogin';
import AdminHome from './pages/admin/AdminHome';
import AdminGoods from './pages/admin/AdminGoods';
import AdminOrders from './pages/admin/AdminOrders';
import AdminPageEditor from './pages/admin/AdminPageEditor';
import AdminCategories from './pages/admin/AdminCategories';
import AdminCarousel from './pages/admin/AdminCarousel';
import AdminBanner from './pages/admin/AdminBanner';
import AdminHomeTicker from './pages/admin/AdminHomeTicker';
import GoodsDetail from './pages/GoodsDetail';
import './App.css';

function AdminRoute({ children }) {
  const { admin, loading } = useAuth();
  if (loading) return <div className="page"><p className="loading">載入中...</p></div>;
  return admin ? children : <Navigate to="/admin/login" />;
}

export default function App() {
  return (
    <AuthProvider>
      <UserProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Layout><Home /></Layout>} />
              <Route path="/goods" element={<Layout><Goods /></Layout>} />
              <Route path="/goods/:id" element={<Layout><GoodsDetail /></Layout>} />
              <Route path="/cart" element={<Layout><Cart /></Layout>} />
              <Route path="/buy" element={<Layout><Buy /></Layout>} />
              <Route path="/intro" element={<Layout><Intro /></Layout>} />
              <Route path="/about" element={<Layout><About /></Layout>} />
              <Route path="/contact" element={<Layout><Contact /></Layout>} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminRoute><AdminHome /></AdminRoute>} />
              <Route path="/admin/goods" element={<AdminRoute><AdminGoods /></AdminRoute>} />
              <Route path="/admin/orders" element={<AdminRoute><AdminOrders /></AdminRoute>} />
              <Route path="/admin/pages" element={<AdminRoute><AdminPageEditor /></AdminRoute>} />
              <Route path="/admin/categories" element={<AdminRoute><AdminCategories /></AdminRoute>} />
              <Route path="/admin/carousel" element={<AdminRoute><AdminCarousel /></AdminRoute>} />
              <Route path="/admin/banner" element={<AdminRoute><AdminBanner /></AdminRoute>} />
              <Route path="/admin/home-ticker" element={<AdminRoute><AdminHomeTicker /></AdminRoute>} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </UserProvider>
    </AuthProvider>
  );
}
