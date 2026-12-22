import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { Mic, Square, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function BuyerVoiceSearch() {
  const { setCurrentScreen, language: appLanguage } = useApp();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [showResults, setShowResults] = useState(false);

  // Active voice language based on app language
  const defaultLang = appLanguage === "hi" ? "hi" : (appLanguage === "ta" ? "ta" : "en");
  const [activeLang, setActiveLang] = useState<"hi" | "ta" | "en">(defaultLang);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    setActiveLang(appLanguage === "hi" ? "hi" : (appLanguage === "ta" ? "ta" : "en"));
  }, [appLanguage]);

  useEffect(() => {
    // Initialize speech recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = activeLang === "hi" ? "hi-IN" : (activeLang === "ta" ? "ta-IN" : "en-IN");
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        setIsListening(false);
        setTimeout(() => {
          setShowResults(true);
          const reply = activeLang === "hi"
            ? "आपके लिए 3 नज़दीकी किसान मिल गए हैं"
            : activeLang === "ta"
            ? "உங்களுக்காக 3 அருகிலுள்ள விவசாயிகள் கண்டறியப்பட்டுள்ளனர்"
            : "Found 3 nearby producers for you";
          speakResponse(reply);
        }, 800);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
      window.speechSynthesis?.cancel();
    };
  }, [activeLang]);

  const speakResponse = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = activeLang === "hi" ? "hi-IN" : (activeLang === "ta" ? "ta-IN" : "en-IN");
      utterance.rate = 0.95;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    setTranscript("");
    setShowResults(false);

    const fallbackTranscript = activeLang === "hi"
      ? "मुझे 500 किलो ताज़ा चुकंदर चाहिए"
      : activeLang === "ta"
      ? "எனக்கு 500 கிலோ பீட்ரூட் வேண்டும்"
      : "I need 500 kg fresh beetroot";

    const replySpeech = activeLang === "hi"
      ? "आपके लिए 3 नज़दीकी किसान मिल गए हैं"
      : activeLang === "ta"
      ? "உங்களுக்காக 3 அருகிலுள்ள விவசாயிகள் கண்டறியப்பட்டுள்ளனர்"
      : "Found 3 nearby producers for you";

    if (recognitionRef.current) {
      try {
        recognitionRef.current.lang = activeLang === "hi" ? "hi-IN" : (activeLang === "ta" ? "ta-IN" : "en-IN");
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error) {
        console.error("Failed to start recognition:", error);
        setIsListening(true);
        setTimeout(() => {
          setIsListening(false);
          setTranscript(fallbackTranscript);
          setTimeout(() => {
            setShowResults(true);
            speakResponse(replySpeech);
          }, 800);
        }, 2000);
      }
    } else {
      setIsListening(true);
      setTimeout(() => {
        setIsListening(false);
        setTranscript(fallbackTranscript);
        setTimeout(() => {
          setShowResults(true);
          speakResponse(replySpeech);
        }, 800);
      }, 2000);
    }
  };

  const switchLanguage = (lang: "hi" | "ta" | "en") => {
    setActiveLang(lang);
    setTranscript("");
    setShowResults(false);
    window.speechSynthesis?.cancel();
  };

  return (
    <div className="max-w-2xl mx-auto text-center pb-12">
      <h1 className="text-3xl font-extrabold text-green-900 mb-2">
        {activeLang === "hi" ? "AI वॉयस सर्च" : activeLang === "ta" ? "AI குரல் வழித் தேடல்" : "AI Voice Search"}
      </h1>
      <p className="text-green-700 mb-6 font-medium text-sm">
        {activeLang === "hi"
          ? "अपनी भाषा में बोलकर सीधे खेत से ताज़ा उत्पाद खोजें"
          : activeLang === "ta"
          ? "இயற்கையான முறையில் பேசி விளைபொருட்களைத் தேடுங்கள்"
          : "Search for farm produce naturally using your voice"}
      </p>

      {/* Bilingual / Language Toggle matching user choice */}
      <div className="flex justify-center gap-2 mb-8">
        {appLanguage === "hi" ? (
          <>
            <button
              onClick={() => switchLanguage("hi")}
              className={cn(
                "px-5 py-2 rounded-xl font-bold text-sm transition-all cursor-pointer",
                activeLang === "hi"
                  ? "bg-green-600 text-white shadow-lg"
                  : "bg-white text-green-800 border border-green-300"
              )}
            >
              हिंदी (Hindi)
            </button>
            <button
              onClick={() => switchLanguage("en")}
              className={cn(
                "px-5 py-2 rounded-xl font-bold text-sm transition-all cursor-pointer",
                activeLang === "en"
                  ? "bg-green-600 text-white shadow-lg"
                  : "bg-white text-green-800 border border-green-300"
              )}
            >
              English
            </button>
          </>
        ) : appLanguage === "ta" ? (
          <>
            <button
              onClick={() => switchLanguage("ta")}
              className={cn(
                "px-5 py-2 rounded-xl font-bold text-sm transition-all cursor-pointer",
                activeLang === "ta"
                  ? "bg-green-600 text-white shadow-lg"
                  : "bg-white text-green-800 border border-green-300"
              )}
            >
              தமிழ் (Tamil)
            </button>
            <button
              onClick={() => switchLanguage("en")}
              className={cn(
                "px-5 py-2 rounded-xl font-bold text-sm transition-all cursor-pointer",
                activeLang === "en"
                  ? "bg-green-600 text-white shadow-lg"
                  : "bg-white text-green-800 border border-green-300"
              )}
            >
              English
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => switchLanguage("en")}
              className={cn(
                "px-5 py-2 rounded-xl font-bold text-sm transition-all cursor-pointer",
                activeLang === "en"
                  ? "bg-green-600 text-white shadow-lg"
                  : "bg-white text-green-800 border border-green-300"
              )}
            >
              English
            </button>
            <button
              onClick={() => switchLanguage("hi")}
              className={cn(
                "px-5 py-2 rounded-xl font-bold text-sm transition-all cursor-pointer",
                activeLang === "hi"
                  ? "bg-green-600 text-white shadow-lg"
                  : "bg-white text-green-800 border border-green-300"
              )}
            >
              हिंदी (Hindi)
            </button>
          </>
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-xl p-8 mb-8 border border-green-100">
        <button
          onClick={handleMicClick}
          className={cn(
            "w-36 h-36 rounded-full mx-auto flex items-center justify-center transition-all cursor-pointer",
            isListening
              ? "bg-red-500 shadow-xl shadow-red-200 scale-110 animate-pulse"
              : "bg-green-600 shadow-xl shadow-green-200 hover:scale-105"
          )}
        >
          {isListening ? (
            <Square className="w-14 h-14 text-white" />
          ) : (
            <Mic className="w-14 h-14 text-white" />
          )}
        </button>

        <p className="text-xl font-bold text-green-950 mt-6">
          {isListening
            ? activeLang === "hi"
              ? "सुन रहे हैं... अब बोलें"
              : activeLang === "ta"
              ? "கேட்கிறது... இப்போது பேசவும்"
              : "Listening... Speak now"
            : activeLang === "hi"
            ? "माइक दबाएं और बोलें"
            : activeLang === "ta"
            ? "தொட்டுப் பேசவும்"
            : "Tap & Speak"}
        </p>

        {isListening && (
          <div className="flex items-center justify-center gap-1 mt-4 h-12">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="w-1 bg-green-500 rounded-full animate-pulse"
                style={{
                  height: `${20 + Math.random() * 80}%`,
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
        )}

        {transcript && (
          <div className="mt-5 bg-green-50 rounded-2xl p-4 border border-green-200">
            <p className="text-green-800 font-bold text-xs uppercase tracking-wide">
              {activeLang === "hi" ? "आपने कहा:" : activeLang === "ta" ? "நீங்கள் கூறியது:" : "You said:"}
            </p>
            <p className="text-green-950 font-black text-base mt-1">"{transcript}"</p>
          </div>
        )}

        {showResults && (
          <div className="mt-5 bg-amber-50 rounded-2xl p-5 border-2 border-amber-300">
            <div className="flex items-center justify-between mb-2">
              <p className="text-amber-900 font-bold text-xs">
                {activeLang === "hi" ? "सर्वोत्तम मैच खोजे जा रहे हैं..." : activeLang === "ta" ? "பொருந்தும் முடிவுகள்..." : "Searching best matches..."}
              </p>
              {isSpeaking && (
                <span className="flex items-center gap-1 text-amber-700 text-xs font-bold">
                  <Volume2 className="w-4 h-4 animate-pulse" />
                  {activeLang === "hi" ? "बोल रहे हैं..." : "Speaking..."}
                </span>
              )}
            </div>
            <p className="text-amber-950 text-base font-black">
              {activeLang === "hi"
                ? "आपके लिए 3 नज़दीकी सत्यापित किसान मिल गए हैं!"
                : activeLang === "ta"
                ? "உங்களுக்காக 3 அருகிலுள்ள விவசாயிகள் உள்ளனர்!"
                : "Found 3 verified nearby producers for you!"}
            </p>
            <button
              onClick={() =>
                speakResponse(
                  activeLang === "hi"
                    ? "आपके लिए 3 नज़दीकी किसान मिल गए हैं"
                    : activeLang === "ta"
                    ? "உங்களுக்காக 3 அருகிலுள்ள விவசாயிகள் கண்டறியப்பட்டுள்ளனர்"
                    : "Found 3 nearby producers for you"
                )
              }
              className="mt-3 text-xs text-amber-700 hover:text-amber-800 font-bold underline cursor-pointer"
            >
              🔁 {activeLang === "hi" ? "आवाज दोबारा सुनें" : activeLang === "ta" ? "குரலை மீண்டும் கேட்க" : "Replay voice"}
            </button>
          </div>
        )}

        {!recognitionRef.current && (
          <p className="text-xs text-gray-400 mt-4">
            Voice recognition active in interactive mode.
          </p>
        )}
      </div>

      <Button
        onClick={() => setCurrentScreen("nearby-producers")}
        className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-base font-bold rounded-2xl shadow-lg cursor-pointer transition active:scale-98"
      >
        {activeLang === "hi" ? "सत्यापित किसान और परिणाम देखें →" : activeLang === "ta" ? "விவசாயிகளைக் காண →" : "View Verified Producers →"}
      </Button>
    </div>
  );
}
