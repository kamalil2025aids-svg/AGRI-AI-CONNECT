import { useState } from "react";
import { useApp, defaultSellers, ProducerFeedback } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import {
  Star,
  ShieldCheck,
  ShieldAlert,
  MessageCircle,
  CheckCircle2,
  ThumbsUp,
  Award,
  Send,
  Plus,
  Filter,
  UserCheck,
  Sparkles,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

type FilterType = "all" | "5star" | "authentic" | "replied";

export function ProducerFeedbackHub() {
  const {
    setCurrentScreen,
    feedbacks,
    addFeedback,
    replyFeedback,
    selectedSeller,
    setSelectedSeller,
    userRole,
    selectedProduct,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  // New feedback form state
  const [newBuyerName, setNewBuyerName] = useState("Kavitha (Saravanampatti Supermarket)");
  const [newProducerId, setNewProducerId] = useState<number>(selectedSeller.id);
  const [newRating, setNewRating] = useState<number>(5);
  const [newCropName, setNewCropName] = useState<string>(selectedProduct?.name || "Robusta Banana");
  const [newIsAuthentic, setNewIsAuthentic] = useState<boolean>(true);
  const [newQualityRating, setNewQualityRating] = useState<"Excellent" | "Good" | "Average" | "Poor">("Excellent");
  const [newComment, setNewComment] = useState("");

  const currentProducer =
    defaultSellers.find((s) => s.id === newProducerId) || selectedSeller || defaultSellers[0];

  // Feedbacks filtered by producer or all
  const filteredFeedbacks = feedbacks.filter((item) => {
    if (activeFilter === "5star" && item.rating < 5) return false;
    if (activeFilter === "authentic" && !item.isAuthentic) return false;
    if (activeFilter === "replied" && !item.producerReply) return false;
    return true;
  });

  const totalReviews = feedbacks.length;
  const avgRating = totalReviews > 0
    ? (feedbacks.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(1)
    : "5.0";
  const authenticPercentage = totalReviews > 0
    ? Math.round((feedbacks.filter((f) => f.isAuthentic).length / totalReviews) * 100)
    : 100;

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    addFeedback({
      producerId: currentProducer.id,
      producerName: currentProducer.name,
      buyerName: newBuyerName || "Verified Buyer",
      rating: newRating,
      cropName: newCropName,
      isAuthentic: newIsAuthentic,
      qualityRating: newQualityRating,
      comment: newComment.trim(),
    });

    setNewComment("");
    setShowAddModal(false);
    setFeedbackSuccess(true);
    setTimeout(() => setFeedbackSuccess(false), 3500);
  };

  const handleSendReply = (feedbackId: string) => {
    if (!replyText.trim()) return;
    replyFeedback(feedbackId, replyText.trim());
    setReplyingToId(null);
    setReplyText("");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
          <Award className="w-3.5 h-3.5 text-emerald-600" />
          Producer Reputation & Verified Reviews
        </div>
        <h1 className="text-3xl font-extrabold text-green-950">
          Producer Feedback & Authenticity Hub
        </h1>
        <p className="text-green-700 text-sm mt-1 max-w-xl mx-auto">
          Keep permanent, transparent feedback for producers to prevent fake listings and guarantee 100% farm-authentic produce.
        </p>
      </div>

      {/* Success Notification */}
      {feedbackSuccess && (
        <div className="bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-lg flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-200" />
            <p className="text-sm font-semibold">
              Thank you! Your feedback on product authenticity & quality has been recorded for the producer.
            </p>
          </div>
          <button
            onClick={() => setFeedbackSuccess(false)}
            className="text-white hover:text-emerald-200 font-bold text-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Producer Reputation Profile Card */}
      <div className="bg-gradient-to-br from-emerald-900 via-green-800 to-green-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-4xl shadow-inner">
              {selectedSeller.avatar || "👨‍🌾"}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold">{selectedSeller.name}</h2>
                <span className="inline-flex items-center gap-1 bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 text-xs px-2.5 py-0.5 rounded-full font-medium">
                  <UserCheck className="w-3 h-3 text-emerald-300" /> KYC Verified Farmer
                </span>
              </div>
              <p className="text-emerald-200 text-sm mt-0.5">
                📍 {selectedSeller.location} · Active harvest: {selectedProduct.name} ({selectedSeller.price})
              </p>
              <div className="flex items-center gap-3 mt-2 text-xs text-emerald-100">
                <span className="flex items-center gap-1 font-semibold text-amber-300">
                  <Star className="w-3.5 h-3.5 fill-current" /> {avgRating} / 5.0 Rating
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-semibold text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> {authenticPercentage}% Authentic Produce Score
                </span>
                <span>•</span>
                <span>{totalReviews} Verified Transactions</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <Button
              onClick={() => setShowAddModal(true)}
              className="bg-emerald-500 hover:bg-emerald-400 text-green-950 font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-lg transition"
            >
              <Plus className="w-4 h-4" />
              Leave Producer Feedback
            </Button>
            <Button
              onClick={() => setCurrentScreen("fraud-detection")}
              className="bg-white/15 hover:bg-white/25 text-white border border-white/20 px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              Authenticity Inspector
            </Button>
          </div>
        </div>

        {/* Producer Reputation Score Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10 relative z-10 text-center">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
            <p className="text-xs text-emerald-200 font-medium">Authenticity Guard</p>
            <p className="text-xl font-bold text-emerald-300 mt-0.5">{authenticPercentage}% Real</p>
            <p className="text-[10px] text-emerald-300/80 mt-0.5">0 Counterfeit / Fake</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
            <p className="text-xs text-emerald-200 font-medium">Average Quality</p>
            <p className="text-xl font-bold text-amber-300 mt-0.5">Grade A (96%)</p>
            <p className="text-[10px] text-emerald-300/80 mt-0.5">Firm, fresh & sorted</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
            <p className="text-xs text-emerald-200 font-medium">APMC Fair Price</p>
            <p className="text-xl font-bold text-emerald-200 mt-0.5">99.2% Aligned</p>
            <p className="text-[10px] text-emerald-300/80 mt-0.5">No price gouging</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
            <p className="text-xs text-emerald-200 font-medium">Farmer Response</p>
            <p className="text-xl font-bold text-white mt-0.5">&lt; 15 min</p>
            <p className="text-[10px] text-emerald-300/80 mt-0.5">100% reply rate</p>
          </div>
        </div>
      </div>

      {/* Select Which Producer to View / Rate */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Switch Producer:</span>
          <div className="flex flex-wrap gap-2">
            {defaultSellers.map((seller) => (
              <button
                key={seller.id}
                onClick={() => {
                  setSelectedSeller(seller);
                  setNewProducerId(seller.id);
                }}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-semibold transition border flex items-center gap-1.5",
                  selectedSeller.id === seller.id
                    ? "bg-green-700 text-white border-green-700 shadow-sm"
                    : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                )}
              >
                <span>{seller.avatar}</span>
                <span>{seller.name} ({seller.location.split(",")[0]})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveFilter("all")}
            className={cn(
              "px-3 py-1 text-xs font-semibold rounded-lg transition",
              activeFilter === "all" ? "bg-white text-green-900 shadow-sm" : "text-gray-600 hover:text-black"
            )}
          >
            All ({feedbacks.length})
          </button>
          <button
            onClick={() => setActiveFilter("5star")}
            className={cn(
              "px-3 py-1 text-xs font-semibold rounded-lg transition flex items-center gap-1",
              activeFilter === "5star" ? "bg-white text-green-900 shadow-sm" : "text-gray-600 hover:text-black"
            )}
          >
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> 5 Stars
          </button>
          <button
            onClick={() => setActiveFilter("authentic")}
            className={cn(
              "px-3 py-1 text-xs font-semibold rounded-lg transition flex items-center gap-1",
              activeFilter === "authentic" ? "bg-white text-green-900 shadow-sm" : "text-gray-600 hover:text-black"
            )}
          >
            <ShieldCheck className="w-3 h-3 text-emerald-600" /> Authentic
          </button>
          <button
            onClick={() => setActiveFilter("replied")}
            className={cn(
              "px-3 py-1 text-xs font-semibold rounded-lg transition flex items-center gap-1",
              activeFilter === "replied" ? "bg-white text-green-900 shadow-sm" : "text-gray-600 hover:text-black"
            )}
          >
            <MessageCircle className="w-3 h-3 text-blue-600" /> Farmer Replied
          </button>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredFeedbacks.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-gray-200">
            <p className="text-gray-500 font-medium">No reviews matching the selected filter.</p>
            <Button
              onClick={() => setActiveFilter("all")}
              className="mt-3 bg-green-700 text-white text-xs font-semibold py-2 px-4 rounded-xl"
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          filteredFeedbacks.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow transition space-y-3"
            >
              {/* Review Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                    {item.buyerName.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-gray-900 text-sm">{item.buyerName}</p>
                      <span className="text-[11px] text-gray-400">• {item.date}</span>
                    </div>
                    <p className="text-xs text-gray-500">
                      Purchased from <span className="font-semibold text-gray-700">{item.producerName}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Star Rating */}
                  <div className="flex items-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "w-4 h-4",
                          star <= item.rating
                            ? "fill-amber-400 text-amber-400"
                            : "fill-gray-200 text-gray-200"
                        )}
                      />
                    ))}
                  </div>

                  {/* Authenticity Badge */}
                  {item.isAuthentic ? (
                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs px-2.5 py-1 rounded-full font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> 100% Real Farm Produce
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 border border-red-200 text-xs px-2.5 py-1 rounded-full font-semibold">
                      <ShieldAlert className="w-3.5 h-3.5 text-red-600" /> Flagged Fake / Suspicious
                    </span>
                  )}

                  {/* Crop badge */}
                  <span className="bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-full font-medium">
                    {item.cropName}
                  </span>
                </div>
              </div>

              {/* Review Text */}
              <p className="text-sm text-gray-700 leading-relaxed pl-13">
                "{item.comment}"
              </p>

              {/* Quality Grade Tag */}
              <div className="flex items-center gap-3 pt-1 text-xs text-gray-500">
                <span className="font-medium text-gray-700">Quality Verified:</span>
                <span
                  className={cn(
                    "px-2 py-0.5 rounded-md font-bold text-[11px]",
                    item.qualityRating === "Excellent"
                      ? "bg-green-100 text-green-800"
                      : item.qualityRating === "Good"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  )}
                >
                  {item.qualityRating}
                </span>
                <span>•</span>
                <span className="text-green-700 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-green-600" /> APMC Invoice Verified
                </span>
              </div>

              {/* Producer's Reply Section if already replied */}
              {item.producerReply && (
                <div className="bg-emerald-50/70 border-l-4 border-emerald-500 rounded-r-xl p-3.5 mt-2 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                      <span>👨‍🌾 Producer Reply ({item.producerName}):</span>
                    </p>
                    <span className="text-[10px] text-emerald-700">Verified Farmer Response</span>
                  </div>
                  <p className="text-xs text-emerald-950 italic">
                    "{item.producerReply}"
                  </p>
                </div>
              )}

              {/* Reply as Producer Action */}
              <div className="pt-2 flex items-center justify-between border-t border-gray-100">
                <button
                  onClick={() => {
                    setReplyingToId(replyingToId === item.id ? null : item.id);
                    setReplyText(item.producerReply || "");
                  }}
                  className="text-xs text-green-700 hover:text-green-900 font-semibold flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  {item.producerReply ? "Edit Producer Reply" : "Reply as Producer"}
                </button>

                <button
                  onClick={() => {
                    setCurrentScreen("chat");
                  }}
                  className="text-xs text-gray-500 hover:text-gray-800 flex items-center gap-1"
                >
                  Direct Chat with Buyer →
                </button>
              </div>

              {/* Inline Reply Input Box */}
              {replyingToId === item.id && (
                <div className="mt-2 p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                  <label className="block text-xs font-bold text-gray-700">
                    Producer Response to {item.buyerName}:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="e.g., Thank you! Harvested fresh from our groves this morning..."
                      className="flex-1 text-xs border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleSendReply(item.id);
                        }
                      }}
                    />
                    <Button
                      onClick={() => handleSendReply(item.id)}
                      className="bg-green-700 hover:bg-green-800 text-white text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1 shadow-sm"
                    >
                      <Send className="w-3 h-3" /> Post Reply
                    </Button>
                    <button
                      onClick={() => setReplyingToId(null)}
                      className="text-xs text-gray-500 hover:text-gray-700 px-2"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Leave Feedback Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Leave Feedback for Producer</h3>
                <p className="text-xs text-gray-500">
                  Rate authenticity & produce quality to help maintain transparent mandi trust
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitFeedback} className="space-y-4">
              {/* Producer Select */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Selected Producer:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {defaultSellers.map((seller) => (
                    <button
                      key={seller.id}
                      type="button"
                      onClick={() => setNewProducerId(seller.id)}
                      className={cn(
                        "p-2 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition",
                        newProducerId === seller.id
                          ? "bg-green-100 border-green-600 text-green-950 ring-2 ring-green-400"
                          : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                      )}
                    >
                      <span className="text-lg">{seller.avatar}</span>
                      <span className="truncate w-full text-center">{seller.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Buyer Name & Crop Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Your Name / Business:</label>
                  <input
                    type="text"
                    required
                    value={newBuyerName}
                    onChange={(e) => setNewBuyerName(e.target.value)}
                    placeholder="e.g. Saravanampatti Supermarket"
                    className="w-full text-xs border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Crop Purchased:</label>
                  <input
                    type="text"
                    required
                    value={newCropName}
                    onChange={(e) => setNewCropName(e.target.value)}
                    placeholder="e.g. Robusta Banana, Tomato"
                    className="w-full text-xs border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              {/* Star Rating */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Overall Producer Rating:</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className="p-1 hover:scale-110 transition transform"
                    >
                      <Star
                        className={cn(
                          "w-7 h-7",
                          star <= newRating
                            ? "fill-amber-400 text-amber-400"
                            : "fill-gray-200 text-gray-300"
                        )}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-gray-700 ml-2">
                    {newRating === 5
                      ? "Outstanding 5/5"
                      : newRating === 4
                      ? "Very Good 4/5"
                      : newRating === 3
                      ? "Average 3/5"
                      : "Needs Improvement"}
                  </span>
                </div>
              </div>

              {/* Authenticity Check: Is produce real or fake? */}
              <div className="bg-emerald-50 rounded-2xl p-3.5 border border-emerald-200">
                <label className="block text-xs font-bold text-emerald-950 mb-1">
                  Product Authenticity Verification:
                </label>
                <p className="text-[11px] text-emerald-800 mb-2">
                  Did the received batch match genuine farm produce without fake weight or artificial ripening?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setNewIsAuthentic(true)}
                    className={cn(
                      "flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border",
                      newIsAuthentic
                        ? "bg-emerald-600 text-white border-emerald-700 shadow-sm"
                        : "bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                    )}
                  >
                    <ShieldCheck className="w-4 h-4" /> 100% Genuine Farm Produce
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewIsAuthentic(false)}
                    className={cn(
                      "flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border",
                      !newIsAuthentic
                        ? "bg-red-600 text-white border-red-700 shadow-sm"
                        : "bg-white text-red-800 border-red-200 hover:bg-red-100"
                    )}
                  >
                    <ShieldAlert className="w-4 h-4" /> Flag Fake / Counterfeit
                  </button>
                </div>
              </div>

              {/* Quality Grade */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Produce Quality Grade:</label>
                <div className="grid grid-cols-4 gap-2">
                  {(["Excellent", "Good", "Average", "Poor"] as const).map((grade) => (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => setNewQualityRating(grade)}
                      className={cn(
                        "py-2 rounded-xl text-xs font-semibold border transition text-center",
                        newQualityRating === grade
                          ? "bg-green-700 text-white border-green-700"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                      )}
                    >
                      {grade}
                    </button>
                  ))}
                </div>
              </div>

              {/* Comments */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Buyer Review & Experience:
                </label>
                <textarea
                  required
                  rows={3}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Describe produce freshness, packing quality, crate weight accuracy, and mandi pricing..."
                  className="w-full text-xs border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <Button
                  type="submit"
                  className="flex-2 bg-green-700 hover:bg-green-800 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-md flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Submit Feedback
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Producer Reputation Tips Card */}
      <div className="bg-amber-50/80 rounded-2xl p-5 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-amber-950">AI Guidelines for Producers</h4>
            <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
              Producers with over 95% authenticity scores and active reply badges get placed on the{" "}
              <strong>"Best Choice · Top Rated"</strong> leaderboard in Nearby Producers with zero commission charges.
            </p>
          </div>
        </div>

        <Button
          onClick={() => setCurrentScreen("fraud-detection")}
          className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-2 px-3.5 rounded-xl shrink-0 shadow-sm flex items-center gap-1"
        >
          Verify Authenticity <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}
