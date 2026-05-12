/**
 * Translation Service
 * Architecture:
 *   1. Check static dictionary (translations.js) — no network needed
 *   2. API cache lookup — memory + localStorage cache
 *   3. Fetch from /api/translate — lazy, async
 *
 * Usage:
 *   import { tr } from './i18n/translateService';
 *   // sync (static dict only):
 *   tr('goods_add_to_cart')
 *   // async (with API fallback):
 *   tr('商品名称', 'en').then(console.log)
 */

import translations, { t as staticT, languages } from './translations';

// In-memory API translation cache: { lang -> { original -> translated } }
const apiCache = {};
// Persistent cache key in localStorage
const CACHE_KEY = 'site_trans_cache';
const CACHE_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function loadPersistentCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    // Remove expired entries
    const now = Date.now();
    const cleaned = {};
    for (const lang of Object.keys(parsed)) {
      cleaned[lang] = {};
      for (const [orig, entry] of Object.entries(parsed[lang])) {
        if (entry.expires > now) {
          cleaned[lang][orig] = entry;
        }
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

function savePersistentCache(cache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // localStorage full — ignore
  }
}

// Merge persistent cache into memory
const persistentCache = loadPersistentCache();
for (const lang of Object.keys(persistentCache)) {
  if (!apiCache[lang]) apiCache[lang] = {};
  for (const [orig, entry] of Object.entries(persistentCache[lang])) {
    if (!apiCache[lang][orig]) {
      apiCache[lang][orig] = entry.translated;
    }
  }
}

function cacheTranslation(lang, original, translated) {
  if (!apiCache[lang]) apiCache[lang] = {};
  apiCache[lang][original] = translated;

  // Persist to localStorage with expiry
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    const cache = raw ? JSON.parse(raw) : {};
    if (!cache[lang]) cache[lang] = {};
    cache[lang][original] = { translated, expires: Date.now() + CACHE_EXPIRY_MS };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore
  }
}

// Track in-flight requests to deduplicate
const inflight = {};

async function fetchTranslation(text, targetLang) {
  if (!text || !text.trim()) return text;
  const key = `${text}::${targetLang}`;

  // Deduplicate in-flight requests
  if (inflight[key]) {
    return inflight[key];
  }

  const promise = (async () => {
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ text, target: targetLang }),
      });
      if (!res.ok) throw new Error('translate failed');
      const data = await res.json();
      return data.text || text;
    } catch {
      return text;
    } finally {
      delete inflight[key];
    }
  })();

  inflight[key] = promise;
  return promise;
}

async function fetchBatchTranslation(texts, targetLang) {
  if (!texts || texts.length === 0) return [];
  try {
    const res = await fetch('/api/translate-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ texts, target: targetLang }),
    });
    if (!res.ok) throw new Error('translate batch failed');
    const data = await res.json();
    return data.translations || texts;
  } catch {
    return texts;
  }
}

/**
 * Main translation function.
 * - Sync call: returns static dict result or original text
 * - Async call: also fetches from API if not in cache and target lang != zh-TW
 *
 * @param {string} text - Text to translate (original language: zh-TW)
 * @param {string} [targetLang] - Target language code ('en' | 'ja'). If omitted, uses current lang from storage.
 * @returns {Promise<string>} translated text (always a string, never rejects)
 */
export async function tr(text, targetLang) {
  if (!text || typeof text !== 'string') return text || '';

  // Resolve target lang
  const lang = targetLang || localStorage.getItem('site_lang') || 'zh-TW';

  // zh-TW: return as-is (no translation needed)
  if (lang === 'zh-TW') return text;

  // 1. Check static dictionary (UI strings — should already be translated by t())
  const staticResult = staticT(text, lang);
  // Only use static dict result if the key exists (result != original key)
  if (staticResult !== text) return staticResult;

  // 2. Check memory/localStorage cache
  if (apiCache[lang] && apiCache[lang][text] !== undefined) {
    return apiCache[lang][text];
  }

  // 3. Fetch from API (async)
  const translated = await fetchTranslation(text, lang);
  cacheTranslation(lang, text, translated);
  return translated;
}

/**
 * Batch translate an array of strings asynchronously.
 * Uses API batch endpoint for efficiency.
 *
 * @param {string[]} texts
 * @param {string} [targetLang]
 * @returns {Promise<string[]>}
 */
export async function trBatch(texts, targetLang) {
  if (!texts || texts.length === 0) return [];
  const lang = targetLang || localStorage.getItem('site_lang') || 'zh-TW';
  if (lang === 'zh-TW') return texts;

  const results = [];
  const uncached = [];

  for (let i = 0; i < texts.length; i++) {
    const text = texts[i];
    if (!text || !text.trim()) {
      results[i] = text;
      continue;
    }
    // Check static dict
    const staticResult = staticT(text, lang);
    if (staticResult !== text) {
      results[i] = staticResult;
      continue;
    }
    // Check cache
    if (apiCache[lang] && apiCache[lang][text] !== undefined) {
      results[i] = apiCache[lang][text];
      continue;
    }
    // Needs API
    uncached.push({ text, index: i });
  }

  if (uncached.length > 0) {
    const apiTexts = uncached.map(u => u.text);
    const translations = await fetchBatchTranslation(apiTexts, lang);
    for (let i = 0; i < uncached.length; i++) {
      const { text, index } = uncached[i];
      const translated = translations[i] || text;
      results[index] = translated;
      cacheTranslation(lang, text, translated);
    }
  }

  return results;
}

/**
 * Sync-only translation using static dictionary.
 * Falls back to original text if key not found.
 */
export function trStatic(text, lang) {
  return staticT(text, lang);
}

export { languages };
