import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { Sprout, ShoppingCart, ArrowLeft } from "lucide-react";

export function LoginSelection() {
  const { setCurrentScreen, setUserRole, language } = useApp();

  const handleProducer = () => {
    setUserRole("producer");
    setCurrentScreen("producer-login");
  };

  const handleBuyer = () => {
    setUserRole("buyer");
    setCurrentScreen("buyer-login");
  };

  const isHindi = language === "hi";
  const isTamil = language === "ta";

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => setCurrentScreen("language")}
        className="flex items-center gap-2 text-green-700 hover:text-green-800 mb-6 font-semibold text-sm cursor-pointer"
      >
        <ArrowLeft className="w-5 h-5" />
        {isHindi ? "भाषा बदलें (Back)" : isTamil ? "மொழி மாற்றம் (Back)" : "Back to Language"}
      </button>

      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-green-900">
          {isHindi ? "अपना लॉगिन प्रकार चुनें" : isTamil ? "உங்கள் உள்நுழைவு வகையைத் தேர்ந்தெடுக்கவும்" : "Choose your login type"}
        </h1>
        <p className="text-green-700 mt-2 text-base font-medium">
          {isHindi
            ? "चुनें कि आप एग्रीएआई कनेक्ट का उपयोग कैसे करना चाहते हैं"
            : isTamil
            ? "அக்ரிஏஐ கனெக்ட்டை எவ்வாறு பயன்படுத்த விரும்புகிறீர்கள் என்பதைத் தேர்வுசெய்யவும்"
            : "Select how you want to use AgriAI Connect"}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Producer Card */}
        <button
          onClick={handleProducer}
          className="bg-white rounded-2xl shadow-xl p-8 text-center hover:shadow-2xl transition-all hover:scale-105 border-2 border-transparent hover:border-green-500 cursor-pointer"
        >
          <div className="w-24 h-24 bg-green-100 rounded-full mx-auto flex items-center justify-center mb-6">
            <Sprout className="w-12 h-12 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-green-900 mb-1">
            {isHindi ? "उत्पादक / किसान" : isTamil ? "உற்பத்தியாளர்" : "PRODUCER"}
          </h2>
          <p className="text-green-700 font-semibold text-xs uppercase tracking-wider">
            {isHindi ? "(विक्रेता / SELLER)" : isTamil ? "(விற்பனையாளர்)" : "(SELLER)"}
          </p>
          <p className="text-gray-600 mt-4 text-base">
            {isHindi ? "अपनी फसल और उत्पाद सीधे बेचें" : isTamil ? "உங்கள் பொருட்களை நேரடியாக விற்கவும்" : "Sell your products"}
          </p>
          <div className="mt-6 bg-green-600 text-white rounded-xl py-3 font-bold text-sm shadow-sm">
            {isHindi ? "उत्पादक के रूप में आगे बढ़ें" : isTamil ? "உற்பத்தியாளராக தொடரவும்" : "Continue as Producer"}
          </div>
        </button>

        {/* Buyer Card */}
        <button
          onClick={handleBuyer}
          className="bg-white rounded-2xl shadow-xl p-8 text-center hover:shadow-2xl transition-all hover:scale-105 border-2 border-transparent hover:border-amber-500 cursor-pointer"
        >
          <div className="w-24 h-24 bg-amber-100 rounded-full mx-auto flex items-center justify-center mb-6">
            <ShoppingCart className="w-12 h-12 text-amber-600" />
          </div>
          <h2 className="text-2xl font-bold text-green-900 mb-1">
            {isHindi ? "थोक / खुदरा खरीदार" : isTamil ? "கொள்முதல் வாங்குபவர்" : "BUYER"}
          </h2>
          <p className="text-amber-600 font-semibold text-xs uppercase tracking-wider">
            {isHindi ? "(ग्राहक / BUYER)" : isTamil ? "(வாங்குபவர்)" : "(CUSTOMER)"}
          </p>
          <p className="text-gray-600 mt-4 text-base">
            {isHindi ? "सीधे खेत से ताज़ा सर्वोत्तम उपज खरीदें" : isTamil ? "பண்ணையிலிருந்து சிறந்த விளைபொருட்களைப் பெறவும்" : "Find the best produce"}
          </p>
          <div className="mt-6 bg-amber-500 text-white rounded-xl py-3 font-bold text-sm shadow-sm">
            {isHindi ? "खरीदार के रूप में आगे बढ़ें" : isTamil ? "வாங்குபவராக தொடரவும்" : "Continue as Buyer"}
          </div>
        </button>
      </div>

      <p className="text-center text-sm text-gray-500 mt-8">
        {isHindi
          ? "उत्पादक और खरीदार दोनों को सभी 6 उन्नत AI फीचर्स तक सीधी पहुंच मिलती है"
          : isTamil
          ? "உற்பத்தியாளர்கள் மற்றும் வாங்குபவர்கள் இருவருக்கும் 6 சக்திவாய்ந்த AI கருவிகள் கிடைக்கின்றன"
          : "Both producers and buyers get access to AI-powered market features"}
      </p>
    </div>
  );
}
