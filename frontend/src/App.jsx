import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { UserProvider } from './UserContext';
import { CartProvider } from './CartContext';
import { ViewModeProvider } from './ViewModeContext';
import { I18nProvider } from './i18n/I18nContext';
import LangSync from './i18n/LangSync';
import Layout from './components/Layout';
import Home from './pages/Home';
import Goods from './pages/Goods';
import Cart from './pages/Cart';
import Buy from './pages/Buy';
import Intro from './pages/Intro';
import About from './pages/About';
import Contact from './pages/Contact';
import Terms from './pages/Terms';
import ReturnPolicy from './pages/ReturnPolicy';
import Help from './pages/Help';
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
import AdminSocialLinks from './pages/admin/AdminSocialLinks';
import AdminFeaturedProducts from './pages/admin/AdminFeaturedProducts';
import AdminFeaturedLabels from './pages/admin/AdminFeaturedLabels';
import AdminConsultations from './pages/admin/AdminConsultations';
import GoodsDetail from './pages/GoodsDetail';
import MobileToggle from './components/MobileToggle';
import SeoHead from './components/SeoHead';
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
            <ViewModeProvider>
              <BrowserRouter>
                <LangSync />
                <MobileToggle />
                <Routes>
                  <Route path="/" element={<><Layout><Home /></Layout><SeoHead /></>} />
                  <Route path="/goods" element={<><Layout><Goods /></Layout><SeoHead /></>} />
                  <Route path="/goods/:id" element={<><Layout><GoodsDetail /></Layout><SeoHead /></>} />
                  <Route path="/cart" element={<><Layout><Cart /></Layout><SeoHead /></>} />
                  <Route path="/buy" element={<><Layout><Buy /></Layout><SeoHead /></>} />
                  <Route path="/intro" element={<><Layout><Intro /></Layout><SeoHead /></>} />
                  <Route path="/about" element={<><Layout><About /></Layout><SeoHead /></>} />
                  <Route path="/contact" element={<><Layout><Contact /></Layout><SeoHead /></>} />
                  <Route path="/terms" element={<><Layout><Terms /></Layout><SeoHead /></>} />
                  <Route path="/return-policy" element={<><Layout><ReturnPolicy /></Layout><SeoHead /></>} />
                  <Route path="/help" element={<><Layout><Help /></Layout><SeoHead /></>} />
                  <Route path="/login" element={<><Login /><SeoHead /></>} />
                  <Route path="/register" element={<><Register /><SeoHead /></>} />
                  <Route path="/admin/login" element={<AdminLogin />} />
                  <Route path="/admin" element={<AdminRoute><AdminHome /></AdminRoute>} />
                  <Route path="/admin/goods" element={<AdminRoute><AdminGoods /></AdminRoute>} />
                  <Route path="/admin/orders" element={<AdminRoute><AdminOrders /></AdminRoute>} />
                  <Route path="/admin/pages" element={<AdminRoute><AdminPageEditor /></AdminRoute>} />
                  <Route path="/admin/categories" element={<AdminRoute><AdminCategories /></AdminRoute>} />
                  <Route path="/admin/carousel" element={<AdminRoute><AdminCarousel /></AdminRoute>} />
                  <Route path="/admin/banner" element={<AdminRoute><AdminBanner /></AdminRoute>} />
                  <Route path="/admin/home-ticker" element={<AdminRoute><AdminHomeTicker /></AdminRoute>} />
                  <Route path="/admin/featured" element={<AdminRoute><AdminFeaturedProducts /></AdminRoute>} />
                  <Route path="/admin/featured-labels" element={<AdminRoute><AdminFeaturedLabels /></AdminRoute>} />
                  <Route path="/admin/social-links" element={<AdminRoute><AdminSocialLinks /></AdminRoute>} />
                  <Route path="/admin/consultations" element={<AdminRoute><AdminConsultations /></AdminRoute>} />
                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </BrowserRouter>
            </ViewModeProvider>
          </CartProvider>
        </UserProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
