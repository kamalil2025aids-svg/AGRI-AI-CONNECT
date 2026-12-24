import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/contexts/AppContext";
import { Phone, Lock, Fingerprint, ScanFace, MessageCircle, ArrowRight, Info, Sparkles, Mic } from "lucide-react";

export function ProducerLogin() {
  const { setCurrentScreen, setUserRole, setIsAuthenticated } = useApp();
  const [mobileNumber, setMobileNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState("");
  const [showDemoOtp, setShowDemoOtp] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");

  const handleLogin = () => {
    if (!mobileNumber || !password) {
      alert("Please enter both mobile number and password");
      return;
    }
    // Demo login - accept any credentials
    setUserRole("producer");
    setIsAuthenticated(true);
    setCurrentScreen("add-product");
  };

  const handleWhatsAppOtp = () => {
    if (!mobileNumber) {
      alert("Please enter your mobile number first");
      return;
    }
    // Generate a demo OTP
    const demoOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(demoOtp);
    setShowDemoOtp(true);
    setShowOtp(true);
  };

  const handleVerifyOtp = () => {
    if (otp === generatedOtp) {
      setUserRole("producer");
      setIsAuthenticated(true);
      setCurrentScreen("add-product");
    } else {
      alert("Invalid OTP. Please try again.");
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🌾</div>
          <h1 className="text-2xl font-bold text-green-900">Welcome Producer</h1>
          <p className="text-green-700 mt-1">Login to continue</p>
        </div>

        {showDemoOtp && (
          <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-2">
              <Info className="w-5 h-5 text-amber-600 mt-1" />
              <div>
                <p className="font-semibold text-amber-800">Demo Mode</p>
                <p className="text-sm text-amber-700 mt-1">
                  This is a prototype. In the real app, an OTP would be sent to your WhatsApp.
                </p>
                <p className="text-sm text-amber-700 mt-2">
                  Your demo OTP is: <span className="font-bold text-lg">{generatedOtp}</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {!showOtp ? (
          <div className="space-y-4">
            <div>
              <Label htmlFor="mobile">Mobile Number</Label>
              <div className="relative mt-1">
                <Phone className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <Input
                  id="mobile"
                  type="tel"
                  placeholder="Enter 10-digit mobile number"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/[^0-9]/g, "").slice(0, 10))}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Button
              onClick={handleLogin}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg font-semibold rounded-xl"
            >
              Login
            </Button>

            {/* AI Voice Assistant Login & Assistance Banner */}
            <div className="bg-gradient-to-r from-emerald-50 via-green-50 to-teal-50 border-2 border-green-200 rounded-2xl p-4 my-2 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="flex h-3 w-3 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </span>
                    <h3 className="font-bold text-green-900 text-sm flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-green-600" />
                      Voice Chat Assistant
                    </h3>
                  </div>
                  <p className="text-xs text-green-700 mt-1">
                    Speak or chat in your language (Tamil, Hindi, Telugu, English & more). Say "Login as Producer", ask mandi prices, or find buyers.
                  </p>
                </div>
                <Button
                  onClick={() => {
                    setUserRole("producer");
                    setCurrentScreen("voice-assistant");
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl shadow px-3 py-1.5 text-xs h-auto shrink-0 flex items-center gap-1.5"
                >
                  <Mic className="w-4 h-4" />
                  Voice AI
                </Button>
              </div>
            </div>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">or login with</span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <Button
                onClick={() => {
                  setUserRole("producer");
                  setCurrentScreen("voice-assistant");
                }}
                className="flex flex-col items-center gap-1 bg-green-100 hover:bg-green-200 text-green-800 py-3 rounded-xl border border-green-300"
              >
                <Mic className="w-5 h-5 text-green-700 animate-pulse" />
                <span className="text-xs font-semibold">Voice AI</span>
              </Button>
              <Button
                onClick={handleWhatsAppOtp}
                className="flex flex-col items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 py-3 rounded-xl"
              >
                <MessageCircle className="w-5 h-5 text-emerald-600" />
                <span className="text-xs">WhatsApp</span>
              </Button>
              <Button
                onClick={() => alert("Face ID is not available in demo mode")}
                className="flex flex-col items-center gap-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl"
              >
                <ScanFace className="w-5 h-5" />
                <span className="text-xs">Face ID</span>
              </Button>
              <Button
                onClick={() => alert("Fingerprint is not available in demo mode")}
                className="flex flex-col items-center gap-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl"
              >
                <Fingerprint className="w-5 h-5" />
                <span className="text-xs">Biometric</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <Label htmlFor="otp">Enter OTP</Label>
              <Input
                id="otp"
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
                className="mt-1 text-center text-2xl tracking-widest"
              />
            </div>

            <Button
              onClick={handleVerifyOtp}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg font-semibold rounded-xl"
            >
              Verify OTP
            </Button>

            <Button
              onClick={() => {
                setShowOtp(false);
                setOtp("");
              }}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 font-semibold rounded-xl"
            >
              Back to Login
            </Button>
          </div>
        )}

        <p className="text-center text-sm text-gray-500 mt-6">
          Don't have an account?{" "}
          <button
            onClick={() => setCurrentScreen("login-selection")}
            className="text-green-600 font-semibold hover:underline"
          >
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
}