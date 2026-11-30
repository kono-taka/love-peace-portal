// Languages are open-ended: add a code here and a dictionary file to add one.
export const locales = ["ja", "en", "zh", "ko", "es", "fr", "pt", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

// Shown in the switcher, each in its own script.
export const nativeNames: Record<Locale, string> = {
  ja: "日本語",
  en: "English",
  zh: "中文",
  ko: "한국어",
  es: "Español",
  fr: "Français",
  pt: "Português",
  ar: "العربية",
};

const rtl = new Set<string>(["ar", "he", "fa", "ur"]);
export const dirOf = (l: string) => (rtl.has(l) ? "rtl" : "ltr");

export const isLocale = (l: string): l is Locale =>
  (locales as readonly string[]).includes(l);
