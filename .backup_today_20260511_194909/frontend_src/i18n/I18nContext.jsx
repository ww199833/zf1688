import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations, t as translate, languages } from './translations';
import { api } from '../api';

const I18nContext = createContext(null);

const STORAGE_KEY = 'site_lang';

export function I18nProvider({ children }) {
  const [lang, setLang] = useState('zh-TW');
  const [autoDetected, setAutoDetected] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && translations[saved]) {
      setLang(saved);
      return;
    }
    api.detectLang()
      .then(data => {
        if (data.lang && translations[data.lang]) {
          setLang(data.lang);
          setAutoDetected(true);
        }
      })
      .catch(() => {});
  }, []);

  const switchLang = useCallback((newLang) => {
    if (!translations[newLang]) return;
    setLang(newLang);
    setAutoDetected(false);
    localStorage.setItem(STORAGE_KEY, newLang);
  }, []);

  const t = useCallback((key) => {
    return translate(key, lang);
  }, [lang]);

  return (
    <I18nContext.Provider value={{ lang, t, switchLang, autoDetected, languages }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}

export { translations, t as translate };
