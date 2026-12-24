import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { Phone, MessageCircle, Mail, MapPin, CheckCircle } from "lucide-react";

export function ContactDetails() {
  const { setCurrentScreen, selectedSeller } = useApp();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-green-900">Contact Details</h1>
        <p className="text-green-700 mt-2">Producer / Seller Information</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
        <div className="text-center mb-6">
          <div className="w-24 h-24 bg-green-100 rounded-full mx-auto flex items-center justify-center mb-3">
            <span className="text-5xl">{selectedSeller.avatar}</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">{selectedSeller.name}</h2>
          <div className="flex items-center justify-center gap-1 text-green-600 mt-1">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm font-semibold">Verified Producer</span>
          </div>
          <span className="inline-block mt-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
            ● Online now · {selectedSeller.price}
          </span>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-4">
            <Phone className="w-5 h-5 text-green-700" />
            <div>
              <p className="text-sm text-gray-500">Phone</p>
              <p className="font-semibold">{selectedSeller.phone}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-4">
            <MessageCircle className="w-5 h-5 text-green-700" />
            <div>
              <p className="text-sm text-gray-500">WhatsApp</p>
              <p className="font-semibold">{selectedSeller.phone}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-4">
            <Mail className="w-5 h-5 text-green-700" />
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="font-semibold">{selectedSeller.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-4">
            <MapPin className="w-5 h-5 text-green-700" />
            <div>
              <p className="text-sm text-gray-500">Location</p>
              <p className="font-semibold">{selectedSeller.location}</p>
            </div>
          </div>
        </div>
      </div>

      <Button
        onClick={() => setCurrentScreen("chat")}
        className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-semibold rounded-xl"
      >
        Contact Now
      </Button>
    </div>
  );
}