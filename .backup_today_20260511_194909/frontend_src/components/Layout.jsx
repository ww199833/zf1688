import Navbar from './Navbar';
import OnlineService from './OnlineService';
import ScrollbarInjector from './ScrollbarInjector';

export default function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main className="main-content">
        {children}
      </main>
      <footer className="footer-app">© 2025 SHOP LIX 中豪易購國際貿易 · All rights reserved.</footer>
      <OnlineService />
      <ScrollbarInjector />
    </>
  );
}
