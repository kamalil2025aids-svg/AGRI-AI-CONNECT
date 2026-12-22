import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { AlertTriangle, ShieldAlert, Clock } from "lucide-react";

export function FakeListingDetector() {
  const { setCurrentScreen, selectedProduct } = useApp();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-red-50 rounded-2xl shadow-xl p-8 border-2 border-red-300 mb-6">
        <div className="text-center mb-6">
          <AlertTriangle className="w-16 h-16 text-red-600 mx-auto mb-3" />
          <h1 className="text-3xl font-bold text-red-700">
            ⚠ Suspicious Listing Detected!
          </h1>
        </div>

        <div className="bg-white rounded-xl p-6 space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Product:</span>
            <span className="font-semibold">{selectedProduct.name} {selectedProduct.emoji}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Quantity:</span>
            <span className="font-semibold">10,000 kg</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Expected Price:</span>
            <span className="font-semibold text-red-600">₹4/kg</span>
          </div>
        </div>

        <div className="mt-6 bg-red-100 rounded-xl p-4 text-center">
          <p className="text-red-700 font-semibold">Confidence Score</p>
          <p className="text-4xl font-black text-red-600">87% Suspicious</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
        <h3 className="font-bold text-gray-900 mb-3">Issues Found:</h3>
        <ul className="space-y-2 text-gray-700">
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full" />
            Price much lower than market
          </li>
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full" />
            Stock image used
          </li>
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full" />
            No farm location
          </li>
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full" />
            New farm registration
          </li>
        </ul>
      </div>

      <div className="bg-amber-50 rounded-2xl shadow-lg p-6 mb-6 border-l-4 border-amber-500">
        <div className="flex items-center gap-2 mb-2">
          <ShieldAlert className="w-5 h-5 text-amber-600" />
          <h3 className="font-bold text-amber-900">AI ACTION</h3>
        </div>
        <p className="text-amber-800">
          This listing is flagged and hidden from buyers.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-gray-600">Status</p>
            <p className="font-bold text-amber-600">Under Review</p>
          </div>
          <div className="text-right">
            <p className="text-gray-600">Expected Resolution</p>
            <p className="font-bold text-gray-800 flex items-center gap-1">
              <Clock className="w-4 h-4" /> 2 hours
            </p>
          </div>
        </div>
      </div>

      <Button
        onClick={() => setCurrentScreen("waste-reduction")}
        className="w-full bg-red-600 hover:bg-red-700 text-white py-4 text-lg font-semibold rounded-xl"
      >
        Report to Admin
      </Button>
    </div>
  );
}