import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { TrendingUp, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const demandData = [
  { day: "Today", weather: "Sunny", temp: "34°C", demand: "High", level: 80 },
  { day: "Tomorrow", weather: "Partly Cloudy", temp: "33°C", demand: "Very High", level: 95 },
  { day: "Day After", weather: "Rain", temp: "32°C", demand: "High", level: 80 },
  { day: "+3 Days", weather: "Rain", temp: "29°C", demand: "Medium", level: 60 },
  { day: "+4 Days", weather: "Cloudy", temp: "26°C", demand: "Medium", level: 55 },
];

export function DemandForecasting() {
  const { setCurrentScreen, selectedProduct } = useApp();
  const [activeTab, setActiveTab] = useState(0);

  const getDemandColor = (demand: string) => {
    switch (demand) {
      case "Very High":
        return "text-red-600";
      case "High":
        return "text-orange-600";
      case "Medium":
        return "text-yellow-600";
      default:
        return "text-green-600";
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-green-900">AI Demand Forecasting</h1>
        <p className="text-green-700 mt-2">Product: {selectedProduct.emoji} {selectedProduct.name}</p>
      </div>

      <div className="flex gap-2 mb-6">
        {["Today", "Tomorrow", "Day After"].map((tab, index) => (
          <button
            key={index}
            onClick={() => setActiveTab(index)}
            className={cn(
              "flex-1 py-3 rounded-xl font-semibold transition-all",
              activeTab === index
                ? "bg-green-600 text-white shadow-lg"
                : "bg-white text-green-700 border border-green-300"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-gray-600">Demand</p>
            <p className={cn("text-2xl font-bold", getDemandColor(demandData[activeTab].demand))}>
              {demandData[activeTab].demand}
            </p>
          </div>
          <div className="text-right">
            <p className="text-gray-600">Expected Increase</p>
            <p className="text-2xl font-bold text-green-600 flex items-center gap-1">
              <TrendingUp className="w-6 h-6" />
              ↑ 25%
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
        <table className="w-full">
          <thead className="bg-green-50">
            <tr>
              <th className="px-4 py-3 text-left text-green-900 font-semibold">Day</th>
              <th className="px-4 py-3 text-left text-green-900 font-semibold">Weather</th>
              <th className="px-4 py-3 text-left text-green-900 font-semibold">Temp</th>
              <th className="px-4 py-3 text-left text-green-900 font-semibold">Demand</th>
            </tr>
          </thead>
          <tbody>
            {demandData.map((row, index) => (
              <tr key={index} className="border-t border-gray-100">
                <td className="px-4 py-3 font-medium">{row.day}</td>
                <td className="px-4 py-3">{row.weather}</td>
                <td className="px-4 py-3">{row.temp}</td>
                <td className={cn("px-4 py-3 font-semibold", getDemandColor(row.demand))}>
                  {row.demand}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl shadow-xl p-6 mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Clock className="w-6 h-6 text-white" />
          <h3 className="text-white font-bold text-lg">BEST TIME TO SELL</h3>
        </div>
        <p className="text-white text-xl font-semibold">
          Sell tomorrow morning before 10 AM
        </p>
      </div>

      <Button
        onClick={() => setCurrentScreen("voice-assistant")}
        className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-semibold rounded-xl"
      >
        Continue →
      </Button>
    </div>
  );
}