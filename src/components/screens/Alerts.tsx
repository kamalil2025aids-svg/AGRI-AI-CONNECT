import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { 
  TrendingUp, Users, AlertTriangle, Volume2, Bell, CheckCircle2, 
  Sparkles, Settings, RefreshCw, Eye, EyeOff, Calendar, ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getPureCropLocalName } from "@/lib/translations";

interface FestivalAlertItem {
  id: number;
  user_id: number;
  user_role: string;
  festival_id: number;
  festival_name?: string;
  product_name: string;
  title: string;
  message: string;
  demand_impact: string;
  confidence: number;
  read_status: boolean;
  created_at: string;
}

interface AlertPreferences {
  festival_alerts_enabled: boolean;
  product_alerts_enabled: boolean;
  price_alerts_enabled: boolean;
}

function localizeAlertTitle(title: string, productName: string, language: string): string {
  if (language === "ta") {
    const match = title.match(/Festive Demand Spike:\s*(.*?)\s*for\s*(.*?)\s*\((\d+)\s*days?\s*remaining\)/i);
    if (match) {
      const crop = getPureCropLocalName(match[1] || productName, "ta");
      const fest = match[2];
      const days = match[3];
      return `பண்டிகை தேவை உயர்வு: ${crop} - ${fest} (${days} நாட்கள் உள்ளன)`;
    }
    return title.replace(/Festive Demand Spike/i, "பண்டிகை தேவை உயர்வு")
                .replace(/remaining/i, "மீதமுள்ளது")
                .replace(/days/i, "நாட்கள்");
  }
  if (language === "hi") {
    const match = title.match(/Festive Demand Spike:\s*(.*?)\s*for\s*(.*?)\s*\((\d+)\s*days?\s*remaining\)/i);
    if (match) {
      const crop = getPureCropLocalName(match[1] || productName, "hi");
      const fest = match[2];
      const days = match[3];
      return `त्योहार मांग उछाल: ${crop} - ${fest} (${days} दिन शेष)`;
    }
    return title.replace(/Festive Demand Spike/i, "त्योहार मांग उछाल")
                .replace(/remaining/i, "शेष")
                .replace(/days/i, "दिन");
  }
  return title;
}

function localizeAlertMessage(msg: string, productName: string, language: string): string {
  if (language === "ta") {
    const cropLocal = getPureCropLocalName(productName, "ta");
    const match = msg.match(/An upcoming festival \((.*?), (\d+) days? remaining\) is forecast to raise wholesale demand for .*? by \+?([0-9.]+)%\.?\s*Expected market rate:\s*Rs\.\s*([0-9.]+)\/kg\./i);
    if (match) {
      const [, fest, days, pct, rate] = match;
      return `வரவிருக்கும் பண்டிகை (${fest}, ${days} நாட்கள் உள்ளன) காரணமாக ${cropLocal} மொத்த விற்பனை தேவை +${pct}% உயரும் என எதிர்பார்க்கப்படுகிறது. உத்தேச சந்தை விலை: ₹${rate}/கிலோ. உயர்தர வியாபாரிகளைப் பெற அறுவடைக் கூடைகளை முன்கூட்டியே தயார் செய்து பட்டியலிடவும்.`;
    }
    return msg;
  }
  if (language === "hi") {
    const cropLocal = getPureCropLocalName(productName, "hi");
    const match = msg.match(/An upcoming festival \((.*?), (\d+) days? remaining\) is forecast to raise wholesale demand for .*? by \+?([0-9.]+)%\.?\s*Expected market rate:\s*Rs\.\s*([0-9.]+)\/kg\./i);
    if (match) {
      const [, fest, days, pct, rate] = match;
      return `आगामी त्योहार (${fest}, ${days} दिन शेष) के कारण ${cropLocal} की थोक मांग +${pct}% बढ़ने का अनुमान है। अपेक्षित बाज़ार दर: ₹${rate}/किलो। प्रीमियम खरीदारों को आकर्षित करने के लिए अपनी उपज जल्दी सूचीबद्ध करें।`;
    }
    return msg;
  }
  return msg;
}

export function Alerts() {
  const { setCurrentScreen, userRole, language } = useApp();
  const isTamil = language === "ta";
  const isHindi = language === "hi";
  const currentRole = userRole || "producer";

  const [festivalAlerts, setFestivalAlerts] = useState<FestivalAlertItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [showPreferences, setShowPreferences] = useState<boolean>(false);
  const [preferences, setPreferences] = useState<AlertPreferences>({
    festival_alerts_enabled: true,
    product_alerts_enabled: true,
    price_alerts_enabled: true,
  });
  const [filterRead, setFilterRead] = useState<"all" | "unread">("all");

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/festival-alerts?role=${currentRole}`);
      const data = await res.json();
      if (data.success) {
        setFestivalAlerts(data.alerts || []);
        const unread = (data.alerts || []).filter((a: FestivalAlertItem) => !a.read_status).length;
        setUnreadCount(unread);
      }
    } catch (e) {
      console.error("Error fetching alerts", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchPreferences = async () => {
    try {
      const res = await fetch("/api/festival-alert-preferences?user_id=1");
      const data = await res.json();
      if (data.success && data.preferences) {
        setPreferences(data.preferences);
      }
    } catch (e) {
      console.error("Error loading alert preferences", e);
    }
  };

  const handleTogglePref = async (key: keyof AlertPreferences) => {
    const updated = { ...preferences, [key]: !preferences[key] };
    setPreferences(updated);
    try {
      await fetch("/api/festival-alert-preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: 1,
          ...updated,
        }),
      });
    } catch (e) {
      console.error("Failed to save alert preference", e);
    }
  };

  const handleMarkAsRead = async (alertId: number) => {
    try {
      const res = await fetch(`/api/festival-alerts/${alertId}/read`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (data.success) {
        setFestivalAlerts((prev) =>
          prev.map((a) => (a.id === alertId ? { ...a, read_status: true } : a))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      }
    } catch (e) {
      console.error("Error marking alert as read", e);
    }
  };

  useEffect(() => {
    fetchAlerts();
    fetchPreferences();
  }, [currentRole]);

  const displayedAlerts = festivalAlerts.filter((a) => {
    if (filterRead === "unread") return !a.read_status;
    return true;
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Title Bar */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xl border border-green-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            {isTamil ? "ஸ்மார்ட் அக்ரி AI கட்டுப்பாட்டு மையம்" : isHindi ? "स्मार्ट एग्री AI डिस्पैच सेंटर" : "Smart Agri AI Dispatch Center"}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-green-950 flex items-center gap-2">
            <Bell className="w-7 h-7 text-green-600" />
            {isTamil ? "நேரடி சந்தை & பண்டிகை கால எச்சரிக்கைகள்" : isHindi ? "लाइव बाज़ार और त्योहार अलर्ट" : "Live Market & Festival Alerts"}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            {isTamil 
              ? `உங்கள் ${currentRole === "producer" ? "பண்ணை அறுவடை பட்டியல்கள்" : "கொள்முதல் ஆர்டர்கள்"} மற்றும் பிராந்திய பண்டிகைகளுக்கான நிகழ்நேர அறிவிப்புகள்`
              : isHindi
              ? `आपके ${currentRole === "producer" ? "खेत की फसल लिस्टिंग" : "खरीद ऑर्डर"} और क्षेत्रीय त्योहारों के लिए रीयल-टाइम सूचनाएं`
              : `Real-time notifications tailored to your ${currentRole === "producer" ? "farm harvest listings" : "procurement orders"} and regional festivals`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPreferences(!showPreferences)}
            className="inline-flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            {showPreferences 
              ? (isTamil ? "அமைப்புகளை மூடு" : isHindi ? "सेटिंग्स बंद करें" : "Close Settings")
              : (isTamil ? "அறிவிப்பு அமைப்புகள்" : isHindi ? "अधिसूचना सेटिंग्स" : "Notification Settings")}
          </button>

          <button
            onClick={fetchAlerts}
            className="p-2 rounded-xl bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 transition cursor-pointer"
            title={isTamil ? "எச்சரிக்கைகளைப் புதுப்பி" : isHindi ? "अलर्ट रीफ्रेश करें" : "Refresh alerts"}
          >
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
          </button>
        </div>
      </div>

      {/* NOTIFICATION PREFERENCES DRAWER / CARD */}
      {showPreferences && (
        <div className="bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-300 rounded-3xl p-5 sm:p-6 space-y-3">
          <h3 className="text-sm font-extrabold text-emerald-950 flex items-center gap-2">
            <Settings className="w-4 h-4 text-emerald-700" />
            {isTamil ? "ஸ்மார்ட் பண்டிகை & சந்தை எச்சரிக்கை அமைப்புகள்" : isHindi ? "स्मार्ट त्योहार और बाज़ार अलर्ट प्राथमिकताएं" : "Smart Festival & Market Alert Preferences"}
          </h3>
          <p className="text-xs text-emerald-800">
            {isTamil ? "உங்கள் கணக்கிற்கு எந்தெந்த தானியங்கி AI எச்சரிக்கைகள் வர வேண்டும் என்பதைக் கட்டுப்படுத்துங்கள்." : isHindi ? "नियंत्रित करें कि आपकी प्रोफ़ाइल पर कौन से स्वचालित AI अलर्ट भेजे जाएं।" : "Control which automated AI alerts are dispatched to your profile."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <label className="flex items-center gap-2 bg-white p-3 rounded-xl border border-emerald-200 cursor-pointer text-xs font-bold text-gray-800">
              <input
                type="checkbox"
                checked={preferences.festival_alerts_enabled}
                onChange={() => handleTogglePref("festival_alerts_enabled")}
                className="w-4 h-4 text-green-600 rounded border-gray-300"
              />
              {isTamil ? "பண்டிகை கால தேவை எச்சரிக்கைகள்" : isHindi ? "त्योहार मांग उछाल अलर्ट" : "Festival Surge Alerts"}
            </label>

            <label className="flex items-center gap-2 bg-white p-3 rounded-xl border border-emerald-200 cursor-pointer text-xs font-bold text-gray-800">
              <input
                type="checkbox"
                checked={preferences.product_alerts_enabled}
                onChange={() => handleTogglePref("product_alerts_enabled")}
                className="w-4 h-4 text-green-600 rounded border-gray-300"
              />
              {isTamil ? "குறிப்பிட்ட விளைபொருள் நுண்ணறிவு" : isHindi ? "उत्पाद-विशिष्ट विश्लेषण" : "Product-Specific Insights"}
            </label>

            <label className="flex items-center gap-2 bg-white p-3 rounded-xl border border-emerald-200 cursor-pointer text-xs font-bold text-gray-800">
              <input
                type="checkbox"
                checked={preferences.price_alerts_enabled}
                onChange={() => handleTogglePref("price_alerts_enabled")}
                className="w-4 h-4 text-green-600 rounded border-gray-300"
              />
              {isTamil ? "மொத்த மண்டி விலை உயர்வுகள்" : isHindi ? "थोक मंडी मूल्य वृद्धि" : "Wholesale Mandi Spikes"}
            </label>
          </div>
        </div>
      )}

      {/* FILTER PILLS */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setFilterRead("all")}
            className={cn(
              "px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer",
              filterRead === "all"
                ? "bg-green-700 text-white shadow-sm"
                : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
            )}
          >
            {isTamil ? `அனைத்து எச்சரிக்கைகள் (${festivalAlerts.length})` : isHindi ? `सभी अलर्ट (${festivalAlerts.length})` : `All Alerts (${festivalAlerts.length})`}
          </button>
          <button
            onClick={() => setFilterRead("unread")}
            className={cn(
              "px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer",
              filterRead === "unread"
                ? "bg-green-700 text-white shadow-sm"
                : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
            )}
          >
            {isTamil ? "படிக்காதவை" : isHindi ? "अपठित" : "Unread"}
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        <span className="text-xs font-semibold text-gray-500">
          {isTamil 
            ? `பங்கு: ${currentRole === "producer" ? "உற்பத்தியாளர் / விவசாயி" : "வாங்குபவர் / வியாபாரி"}`
            : isHindi 
            ? `भूमिका: ${currentRole === "producer" ? "किसान / उत्पादक" : "खरीदार / व्यापारी"}`
            : `Role: ${currentRole}`}
        </span>
      </div>

      {/* DYNAMIC SMART FESTIVAL ALERTS FROM API */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white p-8 rounded-3xl text-center border border-gray-200">
            <RefreshCw className="w-8 h-8 text-green-600 animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-500 font-semibold">
              {isTamil ? "ஸ்மார்ட் எச்சரிக்கைகள் ஒத்திசைக்கப்படுகின்றன..." : isHindi ? "स्मार्ट अलर्ट सिंक हो रहे हैं..." : "Synchronizing smart festival alerts..."}
            </p>
          </div>
        ) : displayedAlerts.length === 0 ? (
          <div className="bg-white p-8 rounded-3xl text-center border border-gray-200">
            <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-gray-800">
              {isTamil ? "அனைத்து எச்சரிக்கைகளும் படிக்கப்பட்டன!" : isHindi ? "सभी अलर्ट देख लिए गए हैं!" : "All alerts reviewed!"}
            </h4>
            <p className="text-xs text-gray-500 mt-1">
              {isTamil ? "தற்போது புதிய படிக்காத எச்சரிக்கைகள் எதுவும் இல்லை." : isHindi ? "आपकी चुनी गई भूमिका के लिए कोई अपठित अलर्ट नहीं है।" : "No unread alerts for your selected role."}
            </p>
          </div>
        ) : (
          displayedAlerts.map((alert) => {
            const localizedTitle = localizeAlertTitle(alert.title, alert.product_name, language);
            const localizedMsg = localizeAlertMessage(alert.message, alert.product_name, language);
            const localizedCrop = getPureCropLocalName(alert.product_name, language);
            const impactLabel = alert.demand_impact.toLowerCase().includes("high")
              ? (isTamil ? "அதிகம்" : isHindi ? "उच्च" : alert.demand_impact)
              : alert.demand_impact.toLowerCase().includes("medium")
              ? (isTamil ? "மிதமானது" : isHindi ? "मध्यम" : alert.demand_impact)
              : (isTamil ? "குறைவு" : isHindi ? "कम" : alert.demand_impact);

            return (
              <div
                key={alert.id}
                className={cn(
                  "bg-white rounded-3xl shadow-md p-5 sm:p-6 border transition relative",
                  !alert.read_status
                    ? "border-l-8 border-l-green-600 border-green-200 bg-emerald-50/20"
                    : "border-gray-200 opacity-80"
                )}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">
                      {currentRole === "producer" ? "🌾" : "🛒"}
                    </span>
                    <div>
                      <h3 className="font-extrabold text-sm sm:text-base text-green-950 leading-tight">
                        {localizedTitle}
                      </h3>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {isTamil ? "விளைபொருள்:" : isHindi ? "उपज:" : "Produce:"} <strong className="text-gray-800">{localizedCrop}</strong> · {isTamil ? "தாக்கம்:" : isHindi ? "प्रभाव:" : "Impact:"}{" "}
                        <span className="text-red-700 font-bold">{impactLabel}</span> · {isTamil ? "நம்பகத்தன்மை:" : isHindi ? "सटीकता:" : "Confidence:"}{" "}
                        <span className="text-blue-700 font-bold">{Math.round(alert.confidence * 100)}%</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!alert.read_status ? (
                      <button
                        onClick={() => handleMarkAsRead(alert.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-2.5 py-1 rounded-lg transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                        {isTamil ? "படித்ததாகக் குறிக்கவும்" : isHindi ? "पढ़ा हुआ चिह्नित करें" : "Mark Read"}
                      </button>
                    ) : (
                      <span className="text-[11px] text-gray-500 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-gray-400" /> {isTamil ? "படிக்கப்பட்டது" : isHindi ? "पढ़ा गया" : "Read"}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed mb-4 pl-7">
                  {localizedMsg}
                </p>

                <div className="pl-7 pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-gray-500 font-medium">
                    {new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}, {new Date(alert.created_at).toLocaleDateString()}
                  </span>

                  <button
                    onClick={() => setCurrentScreen(currentRole === "producer" ? "demand-forecast" : "buyer-demand")}
                    className="inline-flex items-center gap-1 text-green-700 hover:text-green-800 font-extrabold text-xs cursor-pointer"
                  >
                    {isTamil ? "பண்டிகை கால அட்டவணை & யுக்தியைக் காண்க" : isHindi ? "त्योहार कैलेंडर और रणनीति देखें" : "View Festival Calendar & Strategy"}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* SPOILAGE AND IMMEDIATE LOGISTICS ALERTS (PRESERVED) */}
      <div className="pt-4 border-t border-gray-200">
        <h3 className="text-xs font-black uppercase text-gray-500 tracking-wider mb-3">
          {isTamil ? "லாஜிஸ்டிக்ஸ் மற்றும் விளைபொருள் பாதுகாப்பு கண்காணிப்பு" : isHindi ? "लॉजिस्टिक्स और फसल बर्बादी रोकथाम मॉनिटर" : "Preserved Logistics & Spoilage Monitors"}
        </h3>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-red-500">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <h3 className="font-bold text-red-900 text-sm">
                {isTamil ? "முக்கிய விளைபொருள் அழுகல் தடுப்பு எச்சரிக்கை" : isHindi ? "महत्वपूर्ण फसल बर्बादी रोकथाम अलर्ट" : "CRITICAL SPOILAGE PREVENTION ALERT"}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-gray-800 mb-3">
              {isTamil 
                ? "நீங்கள் பட்டியலிட்ட மல்லிகைப் பூ கூடைகள் 8 மணி நேரத்திற்கு முன் பறிக்கப்பட்டன - ஈரப்பதம் குறைகிறது. கோயம்புத்தூர் மொத்த சந்தையில் 2 சரிபார்க்கப்பட்ட வியாபாரிகள் உடனடியாக வாங்க தயாராக உள்ளனர்."
                : isHindi
                ? "आपके द्वारा सूचीबद्ध चमेली के फूलों की कटाई 8 घंटे पहले हुई थी - नमी कम हो रही है। कोयंबटूर थोक केंद्र में 2 सत्यापित खरीदार सक्रिय हैं।"
                : "Your listed jasmine flower crates were harvested 8 hours ago — moisture levels dropping. 2 verified buyers are active nearby in Coimbatore wholesale hub."}
            </p>
            <Button
              onClick={() => setCurrentScreen("spoilage")}
              className="bg-red-600 hover:bg-red-700 text-white text-xs py-2 px-4 font-bold rounded-xl cursor-pointer"
            >
              {isTamil ? "அழுகும் நேரக் கணக்கீட்டைப் பார்த்து அருகிலுள்ள வாங்குபவர்களை இணைக்கவும்" : isHindi ? "खराबी काउंटडाउन देखें और पास के खरीदारों से जुड़ें" : "Inspect Spoilage Countdown & Connect Nearby Buyers"}
            </Button>
          </div>
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="flex gap-4 pt-4">
        <Button
          onClick={() => alert(isTamil ? "செயலில் உள்ள அறிவிப்புகளை தமிழில் வாசிக்கிறது..." : isHindi ? "सक्रिय सूचनाओं को हिंदी में पढ़ रहा है..." : "Reading active notifications aloud...")}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3.5 font-bold rounded-2xl flex items-center justify-center gap-2 shadow-md text-sm cursor-pointer"
        >
          <Volume2 className="w-5 h-5" />
          {isTamil ? "குரல் வழி வாசிப்பு" : isHindi ? "वॉइस से सुनें" : "Voice Readout"}
        </Button>
        <Button
          onClick={() => setCurrentScreen("crop-quality")}
          className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border border-emerald-300 py-3.5 font-bold rounded-2xl text-sm cursor-pointer"
        >
          {isTamil ? "ஆப்டிகல் பயிர் தர ஸ்கேனர்" : isHindi ? "ऑप्टिकल फसल गुणवत्ता स्कैनर" : "Optical Crop Quality Scanner"}
        </Button>
      </div>
    </div>
  );
}
