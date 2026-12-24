import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { TrendingDown, ArrowRight } from "lucide-react";

export function CostOptimization() {
  const { setCurrentScreen, selectedProduct } = useApp();

  const sellers = [
    { name: "Jayaraj", location: "Pollachi", product: "₹28", transport: "₹1", total: "₹29", best: true },
    { name: "Kumar", location: "Coimbatore", product: "₹27", transport: "₹3", total: "₹30", best: false },
    { name: "Ravi", location: "Tirupur", product: "₹25", transport: "₹8", total: "₹33", best: false },
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-bold text-green-900 mb-2">AI Cost Optimization</h1>
        <p className="text-green-700 mb-6 flex items-center gap-1.5">
          <span>You asked: 1 kg {selectedProduct.name}</span>
          <span>{selectedProduct.emoji}</span>
        </p>

        <div className="overflow-x-auto mb-6">
          <table className="w-full">
            <thead>
              <tr className="bg-green-50">
                <th className="p-3 text-left text-green-900">Seller</th>
                <th className="p-3 text-left text-green-900">Product Price</th>
                <th className="p-3 text-left text-green-900">Transport</th>
                <th className="p-3 text-left text-green-900">Total Cost</th>
              </tr>
            </thead>
            <tbody>
              {sellers.map((seller, idx) => (
                <tr key={idx} className={seller.best ? "bg-amber-50" : "border-b border-gray-100"}>
                  <td className="p-3 font-medium">
                    {seller.name}
                    {seller.best && <span className="ml-2 text-amber-600">★</span>}
                  </td>
                  <td className="p-3">{seller.product}</td>
                  <td className="p-3">{seller.transport}</td>
                  <td className="p-3 font-bold">{seller.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-green-50 rounded-xl p-6 mb-6">
          <h3 className="font-bold text-green-900 mb-2">Recommended Seller</h3>
          <p className="text-green-800 font-semibold">Jayaraj (Pollachi)</p>
          <p className="text-green-700 mt-1">Lowest total cost including transport.</p>
        </div>

        <div className="bg-amber-50 rounded-xl p-6 mb-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <TrendingDown className="w-6 h-6 text-amber-600" />
            <p className="text-amber-700 font-semibold">You Save</p>
          </div>
          <p className="text-4xl font-bold text-amber-600">₹4</p>
        </div>

        <Button
          onClick={() => setCurrentScreen("order-summary")}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg font-semibold rounded-xl flex items-center justify-center gap-2"
        >
          See Summary
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}