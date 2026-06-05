import type { Metadata } from "next"
import Header from "../components/Header"
import Footer from "../components/Footer"
import SymptomSearch from "../components/SymptomSearch"

export const metadata: Metadata = {
  title: "Symptom Intelligence - Qure",
  description: "Advanced AI-powered symptom analysis with likelihood assessments and medical guidance.",
}

export default function SymptomsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <SymptomSearch />
      </main>
      <Footer />
    </div>
  )
}
