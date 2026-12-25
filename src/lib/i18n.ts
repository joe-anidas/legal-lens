import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import enTranslations from '@/locales/en.json';
import hiTranslations from '@/locales/hi.json';

// The first render is always English so that it matches the server's HTML.
// I18nProvider switches to the visitor's language once the page has loaded.
i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: enTranslations,
    },
    hi: {
      translation: hiTranslations,
    },
  },
  lng: 'en',
  fallbackLng: 'en',
  debug: false,
  interpolation: {
    escapeValue: false,
  },
});

const getDetector = () =>
  new LanguageDetector(null, {
    order: ['localStorage', 'navigator'],
    caches: ['localStorage'],
  });

const applyLanguage = (language: string) => {
  document.documentElement.lang = language;
  return i18n.changeLanguage(language);
};

export function restoreLanguage() {
  const detected = getDetector().detect();
  const preferred = Array.isArray(detected) ? detected[0] : detected;
  return applyLanguage(preferred?.startsWith('hi') ? 'hi' : 'en');
}

export function selectLanguage(language: string) {
  getDetector().cacheUserLanguage(language);
  return applyLanguage(language);
}

export default i18n;
