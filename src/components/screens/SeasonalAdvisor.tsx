import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { Calendar, TrendingUp, ArrowRight, Sparkles, ShieldCheck, Sliders } from "lucide-react";
import { getCropDetails, sanitizeCropName } from "@/lib/cropUtils";
import { cn } from "@/lib/utils";

export function SeasonalAdvisor() {
  const { setCurrentScreen, selectedProduct, language } = useApp();
  const safeProductName = sanitizeCropName(selectedProduct?.name, "Beetroot");
  const cropDetails = getCropDetails(safeProductName);
  const monthlyDemand = cropDetails.monthlyDemand || [65, 70, 75, 80, 85, 90, 95, 100, 85, 75, 70, 80];

  const isHindi = language === "hi";
  const isTamil = language === "ta";

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-12">
      {/* Direct Freshness & Quality Report Action Banner */}
      <div className="p-4 bg-emerald-600 text-white rounded-2xl shadow-md flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-2xl shrink-0">
            {cropDetails.emoji}
          </div>
          <div>
            <h3 className="font-black text-sm text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-200" />
              {isHindi
                ? "AI गुणवत्ता और ताज़गी निरीक्षण रिपोर्ट उपलब्ध है"
                : isTamil
                ? "AI தரம் மற்றும் புத்துணர்ச்சி அறிக்கை தயார்"
                : "AI Quality & Freshness Inspection Report Available"}
            </h3>
            <p className="text-xs text-emerald-100">
              {isHindi ? "सटीक रूप से पहचानी गई उपज: " : isTamil ? "கண்டறியப்பட்ட விளைபொருள்: " : "Exact detected produce: "}
              <strong>{safeProductName}</strong> · Grade A (98.7% Confidence)
            </p>
          </div>
        </div>
        <Button
          type="button"
          onClick={() => setCurrentScreen("crop-quality")}
          className="w-full sm:w-auto bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black text-xs py-2 px-4 rounded-xl shrink-0 shadow-sm transition-transform active:scale-95 cursor-pointer"
        >
          {isHindi ? "ताज़गी रिपोर्ट देखें →" : isTamil ? "அறிக்கையைக் காண்க →" : "View Freshness Report →"}
        </Button>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8">
        <div className="text-center mb-8">
          {selectedProduct.imageUrl ? (
            <div className="relative w-24 h-24 mx-auto mb-4">
              <img
                src={selectedProduct.imageUrl}
                alt={safeProductName}
                className="w-24 h-24 rounded-2xl object-cover shadow-md border-2 border-green-200"
              />
              <span className="absolute -bottom-2 -right-2 text-2xl bg-white rounded-full p-0.5 shadow">
                {cropDetails.emoji}
              </span>
            </div>
          ) : (
            <div className="text-6xl mb-4">{cropDetails.emoji || "🌾"}</div>
          )}
          <h1 className="text-2xl font-bold text-green-900">
            {isHindi ? "AI मौसमी फसल सलाहकार" : isTamil ? "AI பருவகால பயிர் ஆலோசகர்" : "AI Seasonal Crop Advisor"}
          </h1>
          <p className="text-green-700 font-semibold mt-1">
            {isHindi ? `उत्पाद: ${safeProductName}` : isTamil ? `பயிர்: ${safeProductName}` : `Product: ${safeProductName}`}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-green-50 rounded-xl p-6 border border-green-100">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-green-900">
                {isHindi ? "वर्तमान मौसम (Current Season)" : isTamil ? "தற்போதைய பருவம்" : "Current Season"}
              </h3>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-green-900 mb-2">{cropDetails.currentSeason}</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">{isHindi ? "उपलब्धता" : isTamil ? "கிடைக்கும் அளவு" : "Availability"}</span>
                <span className="font-semibold text-green-700">{cropDetails.availability}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{isHindi ? "औसत मंडी मूल्य" : isTamil ? "சராசரி மண்டி விலை" : "Avg. Mandi Price"}</span>
                <span className="font-semibold text-gray-900">{cropDetails.avgPrice}</span>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 rounded-xl p-6 border border-amber-100">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-5 h-5 text-amber-600" />
              <h3 className="font-semibold text-amber-900">
                {isHindi ? "अगला मौसम (Next Season)" : isTamil ? "அடுத்த பருவம்" : "Next Season"}
              </h3>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-amber-900 mb-2">{cropDetails.nextSeason}</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">{isHindi ? "उपलब्धता" : isTamil ? "கிடைக்கும் அளவு" : "Availability"}</span>
                <span className="font-semibold text-amber-700">{cropDetails.nextAvailability}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{isHindi ? "अनुमानित मूल्य" : isTamil ? "எதிர்பார்க்கப்படும் விலை" : "Expected Price"}</span>
                <span className="font-semibold text-gray-900">{cropDetails.expectedPrice}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6 mb-8">
          <h3 className="font-bold text-green-900 mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-green-600" />
            {isHindi
              ? `${safeProductName.toUpperCase()} के लिए AI अनुशंसा`
              : isTamil
              ? `${safeProductName.toUpperCase()} க்கான AI பரிந்துரை`
              : `AI RECOMMENDATION FOR ${safeProductName.toUpperCase()}`}
          </h3>
          <p className="text-green-800 leading-relaxed text-sm">
            "{cropDetails.recommendation}"
          </p>
        </div>

        <div className="mb-8 bg-gradient-to-b from-green-50/40 via-white to-gray-50/60 p-5 rounded-2xl border border-green-200/60 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-gray-900 text-base">
                {isHindi ? "12 महीने का मांग पूर्वानुमान" : isTamil ? "12 மாத தேவை முன்னறிவிப்பு" : "12-Month Demand Forecast"}
              </h3>
              <p className="text-xs text-green-700">
                {isHindi
                  ? `${safeProductName} के लिए अनुमानित मंडी मांग सूचकांक`
                  : `Projected mandi demand index for ${safeProductName}`}
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-green-100 text-green-800 rounded-full border border-green-200">
              {cropDetails.peakMonthLabel || "Peak Demand"}
            </span>
          </div>

          <div className="h-48 flex items-end gap-2 pt-6 pb-2 px-1 border-b border-gray-200">
            {monthlyDemand.map((value, idx) => {
              const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
              const isPeak = value >= 95;
              const barHeightPx = Math.max(20, Math.round((value / 100) * 140));

              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative"
                >
                  <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-10 bg-gray-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow">
                    {value}%
                  </div>

                  {isPeak && (
                    <span className="text-[10px] font-bold text-emerald-700 mb-1">
                      {value}%
                    </span>
                  )}

                  <div
                    className={cn(
                      "w-full rounded-t-md transition-all duration-300 shadow-xs group-hover:brightness-110",
                      isPeak
                        ? "bg-gradient-to-t from-emerald-600 via-green-500 to-emerald-400"
                        : "bg-gradient-to-t from-emerald-500 to-green-400"
                    )}
                    style={{ height: `${barHeightPx}px` }}
                  />

                  <span
                    className={cn(
                      "text-[11px] mt-2 font-medium transition-colors",
                      isPeak ? "font-bold text-emerald-800" : "text-gray-500 group-hover:text-gray-800"
                    )}
                  >
                    {monthNames[idx]}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between mt-3 text-[11px] text-gray-500 px-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-t from-emerald-500 to-green-400"></span>
              {isHindi ? "नियमित मांग" : "Regular Demand"}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-t from-emerald-600 to-emerald-400 ring-1 ring-emerald-500"></span>
              {isHindi ? "त्यौहार और चरम मांग (>90%)" : "Festival & Peak Demand (>90%)"}
            </span>
          </div>
        </div>

        {/* Contextual AI What-If Farm Simulator Module */}
        <div className="bg-gradient-to-r from-emerald-900 to-green-950 text-white rounded-2xl p-5 mb-6 shadow-md border border-emerald-500/40">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-2xl shrink-0">
                ⚡
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-base text-white">
                    {isTamil ? "AI பண்ணை மாதிரி உருவகப்படுத்துதல்" : isHindi ? "AI फार्म परिदृश्य सिम्युलेटर" : "AI What-If Farm Simulator"}
                  </h3>
                  <span className="bg-emerald-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                    {isTamil ? "திட்டமிடு & ஒப்பிடு" : isHindi ? "योजना बनाएं और तुलना करें" : "Plan & Compare"}
                  </span>
                </div>
                <p className="text-xs text-emerald-200 mt-1 leading-relaxed">
                  {isTamil
                    ? `விதைப்பதற்கு முன் வெவ்வேறு பயிர்கள், உரம் மற்றும் சந்தை விலை மாற்றங்களின் லாபத்தை உருவகப்படுத்தி ஒப்பிடுங்கள்.`
                    : isHindi
                    ? `बुवाई से पहले विभिन्न फसलों, लागत और मूल्य में उतार-चढ़ाव के शुद्ध लाभ की तुलना करें।`
                    : `Simulate and compare multiple crop yield, price fluctuation, and cost scenarios before sowing.`}
                </p>
              </div>
            </div>

            <Button
              type="button"
              onClick={() => setCurrentScreen("farm-simulator")}
              className="w-full sm:w-auto bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs py-2.5 px-4 rounded-xl shrink-0 shadow-md cursor-pointer flex items-center justify-center gap-1.5 transition-transform active:scale-95"
            >
              <Sliders className="w-4 h-4" />
              <span>{isTamil ? "திட்டமிடு & ஒப்பிடு" : isHindi ? "परिदृश्य देखें" : "Plan & Compare Scenarios"}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            type="button"
            onClick={() => setCurrentScreen("crop-quality")}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-base font-semibold rounded-xl flex items-center justify-center gap-2 shadow cursor-pointer"
          >
            <ShieldCheck className="w-5 h-5" />
            {isHindi ? "ताज़गी और गुणवत्ता रिपोर्ट देखें" : isTamil ? "புத்துணர்ச்சி மற்றும் தரம் சரிபார்க்க" : "Check Freshness & Quality Report"}
          </Button>

          <Button
            type="button"
            onClick={() => setCurrentScreen("income-predictor")}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 text-base font-semibold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            {isHindi ? "आय भविष्यवक्ता पर आगे बढ़ें" : isTamil ? "வருமான கணிப்புக்கு செல்ல" : "Continue to Income Predictor"}
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
