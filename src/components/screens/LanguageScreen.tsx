import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

const languages = [
  { code: "en", name: "English", native: "English", flag: "🇬🇧" },
  { code: "ta", name: "Tamil", native: "தமிழ்", flag: "🇮🇳" },
  { code: "hi", name: "Hindi", native: "हिंदी", flag: "🇮🇳" },
  { code: "te", name: "Telugu", native: "తెలుగు", flag: "🇮🇳" },
  { code: "ml", name: "Malayalam", native: "മലയാളം", flag: "🇮🇳" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", flag: "🇮🇳" },
];

export function LanguageScreen() {
  const { setCurrentScreen } = useApp();
  const { setLanguage, t } = useLanguage();
  const [selected, setSelected] = useState("en");

  const handleContinue = () => {
    setLanguage(selected as any);
    setCurrentScreen("login-selection");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-green-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-green-600 rounded-full mx-auto flex items-center justify-center shadow-lg shadow-green-200 mb-4">
            <span className="text-5xl">🌿</span>
          </div>
          <h1 className="text-3xl font-bold text-green-900">AgriAI Connect</h1>
          <p className="text-green-700 mt-2">{t("app.tagline")}</p>
        </div>

        {/* Language Selection */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h2 className="text-xl font-semibold text-green-900 mb-4 text-center">
            {t("language.select")}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setSelected(lang.code)}
                className={cn(
                  "p-4 rounded-xl border-2 transition-all text-center",
                  selected === lang.code
                    ? "border-green-600 bg-green-50 shadow-md"
                    : "border-gray-200 hover:border-green-300"
                )}
              >
                <div className="text-3xl mb-2">{lang.flag}</div>
                <div className="font-semibold text-green-900">{lang.native}</div>
                <div className="text-sm text-gray-500">{lang.name}</div>
              </button>
            ))}
          </div>

          <Button
            onClick={handleContinue}
            className="w-full mt-6 bg-green-600 hover:bg-green-700 text-white py-6 text-lg font-semibold rounded-xl"
          >
            {t("continue")} →
          </Button>

          <p className="text-center text-sm text-gray-500 mt-4">
            You can change language later in settings.
          </p>
        </div>
      </div>
    </div>
  );
}