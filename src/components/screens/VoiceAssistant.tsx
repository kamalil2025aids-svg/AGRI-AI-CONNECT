import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApp } from "@/contexts/AppContext";
import {
  Mic,
  Square,
  Volume2,
  VolumeX,
  Send,
  Sparkles,
  ArrowLeft,
  Bot,
  User,
  CheckCircle,
  TrendingUp,
  ShieldCheck,
  RotateCcw,
  LogIn,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { speakTextInLang } from "@/lib/speechUtils";

type SupportedLang = "en" | "ta" | "hi" | "te" | "ml" | "kn";

interface LangOption {
  code: SupportedLang;
  speechCode: string;
  name: string;
  native: string;
  flag: string;
  greeting: string;
  listeningText: string;
  tapToSpeak: string;
  placeholder: string;
  suggestions: string[];
}

const LANGUAGES: Record<SupportedLang, LangOption> = {
  ta: {
    code: "ta",
    speechCode: "ta-IN",
    name: "Tamil",
    native: "தமிழ்",
    flag: "🇮🇳",
    greeting: "வணக்கம்! நான் உங்கள் விவசாய AI வாய்ஸ் உதவியாளர். விலை, தேவை அல்லது லாகின் செய்ய என்னிடம் கேளுங்கள்.",
    listeningText: "கேட்கிறது... தமிழில் பேசுங்கள்",
    tapToSpeak: "மைக் தட்டி பேசவும்",
    placeholder: "தமிழில் பேசவும் அல்லது தட்டச்சு செய்யவும்...",
    suggestions: [
      "வாழைப்பழ இன்றைய விலை என்ன?",
      "தயாரிப்பாளராக லாகின் செய்",
      "கோயம்புத்தூரில் தேவை எப்படி?",
      "பயிர் தரம் பரிசோதிப்பது எப்படி?",
    ],
  },
  hi: {
    code: "hi",
    speechCode: "hi-IN",
    name: "Hindi",
    native: "हिंदी",
    flag: "🇮🇳",
    greeting: "नमस्ते! मैं आपका एग्री एआई वॉयस असिस्टेंट हूँ। मंडी भाव, मांग या लॉगिन के बारे में पूछें।",
    listeningText: "सुन रहा हूँ... हिंदी में बोलें",
    tapToSpeak: "माइक दबाकर बोलें",
    placeholder: "हिंदी में बोलें या टाइप करें...",
    suggestions: [
      "आज का केला मंडी भाव क्या है?",
      "निर्माता लॉगिन करें",
      "कोयंबटूर में मांग कैसी है?",
      "फसल की गुणवत्ता कैसे जांचें?",
    ],
  },
  te: {
    code: "te",
    speechCode: "te-IN",
    name: "Telugu",
    native: "తెలుగు",
    flag: "🇮🇳",
    greeting: "నమస్కారం! నేను మీ వ్యవసాయ AI వాయిస్ అసిస్టెంట్‌ని. మార్కెట్ ధరలు, డిమాండ్ లేదా లాగిన్ గురించి అడగండి.",
    listeningText: "వింటున్నాను... తెలుగులో మాట్లాడండి",
    tapToSpeak: "మైక్ నొక్కి మాట్లాడండి",
    placeholder: "తెలుగులో మాట్లాడండి లేదా టైప్ చేయండి...",
    suggestions: [
      "ఈరోజు అరటి మార్కెట్ ధర ఎంత?",
      "ప్రొడ్యూసర్‌గా లాగిన్ చేయండి",
      "మార్కెట్లో డిమాండ్ ఎలా ఉంది?",
      "పంట నాణ్యతను ఎలా తనిఖీ చేయాలి?",
    ],
  },
  ml: {
    code: "ml",
    speechCode: "ml-IN",
    name: "Malayalam",
    native: "മലയാളം",
    flag: "🇮🇳",
    greeting: "നമസ്കാരം! ഞാൻ നിങ്ങളുടെ അഗ്രി എഐ വോയ്സ് അസിസ്റ്റന്റാണ്. വിപണി വില, ആവശ്യക്കാർ, ലോഗിൻ എന്നിവ ചോദിക്കാം.",
    listeningText: "കേൾക്കുന്നു... മലയാളത്തിൽ സംസാരിക്കൂ",
    tapToSpeak: "മൈക്ക് തൊട്ടു സംസാരിക്കൂ",
    placeholder: "മലയാളത്തിൽ സംസാരിക്കൂ അല്ലെങ്കിൽ ടൈപ്പ് ചെയ്യൂ...",
    suggestions: [
      "ഇന്നത്തെ വാഴപ്പഴ വിപണി വില എത്ര?",
      "പ്രൊഡ്യൂസർ ലോഗിൻ ചെയ്യുക",
      "ഡിമാൻഡ് വിവരങ്ങൾ എന്തൊക്കെ?",
      "വിളയുടെ ഗുണനിലവാരം എങ്ങനെ പരിശോധിക്കാം?",
    ],
  },
  kn: {
    code: "kn",
    speechCode: "kn-IN",
    name: "Kannada",
    native: "ಕನ್ನಡ",
    flag: "🇮🇳",
    greeting: "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಕೃಷಿ AI ಧ್ವನಿ ಸಹಾಯಕ. ಮಾರುಕಟ್ಟೆ ದರ, ಬೇಡಿಕೆ ಅಥವಾ ಲಾಗಿನ್ ಬಗ್ಗೆ ನನ್ನನ್ನು ಕೇಳಿ.",
    listeningText: "ಆಲಿಸುತ್ತಿದೆ... ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ",
    tapToSpeak: "ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ",
    placeholder: "ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ...",
    suggestions: [
      "ಇಂದಿನ ಬಾಳೆಹಣ್ಣು ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಎಷ್ಟು?",
      "ಉತ್ಪಾದಕರಾಗಿ ಲಾಗಿನ್ ಮಾಡಿ",
      "ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಬೇಡಿಕೆ ಹೇಗಿದೆ?",
      "ಬೆಳೆಯ ಗುಣಮಟ್ಟ ಹೇಗೆ ಪರಿಶೀಲಿಸುವುದು?",
    ],
  },
  en: {
    code: "en",
    speechCode: "en-IN",
    name: "English",
    native: "English",
    flag: "🇬🇧",
    greeting: "Hello! I am your AgriAI Voice Assistant. Ask me about mandi prices, demand forecasts, crop quality, or say 'Login as Producer'.",
    listeningText: "Listening... speak now in English",
    tapToSpeak: "Tap & Speak",
    placeholder: "Speak or type your question...",
    suggestions: [
      "What is today's Banana mandi price?",
      "Login as Producer",
      "Where is high buyer demand?",
      "How to prevent crop spoilage?",
    ],
  },
};

interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  lang: SupportedLang;
  action?: "login_producer" | "show_prices" | "show_demand" | "show_quality" | "add_product";
  time: string;
}

// Detect language from text (script or transliteration)
function detectLanguage(text: string, currentLang: SupportedLang): SupportedLang {
  if (!text) return currentLang;
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 0x0b80 && code <= 0x0bff) return "ta";
    if (code >= 0x0900 && code <= 0x097f) return "hi";
    if (code >= 0x0c00 && code <= 0x0c7f) return "te";
    if (code >= 0x0d00 && code <= 0x0d7f) return "ml";
    if (code >= 0x0c80 && code <= 0x0cff) return "kn";
  }

  const t = text.toLowerCase();
  if (/\b(vanakkam|vilai|enna|thakkali|vazhaipazham|nandri|eppadi|enga)\b/.test(t)) return "ta";
  if (/\b(namaste|bhav|kya|daam|kitna|fasal|kisan|dhanyawad|kahan|aaj)\b/.test(t)) return "hi";
  if (/\b(namaskaram|dhara|enta|ekkada|panta|dhanyavadamulu)\b/.test(t)) return "te";
  if (/\b(namaskaram|vila|ethra|evide|nanni|krishi)\b/.test(t)) return "ml";
  if (/\b(namaskara|bele|eshtu|elli|dhanyavada)\b/.test(t)) return "kn";

  return currentLang;
}

interface CropKnowledge {
  en: string;
  ta: string;
  hi: string;
  te: string;
  ml: string;
  kn: string;
  aliases: string[];
  priceRange: string;
  mandiPrice: string;
  demand: string;
  shelfLife: string;
  yieldPerAcre: string;
  breakEven: string;
}

const LOCAL_CROP_KNOWLEDGE: Record<string, CropKnowledge> = {
  tomato: {
    en: "Tomato", ta: "தக்காளி", hi: "टमाटर", te: "టమోటా", ml: "തക്കാളി", kn: "ಟೊಮೆಟೊ",
    aliases: ["tomato", "tomatoes", "thakkali", "tamatar", "tamator", "தக்காளி", "टमाटर", "టమోటా", "തക്കാളി", "ಟೊಮೆಟೊ"],
    priceRange: "₹40 - ₹46 / kg",
    mandiPrice: "₹44 / kg (Koyambedu Wholesale Yard)",
    demand: "Very High (+35% regional demand spike)",
    shelfLife: "5 - 7 days at 12-15°C",
    yieldPerAcre: "12,000 kg",
    breakEven: "₹7.92 / kg"
  },
  banana: {
    en: "Banana", ta: "வாழைப்பழம்", hi: "கேலா", te: "అరటి", ml: "വാഴപ്പഴം", kn: "ಬಾಳೆಹಣ್ಣು",
    aliases: ["banana", "bananas", "vazhai", "vazhaipazham", "kela", "arati", "வாழைப்பழம்", "வாழை", "केला", "అరటి", "വാഴപ്പഴം", "ಬಾಳೆಹಣ್ಣು"],
    priceRange: "₹26 - ₹32 / kg",
    mandiPrice: "₹28 / kg (Coimbatore APMC Mandi)",
    demand: "High (+28% festive & retail demand)",
    shelfLife: "6 - 8 days in cool ambient ventilated crates",
    yieldPerAcre: "15,000 kg",
    breakEven: "₹7.33 / kg"
  },
  beetroot: {
    en: "Beetroot", ta: "பீட்ரூட்", hi: "चुकंदर", te: "బీట్‌రూట్", ml: "ബീറ്റ്‌റൂട്ട്", kn: "ಬೀಟ್‌ರೂಟ್",
    aliases: ["beetroot", "beet", "beetroots", "chukandar", "பீட்ரூட்", "चुकंदर", "బీట్‌రూట్", "ബീറ്റ്‌റൂട്ട്", "ಬೀಟ್‌ರೂಟ್"],
    priceRange: "₹34 - ₹42 / kg",
    mandiPrice: "₹38 / kg (Ooty Nilgiris Table Grade)",
    demand: "High (+18% hotel and juice demand)",
    shelfLife: "10 - 14 days in dry ventilated crates",
    yieldPerAcre: "8,500 kg",
    breakEven: "₹7.65 / kg"
  },
  onion: {
    en: "Onion", ta: "வெங்காயம்", hi: "प्याज", te: "ఉల్లిపాయ", ml: "ഉള്ളി", kn: "ಈರುಳ್ಳಿ",
    aliases: ["onion", "onions", "vengayam", "shallot", "shallots", "pyaz", "pyaaz", "வெங்காயம்", "சின்ன வெங்காயம்", "प्याज", "ఉల్లిపాయ", "ഉള്ളി", "ಈರುಳ್ಳಿ"],
    priceRange: "₹34 - ₹42 / kg",
    mandiPrice: "₹38 / kg (Bellary & Nashik Grade A)",
    demand: "Very High (Staple domestic daily requirement)",
    shelfLife: "20 - 30 days in dry shaded aerated storage",
    yieldPerAcre: "9,000 kg",
    breakEven: "₹8.00 / kg"
  },
  potato: {
    en: "Potato", ta: "உருளைக்கிழங்கு", hi: "आलू", te: "బంగాళాదుంప", ml: "உരുളക്കിഴങ്ങ്", kn: "ಆಲೂಗಡ್ಡೆ",
    aliases: ["potato", "potatoes", "urulaikilangu", "urulai", "aaloo", "aalu", "உருளைக்கிழங்கு", "உருளை", "आलू", "బంగాళాదుంప", "ഉരുളക്കിഴങ്ങ്", "ಆಲೂಗಡ್ಡೆ"],
    priceRange: "₹28 - ₹34 / kg",
    mandiPrice: "₹32 / kg (Mettupalayam Nilgiris Yard)",
    demand: "High (Processing & retail demand)",
    shelfLife: "25 - 40 days in cool dark dry ventilated storage",
    yieldPerAcre: "11,000 kg",
    breakEven: "₹7.09 / kg"
  },
  carrot: {
    en: "Carrot", ta: "கேரட்", hi: "गाजर", te: "క్యారెట్", ml: "കാരറ്റ്", kn: "ಕ್ಯಾರೆಟ್",
    aliases: ["carrot", "carrots", "gajar", "கேரட்", "गाजर", "క్యారెట్", "കാരറ്റ്", "ಕ್ಯಾರೆಟ್"],
    priceRange: "₹38 - ₹45 / kg",
    mandiPrice: "₹42 / kg (Nilgiris Table Grade A)",
    demand: "High (+22% retail grocery orders)",
    shelfLife: "8 - 12 days at 4-8°C with high humidity",
    yieldPerAcre: "9,500 kg",
    breakEven: "₹7.15 / kg"
  },
  coconut: {
    en: "Coconut", ta: "தேங்காய்", hi: "நாரியல்", te: "కొబ్బరికాయ", ml: "തേങ്ങ", kn: "ತೆಂಗಿನಕಾಯಿ",
    aliases: ["coconut", "coconuts", "thengai", "tender coconut", "elaneer", "nariyal", "தேங்காய்", "இளநீர்", "நாரியல்", "కొబ్బరికాయ", "తేങ്ങ", "ತೆಂಗಿನಕಾಯಿ"],
    priceRange: "₹32 - ₹36 / pc",
    mandiPrice: "₹34 / pc (Pollachi Regulated Market)",
    demand: "Very High (Copra processing and wholesale)",
    shelfLife: "45 - 60 days husked dry storage",
    yieldPerAcre: "4,500 nuts",
    breakEven: "₹11.55 / pc"
  },
  jasmine: {
    en: "Jasmine Flower", ta: "மல்லிகைப் பூ", hi: "चमेली", te: "మల్లెపూలు", ml: "മുല്ലപ്പൂ", kn: "ಮಲ್ಲಿಗೆ",
    aliases: ["jasmine", "jasmine flower", "malligai", "malli", "chameli", "மல்லிகை", "மல்லிகைப் பூ", "மல்லி", "चमेली", "మల్లెపూలు", "മുല്ലപ്പൂ", "ಮಲ್ಲಿಗೆ"],
    priceRange: "₹360 - ₹440 / kg",
    mandiPrice: "₹400 / kg (Madurai Flower Mandi)",
    demand: "Very High (Festivals and temple ceremonies)",
    shelfLife: "1 - 2 days (refrigerated thermocol box)",
    yieldPerAcre: "1,800 kg",
    breakEven: "₹47.22 / kg"
  },
  mango: {
    en: "Mango", ta: "மாம்பழம்", hi: "आम", te: "మామిడి", ml: "മാമ്പഴം", kn: "ಮಾವು",
    aliases: ["mango", "mangoes", "mambazham", "aam", "மாம்பழம்", "மாங்காய்", "आम", "మామిడి", "മാമ്പഴം", "ಮಾವು"],
    priceRange: "₹40 - ₹60 / kg",
    mandiPrice: "₹45 / kg (Salem & Dharmapuri Mandi)",
    demand: "High (Table fruit & pulp extraction)",
    shelfLife: "7 - 10 days in dry shade",
    yieldPerAcre: "6,000 kg",
    breakEven: "₹10.00 / kg"
  },
  pineapple: {
    en: "Pineapple", ta: "அன்னாசிப்பழம்", hi: "अनानास", te: "అనాసపండు", ml: "കൈതച്ചക്ക", kn: "ಅನಾನಸ್",
    aliases: ["pineapple", "pineapples", "annasi", "ananas", "அன்னாசி", "அன்னாசிப்பழம்", "अनानास", "అనాసపండు", "കൈതച്ചക്ക", "ಅನಾನಸ್"],
    priceRange: "₹32 - ₹38 / kg",
    mandiPrice: "₹35 / kg (Vazhakulam GI Grade)",
    demand: "High (Culinary & fresh beverage demand)",
    shelfLife: "8 - 12 days at 10-14°C",
    yieldPerAcre: "8,000 kg",
    breakEven: "₹9.37 / kg"
  },
  brinjal: {
    en: "Brinjal", ta: "கத்தரிக்காய்", hi: "बैंगन", te: "వంకాయ", ml: "വഴുതന", kn: "ಬದನೆಕಾಯಿ",
    aliases: ["brinjal", "eggplant", "kathirikai", "baingan", "கத்தரிக்காய்", "बैंगन", "వంకాయ", "വഴുതന", "ಬದನೆಕಾಯಿ"],
    priceRange: "₹28 - ₹36 / kg",
    mandiPrice: "₹32 / kg (Oddanchatram Mandi)",
    demand: "Steady daily vegetable market demand",
    shelfLife: "4 - 6 days in cool ambient shade",
    yieldPerAcre: "10,000 kg",
    breakEven: "₹6.50 / kg"
  }
};

function extractCropFromQuery(query: string): CropKnowledge | null {
  const q = (query || "").toLowerCase();
  for (const key of Object.keys(LOCAL_CROP_KNOWLEDGE)) {
    const info = LOCAL_CROP_KNOWLEDGE[key];
    for (const alias of info.aliases) {
      if (q.includes(alias.toLowerCase())) {
        return info;
      }
    }
  }
  return null;
}

// Knowledge response generation matching user's exact language and exact crop
function generateLocalReply(
  query: string,
  lang: SupportedLang,
  fallbackProductName: string
): { reply: string; action?: ChatMessage["action"]; detectedCropName?: string } {
  const q = query.toLowerCase();

  // 1. EXTRACT CROP SPECIFICALLY FROM QUERY FIRST
  const detectedCrop = extractCropFromQuery(query);
  const crop = detectedCrop || extractCropFromQuery(fallbackProductName) || LOCAL_CROP_KNOWLEDGE["tomato"];
  const cropLocal = crop[lang] || crop.en;
  const cropEn = crop.en;

  // 2. DETERMINE EXACT USER INTENT
  const isLogin = /\b(login|signin|sign in|லாகின்|लॉगिन|లాగిన్|ലോഗിൻ|ಲಾಗಿನ್|producer login)\b/i.test(q);
  const isAddOrSell = /\b(new |add |sell |list |want to sell|i have|crop list|புதிய|சேர்க்க|விற்பனை|பதிவேற்ற|नया|बेचना|जोड़ना|కొత్త|అమ్మకం|പുതിയ|വിൽപ്പന|ಹೊಸ|ಮಾರಾಟ)\b/i.test(q);
  const isPrice = /\b(price|rate|cost|mandi|bhav|vilai|daam|how much|விலை|விகிதம்|भाव|दर|दाम|ధర|రేటు|വില|നിരക്ക്|ಬೆಲೆ|ದರ|₹)\b/i.test(q);
  const isDemand = /\b(demand|buyer|who wants|market|need|inquiry|தேவை|வாங்குபவர்|மார்க்கெட்|मांग|खरीदार|बाजार|డిమాండ్|కొనుగోలుదారు|ആവശ്യം|വാങ്ങുന്നവർ|ಬೇಡಿಕೆ)\b/i.test(q);
  const isQuality = /\b(quality|grade|grading|scanner|optical|defect|fresh|தரம்|கிரேடு|ஸ்கேனர்|गुणवत्ता|ग्रेड|నాణ్యత|നിലവാരം|ಗುಣಮಟ್ಟ)\b/i.test(q);
  const isSpoilage = /\b(spoil|waste|shelf life|rot|keep fresh|storage|store|அழுகாமல்|வீணாகாமல்|ஆயுட்காலம்|பாதுகாக்க|खराब|बर्बाद|शेल्फ लाइफ|भंडारण|కుళ్ళిపోవడం|കേടാകുന്നത്)\b/i.test(q);
  const isSimulation = /\b(simulate|simulation|what if|profit|acre|acres|yield|உருவகப்படுத்துதல்|லாபம்|ஏக்கர்|மகசூல்|सिमुलेशन|मुनाफा|उपज|సిమ్యులేషన్|లాభం)\b/i.test(q);
  const isHarvest = /\b(harvest|when to pick|mature|maturity|picking|அறுவடை|பறிக்க|முதிர்ச்சி|कटाई|तोड़ना|కోత|വിളവെടുപ്പ്)\b/i.test(q);
  const isGreeting = /\b(hello|hi|vanakkam|namaste|hey|good morning|வணக்கம்|நமஸ்காரம்|नमस्ते|प्रणाम|నమస్కారం|നമസ്കാരം|ನಮಸ್ಕಾರ)\b/i.test(q);

  if (isLogin) {
    const textByLang: Record<SupportedLang, string> = {
      ta: `வணக்கம் தயாரிப்பாளர் அவர்களே! உங்களை வெற்றிகரமாக லாகின் செய்கிறேன். உங்கள் ${cropLocal} அறுவடையை இப்போது எளிதாக பதிவிடலாம்.`,
      hi: `नमस्ते किसान भाई! मैं आपको प्रोड्यूसर के रूप में लॉगिन कर रहा हूँ। अब आप अपनी ${cropLocal} फसल आसानी से बेच सकते हैं।`,
      te: `నమస్కారం రైతు సోదరులారా! మిమ్మల్ని ప్రొడ్యూసర్‌గా లాగిన్ చేస్తున్నాను. మీ ${cropLocal} పంటను ఇప్పుడు విక్రయించవచ్చు.`,
      ml: `നമസ്കാരം കർഷക സുഹൃത്തേ! നിങ്ങളെ പ്രൊഡ്യൂസർ ആയി ലോഗിൻ ചെയ്യുന്നു. നിങ്ങളുടെ ${cropLocal} വിളകൾ ലിസ്റ്റ് ചെയ്യാം.`,
      kn: `ನಮಸ್ಕಾರ ರೈತ ಬಾಂಧವರೇ! ನಿಮ್ಮನ್ನು ಉತ್ಪಾದಕರಾಗಿ ಲಾಗಿನ್ ಮಾಡಲಾಗುತ್ತಿದೆ. ನಿಮ್ಮ ${cropLocal} ಬೆಳೆ ಈಗ ಸೇರಿಸಬಹುದು.`,
      en: `Welcome Producer! Successfully logging you into AgriAI Connect. You can now manage your ${cropEn} listings and buyers.`,
    };
    return { reply: textByLang[lang], action: "login_producer", detectedCropName: cropEn };
  }

  if (isAddOrSell) {
    const textByLang: Record<SupportedLang, string> = {
      ta: `புரிந்துகொண்டேன்! புதிய ${cropLocal} விற்பனை பதிவை உருவாக்குகிறேன். இன்றைய மொத்த சந்தை விலை ${crop.mandiPrice} (${crop.priceRange}) ஆக உள்ளது. தேவை மிக அதிகம்! உங்கள் அறுவடை அளவை உள்ளிட்டு உடனடியாக வாங்குபவர்களை அடையலாம்.`,
      hi: `समझ गया! नया ${cropLocal} लिस्ट करने के लिए तैयार है। आज मंडी में थोक भाव ${crop.priceRange} चल रहा है (${crop.mandiPrice})। अपनी फसल की मात्रा डालकर आप सीधे सत्यापित खरीदारों से जुड़ सकते हैं।`,
      te: `అర్థమైంది! కొత్త ${cropLocal} పంటను నమోదు చేస్తున్నాను. ప్రస్తుత మార్కెట్ ధర ${crop.priceRange}. మీ పంట పరిమాణాన్ని నమోదు చేసి నేరుగా కొనుగోలుదారులతో కనెక్ట్ అవ్వండి.`,
      ml: `ശരി മനസ്സിലായി! പുതിയ ${cropLocal} വിൽക്കാൻ ലിസ്റ്റ് ചെയ്യാം. ഇന്നത്തെ വിപണി നിരക്ക് ${crop.priceRange} ആണ്. വാങ്ങാൻ നിരവധി ആളുകൾ തയ്യാറാണ്.`,
      kn: `ತಿಳಿದಿದೆ! ಹೊಸ ${cropLocal} ಬೆಳೆಯನ್ನು ಮಾರಾಟ ಪಟ್ಟಿಗೆ ಸೇರಿಸಲಾಗುತ್ತಿದೆ. ಇಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ${crop.priceRange}. ಖರೀದಿದಾರರಿಗೆ ನೇರವಾಗಿ ಮಾರಾಟ ಮಾಡಬಹುದು.`,
      en: `Got it! Ready to list your new ${cropEn} harvest. Today's wholesale rate is ${crop.priceRange} (${crop.mandiPrice}) with ${crop.demand}. You can set your batch quantity and publish your listing.`,
    };
    return { reply: textByLang[lang], action: "add_product", detectedCropName: cropEn };
  }

  if (isPrice) {
    const textByLang: Record<SupportedLang, string> = {
      ta: `இன்று ${cropLocal} சந்தை விலை: ${crop.priceRange}. ${crop.mandiPrice}. இன்றைய தேவை நிலை: ${crop.demand}.`,
      hi: `आज ${cropLocal} का मंडी भाव ${crop.priceRange} है। ${crop.mandiPrice}। वर्तमान मांग: ${crop.demand}।`,
      te: `ఈరోజు ${cropLocal} మార్కెట్ ధర: ${crop.priceRange}. ${crop.mandiPrice}. డిమాండ్ ఎక్కువగా ఉంది!`,
      ml: `ഇന്ന് ${cropLocal} വിപണി വില ${crop.priceRange} ആണ്. ${crop.mandiPrice}. മികച്ച വിപണി ലഭ്യതയുണ്ട്.`,
      kn: `ಇಂದು ${cropLocal} ಮಾರುಕಟ್ಟೆ ದರ ${crop.priceRange} ಆಗಿದೆ. ${crop.mandiPrice}. ಬೇಡಿಕೆ ಉತ್ತಮವಾಗಿದೆ!`,
      en: `Today, fresh ${cropEn} is trading at ${crop.priceRange} (${crop.mandiPrice}). Market demand is currently ${crop.demand}.`,
    };
    return { reply: textByLang[lang], action: "show_prices", detectedCropName: cropEn };
  }

  if (isDemand) {
    const textByLang: Record<SupportedLang, string> = {
      ta: `${cropLocal} விளைபொருளுக்கான இன்றைய தேவை: ${crop.demand}. கோயம்புத்தூர் மற்றும் சென்னை மண்டலங்களில் உள்ள பல்பொருள் அங்காடிகள் மற்றும் மொத்த வியாபாரிகள் தரம் A & B கொள்முதலுக்கு தயாராக உள்ளனர்.`,
      hi: `${cropLocal} के लिए आज खरीदारों की मांग ${crop.demand} है। सुपरमार्केट्स और थोक व्यापारी ग्रेड A और B लॉट खरीदने के लिए सक्रिय रूप से तैयार हैं।`,
      te: `${cropLocal} కొనుగోలుదారుల డిమాండ్ ఈరోజు ${crop.demand}గా ఉంది. స్థానిక వ్యాపారులు కొనుగోలు చేయడానికి సిద్ధంగా ఉన్నారు.`,
      ml: `${cropLocal} ഉൽപ്പന്നങ്ങൾക്ക് ഇന്ന് മികച്ച ആവശ്യക്കാരുണ്ട് (${crop.demand}). നേരിട്ട് ഓർഡറുകൾ ലഭിക്കാൻ നല്ല അവസരം.`,
      kn: `${cropLocal} ಬೆಳೆಗೆ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಉತ್ತಮ ಬೇಡಿಕೆ ಇದೆ (${crop.demand}). ಸಗಟು ವ್ಯಾಪಾರಿಗಳು ಖರೀದಿಸಲು ಸಿದ್ಧರಾಗಿದ್ದಾರೆ.`,
      en: `Buyer demand for ${cropEn} is currently ${crop.demand}. Supermarkets, restaurants, and wholesale merchants have active procurement orders ready.`,
    };
    return { reply: textByLang[lang], action: "show_demand", detectedCropName: cropEn };
  }

  if (isQuality) {
    const textByLang: Record<SupportedLang, string> = {
      ta: `உங்கள் ${cropLocal} தரத்தை கேமரா மூலம் ஸ்கேன் செய்து கிரேடு A சான்றிதழ் பெறுங்கள். இதற்கு ${crop.shelfLife} அடுக்கு வாழ்க்கை (Shelf Life) உத்தரவாதம் உண்டு.`,
      hi: `अपनी ${cropLocal} फसल को कैमरा से स्कैन करके ग्रेड A सर्टिफिकेट प्राप्त करें। यह ${crop.shelfLife} तक ताज़ा रहेगी।`,
      te: `మీ ${cropLocal} నాణ్యతను కెమెరా ద్వారా స్కాన్ చేసి గ్రేడ్ A సర్టిఫికేట్ పొందండి. ఇది ${crop.shelfLife} వరకు తాజాగా ఉంటుంది.`,
      ml: `നിങ്ങളുടെ ${cropLocal} വിളയുടെ ഗുണനിലവാരം ക്യാമറ വഴി സ്കാൻ ചെയ്ത് ഗ്രേഡ് എ സർട്ടിഫിക്കറ്റ് സ്വന്തമാക്കൂ.`,
      kn: `ಕ್ಯಾಮೆರಾ ಸ್ಕ್ಯಾನ್ ಬಳಸಿ ನಿಮ್ಮ ${cropLocal} ಬೆಳೆಗೆ ಗ್ರೇಡ್ ಎ ಪ್ರಮಾಣಪತ್ರ ಪಡೆಯಿರಿ. ${crop.shelfLife} ಶೆಲ್ಫ್ ಲೈಫ್ ಲಭ್ಯವಿದೆ.`,
      en: `Scan your ${cropEn} harvest with our AI camera to verify Grade A status with guaranteed ${crop.shelfLife} shelf life.`,
    };
    return { reply: textByLang[lang], action: "show_quality", detectedCropName: cropEn };
  }

  if (isSpoilage) {
    const textByLang: Record<SupportedLang, string> = {
      ta: `${cropLocal} சேமிப்பு மற்றும் ஆயுட்காலம்: ${crop.shelfLife}. வீணாவதைத் தடுக்க தரம் குறைந்த விளைபொருட்களை பதப்படுத்தும் தொழிற்சாலைகளுக்கு வழங்கி மாற்று மதிப்பு பெறலாம்.`,
      hi: `${cropLocal} की शेल्फ लाइफ: ${crop.shelfLife}। फसल को खराब होने से बचाने के लिए हवादार जगह पर रखें या प्रोसेसिंग यूनिट्स को बेचें।`,
      te: `${cropLocal} నిల్వ మరియు షెల్ఫ్ లైఫ్: ${crop.shelfLife}. పంట పాడవకుండా సరైన ఉష్ణోగ్రత వద్ద నిల్వ చేయండి.`,
      ml: `${cropLocal} വിളകളുടെ ആയുസ്സ്: ${crop.shelfLife}. ശരിയായ രീതിയിൽ തണുത്ത സ്ഥലങ്ങളിൽ സൂക്ഷിക്കുക.`,
      kn: `${cropLocal} ಬಾಳಿಕೆ ಅವಧಿ: ${crop.shelfLife}. ಹಾಳಾಗುವುದನ್ನು ತಡೆಯಲು ಸರಿಯಾದ ತಾಪಮಾನದಲ್ಲಿ ಶೇಖರಿಸಿ.`,
      en: `Fresh ${cropEn} storage & shelf life: ${crop.shelfLife}. To prevent spoilage and salvage value, consider food processing or dehydrated storage.`,
    };
    return { reply: textByLang[lang], detectedCropName: cropEn };
  }

  if (isSimulation) {
    const textByLang: Record<SupportedLang, string> = {
      ta: `${cropLocal} 1 ஏக்கர் உருவகப்படுத்துதல்: எதிர்பார்க்கப்படும் மகசூல் ${crop.yieldPerAcre}, சமநிலை விலை ${crop.breakEven}. சிறந்த மேலாண்மையில் +25% அதிக லாபம் ஈட்டலாம்.`,
      hi: `${cropLocal} 1 एकड़ सिमुलेशन: सामान्य उपज ${crop.yieldPerAcre}, ब्रेक-इवन दर ${crop.breakEven} है। बेहतर योजना से +25% अधिक लाभ संभव है।`,
      te: `${cropLocal} 1 ఎకరం సిమ్యులేషన్: అంచనా దిగుబడి ${crop.yieldPerAcre}, బ్రేక్-ఈవెన్ ధర ${crop.breakEven}.`,
      ml: `${cropLocal} 1 ഏക്കർ കൃഷി രീതി: പ്രതീക്ഷിക്കുന്ന വിളവ് ${crop.yieldPerAcre}, ബ്രേക്ക് ഈവൻ നിരക്ക് ${crop.breakEven}.`,
      kn: `${cropLocal} 1 ಎಕರೆ ಕೃಷಿ ಸಿಮ್ಯುಲೇಶನ್: ನಿರೀಕ್ಷಿತ ಇಳುವರಿ ${crop.yieldPerAcre}, ಸಮತೋಲನ ಬೆಲೆ ${crop.breakEven}.`,
      en: `Farm Simulation for ${cropEn}: 1 Acre benchmark yield is ${crop.yieldPerAcre} with break-even price of ${crop.breakEven}. High yield agronomy adds +25% profit.`,
    };
    return { reply: textByLang[lang], detectedCropName: cropEn };
  }

  if (isHarvest) {
    const textByLang: Record<SupportedLang, string> = {
      ta: `${cropLocal} அறுவடை ஆலோசனை: தொலைதூர சந்தைகளுக்கு உறுதியான தொடக்க நிலையிலும், உள்ளூர் சில்லறை விற்பனைக்கு முழு முதிர்ச்சி அடைந்த நிலையிலும் அறுவடை செய்யவும்.`,
      hi: `${cropLocal} कटाई सलाह: दूर की मंडियों के लिए शुरुआती परिपक्व अवस्था में और स्थानीय बिक्री के लिए पूरी तरह पकी फसल तोड़ें।`,
      te: `${cropLocal} కోత సలహా: దూరపు మార్కెట్ల కోసం కొద్దిగా పచ్చిగా ఉన్నప్పుడే కోయండి.`,
      ml: `${cropLocal} വിളവെടുപ്പ് സമയം: ദൂരെയുള്ള ചന്തകളിൽ എത്തിക്കാൻ പാകമാകുന്നതിന് മുൻപ് വിളവെടുക്കുക.`,
      kn: `${cropLocal} ಕೊಯ್ಲು ಸಲಹೆ: ದೂರದ ಮಾರುಕಟ್ಟೆಗಳಿಗೆ ಮುಂಚಿತವಾಗಿ ಮತ್ತು ಸ್ಥಳೀಯ ಮಾರಾಟಕ್ಕೆ ಪೂರ್ಣ ಪಕ್ವವಾದಾಗ ಕೊಯ್ಲು ಮಾಡಿ.`,
      en: `Harvest Advice for ${cropEn}: For transport to distant mandis, harvest at the firm breaker stage. For local markets, harvest when fully ripe.`,
    };
    return { reply: textByLang[lang], detectedCropName: cropEn };
  }

  if (isGreeting) {
    const textByLang: Record<SupportedLang, string> = {
      ta: `வணக்கம்! நான் உங்கள் விவசாய AI வாய்ஸ் உதவியாளர். ${cropLocal} அல்லது பிற பயிர்களின் சந்தை விலை, வாங்குபவர்கள் தேவை அல்லது புதிய விளைபொருளை பதிவிட என்னிடம் கேளுங்கள்.`,
      hi: `नमस्ते! मैं आपका एग्री एआई वॉयस असिस्टेंट हूँ। आप मुझसे ${cropLocal} या अन्य फसलों के मंडी भाव, खरीदारों की मांग या फसल लिस्टिंग के बारे में पूछ सकते हैं।`,
      te: `నమస్కారం! నేను మీ అగ్రి AI వాయిస్ అసిస్టెంట్‌ని. ${cropLocal} మార్కెట్ ధరలు, డిమాండ్ గురించి అడగండి.`,
      ml: `നമസ്കാരം! ഞാൻ നിങ്ങളുടെ അഗ്രി എഐ വോയ്സ് അസിസ്റ്റന്റാണ്. ${cropLocal} വിപണി വിവരങ്ങൾ അറിയാൻ ചോദിക്കാം.`,
      kn: `ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಕೃಷಿ AI ಧ್ವನಿ ಸಹಾಯಕ. ${cropLocal} ಮಾರುಕಟ್ಟೆ ದರ, ಬೇಡಿಕೆ ಬಗ್ಗೆ ನನ್ನನ್ನು ಕೇಳಿ.`,
      en: `Hello! I am your AgriAI Assistant. Ask me specifically about ${cropEn} mandi rates, buyer demand, quality grading, or farm planning.`,
    };
    return { reply: textByLang[lang], detectedCropName: cropEn };
  }

  // User just mentioned crop or general query about crop
  const defaultReplies: Record<SupportedLang, string> = {
    ta: `${cropLocal} நேரடி விபரம்: இன்றைய சந்தை விலை ${crop.priceRange} (${crop.mandiPrice}). தேவை நிலை: ${crop.demand}. நீங்கள் புதிய விளைபொருளை விற்க விரும்புகிறீர்களா, விலை விவரம் தேவையா அல்லது தரத்தை ஸ்கேன் செய்யவா?`,
    hi: `${cropLocal} की स्थिति: आज का थोक भाव ${crop.priceRange} (${crop.mandiPrice}) है। मांग: ${crop.demand}। क्या आप इसे बेचना चाहते हैं, भाव देखना चाहते हैं या गुणवत्ता जांचना चाहते हैं?`,
    te: `${cropLocal} సమాచారం: ప్రస్తుత మార్కెట్ ధర ${crop.priceRange}. డిమాండ్: ${crop.demand}. మీరు పంటను అమ్మాలనుకుంటున్నారా లేదా నాణ్యత తనిఖీ చేయాలనుకుంటున్నారా?`,
    ml: `${cropLocal} നിലവിലെ വിവരങ്ങൾ: വിപണി വില ${crop.priceRange}. ഡിമാൻഡ്: ${crop.demand}. നിങ്ങൾക്ക് വിള വിൽക്കണോ അതോ ഗുണനിലവാരം പരിശോധിക്കണോ?`,
    kn: `${cropLocal} ವಿವರ: ಇಂದಿನ ಮಾರುಕಟ್ಟೆ ದರ ${crop.priceRange}. ಬೇಡಿಕೆ: ${crop.demand}. ನೀವು ಮಾರಾಟ ಮಾಡಲು ಬಯಸುವಿರಾ ಅಥವಾ ಗುಣಮಟ್ಟ ಪರೀಕ್ಷಿಸಲು ಬಯಸುವಿರಾ?`,
    en: `Here is the status for ${cropEn}: Trading at ${crop.priceRange} (${crop.mandiPrice}) with ${crop.demand}. Would you like to list a new harvest to sell, check buyer demand, or run an AI quality scan?`,
  };

  return { reply: defaultReplies[lang], detectedCropName: cropEn };
}

export function VoiceAssistant() {
  const {
    setCurrentScreen,
    setUserRole,
    setIsAuthenticated,
    language: appLanguage,
    setLanguage: setAppLanguage,
    selectedProduct,
    setSelectedProduct,
  } = useApp();

  // Initialize language from AppContext or default to Tamil/English
  const initialLang: SupportedLang =
    (appLanguage as SupportedLang) in LANGUAGES ? (appLanguage as SupportedLang) : "ta";

  const [activeLang, setActiveLang] = useState<SupportedLang>(initialLang);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [inputText, setInputText] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [currentlySpeakingId, setCurrentlySpeakingId] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Initial welcome message in active language
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "welcome-1",
      sender: "assistant",
      text: LANGUAGES[initialLang].greeting,
      lang: initialLang,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  // Scroll to bottom on new message
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isListening]);

  // Initialize Speech Recognition when activeLang changes
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = LANGUAGES[activeLang].speechCode;

        recognition.onresult = (event: any) => {
          let currentTranscript = "";
          for (let i = 0; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          setTranscript(currentTranscript);
        };

        recognition.onerror = (event: any) => {
          console.warn("Speech recognition error:", event.error);
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        setSpeechSupported(true);
      } catch (err) {
        console.warn("Speech recognition init error:", err);
        setSpeechSupported(false);
      }
    } else {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          // ignore
        }
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [activeLang]);

  // Text to speech function strictly using Indian English (en-IN) or native Indian languages
  const speakResponse = (text: string, lang: SupportedLang, messageId?: string) => {
    if (voiceMuted) return;

    const speechCode = LANGUAGES[lang]?.speechCode || "en-IN";
    speakTextInLang(
      text,
      speechCode,
      () => {
        setIsSpeaking(true);
        if (messageId) setCurrentlySpeakingId(messageId);
      },
      () => {
        setIsSpeaking(false);
        setCurrentlySpeakingId(null);
      }
    );
  };

  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setCurrentlySpeakingId(null);
  };

  // Process and send user query (from voice or chat)
  const handleUserMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    // Detect language of the query or fallback to current activeLang
    const detectedLang = detectLanguage(text, activeLang);
    if (detectedLang !== activeLang) {
      setActiveLang(detectedLang);
      setAppLanguage(detectedLang);
    }

    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text,
      lang: detectedLang,
      time: timeStr,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setTranscript("");

    // Try fetching from backend voice assistant endpoint, fallback to local knowledge
    let replyText = "";
    let replyAction: ChatMessage["action"] = undefined;
    const resolvedLang = detectedLang;

    try {
      const res = await fetch("/api/chat/voice-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: text,
          language: detectedLang,
          product_name: selectedProduct.name,
          role: "producer",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        replyText = data.reply;
        replyAction = data.action;
        if (data.product_name) {
          setSelectedProduct({ ...selectedProduct, name: data.product_name });
        }
      }
    } catch (e) {
      // Fallback cleanly
    }

    if (!replyText) {
      const local = generateLocalReply(text, resolvedLang, selectedProduct.name);
      replyText = local.reply;
      replyAction = local.action;
      if (local.detectedCropName) {
        setSelectedProduct({ ...selectedProduct, name: local.detectedCropName });
      }
    }

    const aiMsgId = `ai-${Date.now()}`;
    const aiMsg: ChatMessage = {
      id: aiMsgId,
      sender: "assistant",
      text: replyText,
      lang: resolvedLang,
      action: replyAction,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, aiMsg]);

    // Speak in the EXACT SAME LANGUAGE as the user question!
    speakResponse(replyText, resolvedLang, aiMsgId);
  };

  // Trigger microphone speech recognition
  const toggleListening = () => {
    if (isSpeaking) {
      stopSpeaking();
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch (e) {
        // ignore
      }
      setIsListening(false);
      if (transcript) {
        handleUserMessage(transcript);
      }
    } else {
      setTranscript("");
      setIsListening(true);

      if (recognitionRef.current) {
        try {
          recognitionRef.current.lang = LANGUAGES[activeLang].speechCode;
          recognitionRef.current.start();
        } catch (err) {
          console.warn("Recognition start fallback:", err);
          simulateVoiceFallback();
        }
      } else {
        simulateVoiceFallback();
      }
    }
  };

  // Smooth fallback if browser microphone permission is blocked or unavailable
  const simulateVoiceFallback = () => {
    const sampleQueries: Record<SupportedLang, string> = {
      ta: "வாழைப்பழ இன்றைய விலை என்ன?",
      hi: "केले का आज का मंडी भाव क्या है?",
      te: "ఈరోజు అరటి మార్కెట్ ధర ఎంత?",
      ml: "ഇന്നത്തെ വാഴപ്പഴ വിപണി വില എത്ര?",
      kn: "ಇಂದಿನ ಬಾಳೆಹಣ್ಣು ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಎಷ್ಟು?",
      en: "What is today's Banana mandi price?",
    };

    const simulatedText = sampleQueries[activeLang] || sampleQueries.en;
    let index = 0;
    const interval = setInterval(() => {
      index += 3;
      setTranscript(simulatedText.slice(0, index));
      if (index >= simulatedText.length) {
        clearInterval(interval);
        setTimeout(() => {
          setIsListening(false);
          handleUserMessage(simulatedText);
        }, 500);
      }
    }, 100);
  };

  // When speech recognition finishes with transcript, auto-send
  useEffect(() => {
    if (!isListening && transcript.trim().length > 0) {
      const timer = setTimeout(() => {
        handleUserMessage(transcript);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isListening, transcript]);

  // Execute quick AI Action buttons
  const handleAction = (action?: ChatMessage["action"]) => {
    if (!action) return;
    if (action === "login_producer") {
      setUserRole("producer");
      setIsAuthenticated(true);
      setCurrentScreen("add-product");
    } else if (action === "show_prices") {
      setCurrentScreen("demand-map");
    } else if (action === "show_demand") {
      setCurrentScreen("demand-forecast");
    } else if (action === "show_quality") {
      setCurrentScreen("crop-quality");
    } else if (action === "add_product") {
      setUserRole("producer");
      setIsAuthenticated(true);
      setCurrentScreen("add-product");
    }
  };

  const handleLanguageSwitch = (lang: SupportedLang) => {
    setActiveLang(lang);
    setAppLanguage(lang);
    stopSpeaking();

    // Add greeting in new language
    const newGreeting: ChatMessage = {
      id: `lang-switch-${Date.now()}`,
      sender: "assistant",
      text: LANGUAGES[lang].greeting,
      lang: lang,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, newGreeting]);
    speakResponse(LANGUAGES[lang].greeting, lang, newGreeting.id);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl shadow-md p-4 border border-green-100 flex items-center justify-between">
        <button
          onClick={() => setCurrentScreen("producer-login")}
          className="flex items-center gap-1.5 text-gray-600 hover:text-green-700 transition font-medium text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Login
        </button>

        <div className="flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-semibold text-green-800 bg-green-50 px-2.5 py-1 rounded-full border border-green-200">
            Producer Voice AI
          </span>
        </div>

        <button
          onClick={() => {
            if (isSpeaking) stopSpeaking();
            setVoiceMuted(!voiceMuted);
          }}
          className={cn(
            "p-2 rounded-xl border transition-colors",
            voiceMuted
              ? "bg-red-50 text-red-600 border-red-200"
              : "bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
          )}
          title={voiceMuted ? "Unmute Voice" : "Mute Voice"}
        >
          {voiceMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Language Selector Pills */}
      <div className="bg-white rounded-2xl shadow-sm p-3 border border-green-100">
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Voice & Chat Language:
          </span>
          <span className="text-xs font-medium text-green-700">
            Replies automatically match your language
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(LANGUAGES) as SupportedLang[]).map((langKey) => {
            const item = LANGUAGES[langKey];
            const isSelected = activeLang === langKey;
            return (
              <button
                key={langKey}
                onClick={() => handleLanguageSwitch(langKey)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 border",
                  isSelected
                    ? "bg-green-600 text-white border-green-600 shadow-sm scale-105"
                    : "bg-gray-50 text-gray-700 border-gray-200 hover:border-green-300 hover:bg-green-50/50"
                )}
              >
                <span>{item.flag}</span>
                <span className="font-semibold">{item.native}</span>
                <span className="opacity-70 text-[10px]">({item.name})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Chat Conversation Container */}
      <div className="bg-white rounded-2xl shadow-xl border border-green-100 overflow-hidden flex flex-col h-[460px]">
        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => {
            const isAi = msg.sender === "assistant";
            const isMsgSpeaking = currentlySpeakingId === msg.id && isSpeaking;
            return (
              <div
                key={msg.id}
                className={cn("flex flex-col", isAi ? "items-start" : "items-end")}
              >
                <div
                  className={cn(
                    "flex items-start gap-2 max-w-[85%]",
                    isAi ? "flex-row" : "flex-row-reverse"
                  )}
                >
                  <div
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white shadow-sm mt-0.5",
                      isAi ? "bg-green-600" : "bg-emerald-700"
                    )}
                  >
                    {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  <div
                    className={cn(
                      "p-3.5 rounded-2xl shadow-sm text-sm leading-relaxed",
                      isAi
                        ? "bg-gradient-to-br from-green-50 via-emerald-50/50 to-white text-gray-800 border border-green-200 rounded-tl-sm"
                        : "bg-green-600 text-white rounded-tr-sm"
                    )}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <span
                        className={cn(
                          "text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded",
                          isAi
                            ? "bg-green-100 text-green-800"
                            : "bg-green-700 text-green-100"
                        )}
                      >
                        {LANGUAGES[msg.lang]?.native || msg.lang}
                      </span>

                      {isAi && (
                        <button
                          onClick={() => {
                            if (isMsgSpeaking) {
                              stopSpeaking();
                            } else {
                              speakResponse(msg.text, msg.lang, msg.id);
                            }
                          }}
                          className="text-green-700 hover:text-green-900 transition flex items-center gap-1 text-xs"
                          title="Play voice in this language"
                        >
                          <Volume2
                            className={cn(
                              "w-3.5 h-3.5",
                              isMsgSpeaking && "animate-pulse text-emerald-600"
                            )}
                          />
                          <span className="text-[11px] font-medium">
                            {isMsgSpeaking ? "Speaking..." : "Listen"}
                          </span>
                        </button>
                      )}
                    </div>

                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {/* Action buttons embedded in message */}
                    {isAi && msg.action && (
                      <div className="mt-3 pt-2.5 border-t border-green-200/60 flex flex-wrap gap-2">
                        {msg.action === "login_producer" && (
                          <Button
                            onClick={() => handleAction("login_producer")}
                            className="bg-green-600 hover:bg-green-700 text-white text-xs h-auto py-1.5 px-3 rounded-xl flex items-center gap-1.5 shadow"
                          >
                            <LogIn className="w-3.5 h-3.5" />
                            Open Producer Dashboard
                          </Button>
                        )}
                        {msg.action === "show_prices" && (
                          <Button
                            onClick={() => handleAction("show_prices")}
                            className="text-green-700 border border-green-300 hover:bg-green-50 text-xs h-auto py-1.5 px-3 rounded-xl flex items-center gap-1.5 bg-white"
                          >
                            <TrendingUp className="w-3.5 h-3.5" />
                            View Market Demand Map
                          </Button>
                        )}
                        {msg.action === "show_quality" && (
                          <Button
                            onClick={() => handleAction("show_quality")}
                            className="text-green-700 border border-green-300 hover:bg-green-50 text-xs h-auto py-1.5 px-3 rounded-xl flex items-center gap-1.5 bg-white"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Check Crop Freshness
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[10px] text-gray-400 mt-1 px-10">{msg.time}</span>
              </div>
            );
          })}

          {/* Listening Live Transcript Banner */}
          {isListening && (
            <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200 rounded-2xl p-4 animate-pulse shadow-sm">
              <div className="flex items-center gap-2 text-red-700 font-semibold text-xs mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
                <span>{LANGUAGES[activeLang].listeningText}</span>
              </div>
              <p className="text-gray-800 text-sm italic font-medium min-h-[24px]">
                {transcript || "Listening to your voice..."}
              </p>
              {/* Audio waveform visualization */}
              <div className="flex items-center gap-1 mt-3 h-5">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
                  <div
                    key={i}
                    className="w-1 bg-red-400 rounded-full animate-bounce"
                    style={{
                      height: `${12 + Math.random() * 18}px`,
                      animationDelay: `${i * 0.08}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          <div ref={chatBottomRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="bg-gray-50 border-t border-gray-100 p-2.5 px-3">
          <div className="text-[11px] font-medium text-gray-500 mb-1.5 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" />
            Quick questions in {LANGUAGES[activeLang].native}:
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
            {LANGUAGES[activeLang].suggestions.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleUserMessage(prompt)}
                className="whitespace-nowrap bg-white hover:bg-green-50 text-gray-700 hover:text-green-800 text-xs px-3 py-1.5 rounded-xl border border-gray-200 transition-colors shadow-2xs"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Voice and Chat Input Footer */}
        <div className="p-3 bg-white border-t border-green-100">
          <div className="flex items-center gap-2">
            {/* Big Mic Button */}
            <button
              onClick={toggleListening}
              className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-all shadow-md",
                isListening
                  ? "bg-red-500 hover:bg-red-600 text-white animate-pulse scale-105"
                  : "bg-green-600 hover:bg-green-700 text-white hover:scale-105"
              )}
              title={isListening ? "Stop listening" : LANGUAGES[activeLang].tapToSpeak}
            >
              {isListening ? (
                <Square className="w-5 h-5 fill-current" />
              ) : (
                <Mic className="w-6 h-6" />
              )}
            </button>

            {/* Text Input Box */}
            <div className="flex-1 relative">
              <Input
                type="text"
                placeholder={LANGUAGES[activeLang].placeholder}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleUserMessage(inputText);
                  }
                }}
                className="pr-10 rounded-xl border-gray-200 focus:border-green-500 text-sm h-12 bg-gray-50 focus:bg-white"
              />
              <button
                onClick={() => handleUserMessage(inputText)}
                disabled={!inputText.trim()}
                className={cn(
                  "absolute right-2 top-2.5 p-1.5 rounded-lg transition-colors",
                  inputText.trim()
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "text-gray-300 cursor-not-allowed"
                )}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mt-2 text-[11px] text-gray-500 px-1">
            <span className="flex items-center gap-1">
              <Mic className="w-3 h-3 text-green-600" />
              Tap mic to speak or type in any language
            </span>
            {isSpeaking && (
              <span className="text-emerald-700 font-semibold flex items-center gap-1 animate-pulse">
                <Volume2 className="w-3.5 h-3.5" />
                Speaking {LANGUAGES[activeLang].native}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Shortcuts */}
      <div className="grid grid-cols-2 gap-3">
        <Button
          onClick={() => {
            setUserRole("producer");
            setIsAuthenticated(true);
            setCurrentScreen("add-product");
          }}
          className="bg-green-700 hover:bg-green-800 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 shadow"
        >
          <LogIn className="w-4 h-4" />
          Continue to Producer Dashboard
        </Button>

        <Button
          onClick={() => setCurrentScreen("demand-map")}
          className="border border-green-300 text-green-800 bg-white hover:bg-green-50 py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
        >
          <TrendingUp className="w-4 h-4" />
          Check Mandi Demand Map
        </Button>
      </div>
    </div>
  );
}