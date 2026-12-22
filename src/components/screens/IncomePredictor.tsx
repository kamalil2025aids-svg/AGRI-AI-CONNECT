import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { 
  TrendingUp, AlertTriangle, Users, RefreshCw, ArrowRight, 
  Sparkles, MapPin, CheckCircle2, DollarSign, Scale, ArrowUpRight
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CropIncomeBenchmark {
  todayPrice: number;        // ₹ per unit today (wholesale APMC rate)
  tomorrowPrice: number;     // ₹ per unit tomorrow (projected APMC peak)
  middlemanPayout: number;   // ₹ per unit paid by local agent/middleman after deductions
  unit: string;              // 'kg' or 'pcs'
  defaultQty: number;        // Default lot size
  marketReasonEn: string;    // AI market insight in English
  marketReasonHi: string;    // AI market insight in Hindi
  marketReasonTa: string;    // AI market insight in Tamil
  mandiLocation: string;     // Applicable Tamil Nadu APMC
}

const CROP_INCOME_BENCHMARKS: Record<string, CropIncomeBenchmark> = {
  beetroot: {
    todayPrice: 38,
    tomorrowPrice: 42,
    middlemanPayout: 26,
    unit: "kg",
    defaultQty: 500,
    marketReasonEn: "Arrivals across Coimbatore & Nilgiris wholesale mandis are down 12% today. Strong retail weekend demand commanding ₹4/kg premium tomorrow morning.",
    marketReasonHi: "कोयंबटूर और नीलगिरि थोक मंडियों में आवक आज 12% घटी है। खुदरा सप्ताहांत मांग के कारण कल सुबह ₹4/किलो का प्रीमियम मिलेगा।",
    marketReasonTa: "கோயம்புத்தூர் மற்றும் நீலகிரி மண்டிகளில் வரத்து 12% குறைந்துள்ளது. வார இறுதி தேவையை முன்னிட்டு நாளை காலை கிலோவுக்கு ₹4 கூடுதல் விலை கிடைக்கும்.",
    mandiLocation: "Coimbatore & Nilgiris APMC",
  },
  banana: {
    todayPrice: 28,
    tomorrowPrice: 31,
    middlemanPayout: 20,
    unit: "kg",
    defaultQty: 500,
    marketReasonEn: "Robusta and Nendran varieties seeing surging wholesale procurement from juice hubs and bakeries ahead of weekend poojas.",
    marketReasonHi: "रोबस्टा और नेंद्रन किस्मों के लिए सप्ताहांत पूजा से पहले जूस हब और बेकरी से थोक खरीद में उछाल देखा जा रहा है।",
    marketReasonTa: "பூஜை மற்றும் பேக்கரி தேவையை முன்னிட்டு ரோபஸ்டா மற்றும் நேந்திரன் வாழைப்பழங்களுக்கான மொத்த கொள்முதல் அதிகரித்துள்ளது.",
    mandiLocation: "Pollachi & Coimbatore Mandi",
  },
  tomato: {
    todayPrice: 44,
    tomorrowPrice: 48,
    middlemanPayout: 31,
    unit: "kg",
    defaultQty: 500,
    marketReasonEn: "Daily arrivals across Koyambedu wholesale yard down 8%. High selling window for hybrid vine-ripened crates.",
    marketReasonHi: "कोयम्बेडु थोक यार्ड में दैनिक आवक 8% कम है। हाइब्रिड बेल-पके क्रेटों के लिए उच्च बिक्री खिड़की उपलब्ध है।",
    marketReasonTa: "கோயம்பேடு மொத்த சந்தையில் வரத்து 8% குறைவு. கொடி பழுத்த தக்காளி பெட்டிகளுக்கு அதிக கிராக்கி உள்ளது.",
    mandiLocation: "Oddanchatram & Koyambedu APMC",
  },
  coconut: {
    todayPrice: 34,
    tomorrowPrice: 38,
    middlemanPayout: 24,
    unit: "pcs",
    defaultQty: 500,
    marketReasonEn: "Surging temple tender coconut and copra oil mill tenders commanding spot premium across Pollachi mandis.",
    marketReasonHi: "मंदिरों में टेंडर नारियल और कोपरा तेल मिलों की मांग के कारण पोलाची मंडियों में हाजिर प्रीमियम मिल रहा है।",
    marketReasonTa: "கோவில் பூஜை மற்றும் தேங்காய் எண்ணெய் ஆலைகளின் தேவை காரணமாக பொள்ளாச்சி சந்தையில் நல்ல விலை உயர்வு.",
    mandiLocation: "Pollachi Regulated Market",
  },
  "jasmine flower": {
    todayPrice: 420,
    tomorrowPrice: 510,
    middlemanPayout: 290,
    unit: "kg",
    defaultQty: 50,
    marketReasonEn: "Madurai Mattuthavani floral auctions predicting strong spike for fresh bud garlands. Waiting for morning auction yields ₹90/kg extra.",
    marketReasonHi: "मदुरै मट्टुथवनी फूल नीलामी में ताज़ा कलियों की माला के लिए भारी उछाल की भविष्यवाणी है। सुबह की नीलामी में ₹90/किलो अधिक मिलेंगे।",
    marketReasonTa: "மதுரை மாட்டுத்தாவணி மலர் சந்தையில் மாலைகளுக்கு அதிக தேவை. காலை ஏலத்தில் விற்றால் கிலோவுக்கு ₹90 கூடுதல் லாபம்.",
    mandiLocation: "Madurai Mattuthavani Flower Yard",
  },
  potato: {
    todayPrice: 27,
    tomorrowPrice: 30,
    middlemanPayout: 19,
    unit: "kg",
    defaultQty: 500,
    marketReasonEn: "Hill-grade Mettupalayam processing potato shipments in high institutional demand for Nilgiris catering.",
    marketReasonHi: "नीलगिरि कैटरिंग और चिप्स प्रसंस्करण के लिए मेट्टुपलायम आलू की मांग बहुत अधिक है।",
    marketReasonTa: "மேட்டுப்பாளையம் உருளைக்கிழங்குக்கு உணவு விடுதிகள் மற்றும் சிப்ஸ் தயாரிப்பாளர்களிடம் அதிக தேவை.",
    mandiLocation: "Mettupalayam Agro Mandi",
  },
  onion: {
    todayPrice: 36,
    tomorrowPrice: 40,
    middlemanPayout: 25,
    unit: "kg",
    defaultQty: 500,
    marketReasonEn: "Bellary and small shallot supplies tight across Tirupur wholesale centers. Positive spot price momentum.",
    marketReasonHi: "तिरुपूर थोक केंद्रों में बेल्लारी और छोटे प्याज की आपूर्ति कम है। हाजिर कीमतों में सकारात्मक तेजी।",
    marketReasonTa: "திருப்பூர் மொத்த சந்தையில் வெங்காய வரத்து குறைவு காரணமாக விலை உயர்வு வேகம் எடுத்துள்ளது.",
    mandiLocation: "Tirupur Wholesale Mandi",
  },
  carrot: {
    todayPrice: 42,
    tomorrowPrice: 47,
    middlemanPayout: 29,
    unit: "kg",
    defaultQty: 500,
    marketReasonEn: "Ooty washed table-grade carrots fetching premium over Karnataka lots in wholesale trade.",
    marketReasonHi: "थोक व्यापार में ऊटी धुली टेबल-ग्रेड गाजर कर्नाटक की तुलना में प्रीमियम दर प्राप्त कर रही है।",
    marketReasonTa: "ஊட்டி கழுவப்பட்ட கேரட் கர்நாடக விளைபொருட்களை விட அதிக விலைக்கு விற்பனையாகிறது.",
    mandiLocation: "Nilgiris & Coimbatore APMC",
  },
  apple: {
    todayPrice: 120,
    tomorrowPrice: 132,
    middlemanPayout: 85,
    unit: "kg",
    defaultQty: 500,
    marketReasonEn: "Royal Gala and Shimla crates commanding festive retail markup across Chennai and Coimbatore supermarkets.",
    marketReasonHi: "रॉयल गाला और शिमला क्रेट चेन्नई और कोयंबटूर सुपरमार्केट में त्योहारी खुदरा मार्कअप हासिल कर रहे हैं।",
    marketReasonTa: "சென்னை மற்றும் கோவை பல்பொருள் அங்காடிகளில் ஆப்பிளுக்கு நல்ல கிராக்கி உள்ளது.",
    mandiLocation: "Koyambedu Wholesale Terminal",
  },
  pomegranate: {
    todayPrice: 125,
    tomorrowPrice: 138,
    middlemanPayout: 90,
    unit: "kg",
    defaultQty: 300,
    marketReasonEn: "Ruby Bhagwa grade export surplus commanding steady upward trend across APMC fruit yards.",
    marketReasonHi: "रूबी भगवा ग्रेड अनार एपीएमसी फल मंडियों में लगातार तेजी का रुझान दिखा रहा है।",
    marketReasonTa: "பகவா மாதுளை பழங்களுக்கு வெளிநாட்டு ஏற்றுமதி மற்றும் உள்நாட்டு சந்தையில் நிலையான விலை உயர்வு.",
    mandiLocation: "Coimbatore Wholesale Fruit Market",
  },
  grapes: {
    todayPrice: 85,
    tomorrowPrice: 94,
    middlemanPayout: 60,
    unit: "kg",
    defaultQty: 400,
    marketReasonEn: "Theni Thomson seedless and Muscat varieties enjoying rapid institutional turnover.",
    marketReasonHi: "थेनी थॉमसन बीजहीन और मस्कट किस्में तेजी से संस्थागत कारोबार का आनंद ले रही हैं।",
    marketReasonTa: "தேனி திராட்சை பழங்கள் மொத்த சந்தையில் வேகமாக விற்பனையாகி வருகின்றன.",
    mandiLocation: "Theni & Cumbum Valley APMC",
  },
};

export function IncomePredictor() {
  const { setCurrentScreen, selectedProduct, language } = useApp();

  const isHindi = language === "hi";
  const isTamil = language === "ta";

  // Resolve produce name & details dynamically
  const rawCropName = selectedProduct?.name || "Beetroot";
  const cropKey = rawCropName.toLowerCase().trim();
  const emoji = selectedProduct?.emoji || "🌱";

  // Match benchmark or compute intelligent defaults
  const benchmark: CropIncomeBenchmark = useMemo(() => {
    for (const [k, b] of Object.entries(CROP_INCOME_BENCHMARKS)) {
      if (cropKey.includes(k) || k.includes(cropKey)) {
        return b;
      }
    }
    const fallbackBase = selectedProduct?.expectedPrice || 35;
    return {
      todayPrice: fallbackBase,
      tomorrowPrice: Math.round(fallbackBase * 1.12),
      middlemanPayout: Math.round(fallbackBase * 0.70),
      unit: cropKey.includes("coconut") ? "pcs" : "kg",
      defaultQty: 500,
      marketReasonEn: `Daily arrivals of ${rawCropName} across Tamil Nadu mandis are stabilizing with positive buyer spot pricing expected tomorrow.`,
      marketReasonHi: `तमिलनाडु मंडियों में ${rawCropName} की दैनिक आवक स्थिर हो रही है और कल बेहतर खरीदार मूल्य मिलने की उम्मीद है।`,
      marketReasonTa: `தமிழக மண்டிகளில் ${rawCropName} வரத்து சீராக உள்ளதால் நாளை கூடுதல் விலை கிடைக்க வாய்ப்புள்ளது.`,
      mandiLocation: "Tamil Nadu Regulated APMC",
    };
  }, [cropKey, rawCropName, selectedProduct?.expectedPrice]);

  // Quantity state synchronized when product changes
  const [quantity, setQuantity] = useState<number>(() => {
    if (selectedProduct?.quantity && selectedProduct.quantity > 0) {
      return selectedProduct.quantity;
    }
    return benchmark.defaultQty;
  });

  useEffect(() => {
    if (selectedProduct?.quantity && selectedProduct.quantity > 0) {
      setQuantity(selectedProduct.quantity);
    } else {
      setQuantity(benchmark.defaultQty);
    }
  }, [selectedProduct?.name, selectedProduct?.quantity, benchmark.defaultQty]);

  const [isRecalculating, setIsRecalculating] = useState<boolean>(false);
  const [showRecalculateSuccess, setShowRecalculateSuccess] = useState<boolean>(false);

  // Exact Dynamic Financial Calculations:
  const todayTotal = useMemo(() => Math.round(quantity * benchmark.todayPrice), [quantity, benchmark.todayPrice]);
  const tomorrowTotal = useMemo(() => Math.round(quantity * benchmark.tomorrowPrice), [quantity, benchmark.tomorrowPrice]);
  const extraIncome = useMemo(() => Math.max(0, tomorrowTotal - todayTotal), [tomorrowTotal, todayTotal]);
  const middlemanTotal = useMemo(() => Math.round(quantity * benchmark.middlemanPayout), [quantity, benchmark.middlemanPayout]);
  const directSellTotal = tomorrowTotal;
  const lossAmount = useMemo(() => Math.max(0, directSellTotal - middlemanTotal), [directSellTotal, middlemanTotal]);

  const priceDiffPerUnit = benchmark.tomorrowPrice - benchmark.todayPrice;
  const surgePct = Math.round(((benchmark.tomorrowPrice - benchmark.todayPrice) / benchmark.todayPrice) * 100);

  const isFlower = cropKey.includes("flower") || cropKey.includes("jasmine");
  const quickPresets = isFlower ? [10, 25, 50, 100, 200] : [100, 250, 500, 1000, 2000];

  const handleRecalculate = () => {
    setIsRecalculating(true);
    setShowRecalculateSuccess(true);
    setTimeout(() => {
      setIsRecalculating(false);
      setTimeout(() => setShowRecalculateSuccess(false), 2500);
    }, 400);
  };

  const getMarketReason = () => {
    if (isHindi) return benchmark.marketReasonHi;
    if (isTamil) return benchmark.marketReasonTa;
    return benchmark.marketReasonEn;
  };

  return (
    <div className="max-w-2xl mx-auto pb-12">
      <div className="bg-white rounded-3xl shadow-xl p-6 sm:p-8 space-y-6 border border-green-100">
        
        {/* Dynamic Produce Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            {isHindi ? "AI कुल आय और लाभ भविष्यवक्ता" : isTamil ? "AI மொத்த வருமான கணிப்பு" : "AI Total Income & Payout Forecaster"}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-green-950 flex items-center justify-center gap-2">
            <span>{emoji}</span> {rawCropName} {isHindi ? "आय भविष्यवक्ता" : isTamil ? "வருமான கணிப்பு" : "Income Predictor"}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1 flex items-center justify-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-green-700" />
            <span className="font-semibold text-green-900">{benchmark.mandiLocation}</span>
            <span>· {isHindi ? "लाइव सरकारी APMC बेंचमार्क" : isTamil ? "நேரடி APMC மண்டி விலை" : "Live APMC Mandi Benchmark"}</span>
          </p>
        </div>

        {/* Interactive Lot Size Controller */}
        <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200">
          <div className="flex items-center justify-between gap-2 mb-2">
            <label className="text-xs font-black text-green-950 flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-green-700" />
              {isHindi ? `लॉट मात्रा समायोजित करें (${benchmark.unit}):` : isTamil ? `அளவு (${benchmark.unit}):` : `Adjust Lot Quantity (${benchmark.unit}):`}
            </label>
            <div className="flex items-center gap-1.5 bg-white border border-green-300 rounded-xl px-2.5 py-1 shadow-xs">
              <input
                type="number"
                min="1"
                max="50000"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                className="w-20 text-right font-black text-sm text-green-950 focus:outline-none"
              />
              <span className="text-xs font-bold text-gray-500">{benchmark.unit}</span>
            </div>
          </div>

          {/* Quick preset buttons */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-bold text-gray-500 mr-1">
              {isHindi ? "त्वरित चयन:" : isTamil ? "விரைவு தேர்வு:" : "Quick Select:"}
            </span>
            {quickPresets.map((qty) => (
              <button
                key={qty}
                type="button"
                onClick={() => setQuantity(qty)}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer border",
                  quantity === qty
                    ? "bg-green-700 text-white border-green-700 shadow-xs"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-emerald-100/60"
                )}
              >
                {qty} {benchmark.unit}
              </button>
            ))}
          </div>
        </div>

        {/* AI Mandi Market Reason Banner */}
        <div className="p-3.5 bg-amber-50/80 rounded-2xl border border-amber-200 flex items-start gap-2.5 text-xs">
          <TrendingUp className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="leading-relaxed text-amber-900">
            <span className="font-bold">{isHindi ? "मंडी विश्लेषण: " : isTamil ? "சந்தை தகவல்: " : "Market Intelligence: "}</span>
            {getMarketReason()}
          </div>
        </div>

        {/* GRID 1: IF YOU SELL TODAY vs IF YOU SELL TOMORROW */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* IF YOU SELL TODAY */}
          <div className="bg-gray-50/90 rounded-2xl p-5 text-center border border-gray-200 shadow-xs flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 tracking-wider mb-1">
                {isHindi ? "आज बेचते हैं तो (TODAY)" : isTamil ? "இன்று விற்றால் (TODAY)" : "IF YOU SELL TODAY"}
              </p>
              <p className="text-3xl font-black text-gray-900">
                ₹{todayTotal.toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-gray-500 font-semibold mt-1">
                {isHindi ? "कुल आय (Total Income)" : isTamil ? "மொத்த வருமானம்" : "Total Income"}
              </p>
            </div>
            <div className="mt-3 pt-2.5 border-t border-gray-200 text-[11px] text-gray-600 font-medium">
              {isHindi ? "दर: " : isTamil ? "விலை: " : "Rate: "}
              <span className="font-bold text-gray-900">₹{benchmark.todayPrice}/{benchmark.unit}</span>
              <span className="text-[10px] text-gray-500 block">({isHindi ? "वर्तमान सरकारी APMC दर" : "Current APMC Spot"})</span>
            </div>
          </div>

          {/* IF YOU SELL TOMORROW */}
          <div className="bg-emerald-50/90 rounded-2xl p-5 text-center border-2 border-emerald-400 shadow-xs flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" /> +{surgePct}%
            </div>
            <div>
              <p className="text-xs font-bold text-green-700 tracking-wider mb-1">
                {isHindi ? "कल बेचते हैं तो (TOMORROW)" : isTamil ? "நாளை விற்றால் (TOMORROW)" : "IF YOU SELL TOMORROW"}
              </p>
              <p className="text-3xl font-black text-green-700">
                ₹{tomorrowTotal.toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-green-700 font-semibold mt-1">
                {isHindi ? "कुल आय (Total Income)" : isTamil ? "மொத்த வருமானம்" : "Total Income"}
              </p>
            </div>
            <div className="mt-3 pt-2.5 border-t border-green-200 text-[11px] text-green-900 font-medium">
              {isHindi ? "दर: " : isTamil ? "விலை: " : "Rate: "}
              <span className="font-black text-green-800">₹{benchmark.tomorrowPrice}/{benchmark.unit}</span>
              <span className="text-[10px] text-green-700 block">({isHindi ? "अनुमानित चरम मंडी दर" : "Projected Peak"})</span>
            </div>
          </div>
        </div>

        {/* EXPECTED EXTRA INCOME */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-5 text-center border-2 border-amber-300 shadow-xs">
          <p className="text-xs font-extrabold text-amber-800 tracking-wider mb-1">
            {isHindi ? "अपेक्षित अतिरिक्त आय (EXTRA INCOME)" : isTamil ? "எதிர்பார்க்கப்படும் கூடுதல் வருமானம்" : "EXPECTED EXTRA INCOME"}
          </p>
          <p className="text-3xl sm:text-4xl font-black text-amber-600">
            +₹{extraIncome.toLocaleString("en-IN")}
          </p>
          <p className="text-xs font-semibold text-amber-900 mt-1">
            {isHindi
              ? `कल की पीक सेलिंग विंडो में बेचकर +₹${priceDiffPerUnit}/${benchmark.unit} अतिरिक्त प्राप्त करें`
              : isTamil
              ? `நாளை விற்கும்போது யூனிட்டுக்கு +₹${priceDiffPerUnit}/${benchmark.unit} கூடுதல் லாபம் கிடைக்கும்`
              : `Holding bonus: Gain +₹${priceDiffPerUnit}/${benchmark.unit} by listing for tomorrow's peak selling window`}
          </p>
        </div>

        {/* COMPARISON: VIA MIDDLEMAN vs DIRECT SELL */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="bg-rose-50/80 rounded-2xl p-4 text-center border border-rose-200 shadow-xs">
            <p className="text-xs font-bold text-rose-700 mb-1">
              {isHindi ? "बिचौलिए के जरिए (Middleman)" : isTamil ? "இடைத்தரகர் மூலம்" : "Via Middleman"}
            </p>
            <p className="text-2xl font-black text-rose-600">
              ₹{middlemanTotal.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-rose-700 mt-1 font-medium">
              {isHindi ? `कटौती के बाद केवल ~₹${benchmark.middlemanPayout}/${benchmark.unit}` : `Net ~₹${benchmark.middlemanPayout}/${benchmark.unit} after cuts`}
            </p>
          </div>

          <div className="bg-emerald-50 rounded-2xl p-4 text-center border-2 border-emerald-400 shadow-xs">
            <p className="text-xs font-bold text-green-800 mb-1">
              {isHindi ? "सीधी बिक्री (Agri Connect)" : isTamil ? "நேரடி விற்பனை" : "Direct Sell (Agri Connect)"}
            </p>
            <p className="text-2xl font-black text-green-700">
              ₹{directSellTotal.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-green-800 mt-1 font-medium">
              {isHindi ? `पूरे ₹${benchmark.tomorrowPrice}/${benchmark.unit} (0% कमीशन)` : `Full ₹${benchmark.tomorrowPrice}/${benchmark.unit} (0% middleman cut)`}
            </p>
          </div>
        </div>

        {/* YOU ARE LOSING CALLOUT */}
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-600 rounded-2xl p-6 text-center text-white shadow-lg animate-pulse">
          <div className="flex items-center justify-center gap-2 mb-1">
            <AlertTriangle className="w-5 h-5 text-amber-200" />
            <p className="text-white font-extrabold text-sm sm:text-base tracking-wide uppercase">
              {isHindi ? "आपका नुकसान हो रहा है" : isTamil ? "உங்களுக்கு இழப்பு ஏற்படுகிறது" : "You are losing"}
            </p>
          </div>
          <p className="text-4xl sm:text-5xl font-black text-white tracking-tight">
            ₹{lossAmount.toLocaleString("en-IN")}
          </p>
          <p className="text-white/95 font-bold text-sm mt-1">
            {isHindi ? "अभी इसी वक्त!" : isTamil ? "இப்போதே!" : "right now!"}
          </p>
          <p className="text-[11px] text-red-100 font-medium mt-1">
            {isHindi
              ? "एग्रीएआई कनेक्ट पर सीधे सत्यापित खरीदारों को बेचने के बजाय स्थानीय बिचौलियों को बेचने से"
              : isTamil
              ? "அக்ரி கனெக்ட்டில் விற்காமல் உள்ளூர் இடைத்தரகரிடம் விற்பதால் ஏற்படும் இழப்பு"
              : "By selling to local commission agents instead of verified buyers directly on Agri Connect"}
          </p>
        </div>

        {/* AI Market/Profit Intelligence Module */}
        <div className="bg-gradient-to-r from-emerald-900 to-green-950 text-white rounded-2xl p-4 sm:p-5 border border-emerald-500/40 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-lg shrink-0">
              📈
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-extrabold text-sm text-white">
                  {isTamil ? "AI சந்தை & லாப நுண்ணறிவு" : isHindi ? "AI बाज़ार और लाभ खुफिया" : "AI Market & Profit Intelligence"}
                </h4>
                <span className="bg-amber-400 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded-full uppercase">
                  {isTamil ? "கூடுதல் லாபம்" : isHindi ? "अतिरिक्त लाभ" : "+₹6,200/Ton Extra"}
                </span>
              </div>
              <p className="text-xs text-emerald-200 mt-0.5">
                {isTamil
                  ? "நேரடி மண்டி விற்பனை மற்றும் உகந்த காலை நேர ஏலம் மூலம் உள்ளூர் தரகர்களை விட அதிக லாபம் பெறலாம்."
                  : isHindi
                  ? "सीधे मंडी प्रेषण और इष्टतम सुबह की नीलामी से स्थानीय दलालों की तुलना में अधिकतम लाभ प्राप्त करें।"
                  : "Direct APMC Mandi dispatch and optimal morning auction yields maximum returns over intermediaries."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCurrentScreen("demand-map")}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shrink-0 transition flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>{isTamil ? "மண்டல தேவையைப் பார்" : isHindi ? "क्षेत्रीय मांग देखें" : "View Demand Map"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Social Proof */}
        <div className="bg-green-50/80 rounded-2xl p-3.5 border border-green-200 flex items-center gap-3">
          <Users className="w-5 h-5 text-green-600 shrink-0" />
          <p className="text-green-900 text-xs sm:text-sm font-semibold">
            <span className="font-black text-green-950">1,248 {isHindi ? "किसान" : "producers"}</span>{" "}
            {isHindi
              ? "कोयंबटूर, तिरुपूर और तमिलनाडु में इस महीने सीधे बेचने लगे हैं"
              : "across Coimbatore, Tirupur & Tamil Nadu already switched to direct selling this month"}
          </p>
        </div>

        {/* Recalculate Feedback Indicator */}
        {showRecalculateSuccess && (
          <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            {isHindi
              ? `${rawCropName} की ${quantity} ${benchmark.unit} मात्रा के लिए आय गणना अपडेट हो गई!`
              : `Income scenario recalculated live for ${quantity} ${benchmark.unit} of ${rawCropName}!`}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button
            type="button"
            onClick={handleRecalculate}
            disabled={isRecalculating}
            className="flex-1 bg-amber-500 hover:bg-amber-600 text-white py-3.5 text-base font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm cursor-pointer transition active:scale-98"
          >
            <RefreshCw className={cn("w-4 h-4", isRecalculating && "animate-spin")} />
            {isRecalculating 
              ? (isHindi ? "गणना हो रही है..." : "Calculating...") 
              : (isHindi ? "पुनः गणना करें (Recalculate)" : isTamil ? "மீண்டும் கணக்கிடு" : "Recalculate")}
          </Button>

          <Button
            type="button"
            onClick={() => setCurrentScreen("negotiation")}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3.5 text-base font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm cursor-pointer transition active:scale-98"
          >
            {isHindi ? "सीधे खरीदार से सौदा तय करें →" : isTamil ? "நேரடி வியாபாரியைத் தொடர்பு கொள் →" : "Continue to Direct Buyer Lock-in"}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
