import type { Metadata } from "next"
import Header from "../components/Header"
import { Server, Shield, Activity, Share2, Code } from "lucide-react"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "API Portal - Qure Hospital",
  description: "Access Qure's AI triage infrastructure and integration services for hospitals.",
}

export default function ApiPortalPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="container mx-auto px-4 py-8 md:py-16 max-w-[1400px]">
        <div className="flex flex-col mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-black text-gray-900 mb-4">Qure Hospital API</h1>
          <p className="text-gray-500 text-lg md:text-xl max-w-3xl">
            Integrate our AI-powered triage infrastructure directly into your hospital systems. Scale your patient processing, reduce practitioner burnout, and prioritize critical cases with our enterprise-grade API.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <div className="p-6 md:p-8 border border-gray-200 rounded-2xl bg-white shadow-sm flex flex-col h-full">
            <Activity className="w-8 h-8 text-[#3cdd74] mb-6" />
            <h3 className="text-xl font-black text-gray-900 mb-3">Symptom Intelligence</h3>
            <p className="text-gray-600 flex-grow">
              Evaluate symptoms, determine urgency levels, and generate detailed reasoning reports explaining assessments before a patient reaches a doctor.
            </p>
          </div>

          <div className="p-6 md:p-8 border border-gray-200 rounded-2xl bg-white shadow-sm flex flex-col h-full">
            <Share2 className="w-8 h-8 text-[#3cdd74] mb-6" />
            <h3 className="text-xl font-black text-gray-900 mb-3">Pre-arrival Patient Data</h3>
            <p className="text-gray-600 flex-grow">
              Receive patient information transmitted via MediMap before arrival. Reduce intake time and accelerate emergency treatment seamlessly.
            </p>
          </div>

          <div className="p-6 md:p-8 border border-gray-200 rounded-2xl bg-white shadow-sm flex flex-col h-full">
            <Server className="w-8 h-8 text-[#3cdd74] mb-6" />
            <h3 className="text-xl font-black text-gray-900 mb-3">QIS Integration</h3>
            <p className="text-gray-600 flex-grow">
              Securely access combined health data from wearable devices (heart rate, blood oxygen, ECG) to build a unified patient profile prior to consultation.
            </p>
          </div>
        </div>

        <div className="bg-[#edfaf2] p-6 sm:p-10 md:p-16 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-8 md:gap-12">
          <div className="flex-1">
            <h2 className="text-3xl font-black text-gray-900 mb-4">Ready to upgrade your infrastructure?</h2>
            <p className="text-gray-600 text-lg mb-8 max-w-2xl">
              Subscribe to Qure Hospital to access our AI triage and integration services. Built for scale, security, and healthcare compliance. Final medical decisions always remain with your qualified professionals.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button className="bg-[#3cdd74] text-white hover:bg-[#2bb85e] px-6 sm:px-8 py-5 sm:py-6 rounded-xl text-base sm:text-lg font-bold flex items-center justify-center gap-2 w-full sm:w-auto">
                <Code className="w-5 h-5" />
                Get API Keys
              </Button>
              <Button variant="outline" className="px-6 sm:px-8 py-5 sm:py-6 rounded-xl text-base sm:text-lg font-bold border-gray-300 w-full sm:w-auto">
                Read Documentation
              </Button>
            </div>
          </div>
          <div className="hidden lg:flex w-48 h-48 bg-white rounded-full items-center justify-center shadow-sm border border-[#3cdd74]/20 flex-shrink-0">
            <Shield className="w-20 h-20 text-[#3cdd74]" />
          </div>
        </div>
      </main>
    </div>
  )
}
