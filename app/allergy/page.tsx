import type { Metadata } from "next"
import Header from "../components/Header"
import Footer from "../components/Footer"
import AllergyTool from "../components/AllergyTool"

export const metadata: Metadata = {
  title: "Allergy Manager - Qure",
  description: "Advanced allergy tracking with AI-powered cross-reaction analysis and safety recommendations.",
}

export default function AllergyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-pink-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <AllergyTool />
      </main>
      <Footer />
    </div>
  )
}
