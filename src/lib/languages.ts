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
  /** Dark enough to read as text on white and to sit behind white text. */
  color: string;
  /** A few letters of the script, spaced apart, for the drifting artwork. */
  letters: string;
};

export const LANGUAGES: Language[] = [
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
];

const BY_CODE = new Map(LANGUAGES.map((language) => [language.code, language]));

export function getLanguage(code: string): Language {
  return BY_CODE.get(code as LanguageCode) ?? LANGUAGES[0];
}

/** The `lang` attribute for a language. Sarvam says "od" for Odia; browsers and screen readers say "or". */
export function htmlLang(code: LanguageCode): string {
  return code === "od-IN" ? "or-IN" : code;
}

export function isLanguageCode(code: unknown): code is LanguageCode {
  return typeof code === "string" && BY_CODE.has(code as LanguageCode);
}
