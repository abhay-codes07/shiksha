/** Recognisers often write a spoken number as a digit. This reads it back; index 0 is zero. */
const NUMBER_WORDS: Record<string, string[]> = {
  "en-IN": ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
  "hi-IN": ["शून्य", "एक", "दो", "तीन", "चार", "पाँच", "छह छः छे", "सात", "आठ", "नौ", "दस"],
  "mr-IN": ["शून्य", "एक", "दोन", "तीन", "चार", "पाच", "सहा", "सात", "आठ", "नऊ", "दहा"],
  "bn-IN": ["শূন্য", "এক", "দুই", "তিন", "চার", "পাঁচ", "ছয়", "সাত", "আট", "নয়", "দশ"],
  "gu-IN": ["શૂન્ય", "એક", "બે", "ત્રણ", "ચાર", "પાંચ", "છ", "સાત", "આઠ", "નવ", "દસ"],
  "pa-IN": ["ਸਿਫ਼ਰ", "ਇੱਕ ਇਕ", "ਦੋ", "ਤਿੰਨ", "ਚਾਰ", "ਪੰਜ", "ਛੇ", "ਸੱਤ", "ਅੱਠ", "ਨੌਂ ਨੌ", "ਦਸ"],
  "od-IN": ["ଶୂନ", "ଏକ", "ଦୁଇ", "ତିନି", "ଚାରି", "ପାଞ୍ଚ", "ଛଅ", "ସାତ", "ଆଠ", "ନଅ", "ଦଶ"],
  "ta-IN": ["பூஜ்யம்", "ஒன்று", "இரண்டு", "மூன்று", "நான்கு", "ஐந்து", "ஆறு", "ஏழு", "எட்டு", "ஒன்பது", "பத்து"],
  "te-IN": ["సున్నా", "ఒకటి", "రెండు", "మూడు", "నాలుగు", "ఐదు", "ఆరు", "ఏడు", "ఎనిమిది", "తొమ్మిది", "పది"],
  "kn-IN": ["ಸೊನ್ನೆ", "ಒಂದು", "ಎರಡು", "ಮೂರು", "ನಾಲ್ಕು", "ಐದು", "ಆರು", "ಏಳು", "ಎಂಟು", "ಒಂಬತ್ತು", "ಹತ್ತು"],
  "ml-IN": ["പൂജ്യം", "ഒന്ന്", "രണ്ട്", "മൂന്ന്", "നാല്", "അഞ്ച്", "ആറ്", "ഏഴ്", "എട്ട്", "ഒമ്പത് ഒൻപത്", "പത്ത്"],
};

/** The number a token stands for if it is written purely in digits, in any script, otherwise null. */
export function numberValue(token: string): number | null {
  const digits = Array.from(token, digitToLatin).join("");
  return /^[0-9]+$/.test(digits) ? Number(digits) : null;
}

/** "3", "३" and "௩" are all "3". In every Indian script block, digits start 0x66 after the block does. */
export function digitToLatin(char: string): string {
  const code = char.codePointAt(0)!;
  const digit = (code % 0x80) - 0x66;
  return code < 0x0900 || code > 0x0d7f || digit < 0 || digit > 9 ? char : String(digit);
}

/** The ways a number can be said in a language, e.g. 6 in Hindi → ["छह", "छः", "छे"]. */
export function numberWords(value: number, language: string): string[] {
  return NUMBER_WORDS[language]?.[value]?.split(" ") ?? [];
}
