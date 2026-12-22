import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  MessageCircle,
  Star,
  Camera,
  MapPin,
  TrendingUp,
  FileCheck2,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getCropDetails } from "@/lib/cropUtils";

export function FraudDetection() {
  const { setCurrentScreen, selectedProduct, selectedSeller } = useApp();
  const [isSimulatedFake, setIsSimulatedFake] = useState(false);

  const crop = getCropDetails(selectedProduct?.name || "Banana");
  const seller = selectedSeller || {
    name: "Jayaraj",
    location: "Pollachi, Coimbatore",
    rating: 4.9,
  };

  const trustScore = isSimulatedFake ? 22 : 96;
  const isHealthy = trustScore >= 80;

  // Dynamic price reference based on actual crop
  const normalPrice = crop.priceEst;
  const abnormalPrice = "₹4/kg (90% Below Market)";

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-12">
      {/* Clean Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> AgriAI Trust Engine
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-green-950">
          Listing Authenticity Guard
        </h1>
        <p className="text-xs sm:text-sm text-green-700 mt-0.5">
          Real-time verification against APMC price indices, GPS land records, and image metadata
        </p>
      </div>

      {/* Minimalist Simulation Switch (Discrete, not cluttered) */}
      <div className="bg-gray-100 p-1 rounded-xl flex max-w-xs mx-auto text-xs font-bold">
        <button
          type="button"
          onClick={() => setIsSimulatedFake(false)}
          className={cn(
            "flex-1 py-1.5 rounded-lg transition text-center",
            !isSimulatedFake ? "bg-white text-emerald-800 shadow-xs" : "text-gray-500 hover:text-gray-900"
          )}
        >
          ✓ Verified Mode
        </button>
        <button
          type="button"
          onClick={() => setIsSimulatedFake(true)}
          className={cn(
            "flex-1 py-1.5 rounded-lg transition text-center",
            isSimulatedFake ? "bg-red-600 text-white shadow-xs" : "text-gray-500 hover:text-gray-900"
          )}
        >
          ⚠ Flagged Demo
        </button>
      </div>

      {/* Primary Trust Status Card */}
      <div
        className={cn(
          "rounded-3xl p-6 border shadow-lg transition-all",
          isHealthy
            ? "bg-gradient-to-br from-emerald-50/90 via-white to-green-50/40 border-emerald-300"
            : "bg-gradient-to-br from-red-50/90 via-white to-rose-50/40 border-red-300"
        )}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border",
                isHealthy
                  ? "bg-emerald-100 text-emerald-700 border-emerald-300"
                  : "bg-red-100 text-red-600 border-red-300"
              )}
            >
              {isHealthy ? <ShieldCheck className="w-8 h-8" /> : <ShieldAlert className="w-8 h-8" />}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md",
                    isHealthy ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
                  )}
                >
                  {isHealthy ? "Verified Genuine Produce" : "High Risk / Suspicious Listing"}
                </span>
              </div>
              <h2 className="text-xl font-bold text-gray-950 mt-1">
                {selectedProduct.name} {selectedProduct.emoji}
              </h2>
              <p className="text-xs text-gray-600 mt-0.5">
                Seller: <strong className="text-gray-900">{isSimulatedFake ? "Unverified User #842" : seller.name}</strong> · Asking Rate:{" "}
                <strong className={isHealthy ? "text-emerald-800" : "text-red-700"}>
                  {isSimulatedFake ? abnormalPrice : normalPrice}
                </strong>
              </p>
            </div>
          </div>

          {/* Clean Trust Score Indicator */}
          <div className="text-right shrink-0 bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Trust Score</span>
            <span className={cn("text-3xl font-black", isHealthy ? "text-emerald-600" : "text-red-600")}>
              {trustScore}%
            </span>
            <span className="text-[10px] font-semibold text-gray-500 block">
              {isHealthy ? "Grade A Verified" : "Flagged for Review"}
            </span>
          </div>
        </div>

        {/* Minimal Progress Bar */}
        <div className="mt-5">
          <div className="w-full bg-gray-200/80 rounded-full h-2 overflow-hidden">
            <div
              className={cn("h-full transition-all duration-700", isHealthy ? "bg-emerald-600" : "bg-red-600")}
              style={{ width: `${trustScore}%` }}
            />
          </div>
        </div>
      </div>

      {/* 4-Point Health Checklist (Crisp, No Fluff) */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200 space-y-3">
        <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider text-gray-500">
          Verification Checklist
        </h3>

        <div className="space-y-2.5">
          {/* Check 1: Image Authenticity */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
            <div className="flex items-center gap-2.5">
              <Camera className="w-4 h-4 text-gray-500" />
              <div>
                <p className="text-xs font-bold text-gray-900">Original Harvest Photo</p>
                <p className="text-[11px] text-gray-500">
                  {isHealthy ? "Fresh camera EXIF and GPS stamp match in-field capture" : "Stock image detected via reverse web lookup"}
                </p>
              </div>
            </div>
            <span
              className={cn(
                "text-xs font-bold px-2.5 py-1 rounded-md shrink-0",
                isHealthy ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"
              )}
            >
              {isHealthy ? "Passed ✓" : "Failed ✕"}
            </span>
          </div>

          {/* Check 2: APMC Price Feasibility */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
            <div className="flex items-center gap-2.5">
              <TrendingUp className="w-4 h-4 text-gray-500" />
              <div>
                <p className="text-xs font-bold text-gray-900">APMC Mandi Price Feasibility</p>
                <p className="text-[11px] text-gray-500">
                  {isHealthy
                    ? `Rate aligned with prevailing ${crop.name} mandi range (${normalPrice})`
                    : "Rate is 90% below market floor (common advance-payment bait pattern)"}
                </p>
              </div>
            </div>
            <span
              className={cn(
                "text-xs font-bold px-2.5 py-1 rounded-md shrink-0",
                isHealthy ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"
              )}
            >
              {isHealthy ? "Passed ✓" : "Failed ✕"}
            </span>
          </div>

          {/* Check 3: Farm Plot Geolocation */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-gray-500" />
              <div>
                <p className="text-xs font-bold text-gray-900">Registered Farm Plot</p>
                <p className="text-[11px] text-gray-500">
                  {isHealthy ? "Verified revenue patta record in Pollachi, Coimbatore" : "Unmapped location coordinates"}
                </p>
              </div>
            </div>
            <span
              className={cn(
                "text-xs font-bold px-2.5 py-1 rounded-md shrink-0",
                isHealthy ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"
              )}
            >
              {isHealthy ? "Verified ✓" : "Unverified ✕"}
            </span>
          </div>

          {/* Check 4: Seller KYC & Track Record */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
            <div className="flex items-center gap-2.5">
              <FileCheck2 className="w-4 h-4 text-gray-500" />
              <div>
                <p className="text-xs font-bold text-gray-900">Farmer Identity & Reviews</p>
                <p className="text-[11px] text-gray-500">
                  {isHealthy ? "Aadhaar e-KYC completed with 4.9★ rating (48 reviews)" : "New account created today with 0 transactions"}
                </p>
              </div>
            </div>
            <span
              className={cn(
                "text-xs font-bold px-2.5 py-1 rounded-md shrink-0",
                isHealthy ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"
              )}
            >
              {isHealthy ? "Validated ✓" : "Unverified ✕"}
            </span>
          </div>
        </div>
      </div>

      {/* Escrow Guarantee Pill */}
      <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
        <Lock className="w-5 h-5 text-emerald-700 shrink-0" />
        <div className="text-xs">
          <p className="font-bold text-emerald-950">AgriAI Escrow Protection Active</p>
          <p className="text-emerald-800 text-[11px] mt-0.5">
            Funds held securely until produce is delivered and inspected. 100% money-back guarantee against discrepancies.
          </p>
        </div>
      </div>

      {/* Clean Dual-Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <Button
          onClick={() => setCurrentScreen("chat")}
          className="flex-1 bg-green-700 hover:bg-green-800 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 shadow-sm text-sm"
        >
          <MessageCircle className="w-4 h-4" />
          Chat with Verified Seller
        </Button>

        <Button
          onClick={() => setCurrentScreen("producer-feedback")}
          className="flex-1 bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 text-sm"
        >
          <Star className="w-4 h-4 text-amber-500" />
          View Seller Reviews & Rating
        </Button>
      </div>
    </div>
  );
}
