import { useEffect } from 'react';
import { useI18n } from './I18nContext';

export default function LangSync() {
  const { lang } = useI18n();

  useEffect(() => {
    document.documentElement.setAttribute('data-lang', lang);
  }, [lang]);

  return null;
}
