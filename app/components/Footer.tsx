import Link from "next/link"

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-6">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <h3 className="text-xl font-bold">Qure</h3>
            <p className="text-sm text-gray-400">Your AI-powered medical assistant</p>
          </div>
          <nav className="flex flex-wrap justify-center gap-3 md:gap-4">
            <Link href="/" className="text-gray-400 hover:text-[#3cdd74] transition-colors text-sm md:text-base">
              Home
            </Link>
            <Link href="/medimap" className="text-gray-400 hover:text-[#3cdd74] transition-colors text-sm md:text-base">
              MediMap
            </Link>
            <Link href="/chatbot" className="text-gray-400 hover:text-[#3cdd74] transition-colors text-sm md:text-base">
              ChatBot
            </Link>
            <Link href="/symptoms" className="text-gray-400 hover:text-[#3cdd74] transition-colors text-sm md:text-base">
              Symptoms
            </Link>
          </nav>
        </div>
        <div className="mt-6 text-center text-xs md:text-sm text-gray-400">
          <p className="mt-2">
            Disclaimer: Qure is not a substitute for professional medical advice, diagnosis, or treatment.
          </p>
        </div>
      </div>
    </footer>
  )
}
