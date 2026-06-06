"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import {
  MapPin,
  MessageSquare,
  Search,
  Heart,
  Brain,
  Activity,
  ArrowRight,
  Database,
  Lock,
  Smartphone,
  ChevronDown,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"

const FeatureCard = ({ icon: Icon, title, description, href, delay }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay }}
    whileHover={{ y: -6, scale: 1.01 }}
    className="group h-full"
  >
    <Link href={href}>
      <Card className="h-full bg-white border border-[#3cdd74]/15 shadow-sm hover:shadow-xl hover:border-[#3cdd74]/40 transition-all duration-500 overflow-hidden relative rounded-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-[#3cdd74]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <CardContent className="p-8 relative z-10 h-full flex flex-col">
          <div className="w-14 h-14 rounded-2xl bg-[#3cdd74]/10 flex items-center justify-center mb-6 group-hover:bg-[#3cdd74]/20 group-hover:scale-110 transition-all duration-300">
            <Icon className="w-7 h-7 text-[#3cdd74]" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-3">{title}</h3>
          <p className="text-gray-500 leading-relaxed flex-grow text-[15px]">{description}</p>
          <div className="mt-6 flex items-center text-[#3cdd74] group-hover:text-[#2bb85e] transition-colors font-medium">
            <span>Explore</span>
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </div>
        </CardContent>
      </Card>
    </Link>
  </motion.div>
)

export default function Home() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className="min-h-screen">
      {/* ============================================
          HERO SECTION — Full viewport, matching reference
          ============================================ */}
      <section className="hero-section">
        {/* Squiggle background asset */}
        <img
          src="/squiggles.jpg"
          alt=""
          aria-hidden="true"
          className="hero-squiggle hero-squiggle-full"
          draggable={false}
        />

        {/* Inline navigation for the hero (About / Info / Tools) */}
        <nav className="relative z-10 flex flex-wrap items-center justify-center gap-6 sm:gap-10 pt-8 pb-4 px-4">
          <Link
            href="#about"
            className="text-gray-700 hover:text-[#2bb85e] transition-colors font-medium text-[15px] tracking-wide"
          >
            About
          </Link>
          <Link
            href="#info"
            className="text-gray-700 hover:text-[#2bb85e] transition-colors font-medium text-[15px] tracking-wide"
          >
            Info
          </Link>
          <Link
            href="#features"
            className="text-gray-700 hover:text-[#2bb85e] transition-colors font-medium text-[15px] tracking-wide"
          >
            Tools
          </Link>
        </nav>

        {/* Centred hero text */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-center"
          >
            <h1 className="text-4xl sm:text-6xl md:text-8xl font-black leading-tight mb-2 text-gray-900">
              Welcome to
            </h1>
            <h1 className="text-4xl sm:text-6xl md:text-8xl font-black leading-tight text-[#3cdd74] italic">
              Qure
            </h1>
            <p className="mt-6 text-lg md:text-xl text-gray-500 italic font-medium">
              &ldquo;Healthcare made efficient&rdquo;
            </p>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="mt-16 animate-bounce-down cursor-pointer"
            onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}
          >
            <ChevronDown className="w-8 h-8 text-[#3cdd74]" />
          </motion.div>
        </div>
      </section>

      {/* ============================================
          ABOUT SECTION
          ============================================ */}
      <section id="about" className="py-24 bg-white">
        <div className="w-full max-w-[1400px] 2xl:max-w-[1800px] mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto text-center"
          >
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-8">
              Your Health, <span className="text-[#3cdd74]">Reimagined</span>
            </h2>
            <p className="text-lg text-gray-500 leading-relaxed">
              Qure is your intelligent health companion powered by advanced AI.
              Get personalized insights, find nearby hospitals, track symptoms, and make
              informed health decisions — all in one place, all on your device.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ============================================
          FEATURES SECTION (3 cards: MediMap, ChatBot, Symptoms)
          ============================================ */}
      <section id="features" className="py-24 bg-[#edfaf2]">
        <div className="w-full max-w-[1400px] 2xl:max-w-[1800px] mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">
              Powerful Health Tools
            </h2>
            <p className="text-lg text-gray-500 max-w-4xl mx-auto">
              A focused suite of tools designed to help you manage your health with precision and confidence.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full mx-auto">
            <FeatureCard
              icon={MapPin}
              title="MediMap"
              description="Find hospitals and medical facilities near you with an interactive map. Get directions and contact information instantly."
              href="/medimap"
              delay={0.1}
            />

            <FeatureCard
              icon={MessageSquare}
              title="AI Health Assistant"
              description="Your 24/7 intelligent health companion providing personalized advice, answering questions, and guiding your wellness journey."
              href="/chatbot"
              delay={0.2}
            />

            <FeatureCard
              icon={Search}
              title="Symptom Intelligence"
              description="Advanced symptom analysis with AI-powered insights, likelihood assessments, and guidance on when to seek medical care."
              href="/symptoms"
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* ============================================
          PRIVACY & DATA SECTION
          ============================================ */}
      <section id="info" className="py-24 bg-white">
        <div className="w-full max-w-[1400px] 2xl:max-w-[1800px] mx-auto px-4 md:px-8">
          <div className="w-full mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">
                Your Data, Your Control
              </h2>
              <p className="text-lg text-gray-500 max-w-4xl mx-auto">
                Built with privacy-first principles. Your health data stays on your device with
                advanced local storage and optional cloud sync.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center xl:gap-24">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="space-y-8"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-[#edfaf2] rounded-xl flex items-center justify-center flex-shrink-0">
                    <Database className="w-6 h-6 text-[#3cdd74]" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Local Storage</h3>
                    <p className="text-gray-500">
                      All your health data is stored locally using localStorage for maximum privacy and offline access.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-[#edfaf2] rounded-xl flex items-center justify-center flex-shrink-0">
                    <Lock className="w-6 h-6 text-[#3cdd74]" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Privacy First</h3>
                    <p className="text-gray-500">
                      Your personal health information never leaves your device unless you explicitly choose to share it.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-[#edfaf2] rounded-xl flex items-center justify-center flex-shrink-0">
                    <Smartphone className="w-6 h-6 text-[#3cdd74]" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Offline Ready</h3>
                    <p className="text-gray-500">
                      Access your health data anytime, anywhere. Works completely offline with smart sync when online.
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm">
                  <h3 className="text-3xl font-black text-gray-900 mb-6">Advanced AI Health Intelligence</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Brain className="w-6 h-6 text-[#3cdd74]" />
                        <span className="font-semibold text-gray-700">Sarvam AI Integration</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <MapPin className="w-6 h-6 text-[#3cdd74]" />
                        <span className="font-semibold text-gray-700">Hospital Finder</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Activity className="w-6 h-6 text-[#3cdd74]" />
                        <span className="font-semibold text-gray-700">Symptom Analysis</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Search className="w-6 h-6 text-[#3cdd74]" />
                        <span className="font-semibold text-gray-700">Nearby Facilities</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <MessageSquare className="w-6 h-6 text-[#3cdd74]" />
                        <span className="font-semibold text-gray-700">Personalized Insights</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Heart className="w-6 h-6 text-[#3cdd74]" />
                        <span className="font-semibold text-gray-700">Health Tracking</span>
                      </div>
                    </div>
                  </div>
                  <Link href="#features" passHref>
                    <Button className="bg-[#3cdd74] text-white hover:bg-[#2bb85e] font-semibold mt-6 w-full sm:w-auto rounded-xl">
                      Start Your Health Journey
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

          </div>
  )
}


