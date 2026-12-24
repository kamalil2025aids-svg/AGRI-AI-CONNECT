import { Button } from "@/components/ui/button";
import { useApp, defaultSellers } from "@/contexts/AppContext";
import { TrendingDown, ArrowRight, MessageCircle } from "lucide-react";

export function BuyerPriceComparison() {
  const { setCurrentScreen, selectedProduct, selectedSeller, setSelectedSeller, setConversationId } = useApp();

  const handleSelect = (seller: typeof defaultSellers[0]) => {
    setSelectedSeller(seller);
    setConversationId(seller.id);
  };

  const handleChat = (seller: typeof defaultSellers[0]) => {
    setSelectedSeller(seller);
    setConversationId(seller.id);
    setCurrentScreen("chat");
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-bold text-green-900 mb-2">Buyer Price Comparison</h1>
        <p className="text-green-700 mb-6">
          You asked: 1 kg {selectedProduct.name} {selectedProduct.emoji}
        </p>

        <div className="space-y-4 mb-8">
          {defaultSellers.map((seller) => {
            const isSelected = selectedSeller.id === seller.id;
            const transportCost = seller.id === 15 ? 1 : seller.id === 16 ? 3 : 8;
            const priceNum = parseInt(seller.price.replace(/[^\d]/g, "")) || 28;
            const total = priceNum + transportCost;

            return (
              <div
                key={seller.id}
                onClick={() => handleSelect(seller)}
                className={`rounded-xl p-4 border-2 cursor-pointer transition-all hover:shadow-md ${
                  isSelected
                    ? "border-green-600 bg-green-50 ring-2 ring-green-400"
                    : seller.best
                    ? "border-amber-400 bg-amber-50"
                    : "border-gray-200 bg-white"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{seller.avatar}</span>
                    <div>
                      <p className="font-bold text-gray-900">
                        {seller.name}
                        {seller.best && <span className="ml-2 text-amber-600 text-xs font-semibold">★ Best Choice</span>}
                      </p>
                      <p className="text-xs text-gray-500">{seller.location}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleChat(seller);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Chat
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center mt-2">
                  <div className="bg-white rounded-lg p-2 border border-gray-100">
                    <p className="text-xs text-gray-500">Product</p>
                    <p className="font-semibold">{seller.price}</p>
                  </div>
                  <div className="bg-white rounded-lg p-2 border border-gray-100">
                    <p className="text-xs text-gray-500">Transport</p>
                    <p className="font-semibold">₹{transportCost}</p>
                  </div>
                  <div className="bg-white rounded-lg p-2 border border-gray-100">
                    <p className="text-xs text-gray-500">Total</p>
                    <p className="font-bold text-green-700">₹{total}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-green-50 rounded-xl p-6 mb-6">
          <h3 className="font-bold text-green-900 mb-2">Selected Seller</h3>
          <p className="text-green-800 font-semibold">{selectedSeller.name} ({selectedSeller.location})</p>
          <p className="text-green-700 mt-1">Ready to supply fresh {selectedProduct.name} at {selectedSeller.price}.</p>
        </div>

        <div className="bg-amber-50 rounded-xl p-6 mb-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <TrendingDown className="w-6 h-6 text-amber-600" />
            <p className="text-amber-700 font-semibold">You Save</p>
          </div>
          <p className="text-5xl font-bold text-amber-600">₹4</p>
        </div>

        <Button
          onClick={() => setCurrentScreen("order-summary")}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg font-semibold rounded-xl flex items-center justify-center gap-2"
        >
          See Summary
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}