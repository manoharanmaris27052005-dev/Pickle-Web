// ============================================================
// FILE: src/i18n/i18n.js  — ADD to your React project
// Install first: npm install i18next react-i18next
// ============================================================
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { resources } from './translations';

i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem('lang') || 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;


// ============================================================
// FILE: src/components/common/LanguageToggle.js
// ============================================================
import React from 'react';
import { useTranslation } from 'react-i18next';

export default function LanguageToggle() {
  const { i18n } = useTranslation();
  const isTamil  = i18n.language === 'ta';

  const toggle = () => {
    const next = isTamil ? 'en' : 'ta';
    i18n.changeLanguage(next);
    localStorage.setItem('lang', next);
  };

  return (
    <button
      onClick={toggle}
      style={{
        background: 'rgba(255,255,255,.08)',
        border: '1px solid rgba(255,255,255,.15)',
        borderRadius: '20px',
        padding: '5px 14px',
        color: '#fff',
        fontSize: '.75rem',
        fontWeight: 700,
        cursor: 'pointer',
        fontFamily: 'DM Sans, sans-serif',
        letterSpacing: '.02em',
        transition: 'all .2s',
      }}
    >
      {isTamil ? 'EN' : 'த'}
    </button>
  );
}

// ============================================================
// HOW TO USE IN YOUR COMPONENTS:
// ============================================================
// 1. In src/index.js → import './i18n/i18n';  (top of file)
//
// 2. In any component:
//    import { useTranslation } from 'react-i18next';
//    const { t } = useTranslation();
//    <h1>{t('hero.title1')}</h1>
//
// 3. In Navbar.js → add <LanguageToggle /> next to cart button
