import type { Metadata } from "next"
import Header from "../components/Header"
import Footer from "../components/Footer"
import AIChatBot from "../components/AIChatBot"

export const metadata: Metadata = {
  title: "AI Health Assistant - Qure",
  description: "24/7 intelligent health companion providing personalized advice and guidance.",
}

export default function ChatbotPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <AIChatBot />
      </main>
      <Footer />
    </div>
  )
}
