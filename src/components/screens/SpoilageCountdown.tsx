import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { Users } from "lucide-react";
import { cn } from "@/lib/utils";

export function SpoilageCountdown() {
  const { setCurrentScreen } = useApp();
  const [timeLeft, setTimeLeft] = useState({ hours: 6, mins: 28, secs: 15 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.secs > 0) return { ...prev, secs: prev.secs - 1 };
        if (prev.mins > 0) return { ...prev, mins: prev.mins - 1, secs: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, mins: 59, secs: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const urgency = timeLeft.hours < 6 ? "red" : timeLeft.hours < 12 ? "yellow" : "green";

  return (
    <div className="max-w-2xl mx-auto text-center">
      <h1 className="text-3xl font-bold text-green-900 mb-2">AI Spoilage Countdown</h1>
      <p className="text-green-700 mb-8">Product: Jasmine Flower 🌺</p>

      <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
        <div
          className={cn(
            "w-64 h-64 rounded-full mx-auto flex flex-col items-center justify-center border-8",
            urgency === "red" && "border-red-500 bg-red-50 animate-pulse",
            urgency === "yellow" && "border-yellow-500 bg-yellow-50",
            urgency === "green" && "border-green-500 bg-green-50"
          )}
        >
          <div className="text-5xl font-black text-gray-800">
            {String(timeLeft.hours).padStart(2, "0")}:
            {String(timeLeft.mins).padStart(2, "0")}:
            {String(timeLeft.secs).padStart(2, "0")}
          </div>
          <p className="text-gray-600 mt-2">Hours Remaining</p>
        </div>

        <div className="flex justify-center gap-4 mt-6">
          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">12+ hrs: Safe</span>
          <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm">6-12 hrs: Warning</span>
          <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm">&lt;6 hrs: Critical</span>
        </div>
      </div>

      <div className="bg-red-50 rounded-2xl shadow-lg p-6 mb-6 border-2 border-red-200">
        <p className="text-red-700 font-semibold text-lg">
          Your jasmine flowers will lose freshness in 6 hours.
        </p>
      </div>

      <div className="bg-green-50 rounded-2xl shadow-lg p-6 mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="w-8 h-8 text-green-600" />
          <div>
            <p className="font-bold text-green-900">3 buyers nearby</p>
            <p className="text-sm text-green-700">Contact now to sell quickly</p>
          </div>
        </div>
        <Button
          onClick={() => setCurrentScreen("fraud-detection")}
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          View Buyers
        </Button>
      </div>
    </div>
  );
}