import { formatMessage, type Locale } from '../i18n/translations';

const LOCALE_KEY = 'dice_spire_locale';

let currentLocale: Locale = (() => {
  try {
    const saved = typeof window !== 'undefined' ? window.localStorage?.getItem(LOCALE_KEY) : null;
    return saved === 'en' ? 'en' : 'zh-TW';
  } catch {
    return 'zh-TW';
  }
})();

export function getLocale(): Locale {
  return currentLocale;
}

export function toggleLocale(): Locale {
  currentLocale = currentLocale === 'zh-TW' ? 'en' : 'zh-TW';
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LOCALE_KEY, currentLocale);
    }
  } catch {
    // ignore
  }
  return currentLocale;
}

export function t(key: string, params?: Record<string, string | number>): string {
  return formatMessage(currentLocale, key, params);
}

export function escapeHtml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
