import Navbar from './Navbar';
import OnlineService from './OnlineService';
import ScrollbarInjector from './ScrollbarInjector';
import { useI18n } from '../i18n/I18nContext';

function Footer() {
  const { t } = useI18n();
  return (
    <footer className="footer-app">
      © 2025 SHOP LIX {t('footer_copy')} · All rights reserved.
    </footer>
  );
}

export default function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main className="main-content">
        {children}
      </main>
      <Footer />
      <OnlineService />
      <ScrollbarInjector />
    </>
  );
}
