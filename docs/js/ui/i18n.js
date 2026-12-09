import { formatMessage,             } from '../i18n/translations.js';

const LOCALE_KEY = 'dice_spire_locale';

let currentLocale         = (() => {
  try {
    const saved = typeof window !== 'undefined' ? window.localStorage?.getItem(LOCALE_KEY) : null;
    return saved === 'en' ? 'en' : 'zh-TW';
  } catch {
    return 'zh-TW';
  }
})();

export function getLocale()         {
  return currentLocale;
}

export function toggleLocale()         {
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

export function t(key        , params                                  )         {
  return formatMessage(currentLocale, key, params);
}

export function escapeHtml(str        )         {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
