import { ReactNode } from "react";
import { Home, Search, MessageCircle, Bell, User } from "lucide-react";
import { useApp, Screen } from "@/contexts/AppContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { setCurrentScreen, userRole } = useApp();
  const { t } = useLanguage();

  const navItems: { icon: any; label: string; screen: Screen }[] = [
    { icon: Home, label: t("home"), screen: userRole === "buyer" ? "buyer-voice-search" : "add-product" },
    { icon: Search, label: t("search"), screen: userRole === "buyer" ? "nearby-producers" : "demand-map" },
    { icon: MessageCircle, label: t("chat"), screen: "chat" },
    { icon: Bell, label: t("alerts"), screen: "alerts" },
    { icon: User, label: t("profile"), screen: "settings" },
  ];

  return (
    <div className="min-h-screen bg-green-50">
      {/* Header */}
      <header className="bg-green-900 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-xl">🌿</span>
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">AgriAI Connect</h1>
              <p className="text-xs text-green-300">AI-Powered Smart Marketplace</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-green-800 rounded-full transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <button className="p-2 hover:bg-green-800 rounded-full transition-colors">
              <User className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 pb-24">{children}</main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-green-100 shadow-lg z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-around py-2">
            {navItems.map((item, index) => (
              <button
                key={index}
                onClick={() => setCurrentScreen(item.screen)}
                className="flex flex-col items-center gap-1 px-4 py-2 rounded-lg hover:bg-green-50 transition-colors"
              >
                <item.icon className="w-6 h-6 text-green-700" />
                <span className="text-xs text-green-800">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}