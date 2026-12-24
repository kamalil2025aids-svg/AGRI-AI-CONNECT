import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/contexts/AppContext";
import {
  User,
  Lock,
  Bell,
  Globe,
  Palette,
  HelpCircle,
  Info,
  LogOut,
  X,
  Check,
  Phone,
  ShieldCheck,
  Award,
  MessageCircle,
  Mic,
  Sparkles,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

type SettingModalType =
  | "profile"
  | "security"
  | "notifications"
  | "language"
  | "theme"
  | "help"
  | "about"
  | null;

const languagesList = [
  { code: "en", name: "English", native: "English", flag: "🇬🇧" },
  { code: "ta", name: "Tamil", native: "தமிழ்", flag: "🇮🇳" },
  { code: "hi", name: "Hindi", native: "हिंदी", flag: "🇮🇳" },
  { code: "te", name: "Telugu", native: "తెలుగు", flag: "🇮🇳" },
  { code: "ml", name: "Malayalam", native: "മലയാളം", flag: "🇮🇳" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", flag: "🇮🇳" },
];

export function BuyerSettings() {
  const {
    setCurrentScreen,
    setIsAuthenticated,
    userRole,
    setUserRole,
    language,
    setLanguage,
    selectedProduct,
  } = useApp();

  const [activeModal, setActiveModal] = useState<SettingModalType>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Profile state
  const [profileData, setProfileData] = useState({
    name: userRole === "producer" ? "Jayaraj Farmer" : "Kavitha Wholesale Buyer",
    phone: "+91 98765 43210",
    location: "Pollachi, Coimbatore",
    crop: selectedProduct?.name || "Banana",
    businessType: userRole === "producer" ? "Organic Farm Owner" : "Fresh Produce Distributor",
  });

  // Security state
  const [securityData, setSecurityData] = useState({
    twoFactor: true,
    biometrics: false,
    newPassword: "",
    confirmPassword: "",
  });

  // Notification state
  const [notificationData, setNotificationData] = useState({
    mandiAlerts: true,
    buyerInquiries: true,
    spoilageWarnings: true,
    whatsappUpdates: true,
  });

  // Theme state
  const [currentTheme, setCurrentTheme] = useState("emerald");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentScreen("language");
  };

  const settingsItems = [
    {
      id: "profile" as SettingModalType,
      icon: User,
      label: "Profile Information",
      subtitle: profileData.name,
    },
    {
      id: "security" as SettingModalType,
      icon: Lock,
      label: "Login & Security",
      subtitle: "Password, 2FA & Biometrics",
    },
    {
      id: "notifications" as SettingModalType,
      icon: Bell,
      label: "Notification Settings",
      subtitle: "Mandi prices, orders & alerts",
    },
    {
      id: "language" as SettingModalType,
      icon: Globe,
      label: "Language",
      subtitle: languagesList.find((l) => l.code === language)?.native || "English",
    },
    {
      id: "theme" as SettingModalType,
      icon: Palette,
      label: "Theme",
      subtitle: currentTheme === "emerald" ? "Agri Green (Default)" : "High Contrast Sunlight",
    },
    {
      id: "help" as SettingModalType,
      icon: HelpCircle,
      label: "Help & Support",
      subtitle: "Kisan helpline & AI support",
    },
    {
      id: "about" as SettingModalType,
      icon: Info,
      label: "About AgriAI Connect",
      subtitle: "v2.4.0 · Smart Marketplace",
    },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-green-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-green-500 animate-in fade-in slide-in-from-top-2">
          <Check className="w-5 h-5 text-green-400" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Screen Title */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-green-900">Settings</h1>
        <p className="text-green-700 mt-1">Manage your account preferences and controls</p>
      </div>

      {/* Profile Summary Header Card */}
      <div className="bg-gradient-to-r from-emerald-800 to-green-900 text-white rounded-2xl p-5 shadow-lg flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl shadow-inner border border-white/30">
            {userRole === "producer" ? "👨‍🌾" : "🛒"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-lg">{profileData.name}</h2>
              <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500 text-white px-2 py-0.5 rounded-full">
                {userRole === "producer" ? "Producer" : "Buyer"}
              </span>
            </div>
            <p className="text-xs text-green-200 mt-0.5">{profileData.phone}</p>
            <p className="text-[11px] text-green-300">{profileData.location}</p>
          </div>
        </div>

        <button
          onClick={() => setActiveModal("profile")}
          className="text-xs font-semibold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-xl border border-white/20 transition backdrop-blur-sm"
        >
          Edit Profile
        </button>
      </div>

      {/* Authenticity & Producer Feedback Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => setCurrentScreen("fraud-detection")}
          className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-2xl p-4 text-left transition flex items-center justify-between shadow-sm group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-emerald-950 text-sm">Product Authenticity</p>
              <p className="text-xs text-emerald-700">Real vs Fake Produce Inspector</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-emerald-600 group-hover:translate-x-0.5 transition-transform" />
        </button>

        <button
          onClick={() => setCurrentScreen("producer-feedback")}
          className="bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-2xl p-4 text-left transition flex items-center justify-between shadow-sm group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-amber-950 text-sm">Producer Feedback</p>
              <p className="text-xs text-amber-700">Ratings, reviews & farmer replies</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-amber-600 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* Settings Navigation List */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        {settingsItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveModal(item.id)}
            className="w-full flex items-center gap-4 px-6 py-4 hover:bg-green-50/70 transition-colors border-b border-gray-100 last:border-b-0 text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-700 group-hover:bg-green-600 group-hover:text-white transition-colors">
              <item.icon className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900 text-sm">{item.label}</p>
              <p className="text-xs text-gray-500 mt-0.5">{item.subtitle}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-green-700 group-hover:translate-x-0.5 transition-all" />
          </button>
        ))}
      </div>

      {/* Logout Button */}
      <Button
        onClick={handleLogout}
        className="w-full bg-red-600 hover:bg-red-700 text-white py-4 text-base font-semibold rounded-2xl flex items-center justify-center gap-2 shadow-lg"
      >
        <LogOut className="w-5 h-5" />
        Log Out of AgriAI Connect
      </Button>

      {/* ----------------- MODALS ----------------- */}

      {/* 1. Profile Modal */}
      {activeModal === "profile" && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-green-700" />
                <h3 className="font-bold text-lg text-gray-900">Profile Information</h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1.5 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <Label>Full Name</Label>
                <Input
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Role Type</Label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setUserRole("producer");
                      setProfileData({ ...profileData, businessType: "Organic Farm Owner" });
                    }}
                    className={cn(
                      "py-2 px-3 rounded-xl border text-xs font-bold transition",
                      userRole === "producer"
                        ? "bg-green-600 text-white border-green-600"
                        : "bg-gray-50 text-gray-700 border-gray-200"
                    )}
                  >
                    🌾 Producer (Seller)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUserRole("buyer");
                      setProfileData({ ...profileData, businessType: "Fresh Produce Distributor" });
                    }}
                    className={cn(
                      "py-2 px-3 rounded-xl border text-xs font-bold transition",
                      userRole === "buyer"
                        ? "bg-amber-500 text-white border-amber-500"
                        : "bg-gray-50 text-gray-700 border-gray-200"
                    )}
                  >
                    🛒 Buyer (Customer)
                  </button>
                </div>
              </div>

              <div>
                <Label>Mobile Number</Label>
                <Input
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Location / APMC Mandi</Label>
                <Input
                  value={profileData.location}
                  onChange={(e) => setProfileData({ ...profileData, location: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Primary Crop / Produce</Label>
                <Input
                  value={profileData.crop}
                  onChange={(e) => setProfileData({ ...profileData, crop: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-3">
              <Button
                onClick={() => {
                  setActiveModal(null);
                  showToast("Profile information saved successfully!");
                }}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-xl"
              >
                Save Changes
              </Button>
              <button
                onClick={() => setActiveModal(null)}
                className="px-4 py-2.5 rounded-xl text-gray-600 hover:bg-gray-100 font-semibold text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Security Modal */}
      {activeModal === "security" && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-green-700" />
                <h3 className="font-bold text-lg text-gray-900">Login & Security</h3>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-1.5 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-semibold text-gray-900">WhatsApp Two-Factor OTP</p>
                  <p className="text-xs text-gray-500">Require 6-digit OTP sent via WhatsApp on login</p>
                </div>
                <input
                  type="checkbox"
                  checked={securityData.twoFactor}
                  onChange={(e) => setSecurityData({ ...securityData, twoFactor: e.target.checked })}
                  className="w-5 h-5 accent-green-600 rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-semibold text-gray-900">Biometric / Face Recognition</p>
                  <p className="text-xs text-gray-500">Fast sign-in using device biometrics</p>
                </div>
                <input
                  type="checkbox"
                  checked={securityData.biometrics}
                  onChange={(e) => setSecurityData({ ...securityData, biometrics: e.target.checked })}
                  className="w-5 h-5 accent-green-600 rounded cursor-pointer"
                />
              </div>

              <div>
                <Label>New Password</Label>
                <Input
                  type="password"
                  placeholder="Enter new password"
                  value={securityData.newPassword}
                  onChange={(e) => setSecurityData({ ...securityData, newPassword: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <Button
              onClick={() => {
                setActiveModal(null);
                showToast("Security settings updated!");
              }}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl mt-4"
            >
              Update Security
            </Button>
          </div>
        </div>
      )}

      {/* 3. Notification Settings Modal */}
      {activeModal === "notifications" && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-green-700" />
                <h3 className="font-bold text-lg text-gray-900">Notification Settings</h3>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-1.5 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-3">
              <label className="flex items-center justify-between p-3.5 bg-green-50/60 rounded-xl border border-green-150 cursor-pointer">
                <div>
                  <p className="font-semibold text-sm text-gray-900">Mandi Price Daily Alerts</p>
                  <p className="text-xs text-gray-500">Receive 7:00 AM mandi rate changes in your district</p>
                </div>
                <input
                  type="checkbox"
                  checked={notificationData.mandiAlerts}
                  onChange={(e) => setNotificationData({ ...notificationData, mandiAlerts: e.target.checked })}
                  className="w-5 h-5 accent-green-600 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 bg-green-50/60 rounded-xl border border-green-150 cursor-pointer">
                <div>
                  <p className="font-semibold text-sm text-gray-900">Buyer Order Inquiries</p>
                  <p className="text-xs text-gray-500">Get notified when buyers make price offers</p>
                </div>
                <input
                  type="checkbox"
                  checked={notificationData.buyerInquiries}
                  onChange={(e) => setNotificationData({ ...notificationData, buyerInquiries: e.target.checked })}
                  className="w-5 h-5 accent-green-600 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 bg-green-50/60 rounded-xl border border-green-150 cursor-pointer">
                <div>
                  <p className="font-semibold text-sm text-gray-900">Crop Spoilage Countdown</p>
                  <p className="text-xs text-gray-500">Urgent alerts 48 hours before perishable produce expires</p>
                </div>
                <input
                  type="checkbox"
                  checked={notificationData.spoilageWarnings}
                  onChange={(e) => setNotificationData({ ...notificationData, spoilageWarnings: e.target.checked })}
                  className="w-5 h-5 accent-green-600 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 bg-green-50/60 rounded-xl border border-green-150 cursor-pointer">
                <div>
                  <p className="font-semibold text-sm text-gray-900">WhatsApp Digest</p>
                  <p className="text-xs text-gray-500">Deliver trade confirmations directly to WhatsApp</p>
                </div>
                <input
                  type="checkbox"
                  checked={notificationData.whatsappUpdates}
                  onChange={(e) => setNotificationData({ ...notificationData, whatsappUpdates: e.target.checked })}
                  className="w-5 h-5 accent-green-600 cursor-pointer"
                />
              </label>
            </div>

            <Button
              onClick={() => {
                setActiveModal(null);
                showToast("Notification preferences saved!");
              }}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl mt-4"
            >
              Save Preferences
            </Button>
          </div>
        </div>
      )}

      {/* 4. Language Selection Modal */}
      {activeModal === "language" && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-green-700" />
                <h3 className="font-bold text-lg text-gray-900">Select Language</h3>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-1.5 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {languagesList.map((lang) => {
                const isSelected = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      showToast(`Language switched to ${lang.native} (${lang.name})`);
                      setActiveModal(null);
                    }}
                    className={cn(
                      "p-3.5 rounded-2xl border-2 flex items-center gap-3 transition-all text-left",
                      isSelected
                        ? "border-green-600 bg-green-50 shadow-sm"
                        : "border-gray-200 hover:border-green-300 hover:bg-gray-50"
                    )}
                  >
                    <span className="text-3xl">{lang.flag}</span>
                    <div className="flex-1">
                      <p className="font-bold text-sm text-gray-900">{lang.native}</p>
                      <p className="text-xs text-gray-500">{lang.name}</p>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-green-600" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 5. Theme Modal */}
      {activeModal === "theme" && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-green-700" />
                <h3 className="font-bold text-lg text-gray-900">App Theme</h3>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-1.5 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => {
                  setCurrentTheme("emerald");
                  setActiveModal(null);
                  showToast("Theme set to Agri Emerald (Default)!");
                }}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-2xl border-2 transition",
                  currentTheme === "emerald"
                    ? "border-green-600 bg-green-50 shadow-sm"
                    : "border-gray-200 hover:border-gray-300"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-600 shadow-sm flex items-center justify-center text-white text-xs font-bold">
                    🌿
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-sm text-gray-900">Agri Emerald</p>
                    <p className="text-xs text-gray-500">Fresh organic marketplace palette</p>
                  </div>
                </div>
                {currentTheme === "emerald" && <Check className="w-5 h-5 text-green-600" />}
              </button>

              <button
                onClick={() => {
                  setCurrentTheme("sunlight");
                  setActiveModal(null);
                  showToast("Theme set to High-Contrast Sunlight!");
                }}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-2xl border-2 transition",
                  currentTheme === "sunlight"
                    ? "border-green-600 bg-amber-50 shadow-sm"
                    : "border-gray-200 hover:border-gray-300"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-500 shadow-sm flex items-center justify-center text-white text-xs font-bold">
                    ☀️
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-sm text-gray-900">Sunlight High-Contrast</p>
                    <p className="text-xs text-gray-500">Enhanced outdoor visibility in direct sunlight</p>
                  </div>
                </div>
                {currentTheme === "sunlight" && <Check className="w-5 h-5 text-green-600" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Help & Support Modal */}
      {activeModal === "help" && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-green-700" />
                <h3 className="font-bold text-lg text-gray-900">Help & Support</h3>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-1.5 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-emerald-950 flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-emerald-700" />
                    Kisan Call Center (Toll-Free)
                  </h4>
                  <p className="text-xs text-emerald-800 mt-0.5">Government agricultural advice 24/7</p>
                  <p className="text-sm font-black text-emerald-900 mt-1">1800-180-1551</p>
                </div>
                <a
                  href="tel:18001801551"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow"
                >
                  Call Now
                </a>
              </div>

              <div className="p-4 bg-green-50 rounded-2xl border border-green-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-green-950 flex items-center gap-1.5">
                    <MessageCircle className="w-4 h-4 text-green-700" />
                    WhatsApp AgriAI Support
                  </h4>
                  <p className="text-xs text-green-800 mt-0.5">Chat with our marketplace support staff</p>
                  <p className="text-xs font-semibold text-green-900 mt-1">+91 98765 43210</p>
                </div>
                <button
                  onClick={() => {
                    setActiveModal(null);
                    showToast("Opening WhatsApp Support...");
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow"
                >
                  Chat
                </button>
              </div>

              <div className="p-4 bg-teal-50 rounded-2xl border border-teal-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-teal-950 flex items-center gap-1.5">
                    <Mic className="w-4 h-4 text-teal-700" />
                    Talk to AI Voice Assistant
                  </h4>
                  <p className="text-xs text-teal-800 mt-0.5">Speak queries in Tamil, Hindi, English & more</p>
                </div>
                <Button
                  onClick={() => {
                    setActiveModal(null);
                    setCurrentScreen("voice-assistant");
                  }}
                  className="bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow"
                >
                  Open Voice AI
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. About Modal */}
      {activeModal === "about" && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-green-700" />
                <h3 className="font-bold text-lg text-gray-900">About AgriAI Connect</h3>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-1.5 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="text-center py-2 space-y-2">
              <div className="w-16 h-16 bg-green-600 text-white rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-lg">
                🌾
              </div>
              <h4 className="text-xl font-bold text-green-950">AgriAI Connect</h4>
              <span className="inline-block px-3 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full">
                Version 2.4.0 (Production Build)
              </span>
              <p className="text-xs text-gray-600 leading-relaxed max-w-md mx-auto pt-2">
                AgriAI Connect is an AI-powered smart marketplace bridging local producers and buyers directly with zero middleman exploitation. Featuring live APMC Mandi indexing, Computer Vision freshness certification, and Indian voice assistants.
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded-2xl space-y-1.5 text-xs text-gray-600 border border-gray-200">
              <div className="flex justify-between">
                <span>Core Framework:</span>
                <span className="font-semibold text-gray-900">React + Vite + Flask</span>
              </div>
              <div className="flex justify-between">
                <span>Voice Engine:</span>
                <span className="font-semibold text-gray-900">Indian English & Multilingual</span>
              </div>
              <div className="flex justify-between">
                <span>Database:</span>
                <span className="font-semibold text-gray-900">Encrypted SQLite DB</span>
              </div>
            </div>

            <Button
              onClick={() => setActiveModal(null)}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl"
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}