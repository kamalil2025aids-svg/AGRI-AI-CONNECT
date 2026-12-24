import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import {
  Phone,
  MessageCircle,
  Package,
  AlertTriangle,
  CheckCircle2,
  Minus,
  Plus,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  ShoppingBag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getLocalizedCropName } from "@/lib/translations";
import { InventoryOrderRecord } from "@/lib/inventoryService";

export function OrderSummary() {
  const {
    setCurrentScreen,
    selectedProduct,
    selectedSeller,
    getProductStock,
    placeOrder,
    cancelOrder,
    language,
  } = useApp();

  const isHindi = language === "hi";
  const isTamil = language === "ta";

  // Real-time stock from DB/inventory state
  const stockItem = getProductStock(selectedProduct.name);
  const availableStock = stockItem ? stockItem.available_quantity : 20;
  const totalStock = stockItem ? stockItem.total_quantity : 20;
  const soldStock = stockItem ? stockItem.sold_quantity : 0;
  const unit = stockItem?.unit || selectedProduct.unit || "kg";

  // Purchase quantity state - defaults to 5 if available, else 1
  const initialQty = availableStock >= 5 ? 5 : availableStock > 0 ? availableStock : 1;
  const [purchaseQty, setPurchaseQty] = useState<number>(initialQty);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<InventoryOrderRecord | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);

  const transportCost = selectedSeller.id === 15 ? 1 : selectedSeller.id === 16 ? 3 : 8;
  const priceNum = parseInt(selectedSeller.price.replace(/[^\d]/g, "")) || 28;
  const subtotal = priceNum * purchaseQty;
  const total = subtotal + transportCost;

  const isOutOfStock = availableStock <= 0;
  const isLowStock = availableStock > 0 && availableStock <= 5;
  const isExceedingStock = purchaseQty > availableStock;

  const handleQtyChange = (newQty: number) => {
    setErrorMsg(null);
    if (newQty <= 0) {
      setPurchaseQty(1);
      return;
    }
    if (newQty > availableStock) {
      setPurchaseQty(availableStock);
      setErrorMsg(
        isTamil
          ? `தற்போது ${availableStock} ${unit} மட்டுமே கையிருப்பில் உள்ளது.`
          : isHindi
          ? `वर्तमान में केवल ${availableStock} ${unit} उपलब्ध है।`
          : `Only ${availableStock} ${unit} currently available.`
      );
      return;
    }
    setPurchaseQty(newQty);
  };

  const handleConfirmOrder = async () => {
    if (isOutOfStock) {
      setErrorMsg(
        isTamil
          ? "இந்த விளைபொருள் தற்போது கையிருப்பில் இல்லை."
          : isHindi
          ? "यह उत्पाद वर्तमान में स्टॉक से बाहर है।"
          : "This product is currently out of stock."
      );
      return;
    }

    if (purchaseQty > availableStock) {
      setErrorMsg(
        isTamil
          ? `தற்போது ${availableStock} ${unit} மட்டுமே கையிருப்பில் உள்ளது.`
          : isHindi
          ? `वर्तमान में केवल ${availableStock} ${unit} उपलब्ध है।`
          : `Only ${availableStock} ${unit} currently available.`
      );
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setOrderNotice(null);

    const res = await placeOrder({
      product_name: selectedProduct.name,
      quantity: purchaseQty,
      buyer_name: "Buyer A",
      seller_name: `${selectedSeller.name} (${selectedSeller.location})`,
      price_per_unit: priceNum,
    });

    setLoading(false);

    if (res.success && res.order) {
      setConfirmedOrder(res.order);
      setOrderNotice(
        isTamil
          ? `ஆர்டர் வெற்றிகரமாக உறுதிசெய்யப்பட்டது! வாங்கப்பட்ட அளவு: ${purchaseQty} ${unit}. மீதமுள்ள இருப்பு: ${res.available_quantity ?? (availableStock - purchaseQty)} ${unit}.`
          : isHindi
          ? `ऑर्डर सफलतापूर्वक पक्का हो गया! खरीदा गया: ${purchaseQty} ${unit}। शेष स्टॉक: ${res.available_quantity ?? (availableStock - purchaseQty)} ${unit}।`
          : `Order successfully confirmed! Purchased ${purchaseQty} ${unit}. Remaining stock: ${res.available_quantity ?? (availableStock - purchaseQty)} ${unit}.`
      );
    } else {
      setErrorMsg(
        res.message ||
          (isTamil
            ? `தற்போது ${availableStock} ${unit} மட்டுமே கையிருப்பில் உள்ளது.`
            : isHindi
            ? `वर्तमान में केवल ${availableStock} ${unit} उपलब्ध है।`
            : `Only ${availableStock} ${unit} currently available.`)
      );
    }
  };

  const handleCancelOrder = async () => {
    if (!confirmedOrder) return;
    setCancelLoading(true);

    const res = await cancelOrder(confirmedOrder.order_id);
    setCancelLoading(false);

    if (res.success) {
      setOrderNotice(
        isTamil
          ? `ஆர்டர் #${confirmedOrder.order_id} ரத்துசெய்யப்பட்டது. ${confirmedOrder.quantity} ${confirmedOrder.unit} இருப்புக்குத் திரும்பியது.`
          : isHindi
          ? `ऑर्डर #${confirmedOrder.order_id} रद्द कर दिया गया। ${confirmedOrder.quantity} ${confirmedOrder.unit} स्टॉक में वापस जोड़ दिया गया।`
          : `Order #${confirmedOrder.order_id} cancelled. Restored ${confirmedOrder.quantity} ${confirmedOrder.unit} back to inventory.`
      );
      setConfirmedOrder(null);
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={() => setCurrentScreen("nearby-producers")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-green-800 hover:text-green-950 bg-white px-3 py-1.5 rounded-xl border border-green-200 shadow-2xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {isTamil ? "முந்தைய பக்கம்" : isHindi ? "पीछे" : "Back"}
        </button>

        <div className="text-right">
          <span className="text-xs font-bold text-gray-500">
            {isTamil ? "நிகழ்நேர சந்தை பரிவர்த்தனை" : isHindi ? "लाइव मार्केट चेकआउट" : "Live Market Checkout"}
          </span>
        </div>
      </div>

      <div className="text-center mb-6">
        <h1 className="text-3xl font-black text-green-950">
          {isTamil ? "ஆர்டர் விவரங்கள் & இருப்பு" : isHindi ? "ऑर्डर सारांश और स्टॉक" : "Order Summary & Live Stock"}
        </h1>
        <p className="text-green-700 text-sm mt-1">
          {isTamil
            ? "வாங்கும் அளவை சரிபார்த்து நிகழ்நேர கையிருப்புடன் உறுதிப்படுத்தவும்"
            : isHindi
            ? "खरीद मात्रा चुनें और वास्तविक इन्वेंट्री के साथ ऑर्डर करें"
            : "Review purchase quantity and confirm with real-time stock deduction"}
        </p>
      </div>

      {/* Real-Time Stock Telemetry Banner */}
      <div
        className={cn(
          "rounded-2xl p-4 mb-6 border transition-all shadow-sm",
          isOutOfStock
            ? "bg-red-50 border-red-300 text-red-900"
            : isLowStock
            ? "bg-amber-50 border-amber-300 text-amber-900"
            : "bg-emerald-50 border-emerald-300 text-emerald-900"
        )}
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            {isOutOfStock ? (
              <span className="p-2 bg-red-600 text-white rounded-xl text-xs font-black">❌</span>
            ) : isLowStock ? (
              <span className="p-2 bg-amber-600 text-white rounded-xl text-xs font-black">⚠️</span>
            ) : (
              <span className="p-2 bg-emerald-600 text-white rounded-xl text-xs font-black">✓</span>
            )}
            <div>
              <p className="text-xs font-black uppercase tracking-wider">
                {isOutOfStock
                  ? isTamil ? "கையிருப்பு தீர்ந்துவிட்டது (Out of Stock)" : isHindi ? "स्टॉक समाप्त (Out of Stock)" : "Out of Stock"
                  : isLowStock
                  ? isTamil ? "குறைந்த கையிருப்பு (Low Stock)" : isHindi ? "कम स्टॉक चेतावनी (Low Stock)" : "Low Stock Alert"
                  : isTamil ? "நிகழ்நேர கையிருப்பு உள்ளது" : isHindi ? "लाइव स्टॉक उपलब्ध" : "Live Stock Available"}
              </p>
              <p className="text-sm font-extrabold">
                {selectedProduct.emoji} {getLocalizedCropName(selectedProduct.name, language)}:{" "}
                <span className="underline">
                  {availableStock} {unit} {isTamil ? "கிடைக்கக்கூடியது" : isHindi ? "उपलब्ध" : "available"}
                </span>
              </p>
            </div>
          </div>

          <div className="text-right text-xs">
            <span className="block font-semibold text-gray-600">
              {isTamil ? "மொத்த இருப்பு:" : isHindi ? "कुल स्टॉक:" : "Total Stock:"}{" "}
              <strong className="text-gray-900">{totalStock} {unit}</strong>
            </span>
            <span className="block font-semibold text-gray-600">
              {isTamil ? "விற்கப்பட்டது:" : isHindi ? "बिक चुका:" : "Sold:"}{" "}
              <strong className="text-emerald-700">{soldStock} {unit}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main Order Card */}
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 sm:p-7 mb-6">
        {/* Product details header */}
        <div className="flex items-center gap-4 pb-5 border-b border-gray-100">
          <div className="w-20 h-20 bg-emerald-50 rounded-2xl flex items-center justify-center text-5xl shadow-inner border border-emerald-100">
            {selectedProduct.emoji}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-gray-950">
                {getLocalizedCropName(selectedProduct.name, language)}
              </h2>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                {stockItem?.freshness || "Grade A"}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {isTamil ? "விற்பனையாளர்:" : isHindi ? "विक्रेता:" : "Seller:"}{" "}
              <strong className="text-gray-900">{selectedSeller.name}</strong> ({selectedSeller.location})
            </p>
            <p className="text-sm font-extrabold text-emerald-700 mt-1">
              ₹{priceNum} / {unit}
            </p>
          </div>
        </div>

        {/* Quantity Selector Section */}
        <div className="py-5 border-b border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-black uppercase text-gray-700 tracking-wider">
              {isTamil ? "வாங்கும் அளவு (கிலோ/எண்ணிக்கை):" : isHindi ? "खरीद मात्रा (किग्रा / नग):" : "Purchase Quantity:"}
            </label>
            <span className="text-xs font-bold text-emerald-800">
              {isTamil ? "அதிகபட்சம்:" : isHindi ? "अधिकतम सीमा:" : "Max Limit:"} {availableStock} {unit}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={purchaseQty <= 1 || confirmedOrder !== null}
              onClick={() => handleQtyChange(purchaseQty - 1)}
              className="w-11 h-11 rounded-xl bg-gray-100 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center font-black text-lg transition cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>

            <div className="relative flex-1">
              <input
                type="number"
                min={1}
                max={availableStock}
                disabled={isOutOfStock || confirmedOrder !== null}
                value={purchaseQty}
                onChange={(e) => handleQtyChange(Number(e.target.value) || 1)}
                className="w-full text-center py-2.5 text-xl font-black rounded-xl border-2 border-emerald-300 focus:border-emerald-600 focus:outline-none"
              />
              <span className="absolute right-4 top-3 text-xs font-bold text-gray-400">
                {unit}
              </span>
            </div>

            <button
              type="button"
              disabled={purchaseQty >= availableStock || isOutOfStock || confirmedOrder !== null}
              onClick={() => handleQtyChange(purchaseQty + 1)}
              className="w-11 h-11 rounded-xl bg-gray-100 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center font-black text-lg transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Quick preset buttons */}
          <div className="flex flex-wrap gap-2 mt-3">
            {[1, 5, 10, 20].map((preset) => {
              if (preset > availableStock && availableStock > 0) return null;
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={isOutOfStock || confirmedOrder !== null}
                  onClick={() => handleQtyChange(preset)}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs font-bold transition border cursor-pointer",
                    purchaseQty === preset
                      ? "bg-emerald-700 text-white border-emerald-700 shadow-2xs"
                      : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-emerald-50"
                  )}
                >
                  {preset} {unit}
                </button>
              );
            })}
            {availableStock > 0 && (
              <button
                type="button"
                disabled={isOutOfStock || confirmedOrder !== null}
                onClick={() => handleQtyChange(availableStock)}
                className="px-3 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 transition cursor-pointer ml-auto"
              >
                {isTamil ? `முழு கையிருப்பு (${availableStock} ${unit})` : isHindi ? `पूरा स्टॉक (${availableStock} ${unit})` : `All Stock (${availableStock} ${unit})`}
              </button>
            )}
          </div>
        </div>

        {/* Validation Error Message */}
        {(errorMsg || isExceedingStock) && (
          <div className="mt-4 p-3.5 bg-red-50 border-2 border-red-300 rounded-xl text-red-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>
              {errorMsg ||
                (isTamil
                  ? `தற்போது ${availableStock} ${unit} மட்டுமே கையிருப்பில் உள்ளது.`
                  : isHindi
                  ? `वर्तमान में केवल ${availableStock} ${unit} उपलब्ध है।`
                  : `Only ${availableStock} ${unit} currently available.`)}
            </span>
          </div>
        )}

        {/* Cost Breakdown */}
        <div className="py-4 space-y-2.5 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>
              {isTamil ? "விளைபொருள் விலை" : isHindi ? "उपज मूल्य" : "Produce Price"} ({purchaseQty} {unit} × ₹{priceNum})
            </span>
            <span className="font-bold text-gray-900">₹{subtotal}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>{isTamil ? "போக்குவரத்துக் கட்டணம்" : isHindi ? "परिवहन शुल्क" : "Transport Cost"}</span>
            <span className="font-bold text-gray-900">₹{transportCost}</span>
          </div>
          <div className="flex justify-between pt-3 border-t border-gray-100 items-baseline">
            <span className="text-base font-extrabold text-gray-900">
              {isTamil ? "மொத்த தொகை" : isHindi ? "कुल देय राशि" : "Total Payable"}
            </span>
            <span className="text-3xl font-black text-emerald-700">₹{total}</span>
          </div>
        </div>

        {/* Successful Confirmation Banner */}
        {orderNotice && (
          <div className="mt-4 p-4 bg-emerald-50 border-2 border-emerald-400 rounded-2xl text-emerald-950 text-xs font-bold space-y-2 animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <p className="text-sm font-black">{orderNotice}</p>
            </div>
            {confirmedOrder && (
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between flex-wrap gap-2 text-[11px] text-emerald-800">
                <span>
                  {isTamil ? "ஆர்டர் எண்:" : isHindi ? "ऑर्डर आईडी:" : "Order ID:"}{" "}
                  <strong className="font-mono text-emerald-950">{confirmedOrder.order_id}</strong>
                </span>
                <span>
                  {isTamil ? "நிலை:" : isHindi ? "स्थिति:" : "Status:"}{" "}
                  <strong className="uppercase text-emerald-700">{confirmedOrder.status}</strong>
                </span>
              </div>
            )}
          </div>
        )}

        {/* Order Actions */}
        <div className="mt-6 space-y-3">
          {!confirmedOrder ? (
            <Button
              type="button"
              disabled={loading || isOutOfStock || isExceedingStock}
              onClick={handleConfirmOrder}
              className={cn(
                "w-full py-4 text-base font-black rounded-2xl flex items-center justify-center gap-2 shadow-lg transition active:scale-98 cursor-pointer",
                isOutOfStock || isExceedingStock
                  ? "bg-gray-400 text-white cursor-not-allowed"
                  : "bg-emerald-600 hover:bg-emerald-700 text-white"
              )}
            >
              <ShoppingBag className="w-5 h-5" />
              {loading
                ? isTamil ? "உறுதிப்படுத்தப்படுகிறது..." : isHindi ? "ऑर्डर दिया जा रहा है..." : "Confirming Order..."
                : isOutOfStock
                ? isTamil ? "கையிருப்பில் இல்லை (வாங்க முடியாது)" : isHindi ? "स्टॉक समाप्त (खरीद संभव नहीं)" : "Out of Stock (Cannot Order)"
                : isTamil
                ? `ஆர்டரை உறுதிசெய் (${purchaseQty} ${unit} - ₹${total})`
                : isHindi
                ? `ऑर्डर पक्का करें (${purchaseQty} ${unit} - ₹${total})`
                : `Confirm & Place Order (${purchaseQty} ${unit} - ₹${total})`}
            </Button>
          ) : (
            <div className="space-y-2">
              <div className="p-3 bg-green-100 rounded-xl text-center text-xs font-bold text-green-900">
                {isTamil
                  ? `கையிருப்பு தானாக ${availableStock} ${unit} ஆகக் குறைக்கப்பட்டது!`
                  : isHindi
                  ? `इन्वेंट्री अपने आप घटकर ${availableStock} ${unit} हो गई!`
                  : `Inventory automatically reduced to ${availableStock} ${unit}!`}
              </div>
              <button
                type="button"
                disabled={cancelLoading}
                onClick={handleCancelOrder}
                className="w-full py-3 text-sm font-bold border-2 border-red-300 text-red-700 bg-white hover:bg-red-50 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-xs transition"
              >
                <RotateCcw className="w-4 h-4" />
                {cancelLoading
                  ? isTamil ? "ரத்துசெய்யப்படுகிறது..." : isHindi ? "रद्द हो रहा है..." : "Cancelling..."
                  : isTamil
                  ? `ஆர்டரை ரத்து செய்து இருப்பை மீட்டெடுக்கவும் (+${confirmedOrder.quantity} ${unit})`
                  : isHindi
                  ? `ऑर्डर रद्द करें और स्टॉक बहाल करें (+${confirmedOrder.quantity} ${unit})`
                  : `Cancel Order & Restore Stock (+${confirmedOrder.quantity} ${unit})`}
              </button>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              onClick={() => setCurrentScreen("contact-details")}
              className="flex-1 bg-green-700 hover:bg-green-800 text-white py-3 font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Phone className="w-4 h-4" />
              {isTamil ? "தொடர்பு எண்" : isHindi ? "संपर्क" : "Contact Details"}
            </Button>
            <Button
              type="button"
              onClick={() => setCurrentScreen("chat")}
              className="flex-1 bg-white border-2 border-green-700 text-green-800 hover:bg-green-50 py-3 font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              {isTamil ? "விற்பனையாளர் அரட்டை" : isHindi ? "चैट करें" : "Chat with Seller"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
