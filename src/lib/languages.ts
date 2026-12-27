/** Languages Shiksha can teach, by the codes Sarvam expects. Colours are dark enough to sit behind white text. */
export const LANGUAGES = [
  { code: "hi-IN", name: "Hindi", nativeName: "हिन्दी", hello: "नमस्ते", color: "#C2500A", letters: "अ आ इ क म श" },
  { code: "bn-IN", name: "Bengali", nativeName: "বাংলা", hello: "নমস্কার", color: "#0B7A6F", letters: "অ আ ই ক ম শ" },
  { code: "ta-IN", name: "Tamil", nativeName: "தமிழ்", hello: "வணக்கம்", color: "#C7295F", letters: "அ ஆ இ க ம ழ" },
  { code: "te-IN", name: "Telugu", nativeName: "తెలుగు", hello: "నమస్కారం", color: "#5B3DF5", letters: "అ ఆ ఇ క మ శ" },
  { code: "kn-IN", name: "Kannada", nativeName: "ಕನ್ನಡ", hello: "ನಮಸ್ಕಾರ", color: "#8B2FC9", letters: "ಅ ಆ ಇ ಕ ಮ ಶ" },
  { code: "ml-IN", name: "Malayalam", nativeName: "മലയാളം", hello: "നമസ്കാരം", color: "#1F7A3A", letters: "അ ആ ഇ ക മ ഴ" },
  { code: "mr-IN", name: "Marathi", nativeName: "मराठी", hello: "नमस्कार", color: "#C22F38", letters: "अ आ ऋ ळ झ ण" },
  { code: "gu-IN", name: "Gujarati", nativeName: "ગુજરાતી", hello: "નમસ્તે", color: "#1E62C4", letters: "અ આ ઇ ક મ શ" },
  { code: "pa-IN", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", hello: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ", color: "#A92C82", letters: "ਅ ਆ ਇ ਕ ਮ ਸ" },
  { code: "od-IN", name: "Odia", nativeName: "ଓଡ଼ିଆ", hello: "ନମସ୍କାର", color: "#0A7288", letters: "ଅ ଆ ଇ କ ମ ଶ" },
  { code: "en-IN", name: "English", nativeName: "English", hello: "Hello", color: "#3F4ED8", letters: "A a B e G k" },
] as const;

export type Language = (typeof LANGUAGES)[number];
export type LanguageCode = Language["code"];

export function getLanguage(code: string): Language {
  return LANGUAGES.find((language) => language.code === code) ?? LANGUAGES[0];
}

/** The `lang` attribute. Sarvam says "od" for Odia; browsers and screen readers say "or". */
export function htmlLang(code: LanguageCode): string {
  return code === "od-IN" ? "or-IN" : code;
}

export function isLanguageCode(code: unknown): code is LanguageCode {
  return LANGUAGES.some((language) => language.code === code);
}
