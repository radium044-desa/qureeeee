"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Mic, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useState } from "react"

export default function Header() {
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center space-x-2">
          <div className="rounded-full bg-green-600 p-2">
            <div className="h-6 w-6 rounded-full bg-white" />
          </div>
          <span className="text-xl md:text-2xl font-bold text-green-800">Qure</span>
        </Link>

        {/* Desktop Search */}
        <div className="hidden md:flex flex-1 max-w-2xl mx-8">
          <div className="relative w-full">
            <Input
              type="search"
              placeholder="Search your symptoms"
              className="w-full pl-4 pr-12 h-11 bg-green-100/50 border-green-200 focus:border-green-300 focus:ring-green-300"
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600 hover:text-green-700 transition-colors">
              <Mic className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-4">
          <Link
            href="/"
            className={`text-gray-700 hover:text-green-600 transition-colors ${pathname === "/" ? "font-bold" : ""}`}
          >
            Home
          </Link>
          <Link
            href="/calendar"
            className={`text-gray-700 hover:text-green-600 transition-colors ${pathname === "/calendar" ? "font-bold" : ""}`}
          >
            Calendar
          </Link>
          <Link
            href="/allergy"
            className={`text-gray-700 hover:text-green-600 transition-colors ${pathname === "/allergy" ? "font-bold" : ""}`}
          >
            Allergy
          </Link>
          <Link
            href="/chatbot"
            className={`text-gray-700 hover:text-green-600 transition-colors ${pathname === "/chatbot" ? "font-bold" : ""}`}
          >
            ChatBot
          </Link>
          <Link
            href="/symptoms"
            className={`text-gray-700 hover:text-green-600 transition-colors ${pathname === "/symptoms" ? "font-bold" : ""}`}
          >
            Symptoms
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </Button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t bg-white/95 backdrop-blur-xl">
          <div className="container px-4 py-4 space-y-4">
            {/* Mobile Search */}
            <div className="relative">
              <Input
                type="search"
                placeholder="Search your symptoms"
                className="w-full pl-4 pr-12 h-11 bg-green-100/50 border-green-200 focus:border-green-300 focus:ring-green-300"
              />
              <button className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600 hover:text-green-700 transition-colors">
                <Mic className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile Navigation */}
            <nav className="flex flex-col space-y-2">
              <Link
                href="/"
                className={`px-3 py-2 rounded-md text-gray-700 hover:text-green-600 hover:bg-green-50 transition-colors ${pathname === "/" ? "font-bold bg-green-50 text-green-600" : ""}`}
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                href="/calendar"
                className={`px-3 py-2 rounded-md text-gray-700 hover:text-green-600 hover:bg-green-50 transition-colors ${pathname === "/calendar" ? "font-bold bg-green-50 text-green-600" : ""}`}
                onClick={() => setIsMenuOpen(false)}
              >
                Calendar
              </Link>
              <Link
                href="/allergy"
                className={`px-3 py-2 rounded-md text-gray-700 hover:text-green-600 hover:bg-green-50 transition-colors ${pathname === "/allergy" ? "font-bold bg-green-50 text-green-600" : ""}`}
                onClick={() => setIsMenuOpen(false)}
              >
                Allergy
              </Link>
              <Link
                href="/chatbot"
                className={`px-3 py-2 rounded-md text-gray-700 hover:text-green-600 hover:bg-green-50 transition-colors ${pathname === "/chatbot" ? "font-bold bg-green-50 text-green-600" : ""}`}
                onClick={() => setIsMenuOpen(false)}
              >
                ChatBot
              </Link>
              <Link
                href="/symptoms"
                className={`px-3 py-2 rounded-md text-gray-700 hover:text-green-600 hover:bg-green-50 transition-colors ${pathname === "/symptoms" ? "font-bold bg-green-50 text-green-600" : ""}`}
                onClick={() => setIsMenuOpen(false)}
              >
                Symptoms
              </Link>
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}
