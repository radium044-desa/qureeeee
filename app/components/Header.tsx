"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export default function Header() {
  const pathname = usePathname()

  // Do not show the header on the landing page, as it has its own inline nav
  if (pathname === "/") return null

  return (
    <nav className="relative z-10 flex flex-wrap items-center justify-center gap-4 sm:gap-10 pt-8 pb-4 bg-transparent w-full">
      <Link
        href="/"
        className={`hover:text-[#2bb85e] transition-colors font-medium text-[15px] tracking-wide ${
          pathname === "/" ? "text-[#2bb85e]" : "text-gray-700"
        }`}
      >
        Home
      </Link>
      <Link
        href="/medimap"
        className={`hover:text-[#2bb85e] transition-colors font-medium text-[15px] tracking-wide ${
          pathname === "/medimap" ? "text-[#2bb85e]" : "text-gray-700"
        }`}
      >
        MediMap
      </Link>
      <Link
        href="/chatbot"
        className={`hover:text-[#2bb85e] transition-colors font-medium text-[15px] tracking-wide ${
          pathname === "/chatbot" ? "text-[#2bb85e]" : "text-gray-700"
        }`}
      >
        ChatBot
      </Link>
      <Link
        href="/symptoms"
        className={`hover:text-[#2bb85e] transition-colors font-medium text-[15px] tracking-wide ${
          pathname === "/symptoms" ? "text-[#2bb85e]" : "text-gray-700"
        }`}
      >
        Symptoms
      </Link>
      <Link
        href="/api-portal"
        className={`hover:text-[#2bb85e] transition-colors font-medium text-[15px] tracking-wide ${
          pathname === "/api-portal" ? "text-[#2bb85e]" : "text-gray-700"
        }`}
      >
        API
      </Link>
    </nav>
  )
}
