import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApp } from "@/contexts/AppContext";
import { getCropDetails, sanitizeCropName } from "@/lib/cropUtils";
import { getPureCropLocalName, getLocalizedCropName } from "@/lib/translations";
import {
  Send,
  Mic,
  Square,
  Phone,
  Video,
  Sparkles,
  PhoneCall,
  PhoneOff,
  CheckCheck,
  RefreshCw,
  UserCheck,
  Handshake,
  CheckCircle2,
  XCircle,
  FileText,
  QrCode,
  Download,
  Truck,
  Plus,
  Minus,
  X,
  ShieldCheck,
  Tag,
  ArrowRight,
  CreditCard,
  Printer,
  Lock,
  Building2,
  CheckCircle,
  Copy,
  BadgeCheck,
  AlertCircle,
  MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Web Speech API interfaces
interface SpeechRecognitionEvent {
  results: {
    [key: number]: {
      [key: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface SpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onend: () => void;
}

interface SpeechRecognitionConstructor {
  new(): SpeechRecognition;
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export interface DealOffer {
  id: string;
  cropName: string;
  cropEmoji: string;
  pricePerKg: number;
  quantityKg: number;
  totalAmount: number;
  deliveryOption: string;
  deliveryCost: number;
  status: "pending" | "accepted" | "countered" | "declined";
  counterPrice?: number;
  orderId?: string;
  createdAt: string;
}

export interface DigitalInvoice {
  orderId: string;
  cropName: string;
  cropEmoji: string;
  quantityKg: number;
  pricePerKg: number;
  subtotal: number;
  deliveryCost: number;
  cessAmount?: number;
  total: number;
  sellerName: string;
  sellerLocation: string;
  sellerPhone: string;
  sellerPatta?: string;
  sellerMandiCode?: string;
  buyerName: string;
  buyerFirm?: string;
  buyerGstin?: string;
  buyerMandiLicense?: string;
  buyerLocation?: string;
  createdAt: string;
  deliveryDate: string;
  hsnCode?: string;
  grade?: string;
  apmcYard?: string;
  apmcRegNo?: string;
  apmcGstin?: string;
  vehicleNo?: string;
  ewayBillNo?: string;
  deliveryPin?: string;
  isPaid?: boolean;
  paymentMethod?: string;
  transactionId?: string;
  utrNumber?: string;
  paidAt?: string;
  escrowStatus?: "pending" | "locked" | "released";
}

// Helper to convert number to words for official Indian bills
function convertAmountToWords(amount: number): string {
  const units = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  if (amount === 0) return "Zero";

  function convertChunk(num: number): string {
    let str = "";
    if (num >= 100) {
      str += units[Math.floor(num / 100)] + " Hundred ";
      num %= 100;
    }
    if (num >= 20) {
      str += tens[Math.floor(num / 10)] + " ";
      num %= 10;
    }
    if (num > 0) {
      str += units[num] + " ";
    }
    return str.trim();
  }

  const crores = Math.floor(amount / 10000000);
  amount %= 10000000;
  const lakhs = Math.floor(amount / 100000);
  amount %= 100000;
  const thousands = Math.floor(amount / 1000);
  amount %= 1000;
  const remainder = Math.floor(amount);

  let result = "";
  if (crores > 0) result += convertChunk(crores) + " Crore ";
  if (lakhs > 0) result += convertChunk(lakhs) + " Lakh ";
  if (thousands > 0) result += convertChunk(thousands) + " Thousand ";
  if (remainder > 0) result += convertChunk(remainder) + " ";

  return ("Indian Rupees " + result.trim() + " Only").replace(/\s+/g, " ");
}

interface ChatMessage {
  id?: number;
  text: string;
  sender: "buyer" | "producer";
  time: string;
  messageType?: "text" | "offer" | "invoice";
  dealOffer?: DealOffer;
  invoice?: DigitalInvoice;
}

function localizeChatMessage(text: string, language: string): string {
  if (!text) return text;
  if (language === "ta") {
    const textLower = text.toLowerCase();
    if (textLower.includes("i want 5kg beetroot tomorrow") || textLower.includes("want 5kg beetroot")) {
      return "நாளை எனக்கு 5 கிலோ பீட்ரூட் வேண்டும்";
    }
    if (text.includes("Yes, we have about 500 kg of fresh Beetroot ready right now at our farm. Harvested this morning!")) {
      return "ஆம், எங்களிடம் இப்போது பண்ணையில் புதிதாக அறுவடை செய்யப்பட்ட சுமார் 500 கிலோ பீட்ரூட் தயாராக உள்ளது. இன்று காலையே அறுவடை செய்யப்பட்டது!";
    }
    if (text.includes("Hi! 500 kg Mango Grade B ready for pickup at special discount.")) {
      return "வணக்கம்! 500 கிலோ மாம்பழம் தரம் B சிறப்பு தள்ளுபடியில் எடுத்துச் செல்ல தயாராக உள்ளது.";
    }
    if (text.includes("Vanakkam, I am looking for fresh produce from your farm.")) {
      return "வணக்கம், உங்கள் பண்ணையிலிருந்து புதிய விளைபொருட்களை வாங்க விரும்புகிறேன்.";
    }
    if (text.includes("Vanakkam! Fresh harvest is ready at our farm. How much quantity do you need?")) {
      return "வணக்கம்! எங்கள் பண்ணையில் புதிய அறுவடை தயாராக உள்ளது. உங்களுக்கு எவ்வளவு அளவு தேவை?";
    }
    const availMatch = text.match(/Yes, we have about (.*?) of fresh (.*?) ready right now at our farm\. Harvested this morning!/i);
    if (availMatch) {
      const [, qty, crop] = availMatch;
      const cropTa = getPureCropLocalName(crop, "ta");
      return `ஆம், எங்களிடம் இப்போது பண்ணையில் புதிதாக அறுவடை செய்யப்பட்ட சுமார் ${qty} ${cropTa} தயாராக உள்ளது. இன்று காலையே அறுவடை செய்யப்பட்டது!`;
    }
    const priceMatch = text.match(/Current asking price is (.*?)\. If you take 100\+ (.*?) today, I can do (.*?) as special bulk pricing\. How many (.*?) do you need\?/i);
    if (priceMatch) {
      const [, asking, unit, disc] = priceMatch;
      return `தற்போதைய விற்பனை விலை ${asking}. நீங்கள் இன்று 100+ ${unit} வாங்கினால், மொத்த விற்பனை சலுகையாக ${disc}-க்கு வழங்க முடியும். உங்களுக்கு எத்தனை ${unit} தேவை?`;
    }
    const qualMatch = text.match(/All (.*?) is Grade A farm-fresh, handpicked with zero chemical preservatives\. 100% guarantee on freshness\./i);
    if (qualMatch) {
      const cropTa = getPureCropLocalName(qualMatch[1], "ta");
      return `அனைத்து ${cropTa} தரம் A பண்ணை புத்துணர்ச்சி உடையது, எவ்வித ரசாயனமும் இன்றி அறுவடை செய்யப்பட்டது. 100% தர உத்தரவாதம் உண்டு.`;
    }
  } else if (language === "hi") {
    const textLower = text.toLowerCase();
    if (textLower.includes("i want 5kg beetroot tomorrow") || textLower.includes("want 5kg beetroot")) {
      return "मुझे कल 5 किलो चुकंदर चाहिए";
    }
    if (text.includes("Yes, we have about 500 kg of fresh Beetroot ready right now at our farm. Harvested this morning!")) {
      return "हाँ, हमारे खेत पर अभी लगभग 500 किलो ताज़ा चुकंदर पूरी तरह तैयार है। आज सुबह ही तोड़ा गया है!";
    }
    if (text.includes("Hi! 500 kg Mango Grade B ready for pickup at special discount.")) {
      return "नमस्ते! 500 किलो आम ग्रेड B विशेष छूट पर पिकअप के लिए तैयार है।";
    }
    if (text.includes("Vanakkam, I am looking for fresh produce from your farm.")) {
      return "नमस्ते, मैं आपके खेत से ताज़ा उपज खरीदना चाहता हूँ।";
    }
    if (text.includes("Vanakkam! Fresh harvest is ready at our farm. How much quantity do you need?")) {
      return "नमस्ते! हमारे खेत पर ताज़ा फसल तैयार है। आपको कितनी मात्रा चाहिए?";
    }
    const availMatch = text.match(/Yes, we have about (.*?) of fresh (.*?) ready right now at our farm\. Harvested this morning!/i);
    if (availMatch) {
      const [, qty, crop] = availMatch;
      const cropHi = getPureCropLocalName(crop, "hi");
      return `हाँ, हमारे खेत पर अभी लगभग ${qty} ताज़ा ${cropHi} पूरी तरह तैयार है। आज सुबह ही तोड़ा गया है!`;
    }
    const priceMatch = text.match(/Current asking price is (.*?)\. If you take 100\+ (.*?) today, I can do (.*?) as special bulk pricing\. How many (.*?) do you need\?/i);
    if (priceMatch) {
      const [, asking, unit, disc] = priceMatch;
      return `वर्तमान मांग मूल्य ${asking} है। यदि आप आज 100+ ${unit} लेते हैं, तो मैं विशेष थोक छूट के साथ ${disc} में दे सकता हूँ। आपको कितने ${unit} चाहिए?`;
    }
    const qualMatch = text.match(/All (.*?) is Grade A farm-fresh, handpicked with zero chemical preservatives\. 100% guarantee on freshness\./i);
    if (qualMatch) {
      const cropHi = getPureCropLocalName(qualMatch[1], "hi");
      return `सभी ${cropHi} ग्रेड A फार्म-ताज़ा है, बिना किसी रसायन के। 100% ताज़गी की गारंटी है।`;
    }
  }
  return text;
}

export function Chat() {
  const { userRole, selectedProduct, setSelectedProduct, selectedSeller, conversationId, setCurrentScreen, language, placeOrder } = useApp();
  const isTamil = language === "ta";
  const isHindi = language === "hi";

  const safeProductName = sanitizeCropName(selectedProduct?.name || "Beetroot", "Beetroot");
  const cropDetails = getCropDetails(safeProductName);
  const unit = cropDetails.unit || "kg";
  const benchmarkNumbers = cropDetails.avgPrice.match(/\d+/g)?.map(Number) || [35];
  const benchmarkRate = benchmarkNumbers[0] || 35;

  const defaultOffer = Math.max(1, Math.round(benchmarkRate * 0.90));
  const defaultCounter = Math.max(1, Math.round(benchmarkRate * 0.96));

  // Active role can default to context role or buyer, and user can switch for testing
  const [activeRole, setActiveRole] = useState<"buyer" | "producer">(
    userRole === "producer" ? "producer" : "buyer"
  );

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSellerTyping, setIsSellerTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [callModal, setCallModal] = useState<"audio" | "video" | null>(null);
  const [callDuration, setCallDuration] = useState(0);

  // Make Offer Widget State - dynamically tuned to crop benchmark
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [offerPrice, setOfferPrice] = useState<number>(defaultOffer);
  const [offerQty, setOfferQty] = useState<number>(unit === "pc" ? 500 : 100);
  const [deliveryOption, setDeliveryOption] = useState<"pickup" | "tempo">("tempo");

  // Counter-offer prompt state
  const [counterPromptOfferId, setCounterPromptOfferId] = useState<string | null>(null);
  const [counterPriceInput, setCounterPriceInput] = useState<number>(defaultCounter);

  // Synchronize defaults whenever active product or rate changes
  useEffect(() => {
    setOfferPrice(defaultOffer);
    setCounterPriceInput(defaultCounter);
    setOfferQty(unit === "pc" ? 500 : 100);
  }, [safeProductName, benchmarkRate, unit]);

  // Digital Invoice Modal
  const [activeInvoice, setActiveInvoice] = useState<DigitalInvoice | null>(null);

  // Interactive APMC Escrow Payment Gateway State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [invoiceToPay, setInvoiceToPay] = useState<DigitalInvoice | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<
    "gpay" | "phonepe" | "paytm" | "upi_custom" | "netbanking" | "kisan_card"
  >("gpay");
  const [customUpiId, setCustomUpiId] = useState("trader.ravi@okaxis");
  const [selectedBank, setSelectedBank] = useState("State Bank of India (Agri Banking)");
  const [cardNumber, setCardNumber] = useState("5044 •••• •••• 8912");
  const [cardExpiry, setCardExpiry] = useState("08/29");
  const [cardCvv, setCardCvv] = useState("842");
  const [isCopiedUTR, setIsCopiedUTR] = useState(false);

  // Payment processing stages: 0 = idle, 1 = verifying, 2 = authorizing, 3 = locking escrow, 4 = success
  const [paymentStep, setPaymentStep] = useState<number>(0);
  const [paymentStatusText, setPaymentStatusText] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const activeConvId = conversationId || selectedSeller.id || 1;

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSellerTyping]);

  // Fetch conversation messages from backend
  const fetchMessages = async () => {
    try {
      const res = await fetch(`/api/chat/conversations/${activeConvId}/messages`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const formatted: ChatMessage[] = data.map((m: any) => {
            let parsedOffer: DealOffer | undefined = undefined;
            let parsedInvoice: DigitalInvoice | undefined = undefined;

            if (m.message_type === "offer") {
              try {
                parsedOffer = JSON.parse(m.message);
              } catch (e) {
                // Fallback text
              }
            } else if (m.message_type === "invoice") {
              try {
                parsedInvoice = JSON.parse(m.message);
              } catch (e) {
                // Fallback text
              }
            }

            return {
              id: m.id,
              text: m.message_type === "offer" ? "🤝 Wholesale Deal Proposal" : m.message,
              sender: m.sender_role,
              time: m.time || "Just now",
              messageType: m.message_type || "text",
              dealOffer: parsedOffer,
              invoice: parsedInvoice,
            };
          });
          setMessages(formatted);
          setIsLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn("Backend chat fetch failed, falling back to local state:", err);
    }

    // Fallback initial messages if empty: seeded with the accepted APMC deal and Form IX invoice
    setMessages((prev) => {
      if (prev.length > 0) return prev;

      const seedPrice = Math.max(1, Math.round(benchmarkRate * 0.95));
      const seedQty = unit === "pc" ? 500 : 100;
      const seedTotal = seedPrice * seedQty;

      const seedOffer: DealOffer = {
        id: "OFFER-19170",
        cropName: `${safeProductName} (Grade A)`,
        cropEmoji: cropDetails.emoji || "🌱",
        pricePerKg: seedPrice,
        quantityKg: seedQty,
        totalAmount: seedTotal,
        deliveryOption: "Mini-Truck Doorstep Delivery",
        deliveryCost: 0,
        status: "pending",
        orderId: "AGRI-TN-19170",
        createdAt: "10:32 AM",
      };

      return [
        {
          text: `Vanakkam / Namaste! I'm interested in buying fresh ${safeProductName} ${cropDetails.emoji} from your farm in ${selectedSeller.location}.`,
          sender: "buyer",
          time: "10:30 AM",
          messageType: "text",
        },
        {
          text: `Vanakkam / Namaste! Yes, fresh ${safeProductName} is harvested and ready for dispatch. Regulated APMC benchmark is ₹${benchmarkRate}/${unit}. How much quantity do you need?`,
          sender: "producer",
          time: "10:31 AM",
          messageType: "text",
        },
        {
          text: JSON.stringify(seedOffer),
          sender: "buyer",
          time: "10:32 AM",
          messageType: "offer",
          dealOffer: seedOffer,
        },
      ];
    });
    setIsLoading(false);
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3500);
    return () => clearInterval(interval);
  }, [activeConvId, selectedProduct.name, selectedSeller.name]);

  // Speech Recognition setup
  useEffect(() => {
    const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognitionCtor) {
      recognitionRef.current = new SpeechRecognitionCtor();
      recognitionRef.current.lang = "en-IN";
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
        const text = event.results[0][0].transcript;
        setInput((prev) => (prev ? `${prev} ${text}` : text));
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  // Call timer simulation
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (callModal) {
      timer = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(timer);
  }, [callModal]);

  const handleMicClick = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error) {
        console.error("Failed to start speech recognition:", error);
        simulateVoiceInput();
      }
    } else {
      simulateVoiceInput();
    }
  };

  const simulateVoiceInput = () => {
    setIsListening(true);
    setTimeout(() => {
      setIsListening(false);
      setInput(`Is ${safeProductName} available for ₹${Math.max(1, Math.round(benchmarkRate * 0.9))}/${unit}?`);
    }, 1800);
  };

  // Helper to persist message to backend
  const postMessageToBackend = async (
    text: string,
    role: "buyer" | "producer",
    type: "text" | "offer" | "invoice" = "text"
  ) => {
    try {
      await fetch(`/api/chat/conversations/${activeConvId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          sender_role: role,
          message_type: type,
          product_name: selectedProduct.name,
          seller_name: selectedSeller.name,
          price: selectedSeller.price,
          language: language || "en",
        }),
      });
    } catch (err) {
      console.warn("Backend save failed:", err);
    }
  };

  // Send regular text message
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const newMsg: ChatMessage = {
      text,
      sender: activeRole,
      time: timeStr,
      messageType: "text",
    };

    setMessages((prev) => [...prev, newMsg]);
    setInput("");

    await postMessageToBackend(text, activeRole, "text");

    // If sent as buyer, connect with seller and trigger seller response
    if (activeRole === "buyer") {
      setIsSellerTyping(true);

      setTimeout(async () => {
        try {
          const res = await fetch(`/api/chat/conversations/${activeConvId}/seller-reply`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: text,
              product_name: selectedProduct.name,
              seller_name: selectedSeller.name,
              price: selectedSeller.price,
            }),
          });

          if (res.ok) {
            const data = await res.json();
            if (data?.message) {
              setMessages((prev) => [
                ...prev,
                {
                  id: data.message.id,
                  text: data.message.message,
                  sender: "producer",
                  time: data.message.time || new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                  messageType: "text",
                },
              ]);
              setIsSellerTyping(false);
              return;
            }
          }
        } catch (e) {
          console.warn("Seller reply fetch error:", e);
        }

        // Local fallback seller response
        let sellerReply = `Understood! Fresh ${safeProductName} is ready for pickup or delivery from our ${selectedSeller.location} farm.`;
        const tLower = text.toLowerCase();
        const discRate = Math.max(1, Math.round(benchmarkRate * 0.92));
        if (tLower.includes("price") || tLower.includes("cost") || tLower.includes("discount") || tLower.includes("rate") || tLower.includes("reduce") || tLower.includes("offer") || tLower.includes("counter")) {
          sellerReply = `Current rate is ₹${benchmarkRate}/${unit}. For bulk orders over 100 ${unit}, I can offer a discount at ₹${discRate}/${unit}! How much quantity do you require?`;
        } else if (tLower.includes("avail") || tLower.includes("stock") || tLower.includes("kg") || tLower.includes("quantity")) {
          sellerReply = `Yes, 500 ${unit} of Grade A ${safeProductName} is harvested and packaged in crates ready today.`;
        } else if (tLower.includes("delivery") || tLower.includes("transport") || tLower.includes("shipping")) {
          sellerReply = `We can arrange mini-tempo delivery to your doorstep for ₹1/${unit} transport cost, or you can pick it up directly from our farm.`;
        } else if (tLower.includes("fresh") || tLower.includes("quality") || tLower.includes("photo")) {
          sellerReply = `100% farm-fresh with zero cold storage delay! You can inspect the crop quality before final payment.`;
        }

        setMessages((prev) => [
          ...prev,
          {
            text: sellerReply,
            sender: "producer",
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            messageType: "text",
          },
        ]);
        setIsSellerTyping(false);
      }, 1200);
    }
  };

  // Create & Send Deal Offer
  const handleSendCustomOffer = async () => {
    const deliveryCost = deliveryOption === "tempo" ? Math.round(offerQty * 1) : 0;
    const subtotal = offerPrice * offerQty;
    const total = subtotal + deliveryCost;
    const offerId = `OFFER-${Date.now().toString().slice(-6)}`;

    const dealOffer: DealOffer = {
      id: offerId,
      cropName: safeProductName,
      cropEmoji: cropDetails.emoji || "🌱",
      pricePerKg: offerPrice,
      quantityKg: offerQty,
      totalAmount: total,
      deliveryOption: deliveryOption === "tempo" ? "Mini-Truck Local Delivery" : "Farm Gate Direct Pickup",
      deliveryCost,
      status: "pending",
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const offerMsg: ChatMessage = {
      text: JSON.stringify(dealOffer),
      sender: "buyer",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      messageType: "offer",
      dealOffer,
    };

    setMessages((prev) => [...prev, offerMsg]);
    setIsOfferModalOpen(false);

    await postMessageToBackend(JSON.stringify(dealOffer), "buyer", "offer");

    // Automated Seller Review
    setIsSellerTyping(true);
    setTimeout(async () => {
      setIsSellerTyping(false);

      const minAccept = Math.max(1, Math.round(benchmarkRate * 0.88));
      if (offerPrice >= minAccept) {
        // Seller Accepts!
        handleAcceptOffer(offerId, dealOffer);
      } else {
        // Seller Counters!
        const counterProposal = Math.max(1, Math.round(benchmarkRate * 0.95));
        handleCounterOffer(offerId, counterProposal, dealOffer);
      }
    }, 1800);
  };

  // Accept Offer Handler
  const handleAcceptOffer = async (offerId: string, offerToAccept?: DealOffer) => {
    const orderId = `AGRI-TN-${Math.floor(10000 + Math.random() * 90000)}`;

    let targetOffer = offerToAccept;
    if (!targetOffer) {
      const match = messages.find((m) => m.dealOffer?.id === offerId);
      targetOffer = match?.dealOffer;
    }

    if (!targetOffer) return;

    const acceptedOffer: DealOffer = {
      ...targetOffer,
      status: "accepted",
      orderId,
    };

    // Determine HSN code dynamically based on crop
    const hsnMap: Record<string, string> = {
      banana: "0803 90 10",
      tomato: "0702 00 00",
      potato: "0701 90 00",
      onion: "0703 10 10",
      carrot: "0706 10 00",
      coconut: "0801 19 10",
      jasmine: "0603 11 00",
    };
    const cropKey = targetOffer.cropName.toLowerCase();
    let detectedHsn = "0803 90 10";
    for (const [key, code] of Object.entries(hsnMap)) {
      if (cropKey.includes(key)) {
        detectedHsn = code;
        break;
      }
    }

    // Generate Statutory Form IX Mandi Invoice Data
    const invoice: DigitalInvoice = {
      orderId,
      cropName: targetOffer.cropName,
      cropEmoji: targetOffer.cropEmoji,
      quantityKg: targetOffer.quantityKg,
      pricePerKg: targetOffer.pricePerKg,
      subtotal: targetOffer.pricePerKg * targetOffer.quantityKg,
      deliveryCost: targetOffer.deliveryCost,
      cessAmount: 0,
      total: targetOffer.totalAmount,
      sellerName: selectedSeller.name,
      sellerLocation: selectedSeller.location,
      sellerPhone: selectedSeller.phone || "+91 98765 43210",
      sellerPatta: "PATTA-TN-CBE-4819",
      sellerMandiCode: "TN-CBE-FRM-1092",
      buyerName: "Ravi Kumar (Wholesale Trader)",
      buyerFirm: "Ravi Kumar Wholesale Traders & Co.",
      buyerGstin: "33AABCR5521M1Z8",
      buyerMandiLicense: "TN-CBE-TRD-4412",
      buyerLocation: "Shop #14, Wholesale Block, APMC Yard, Coimbatore - 641005",
      createdAt: new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      deliveryDate: "Today (Estimated 4:30 PM - 6:00 PM)",
      hsnCode: detectedHsn,
      grade: "Grade A (98.7% AI Confidence)",
      apmcYard: "Coimbatore Regulated Market Yard, Singanallur",
      apmcRegNo: "TN-APMC-CBE-2026/8941",
      apmcGstin: "33AAACA0000A1Z5",
      vehicleNo: "TN-38-BK-4091 (Mini-Truck)",
      ewayBillNo: `EWB-TN-${Math.floor(1000000 + Math.random() * 9000000)}`,
      deliveryPin: `${Math.floor(1000 + Math.random() * 9000)}`,
      isPaid: false,
      escrowStatus: "pending",
    };

    // Update Offer in messages
    setMessages((prev) =>
      prev.map((m) => {
        if (m.dealOffer?.id === offerId) {
          return {
            ...m,
            dealOffer: acceptedOffer,
          };
        }
        return m;
      })
    );

    // Add Seller confirmation message + Invoice message
    const confirmMsg: ChatMessage = {
      text: `Deal Accepted! 🎉 I'm pleased to confirm ${targetOffer.quantityKg} ${unit} of ${targetOffer.cropName} at ₹${targetOffer.pricePerKg}/${unit} (Total Deal Value: ₹${targetOffer.totalAmount.toLocaleString()}). Your statutory Form IX Mandi Tax Invoice and delivery QR receipt are generated below.`,
      sender: "producer",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      messageType: "text",
    };

    const invoiceMsg: ChatMessage = {
      text: JSON.stringify(invoice),
      sender: "producer",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      messageType: "invoice",
      invoice,
    };

    setMessages((prev) => [...prev, confirmMsg, invoiceMsg]);

    await postMessageToBackend(confirmMsg.text, "producer", "text");
    await postMessageToBackend(JSON.stringify(invoice), "producer", "invoice");
  };

  // Payment Gateway Open Handler
  const handleOpenPayment = (inv: DigitalInvoice) => {
    setInvoiceToPay(inv);
    setPaymentStep(0);
    setIsPaymentModalOpen(true);
  };

  // Payment Gateway Execution Simulation Handler
  const handleExecutePayment = () => {
    if (!invoiceToPay) return;
    setPaymentStep(1);
    setPaymentStatusText("1/3: Connecting to Bank Payment Gateway & NPCI...");

    setTimeout(() => {
      setPaymentStep(2);
      setPaymentStatusText("2/3: Authorizing Escrow Mandate via RBI Nodal Switch...");

      setTimeout(() => {
        setPaymentStep(3);
        setPaymentStatusText(
          `3/3: Locking ₹${invoiceToPay.total.toLocaleString()} into AgriAI APMC Escrow Vault...`
        );

        setTimeout(() => {
          const utrNumber = `42${Math.floor(1000000000 + Math.random() * 9000000000)}`;
          const transactionId = `TXN-AGRI-TN-${Math.floor(100000 + Math.random() * 900000)}`;
          const paidAt = new Date().toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          });

          const methodLabel =
            paymentMethod === "gpay"
              ? "Google Pay (UPI)"
              : paymentMethod === "phonepe"
                ? "PhonePe (UPI)"
                : paymentMethod === "paytm"
                  ? "Paytm (UPI)"
                  : paymentMethod === "upi_custom"
                    ? `UPI (${customUpiId})`
                    : paymentMethod === "netbanking"
                      ? `Net Banking (${selectedBank})`
                      : "Kisan Credit Card (RuPay)";

          const updatedInvoice: DigitalInvoice = {
            ...invoiceToPay,
            isPaid: true,
            paymentMethod: methodLabel,
            utrNumber,
            transactionId,
            paidAt,
            escrowStatus: "locked",
          };

          // Update active invoice if open
          setActiveInvoice(updatedInvoice);
          setInvoiceToPay(updatedInvoice);

          // Update invoice in messages list
          setMessages((prev) =>
            prev.map((m) => {
              if (m.invoice?.orderId === invoiceToPay.orderId) {
                return {
                  ...m,
                  text: JSON.stringify(updatedInvoice),
                  invoice: updatedInvoice,
                };
              }
              return m;
            })
          );

          // Post Chat confirmation events
          const buyerPaymentNotice: ChatMessage = {
            text: `✅ Payment of ₹${invoiceToPay.total.toLocaleString()} confirmed via ${methodLabel}!\n• Bank UTR: ${utrNumber}\n• Txn ID: ${transactionId}\n• Status: SECURED IN RBI ESCROW\n• Delivery PIN: ${invoiceToPay.deliveryPin || "8941"}\nFunds held safely in AgriAI Nodal Account. Farmer notified for dispatch.`,
            sender: "buyer",
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            messageType: "text",
          };

          const sellerAckNotice: ChatMessage = {
            text: `Vanakkam! Escrow deposit received & verified by APMC nodal bank (UTR: ${utrNumber}). 🚚 Crate packing complete. Mini-truck (TN-38-BK-4091) dispatched to wholesale center. Delivery PIN: ${invoiceToPay.deliveryPin || "8941"}.`,
            sender: "producer",
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            messageType: "text",
          };

          setMessages((prev) => [...prev, buyerPaymentNotice, sellerAckNotice]);
          postMessageToBackend(buyerPaymentNotice.text, "buyer", "text");
          postMessageToBackend(sellerAckNotice.text, "producer", "text");

          // Sync with real-time inventory deduction
          placeOrder({
            product_name: invoiceToPay.cropName || safeProductName,
            quantity: invoiceToPay.quantityKg,
            buyer_name: invoiceToPay.buyerName || "Buyer A",
            seller_name: invoiceToPay.sellerName || selectedSeller.name,
            price_per_unit: invoiceToPay.pricePerKg,
          });

          setPaymentStep(4);
        }, 1100);
      }, 1100);
    }, 1000);
  };

  const handleCopyUTR = (text: string) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
    }
    setIsCopiedUTR(true);
    setTimeout(() => setIsCopiedUTR(false), 2000);
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  // Counter Offer Handler
  const handleCounterOffer = async (
    offerId: string,
    counterPrice: number,
    existingOffer?: DealOffer
  ) => {
    let targetOffer = existingOffer;
    if (!targetOffer) {
      const match = messages.find((m) => m.dealOffer?.id === offerId);
      targetOffer = match?.dealOffer;
    }
    if (!targetOffer) return;

    const newSubtotal = counterPrice * targetOffer.quantityKg;
    const newTotal = newSubtotal + targetOffer.deliveryCost;

    const counteredOffer: DealOffer = {
      ...targetOffer,
      status: "countered",
      counterPrice,
      pricePerKg: counterPrice,
      totalAmount: newTotal,
    };

    setMessages((prev) =>
      prev.map((m) => {
        if (m.dealOffer?.id === offerId) {
          return {
            ...m,
            dealOffer: counteredOffer,
          };
        }
        return m;
      })
    );

    const counterMsg: ChatMessage = {
      text: `I reviewed your offer. ₹${targetOffer.pricePerKg}/${unit} is slightly below our harvest packaging cost. My best counter-offer is ₹${counterPrice}/${unit} for ${targetOffer.quantityKg} ${unit} (Total: ₹${newTotal.toLocaleString()}). Does this work for you?`,
      sender: "producer",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      messageType: "text",
    };

    setMessages((prev) => [...prev, counterMsg]);
    setCounterPromptOfferId(null);

    await postMessageToBackend(counterMsg.text, "producer", "text");

    // Realistic Buyer Counter-Acceptance Simulation
    setTimeout(async () => {
      const buyerAcceptMsg: ChatMessage = {
        text: `Counter-offer of ₹${counterPrice}/${unit} accepted! 🎉 Updating purchase order to ₹${newTotal.toLocaleString()} for direct pickup from your farm. Generating statutory invoice.`,
        sender: "buyer",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        messageType: "text",
      };

      const finalAcceptedOffer: DealOffer = {
        ...counteredOffer,
        status: "accepted",
      };

      const invoice: DigitalInvoice = {
        orderId: `AGRI-TN-${Math.floor(10000 + Math.random() * 90000)}`,
        cropName: targetOffer.cropName,
        cropEmoji: targetOffer.cropEmoji,
        quantityKg: targetOffer.quantityKg,
        pricePerKg: counterPrice,
        subtotal: newTotal,
        deliveryCost: targetOffer.deliveryCost,
        cessAmount: 0,
        total: newTotal + targetOffer.deliveryCost,
        sellerName: selectedSeller.name,
        sellerLocation: selectedSeller.location,
        sellerPhone: selectedSeller.phone || "+91 98765 43210",
        sellerPatta: "PATTA-TN-CBE-4819",
        sellerMandiCode: "TN-CBE-FRM-1092",
        buyerName: "Ravi Kumar (Wholesale Trader)",
        buyerFirm: "Ravi Kumar Wholesale Traders & Co.",
        buyerGstin: "33AABCR5521M1Z8",
        buyerMandiLicense: "TN-CBE-TRD-4412",
        buyerLocation: "Shop #14, Wholesale Block, APMC Yard, Coimbatore - 641005",
        createdAt: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        deliveryDate: "Today (Estimated 4:30 PM - 6:00 PM)",
        hsnCode: "0803 90 10",
        grade: "Grade A (98.7% AI Confidence)",
        apmcYard: "Coimbatore Regulated Market Yard, Singanallur",
        apmcRegNo: "TN-APMC-CBE-2026/8941",
        apmcGstin: "33AAACA0000A1Z5",
        vehicleNo: "TN-38-BK-4091 (Mini-Truck)",
        ewayBillNo: `EWB-TN-${Math.floor(1000000 + Math.random() * 9000000)}`,
        deliveryPin: `${Math.floor(1000 + Math.random() * 9000)}`,
        isPaid: false,
        escrowStatus: "pending",
      };

      const invoiceMsg: ChatMessage = {
        text: JSON.stringify(invoice),
        sender: "producer",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        messageType: "invoice",
        invoice,
      };

      setMessages((prev) =>
        prev
          .map((m) => (m.dealOffer?.id === offerId ? { ...m, dealOffer: finalAcceptedOffer } : m))
          .concat([buyerAcceptMsg, invoiceMsg])
      );

      await postMessageToBackend(buyerAcceptMsg.text, "buyer", "text");
      await postMessageToBackend(JSON.stringify(invoice), "producer", "invoice");
    }, 1400);
  };

  // Decline Offer Handler
  const handleDeclineOffer = async (offerId: string) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.dealOffer?.id === offerId) {
          return {
            ...m,
            dealOffer: {
              ...m.dealOffer,
              status: "declined",
            },
          };
        }
        return m;
      })
    );

    const declineMsg: ChatMessage = {
      text: `Offer declined. Unfortunately we cannot supply at this rate today due to high wholesale demand. Please feel free to propose another rate.`,
      sender: "producer",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      messageType: "text",
    };

    setMessages((prev) => [...prev, declineMsg]);
    await postMessageToBackend(declineMsg.text, "producer", "text");
  };

  const quickPrompts = [
    `Can you reduce price to ₹${Math.max(1, Math.round(benchmarkRate * 0.92))}/${unit} for ${safeProductName}?`,
    `Do you have 100 ${unit} available for delivery today?`,
    `Can you arrange transport to Coimbatore?`,
    `Is the ${safeProductName} Grade A fresh harvest?`,
  ];

  return (
    <div className="max-w-2xl mx-auto pb-6">
      {/* Role Switcher Banner */}
      <div className="bg-white rounded-xl shadow-xs border border-green-200 p-2.5 mb-3 flex items-center justify-between text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-700">Chatting as:</span>
          <span
            className={cn(
              "px-2.5 py-1 rounded-full font-bold transition-all",
              activeRole === "buyer"
                ? "bg-green-100 text-green-800 border border-green-300"
                : "bg-amber-100 text-amber-800 border border-amber-300"
            )}
          >
            {activeRole === "buyer" ? "🛒 Buyer (You)" : `👨‍🌾 Seller (${selectedSeller.name})`}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setActiveRole((r) => (r === "buyer" ? "producer" : "buyer"))}
          className="flex items-center gap-1.5 px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg transition-colors font-medium cursor-pointer"
        >
          <UserCheck className="w-3.5 h-3.5 text-green-600" />
          Switch to {activeRole === "buyer" ? `Seller (${selectedSeller.name})` : "Buyer"}
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-green-100">
        {/* Chat Header Connected to Seller */}
        <div className="bg-gradient-to-r from-green-700 to-green-800 p-4 text-white shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-13 h-13 bg-white/20 rounded-full flex items-center justify-center text-3xl shadow-inner border border-white/30">
                  {selectedSeller.avatar}
                </div>
                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-400 border-2 border-white rounded-full"></span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-white font-bold text-lg leading-tight">
                    {selectedSeller.name}
                  </h2>
                  <span className="bg-green-500/80 text-white text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider">
                    Verified Seller
                  </span>
                </div>
                <p className="text-green-200 text-xs mt-0.5">
                  📍 {selectedSeller.location} · <span className="text-emerald-300 font-semibold">● Online now</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsOfferModalOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <Handshake className="w-4 h-4" />
                Make Offer
              </button>
              <button
                type="button"
                onClick={() => setCallModal("audio")}
                title={`Call ${selectedSeller.name}`}
                className="p-2.5 bg-white/10 hover:bg-white/20 active:scale-95 rounded-full transition-all text-white border border-white/20 shadow-xs cursor-pointer"
              >
                <Phone className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCallModal("video")}
                title={`Video Call ${selectedSeller.name}`}
                className="p-2.5 bg-white/10 hover:bg-white/20 active:scale-95 rounded-full transition-all text-white border border-white/20 shadow-xs cursor-pointer"
              >
                <Video className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={fetchMessages}
                title="Sync messages"
                className="p-2.5 bg-white/10 hover:bg-white/20 active:scale-95 rounded-full transition-all text-white border border-white/20 shadow-xs cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Product Inquiry Context Bar */}
          <div className="mt-3 bg-green-900/40 rounded-xl px-3 py-2 flex items-center justify-between text-xs border border-green-500/30">
            <div className="flex items-center gap-2">
              <span className="text-base">{cropDetails.emoji || selectedProduct.emoji}</span>
              <span className="font-semibold text-white">Inquiry: {safeProductName}</span>
              <span className="text-green-300">· Ask Rate: {selectedSeller.price || `₹${benchmarkRate}/${unit}`}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedProduct({
                    name: safeProductName,
                    emoji: cropDetails.emoji,
                    quantity: offerQty,
                    expectedPrice: benchmarkRate,
                    unit,
                    location: "Tamil Nadu"
                  });
                  setCurrentScreen("demand-map");
                }}
                className="text-[11px] bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-xs"
                title="View Regional Mandi Heatmap & Spot Prices"
              >
                <MapPin className="w-3 h-3" />
                <span>Demand Map</span>
              </button>
              <button
                type="button"
                onClick={() => setIsOfferModalOpen(true)}
                className="text-[11px] bg-amber-400 text-emerald-950 hover:bg-amber-300 font-bold px-2.5 py-1 rounded-lg transition-colors sm:hidden"
              >
                🤝 Offer
              </button>
            </div>
          </div>
        </div>

        {/* Message Thread */}
        <div className="h-[420px] overflow-y-auto p-4 bg-gray-50/80 space-y-3.5">
          {isLoading ? (
            <div className="h-full flex items-center justify-center text-gray-400 text-sm gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-green-600" />
              Connecting to seller...
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400">
              <p className="text-sm">No messages yet.</p>
              <p className="text-xs mt-1">Start chatting with {selectedSeller.name} below!</p>
            </div>
          ) : (
            messages.map((message, index) => {
              const isMine = message.sender === activeRole;
              const isProducer = message.sender === "producer";

              // 1. Render Deal Offer Card
              if (message.messageType === "offer" && message.dealOffer) {
                const offer = message.dealOffer;
                const isOfferPending = offer.status === "pending";
                const isOfferAccepted = offer.status === "accepted";
                const isOfferCountered = offer.status === "countered";
                const isOfferDeclined = offer.status === "declined";

                return (
                  <div key={message.id || index} className="w-full my-2">
                    <div className="max-w-md mx-auto bg-gradient-to-b from-amber-50 to-orange-50/40 rounded-2xl p-4 border-2 border-amber-300 shadow-md">
                      <div className="flex items-center justify-between pb-3 border-b border-amber-200">
                        <div className="flex items-center gap-2">
                          <span className="p-1.5 bg-amber-400 text-emerald-950 rounded-lg text-lg">
                            🤝
                          </span>
                          <div>
                            <h4 className="font-black text-gray-950 text-sm">
                              Wholesale Deal Offer
                            </h4>
                            <p className="text-[11px] text-gray-500">
                              By {message.sender === "buyer" ? "Buyer" : selectedSeller.name} · {offer.createdAt}
                            </p>
                          </div>
                        </div>

                        <span
                          className={cn(
                            "text-[10px] uppercase font-black px-2.5 py-0.5 rounded-full tracking-wider border",
                            isOfferPending && "bg-amber-100 text-amber-800 border-amber-300 animate-pulse",
                            isOfferAccepted && "bg-emerald-100 text-emerald-800 border-emerald-300",
                            isOfferCountered && "bg-blue-100 text-blue-800 border-blue-300",
                            isOfferDeclined && "bg-rose-100 text-rose-800 border-rose-300"
                          )}
                        >
                          {isOfferPending
                            ? "⏳ Pending Seller"
                            : isOfferAccepted
                              ? "✅ Deal Accepted"
                              : isOfferCountered
                                ? `🔄 Countered (₹${offer.counterPrice}/${unit})`
                                : "❌ Declined"}
                        </span>
                      </div>

                      {/* Offer Details */}
                      <div className="py-3 space-y-2 text-xs">
                        <div className="flex items-center justify-between font-bold text-gray-900 text-sm">
                          <span>
                            {offer.cropEmoji} {offer.cropName} ({offer.quantityKg} {unit})
                          </span>
                          <span className="text-emerald-700 font-extrabold text-base">
                            ₹{offer.pricePerKg}/{unit}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                          <div className="bg-white/80 p-2 rounded-xl border border-amber-200/80">
                            <span className="text-gray-500">Produce Subtotal:</span>
                            <p className="font-bold text-gray-900 mt-0.5">
                              ₹{(offer.pricePerKg * offer.quantityKg).toLocaleString()}
                            </p>
                          </div>
                          <div className="bg-white/80 p-2 rounded-xl border border-amber-200/80">
                            <span className="text-gray-500">Delivery ({offer.deliveryOption}):</span>
                            <p className="font-bold text-gray-900 mt-0.5">
                              {offer.deliveryCost > 0 ? `+₹${offer.deliveryCost}` : "Free Pickup"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-2.5 bg-amber-400/20 rounded-xl border border-amber-300/80 font-bold">
                          <span className="text-gray-800">Total Deal Value:</span>
                          <span className="text-lg text-emerald-800 font-black">
                            ₹{offer.totalAmount.toLocaleString()}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProduct({
                              name: offer.cropName.replace(/\(.*?\)/g, "").trim(),
                              emoji: offer.cropEmoji || cropDetails.emoji,
                              quantity: offer.quantityKg,
                              expectedPrice: offer.pricePerKg,
                              unit,
                              location: "Tamil Nadu",
                            });
                            setCurrentScreen("demand-map");
                          }}
                          className="w-full mt-2 py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                          <span>View Regional Mandi Demand Map for {offer.cropName}</span>
                        </button>
                      </div>

                      {/* Seller Action Controls */}
                      {isOfferPending && (
                        <div className="pt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleAcceptOffer(offer.id, offer)}
                            className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Accept Deal
                          </button>
                          <button
                            type="button"
                            onClick={() => setCounterPromptOfferId(offer.id)}
                            className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" /> Counter-Offer
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeclineOffer(offer.id)}
                            className="p-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl text-xs font-bold transition-all"
                            title="Decline"
                          >
                            <XCircle className="w-4 h-4 text-rose-600" />
                          </button>
                        </div>
                      )}

                      {/* Counter Proposal Prompt Box */}
                      {counterPromptOfferId === offer.id && (
                        <div className="mt-3 p-3 bg-white rounded-xl border border-blue-300 text-xs space-y-2">
                          <p className="font-bold text-gray-800">Propose Counter Price:</p>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-600">₹</span>
                            <Input
                              type="number"
                              value={counterPriceInput}
                              onChange={(e) => setCounterPriceInput(Number(e.target.value))}
                              className="h-8 text-xs font-bold w-24"
                            />
                            <span className="text-gray-500">/{unit}</span>
                            <button
                              type="button"
                              onClick={() => handleCounterOffer(offer.id, counterPriceInput, offer)}
                              className="ml-auto px-3 py-1.5 bg-blue-600 text-white font-bold rounded-lg"
                            >
                              Send Counter
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Accepted view actions */}
                      {isOfferAccepted && offer.orderId && (
                        <div className="pt-2">
                          {(() => {
                            const invoiceMatch = messages.find(
                              (m) => m.invoice?.orderId === offer.orderId
                            )?.invoice;
                            const isPaid = invoiceMatch?.isPaid;

                            return (
                              <div className="space-y-1.5">
                                {invoiceMatch && !isPaid ? (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenPayment(invoiceMatch)}
                                    className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-500 hover:to-green-600 text-white rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 shadow-md active:scale-98 cursor-pointer"
                                  >
                                    <CreditCard className="w-4 h-4" /> Pay ₹{offer.totalAmount.toLocaleString()} via Secure Escrow
                                  </button>
                                ) : null}

                                <button
                                  type="button"
                                  onClick={() => {
                                    if (invoiceMatch) setActiveInvoice(invoiceMatch);
                                  }}
                                  className="w-full py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                                >
                                  <FileText className="w-3.5 h-3.5" />
                                  {isPaid ? "✓ View Paid Form IX Mandi Tax Bill" : "View Statutory Mandi Trade Bill & QR"}
                                </button>
                              </div>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              // 2. Render Digital Invoice & Farm Receipt Card
              if (message.messageType === "invoice" && message.invoice) {
                const inv = message.invoice;
                return (
                  <div key={message.id || index} className="w-full my-2">
                    <div className="max-w-md mx-auto bg-gradient-to-r from-emerald-900 to-green-950 text-white rounded-2xl p-4 shadow-lg border border-emerald-500/40">
                      <div className="flex items-center justify-between pb-2 border-b border-white/20">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/30 flex items-center justify-center text-lg">
                            🏛️
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-white">Statutory Mandi Bill (Form IX)</h4>
                            <p className="text-[10px] text-emerald-300">Order ID: {inv.orderId}</p>
                          </div>
                        </div>
                        {inv.isPaid ? (
                          <span className="bg-emerald-400 text-emerald-950 font-black text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                            <CheckCircle2 className="w-3 h-3 text-emerald-950" /> PAID & ESCROW LOCKED
                          </span>
                        ) : (
                          <span className="bg-amber-400 text-amber-950 font-black text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                            <Lock className="w-3 h-3 text-amber-950" /> PAYMENT PENDING
                          </span>
                        )}
                      </div>

                      <div className="py-3 space-y-1.5 text-xs text-emerald-100">
                        <div className="flex justify-between">
                          <span>Commodity:</span>
                          <span className="font-bold text-white">
                            {inv.cropEmoji} {inv.quantityKg} kg {inv.cropName} ({inv.grade || "Grade A"})
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Agreed Rate:</span>
                          <span className="font-bold text-white">₹{inv.pricePerKg}/kg</span>
                        </div>
                        <div className="flex justify-between">
                          <span>HSN Code / APMC Reg:</span>
                          <span className="font-mono text-emerald-200 text-[11px]">{inv.hsnCode || "0803 90 10"} · {inv.apmcRegNo || "CBE-8941"}</span>
                        </div>
                        <div className="flex justify-between items-center pt-1 border-t border-white/10">
                          <span className="font-semibold">Total Payable:</span>
                          <span className="font-black text-amber-300 text-base font-mono">
                            ₹{inv.total.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* If Paid, show UTR details strip */}
                      {inv.isPaid && (
                        <div className="p-2.5 bg-emerald-950/70 rounded-xl border border-emerald-500/40 text-[11px] space-y-1 font-mono mb-2">
                          <div className="flex justify-between">
                            <span className="text-emerald-300">Bank UTR:</span>
                            <span className="font-black text-white">{inv.utrNumber}</span>
                          </div>
                          <div className="flex justify-between text-[10px]">
                            <span className="text-emerald-400">Method:</span>
                            <span className="text-emerald-200">{inv.paymentMethod}</span>
                          </div>
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="space-y-1.5 pt-1">
                        {!inv.isPaid ? (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenPayment(inv)}
                              className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer"
                            >
                              <CreditCard className="w-4 h-4" /> Pay ₹{inv.total.toLocaleString()} via Escrow
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveInvoice(inv)}
                              className="px-3 py-2.5 bg-white/15 hover:bg-white/25 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer"
                            >
                              <FileText className="w-4 h-4" /> View Bill
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setActiveInvoice(inv)}
                              className="flex-1 py-2.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
                            >
                              <FileText className="w-4 h-4" /> Open Official Form IX Tax Bill
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveInvoice(inv);
                                setTimeout(() => window.print(), 350);
                              }}
                              className="px-3 py-2.5 bg-white/15 hover:bg-white/25 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer"
                              title="Print / Save PDF"
                            >
                              <Printer className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              // 3. Render Standard Chat Message Bubble
              return (
                <div
                  key={message.id || index}
                  className={cn("flex items-end gap-2", isMine ? "justify-end" : "justify-start")}
                >
                  {!isMine && (
                    <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center text-sm shadow-xs shrink-0">
                      {isProducer ? selectedSeller.avatar : "🧑‍💼"}
                    </div>
                  )}

                  <div
                    className={cn(
                      "max-w-[76%] rounded-2xl px-4 py-2.5 shadow-xs transition-all",
                      isMine
                        ? "bg-green-600 text-white rounded-br-xs"
                        : "bg-white text-gray-800 border border-gray-200/70 rounded-bl-xs"
                    )}
                  >
                    {!isMine && (
                      <p className="text-[10px] font-bold text-green-700 uppercase tracking-wider mb-0.5">
                        {isProducer ? selectedSeller.name : (isTamil ? "வாங்குபவர்" : isHindi ? "खरीदार" : "Buyer")}
                      </p>
                    )}
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{localizeChatMessage(message.text, language)}</p>
                    <div
                      className={cn(
                        "flex items-center justify-end gap-1 text-[10px] mt-1",
                        isMine ? "text-green-200" : "text-gray-400"
                      )}
                    >
                      <span>{message.time}</span>
                      {isMine && <CheckCheck className="w-3.5 h-3.5 text-green-200" />}
                    </div>
                  </div>

                  {isMine && (
                    <div className="w-7 h-7 rounded-full bg-green-600 text-white flex items-center justify-center text-xs shadow-xs shrink-0">
                      {activeRole === "buyer" ? "🛒" : selectedSeller.avatar}
                    </div>
                  )}
                </div>
              );
            })
          )}

          {/* Typing Indicator */}
          {isSellerTyping && (
            <div className="flex items-end gap-2">
              <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center text-sm">
                {selectedSeller.avatar}
              </div>
              <div className="bg-white border border-gray-200 text-gray-600 rounded-2xl rounded-bl-xs px-4 py-2 text-xs flex items-center gap-2 shadow-xs">
                <span className="font-semibold text-green-800">{selectedSeller.name} is typing</span>
                <span className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-green-600 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-green-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-green-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Action Chips for Buyer */}
        {activeRole === "buyer" && (
          <div className="px-4 py-2 bg-gray-50 border-t border-gray-100 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 min-w-max">
              <button
                type="button"
                onClick={() => setIsOfferModalOpen(true)}
                className="text-xs bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold rounded-full px-3 py-1 flex items-center gap-1 transition-all shadow-xs cursor-pointer"
              >
                <Handshake className="w-3 h-3" /> Make Custom Offer
              </button>
              {quickPrompts.map((prompt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSendMessage(prompt)}
                  className="text-xs bg-white hover:bg-green-50 text-gray-700 hover:text-green-800 border border-gray-200 hover:border-green-300 rounded-full px-3 py-1 transition-all shadow-2xs whitespace-nowrap cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message Input Box */}
        <div className="p-3 sm:p-4 bg-white border-t border-gray-200">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={handleMicClick}
              className={cn(
                "rounded-full p-3 transition-all shrink-0 cursor-pointer",
                isListening
                  ? "bg-red-500 hover:bg-red-600 text-white animate-pulse"
                  : "bg-green-100 text-green-700 hover:bg-green-200"
              )}
              size="icon"
              aria-label={isListening ? "Stop voice recording" : "Record voice message"}
            >
              {isListening ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </Button>

            <button
              type="button"
              onClick={() => setIsOfferModalOpen(true)}
              title="Make wholesale offer"
              className="p-2.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 transition-colors shrink-0 cursor-pointer"
            >
              <Handshake className="w-5 h-5" />
            </button>

            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder={
                isListening
                  ? (isTamil ? "கேட்கிறது... உங்கள் செய்தியைப் பேசுங்கள்" : isHindi ? "सुन रहा है... अपना संदेश बोलें" : "Listening... Speak your message")
                  : activeRole === "buyer"
                    ? (isTamil ? `${selectedSeller.name}-க்கு ${getPureCropLocalName(selectedProduct.name, "ta")} பற்றி செய்தி அனுப்பவும்...` : isHindi ? `${selectedSeller.name} को ${getPureCropLocalName(selectedProduct.name, "hi")} के बारे में संदेश भेजें...` : `Message ${selectedSeller.name} about ${selectedProduct.name}...`)
                    : (isTamil ? `${selectedSeller.name} சார்பாக வாங்குபவருக்குப் பதிலளிக்கவும்...` : isHindi ? `${selectedSeller.name} के रूप में खरीदार को उत्तर दें...` : `Reply to Buyer as ${selectedSeller.name}...`)
              }
              className="flex-1 rounded-full px-4 text-sm"
            />

            <Button
              type="button"
              onClick={() => handleSendMessage()}
              disabled={!input.trim()}
              className="bg-green-600 hover:bg-green-700 text-white rounded-full p-3 transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
              size="icon"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* MAKE CUSTOM OFFER MODAL WIDGET */}
      {isOfferModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-amber-200 animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-amber-500 to-amber-600 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl p-1 bg-white/20 rounded-xl">🤝</span>
                <div>
                  <h3 className="font-bold text-lg text-white">Make Custom Deal Offer</h3>
                  <p className="text-xs text-amber-100">Send an official wholesale proposal</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOfferModalOpen(false)}
                className="p-1.5 hover:bg-white/20 rounded-full transition-colors text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Target Produce & Seller */}
              <div className="flex items-center justify-between p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{selectedProduct.emoji}</span>
                  <div>
                    <p className="font-bold text-gray-900">{selectedProduct.name}</p>
                    <p className="text-gray-500">Seller: {selectedSeller.name} ({selectedSeller.location})</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-gray-400">Ask Rate</span>
                  <p className="font-bold text-amber-900">{selectedSeller.price}</p>
                </div>
              </div>

              {/* Price Per Unit Input Stepper */}
              <div>
                <label className="text-xs font-bold text-gray-700 flex items-center justify-between mb-1.5">
                  <span>Your Offered Price per {unit.toUpperCase()}</span>
                  <span className="text-emerald-700 font-bold">
                    Save ₹{Math.max(0, parseInt(selectedSeller.price?.replace(/[^\d]/g, "") || String(benchmarkRate)) - offerPrice)}/{unit}
                  </span>
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setOfferPrice((p) => Math.max(1, p - (benchmarkRate > 100 ? 5 : 1)))}
                    className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 font-bold text-gray-700 flex items-center justify-center text-lg cursor-pointer"
                  >
                    -
                  </button>
                  <div className="flex-1 relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-gray-600">₹</span>
                    <Input
                      type="number"
                      value={offerPrice}
                      onChange={(e) => setOfferPrice(Number(e.target.value))}
                      className="pl-8 text-center text-lg font-black text-emerald-800"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setOfferPrice((p) => p + (benchmarkRate > 100 ? 5 : 1))}
                    className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 font-bold text-gray-700 flex items-center justify-center text-lg cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Quantity Stepper */}
              <div>
                <label className="text-xs font-bold text-gray-700 flex items-center justify-between mb-1.5">
                  <span>Quantity ({unit.toUpperCase()})</span>
                  <span className="text-gray-500 font-medium">Wholesale Crates</span>
                </label>
                <div className="grid grid-cols-4 gap-2 mb-2">
                  {[unit === "pc" ? 250 : 50, unit === "pc" ? 500 : 100, unit === "pc" ? 1000 : 250, unit === "pc" ? 2000 : 500].map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => setOfferQty(qty)}
                      className={cn(
                        "py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer",
                        offerQty === qty
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                      )}
                    >
                      {qty} {unit}
                    </button>
                  ))}
                </div>
                <Input
                  type="number"
                  value={offerQty}
                  onChange={(e) => setOfferQty(Number(e.target.value))}
                  placeholder={`Enter custom ${unit}`}
                  className="text-center font-bold"
                />
              </div>

              {/* Delivery Preference */}
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5">
                  Logistics & Delivery Method
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setDeliveryOption("tempo")}
                    className={cn(
                      "p-3 rounded-xl border text-left transition-all cursor-pointer",
                      deliveryOption === "tempo"
                        ? "border-emerald-600 bg-emerald-50 ring-1 ring-emerald-500 font-bold text-emerald-950"
                        : "border-gray-200 bg-white text-gray-700"
                    )}
                  >
                    <p className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-emerald-600" /> Mini-Truck Delivery
                    </p>
                    <p className="text-[10px] text-gray-500 font-normal mt-0.5">+₹1/kg to Coimbatore</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryOption("pickup")}
                    className={cn(
                      "p-3 rounded-xl border text-left transition-all cursor-pointer",
                      deliveryOption === "pickup"
                        ? "border-emerald-600 bg-emerald-50 ring-1 ring-emerald-500 font-bold text-emerald-950"
                        : "border-gray-200 bg-white text-gray-700"
                    )}
                  >
                    <p className="flex items-center gap-1.5">
                      🚜 Farm Gate Pickup
                    </p>
                    <p className="text-[10px] text-gray-500 font-normal mt-0.5">Free (Own Vehicle)</p>
                  </button>
                </div>
              </div>

              {/* Calculated Total Bar */}
              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-500">Total Proposed Offer:</span>
                  <p className="text-2xl font-black text-gray-950">
                    ₹{((offerPrice * offerQty) + (deliveryOption === "tempo" ? offerQty : 0)).toLocaleString()}
                  </p>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                  Instant Seller Sync
                </span>
              </div>

              {/* Submit Button */}
              <Button
                type="button"
                onClick={handleSendCustomOffer}
                className="w-full bg-amber-500 hover:bg-amber-600 text-emerald-950 font-black py-3.5 text-base rounded-2xl shadow-lg transition-transform active:scale-98 cursor-pointer"
              >
                Send Offer to {selectedSeller.name} →
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* FULL STATUTORY MANDI TRADE TAX INVOICE & BILL OF SALE (FORM IX) */}
      {activeInvoice && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[94vh] overflow-y-auto shadow-2xl border border-emerald-300 flex flex-col my-auto animate-in fade-in zoom-in-95">
            {/* Top Modal Controls Bar (Hidden during print) */}
            <div className="no-print bg-gradient-to-r from-emerald-900 via-green-900 to-emerald-950 p-4 text-white flex items-center justify-between rounded-t-3xl border-b border-emerald-700/50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/30 border border-emerald-400/40 flex items-center justify-center text-xl">
                  🏛️
                </div>
                <div>
                  <h3 className="font-black text-base text-white flex items-center gap-2">
                    Statutory Mandi Tax Invoice
                    {activeInvoice.isPaid ? (
                      <span className="bg-emerald-500 text-emerald-950 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3" /> PAID (ESCROW)
                      </span>
                    ) : (
                      <span className="bg-amber-400 text-amber-950 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-0.5">
                        <Lock className="w-3 h-3" /> PAYMENT PENDING
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] text-emerald-300">
                    Form IX · Tamil Nadu Agricultural Produce Marketing Act, 1987
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  onClick={handlePrintInvoice}
                  className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-xs h-8 px-3 rounded-lg flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Download / Print PDF
                </Button>
                <button
                  type="button"
                  onClick={() => setActiveInvoice(null)}
                  className="p-1.5 hover:bg-white/10 rounded-full transition-colors text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* THE PRINTABLE INVOICE CONTENT (Target for @media print) */}
            <div id="printable-invoice" className="p-4 sm:p-6 bg-white text-gray-900 space-y-4 text-xs font-sans">
              {/* Statutory Government & APMC Official Header */}
              <div className="border-b-2 border-emerald-900 pb-3 text-center relative">
                <div className="flex items-center justify-center gap-3 mb-1">
                  <div className="w-12 h-12 rounded-full border-2 border-emerald-800 flex items-center justify-center bg-emerald-50 text-2xl font-serif">
                    🌾
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-black tracking-wide text-emerald-950 uppercase">
                      Government of Tamil Nadu
                    </h2>
                    <p className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                      Department of Agricultural Marketing & Agri Business
                    </p>
                    <h1 className="text-base sm:text-lg font-black text-emerald-900">
                      Coimbatore Regulated Market Committee (APMC)
                    </h1>
                  </div>
                </div>
                <p className="text-[10px] text-gray-600">
                  Mandi Market Yard: Trichy Road, Singanallur, Coimbatore - 641005, Tamil Nadu | State Code: 33
                </p>
                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10px] font-semibold text-gray-600 mt-1">
                  <span>
                    Market Reg No:{" "}
                    <strong className="text-gray-900">
                      {activeInvoice.apmcRegNo || "TN-APMC-CBE-2026/8941"}
                    </strong>
                  </span>
                  <span>•</span>
                  <span>
                    APMC GSTIN:{" "}
                    <strong className="text-gray-900">
                      {activeInvoice.apmcGstin || "33AAACA0000A1Z5"}
                    </strong>
                  </span>
                  <span>•</span>
                  <span>
                    Yard Code: <strong className="text-gray-900">CBE-01 (Wholesale Yard)</strong>
                  </span>
                </div>

                <div className="mt-2.5 py-1 px-3 bg-emerald-50 border border-emerald-300 rounded-lg inline-block">
                  <span className="font-black text-xs text-emerald-950 uppercase tracking-wider">
                    FORM IX - STATUTORY MANDI TRADE TAX INVOICE & BILL OF SALE
                  </span>
                  <p className="text-[9px] text-emerald-800">
                    [Issued under Section 12 of TN APM (Regulation) Act, 1987 & Rule 46 of CGST Rules, 2017]
                  </p>
                </div>
                <div className="text-[9px] text-gray-500 mt-1 italic">
                  [✔] Original for Buyer &nbsp;&nbsp; [ ] Duplicate for APMC &nbsp;&nbsp; [ ] Triplicate for Seller
                </div>
              </div>

              {/* Invoice & Logistics Meta Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-gray-50 rounded-xl border border-gray-300 text-[11px]">
                <div>
                  <span className="text-gray-500 block text-[9px] uppercase font-bold">Tax Invoice No:</span>
                  <span className="font-mono font-black text-gray-900 text-xs">{activeInvoice.orderId}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[9px] uppercase font-bold">Invoice Date:</span>
                  <span className="font-semibold text-gray-900">
                    {activeInvoice.paidAt || activeInvoice.createdAt}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[9px] uppercase font-bold">Place of Supply:</span>
                  <span className="font-semibold text-gray-900">Coimbatore, TN (33)</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[9px] uppercase font-bold">Financial Year / RCM:</span>
                  <span className="font-semibold text-gray-900">2026-27 / No (Exempt)</span>
                </div>
              </div>

              {/* Supplier (Farmer) & Recipient (Buyer) Two Columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Supplier Box */}
                <div className="p-3 rounded-xl border border-gray-300 bg-white">
                  <div className="flex items-center justify-between pb-1.5 border-b border-gray-200">
                    <span className="font-black text-[10px] text-emerald-900 uppercase tracking-wider">
                      Supplier / Agriculturist (Farmer)
                    </span>
                    <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">
                      Registered Cultivator
                    </span>
                  </div>
                  <div className="mt-2 space-y-0.5 text-[11px]">
                    <p className="font-black text-gray-900 text-sm">{activeInvoice.sellerName}</p>
                    <p className="text-gray-600">Plot / Holding: {activeInvoice.sellerLocation}</p>
                    <p className="text-gray-600">
                      Land Patta / KYC:{" "}
                      <strong className="text-gray-800 font-mono">
                        {activeInvoice.sellerPatta || "PATTA-TN-CBE-4819"}
                      </strong>
                    </p>
                    <p className="text-gray-600">
                      Farmer Mandi Code:{" "}
                      <span className="font-mono font-bold text-gray-800">
                        {activeInvoice.sellerMandiCode || "TN-CBE-FRM-1092"}
                      </span>
                    </p>
                    <p className="text-gray-600">Contact / UPI: {activeInvoice.sellerPhone}</p>
                    <p className="text-[10px] text-emerald-800 font-medium pt-1">
                      GST Status: Exempt Cultivator u/s 23(1)(b) CGST Act
                    </p>
                  </div>
                </div>

                {/* Recipient Box */}
                <div className="p-3 rounded-xl border border-gray-300 bg-white">
                  <div className="flex items-center justify-between pb-1.5 border-b border-gray-200">
                    <span className="font-black text-[10px] text-blue-900 uppercase tracking-wider">
                      Recipient / Wholesale Trader (Buyer)
                    </span>
                    <span className="text-[9px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold">
                      Licensed Mandi Buyer
                    </span>
                  </div>
                  <div className="mt-2 space-y-0.5 text-[11px]">
                    <p className="font-black text-gray-900 text-sm">
                      {activeInvoice.buyerFirm || activeInvoice.buyerName}
                    </p>
                    <p className="text-gray-600">
                      APMC Trader License:{" "}
                      <strong className="text-gray-800 font-mono">
                        {activeInvoice.buyerMandiLicense || "TN-CBE-TRD-4412"}
                      </strong>
                    </p>
                    <p className="text-gray-600">
                      Godown / Shop:{" "}
                      {activeInvoice.buyerLocation || "Shop #14, Wholesale Block, APMC Yard, Coimbatore - 641005"}
                    </p>
                    <p className="text-gray-600">
                      Buyer GSTIN:{" "}
                      <strong className="text-gray-800 font-mono">
                        {activeInvoice.buyerGstin || "33AABCR5521M1Z8"}
                      </strong>
                    </p>
                    <p className="text-gray-600">Contact: +91 94432 10987</p>
                    <p className="text-[10px] text-blue-800 font-medium pt-1">
                      Status: Verified Commercial Wholesale Trader
                    </p>
                  </div>
                </div>
              </div>

              {/* Itemized Statutory Produce & Cess Table */}
              <div className="border border-gray-300 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-100 text-gray-900 text-[10px] uppercase font-black border-b border-gray-300">
                    <tr>
                      <th className="p-2 text-center w-8">#</th>
                      <th className="p-2">Produce & Description</th>
                      <th className="p-2 text-center">HSN/SAC</th>
                      <th className="p-2 text-center">AI Grade</th>
                      <th className="p-2 text-center">Qty (Kg)</th>
                      <th className="p-2 text-right">Rate (₹/Kg)</th>
                      <th className="p-2 text-right">Taxable (₹)</th>
                      <th className="p-2 text-right">CGST</th>
                      <th className="p-2 text-right">SGST</th>
                      <th className="p-2 text-right">Total (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-[11px]">
                    <tr>
                      <td className="p-2 text-center font-bold text-gray-500">1</td>
                      <td className="p-2">
                        <p className="font-bold text-gray-900">
                          {activeInvoice.cropEmoji} {activeInvoice.cropName}
                        </p>
                        <p className="text-[9px] text-gray-500">Fresh primary agricultural farm produce</p>
                      </td>
                      <td className="p-2 text-center font-mono text-gray-700">
                        {activeInvoice.hsnCode || "0803 90 10"}
                      </td>
                      <td className="p-2 text-center">
                        <span className="bg-emerald-100 text-emerald-800 text-[9px] font-black px-1.5 py-0.5 rounded">
                          {activeInvoice.grade || "Grade A (98.7%)"}
                        </span>
                      </td>
                      <td className="p-2 text-center font-bold text-gray-900">{activeInvoice.quantityKg}</td>
                      <td className="p-2 text-right font-mono">₹{activeInvoice.pricePerKg.toFixed(2)}</td>
                      <td className="p-2 text-right font-mono font-bold">
                        ₹{activeInvoice.subtotal.toFixed(2)}
                      </td>
                      <td className="p-2 text-right text-gray-500 text-[10px]">Nil*</td>
                      <td className="p-2 text-right text-gray-500 text-[10px]">Nil*</td>
                      <td className="p-2 text-right font-mono font-bold text-gray-900">
                        ₹{activeInvoice.subtotal.toFixed(2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2 text-center font-bold text-gray-500">2</td>
                      <td className="p-2" colSpan={2}>
                        <p className="font-bold text-gray-800">APMC Regulated Market Cess (1%)</p>
                        <p className="text-[9px] text-emerald-700">Subsidized under e-NAM / AgriAI Direct Scheme</p>
                      </td>
                      <td className="p-2 text-center font-mono text-gray-500">9997</td>
                      <td className="p-2 text-center">1 Lot</td>
                      <td className="p-2 text-right font-mono">Waived</td>
                      <td className="p-2 text-right font-mono">₹0.00</td>
                      <td className="p-2 text-right text-gray-500">Nil</td>
                      <td className="p-2 text-right text-gray-500">Nil</td>
                      <td className="p-2 text-right font-mono font-bold text-emerald-800">₹0.00</td>
                    </tr>
                    <tr>
                      <td className="p-2 text-center font-bold text-gray-500">3</td>
                      <td className="p-2" colSpan={2}>
                        <p className="font-bold text-gray-800">Farm-Gate Doorstep Logistics & Freight</p>
                        <p className="text-[9px] text-gray-500">
                          Mini-Truck dispatch: {activeInvoice.vehicleNo || "TN-38-BK-4091"}
                        </p>
                      </td>
                      <td className="p-2 text-center font-mono text-gray-500">9965</td>
                      <td className="p-2 text-center">{activeInvoice.quantityKg} Kg</td>
                      <td className="p-2 text-right font-mono">
                        {activeInvoice.deliveryCost > 0 ? `₹${activeInvoice.deliveryCost.toFixed(2)}` : "Free"}
                      </td>
                      <td className="p-2 text-right font-mono">₹{activeInvoice.deliveryCost.toFixed(2)}</td>
                      <td className="p-2 text-right text-gray-500">Nil</td>
                      <td className="p-2 text-right text-gray-500">Nil</td>
                      <td className="p-2 text-right font-mono font-bold text-gray-900">
                        ₹{activeInvoice.deliveryCost.toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-gray-50 border-t-2 border-gray-300 text-xs">
                    <tr>
                      <td colSpan={6} className="p-2 text-right font-bold text-gray-700">
                        Total Taxable Value:
                      </td>
                      <td colSpan={4} className="p-2 text-right font-mono font-black text-gray-900">
                        ₹{activeInvoice.subtotal.toFixed(2)}
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={6} className="p-2 text-right font-bold text-gray-700">
                        Total Goods & Services Tax (GST):
                      </td>
                      <td colSpan={4} className="p-2 text-right font-mono font-bold text-emerald-700">
                        ₹0.00 (Exempt*)
                      </td>
                    </tr>
                    <tr className="bg-emerald-50 text-emerald-950 font-black text-sm border-t border-emerald-300">
                      <td colSpan={6} className="p-2 text-right uppercase tracking-wider">
                        Grand Total Payable (INR):
                      </td>
                      <td colSpan={4} className="p-2 text-right font-mono text-base font-black text-emerald-900">
                        ₹{activeInvoice.total.toFixed(2)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Amount in Words & GST Exemption Note */}
              <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-200 text-[10px] space-y-1">
                <p className="text-gray-700">
                  <strong>Amount Chargeable (in words):</strong>{" "}
                  <span className="font-bold text-gray-900 underline decoration-dotted">
                    {convertAmountToWords(activeInvoice.total)}
                  </span>
                </p>
                <p className="text-gray-500 italic text-[9px] leading-relaxed">
                  * Statutory Note: Fresh primary agricultural produce is 100% exempt from GST under Ministry of
                  Finance, Govt of India Notification No. 12/2017 - Central Tax (Rate), Entry 24 (HSN 0803/0702).
                </p>
              </div>

              {/* OFFICIAL STAMP & ESCROW PAYMENT STATUS BLOCK */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                {/* Payment Escrow Details */}
                <div className="p-3 rounded-xl border border-gray-300 bg-white space-y-1 text-[11px]">
                  <span className="font-black text-[10px] uppercase tracking-wider text-gray-500 block">
                    Payment & Escrow Status
                  </span>
                  {activeInvoice.isPaid ? (
                    <div className="space-y-1 text-emerald-950">
                      <div className="flex items-center gap-1.5 font-black text-emerald-800 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>FUNDS SECURED IN APMC ESCROW VAULT</span>
                      </div>
                      <p className="text-gray-600">
                        Payment Mode:{" "}
                        <strong className="text-gray-900">
                          {activeInvoice.paymentMethod || "UPI (Google Pay)"}
                        </strong>
                      </p>
                      <p className="text-gray-600">
                        Bank Reference (UTR):{" "}
                        <strong className="font-mono text-emerald-900 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-300">
                          {activeInvoice.utrNumber}
                        </strong>
                      </p>
                      <p className="text-gray-600">
                        Txn Ref ID:{" "}
                        <span className="font-mono text-gray-800">{activeInvoice.transactionId}</span>
                      </p>
                      <p className="text-gray-600">
                        Paid Timestamp: <span className="text-gray-800">{activeInvoice.paidAt}</span>
                      </p>
                      <p className="text-[10px] text-emerald-800 pt-0.5 font-medium">
                        🛡️ Held under RBI Nodal Escrow Guidelines. Auto-releases on delivery PIN verification.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1.5 text-amber-950">
                      <div className="flex items-center gap-1.5 font-black text-amber-800 text-xs">
                        <Lock className="w-4 h-4 text-amber-600" />
                        <span>PAYMENT PENDING - ESCROW DEPOSIT REQUIRED</span>
                      </div>
                      <p className="text-gray-600">
                        Amount Due:{" "}
                        <strong className="text-gray-900">₹{activeInvoice.total.toLocaleString()}</strong>
                      </p>
                      <p className="text-[10px] text-gray-500">
                        Produce will be loaded into mini-truck upon buyer depositing funds into the regulated escrow
                        vault.
                      </p>
                      <div className="no-print pt-1">
                        <Button
                          type="button"
                          onClick={() => {
                            const inv = activeInvoice;
                            setActiveInvoice(null);
                            handleOpenPayment(inv);
                          }}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-2 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                        >
                          <CreditCard className="w-3.5 h-3.5" /> Pay ₹{activeInvoice.total.toLocaleString()} via Escrow Now →
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Authentic Government Rubber Stamp */}
                <div className="flex items-center justify-center p-2">
                  {activeInvoice.isPaid ? (
                    <div className="border-4 border-emerald-700 rounded-xl p-3 text-center max-w-[280px] w-full transform -rotate-1 shadow-xs bg-emerald-50/50">
                      <div className="text-[10px] font-black tracking-widest text-emerald-800 uppercase border-b border-emerald-700 pb-1">
                        ★ GOVT OF TAMIL NADU - APMC ★
                      </div>
                      <div className="py-1">
                        <span className="text-xs font-black text-emerald-950 tracking-wider block">
                          PAID & SECURED IN ESCROW
                        </span>
                        <span className="text-[9px] font-mono font-bold text-emerald-900 block">
                          UTR: {activeInvoice.utrNumber}
                        </span>
                        <span className="text-[8px] text-emerald-700 block">
                          {activeInvoice.paidAt}
                        </span>
                      </div>
                      <div className="text-[9px] font-mono font-bold text-emerald-800 border-t border-emerald-700 pt-1">
                        NODAL ACCT: APMC-CBE-ESCROW-01
                      </div>
                    </div>
                  ) : (
                    <div className="border-4 border-amber-600 border-dashed rounded-xl p-3 text-center max-w-[280px] w-full transform rotate-1 bg-amber-50/50">
                      <div className="text-[10px] font-black tracking-widest text-amber-800 uppercase border-b border-amber-600 pb-1">
                        ★ APMC ESCROW SYSTEM ★
                      </div>
                      <div className="py-1">
                        <span className="text-xs font-black text-amber-950 tracking-wider block">
                          ⚠️ ESCROW PAYMENT PENDING
                        </span>
                        <span className="text-[9px] font-bold text-amber-900 block">
                          Awaiting Buyer Authorization
                        </span>
                      </div>
                      <div className="text-[9px] font-mono font-bold text-amber-800 border-t border-amber-600 pt-1">
                        PAYABLE: ₹{activeInvoice.total.toLocaleString()}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Delivery Verification PIN & QR Code Box */}
              <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-300 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="space-y-1 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-emerald-950 uppercase tracking-wider text-xs">
                      Delivery Verification & Escrow Release
                    </span>
                    <span className="bg-emerald-200 text-emerald-900 font-mono font-black px-2 py-0.5 rounded text-xs border border-emerald-400">
                      PIN: {activeInvoice.deliveryPin || "8941"}
                    </span>
                  </div>
                  <p className="text-emerald-900 leading-relaxed text-[10px]">
                    Driver ({activeInvoice.vehicleNo || "TN-38-BK-4091"}) and Wholesale Trader must verify produce
                    freshness on arrival, scan this QR code, and enter PIN{" "}
                    <strong className="font-mono text-gray-900">{activeInvoice.deliveryPin || "8941"}</strong> to
                    instantly release payment from Escrow to farmer {activeInvoice.sellerName}.
                  </p>
                  <p className="text-[9px] font-mono text-gray-500">
                    Payload: TN-APMC://VERIFY/{activeInvoice.orderId}/UTR-
                    {activeInvoice.utrNumber || "PENDING"}/PIN-{activeInvoice.deliveryPin || "8941"}
                  </p>
                </div>

                {/* Genuine QR Code SVG representation */}
                <div className="shrink-0 flex flex-col items-center bg-white p-2 rounded-xl border border-emerald-300 shadow-2xs">
                  <svg className="w-20 h-20" viewBox="0 0 100 100" fill="none">
                    <rect width="100" height="100" fill="white" />
                    {/* Corner position markers */}
                    <rect x="5" y="5" width="28" height="28" fill="black" rx="3" />
                    <rect x="9" y="9" width="20" height="20" fill="white" rx="2" />
                    <rect x="13" y="13" width="12" height="12" fill="black" rx="1" />

                    <rect x="67" y="5" width="28" height="28" fill="black" rx="3" />
                    <rect x="71" y="9" width="20" height="20" fill="white" rx="2" />
                    <rect x="75" y="13" width="12" height="12" fill="black" rx="1" />

                    <rect x="5" y="67" width="28" height="28" fill="black" rx="3" />
                    <rect x="9" y="71" width="20" height="20" fill="white" rx="2" />
                    <rect x="13" y="75" width="12" height="12" fill="black" rx="1" />

                    {/* Data modules pattern */}
                    <rect x="38" y="10" width="6" height="6" fill="black" />
                    <rect x="48" y="10" width="6" height="6" fill="black" />
                    <rect x="58" y="10" width="6" height="6" fill="black" />
                    <rect x="38" y="22" width="12" height="6" fill="black" />
                    <rect x="54" y="22" width="6" height="12" fill="black" />

                    <rect x="10" y="38" width="6" height="12" fill="black" />
                    <rect x="22" y="38" width="12" height="6" fill="black" />
                    <rect x="38" y="38" width="24" height="24" fill="#047857" rx="3" />
                    <text x="43" y="54" fill="white" fontSize="12" fontWeight="bold">
                      🌿
                    </text>

                    <rect x="67" y="38" width="6" height="6" fill="black" />
                    <rect x="78" y="38" width="12" height="6" fill="black" />
                    <rect x="67" y="48" width="18" height="6" fill="black" />

                    <rect x="38" y="68" width="6" height="12" fill="black" />
                    <rect x="48" y="74" width="12" height="6" fill="black" />
                    <rect x="68" y="68" width="12" height="6" fill="black" />
                    <rect x="84" y="68" width="6" height="12" fill="black" />
                    <rect x="68" y="80" width="22" height="6" fill="black" />
                  </svg>
                  <span className="text-[8px] font-mono text-gray-500 mt-1 font-bold">APMC VERIFIED QR</span>
                </div>
              </div>

              {/* Declarations & Dual Signatures */}
              <div className="pt-2 border-t border-gray-300">
                <p className="text-[9px] text-gray-500 italic text-center mb-3">
                  Declaration: We declare that this invoice shows the actual price of the goods described and that
                  all particulars are true and correct. Certified in accordance with the Tamil Nadu Agricultural
                  Produce Marketing (Regulation) Act, 1987.
                </p>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="space-y-1">
                    <div className="h-8 flex items-end justify-center font-serif text-sm italic text-gray-700">
                      {activeInvoice.sellerName}
                    </div>
                    <div className="border-t border-gray-400 pt-1 text-[10px]">
                      <p className="font-bold text-gray-900">Registered Cultivator / Supplier</p>
                      <p className="text-[9px] text-gray-500">Pollachi, Coimbatore</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="h-8 flex items-end justify-center font-mono text-[10px] text-emerald-800 font-bold">
                      [DIGITALLY SIGNED APMC CERTIFICATE]
                    </div>
                    <div className="border-t border-gray-400 pt-1 text-[10px]">
                      <p className="font-bold text-gray-900">Authorized Mandi Secretary</p>
                      <p className="text-[9px] text-gray-500">Coimbatore Regulated Market Committee</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Bottom Footer Actions (Hidden during print) */}
            <div className="no-print p-4 bg-gray-50 border-t border-gray-200 rounded-b-3xl flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-gray-500">
                {activeInvoice.isPaid ? (
                  <span className="flex items-center gap-1.5 text-emerald-800 font-bold">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    Official Tax Invoice & Bill of Sale Validated
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-amber-700 font-bold">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    Pending Payment Authorization
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {!activeInvoice.isPaid && (
                  <Button
                    type="button"
                    onClick={() => {
                      const inv = activeInvoice;
                      setActiveInvoice(null);
                      handleOpenPayment(inv);
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <CreditCard className="w-3.5 h-3.5" /> Pay ₹{activeInvoice.total.toLocaleString()} via Escrow
                  </Button>
                )}
                <Button
                  type="button"
                  onClick={handlePrintInvoice}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Download / Print PDF
                </Button>
                <Button
                  type="button"
                  onClick={() => setActiveInvoice(null)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold text-xs py-2 px-4 rounded-xl cursor-pointer"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE APMC ESCROW PAYMENT GATEWAY MODAL */}
      {isPaymentModalOpen && invoiceToPay && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-emerald-300 my-auto animate-in fade-in zoom-in-95">
            {/* Gateway Header */}
            <div className="bg-gradient-to-r from-emerald-900 via-green-900 to-emerald-950 p-5 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-2xl">
                    🛡️
                  </div>
                  <div>
                    <h3 className="font-black text-lg text-white">APMC Escrow Checkout</h3>
                    <p className="text-xs text-emerald-200">RBI Regulated AgriAI Nodal Escrow Service</p>
                  </div>
                </div>
                {paymentStep === 0 && (
                  <button
                    type="button"
                    onClick={() => setIsPaymentModalOpen(false)}
                    className="p-1.5 hover:bg-white/10 rounded-full transition-colors text-white cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Payable Order Summary Card */}
              <div className="mt-4 p-3.5 bg-white/10 rounded-2xl border border-white/15 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-emerald-200 uppercase tracking-wider font-semibold">
                    Total Payable Amount
                  </span>
                  <div className="text-2xl font-black text-amber-300 font-mono">
                    ₹{invoiceToPay.total.toLocaleString()}
                  </div>
                  <p className="text-[11px] text-emerald-100">
                    {invoiceToPay.cropEmoji} {invoiceToPay.quantityKg} kg {invoiceToPay.cropName} · Order #
                    {invoiceToPay.orderId}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] bg-emerald-500/40 text-emerald-100 border border-emerald-400/50 px-2 py-0.5 rounded-full font-bold">
                    Beneficiary: {invoiceToPay.sellerName}
                  </span>
                  <p className="text-[10px] text-emerald-200 mt-1">Escrow Holding Pool</p>
                </div>
              </div>
            </div>

            {/* Gateway Body */}
            {paymentStep === 0 && (
              <div className="p-5 space-y-4 text-xs">
                {/* Escrow Guarantee Pill */}
                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center gap-2.5 text-emerald-900">
                  <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                  <p className="text-[11px] leading-relaxed">
                    <strong>100% Escrow Protection:</strong> Funds will be safely locked in the RBI Nodal
                    Account and released to farmer <strong>{invoiceToPay.sellerName}</strong> only after you inspect
                    crates and verify PIN <strong>({invoiceToPay.deliveryPin || "8941"})</strong>.
                  </p>
                </div>

                {/* Payment Method Selector Tabs */}
                <div>
                  <span className="font-black text-gray-500 uppercase tracking-wider text-[10px] block mb-2">
                    Select Payment Method:
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("gpay")}
                      className={cn(
                        "p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer",
                        paymentMethod === "gpay" ||
                          paymentMethod === "phonepe" ||
                          paymentMethod === "paytm" ||
                          paymentMethod === "upi_custom"
                          ? "border-emerald-600 bg-emerald-50/50 text-emerald-950 font-bold ring-2 ring-emerald-500/30"
                          : "border-gray-200 hover:border-gray-300 text-gray-700"
                      )}
                    >
                      <span className="text-lg">⚡</span>
                      <span className="text-xs">UPI Fast Pay</span>
                      <span className="text-[9px] text-emerald-700 font-extrabold">Instant & Free</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod("netbanking")}
                      className={cn(
                        "p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer",
                        paymentMethod === "netbanking"
                          ? "border-emerald-600 bg-emerald-50/50 text-emerald-950 font-bold ring-2 ring-emerald-500/30"
                          : "border-gray-200 hover:border-gray-300 text-gray-700"
                      )}
                    >
                      <Building2 className="w-5 h-5 text-blue-700" />
                      <span className="text-xs">Net Banking</span>
                      <span className="text-[9px] text-gray-500">Agri Banks</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod("kisan_card")}
                      className={cn(
                        "p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer",
                        paymentMethod === "kisan_card"
                          ? "border-emerald-600 bg-emerald-50/50 text-emerald-950 font-bold ring-2 ring-emerald-500/30"
                          : "border-gray-200 hover:border-gray-300 text-gray-700"
                      )}
                    >
                      <CreditCard className="w-5 h-5 text-amber-700" />
                      <span className="text-xs">Kisan Card</span>
                      <span className="text-[9px] text-amber-700 font-bold">RuPay 0% Fee</span>
                    </button>
                  </div>
                </div>

                {/* Sub-panels based on selected method */}
                {(paymentMethod === "gpay" ||
                  paymentMethod === "phonepe" ||
                  paymentMethod === "paytm" ||
                  paymentMethod === "upi_custom") && (
                    <div className="space-y-3 p-3.5 bg-gray-50 rounded-2xl border border-gray-200">
                      <span className="font-bold text-gray-700 text-xs block">Choose UPI App:</span>
                      <div className="grid grid-cols-4 gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("gpay")}
                          className={cn(
                            "p-2 rounded-xl border text-center transition-all cursor-pointer",
                            paymentMethod === "gpay"
                              ? "border-blue-600 bg-white shadow-xs font-bold text-blue-900 ring-2 ring-blue-500/30"
                              : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                          )}
                        >
                          <div className="text-base">🔵</div>
                          <span className="text-[11px] block mt-0.5">Google Pay</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMethod("phonepe")}
                          className={cn(
                            "p-2 rounded-xl border text-center transition-all cursor-pointer",
                            paymentMethod === "phonepe"
                              ? "border-purple-600 bg-white shadow-xs font-bold text-purple-900 ring-2 ring-purple-500/30"
                              : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                          )}
                        >
                          <div className="text-base">🟣</div>
                          <span className="text-[11px] block mt-0.5">PhonePe</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMethod("paytm")}
                          className={cn(
                            "p-2 rounded-xl border text-center transition-all cursor-pointer",
                            paymentMethod === "paytm"
                              ? "border-cyan-600 bg-white shadow-xs font-bold text-cyan-900 ring-2 ring-cyan-500/30"
                              : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                          )}
                        >
                          <div className="text-base">🔷</div>
                          <span className="text-[11px] block mt-0.5">Paytm</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMethod("upi_custom")}
                          className={cn(
                            "p-2 rounded-xl border text-center transition-all cursor-pointer",
                            paymentMethod === "upi_custom"
                              ? "border-emerald-600 bg-white shadow-xs font-bold text-emerald-900 ring-2 ring-emerald-500/30"
                              : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                          )}
                        >
                          <div className="text-base">🆔</div>
                          <span className="text-[11px] block mt-0.5">Custom ID</span>
                        </button>
                      </div>

                      {/* UPI ID input */}
                      <div className="pt-1">
                        <label className="text-[11px] font-bold text-gray-700 block mb-1">
                          Virtual Payment Address (VPA):
                        </label>
                        <div className="relative">
                          <Input
                            type="text"
                            value={customUpiId}
                            onChange={(e) => setCustomUpiId(e.target.value)}
                            placeholder="trader@upi"
                            className="pr-20 font-mono text-xs font-bold"
                          />
                          <span className="absolute right-2.5 top-2 text-[10px] bg-emerald-100 text-emerald-800 font-black px-1.5 py-0.5 rounded flex items-center gap-0.5">
                            <CheckCircle className="w-3 h-3 text-emerald-700" /> Verified
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                {/* Net Banking sub-panel */}
                {paymentMethod === "netbanking" && (
                  <div className="space-y-2 p-3.5 bg-gray-50 rounded-2xl border border-gray-200">
                    <span className="font-bold text-gray-700 text-xs block">
                      Select Agricultural or Scheduled Bank:
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        "State Bank of India (Agri Banking)",
                        "Canara Bank (Agri Branch)",
                        "HDFC Bank",
                        "ICICI Bank",
                        "Tamil Nadu Grama Bank",
                        "Indian Bank",
                      ].map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setSelectedBank(bank)}
                          className={cn(
                            "p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center gap-2",
                            selectedBank === bank
                              ? "border-blue-600 bg-blue-50/60 font-bold text-blue-900 ring-2 ring-blue-500/30"
                              : "border-gray-200 bg-white hover:border-gray-300 text-gray-700"
                          )}
                        >
                          <Building2 className="w-4 h-4 text-blue-700 shrink-0" />
                          <span className="truncate">{bank}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Kisan Card sub-panel */}
                {paymentMethod === "kisan_card" && (
                  <div className="space-y-2.5 p-3.5 bg-gray-50 rounded-2xl border border-gray-200">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-700 text-xs">
                        Kisan Credit Card / RuPay Card Details:
                      </span>
                      <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold">
                        Zero MDR Fee
                      </span>
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-500 block mb-0.5">Card Number</label>
                      <Input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="font-mono text-xs font-bold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-gray-500 block mb-0.5">Valid Thru (MM/YY)</label>
                        <Input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="font-mono text-xs font-bold text-center"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-500 block mb-0.5">CVV</label>
                        <Input
                          type="password"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          maxLength={3}
                          className="font-mono text-xs font-bold text-center"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Authorize & Pay CTA Button */}
                <div className="pt-2">
                  <Button
                    type="button"
                    onClick={handleExecutePayment}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 text-sm rounded-2xl shadow-lg transition-transform active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Lock className="w-4 h-4" /> Authorize & Lock ₹{invoiceToPay.total.toLocaleString()} in Escrow
                  </Button>
                  <p className="text-[10px] text-gray-400 text-center mt-2">
                    🔒 256-Bit SSL Encrypted · RBI Approved Mandi Settlement Gateway
                  </p>
                </div>
              </div>
            )}

            {/* Processing Animation Screen (Step 1, 2, 3) */}
            {(paymentStep === 1 || paymentStep === 2 || paymentStep === 3) && (
              <div className="p-8 text-center space-y-6">
                <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 flex items-center justify-center text-3xl border-4 border-emerald-500 animate-spin">
                  🔄
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-black text-gray-900">
                    Processing Secure Escrow Authorization
                  </h4>
                  <p className="text-xs font-semibold text-emerald-800 animate-pulse">
                    {paymentStatusText}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Please do not refresh or close this window. Your transaction is being cryptographically signed
                    with the Tamil Nadu APMC Nodal Bank.
                  </p>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-emerald-600 h-2.5 rounded-full transition-all duration-700"
                    style={{ width: paymentStep === 1 ? "33%" : paymentStep === 2 ? "66%" : "95%" }}
                  />
                </div>
              </div>
            )}

            {/* Success Confirmation Screen (Step 4) */}
            {paymentStep === 4 && (
              <div className="p-6 text-center space-y-5">
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-4xl border-4 border-emerald-500 shadow-md">
                  ✓
                </div>
                <div>
                  <span className="bg-emerald-100 text-emerald-800 text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                    Payment Secured in Escrow!
                  </span>
                  <h4 className="text-xl font-black text-gray-900 mt-2">
                    ₹{invoiceToPay.total.toLocaleString()} Deposited Successfully
                  </h4>
                  <p className="text-xs text-gray-600 mt-1">
                    Funds are securely held in AgriAI Nodal Escrow Vault. Farmer {invoiceToPay.sellerName} has been
                    authorized for crate dispatch.
                  </p>
                </div>

                {/* Receipt Details Box */}
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-300 text-left space-y-2 text-xs">
                  <div className="flex justify-between items-center pb-2 border-b border-emerald-200">
                    <span className="text-gray-500 text-[11px]">Bank Reference (UTR):</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-black text-emerald-950 text-sm">
                        {invoiceToPay.utrNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyUTR(invoiceToPay.utrNumber || "")}
                        className="p-1 hover:bg-emerald-200 rounded text-emerald-800 cursor-pointer"
                        title="Copy UTR"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      {isCopiedUTR && <span className="text-[9px] text-emerald-800 font-bold">Copied!</span>}
                    </div>
                  </div>

                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-500">Transaction ID:</span>
                    <span className="font-mono font-bold text-gray-800">{invoiceToPay.transactionId}</span>
                  </div>

                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-500">Payment Channel:</span>
                    <span className="font-bold text-gray-800">{invoiceToPay.paymentMethod}</span>
                  </div>

                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-500">Delivery Release PIN:</span>
                    <span className="font-mono font-black text-emerald-900 bg-white px-2 py-0.5 rounded border border-emerald-300">
                      {invoiceToPay.deliveryPin || "8941"}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2 pt-1">
                  <Button
                    type="button"
                    onClick={() => {
                      setIsPaymentModalOpen(false);
                      setActiveInvoice(invoiceToPay);
                    }}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3.5 rounded-xl shadow-lg transition-transform active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FileText className="w-4 h-4" /> View Statutory Form IX Mandi Tax Invoice & Bill
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setIsPaymentModalOpen(false);
                      setActiveInvoice(invoiceToPay);
                      setTimeout(() => window.print(), 350);
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" /> Print / Save Tax Bill (PDF)
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Simulated Live Audio / Video Call Modal */}
      {callModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-green-950 text-white rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl border border-green-800">
            <div className="w-24 h-24 bg-white/10 rounded-full mx-auto flex items-center justify-center text-5xl mb-4 border-2 border-green-400 animate-pulse">
              {selectedSeller.avatar}
            </div>
            <h3 className="text-xl font-bold">{selectedSeller.name}</h3>
            <p className="text-green-300 text-sm mt-1">{selectedSeller.location}</p>
            <p className="text-xs text-gray-400 mt-0.5">{selectedSeller.phone}</p>

            <div className="my-6 py-2 px-4 bg-green-900/60 rounded-xl inline-block border border-green-700/50">
              <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
                {callModal === "video" ? "📹 Live Video Call" : "📞 Voice Call"} ·{" "}
                {Math.floor(callDuration / 60)}:
                {(callDuration % 60).toString().padStart(2, "0")}
              </span>
            </div>

            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setCallModal(null)}
                className="w-14 h-14 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white shadow-lg transition-transform active:scale-95 cursor-pointer"
              >
                <PhoneOff className="w-6 h-6" />
              </button>
            </div>
            <p className="text-[11px] text-gray-400 mt-4">
              Connecting via AgriAI Direct Linkage Network
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
