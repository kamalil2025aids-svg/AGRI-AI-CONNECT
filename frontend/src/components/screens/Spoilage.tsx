import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { AlertTriangle, Users, Clock, Recycle, LifeBuoy, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Spoilage() {
  const { setCurrentScreen } = useApp();
  const [timeLeft, setTimeLeft] = useState({
    hours: 6,
    minutes: 28,
    seconds: 15,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const totalSeconds = timeLeft.hours * 3600 + timeLeft.minutes * 60 + timeLeft.seconds;
  const circumference = 2 * Math.PI * 80;
  const progress = (totalSeconds / (6 * 3600 + 28 * 60 + 15)) * circumference;

  const getUrgencyColor = () => {
    if (timeLeft.hours >= 12) return "text-green-600";
    if (timeLeft.hours >= 6) return "text-yellow-600";
    return "text-red-600 animate-pulse";
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
        <h1 className="text-2xl font-bold text-green-900 mb-2">AI Spoilage Countdown</h1>
        <p className="text-green-700 mb-8">Product: Jasmine Flower 🌸</p>

        <div className="relative w-48 h-48 mx-auto mb-8">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r="80"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="12"
            />
            <circle
              cx="100"
              cy="100"
              r="80"
              fill="none"
              stroke={timeLeft.hours < 6 ? "#ef4444" : timeLeft.hours < 12 ? "#f59e0b" : "#10b981"}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - progress}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={cn("text-4xl font-bold", getUrgencyColor())}>
              {String(timeLeft.hours).padStart(2, "0")}:
              {String(timeLeft.minutes).padStart(2, "0")}:
              {String(timeLeft.seconds).padStart(2, "0")}
            </span>
            <span className="text-gray-500 mt-1">Hours Remaining</span>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between bg-green-50 rounded-lg p-3">
            <span className="text-green-700">12+ hours</span>
            <span className="w-3 h-3 bg-green-500 rounded-full"></span>
            <span className="text-green-700 font-medium">Safe</span>
          </div>
          <div className="flex items-center justify-between bg-yellow-50 rounded-lg p-3">
            <span className="text-yellow-700">6-12 hours</span>
            <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
            <span className="text-yellow-700 font-medium">Warning</span>
          </div>
          <div className="flex items-center justify-between bg-red-50 rounded-lg p-3">
            <span className="text-red-700">Under 6 hours</span>
            <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
            <span className="text-red-700 font-medium">Critical</span>
          </div>
        </div>

        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <p className="text-red-700 font-semibold">
              Your jasmine flowers will lose freshness in 6 hours.
            </p>
          </div>
        </div>

        <div className="bg-green-50 rounded-xl p-4 mb-4 border border-green-200">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-5 h-5 text-green-600" />
            <p className="text-green-800 font-bold text-sm">3 Verified Buyers Nearby Active Now</p>
          </div>
          <p className="text-xs text-green-700">Ready for instant farm-gate pickup before freshness drops.</p>
        </div>

        {/* Integrated AI Stock Rescue & Waste-to-Profit Actions */}
        <div className="space-y-2.5">
          <Button
            onClick={() => setCurrentScreen("unsold-stock")}
            className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 py-3 text-base font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <LifeBuoy className="w-5 h-5" />
            Launch AI Unsold Stock Rescue
          </Button>

          <Button
            onClick={() => setCurrentScreen("waste-to-profit")}
            className="w-full bg-teal-700 hover:bg-teal-800 text-white py-3 text-base font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Recycle className="w-5 h-5" />
            AI Waste-to-Profit Value Recovery
          </Button>

          <Button
            onClick={() => setCurrentScreen("contact-details")}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-2.5 text-sm font-semibold rounded-xl cursor-pointer"
          >
            View Direct Buyer Contacts
          </Button>
        </div>
      </div>
    </div>
  );
}