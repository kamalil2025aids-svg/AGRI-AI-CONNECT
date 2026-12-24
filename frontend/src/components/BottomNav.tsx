import { useApp } from "@/contexts/AppContext";
import { Home, Search, MessageCircle, Bell, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const { setCurrentScreen, currentScreen, userRole, language } = useApp();

  const isHindi = language === "hi";
  const isTamil = language === "ta";
  const isTelugu = language === "te";

  const labels = {
    home: isHindi ? "होम" : isTamil ? "முகப்பு" : isTelugu ? "హోమ్" : "Home",
    search: isHindi ? "खोज" : isTamil ? "தேடல்" : isTelugu ? "శోధన" : "Search",
    chat: isHindi ? "चैट" : isTamil ? "அரட்டை" : isTelugu ? "చాట్" : "Chat",
    alerts: isHindi ? "अलर्ट" : isTamil ? "எச்சரிக்கை" : isTelugu ? "హెచ్చరికలు" : "Alerts",
    profile: isHindi ? "प्रोफ़ाइल" : isTamil ? "சுயவிவரம்" : isTelugu ? "ప్రొఫైల్" : "Profile",
  };

  const navItems = [
    {
      icon: Home,
      label: labels.home,
      screen: userRole === "producer" ? "add-product" : "buyer-voice-search",
    },
    {
      icon: Search,
      label: labels.search,
      screen: userRole === "producer" ? "demand-map" : "nearby-producers",
    },
    {
      icon: MessageCircle,
      label: labels.chat,
      screen: "chat",
    },
    {
      icon: Bell,
      label: labels.alerts,
      screen: "alerts",
    },
    {
      icon: User,
      label: labels.profile,
      screen: "settings",
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-30">
      <div className="container mx-auto">
        <div className="flex justify-around py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.screen;
            return (
              <button
                key={item.label}
                onClick={() => setCurrentScreen(item.screen as any)}
                className={cn(
                  "flex flex-col items-center px-4 py-2 rounded-lg transition-colors cursor-pointer",
                  isActive ? "text-green-600 font-bold" : "text-gray-500 hover:text-green-600"
                )}
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                <span className="text-[11px] sm:text-xs mt-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
