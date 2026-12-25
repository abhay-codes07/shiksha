/**
 * Languages Shiksha can teach. Codes are the BCP-47 codes the Sarvam APIs expect.
 * `hello` is shown on the picker so a child recognises their language by sight.
 */
export type LanguageCode =
  | "en-IN"
  | "hi-IN"
  | "bn-IN"
  | "ta-IN"
  | "te-IN"
  | "kn-IN"
  | "ml-IN"
  | "mr-IN"
  | "gu-IN"
  | "pa-IN"
  | "od-IN";

export type Language = {
  code: LanguageCode;
  name: string;
  nativeName: string;
  hello: string;
  color: string;
};

export const LANGUAGES: Language[] = [
  { code: "hi-IN", name: "Hindi", nativeName: "हिन्दी", hello: "नमस्ते", color: "#FF8A1F" },
  { code: "bn-IN", name: "Bengali", nativeName: "বাংলা", hello: "নমস্কার", color: "#12B5A6" },
  { code: "ta-IN", name: "Tamil", nativeName: "தமிழ்", hello: "வணக்கம்", color: "#FF5C8A" },
  { code: "te-IN", name: "Telugu", nativeName: "తెలుగు", hello: "నమస్కారం", color: "#7C5CFC" },
  { code: "kn-IN", name: "Kannada", nativeName: "ಕನ್ನಡ", hello: "ನಮಸ್ಕಾರ", color: "#F5A800" },
  { code: "ml-IN", name: "Malayalam", nativeName: "മലയാളം", hello: "നമസ്കാരം", color: "#2FA84F" },
  { code: "mr-IN", name: "Marathi", nativeName: "मराठी", hello: "नमस्कार", color: "#E5484D" },
  { code: "gu-IN", name: "Gujarati", nativeName: "ગુજરાતી", hello: "નમસ્તે", color: "#3B9EFF" },
  { code: "pa-IN", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", hello: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ", color: "#D6409F" },
  { code: "od-IN", name: "Odia", nativeName: "ଓଡ଼ିଆ", hello: "ନମସ୍କାର", color: "#0FA3B1" },
  { code: "en-IN", name: "English", nativeName: "English", hello: "Hello", color: "#5B6CFF" },
];

const BY_CODE = new Map(LANGUAGES.map((language) => [language.code, language]));

export function getLanguage(code: string): Language {
  return BY_CODE.get(code as LanguageCode) ?? LANGUAGES[0];
}

export function isLanguageCode(code: unknown): code is LanguageCode {
  return typeof code === "string" && BY_CODE.has(code as LanguageCode);
}
