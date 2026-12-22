import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { Sprout, Globe, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const languages = [
  { code: "en", name: "English", native: "English", flag: "🇬🇧" },
  { code: "ta", name: "Tamil", native: "தமிழ்", flag: "🇮🇳" },
  { code: "hi", name: "Hindi", native: "हिंदी", flag: "🇮🇳" },
  { code: "te", name: "Telugu", native: "తెలుగు", flag: "🇮🇳" },
  { code: "ml", name: "Malayalam", native: "മലയാളം", flag: "🇮🇳" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", flag: "🇮🇳" },
];

export function LanguageSelection() {
  const { setCurrentScreen, setLanguage, language, isAuthenticated } = useApp();
  const [selected, setSelected] = useState(language || "en");

  const handleContinue = () => {
    setLanguage(selected);
    try {
      localStorage.setItem("agriai_lang", selected);
    } catch (e) {}
    setCurrentScreen(isAuthenticated ? "add-product" : "login-selection");
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-10">
        <div className="w-24 h-24 bg-green-600 rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-lg">
          <Sprout className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-green-900">AgriAI Connect</h1>
        <p className="text-green-700 mt-2 text-lg">AI-Powered Smart Marketplace for Local Producers</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center gap-2 mb-6">
          <Globe className="w-5 h-5 text-green-600" />
          <h2 className="text-xl font-semibold text-green-900">Select Your Language</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => setSelected(lang.code)}
              className={cn(
                "p-4 rounded-xl border-2 transition-all text-center",
                selected === lang.code
                  ? "border-green-600 bg-green-50 shadow-md"
                  : "border-gray-200 hover:border-green-300 hover:bg-green-50/50"
              )}
            >
              <div className="text-3xl mb-2">{lang.flag}</div>
              <div className="font-semibold text-green-900">{lang.native}</div>
              <div className="text-sm text-gray-500">{lang.name}</div>
              {selected === lang.code && (
                <div className="mt-2 flex justify-center">
                  <Check className="w-5 h-5 text-green-600" />
                </div>
              )}
            </button>
          ))}
        </div>

        <Button
          onClick={handleContinue}
          className="w-full mt-8 bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-semibold rounded-xl"
        >
          Continue
        </Button>

        <p className="text-center text-sm text-gray-500 mt-4">
          You can change language later in settings.
        </p>
      </div>
    </div>
  );
}