import { Button } from "@/components/ui/button";
import { useApp, defaultSellers } from "@/contexts/AppContext";
import { MapPin, Navigation, Crown, ArrowRight, MessageCircle, ShieldCheck, Award } from "lucide-react";
import { cn } from "@/lib/utils";

export function NearbyProducers() {
  const {
    setCurrentScreen,
    selectedProduct,
    selectedSeller,
    setSelectedSeller,
    setConversationId,
    getProductStock,
    language,
  } = useApp();

  const isHindi = language === "hi";
  const isTamil = language === "ta";

  const stock = getProductStock(selectedProduct.name);
  const availQty = stock ? stock.available_quantity : 20.0;
  const unit = stock?.unit || "kg";
  const isOutOfStock = availQty <= 0;
  const isLowStock = availQty > 0 && availQty <= 5;

  const handleSelectProducer = (producer: typeof defaultSellers[0]) => {
    setSelectedSeller(producer);
    setConversationId(producer.id);
  };

  const handleChatWithProducer = (producer: typeof defaultSellers[0]) => {
    setSelectedSeller(producer);
    setConversationId(producer.id);
    setCurrentScreen("chat");
  };

  const handleVerifyProducer = (producer: typeof defaultSellers[0]) => {
    setSelectedSeller(producer);
    setConversationId(producer.id);
    setCurrentScreen("fraud-detection");
  };

  const handleFeedbackProducer = (producer: typeof defaultSellers[0]) => {
    setSelectedSeller(producer);
    setConversationId(producer.id);
    setCurrentScreen("producer-feedback");
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-bold text-green-900 mb-6">Nearby Producers</h1>

        <div className="bg-green-50 rounded-xl p-6 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-5 h-5 text-green-600" />
            <p className="text-green-800">Your Location: Coimbatore</p>
          </div>
          <div className="flex items-center gap-2">
            <Navigation className="w-5 h-5 text-green-600" />
            <p className="text-green-800">
              Searching for: {selectedProduct.name} {selectedProduct.emoji}
            </p>
          </div>
        </div>

        {/* Contextual AI Buyer Intent Matching */}
        <div className="bg-gradient-to-r from-teal-50 to-cyan-50 border border-teal-300 rounded-xl p-3.5 mb-6 flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-teal-600 text-white rounded-lg text-sm font-bold">✨</span>
            <div>
              <p className="text-xs font-bold text-teal-950">AI Buyer Intent Matching Active</p>
              <p className="text-[11px] text-teal-800">Producers ranked based on freshness score, transit time, and wholesale price compatibility.</p>
            </div>
          </div>
          <button
            onClick={() => setCurrentScreen("buyer-demand")}
            className="text-[11px] font-bold text-teal-900 hover:text-teal-950 underline whitespace-nowrap cursor-pointer"
          >
            Demand Trends →
          </button>
        </div>

        <div className="space-y-4">
          {defaultSellers.map((producer) => {
            const isSelected = selectedSeller.id === producer.id;
            return (
              <div
                key={producer.id}
                onClick={() => handleSelectProducer(producer)}
                className={cn(
                  "rounded-xl p-4 border-2 cursor-pointer transition-all hover:shadow-md",
                  isSelected
                    ? "border-green-600 bg-green-50/50 shadow-md ring-2 ring-green-400"
                    : producer.best
                    ? "border-amber-400 bg-amber-50"
                    : "border-gray-200 bg-white"
                )}
              >
                {producer.best && (
                  <div className="flex items-center gap-2 mb-2">
                    <Crown className="w-5 h-5 text-amber-500" />
                    <span className="text-amber-700 font-semibold text-xs">Best Choice · Lowest Cost</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{producer.avatar}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-gray-900">{producer.name}</p>
                        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" /> 100% Authentic
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{producer.location}</p>
                      <p className="text-xs text-green-700 mt-0.5">⭐ {producer.rating} · KYC Verified</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-700">{producer.price}</p>
                    <p className="text-sm text-gray-500">{producer.distance} · {producer.time}</p>
                    <div
                      className={cn(
                        "mt-1.5 text-[11px] font-black px-2 py-0.5 rounded-full inline-flex items-center gap-1 border",
                        isOutOfStock
                          ? "bg-red-50 text-red-800 border-red-200"
                          : isLowStock
                          ? "bg-amber-50 text-amber-900 border-amber-200"
                          : "bg-emerald-50 text-emerald-900 border-emerald-200"
                      )}
                    >
                      {isOutOfStock
                        ? isTamil ? "❌ கையிருப்பு இல்லை" : isHindi ? "❌ स्टॉक समाप्त" : "❌ Out of Stock"
                        : isLowStock
                        ? isTamil ? `⚠️ ${selectedProduct.emoji} ${availQty} ${unit} (குறைந்த இருப்பு)` : isHindi ? `⚠️ ${selectedProduct.emoji} ${availQty} ${unit} (कम स्टॉक)` : `⚠️ ${selectedProduct.emoji} ${availQty} ${unit} (Low Stock)`
                        : isTamil ? `${selectedProduct.emoji} ${availQty} ${unit} கையிருப்பில்` : isHindi ? `${selectedProduct.emoji} ${availQty} ${unit} उपलब्ध` : `${selectedProduct.emoji} ${availQty} ${unit} available`}
                    </div>
                  </div>
                </div>

                {/* Quick Action Buttons for Producer */}
                <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleVerifyProducer(producer);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg transition-colors"
                      title="Run AI Authenticity & Anti-Fraud Check"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Verify Produce
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFeedbackProducer(producer);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg transition-colors"
                      title="View Producer Feedback & Reviews"
                    >
                      <Award className="w-3.5 h-3.5 text-amber-600" />
                      Reviews & Feedback
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleChatWithProducer(producer);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Chat with Seller
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <Button
          onClick={() => setCurrentScreen("cost-optimization")}
          className="w-full mt-6 bg-green-600 hover:bg-green-700 text-white py-3 text-lg font-semibold rounded-xl flex items-center justify-center gap-2"
        >
          Continue
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}