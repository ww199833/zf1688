import { createContext, useContext, useState, useEffect } from 'react';
import { languages, t as translate } from './translations';

const I18nContext = createContext(null);

const STORAGE_KEY = 'shop_lix_lang';

function detectLang() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored && languages.find(l => l.code === stored)) return stored;
  const nav = navigator.language || '';
  if (nav.startsWith('ja')) return 'ja';
  if (nav.startsWith('en')) return 'en';
  return 'zh-TW';
}

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(detectLang);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.setAttribute('data-lang', lang);
  }, [lang]);

  const t = (key) => translate(key, lang);

  return (
    <I18nContext.Provider value={{ lang, setLang, t, languages }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
