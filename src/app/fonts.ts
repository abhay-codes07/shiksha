import {
  Anek_Bangla,
  Anek_Devanagari,
  Anek_Gujarati,
  Anek_Gurmukhi,
  Anek_Kannada,
  Anek_Latin,
  Anek_Malayalam,
  Anek_Odia,
  Anek_Tamil,
  Anek_Telugu,
} from "next/font/google";

/**
 * Anek is one typeface drawn for Latin and all ten Indian scripts we teach, so every language
 * looks equally at home. Only Latin is preloaded: the browser fetches another script's file
 * the first time one of its letters is on screen.
 */
const latin = Anek_Latin({ subsets: ["latin"], variable: "--font-latin" });
const devanagari = Anek_Devanagari({ preload: false, adjustFontFallback: false, variable: "--font-devanagari" });
const bangla = Anek_Bangla({ preload: false, adjustFontFallback: false, variable: "--font-bangla" });
const tamil = Anek_Tamil({ preload: false, adjustFontFallback: false, variable: "--font-tamil" });
const telugu = Anek_Telugu({ preload: false, adjustFontFallback: false, variable: "--font-telugu" });
const kannada = Anek_Kannada({ preload: false, adjustFontFallback: false, variable: "--font-kannada" });
const malayalam = Anek_Malayalam({ preload: false, adjustFontFallback: false, variable: "--font-malayalam" });
const gujarati = Anek_Gujarati({ preload: false, adjustFontFallback: false, variable: "--font-gujarati" });
const gurmukhi = Anek_Gurmukhi({ preload: false, adjustFontFallback: false, variable: "--font-gurmukhi" });
const odia = Anek_Odia({ preload: false, adjustFontFallback: false, variable: "--font-odia" });

export const fontVariables = [
  latin, devanagari, bangla, tamil, telugu, kannada, malayalam, gujarati, gurmukhi, odia,
].map((font) => font.variable).join(" ");
