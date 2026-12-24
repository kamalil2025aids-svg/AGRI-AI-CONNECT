import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { RotateCcw, PackageCheck, AlertCircle } from "lucide-react";

export function BuyerHistory() {
  const { setCurrentScreen, inventoryOrders, cancelOrder, language } = useApp();
  const [activeTab, setActiveTab] = useState<"orders" | "searches">("orders");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const isHindi = language === "hi";
  const isTamil = language === "ta";

  const handleCancel = async (orderId: string) => {
    setCancellingId(orderId);
    await cancelOrder(orderId);
    setCancellingId(null);
  };

  const searches = [
    { query: "Tomato", date: "Today", results: "3 results" },
    { query: "Beetroot", date: "Today", results: "4 results" },
    { query: "Banana", date: "Yesterday", results: "3 results" },
  ];

  return (
    <div className="max-w-3xl mx-auto pb-12">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-black text-green-950">
          {isTamil ? "உங்கள் ஆர்டர் வரலாறு & இருப்பு" : isHindi ? "ऑर्डर इतिहास और इन्वेंटरी" : "Your Orders & Inventory History"}
        </h1>
        <p className="text-green-700 text-sm mt-1">
          {isTamil
            ? "உறுதிசெய்யப்பட்ட ஆர்டர்கள் மற்றும் நிகழ்நேர கையிருப்பு மாற்றங்கள்"
            : isHindi
            ? "वास्तविक पुष्टि किए गए ऑर्डर और लाइव इन्वेंटरी प्रभाव"
            : "Live verified order transactions with stock impact"}
        </p>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab("orders")}
          className={cn(
            "flex-1 py-3 rounded-xl font-bold transition-all cursor-pointer",
            activeTab === "orders"
              ? "bg-green-700 text-white shadow-md"
              : "bg-white text-green-800 border border-green-200"
          )}
        >
          {isTamil ? `உறுதிசெய்த ஆர்டர்கள் (${inventoryOrders.length})` : isHindi ? `ऑर्डर (${inventoryOrders.length})` : `Confirmed Orders (${inventoryOrders.length})`}
        </button>
        <button
          onClick={() => setActiveTab("searches")}
          className={cn(
            "flex-1 py-3 rounded-xl font-bold transition-all cursor-pointer",
            activeTab === "searches"
              ? "bg-green-700 text-white shadow-md"
              : "bg-white text-green-800 border border-green-200"
          )}
        >
          {isTamil ? "தேடல்கள்" : isHindi ? "खोज इतिहास" : "Searches"}
        </button>
      </div>

      <div className="space-y-4">
        {activeTab === "orders" ? (
          inventoryOrders.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center border border-gray-100 shadow-sm">
              <PackageCheck className="w-12 h-12 text-gray-300 mx-auto mb-2" />
              <p className="font-bold text-gray-700">
                {isTamil ? "இன்னும் புதிய ஆர்டர்கள் எதுவும் இல்லை" : isHindi ? "अभी तक कोई नया ऑर्डर नहीं है" : "No orders placed yet"}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {isTamil
                  ? "சந்தையில் விளைபொருளைத் தேர்வு செய்து ஆர்டர் செய்யவும்."
                  : "Go to marketplace and place an order to see live stock deduction."}
              </p>
              <Button
                onClick={() => setCurrentScreen("nearby-producers")}
                className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl"
              >
                {isTamil ? "சந்தைக்குச் செல்லவும்" : "Browse Marketplace"}
              </Button>
            </div>
          ) : (
            inventoryOrders.map((order) => {
              const isCancelled = order.status === "cancelled";
              return (
                <div
                  key={order.order_id}
                  className={cn(
                    "rounded-2xl p-5 border shadow-sm transition-all",
                    isCancelled ? "bg-gray-50 border-gray-200 opacity-70" : "bg-white border-emerald-200"
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        {order.order_id}
                      </span>
                      <h3 className="font-black text-gray-900 text-base">
                        {order.product_name} ({order.quantity} {order.unit})
                      </h3>
                    </div>
                    <span
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-xs font-black uppercase",
                        isCancelled
                          ? "bg-red-100 text-red-800"
                          : "bg-emerald-100 text-emerald-800"
                      )}
                    >
                      {isCancelled
                        ? isTamil ? "ரத்துசெய்யப்பட்டது" : isHindi ? "रद्द" : "Cancelled"
                        : isTamil ? "உறுதிசெய்யப்பட்டது" : isHindi ? "पुष्ट" : "Confirmed"}
                    </span>
                  </div>

                  <p className="text-xs text-gray-600">
                    {isTamil ? "விற்பனையாளர்:" : "Seller:"} <strong>{order.seller_name}</strong> ·{" "}
                    {isTamil ? "வாங்குபவர்:" : "Buyer:"} <strong>{order.buyer_name}</strong>
                  </p>

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 text-xs">
                    <div>
                      <span className="text-gray-500">
                        {order.quantity} {order.unit} × ₹{order.price_per_unit} ={" "}
                      </span>
                      <strong className="text-sm font-black text-emerald-800">
                        ₹{order.total_amount}
                      </strong>
                    </div>

                    {!isCancelled && (
                      <button
                        type="button"
                        disabled={cancellingId === order.order_id}
                        onClick={() => handleCancel(order.order_id)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl border border-red-200 transition cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {cancellingId === order.order_id
                          ? isTamil ? "ரத்துசெய்கிறது..." : "Cancelling..."
                          : isTamil ? `ரத்து செய்து இருப்பை மீட்டெடுக்கவும் (+${order.quantity} ${order.unit})` : `Cancel & Restore (+${order.quantity} ${order.unit})`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )
        ) : (
          searches.map((search, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-900 text-base">🔍 {search.query}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{search.date}</p>
                </div>
                <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-full">
                  {search.results}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <Button
        onClick={() => setCurrentScreen("settings")}
        className="w-full mt-6 bg-white border-2 border-green-600 text-green-700 hover:bg-green-50 py-3.5 text-base font-bold rounded-xl cursor-pointer"
      >
        {isTamil ? "சுயவிவர அமைப்புகளுக்குச் செல்ல" : isHindi ? "सेटिंग्स देखें" : "View Settings & Profile"}
      </Button>
    </div>
  );
}
