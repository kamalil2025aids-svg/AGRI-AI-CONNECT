import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { 
  Camera, Upload, Sparkles, ShieldCheck, CheckCircle2, 
  Award, TrendingUp, AlertCircle, ArrowRight, RefreshCw, 
  Eye, Scale, DollarSign, Download, Share2, Tag
} from "lucide-react";
import { cn } from "@/lib/utils";
import { sanitizeCropName, getCropDetails } from "@/lib/cropUtils";

export function AutoQualityGrading() {
  const { setCurrentScreen, selectedProduct, setSelectedProduct, userRole } = useApp();
  const [role, setRole] = useState<"producer" | "buyer">(userRole === "buyer" ? "buyer" : "producer");

  const [cropName, setCropName] = useState<string>(
    sanitizeCropName(selectedProduct?.name || "Tomato", "Tomato")
  );
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Quality Report state matching Infographic Box 5 and Farmlyt AI Screenshot
  const [report, setReport] = useState<any>({
    crop_name: "Tomato",
    grade: "Grade A",
    confidence: 0.987,
    confidence_display: "98.7%",
    total_inspected: 1250,
    grade_distribution: {
      grade_a_pct: 70,
      grade_b_pct: 20,
      grade_c_pct: 10
    },
    quality_parameters: {
      size: { score: 92, label: "92% Good", detail: "Uniform diameter (65-75mm) · High density" },
      appearance: { score: 88, label: "88% Good", detail: "Rich lycopene crimson · Glossy skin" },
      defects: { score: 5, label: "5% Minor", detail: "Surface calyx scratch only · Zero fungal rot" }
    },
    suggested_prices_by_grade: {
      grade_a: { label: "Grade A (Premium Retail)", range: "₹22 – ₹26 / kg", best_market: "Supermarket & Table Export" },
      grade_b: { label: "Grade B (Standard Mandi)", range: "₹16 – ₹20 / kg", best_market: "Local Wet Markets & Canteens" },
      grade_c: { label: "Grade C (Processing Pulp)", range: "₹10 – ₹14 / kg", best_market: "Puree, Sauce & Ketchup Plants" }
    },
    estimated_price_range: "₹18 – 24 / kg",
    insights: "High quality yield detected. Minimal defects found. Meets Agmark & Codex export standards.",
    image_url: selectedProduct?.imageUrl || null,
    recent_scans: [
      { id: "scan-1", tag: "Grade A", color: "border-emerald-500 bg-emerald-50 text-emerald-800", emoji: "🍅" },
      { id: "scan-2", tag: "Grade B", color: "border-amber-500 bg-amber-50 text-amber-800", emoji: "🍅" },
      { id: "scan-3", tag: "Grade C", color: "border-rose-500 bg-rose-50 text-rose-800", emoji: "🍅" }
    ]
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAnalyzing(true);
    const objectUrl = URL.createObjectURL(file);

    setTimeout(() => {
      setReport((prev: any) => ({
        ...prev,
        image_url: objectUrl,
        confidence: 0.987,
        confidence_display: "98.7%",
        grade: "Grade A",
        quality_parameters: {
          size: { score: 94, label: "94% Good", detail: "Optimum roundness & weight" },
          appearance: { score: 91, label: "91% Good", detail: "Vibrant coloration" },
          defects: { score: 4, label: "4% Minor", detail: "Clean peel surface" }
        }
      }));
      setAnalyzing(false);
    }, 1200);
  };

  const handleGradeProduce = async () => {
    setAnalyzing(true);
    try {
      const res = await fetch("/api/quality/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop_name: cropName,
          image_url: report.image_url,
          producer_id: 15
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.quality_report) {
          const q = data.quality_report;
          setReport((prev: any) => ({
            ...prev,
            grade: q.grade,
            confidence: q.confidence,
            confidence_display: `${Math.round(q.confidence * 100)}%`,
            quality_parameters: {
              size: { score: q.size_score, label: `${q.size_score}% ${q.size_status}` },
              appearance: { score: q.appearance_score, label: `${q.appearance_score}% ${q.appearance_status}` },
              defects: { score: q.defect_percentage, label: `${q.defect_percentage}% ${q.defect_status}` }
            },
            estimated_price_range: q.estimated_price_range
          }));
        }
      }
    } catch (e) {
      console.warn("Quality grade calculation fallback");
    } finally {
      setAnalyzing(false);
    }
  };

  const cropInfo = getCropDetails(cropName);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Nav & Role Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-green-100 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentScreen("crop-quality")}
            className="text-xs font-bold text-green-700 hover:text-green-800 cursor-pointer flex items-center gap-1"
          >
            ← Back to Live Crop Quality Scan
          </button>
          <span className="text-gray-300">|</span>
          <span className="text-xs font-bold text-emerald-700">AI Quality Standards</span>
        </div>

        <div className="flex items-center bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setRole("producer")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold transition",
              role === "producer" ? "bg-white text-green-800 shadow-xs" : "text-gray-600 hover:text-gray-900"
            )}
          >
            👨‍🌾 Producer (Inspect & Grade)
          </button>
          <button
            onClick={() => setRole("buyer")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold transition",
              role === "buyer" ? "bg-white text-green-800 shadow-xs" : "text-gray-600 hover:text-gray-900"
            )}
          >
            🛒 Buyer (Verify Quality & Grade)
          </button>
        </div>
      </div>

      {/* Header Banner matching Infographic Box 5 */}
      <div className="bg-gradient-to-r from-emerald-800 via-green-800 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          AI Optical Vision · Automated Conveyor Grading
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              AI Auto Quality Grading & Fair Price Estimator
            </h1>
            <p className="text-emerald-100 text-sm mt-1 max-w-xl">
              Better quality insights. Fairer prices. Upload crop image or inspect live harvest: AI evaluates visible quality, size and colour, categorizes produce into Grade A, B, and C, and suggests suitable selling prices for each grade.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20 text-center shrink-0">
            <span className="text-[11px] uppercase tracking-wider text-emerald-200 block font-bold">
              AI Vision Confidence
            </span>
            <span className="text-2xl font-black text-white">
              {report.confidence_display}
            </span>
            <span className="text-[10px] text-emerald-200 block mt-0.5">
              High Precision Optical Engine
            </span>
          </div>
        </div>
      </div>

      {/* Crop Selector & Photo Upload Bar */}
      <div className="bg-white rounded-3xl p-5 border border-green-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="text-3xl p-2 bg-emerald-50 rounded-2xl border border-emerald-200 shrink-0">
            {cropInfo.emoji || "🍅"}
          </div>
          <div>
            <label className="text-xs font-bold text-gray-700 block">
              Active Agricultural Produce:
            </label>
            <input
              type="text"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              className="border border-gray-300 rounded-xl px-3 py-1.5 text-xs font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500 w-48 mt-0.5"
              placeholder="e.g. Tomato, Apple, Mango"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />
          <Button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 sm:flex-none bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border-2 border-emerald-300 font-extrabold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Camera className="w-4 h-4 text-emerald-700" />
            Upload Product Image
          </Button>

          <Button
            type="button"
            onClick={handleGradeProduce}
            disabled={analyzing}
            className="flex-1 sm:flex-none bg-green-700 hover:bg-green-800 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
          >
            <RefreshCw className={cn("w-4 h-4", analyzing && "animate-spin")} />
            {analyzing ? "Inspecting..." : "Run AI Grading"}
          </Button>
        </div>
      </div>

      {/* Main 2-Panel Structure: Visual Conveyor/Box Inspection + Quality Parameters (Infographic Box 5 + Image 3) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel: Farmlyt AI Optical Bounding Boxes & Grading Breakdown */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-xl space-y-5 border border-slate-800">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-extrabold text-xs tracking-wider uppercase text-emerald-400">
                AgriAI Vision Optical Scanner
              </span>
            </div>
            <span className="text-xs text-slate-400">
              Total Inspected: <strong className="text-white">{report.total_inspected.toLocaleString()}</strong>
            </span>
          </div>

          {/* Visual Optical Scanner View with Bounding Boxes */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 aspect-video flex items-center justify-center p-4">
            {report.image_url ? (
              <img
                src={report.image_url}
                alt={cropName}
                className="w-full h-full object-cover rounded-xl opacity-80"
              />
            ) : (
              <div className="relative w-full h-full flex items-center justify-around bg-gradient-to-b from-slate-900 to-slate-950 p-6 rounded-xl">
                {/* Simulated Bounding Boxes matching Image 3 conveyor */}
                <div className="relative flex flex-col items-center group">
                  <div className="text-5xl drop-shadow-md">🍅</div>
                  <div className="mt-2 px-2 py-0.5 rounded-md bg-emerald-500/90 text-white text-[10px] font-black tracking-wide border border-emerald-300 shadow">
                    Grade A
                  </div>
                </div>

                <div className="relative flex flex-col items-center group">
                  <div className="text-5xl drop-shadow-md">🍅</div>
                  <div className="mt-2 px-2 py-0.5 rounded-md bg-emerald-500/90 text-white text-[10px] font-black tracking-wide border border-emerald-300 shadow">
                    Grade A
                  </div>
                </div>

                <div className="relative flex flex-col items-center group">
                  <div className="text-5xl drop-shadow-md opacity-90">🍅</div>
                  <div className="mt-2 px-2 py-0.5 rounded-md bg-amber-500/90 text-white text-[10px] font-black tracking-wide border border-amber-300 shadow">
                    Grade B
                  </div>
                </div>

                <div className="relative flex flex-col items-center group">
                  <div className="text-5xl drop-shadow-md opacity-75">🍅</div>
                  <div className="mt-2 px-2 py-0.5 rounded-md bg-rose-500/90 text-white text-[10px] font-black tracking-wide border border-rose-300 shadow">
                    Grade C
                  </div>
                </div>
              </div>
            )}

            {/* AI HUD Overlay */}
            <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-xs">
              <span className="text-[10px] text-slate-400 block font-semibold">AI Confidence</span>
              <span className="font-black text-emerald-400 text-sm">
                {report.confidence_display}
              </span>
            </div>

            <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-xs text-right">
              <span className="text-[10px] text-slate-400 block font-semibold">Primary Batch Result</span>
              <span className="font-black text-emerald-400 text-sm flex items-center gap-1 justify-end">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                {report.grade}
              </span>
            </div>
          </div>

          {/* Grade Distribution Bar & Donut representation matching Farmlyt AI screenshot */}
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Lot Grade Distribution:</span>
              <span className="text-slate-400">Total: {report.total_inspected}</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-emerald-950/60 border border-emerald-700/50 p-2.5 rounded-xl">
                <span className="text-[10px] text-emerald-400 font-bold block">Grade A</span>
                <span className="text-lg font-black text-white">
                  {report.grade_distribution.grade_a_pct}%
                </span>
                <span className="text-[9px] text-slate-400 block mt-0.5">875 units</span>
              </div>

              <div className="bg-amber-950/60 border border-amber-700/50 p-2.5 rounded-xl">
                <span className="text-[10px] text-amber-400 font-bold block">Grade B</span>
                <span className="text-lg font-black text-white">
                  {report.grade_distribution.grade_b_pct}%
                </span>
                <span className="text-[9px] text-slate-400 block mt-0.5">250 units</span>
              </div>

              <div className="bg-rose-950/60 border border-rose-700/50 p-2.5 rounded-xl">
                <span className="text-[10px] text-rose-400 font-bold block">Grade C</span>
                <span className="text-lg font-black text-white">
                  {report.grade_distribution.grade_c_pct}%
                </span>
                <span className="text-[9px] text-slate-400 block mt-0.5">125 units</span>
              </div>
            </div>

            {/* Segmented Bar */}
            <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden flex">
              <div className="bg-emerald-500 h-full" style={{ width: "70%" }} />
              <div className="bg-amber-500 h-full" style={{ width: "20%" }} />
              <div className="bg-rose-500 h-full" style={{ width: "10%" }} />
            </div>

            {/* Insights pill matching Image 3 */}
            <div className="text-[11px] text-emerald-300 bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-800/40 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{report.insights}</span>
            </div>
          </div>
        </div>

        {/* Right Panel: Quality Parameters & Suggested Selling Prices for Each Grade */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border-2 border-emerald-300 shadow-md space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            {/* Header with Grade A badge from Infographic Box 5 */}
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <span className="text-[11px] font-bold text-gray-500 block uppercase">
                  Batch Classification
                </span>
                <h3 className="font-black text-xl text-gray-900 flex items-center gap-2">
                  {report.crop_name} Quality Certificate
                </h3>
              </div>

              <div className="flex items-center gap-2 bg-emerald-100 text-emerald-950 px-3.5 py-1.5 rounded-2xl border border-emerald-300">
                <Award className="w-5 h-5 text-emerald-600" />
                <span className="font-black text-base">{report.grade}</span>
              </div>
            </div>

            {/* Quality Parameters from Infographic Box 5 (Size, Appearance, Defects) */}
            <div className="space-y-2.5">
              <span className="text-xs font-extrabold text-gray-800 uppercase tracking-wide block">
                Quality Parameters
              </span>

              <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <div>
                    <span className="font-bold text-xs text-gray-900 block">Size (Diameter & Weight)</span>
                    <span className="text-[11px] text-gray-500">{report.quality_parameters.size.detail}</span>
                  </div>
                </div>
                <span className="font-black text-xs text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                  {report.quality_parameters.size.label}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <div>
                    <span className="font-bold text-xs text-gray-900 block">Appearance & Color</span>
                    <span className="text-[11px] text-gray-500">{report.quality_parameters.appearance.detail}</span>
                  </div>
                </div>
                <span className="font-black text-xs text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                  {report.quality_parameters.appearance.label}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <div>
                    <span className="font-bold text-xs text-gray-900 block">Visible Defects</span>
                    <span className="text-[11px] text-gray-500">{report.quality_parameters.defects.detail}</span>
                  </div>
                </div>
                <span className="font-black text-xs text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                  {report.quality_parameters.defects.label}
                </span>
              </div>
            </div>

            {/* Suggested Suitable Selling Prices for Each Grade (Image 3 Bullet 4) */}
            <div className="space-y-2 pt-2 border-t">
              <span className="text-xs font-extrabold text-gray-800 uppercase tracking-wide block">
                Suggested Suitable Selling Prices for Each Grade
              </span>

              <div className="space-y-2">
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-black text-emerald-950 block">Grade A (Premium Fresh Table)</span>
                    <span className="text-[10px] text-emerald-700">High-end retail & supermarkets</span>
                  </div>
                  <span className="font-black text-sm text-emerald-900">
                    {report.suggested_prices_by_grade.grade_a.range}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-black text-amber-950 block">Grade B (Standard Market)</span>
                    <span className="text-[10px] text-amber-700">Mandi wholesalers & canteens</span>
                  </div>
                  <span className="font-black text-sm text-amber-900">
                    {report.suggested_prices_by_grade.grade_b.range}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-300 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-black text-rose-950 block">Grade C (Processing Suitability)</span>
                    <span className="text-[10px] text-rose-700">Sauce & puree factories</span>
                  </div>
                  <span className="font-black text-sm text-rose-900">
                    {report.suggested_prices_by_grade.grade_c.range}
                  </span>
                </div>
              </div>
            </div>

            {/* Overall Estimated Price Range Box from Infographic */}
            <div className="bg-gradient-to-r from-emerald-50 to-green-100 p-4 rounded-2xl border border-emerald-300 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-emerald-800 font-bold block uppercase tracking-wide">
                  Overall Fair Price Estimate
                </span>
                <span className="text-2xl font-black text-emerald-950">
                  {report.estimated_price_range}
                </span>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-gray-500 block font-semibold">Optical AI Engine</span>
                <span className="text-xs font-black text-emerald-800 flex items-center gap-1 justify-end">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Confidence: {report.confidence_display}
                </span>
              </div>
            </div>
          </div>

          {/* Action Ribbon & Navigation */}
          <div className="pt-2 flex flex-col sm:flex-row gap-2">
            <Button
              onClick={() => setCurrentScreen("income-predictor")}
              className="flex-1 bg-green-700 hover:bg-green-800 text-white font-extrabold text-xs py-3 rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Apply to AI Income Predictor →
            </Button>
            <button
              type="button"
              onClick={() => setCurrentScreen("crop-quality")}
              className="border border-green-300 text-green-800 hover:bg-green-50 font-bold text-xs py-3 px-4 rounded-xl cursor-pointer transition"
            >
              Full Inspection Certificate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
