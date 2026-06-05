import type { Metadata } from "next"
import Header from "../components/Header"
import Footer from "../components/Footer"
import MedicalCalendar from "../components/MedicalCalendar"

export const metadata: Metadata = {
  title: "Medical Calendar - Qure",
  description: "Smart medical calendar with AI-powered appointment scheduling and medication tracking.",
}

export default function CalendarPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <MedicalCalendar />
      </main>
      <Footer />
    </div>
  )
}
