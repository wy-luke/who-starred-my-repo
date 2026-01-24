import i18n from "i18next";
import { initReactI18next, useTranslation as useI18nTranslation } from "react-i18next";
import en from "./locales/en";
import zh from "./locales/zh";

export type Language = "en" | "zh";
export type TranslationKey = keyof typeof en;

const STORAGE_KEY = "app-language";

const resources = {
  en: { translation: en },
  zh: { translation: zh },
} as const;

function getInitialLanguage(): Language {
  if (typeof window === "undefined") return "en";

  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "en" || stored === "zh") return stored;

  // 检测浏览器语言
  const browserLang = navigator.language.toLowerCase();
  if (browserLang.startsWith("zh")) return "zh";

  return "en";
}

i18n.use(initReactI18next).init({
  resources,
  lng: getInitialLanguage(),
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export function useLanguage() {
  const { i18n: i18nInstance } = useI18nTranslation();

  const setLanguage = (lang: Language) => {
    i18nInstance.changeLanguage(lang);
    localStorage.setItem(STORAGE_KEY, lang);
  };

  return {
    language: i18nInstance.language as Language,
    setLanguage,
  };
}

export function useTranslation() {
  const { t } = useI18nTranslation();
  return t as (key: TranslationKey) => string;
}

export default i18n;
