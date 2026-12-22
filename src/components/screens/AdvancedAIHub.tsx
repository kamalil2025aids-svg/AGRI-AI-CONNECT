import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { 
  Calendar, Recycle, Sliders, LifeBuoy, Award, Users, 
  Sparkles, ArrowRight, ShieldCheck, CheckCircle2, TrendingUp, 
  Leaf, Store, Factory, DollarSign, CloudSun
} from "lucide-react";
import { cn } from "@/lib/utils";

export function AdvancedAIHub() {
  const { setCurrentScreen, userRole } = useApp();
  const [role, setRole] = useState<"producer" | "buyer">(userRole === "buyer" ? "buyer" : "producer");

  const features = [
    {
      id: 1,
      screenKey: "smart-harvest" as const,
      num: "1",
      title: "AI Smart Harvest Timing Predictor",
      tagline: "Know when to harvest. Get better prices.",
      icon: Calendar,
      color: "border-emerald-300 hover:border-emerald-500",
      accentBg: "bg-emerald-50 text-emerald-800",
      pill: "AI Powered · Location Aware",
      previewData: {
        headline: "Banana · Maturity 75%",
        subtext: "Expected Harvest: 12 Apr - 18 Apr (5–11 days)",
        weather: "28°C Partly Cloudy",
        confidence: "87% Confidence"
      },
      bullets: [
        "Predicts optimal harvest time using crop data, weather & ML.",
        "Suggests the best time to list in the marketplace.",
        "Helps producers get higher returns."
      ]
    },
    {
      id: 2,
      screenKey: "waste-to-profit" as const,
      num: "2",
      title: "AI Crop Waste-to-Profit Advisor",
      tagline: "Less waste. More value.",
      icon: Recycle,
      color: "border-teal-300 hover:border-teal-500",
      accentBg: "bg-teal-50 text-teal-800",
      pill: "Reduce Waste · Create Value",
      previewData: {
        headline: "Tomato · Grade B (Lower Quality)",
        subtext: "Recovery Value: ₹12 – 18 / kg (Processing)",
        weather: "Tomato Puree & Animal Feed",
        confidence: "82% Confidence"
      },
      bullets: [
        "Identifies alternative uses for unsold or lower-grade products.",
        "Recommends processing, composting or other options.",
        "Helps recover value and reduce food waste."
      ]
    },
    {
      id: 3,
      screenKey: "farm-simulator" as const,
      num: "3",
      title: "AI What-If Farm Simulator",
      tagline: "Plan better. See the possible outcomes.",
      icon: Sliders,
      color: "border-green-300 hover:border-green-500",
      accentBg: "bg-green-50 text-green-800",
      pill: "AI Simulation · Multiple Scenarios",
      previewData: {
        headline: "Tomato (1 Acre) · Multi-Scenario Test",
        subtext: "Best Scenario: Higher Yield (+24% Profit)",
        weather: "Break-even: ₹7.92 / kg",
        confidence: "TNAU Economic Benchmark"
      },
      bullets: [
        "Compare different crops and strategies.",
        "See impact of price, yield or cost changes.",
        "Make data-driven decisions with confidence."
      ]
    },
    {
      id: 4,
      screenKey: "unsold-stock" as const,
      num: "4",
      title: "AI Unsold Stock Rescue System",
      tagline: "Turn unsold stock into profit.",
      icon: LifeBuoy,
      color: "border-amber-300 hover:border-amber-500",
      accentBg: "bg-amber-50 text-amber-800",
      pill: "Reduce Wastage · Increase Earnings",
      previewData: {
        headline: "Mango (Grade B) · 500 kg in Coimbatore",
        subtext: "Asking Price: ₹18 / kg (Normal ₹26)",
        weather: "3 Matching Local Buyers",
        confidence: "Ready for Pickup"
      },
      bullets: [
        "Finds unsold or low-interest products.",
        "Matches with potential buyers or processors.",
        "Suggests alternative uses and better prices."
      ]
    },
    {
      id: 5,
      screenKey: "auto-quality" as const,
      num: "5",
      title: "AI Auto Quality Grading & Fair Price Estimator",
      tagline: "Better quality insights. Fairer prices.",
      icon: Award,
      color: "border-emerald-300 hover:border-emerald-500",
      accentBg: "bg-emerald-50 text-emerald-800",
      pill: "AI Vision · Transparent Grading",
      previewData: {
        headline: "Grade A Certified · 98.7% Confidence",
        subtext: "Size: 92% Good · Appearance: 88% Good",
        weather: "Defects: 5% Minor",
        confidence: "Estimated: ₹18 – 24 / kg"
      },
      bullets: [
        "Analyzes product images and quality parameters.",
        "Classifies grade (A, B, C) and estimates fair price range.",
        "Provides transparent quality reports for both roles."
      ]
    },
    {
      id: 6,
      screenKey: "buyer-intent" as const,
      num: "6",
      title: "AI Buyer Intent & Purchase Prediction",
      tagline: "Right product. Right buyer. Right time.",
      icon: Users,
      color: "border-teal-300 hover:border-teal-500",
      accentBg: "bg-teal-50 text-teal-800",
      pill: "AI Matching · Better Connections",
      previewData: {
        headline: "Fresh Vegetables: High Intent ↑ +72%",
        subtext: "Banana: ↑ +45% · Tomato: ↑ +38%",
        weather: "Hotels, Retail Stores & Processors",
        confidence: "3 Active Enquiries"
      },
      bullets: [
        "Analyzes search, enquiry and purchase patterns.",
        "Predicts buyer interests and demand.",
        "Recommends the right products and partners."
      ]
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Top Banner exactly following Infographic Master Header */}
      <div className="bg-gradient-to-r from-emerald-900 via-green-800 to-teal-900 rounded-3xl p-6 sm:p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-700/60 pb-5 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-2xl">
              🌱
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-widest text-emerald-300 font-extrabold block">
                AgriAI Connect Suite
              </span>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                6 Powerful AI Features
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/20 text-xs font-bold text-emerald-200">
              Smarter Decisions · Higher Yields · Greater Profits
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="text-emerald-100 text-sm sm:text-base max-w-2xl leading-relaxed">
            Full-stack agricultural intelligence combining computer vision, agronomic predictive models, multi-scenario simulations, distress stock rescue, and machine-learned buyer intent matching.
          </p>

          <div className="flex items-center bg-white/10 backdrop-blur-md p-1.5 rounded-2xl border border-white/20 shrink-0">
            <button
              onClick={() => setRole("producer")}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer",
                role === "producer" ? "bg-white text-green-950 shadow-md" : "text-emerald-200 hover:text-white"
              )}
            >
              👨‍🌾 For Producers (Sellers)
            </button>
            <button
              onClick={() => setRole("buyer")}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer",
                role === "buyer" ? "bg-white text-green-950 shadow-md" : "text-emerald-200 hover:text-white"
              )}
            >
              🛒 For Buyers & Processors
            </button>
          </div>
        </div>
      </div>

      {/* 6 Master Cards Grid matching Infographic (2 rows x 3 columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <div
              key={f.id}
              onClick={() => setCurrentScreen(f.screenKey)}
              className={cn(
                "bg-white rounded-3xl p-6 border-2 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between group cursor-pointer",
                f.color
              )}
            >
              <div className="space-y-4">
                {/* Header with Circular Badge */}
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-700 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-sm">
                    {f.num}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-black text-base text-gray-900 leading-snug group-hover:text-emerald-800 transition-colors">
                      {f.title}
                    </h3>
                    <p className="text-xs text-emerald-800 font-bold mt-0.5">
                      {f.tagline}
                    </p>
                  </div>
                </div>

                {/* Live Preview Card */}
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 space-y-1 text-xs">
                  <div className="flex items-center justify-between font-black text-gray-900">
                    <span>{f.previewData.headline}</span>
                    <span className="text-[10px] text-emerald-700 font-extrabold bg-emerald-100 px-1.5 py-0.2 rounded-sm">
                      Live
                    </span>
                  </div>
                  <p className="text-gray-600 text-[11px]">
                    {f.previewData.subtext}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-gray-500 pt-1 border-t border-gray-200">
                    <span>{f.previewData.weather}</span>
                    <span className="font-bold text-emerald-800">{f.previewData.confidence}</span>
                  </div>
                </div>

                {/* Green Feature Pill Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentScreen(f.screenKey);
                  }}
                  className="w-full py-2 px-3 bg-emerald-800 hover:bg-emerald-700 active:scale-98 text-white text-[11px] font-extrabold rounded-xl text-center shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Icon className="w-3.5 h-3.5 text-emerald-300" />
                  <span>{f.pill}</span>
                  <ArrowRight className="w-3 h-3 text-emerald-300" />
                </button>

                {/* 3 Bullets from Infographic */}
                <div className="space-y-1.5 pt-1">
                  {f.bullets.map((b, bIdx) => (
                    <div key={bIdx} className="flex items-start gap-1.5 text-xs text-gray-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="leading-snug">{b}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-4 mt-4 border-t border-gray-100">
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentScreen(f.screenKey);
                  }}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs py-2.5 rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  Open {f.title.replace("AI ", "")}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Technical Architecture Footer */}
      <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-600">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>
            <strong>AI AGRI CONNECT Enterprise Intelligence</strong> · Integrates with APMC Mandi Feeds, WhatsApp Photo Decoders, and Direct Escrow Chat.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCurrentScreen("demand-forecast")}
            className="text-xs font-bold text-green-800 border border-green-300 rounded-xl px-3 py-1.5 hover:bg-green-50 transition cursor-pointer"
          >
            Festival Calendar
          </button>
          <button
            type="button"
            onClick={() => setCurrentScreen("crop-quality")}
            className="text-xs font-bold text-green-800 border border-green-300 rounded-xl px-3 py-1.5 hover:bg-green-50 transition cursor-pointer"
          >
            Crop Quality Scanner
          </button>
        </div>
      </div>
    </div>
  );
}
