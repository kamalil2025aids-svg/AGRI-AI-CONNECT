export type SupportedLanguage = "en" | "ta" | "hi" | "te" | "ml" | "kn";

export interface TranslationDictionary {
  [key: string]: Record<SupportedLanguage, string>;
}

export const CROP_LOCAL_NAMES: Record<string, Record<SupportedLanguage, string>> = {
  "Beetroot": {
    en: "Beetroot",
    ta: "பீட்ரூட்",
    hi: "चुकंदर",
    te: "బీట్‌రూట్",
    ml: "ബീറ്റ്റൂട്ട്",
    kn: "ಬೀಟ್‌ರೂಟ್",
  },
  "Tomato": {
    en: "Tomato",
    ta: "தக்காளி",
    hi: "टमाटर",
    te: "టమోటా",
    ml: "തക്കാളി",
    kn: "ಟೊಮೇಟೊ",
  },
  "Potato": {
    en: "Potato",
    ta: "உருளைக்கிழங்கு",
    hi: "आलू",
    te: "బంగాళాదుంప",
    ml: "ഉരുളക്കിഴങ്ങ്",
    kn: "ಆಲೂಗಡ್ಡೆ",
  },
  "Onion": {
    en: "Onion",
    ta: "வெங்காயம்",
    hi: "प्याज",
    te: "ఉల్లిపాయ",
    ml: "സവാള",
    kn: "ಈರುಳ್ಳಿ",
  },
  "Carrot": {
    en: "Carrot",
    ta: "கேரட்",
    hi: "गाजर",
    te: "క్యారెట్",
    ml: "കാരറ്റ്",
    kn: "ಕ್ಯಾರೆಟ್",
  },
  "Brinjal": {
    en: "Brinjal",
    ta: "கத்தரிக்காய்",
    hi: "बैंगन",
    te: "వంకాయ",
    ml: "വഴുതനങ്ങ",
    kn: "ಬದನೆಕಾಯಿ",
  },
  "Cabbage": {
    en: "Cabbage",
    ta: "முட்டைக்கோஸ்",
    hi: "पत्तागोभी",
    te: "క్యాబేజీ",
    ml: "കാബേജ്",
    kn: "ಎಲೆಕೋಸು",
  },
  "Cauliflower": {
    en: "Cauliflower",
    ta: "காலிஃபிளவர்",
    hi: "फूलगोभी",
    te: "కాలీఫ్లవర్",
    ml: "കോളിഫ്ലവർ",
    kn: "ಹೂಕೋಸು",
  },
  "Green Beans": {
    en: "Green Beans",
    ta: "பீன்ஸ்",
    hi: "हरी फलियां",
    te: "బీన్స్",
    ml: "പയർ",
    kn: "ಹುರುಳಿಕಾಯಿ",
  },
  "Beans": {
    en: "Beans",
    ta: "பீன்ஸ்",
    hi: "फलियां",
    te: "బీన్స్",
    ml: "പയർ",
    kn: "ಹುರುಳಿ",
  },
  "Banana": {
    en: "Banana",
    ta: "வாழைப்பழம்",
    hi: "केला",
    te: "అరటిపండు",
    ml: "വാഴപ്പഴം",
    kn: "ಬಾಳೆಹಣ್ಣು",
  },
  "Apple": {
    en: "Apple",
    ta: "ஆப்பிள்",
    hi: "सेब",
    te: "యాపిల్",
    ml: "ആപ്പിൾ",
    kn: "ಸೇಬು",
  },
  "Mango": {
    en: "Mango",
    ta: "மாம்பழம்",
    hi: "आम",
    te: "మామిడి",
    ml: "മാമ്പഴം",
    kn: "ಮಾವಿನಹಣ್ಣು",
  },
  "Coconut": {
    en: "Coconut",
    ta: "தேங்காய்",
    hi: "नारियल",
    te: "కొబ్బరి",
    ml: "തേങ്ങ",
    kn: "ತೆಂಗಿನಕಾಯಿ",
  },
  "Tender Coconut": {
    en: "Tender Coconut",
    ta: "இளநீர்",
    hi: "डाब नारियल",
    te: "లేత కొబ్బరి",
    ml: "കരിക്ക്",
    kn: "ಎಳನೀರು",
  },
  "Orange": {
    en: "Orange",
    ta: "ஆரஞ்சு",
    hi: "संतरा",
    te: "నారింజ",
    ml: "ഓറഞ്ച്",
    kn: "ಕಿತ್ತಳೆ",
  },
  "Grapes": {
    en: "Grapes",
    ta: "திராட்சை",
    hi: "अंगूर",
    te: "ద్రాక్ష",
    ml: "മുന്തിരി",
    kn: "ದ್ರಾಕ್ಷಿ",
  },
  "Pomegranate": {
    en: "Pomegranate",
    ta: "மாதுளை",
    hi: "अनार",
    te: "దానిమ్మ",
    ml: "മാതളനാരങ്ങ",
    kn: "ದಾಳಿಂಬೆ",
  },
  "Jasmine Flower": {
    en: "Jasmine Flower",
    ta: "மல்லிகைப் பூ",
    hi: "चमेली के फूल",
    te: "మల్లెపూలు",
    ml: "മുല്ലപ്പൂവ്",
    kn: "ಮಲ್ಲಿಗೆ ಹೂವು",
  },
  "Rose": {
    en: "Rose",
    ta: "ரோஜா",
    hi: "गुलाब",
    te: "గులాబీ",
    ml: "റോസ്",
    kn: "ಗುಲಾಬಿ",
  },
  "Marigold": {
    en: "Marigold",
    ta: "சாமந்தி",
    hi: "गेंदा",
    te: "బంతిపూలు",
    ml: "ചെണ്ടുമല്ലി",
    kn: "ಚೆಂಡುಹೂವು",
  },
  "Crossandra": {
    en: "Crossandra",
    ta: "கனகாம்பரம்",
    hi: "अबोली",
    te: "కనకాంబరం",
    ml: "കനകാംബരം",
    kn: "ಕನಕಾಂಬರ",
  },
  "Chilli": {
    en: "Chilli",
    ta: "பச்சை மிளகாய்",
    hi: "हरी मिर्च",
    te: "పచ్చిమిర్చి",
    ml: "പച്ചമുളക്",
    kn: "ಹಸಿಮೆಣಸಿನಕಾಯಿ",
  },
  "Turmeric": {
    en: "Turmeric",
    ta: "மஞ்சள்",
    hi: "हल्दी",
    te: "పసుపు",
    ml: "മഞ്ഞൾ",
    kn: "ಅರಿಶಿನ",
  },
  "Ginger": {
    en: "Ginger",
    ta: "இஞ்சி",
    hi: "अदरक",
    te: "అల్లం",
    ml: "ഇഞ്ചി",
    kn: "ಶುಂಠಿ",
  },
  "Garlic": {
    en: "Garlic",
    ta: "பூண்டு",
    hi: "लहसुन",
    te: "వెల్లుల్లి",
    ml: "വെളുത്തുള്ളി",
    kn: "ಬೆಳ್ಳುಳ್ಳಿ",
  },
  "Cardamom": {
    en: "Cardamom",
    ta: "ஏலக்காய்",
    hi: "इलायची",
    te: "యాలకులు",
    ml: "ഏലം",
    kn: "ಏಲಕ್ಕಿ",
  },
  "Black Pepper": {
    en: "Black Pepper",
    ta: "கருப்பு மிளகு",
    hi: "काली मिर्च",
    te: "మిరియాలు",
    ml: "കുരുമുളക്",
    kn: "ಕಾಳುಮೆಣಸು",
  },
  "Paddy / Rice": {
    en: "Paddy / Rice",
    ta: "நெல் / அரிசி",
    hi: "धान / चावल",
    te: "వరి / బియ్యం",
    ml: "നെല്ല് / അരി",
    kn: "ಭತ್ತ / ಅಕ್ಕಿ",
  },
  "Wheat": {
    en: "Wheat",
    ta: "கோதுமை",
    hi: "गेहूं",
    te: "గోధుమ",
    ml: "ഗോതമ്പ്",
    kn: "ಗೋಧಿ",
  },
  "Corn": {
    en: "Corn",
    ta: "மக்காச்சோளம்",
    hi: "मक्का",
    te: "మొక్కజొన్న",
    ml: "ചോളം",
    kn: "ಮುಸುಕಿನ ಜೋಳ",
  },
  "Sugarcane": {
    en: "Sugarcane",
    ta: "கரும்பு",
    hi: "गन्ना",
    te: "చెరకు",
    ml: "കരിമ്പ്",
    kn: "ಕಬ್ಬು",
  },
  "Cotton": {
    en: "Cotton",
    ta: "பருத்தி",
    hi: "कपास",
    te: "పత్తి",
    ml: "പരുത്തി",
    kn: "ಹತ್ತಿ",
  },
  "Coffee": {
    en: "Coffee",
    ta: "காபி",
    hi: "कॉफी",
    te: "కాఫీ",
    ml: "കാപ്പി",
    kn: "ಕಾಫಿ",
  },
  "Tea": {
    en: "Tea",
    ta: "தேயிலை",
    hi: "चाय",
    te: "టీ",
    ml: "ചായ",
    kn: "ಚಹಾ",
  },
  "Mushroom": {
    en: "Mushroom",
    ta: "காளான்",
    hi: "मशरूम",
    te: "పుట్టగొడుగు",
    ml: "കൂൺ",
    kn: "ಅಣಬೆ",
  },
  "Honey": {
    en: "Honey",
    ta: "தேன்",
    hi: "शहद",
    te: "తేనె",
    ml: "തേൻ",
    kn: "ಜೇನುತುಪ್ಪ",
  },
  "Groundnut": {
    en: "Groundnut",
    ta: "வேர்க்கடலை",
    hi: "मूंगफली",
    te: "వేరుశనగ",
    ml: "നിലക്കടല",
    kn: "ಕಡಲೆಕಾಯಿ",
  },
  "Other Produce": {
    en: "Other Produce",
    ta: "பிற விளைபொருட்கள்",
    hi: "अन्य उत्पाद",
    te: "ఇతర పంటలు",
    ml: "മറ്റ് ഉൽപ്പന്നങ്ങൾ",
    kn: "ಇತರೆ ಬೆಳೆಗಳು",
  },
};

export function getLocalizedCropName(englishName: string, lang: string): string {
  const code = (lang || "en") as SupportedLanguage;
  if (code === "en") return englishName;

  for (const [key, map] of Object.entries(CROP_LOCAL_NAMES)) {
    if (englishName.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(englishName.toLowerCase())) {
      const translated = map[code];
      if (translated) {
        return translated;
      }
    }
  }
  return englishName;
}

export function getPureCropLocalName(englishName: string, lang: string): string {
  const code = (lang || "en") as SupportedLanguage;
  if (code === "en") return englishName;

  for (const [key, map] of Object.entries(CROP_LOCAL_NAMES)) {
    if (englishName.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(englishName.toLowerCase())) {
      return map[code] || englishName;
    }
  }
  return englishName;
}

