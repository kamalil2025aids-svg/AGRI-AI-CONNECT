import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { sanitizeCropName } from "@/lib/cropUtils";
import {
  InventoryProduct,
  InventoryOrderRecord,
  fetchInventoryProducts,
  placeInventoryOrder,
  cancelInventoryOrder,
  getCachedInventory,
  getCachedOrders,
  saveProductListing,
} from "@/lib/inventoryService";

export type Screen =
  | "language"
  | "login-selection"
  | "producer-login"
  | "buyer-login"
  | "add-product"
  | "product-details"
  | "seasonal-advisor"
  | "income-predictor"
  | "negotiation"
  | "demand-forecast"
  | "voice-assistant"
  | "alerts"
  | "crop-quality"
  | "spoilage"
  | "fraud-detection"
  | "waste-reduction"
  | "demand-map"
  | "buyer-voice-search"
  | "nearby-producers"
  | "cost-optimization"
  | "buyer-crop-quality"
  | "buyer-seasonal"
  | "buyer-demand"
  | "price-comparison"
  | "order-summary"
  | "history"
  | "settings"
  | "contact-details"
  | "chat"
  | "producer-feedback"
  | "advanced-ai-hub"
  | "smart-harvest"
  | "waste-to-profit"
  | "farm-simulator"
  | "unsold-stock"
  | "auto-quality"
  | "buyer-intent";

export interface ProducerFeedback {
  id: string;
  producerId: number;
  producerName: string;
  buyerName: string;
  rating: number;
  cropName: string;
  isAuthentic: boolean;
  qualityRating: "Excellent" | "Good" | "Average" | "Poor";
  comment: string;
  date: string;
  producerReply?: string;
}

export interface SelectedProduct {
  name: string;
  emoji: string;
  imageUrl?: string;
  quantity?: number;
  expectedPrice?: number;
  unit?: string;
  location?: string;
}

export interface Seller {
  id: number;
  name: string;
  location: string;
  price: string;
  distance?: string;
  time?: string;
  phone?: string;
  email?: string;
  avatar?: string;
  rating?: number;
  best?: boolean;
  crop?: string;
  verified?: boolean;
}

export const defaultSellers: Seller[] = [
  {
    id: 15,
    name: "Jayaraj",
    location: "Pollachi, Coimbatore",
    price: "₹28/kg",
    distance: "8 km",
    time: "15 min",
    phone: "+91 98765 43210",
    email: "jayaraj@agriai.com",
    avatar: "👨‍🌾",
    rating: 4.9,
    best: true,
  },
  {
    id: 16,
    name: "Kumar",
    location: "Coimbatore",
    price: "₹27/kg",
    distance: "10 km",
    time: "20 min",
    phone: "+91 98450 11223",
    email: "kumar@agriai.com",
    avatar: "👨‍🌾",
    rating: 4.7,
    best: false,
  },
  {
    id: 17,
    name: "Ravi",
    location: "Tirupur",
    price: "₹26/kg",
    distance: "12 km",
    time: "25 min",
    phone: "+91 97890 55443",
    email: "ravi@agriai.com",
    avatar: "👨‍🌾",
    rating: 4.6,
    best: false,
  },
];

export interface FreshnessCertificate {
  score: number;
  grade: "Grade A" | "Grade B" | "Grade C";
  shelfLifeDays: number;
  defects: string;
  certifiedDate: string;
  cropName: string;
  imageUrl?: string;
  confidence?: number;
  gradeBreakdown?: {
    gradeA: number;
    gradeB: number;
    gradeC: number;
  };
  suggestedPrices?: {
    gradeA: string;
    gradeB: string;
    gradeC: string;
  };
  visibleQuality?: string;
  sizeEvaluation?: string;
  colourEvaluation?: string;
}

export const defaultProducerFeedbacks: ProducerFeedback[] = [
  {
    id: "fb-1",
    producerId: 15,
    producerName: "Jayaraj",
    buyerName: "Kavitha (Saravanampatti Supermarket)",
    rating: 5,
    cropName: "Robusta Banana",
    isAuthentic: true,
    qualityRating: "Excellent",
    comment: "100% genuine farm produce! Bananas arrived unblemished and firm. Exactly as shown in the optical inspection certificate.",
    date: "Yesterday, 4:30 PM",
    producerReply: "Thank you Kavitha sister! Harvested straight from our Pollachi grove this morning.",
  },
  {
    id: "fb-2",
    producerId: 15,
    producerName: "Jayaraj",
    buyerName: "Murugan (Coimbatore Juice Hub)",
    rating: 5,
    cropName: "Fresh Produce",
    isAuthentic: true,
    qualityRating: "Excellent",
    comment: "Accurate crate weight and fair APMC pricing without middleman deduction. Real farm origin.",
    date: "2 days ago",
  },
  {
    id: "fb-3",
    producerId: 16,
    producerName: "Kumar",
    buyerName: "Anand (Tirupur Wholesale)",
    rating: 4,
    cropName: "Tomato",
    isAuthentic: true,
    qualityRating: "Good",
    comment: "Good quality tomatoes, crates were well packed. Will buy again for next week's inventory.",
    date: "3 days ago",
  },
];

interface AppContextType {
  currentScreen: Screen;
  setCurrentScreen: (screen: Screen) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (value: boolean) => void;
  userRole: "producer" | "buyer" | null;
  setUserRole: (role: "producer" | "buyer" | null) => void;
  language: string;
  setLanguage: (lang: string) => void;
  selectedProduct: SelectedProduct;
  setSelectedProduct: (product: SelectedProduct) => void;
  selectedSeller: Seller;
  setSelectedSeller: (seller: Seller) => void;
  conversationId: number;
  setConversationId: (id: number) => void;
  freshnessCert: FreshnessCertificate | null;
  setFreshnessCert: (cert: FreshnessCertificate | null) => void;
  feedbacks: ProducerFeedback[];
  addFeedback: (fb: Omit<ProducerFeedback, "id" | "date">) => void;
  replyFeedback: (id: string, reply: string) => void;
  inventory: InventoryProduct[];
  inventoryOrders: InventoryOrderRecord[];
  refreshInventory: () => Promise<void>;
  placeOrder: (params: {
    product_name: string;
    quantity: number;
    buyer_name?: string;
    seller_name?: string;
    price_per_unit?: number;
  }) => Promise<{
    success: boolean;
    message: string;
    available_quantity?: number;
    order?: InventoryOrderRecord;
  }>;
  cancelOrder: (orderId: string) => Promise<{
    success: boolean;
    message: string;
    restored_stock?: number;
  }>;
  getProductStock: (cropName: string) => InventoryProduct | undefined;
  updateStockListing: (
    cropName: string,
    total_quantity: number,
    unit?: string,
    price?: number
  ) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentScreen, setCurrentScreen] = useState<Screen>("language");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<"producer" | "buyer" | null>(null);
  const [language, setLanguageState] = useState<string>(() => {
    try {
      return localStorage.getItem("agriai_lang") || "en";
    } catch (e) {
      return "en";
    }
  });

  const setLanguage = (lang: string) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("agriai_lang", lang);
    } catch (e) {}
  };
  const [selectedProduct, setSelectedProductState] = useState<SelectedProduct>({
    name: "Beetroot",
    emoji: "🌱",
    quantity: 500,
    expectedPrice: 38,
    unit: "kg",
    location: "Pollachi, Coimbatore",
  });

  const setSelectedProduct = (product: SelectedProduct) => {
    const cleanName = sanitizeCropName(product.name, selectedProduct.name || "Beetroot");
    setSelectedProductState({
      ...product,
      name: cleanName,
    });
  };

  const [selectedSeller, setSelectedSeller] = useState<Seller>(defaultSellers[0]);
  const [conversationId, setConversationId] = useState<number>(1);
  const [freshnessCert, setFreshnessCert] = useState<FreshnessCertificate | null>({
    score: 97,
    grade: "Grade A",
    shelfLifeDays: 14,
    defects: "Deep crimson betacyanin skin · Zero rot or soft spots · Intact taproot crown",
    certifiedDate: "Today, 10:30 AM",
    cropName: "Beetroot",
  });

  const [feedbacks, setFeedbacks] = useState<ProducerFeedback[]>(defaultProducerFeedbacks);

  // Real-time inventory and orders state
  const [inventory, setInventory] = useState<InventoryProduct[]>(() => getCachedInventory());
  const [inventoryOrders, setInventoryOrders] = useState<InventoryOrderRecord[]>(() => getCachedOrders());

  const refreshInventory = async () => {
    try {
      const items = await fetchInventoryProducts();
      setInventory(items);
      setInventoryOrders(getCachedOrders());
    } catch (e) {
      console.warn("Could not refresh inventory", e);
    }
  };

  useEffect(() => {
    refreshInventory();

    const handleInventoryUpdated = (e: any) => {
      if (e.detail && Array.isArray(e.detail)) {
        setInventory([...e.detail]);
      } else {
        setInventory(getCachedInventory());
      }
      setInventoryOrders(getCachedOrders());
    };

    const handleOrdersUpdated = (e: any) => {
      if (e.detail && Array.isArray(e.detail)) {
        setInventoryOrders([...e.detail]);
      } else {
        setInventoryOrders(getCachedOrders());
      }
    };

    window.addEventListener("agriai_inventory_updated", handleInventoryUpdated);
    window.addEventListener("agriai_orders_updated", handleOrdersUpdated);
    return () => {
      window.removeEventListener("agriai_inventory_updated", handleInventoryUpdated);
      window.removeEventListener("agriai_orders_updated", handleOrdersUpdated);
    };
  }, []);

  const getProductStock = (cropName: string): InventoryProduct | undefined => {
    if (!cropName) return undefined;
    const clean = cropName.trim().toLowerCase();
    return inventory.find((p) => p.name.toLowerCase() === clean);
  };

  const placeOrder = async (params: {
    product_name: string;
    quantity: number;
    buyer_name?: string;
    seller_name?: string;
    price_per_unit?: number;
  }) => {
    const res = await placeInventoryOrder(params);
    if (res.success) {
      await refreshInventory();
    }
    return res;
  };

  const cancelOrder = async (orderId: string) => {
    const res = await cancelInventoryOrder(orderId);
    if (res.success) {
      await refreshInventory();
    }
    return res;
  };

  const updateStockListing = async (
    cropName: string,
    total_quantity: number,
    unit?: string,
    price?: number
  ) => {
    await saveProductListing({
      name: cropName,
      total_quantity,
      unit,
      price,
    });
    await refreshInventory();
  };

  const addFeedback = (fb: Omit<ProducerFeedback, "id" | "date">) => {
    const newFb: ProducerFeedback = {
      ...fb,
      id: `fb-${Date.now()}`,
      date: "Just now",
    };
    setFeedbacks((prev) => [newFb, ...prev]);
  };

  const replyFeedback = (id: string, reply: string) => {
    setFeedbacks((prev) =>
      prev.map((f) => (f.id === id ? { ...f, producerReply: reply } : f))
    );
  };

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        setCurrentScreen,
        isAuthenticated,
        setIsAuthenticated,
        userRole,
        setUserRole,
        language,
        setLanguage,
        selectedProduct,
        setSelectedProduct,
        selectedSeller,
        setSelectedSeller,
        conversationId,
        setConversationId,
        freshnessCert,
        setFreshnessCert,
        feedbacks,
        addFeedback,
        replyFeedback,
        inventory,
        inventoryOrders,
        refreshInventory,
        placeOrder,
        cancelOrder,
        getProductStock,
        updateStockListing,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}