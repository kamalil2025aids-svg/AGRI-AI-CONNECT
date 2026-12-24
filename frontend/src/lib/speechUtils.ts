// Speech Synthesis utility with strict prioritization for Indian English (en-IN)

export function findBestVoice(langCode: string = "en-IN"): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;

  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const code = (langCode || "en-IN").toLowerCase();
  const isEnglish = code.startsWith("en");

  if (isEnglish) {
    // 1. Prioritize explicit Indian English voices
    const indianVoice = voices.find((v) => {
      const vLang = (v.lang || "").toLowerCase();
      const vName = (v.name || "").toLowerCase();
      return (
        vLang === "en-in" ||
        vLang === "en_in" ||
        vName.includes("india") ||
        vName.includes("indian") ||
        vName.includes("neerja") ||
        vName.includes("prabhat") ||
        vName.includes("heera") ||
        vName.includes("ravi") ||
        vName.includes("veena") ||
        vName.includes("kiran")
      );
    });
    if (indianVoice) return indianVoice;

    // 2. Next fallback: British / Commonwealth English (much closer cadence to Indian English than American English)
    const britishVoice = voices.find((v) => {
      const vLang = (v.lang || "").toLowerCase();
      return vLang === "en-gb" || vLang === "en_gb" || vLang.startsWith("en-gb");
    });
    if (britishVoice) return britishVoice;

    // 3. Any other non-US English voice
    const otherVoice = voices.find((v) => {
      const vLang = (v.lang || "").toLowerCase();
      return vLang.startsWith("en") && !vLang.includes("en-us") && !vLang.includes("en_us");
    });
    if (otherVoice) return otherVoice;
  } else {
    // For non-English Indian languages (ta-IN, hi-IN, te-IN, ml-IN, kn-IN)
    const langPrefix = code.split("-")[0];
    const nativeVoice = voices.find((v) => {
      const vLang = (v.lang || "").toLowerCase();
      const vName = (v.name || "").toLowerCase();
      return (
        vLang === code ||
        vLang.startsWith(langPrefix) ||
        vName.toLowerCase().includes(langPrefix)
      );
    });
    if (nativeVoice) return nativeVoice;
  }

  // 4. Exact lang match
  const exact = voices.find((v) => (v.lang || "").toLowerCase() === code);
  if (exact) return exact;

  return null;
}

export function speakIndianEnglish(
  text: string,
  onStart?: () => void,
  onEnd?: () => void
) {
  speakTextInLang(text, "en-IN", onStart, onEnd);
}

export function speakTextInLang(
  text: string,
  langCode: string,
  onStart?: () => void,
  onEnd?: () => void
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    if (onEnd) onEnd();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Always enforce Indian English if language starts with 'en'
    const targetCode = langCode.startsWith("en") ? "en-IN" : langCode;
    utterance.lang = targetCode;

    // Tune pitch & rate for clear, natural Indian cadence
    utterance.rate = 0.94;
    utterance.pitch = 1.04;

    const voice = findBestVoice(targetCode);
    if (voice) {
      utterance.voice = voice;
    }

    if (onStart) utterance.onstart = onStart;
    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn("Speech synthesis error:", err);
    if (onEnd) onEnd();
  }
}
