import { createContext, useContext, useState, ReactNode } from "react";

type Language = "en" | "ta" | "hi" | "te" | "ml" | "kn";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<string, Record<Language, string>> = {
  "app.name": {
    en: "AgriAI Connect",
    ta: "அக்ரிஏஐ கனெக்ட்",
    hi: "एग्रीएआई कनेक्ट",
    te: "అగ్రిఏఐ కనెక్ట్",
    ml: "അഗ്രിഎഐ കണക്റ്റ്",
    kn: "ಅಗ್ರಿಎಐ ಕನೆಕ್ಟ್",
  },
  "app.tagline": {
    en: "AI-Powered Smart Marketplace for Local Producers",
    ta: "உள்ளூர் உற்பத்தியாளர்களுக்கான AI-இயங்கும் ஸ்மார்ட் சந்தை",
    hi: "स्थानीय उत्पादकों के लिए AI-संचालित स्मार्ट मार्केटप्लेस",
    te: "స్థానిక ఉత్పత్తిదారుల కోసం AI-ఆధారిత స్మార్ట్ మార్కెట్",
    ml: "പ്രാദേശിക നിർമ്മാതാക്കൾക്കായുള്ള AI-പവർഡ് സ്മാർട്ട് മാർക്കറ്റ്",
    kn: "ಸ್ಥಳೀಯ ಉತ್ಪಾದಕರಿಗೆ AI-ಚಾಲಿತ ಸ್ಮಾರ್ಟ್ ಮಾರ್ಕೆಟ್",
  },
  "language.select": {
    en: "Select your language",
    ta: "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
    hi: "अपनी भाषा चुनें",
    te: "మీ భాషను ఎంచుకోండి",
    ml: "നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക",
    kn: "ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
  },
  "login.type": {
    en: "Choose your login type",
    ta: "உங்கள் உள்நுழைவு வகையைத் தேர்ந்தெடுக்கவும்",
    hi: "अपना लॉगिन प्रकार चुनें",
    te: "మీ లాగిన్ రకాన్ని ఎంచుకోండి",
    ml: "നിങ്ങളുടെ ലോഗിൻ തരം തിരഞ്ഞെടുക്കുക",
    kn: "ನಿಮ್ಮ ಲಾಗಿನ್ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
  },
  "producer.sell": {
    en: "Sell your products",
    ta: "உங்கள் பொருட்களை விற்கவும்",
    hi: "अपने उत्पाद बेचें",
    te: "మీ ఉత్పత్తులను విక్రయించండి",
    ml: "നിങ്ങളുടെ ഉൽപ്പന്നങ്ങൾ വിൽക്കുക",
    kn: "ನಿಮ್ಮ ಉತ್ಪನ್ನಗಳನ್ನು ಮಾರಾಟ ಮಾಡಿ",
  },
  "buyer.find": {
    en: "Find the best produce",
    ta: "சிறந்த பொருட்களைக் கண்டறியவும்",
    hi: "सर्वोत्तम उपज खोजें",
    te: "ఉత్తమ ఉత్పత్తులను కనుగొనండి",
    ml: "മികച്ച ഉൽപ്പന്നങ്ങൾ കണ്ടെത്തുക",
    kn: "ಉತ್ತಮ ಉತ್ಪನ್ನಗಳನ್ನು ಹುಡುಕಿ",
  },
  "continue": {
    en: "Continue",
    ta: "தொடரவும்",
    hi: "जारी रखें",
    te: "కొనసాగించండి",
    ml: "തുടരുക",
    kn: "ಮುಂದುವರಿಸಿ",
  },
  "login": {
    en: "Login",
    ta: "உள்நுழைவு",
    hi: "लॉगिन",
    te: "లాగిన్",
    ml: "ലോഗിൻ",
    kn: "ಲಾಗಿನ್",
  },
  "signup": {
    en: "Sign Up",
    ta: "பதிவு செய்க",
    hi: "साइन अप",
    te: "సైన్ అప్",
    ml: "സൈൻ അപ്പ്",
    kn: "ಸೈನ್ ಅಪ್",
  },
  "home": {
    en: "Home",
    ta: "முகப்பு",
    hi: "होम",
    te: "హోమ్",
    ml: "ഹോം",
    kn: "ಹೋಮ್",
  },
  "search": {
    en: "Search",
    ta: "தேடல்",
    hi: "खोज",
    te: "శోధన",
    ml: "തിരയൽ",
    kn: "ಹುಡುಕು",
  },
  "chat": {
    en: "Chat",
    ta: "அரட்டை",
    hi: "चैट",
    te: "చాట్",
    ml: "ചാറ്റ്",
    kn: "ಚಾಟ್",
  },
  "alerts": {
    en: "Alerts",
    ta: "எச்சரிக்கைகள்",
    hi: "अलर्ट",
    te: "హెచ్చరికలు",
    ml: "അലേർട്ടുകൾ",
    kn: "ಎಚ್ಚರಿಕೆಗಳು",
  },
  "profile": {
    en: "Profile",
    ta: "சுயவிவரம்",
    hi: "प्रोफ़ाइल",
    te: "ప్రొఫైల్",
    ml: "പ്രൊഫൈൽ",
    kn: "ಪ್ರೊಫೈಲ್",
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  const t = (key: string) => {
    const translation = translations[key];
    if (!translation) return key;
    return translation[language] || translation.en;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}