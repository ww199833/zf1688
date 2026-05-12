import Navbar from './Navbar';
import HomeTicker from './HomeTicker';
import CategoryNav from './CategoryNav';
import OnlineService from './OnlineService';
import ScrollbarInjector from './ScrollbarInjector';

export default function Layout({ children }) {
  return (
    <>
      <Navbar />
      <HomeTicker />
      <CategoryNav />
      <main className="main-content">
        {children}
      </main>
      <footer className="footer-app">© 2025 SHOP LIX 中豪易購國際貿易 · All rights reserved.</footer>
      <OnlineService />
      <ScrollbarInjector />
    </>
  );
}
