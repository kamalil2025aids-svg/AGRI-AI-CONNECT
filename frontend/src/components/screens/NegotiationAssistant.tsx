import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { Copy, Phone, Sparkles, Volume2, ShieldCheck, CheckCircle2, TrendingUp, MessageCircle, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { sanitizeCropName, getCropDetails } from "@/lib/cropUtils";
import { getPureCropLocalName } from "@/lib/translations";

export function NegotiationAssistant() {
  const { setCurrentScreen, selectedProduct, setSelectedProduct, setSelectedSeller, language: appLanguage, setLanguage } = useApp();
  
  const [activeLang, setActiveLang] = useState<string>(appLanguage || "en");
  const [copied, setCopied] = useState(false);

  // Sync when user changes app language from header or settings
  useEffect(() => {
    setActiveLang(appLanguage || "en");
  }, [appLanguage]);

  const switchLanguage = (lang: string) => {
    setActiveLang(lang);
    setLanguage(lang);
  };

  const safeCropName = sanitizeCropName(selectedProduct?.name || "Beetroot", "Beetroot");
  const cropDetails = getCropDetails(safeCropName);
  const unit = cropDetails.unit || "kg";
  const quantity = selectedProduct?.quantity || 500;
  const localCropName = getPureCropLocalName(safeCropName, activeLang);

  // Extract true numerical price
  const avgPriceMatch = cropDetails.avgPrice.match(/\d+/);
  const avgMarketPrice = avgPriceMatch ? parseInt(avgPriceMatch[0], 10) : 38;
  const recommendedPrice = selectedProduct?.expectedPrice || avgMarketPrice;
  const brokerOffer = Math.max(1, Math.round(recommendedPrice * 0.76));
  const potentialLoss = Math.max(0, (recommendedPrice - brokerOffer) * quantity);

  // Dynamic multilingual negotiation scripts
  const scriptText = activeLang === "hi"
    ? `नमस्ते! हमारा ग्रेड-ए प्रमाणित ${localCropName} (${quantity} ${unit}) सीधे हमारे खेत से ताज़ा काटा गया है। वर्तमान सरकारी APMC मंडी औसत दर ₹${avgMarketPrice}/${unit} है। हम बिना किसी बिचौलिए के कमीशन के ₹${recommendedPrice}/${unit} पर सीधा सौदा तय कर सकते हैं।`
    : activeLang === "ta"
    ? `வணக்கம்! எங்களின் தரம் உயர்ந்த ${localCropName} (${quantity} ${unit}) பண்ணையிலிருந்து நேரடியாக அறுவடை செய்யப்பட்டது. இன்றைய அரசு மண்டி சராசரி விலை ₹${avgMarketPrice}/${unit}. இடைத்தரகர் கமிஷன் இல்லாமல் ₹${recommendedPrice}/${unit}-க்கு வழங்க தயாராக உள்ளோம்.`
    : activeLang === "te"
    ? `నమస్కారం! మా గ్రేడ్-A సర్టిఫైడ్ ${localCropName} (${quantity} ${unit}) నేరుగా మా పొలం నుండి తాజా పంటగా అందుబాటులో ఉంది. నేటి ప్రభుత్వ APMC మార్కెట్ సగటు ధర ₹${avgMarketPrice}/${unit}. మధ్యవర్తి కమీషన్ లేకుండా ₹${recommendedPrice}/${unit} వద్ద నేరుగా కొనుగోలు చేయవచ్చు.`
    : `Hello! Our Grade A certified ${safeCropName} (${quantity} ${unit}) is harvested fresh directly from our farm. Current regulated APMC mandi benchmark is ₹${avgMarketPrice}/${unit}. We can close at ₹${recommendedPrice}/${unit} for direct pickup without middleman deductions.`;

  const producerMessage = activeLang === "hi"
    ? `"स्थानीय आढ़ती / ब्रोकर ने मेरे ${quantity} ${unit} ${localCropName} के लिए केवल ₹${brokerOffer}/${unit} की पेशकश की है। सौदा स्वीकार करने से पहले सलाह चाहिए।"`
    : activeLang === "ta"
    ? `"உள்ளூர் தரகர் எனது ${quantity} ${unit} ${localCropName}-க்கு ₹${brokerOffer}/${unit} மட்டுமே வழங்குகிறார். இதை ஏற்கலாமா?"`
    : activeLang === "te"
    ? `"స్థానిక బ్రోకర్ నా ${quantity} ${unit} ${localCropName} కొరకు కేవలం ₹${brokerOffer}/${unit} మాత్రమే ఆఫర్ చేశారు. దీనిని అంగీకరించే ముందు మార్గదర్శకత్వం అవసరం."`
    : `"Local broker offered only ₹${brokerOffer}/${unit} for my lot of ${quantity} ${unit} ${safeCropName}. Need guidance before accepting."`;

  const tips = activeLang === "hi"
    ? [
        `ग्रेड-ए ${localCropName} के लिए मौजूदा APMC मंडी बेंचमार्क दर (₹${avgMarketPrice}/${unit}) ही उद्धृत करें`,
        `मानक 3% मंडी हैंडलिंग शुल्क से अधिक ब्रोकर कटौती को अस्वीकार करें`,
        `आज प्रत्यक्ष थोक खरीदार सक्रिय हैं; कल मांग और बढ़ने की संभावना है`
      ]
    : activeLang === "ta"
    ? [
        `இன்றைய ஒழுங்குமுறை விற்பனைக்கூட விலை ₹${avgMarketPrice}/${unit}-ஐ தரம் உயர்ந்த ${localCropName}-க்கு மேற்கோள் காட்டுங்கள்`,
        `3% மண்டி கட்டணத்திற்கு மேல் இடைத்தரகர்களின் அதிகப்படியான பிடித்தத்தை ஏற்காதீர்கள்`,
        `இன்றைய நேரடி சந்தையில் தேவை அதிகமாக உள்ளது; நாளை மேலும் உயரும் வாய்ப்புள்ளது`
      ]
    : [
        `Quote prevailing APMC benchmark rate (₹${avgMarketPrice}/${unit}) for Grade A ${safeCropName}`,
        `Reject broker deductions exceeding standard 3% APMC handling fee`,
        `Direct wholesale buyers are active today; high demand expected tomorrow`
      ];

  const handleCopyScript = () => {
    navigator.clipboard?.writeText(scriptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleContactBuyer = () => {
    setSelectedSeller({
      id: 77,
      name: activeLang === "hi" ? "कोयंबटूर थोक प्रत्यक्ष व्यापारी" : "Coimbatore Wholesale Direct Merchant",
      location: "APMC Yard, Coimbatore",
      price: `₹${recommendedPrice}/${unit}`,
      crop: safeCropName,
      rating: 4.9,
      verified: true
    });
    setSelectedProduct({
      name: safeCropName,
      emoji: cropDetails.emoji,
      quantity,
      expectedPrice: recommendedPrice,
      unit,
      location: "Tamil Nadu"
    });
    setCurrentScreen("chat");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      <div className="bg-white rounded-3xl shadow-xl p-6 sm:p-8 border border-green-100">
        {/* Header & Language Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 border-b pb-4">
          <div className="flex items-center gap-2.5">
            <span className="text-3xl p-2 bg-emerald-50 rounded-2xl border border-emerald-200">
              {cropDetails.emoji}
            </span>
            <div>
              <h1 className="text-2xl font-black text-green-950">
                {activeLang === "hi" ? "AI सौदा वार्ता सहायक" : (activeLang === "ta" ? "AI விலைபேசும் உதவியாளர்" : "AI Negotiation Assistant")}
              </h1>
              <p className="text-xs text-green-700 font-bold">
                {activeLang === "hi" ? `उत्पाद: ${safeCropName} · ${quantity} ${unit}` : `Product: ${safeCropName} · ${quantity} ${unit}`}
              </p>
            </div>
          </div>

          {/* Trilingual / Regional Selector: Hindi, Tamil, English */}
          <div className="flex gap-1.5 bg-gray-100 p-1 rounded-xl self-start sm:self-auto">
            <button
              type="button"
              onClick={() => switchLanguage("hi")}
              className={cn(
                "px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer",
                activeLang === "hi" ? "bg-green-700 text-white shadow-xs" : "text-gray-600 hover:text-gray-900"
              )}
            >
              हिंदी (Hindi)
            </button>
            <button
              type="button"
              onClick={() => switchLanguage("ta")}
              className={cn(
                "px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer",
                activeLang === "ta" ? "bg-green-700 text-white shadow-xs" : "text-gray-600 hover:text-gray-900"
              )}
            >
              தமிழ் (Tamil)
            </button>
            <button
              type="button"
              onClick={() => switchLanguage("en")}
              className={cn(
                "px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer",
                activeLang === "en" ? "bg-green-700 text-white shadow-xs" : "text-gray-600 hover:text-gray-900"
              )}
            >
              English
            </button>
          </div>
        </div>

        {/* Dynamic Producer Inquiry */}
        <div className="bg-gray-50 rounded-2xl p-4 mb-6 border border-gray-200">
          <span className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider block mb-1">
            {activeLang === "hi" ? "किसान पूछताछ विवरण" : (activeLang === "ta" ? "விவசாயி பதிவு செய்த தகவல்" : "Farmer Inbound Query")}
          </span>
          <p className="text-gray-900 text-sm font-semibold italic">
            {producerMessage}
          </p>
        </div>

        {/* AI Dynamic Financial Evaluation */}
        <div className="bg-emerald-50/70 rounded-2xl p-6 mb-6 border-2 border-emerald-300">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            <h3 className="font-black text-emerald-950 text-base">
              {activeLang === "hi" ? "AI उचित मूल्य विश्लेषण" : (activeLang === "ta" ? "AI நியாய விலை பகுப்பாய்வு" : "AI Fair Price Analysis")}
            </h3>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center py-1 border-b border-emerald-200/60">
              <span className="text-gray-600 font-medium">
                {activeLang === "hi" ? "औसत APMC मंडी दर" : (activeLang === "ta" ? "சராசரி மண்டி விலை" : "Average Mandi Rate")}
              </span>
              <span className="font-extrabold text-gray-900">
                ₹{avgMarketPrice} / {unit}
              </span>
            </div>

            <div className="flex justify-between items-center py-1 border-b border-emerald-200/60">
              <span className="text-gray-600 font-medium">
                {activeLang === "hi" ? "अनुशंसित सीधा विक्रय मूल्य" : (activeLang === "ta" ? "பரிந்துரைக்கப்படும் நேரடி விற்பனை விலை" : "Recommended Direct Selling Price")}
              </span>
              <span className="font-black text-emerald-700 text-base">
                ₹{recommendedPrice} / {unit}
              </span>
            </div>

            <div className="flex justify-between items-center py-1 border-b border-emerald-200/60">
              <span className="text-gray-600 font-medium">
                {activeLang === "hi" ? "बिचौलिये का कम प्रस्ताव" : (activeLang === "ta" ? "தரகர் வழங்கிய குறைந்த விலை" : "Middleman Lowball Offer")}
              </span>
              <span className="font-bold text-gray-500 line-through">
                ₹{brokerOffer} / {unit}
              </span>
            </div>

            <div className="flex justify-between items-center pt-1">
              <div>
                <span className="text-gray-700 font-bold block">
                  {activeLang === "hi" ? "बिचौलिये के जरिए संभावित नुकसान" : (activeLang === "ta" ? "தரகரிடம் விற்பதால் ஏற்படும் இழப்பு" : "Potential Loss via Middleman")}
                </span>
                <span className="text-[11px] text-red-600 font-medium">
                  {quantity} {unit} × ₹{recommendedPrice - brokerOffer} {activeLang === "hi" ? "छूट" : "discount"}
                </span>
              </div>
              <span className="font-black text-red-600 text-lg">
                ₹{potentialLoss.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Negotiation Script Box */}
        <div className="bg-green-50 rounded-2xl p-5 mb-6 border border-green-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-green-950 uppercase tracking-wide">
              {activeLang === "hi" ? "अनुशंसित जवाबी बातचीत स्क्रिप्ट" : (activeLang === "ta" ? "பரிந்துரைக்கப்படும் பதில் உரையாடல்" : "Recommended Counter-Offer Script")}
            </span>
            <span className="text-[10px] bg-green-200 text-green-900 px-2 py-0.5 rounded-full font-bold">
              {activeLang === "hi" ? "राष्ट्रीय APMC मानक" : (activeLang === "ta" ? "அரசு மண்டி தரநிலை" : "National APMC Standard")}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-green-900 leading-relaxed font-medium bg-white p-3.5 rounded-xl border border-green-200/60 shadow-xs">
            "{scriptText}"
          </p>
        </div>

        {/* Dynamic Negotiation Tips */}
        <div className="bg-amber-50 rounded-2xl p-5 mb-6 border border-amber-200">
          <h3 className="font-black text-amber-950 mb-2 text-sm">
            {activeLang === "hi" ? "सौदा वार्ता रणनीति सुझाव:" : (activeLang === "ta" ? "விலை பேசும் யுக்திகள்:" : "Negotiation Strategy Tips:")}
          </h3>
          <ul className="space-y-2 text-xs text-amber-900 font-medium">
            {tips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* AI Voice Output Info */}
        <div className="flex items-center gap-2 bg-emerald-50 rounded-2xl p-3.5 mb-6 border border-emerald-200 text-xs">
          <Volume2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <p className="text-emerald-900 font-bold">
            {activeLang === "hi" 
              ? "हिंदी और अंग्रेजी में AI वॉइस असिस्टेंट कॉल पर उपलब्ध है।"
              : (activeLang === "ta"
              ? "தமிழ் மற்றும் ஆங்கிலத்தில் பேசக்கூடிய AI குரல் உதவி தயார்."
              : "English and Hindi AI speech synthesizer available on call.")}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleCopyScript}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Copy className="w-4 h-4" />
            {copied 
              ? (activeLang === "hi" ? "कॉपी हो गया!" : (activeLang === "ta" ? "நகலெடுக்கப்பட்டது!" : "Copied to Clipboard!"))
              : (activeLang === "hi" ? "स्क्रिप्ट कॉपी करें" : (activeLang === "ta" ? "வசனத்தை நகலெடு" : "Copy Script"))}
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedProduct({
                name: safeCropName,
                emoji: cropDetails.emoji,
                quantity,
                expectedPrice: recommendedPrice,
                unit,
                location: "Tamil Nadu"
              });
              setCurrentScreen("demand-map");
            }}
            className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border-2 border-emerald-300 py-3 font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-xs cursor-pointer transition"
          >
            <MapPin className="w-4 h-4 text-emerald-700" />
            {activeLang === "hi" ? `मांग मानचित्र देखें (${safeCropName})` : (activeLang === "ta" ? `தேவை வரைபடம் (${safeCropName})` : `View Demand Map (${safeCropName})`)}
          </button>
          <button
            type="button"
            onClick={handleContactBuyer}
            className="flex-1 bg-green-700 hover:bg-green-800 text-white py-3 font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-md cursor-pointer transition"
          >
            <MessageCircle className="w-4 h-4" />
            {activeLang === "hi" ? "सीधे खरीदार से संपर्क करें" : (activeLang === "ta" ? "நேரடி வியாபாரியைத் தொடர்புகொள்" : "Contact Direct Buyer")}
          </button>
        </div>

        {/* Clear Guidance Banner on Where to find Demand Map */}
        <div className="mt-4 p-3 bg-emerald-50/90 rounded-2xl border border-emerald-200 text-xs flex items-center gap-2 text-emerald-950">
          <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
          <p className="leading-relaxed">
            {activeLang === "hi" 
              ? `💡 खरीदार से संपर्क करने पर, आप चैट स्क्रीन के शीर्ष से या ऑफर कार्ड के भीतर से भी किसी भी समय ${safeCropName} का लाइव मांग मानचित्र (Demand Map) देख सकते हैं।`
              : (activeLang === "ta"
              ? `💡 நேரடி வியாபாரியிடம் பேசும்போது, சாட் திரையின் மேலிருந்தும் மற்றும் ஒப்பந்த அட்டையிலிருந்தும் ${safeCropName} தேவை வரைபடத்தை எளிதாகப் பார்க்கலாம்.`
              : `💡 When you contact direct buyer, you can also access the live ${safeCropName} Demand Map directly from the top bar or inside the deal offer card in Chat.`)}
          </p>
        </div>

        <p className="text-center text-[11px] text-gray-400 mt-4">
          {activeLang === "hi" ? "AgriAI गतिशील बाज़ार बुद्धिमत्ता द्वारा संचालित" : activeLang === "ta" ? "AgriAI நேரடி சந்தை நுண்ணறிவால் இயக்கப்படுகிறது" : "Powered by AgriAI Dynamic Market Intelligence"}
        </p>
      </div>
    </div>
  );
}
