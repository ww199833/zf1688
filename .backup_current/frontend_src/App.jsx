import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { CartProvider } from './CartContext';
import { UserProvider } from './UserContext';
import { I18nProvider } from './i18n/I18nContext';
import Navbar from './components/Navbar';
import OnlineService from './components/OnlineService';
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
import GoodsDetail from './pages/GoodsDetail';
import './App.css';

function AdminRoute({ children }) {
  const { admin, loading } = useAuth();
  if (loading) return <div className="page"><p className="loading">載入中...</p></div>;
  return admin ? children : <Navigate to="/admin/login" />;
}

export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <UserProvider>
          <CartProvider>
            <BrowserRouter>
              <Navbar />
              <main className="main-content">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/goods" element={<Goods />} />
                  <Route path="/goods/:id" element={<GoodsDetail />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/buy" element={<Buy />} />
                  <Route path="/intro" element={<Intro />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/admin/login" element={<AdminLogin />} />
                  <Route path="/admin" element={<AdminRoute><AdminHome /></AdminRoute>} />
                  <Route path="/admin/goods" element={<AdminRoute><AdminGoods /></AdminRoute>} />
                  <Route path="/admin/orders" element={<AdminRoute><AdminOrders /></AdminRoute>} />
                  <Route path="/admin/pages" element={<AdminRoute><AdminPageEditor /></AdminRoute>} />
                  <Route path="/admin/categories" element={<AdminRoute><AdminCategories /></AdminRoute>} />
                  <Route path="/admin/carousel" element={<AdminRoute><AdminCarousel /></AdminRoute>} />
                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </main>
              <footer className="footer-app">
                © 2025 SHOP LIX 中豪易購國際貿易 · All rights reserved.
              </footer>
              <OnlineService />
            </BrowserRouter>
          </CartProvider>
        </UserProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
