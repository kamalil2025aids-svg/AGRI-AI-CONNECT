import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { Calendar, TrendingUp, ArrowRight, Sparkles } from "lucide-react";
import { sanitizeCropName, getCropDetails } from "@/lib/cropUtils";

export function BuyerSeasonalAdvisor() {
  const { setCurrentScreen, selectedProduct } = useApp();
  const safeProductName = sanitizeCropName(selectedProduct?.name, "Beetroot");
  const cropDetails = getCropDetails(safeProductName);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-bold text-green-900 text-center mb-8">Buyer Seasonal Availability Advisor</h1>

        <div className="text-center mb-8">
          {selectedProduct.imageUrl ? (
            <img
              src={selectedProduct.imageUrl}
              alt={safeProductName}
              className="w-20 h-20 mx-auto rounded-2xl object-cover mb-3 shadow"
            />
          ) : (
            <div className="text-6xl mb-4">{cropDetails.emoji || "🌾"}</div>
          )}
          <p className="text-green-700 font-semibold">Product: {safeProductName}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-green-50 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-green-900">Current Season</h3>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-green-900 mb-2">{cropDetails.currentSeason}</p>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Availability</span>
                <span className="font-semibold text-green-700">{cropDetails.availability}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Average Mandi Price</span>
                <span className="font-semibold">{cropDetails.avgPrice}</span>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-5 h-5 text-amber-600" />
              <h3 className="font-semibold text-amber-900">Next Season</h3>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-amber-900 mb-2">{cropDetails.nextSeason}</p>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Expected Price</span>
                <span className="font-semibold">{cropDetails.expectedPrice}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Projected Supply</span>
                <span className="font-semibold text-amber-700">{cropDetails.nextAvailability}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6 mb-8">
          <h3 className="font-bold text-green-900 mb-2 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-green-600" />
            AI Procurement Intelligence for {safeProductName}
          </h3>
          <p className="text-green-800 leading-relaxed">
            {cropDetails.recommendation}
          </p>
        </div>

        <Button
          onClick={() => setCurrentScreen("buyer-demand")}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg font-semibold rounded-xl flex items-center justify-center gap-2"
        >
          Continue
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}