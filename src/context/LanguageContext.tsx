'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { LanguageCode, LANGUAGES, translations } from '@/services/translations';

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, fallback?: string) => string;
  dir: 'ltr' | 'rtl';
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'EN',
  setLanguage: () => {},
  t: (key: string, fallback?: string) => fallback || key,
  dir: 'ltr',
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Always start with 'EN' — this makes SSR and client first-render identical,
  // eliminating all hydration mismatches caused by localStorage reads.
  const [language, setLanguageState] = useState<LanguageCode>('EN');
  // `mounted` gates localStorage reads: until after hydration, t() always uses EN.
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const handleLangUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<LanguageCode>;
      if (customEvent.detail && translations[customEvent.detail]) {
        setLanguageState(customEvent.detail);
      }
    };

    window.addEventListener('veri-lang-updated', handleLangUpdate);
    return () => window.removeEventListener('veri-lang-updated', handleLangUpdate);
  }, []);

  // Sync initial language preference from localStorage once mounted
  const [syncedStorage, setSyncedStorage] = useState(false);
  if (mounted && !syncedStorage) {
    setSyncedStorage(true);
    try {
      const saved = localStorage.getItem('veri_lang') as LanguageCode;
      if (saved && translations[saved]) {
        setLanguageState(saved);
      }
    } catch {}
  }

  const setLanguage = (lang: LanguageCode) => {
    if (!translations[lang]) return;
    setLanguageState(lang);
    try {
      localStorage.setItem('veri_lang', lang);
    } catch {}
    window.dispatchEvent(new CustomEvent('veri-lang-updated', { detail: lang }));
  };

  const currentOption = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];
  const dir = currentOption.dir;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dir = dir;
      document.documentElement.lang = language.toLowerCase();
    }
  }, [dir, language]);

  // During SSR and the initial hydration render, always resolve translations
  // using EN so text content matches exactly. After mount, use the real language.
  const t = (key: string, fallback?: string): string => {
    const activeLang = mounted ? language : 'EN';
    const langDict = translations[activeLang] || translations['EN'];
    if (langDict[key]) return langDict[key];
    const enDict = translations['EN'];
    return enDict[key] || fallback || key;
  };

  return (
    <LanguageContext.Provider value={{ language: mounted ? language : 'EN', setLanguage, t, dir: mounted ? dir : 'ltr' }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
