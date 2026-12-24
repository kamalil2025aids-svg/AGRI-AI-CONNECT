import { useEffect, useState } from "react";
import { Sprout } from "lucide-react";
import { cn } from "@/lib/utils";

interface SplashScreenProps {
  onFinish: () => void;
  duration?: number;
}

export function SplashScreen({ onFinish, duration = 2200 }: SplashScreenProps) {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const exitTimer = setTimeout(() => setIsExiting(true), duration - 400);
    const finishTimer = setTimeout(onFinish, duration);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(finishTimer);
    };
  }, [duration, onFinish]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-green-700 to-green-900",
        isExiting && "animate-splash-fade-out"
      )}
    >
      <div className="w-24 h-24 bg-white rounded-3xl shadow-2xl flex items-center justify-center animate-splash-scale-in">
        <Sprout className="w-12 h-12 text-green-700" />
      </div>

      <div className="mt-6 text-center opacity-0 animate-splash-fade-up">
        <h1 className="text-3xl font-bold text-white tracking-wide">AgriAI Connect</h1>
        <p className="text-green-200 text-sm mt-1">AI-Powered Smart Marketplace</p>
      </div>

      <div className="absolute bottom-16 flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-2 h-2 rounded-full bg-white/70 animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}
