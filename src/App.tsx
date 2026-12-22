import { useState } from "react";
import { AppProvider, useApp } from "@/contexts/AppContext";
import { SplashScreen } from "@/components/SplashScreen";
import { LanguageSelection } from "@/components/screens/LanguageSelection";
import { LoginSelection } from "@/components/screens/LoginSelection";
import { ProducerLogin } from "@/components/screens/ProducerLogin";
import { BuyerLogin } from "@/components/screens/BuyerLogin";
import { AddProduct } from "@/components/screens/AddProduct";
import { ProductDetails } from "@/components/screens/ProductDetails";
import { SeasonalAdvisor } from "@/components/screens/SeasonalAdvisor";
import { IncomePredictor } from "@/components/screens/IncomePredictor";
import { NegotiationAssistant } from "@/components/screens/NegotiationAssistant";
import { DemandForecast } from "@/components/screens/DemandForecast";
import { VoiceAssistant } from "@/components/screens/VoiceAssistant";
import { Alerts } from "@/components/screens/Alerts";
import { CropQuality } from "@/components/screens/CropQuality";
import { Spoilage } from "@/components/screens/Spoilage";
import { FraudDetection } from "@/components/screens/FraudDetection";
import { WasteReduction } from "@/components/screens/WasteReduction";
import { DemandMap } from "@/components/screens/DemandMap";
import { BuyerVoiceSearch } from "@/components/screens/BuyerVoiceSearch";
import { NearbyProducers } from "@/components/screens/NearbyProducers";
import { CostOptimization } from "@/components/screens/CostOptimization";
import { BuyerCropQuality } from "@/components/screens/BuyerCropQuality";
import { BuyerSeasonalAdvisor } from "@/components/screens/BuyerSeasonalAdvisor";
import { BuyerDemandIntelligence } from "@/components/screens/BuyerDemandIntelligence";
import { BuyerPriceComparison } from "@/components/screens/BuyerPriceComparison";
import { OrderSummary } from "@/components/screens/OrderSummary";
import { BuyerHistory } from "@/components/screens/BuyerHistory";
import { BuyerSettings } from "@/components/screens/BuyerSettings";
import { ContactDetails } from "@/components/screens/ContactDetails";
import { Chat } from "@/components/screens/Chat";
import { ProducerFeedbackHub } from "@/components/screens/ProducerFeedbackHub";
import { AdvancedAIHub } from "@/components/screens/AdvancedAIHub";
import { SmartHarvestTiming } from "@/components/screens/SmartHarvestTiming";
import { WasteToProfitAdvisor } from "@/components/screens/WasteToProfitAdvisor";
import { WhatIfFarmSimulator } from "@/components/screens/WhatIfFarmSimulator";
import { UnsoldStockRescue } from "@/components/screens/UnsoldStockRescue";
import { AutoQualityGrading } from "@/components/screens/AutoQualityGrading";
import { BuyerIntentInsights } from "@/components/screens/BuyerIntentInsights";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";

function AppContent() {
  const { currentScreen, isAuthenticated } = useApp();

  const renderScreen = () => {
    switch (currentScreen) {
      case "language":
        return <LanguageSelection />;
      case "login-selection":
        return <LoginSelection />;
      case "producer-login":
        return <ProducerLogin />;
      case "buyer-login":
        return <BuyerLogin />;
      case "add-product":
        return <AddProduct />;
      case "product-details":
        return <ProductDetails />;
      case "seasonal-advisor":
        return <SeasonalAdvisor />;
      case "income-predictor":
        return <IncomePredictor />;
      case "negotiation":
        return <NegotiationAssistant />;
      case "demand-forecast":
        return <DemandForecast />;
      case "voice-assistant":
        return <VoiceAssistant />;
      case "alerts":
        return <Alerts />;
      case "crop-quality":
        return <CropQuality />;
      case "spoilage":
        return <Spoilage />;
      case "fraud-detection":
        return <FraudDetection />;
      case "waste-reduction":
        return <WasteReduction />;
      case "demand-map":
        return <DemandMap />;
      case "buyer-voice-search":
        return <BuyerVoiceSearch />;
      case "nearby-producers":
        return <NearbyProducers />;
      case "cost-optimization":
        return <CostOptimization />;
      case "buyer-crop-quality":
        return <BuyerCropQuality />;
      case "buyer-seasonal":
        return <BuyerSeasonalAdvisor />;
      case "buyer-demand":
        return <BuyerDemandIntelligence />;
      case "price-comparison":
        return <BuyerPriceComparison />;
      case "order-summary":
        return <OrderSummary />;
      case "history":
        return <BuyerHistory />;
      case "settings":
        return <BuyerSettings />;
      case "contact-details":
        return <ContactDetails />;
      case "chat":
        return <Chat />;
      case "producer-feedback":
        return <ProducerFeedbackHub />;
      case "advanced-ai-hub":
        return <AddProduct />;
      case "smart-harvest":
        return <SmartHarvestTiming />;
      case "waste-to-profit":
        return <WasteToProfitAdvisor />;
      case "farm-simulator":
        return <WhatIfFarmSimulator />;
      case "unsold-stock":
        return <UnsoldStockRescue />;
      case "auto-quality":
        return <AutoQualityGrading />;
      case "buyer-intent":
        return <BuyerIntentInsights />;
      default:
        return <LanguageSelection />;
    }
  };

  return (
    <div className="min-h-screen bg-green-50">
      <Header />
      <main className="container mx-auto px-4 py-8 pb-24">
        {renderScreen()}
      </main>
      {isAuthenticated && <BottomNav />}
    </div>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <AppProvider>
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
      <AppContent />
    </AppProvider>
  );
}