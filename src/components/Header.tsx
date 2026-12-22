import { useApp } from "@/contexts/AppContext";
import { Sprout, Bell, User, Globe, ShieldCheck, Award, Sparkles } from "lucide-react";
import { MandiTicker } from "@/components/MandiTicker";

export function Header() {
  const { setCurrentScreen, isAuthenticated, userRole, currentScreen, language } = useApp();

  const isTamil = language === "ta";
  const isHindi = language === "hi";

  const langBadge = (language || "en").toUpperCase();

  return (
    <header className="bg-green-800 text-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentScreen("language")}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
          >
            <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
              <Sprout className="w-6 h-6" />
            </div>
            <div className="text-left">
              <h1 className="font-bold text-lg leading-tight">AgriAI Connect</h1>
              <p className="text-xs text-green-300">
                {isTamil ? "ஸ்மார்ட் சந்தை" : isHindi ? "स्मार्ट बाज़ार" : "Smart Marketplace"}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            {isAuthenticated && (
              <>
                <button
                  onClick={() => setCurrentScreen("fraud-detection")}
                  title="Verify Product Authenticity (Real vs Fake)"
                  className={`p-2 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                    currentScreen === "fraud-detection"
                      ? "bg-emerald-600 text-white ring-2 ring-emerald-300"
                      : "hover:bg-green-700 text-emerald-200"
                  }`}
                >
                  <ShieldCheck className="w-5 h-5 text-emerald-300" />
                  <span className="hidden md:inline">
                    {isTamil ? "உண்மைத்தன்மை" : isHindi ? "प्रामाणिकता" : "Authenticity"}
                  </span>
                </button>
                <button
                  onClick={() => setCurrentScreen("producer-feedback")}
                  title="Producer Feedback & Reputation Hub"
                  className={`p-2 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                    currentScreen === "producer-feedback"
                      ? "bg-emerald-600 text-white ring-2 ring-emerald-300"
                      : "hover:bg-green-700 text-amber-200"
                  }`}
                >
                  <Award className="w-5 h-5 text-amber-300" />
                  <span className="hidden md:inline">
                    {isTamil ? "கருத்துகள்" : isHindi ? "प्रतिक्रिया" : "Feedback"}
                  </span>
                </button>
                <button
                  onClick={() => setCurrentScreen("alerts")}
                  className="relative p-2 hover:bg-green-700 rounded-lg transition-colors cursor-pointer"
                  title="Alerts"
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-amber-400 rounded-full"></span>
                </button>
                <button
                  onClick={() => setCurrentScreen("settings")}
                  className="p-2 hover:bg-green-700 rounded-lg transition-colors cursor-pointer"
                  title="Profile & Settings"
                >
                  <User className="w-5 h-5" />
                </button>
              </>
            )}
            <button
              onClick={() => setCurrentScreen("language")}
              title="Change Language"
              className="p-2 hover:bg-green-700 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer bg-green-900/60 border border-green-600/60"
            >
              <Globe className="w-4 h-4 text-emerald-300" />
              <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider">
                {langBadge}
              </span>
            </button>
          </div>
        </div>
      </div>
      <MandiTicker />
    </header>
  );
}
