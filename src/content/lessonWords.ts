/**
 * Every lesson word in every language, fixed here so that a lesson can never be wrong by chance.
 *
 * Translating words live was not good enough: Sarvam's translators returned "fair-skinned" for
 * the colour white in Hindi and "muskmelon" for watermelon. This list was chosen from two
 * translators' answers and corrected by hand. scripts/check-words.ts translates it back into
 * English and lists anything that does not match. To fix a word, change it here.
 */
import type { LanguageCode } from "../lib/languages.ts";

export const LESSON_WORDS: Record<Exclude<LanguageCode, "en-IN">, Record<string, string>> = {
  "hi-IN": {
    // Say Hello
    Hello: "नमस्ते", "Thank you": "धन्यवाद",
    "How are you?": "आप कैसे हैं?", "Good morning": "सुप्रभात",
    "Good night": "शुभ रात्रि", "Let us play": "चलो खेलें",
    "I am hungry": "मुझे भूख लगी है", "I love you": "मुझे तुमसे प्यार है",
    // Animals
    Dog: "कुत्ता", Cat: "बिल्ली", Cow: "गाय", Elephant: "हाथी",
    Lion: "शेर", Monkey: "बंदर", Fish: "मछली", Peacock: "मोर",
    // Fruits
    Mango: "आम", Banana: "केला", Apple: "सेब", Grapes: "अंगूर",
    Watermelon: "तरबूज", Coconut: "नारियल", Pineapple: "अनानास", Lemon: "नींबू",
    // Colours
    "Red colour": "लाल रंग", "Blue colour": "नीला रंग", "Green colour": "हरा रंग", "Yellow colour": "पीला रंग",
    "Black colour": "काला रंग", "White colour": "सफ़ेद रंग", "Purple colour": "बैंगनी रंग", "Brown colour": "भूरा रंग",
    // Numbers
    One: "एक", Two: "दो", Three: "तीन", Four: "चार",
    Five: "पाँच", Six: "छह", Seven: "सात", Eight: "आठ",
    // My Family
    Mother: "माँ", Father: "पिता", Sister: "बहन", Brother: "भाई",
    Grandmother: "दादी", Grandfather: "दादा", Baby: "शिशु", Friend: "दोस्त",
    // Yummy Food
    Rice: "चावल", Milk: "दूध", Water: "पानी", Bread: "ब्रेड",
    Egg: "अंडा", Sweet: "मिठाई", Tea: "चाय", "Ice cream": "आइसक्रीम",
    // Nature
    Sun: "सूरज", Moon: "चाँद", Star: "तारा", Tree: "पेड़",
    Flower: "फूल", Rain: "बारिश", River: "नदी", Mountain: "पहाड़",
  },
  "bn-IN": {
    // Say Hello
    Hello: "নমস্কার", "Thank you": "ধন্যবাদ",
    "How are you?": "কেমন আছো?", "Good morning": "শুভ সকাল",
    "Good night": "শুভ রাত্রি", "Let us play": "চলো খেলি",
    "I am hungry": "আমার খিদে পেয়েছে", "I love you": "আমি তোমাকে ভালোবাসি",
    // Animals
    Dog: "কুকুর", Cat: "বিড়াল", Cow: "গরু", Elephant: "হাতি",
    Lion: "সিংহ", Monkey: "বানর", Fish: "মাছ", Peacock: "ময়ূর",
    // Fruits
    Mango: "আম", Banana: "কলা", Apple: "আপেল", Grapes: "আঙুর",
    Watermelon: "তরমুজ", Coconut: "নারকেল", Pineapple: "আনারস", Lemon: "লেবু",
    // Colours
    "Red colour": "লাল রং", "Blue colour": "নীল রং", "Green colour": "সবুজ রং", "Yellow colour": "হলুদ রং",
    "Black colour": "কালো রং", "White colour": "সাদা রং", "Purple colour": "বেগুনি রং", "Brown colour": "বাদামি রং",
    // Numbers
    One: "এক", Two: "দুই", Three: "তিন", Four: "চার",
    Five: "পাঁচ", Six: "ছয়", Seven: "সাত", Eight: "আট",
    // My Family
    Mother: "মা", Father: "বাবা", Sister: "বোন", Brother: "ভাই",
    Grandmother: "ঠাকুমা", Grandfather: "দাদু", Baby: "শিশু", Friend: "বন্ধু",
    // Yummy Food
    Rice: "ভাত", Milk: "দুধ", Water: "জল", Bread: "পাউরুটি",
    Egg: "ডিম", Sweet: "মিষ্টি", Tea: "চা", "Ice cream": "আইসক্রিম",
    // Nature
    Sun: "সূর্য", Moon: "চাঁদ", Star: "তারা", Tree: "গাছ",
    Flower: "ফুল", Rain: "বৃষ্টি", River: "নদী", Mountain: "পাহাড়",
  },
  "ta-IN": {
    // Say Hello
    Hello: "வணக்கம்", "Thank you": "நன்றி",
    "How are you?": "எப்படி இருக்கிறீர்கள்?", "Good morning": "காலை வணக்கம்",
    "Good night": "இரவு வணக்கம்", "Let us play": "விளையாடுவோம்",
    "I am hungry": "எனக்கு பசிக்கிறது", "I love you": "நான் உன்னை நேசிக்கிறேன்",
    // Animals
    Dog: "நாய்", Cat: "பூனை", Cow: "பசு", Elephant: "யானை",
    Lion: "சிங்கம்", Monkey: "குரங்கு", Fish: "மீன்", Peacock: "மயில்",
    // Fruits
    Mango: "மாம்பழம்", Banana: "வாழைப்பழம்", Apple: "ஆப்பிள்", Grapes: "திராட்சை",
    Watermelon: "தர்பூசணி", Coconut: "தேங்காய்", Pineapple: "அன்னாசிப்பழம்", Lemon: "எலுமிச்சை",
    // Colours
    "Red colour": "சிவப்பு நிறம்", "Blue colour": "நீல நிறம்", "Green colour": "பச்சை நிறம்", "Yellow colour": "மஞ்சள் நிறம்",
    "Black colour": "கருப்பு நிறம்", "White colour": "வெள்ளை நிறம்", "Purple colour": "ஊதா நிறம்", "Brown colour": "பழுப்பு நிறம்",
    // Numbers
    One: "ஒன்று", Two: "இரண்டு", Three: "மூன்று", Four: "நான்கு",
    Five: "ஐந்து", Six: "ஆறு", Seven: "ஏழு", Eight: "எட்டு",
    // My Family
    Mother: "அம்மா", Father: "அப்பா", Sister: "சகோதரி", Brother: "சகோதரர்",
    Grandmother: "பாட்டி", Grandfather: "தாத்தா", Baby: "குழந்தை", Friend: "நண்பர்",
    // Yummy Food
    Rice: "சாதம்", Milk: "பால்", Water: "தண்ணீர்", Bread: "ரொட்டி",
    Egg: "முட்டை", Sweet: "இனிப்பு", Tea: "தேநீர்", "Ice cream": "ஐஸ்கிரீம்",
    // Nature
    Sun: "சூரியன்", Moon: "நிலா", Star: "நட்சத்திரம்", Tree: "மரம்",
    Flower: "பூ", Rain: "மழை", River: "நதி", Mountain: "மலை",
  },
  "te-IN": {
    // Say Hello
    Hello: "నమస్కారం", "Thank you": "ధన్యవాదాలు",
    "How are you?": "ఎలా ఉన్నారు?", "Good morning": "శుభోదయం",
    "Good night": "శుభరాత్రి", "Let us play": "మనం ఆడుకుందాం",
    "I am hungry": "నాకు ఆకలిగా ఉంది", "I love you": "నేను నిన్ను ప్రేమిస్తున్నాను",
    // Animals
    Dog: "కుక్క", Cat: "పిల్లి", Cow: "ఆవు", Elephant: "ఏనుగు",
    Lion: "సింహం", Monkey: "కోతి", Fish: "చేప", Peacock: "నెమలి",
    // Fruits
    Mango: "మామిడి పండు", Banana: "అరటిపండు", Apple: "ఆపిల్", Grapes: "ద్రాక్ష",
    Watermelon: "పుచ్చకాయ", Coconut: "కొబ్బరి", Pineapple: "అనాసపండు", Lemon: "నిమ్మకాయ",
    // Colours
    "Red colour": "ఎరుపు రంగు", "Blue colour": "నీలం రంగు", "Green colour": "ఆకుపచ్చ రంగు", "Yellow colour": "పసుపు రంగు",
    "Black colour": "నలుపు రంగు", "White colour": "తెలుపు రంగు", "Purple colour": "ఊదా రంగు", "Brown colour": "గోధుమ రంగు",
    // Numbers
    One: "ఒకటి", Two: "రెండు", Three: "మూడు", Four: "నాలుగు",
    Five: "ఐదు", Six: "ఆరు", Seven: "ఏడు", Eight: "ఎనిమిది",
    // My Family
    Mother: "అమ్మ", Father: "నాన్న", Sister: "సోదరి", Brother: "సోదరుడు",
    Grandmother: "అమ్మమ్మ", Grandfather: "తాతయ్య", Baby: "శిశువు", Friend: "స్నేహితుడు",
    // Yummy Food
    Rice: "అన్నం", Milk: "పాలు", Water: "నీరు", Bread: "రొట్టె",
    Egg: "గుడ్డు", Sweet: "మిఠాయి", Tea: "టీ", "Ice cream": "ఐస్ క్రీం",
    // Nature
    Sun: "సూర్యుడు", Moon: "చంద్రుడు", Star: "నక్షత్రం", Tree: "చెట్టు",
    Flower: "పువ్వు", Rain: "వర్షం", River: "నది", Mountain: "పర్వతం",
  },
  "kn-IN": {
    // Say Hello
    Hello: "ನಮಸ್ಕಾರ", "Thank you": "ಧನ್ಯವಾದಗಳು",
    "How are you?": "ಹೇಗಿದ್ದೀರಾ?", "Good morning": "ಶುಭೋದಯ",
    "Good night": "ಶುಭ ರಾತ್ರಿ", "Let us play": "ನಾವು ಆಟ ಆಡೋಣ",
    "I am hungry": "ನನಗೆ ಹಸಿವಾಗಿದೆ", "I love you": "ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ",
    // Animals
    Dog: "ನಾಯಿ", Cat: "ಬೆಕ್ಕು", Cow: "ಹಸು", Elephant: "ಆನೆ",
    Lion: "ಸಿಂಹ", Monkey: "ಮಂಗ", Fish: "ಮೀನು", Peacock: "ನವಿಲು",
    // Fruits
    Mango: "ಮಾವಿನ ಹಣ್ಣು", Banana: "ಬಾಳೆಹಣ್ಣು", Apple: "ಸೇಬು", Grapes: "ದ್ರಾಕ್ಷಿ",
    Watermelon: "ಕಲ್ಲಂಗಡಿ ಹಣ್ಣು", Coconut: "ತೆಂಗಿನಕಾಯಿ", Pineapple: "ಅನಾನಸ್", Lemon: "ನಿಂಬೆಹಣ್ಣು",
    // Colours
    "Red colour": "ಕೆಂಪು ಬಣ್ಣ", "Blue colour": "ನೀಲಿ ಬಣ್ಣ", "Green colour": "ಹಸಿರು ಬಣ್ಣ", "Yellow colour": "ಹಳದಿ ಬಣ್ಣ",
    "Black colour": "ಕಪ್ಪು ಬಣ್ಣ", "White colour": "ಬಿಳಿ ಬಣ್ಣ", "Purple colour": "ನೇರಳೆ ಬಣ್ಣ", "Brown colour": "ಕಂದು ಬಣ್ಣ",
    // Numbers
    One: "ಒಂದು", Two: "ಎರಡು", Three: "ಮೂರು", Four: "ನಾಲ್ಕು",
    Five: "ಐದು", Six: "ಆರು", Seven: "ಏಳು", Eight: "ಎಂಟು",
    // My Family
    Mother: "ಅಮ್ಮ", Father: "ಅಪ್ಪ", Sister: "ತಂಗಿ", Brother: "ಅಣ್ಣ",
    Grandmother: "ಅಜ್ಜಿ", Grandfather: "ತಾತ", Baby: "ಮಗು", Friend: "ಸ್ನೇಹಿತ",
    // Yummy Food
    Rice: "ಅನ್ನ", Milk: "ಹಾಲು", Water: "ನೀರು", Bread: "ಬ್ರೆಡ್",
    Egg: "ಮೊಟ್ಟೆ", Sweet: "ಸಿಹಿ", Tea: "ಚಹಾ", "Ice cream": "ಐಸ್ ಕ್ರೀಮ್",
    // Nature
    Sun: "ಸೂರ್ಯ", Moon: "ಚಂದ್ರ", Star: "ನಕ್ಷತ್ರ", Tree: "ಮರ",
    Flower: "ಹೂವು", Rain: "ಮಳೆ", River: "ನದಿ", Mountain: "ಪರ್ವತ",
  },
  "ml-IN": {
    // Say Hello
    Hello: "നമസ്കാരം", "Thank you": "നന്ദി",
    "How are you?": "സുഖമാണോ?", "Good morning": "സുപ്രഭാതം",
    "Good night": "ശുഭരാത്രി", "Let us play": "നമുക്ക് കളിക്കാം",
    "I am hungry": "എനിക്ക് വിശക്കുന്നു", "I love you": "ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു",
    // Animals
    Dog: "നായ", Cat: "പൂച്ച", Cow: "പശു", Elephant: "ആന",
    Lion: "സിംഹം", Monkey: "കുരങ്ങ്", Fish: "മീൻ", Peacock: "മയിൽ",
    // Fruits
    Mango: "മാങ്ങ", Banana: "വാഴപ്പഴം", Apple: "ആപ്പിൾ", Grapes: "മുന്തിരി",
    Watermelon: "തണ്ണിമത്തൻ", Coconut: "തേങ്ങ", Pineapple: "കൈതച്ചക്ക", Lemon: "നാരങ്ങ",
    // Colours
    "Red colour": "ചുവപ്പ് നിറം", "Blue colour": "നീല നിറം", "Green colour": "പച്ച നിറം", "Yellow colour": "മഞ്ഞ നിറം",
    "Black colour": "കറുപ്പ് നിറം", "White colour": "വെള്ള നിറം", "Purple colour": "പർപ്പിൾ നിറം", "Brown colour": "തവിട്ട് നിറം",
    // Numbers
    One: "ഒന്ന്", Two: "രണ്ട്", Three: "മൂന്ന്", Four: "നാല്",
    Five: "അഞ്ച്", Six: "ആറ്", Seven: "ഏഴ്", Eight: "എട്ട്",
    // My Family
    Mother: "അമ്മ", Father: "അച്ഛൻ", Sister: "സഹോദരി", Brother: "സഹോദരൻ",
    Grandmother: "മുത്തശ്ശി", Grandfather: "മുത്തശ്ശൻ", Baby: "കുഞ്ഞ്", Friend: "സുഹൃത്ത്",
    // Yummy Food
    Rice: "ചോറ്", Milk: "പാൽ", Water: "വെള്ളം", Bread: "ബ്രെഡ്",
    Egg: "മുട്ട", Sweet: "മിഠായി", Tea: "ചായ", "Ice cream": "ഐസ്ക്രീം",
    // Nature
    Sun: "സൂര്യൻ", Moon: "ചന്ദ്രൻ", Star: "നക്ഷത്രം", Tree: "മരം",
    Flower: "പൂവ്", Rain: "മഴ", River: "നദി", Mountain: "മല",
  },
  "mr-IN": {
    // Say Hello
    Hello: "नमस्कार", "Thank you": "धन्यवाद",
    "How are you?": "कसे आहात?", "Good morning": "सुप्रभात",
    "Good night": "शुभ रात्री", "Let us play": "चला खेळूया",
    "I am hungry": "मला भूक लागली आहे", "I love you": "माझे तुझ्यावर प्रेम आहे",
    // Animals
    Dog: "कुत्रा", Cat: "मांजर", Cow: "गाय", Elephant: "हत्ती",
    Lion: "सिंह", Monkey: "माकड", Fish: "मासा", Peacock: "मोर",
    // Fruits
    Mango: "आंबा", Banana: "केळी", Apple: "सफरचंद", Grapes: "द्राक्षे",
    Watermelon: "टरबूज", Coconut: "नारळ", Pineapple: "अननस", Lemon: "लिंबू",
    // Colours
    "Red colour": "लाल रंग", "Blue colour": "निळा रंग", "Green colour": "हिरवा रंग", "Yellow colour": "पिवळा रंग",
    "Black colour": "काळा रंग", "White colour": "पांढरा रंग", "Purple colour": "जांभळा रंग", "Brown colour": "तपकिरी रंग",
    // Numbers
    One: "एक", Two: "दोन", Three: "तीन", Four: "चार",
    Five: "पाच", Six: "सहा", Seven: "सात", Eight: "आठ",
    // My Family
    Mother: "आई", Father: "बाबा", Sister: "बहीण", Brother: "भाऊ",
    Grandmother: "आजी", Grandfather: "आजोबा", Baby: "बाळ", Friend: "मित्र",
    // Yummy Food
    Rice: "भात", Milk: "दूध", Water: "पाणी", Bread: "ब्रेड",
    Egg: "अंडे", Sweet: "मिठाई", Tea: "चहा", "Ice cream": "आईस्क्रीम",
    // Nature
    Sun: "सूर्य", Moon: "चंद्र", Star: "तारा", Tree: "झाड",
    Flower: "फूल", Rain: "पाऊस", River: "नदी", Mountain: "पर्वत",
  },
  "gu-IN": {
    // Say Hello
    Hello: "નમસ્તે", "Thank you": "આભાર",
    "How are you?": "કેમ છો?", "Good morning": "સુપ્રભાત",
    "Good night": "શુભ રાત્રિ", "Let us play": "ચાલો રમીએ",
    "I am hungry": "મને ભૂખ લાગી છે", "I love you": "હું તને પ્રેમ કરું છું",
    // Animals
    Dog: "કૂતરો", Cat: "બિલાડી", Cow: "ગાય", Elephant: "હાથી",
    Lion: "સિંહ", Monkey: "વાંદરો", Fish: "માછલી", Peacock: "મોર",
    // Fruits
    Mango: "કેરી", Banana: "કેળું", Apple: "સફરજન", Grapes: "દ્રાક્ષ",
    Watermelon: "તરબૂચ", Coconut: "નાળિયેર", Pineapple: "અનાનસ", Lemon: "લીંબુ",
    // Colours
    "Red colour": "લાલ રંગ", "Blue colour": "વાદળી રંગ", "Green colour": "લીલો રંગ", "Yellow colour": "પીળો રંગ",
    "Black colour": "કાળો રંગ", "White colour": "સફેદ રંગ", "Purple colour": "જાંબલી રંગ", "Brown colour": "કથ્થઈ રંગ",
    // Numbers
    One: "એક", Two: "બે", Three: "ત્રણ", Four: "ચાર",
    Five: "પાંચ", Six: "છ", Seven: "સાત", Eight: "આઠ",
    // My Family
    Mother: "માતા", Father: "પિતા", Sister: "બહેન", Brother: "ભાઈ",
    Grandmother: "દાદી", Grandfather: "દાદા", Baby: "બાળક", Friend: "મિત્ર",
    // Yummy Food
    Rice: "ભાત", Milk: "દૂધ", Water: "પાણી", Bread: "બ્રેડ",
    Egg: "ઈંડું", Sweet: "મીઠાઈ", Tea: "ચા", "Ice cream": "આઈસ્ક્રીમ",
    // Nature
    Sun: "સૂર્ય", Moon: "ચંદ્ર", Star: "તારો", Tree: "વૃક્ષ",
    Flower: "ફૂલ", Rain: "વરસાદ", River: "નદી", Mountain: "પર્વત",
  },
  "pa-IN": {
    // Say Hello
    Hello: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ", "Thank you": "ਧੰਨਵਾਦ",
    "How are you?": "ਤੁਸੀਂ ਕਿਵੇਂ ਹੋ?", "Good morning": "ਸ਼ੁਭ ਸਵੇਰ",
    "Good night": "ਸ਼ੁਭ ਰਾਤ", "Let us play": "ਆਓ ਖੇਡੀਏ",
    "I am hungry": "ਮੈਨੂੰ ਭੁੱਖ ਲੱਗੀ ਹੈ", "I love you": "ਮੈਨੂੰ ਤੇਰੇ ਨਾਲ ਪਿਆਰ ਹੈ",
    // Animals
    Dog: "ਕੁੱਤਾ", Cat: "ਬਿੱਲੀ", Cow: "ਗਾਂ", Elephant: "ਹਾਥੀ",
    Lion: "ਸ਼ੇਰ", Monkey: "ਬਾਂਦਰ", Fish: "ਮੱਛੀ", Peacock: "ਮੋਰ",
    // Fruits
    Mango: "ਅੰਬ", Banana: "ਕੇਲਾ", Apple: "ਸੇਬ", Grapes: "ਅੰਗੂਰ",
    Watermelon: "ਤਰਬੂਜ", Coconut: "ਨਾਰੀਅਲ", Pineapple: "ਅਨਾਨਾਸ", Lemon: "ਨਿੰਬੂ",
    // Colours
    "Red colour": "ਲਾਲ ਰੰਗ", "Blue colour": "ਨੀਲਾ ਰੰਗ", "Green colour": "ਹਰਾ ਰੰਗ", "Yellow colour": "ਪੀਲਾ ਰੰਗ",
    "Black colour": "ਕਾਲਾ ਰੰਗ", "White colour": "ਚਿੱਟਾ ਰੰਗ", "Purple colour": "ਜਾਮਨੀ ਰੰਗ", "Brown colour": "ਭੂਰਾ ਰੰਗ",
    // Numbers
    One: "ਇੱਕ", Two: "ਦੋ", Three: "ਤਿੰਨ", Four: "ਚਾਰ",
    Five: "ਪੰਜ", Six: "ਛੇ", Seven: "ਸੱਤ", Eight: "ਅੱਠ",
    // My Family
    Mother: "ਮਾਂ", Father: "ਪਿਤਾ", Sister: "ਭੈਣ", Brother: "ਭਰਾ",
    Grandmother: "ਦਾਦੀ", Grandfather: "ਦਾਦਾ", Baby: "ਬੱਚਾ", Friend: "ਦੋਸਤ",
    // Yummy Food
    Rice: "ਚੌਲ", Milk: "ਦੁੱਧ", Water: "ਪਾਣੀ", Bread: "ਬ੍ਰੈੱਡ",
    Egg: "ਅੰਡਾ", Sweet: "ਮਿਠਾਈ", Tea: "ਚਾਹ", "Ice cream": "ਆਈਸਕ੍ਰੀਮ",
    // Nature
    Sun: "ਸੂਰਜ", Moon: "ਚੰਦ", Star: "ਤਾਰਾ", Tree: "ਰੁੱਖ",
    Flower: "ਫੁੱਲ", Rain: "ਮੀਂਹ", River: "ਨਦੀ", Mountain: "ਪਹਾੜ",
  },
  "od-IN": {
    // Say Hello
    Hello: "ନମସ୍କାର", "Thank you": "ଧନ୍ୟବାଦ",
    "How are you?": "ଆପଣ କେମିତି ଅଛନ୍ତି?", "Good morning": "ଶୁଭ ସକାଳ",
    "Good night": "ଶୁଭ ରାତ୍ରି", "Let us play": "ଆସ ଖେଳିବା",
    "I am hungry": "ମୋତେ ଭୋକ ଲାଗୁଛି", "I love you": "ମୁଁ ତୁମକୁ ଭଲପାଏ",
    // Animals
    Dog: "କୁକୁର", Cat: "ବିଲେଇ", Cow: "ଗାଈ", Elephant: "ହାତୀ",
    Lion: "ସିଂହ", Monkey: "ମାଙ୍କଡ଼", Fish: "ମାଛ", Peacock: "ମୟୂର",
    // Fruits
    Mango: "ଆମ୍ବ", Banana: "କଦଳୀ", Apple: "ସେଓ", Grapes: "ଅଙ୍ଗୁର",
    Watermelon: "ତରଭୁଜ", Coconut: "ନଡ଼ିଆ", Pineapple: "ସପୁରୀ", Lemon: "ଲେମ୍ବୁ",
    // Colours
    "Red colour": "ଲାଲ ରଙ୍ଗ", "Blue colour": "ନୀଳ ରଙ୍ଗ", "Green colour": "ସବୁଜ ରଙ୍ଗ", "Yellow colour": "ହଳଦିଆ ରଙ୍ଗ",
    "Black colour": "କଳା ରଙ୍ଗ", "White colour": "ଧଳା ରଙ୍ଗ", "Purple colour": "ବାଇଗଣୀ ରଙ୍ଗ", "Brown colour": "ବାଦାମୀ ରଙ୍ଗ",
    // Numbers
    One: "ଏକ", Two: "ଦୁଇ", Three: "ତିନି", Four: "ଚାରି",
    Five: "ପାଞ୍ଚ", Six: "ଛଅ", Seven: "ସାତ", Eight: "ଆଠ",
    // My Family
    Mother: "ମା", Father: "ବାପା", Sister: "ଭଉଣୀ", Brother: "ଭାଇ",
    Grandmother: "ଜେଜେମା", Grandfather: "ଜେଜେବାପା", Baby: "ଶିଶୁ", Friend: "ସାଙ୍ଗ",
    // Yummy Food
    Rice: "ଭାତ", Milk: "କ୍ଷୀର", Water: "ପାଣି", Bread: "ପାଉଁରୁଟି",
    Egg: "ଅଣ୍ଡା", Sweet: "ମିଠା", Tea: "ଚା", "Ice cream": "ଆଇସକ୍ରିମ",
    // Nature
    Sun: "ସୂର୍ଯ୍ୟ", Moon: "ଚନ୍ଦ୍ର", Star: "ତାରା", Tree: "ଗଛ",
    Flower: "ଫୁଲ", Rain: "ବର୍ଷା", River: "ନଦୀ", Mountain: "ପର୍ବତ",
  },
};
