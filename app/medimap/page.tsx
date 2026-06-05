import type { Metadata } from "next"
import Header from "../components/Header"
import Footer from "../components/Footer"
import dynamic from "next/dynamic"

const MediMap = dynamic(() => import("../components/MediMap"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="flex items-center gap-3 bg-white px-6 py-3 rounded-2xl shadow-lg">
        <div className="spinner" />
        <span className="text-gray-600 font-medium">Loading map...</span>
      </div>
    </div>
  ),
})

export const metadata: Metadata = {
  title: "MediMap - Qure",
  description: "Find hospitals and medical facilities near you with interactive OpenStreetMap integration.",
}

export default function MediMapPage() {
  return (
    <div className="min-h-screen bg-[#edfaf2]">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <MediMap />
      </main>
      <Footer />
    </div>
  )
}
