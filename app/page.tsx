"use client"

import { useEffect, useState } from "react"
import Header from "./components/Header"
import Footer from "./components/Footer"
import { motion } from "framer-motion"
import {
  Calendar,
  Shield,
  MessageSquare,
  Search,
  Heart,
  Brain,
  Activity,
  Award,
  Zap,
  ArrowRight,
  Play,
  Database,
  Lock,
  Smartphone,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"

const FeatureCard = ({ icon: Icon, title, description, href, gradient, delay }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay }}
    whileHover={{ y: -8, scale: 1.02 }}
    className="group h-full"
  >
    <Link href={href}>
      <Card
        className={`h-full bg-gradient-to-br ${gradient} border-0 shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden relative`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <CardContent className="p-8 relative z-10 h-full flex flex-col">
          <div
            className={`w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
          >
            <Icon className="w-7 h-7 text-white" />
          </div>
          <h3 className="text-xl font-bold text-white mb-4">{title}</h3>
          <p className="text-white/90 leading-relaxed flex-grow">{description}</p>
          <div className="mt-6 flex items-center text-white/80 group-hover:text-white transition-colors">
            <span className="font-medium">Explore feature</span>
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </div>
        </CardContent>
      </Card>
    </Link>
  </motion.div>
)

const StatCard = ({ number, label, icon: Icon, gradient }: any) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.6 }}
    className="text-center"
  >
    <div
      className={`w-20 h-20 mx-auto mb-4 bg-gradient-to-br ${gradient} rounded-2xl flex items-center justify-center shadow-lg`}
    >
      <Icon className="w-10 h-10 text-white" />
    </div>
    <div className="text-3xl font-bold text-gray-800 mb-2">{number}</div>
    <div className="text-gray-600 font-medium">{label}</div>
  </motion.div>
)

export default function Home() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-600/5 via-blue-600/5 to-purple-600/5" />
        <div className="container mx-auto px-4 py-20 md:py-32 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-5xl mx-auto"
          >
            <div className="inline-flex items-center px-4 py-2 bg-green-100 rounded-full text-green-800 text-sm font-medium mb-8">
              <Zap className="w-4 h-4 mr-2" />
              AI-Powered Medical Assistant
            </div>

            <h1 className="text-5xl md:text-7xl font-black mb-8 leading-tight">
              <span className="bg-gradient-to-r from-purple-600 via-blue-600 to-green-600 bg-clip-text text-transparent">
                Welcome to Qure
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-600 mb-12 leading-relaxed max-w-4xl mx-auto">
              Your intelligent health companion powered by advanced AI. Get personalized insights, track your wellness
              journey, and make informed health decisions with confidence.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
              <Link href="#features" passHref>
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300"
                >
                  Get Started Free
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Button
                variant="outline"
                size="lg"
                className="border-2 border-gray-300 hover:border-green-600 px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-300 bg-white/80 backdrop-blur-sm"
                onClick={() => window.open("https://www.youtube.com/watch?v=dQw4w9WgXcQ", "_blank")}
              >
                <Play className="w-5 h-5 mr-2" />
                Watch Demo
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              <StatCard
                number="AI"
                label="Powered Intelligence"
                icon={Brain}
                gradient="from-purple-500 to-purple-600"
              />
              <StatCard number="24/7" label="Always Available" icon={Activity} gradient="from-blue-500 to-blue-600" />
              <StatCard number="Secure" label="Data Protection" icon={Lock} gradient="from-green-500 to-green-600" />
              <StatCard number="Offline" label="Data Storage" icon={Database} gradient="from-teal-500 to-teal-600" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 relative">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">Powerful Health Tools</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Comprehensive suite of AI-powered tools designed to help you manage your health with precision and
              confidence.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            <FeatureCard
              icon={Calendar}
              title="Smart Medical Calendar"
              description="AI-powered appointment scheduling with intelligent reminders, medication tracking, and personalized preparation tips for every visit."
              href="/calendar"
              gradient="from-blue-500 to-blue-700"
              delay={0.1}
            />

            <FeatureCard
              icon={Shield}
              title="Advanced Allergy Manager"
              description="Comprehensive allergy tracking with cross-reaction analysis, emergency protocols, and personalized safety recommendations."
              href="/allergy"
              gradient="from-red-500 to-red-700"
              delay={0.2}
            />

            <FeatureCard
              icon={MessageSquare}
              title="AI Health Assistant"
              description="24/7 intelligent health companion providing personalized advice, answering questions, and guiding your wellness journey."
              href="/chatbot"
              gradient="from-green-500 to-green-700"
              delay={0.3}
            />

            <FeatureCard
              icon={Search}
              title="Symptom Intelligence"
              description="Advanced symptom analysis with AI-powered insights, likelihood assessments, and guidance on when to seek medical care."
              href="/symptoms"
              gradient="from-purple-500 to-purple-700"
              delay={0.4}
            />
          </div>
        </div>
      </section>

      {/* Privacy & Data Section */}
      <section className="py-24 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">Your Data, Your Control</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Built with privacy-first principles. Your health data stays on your device with advanced local storage
                and optional cloud sync.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="space-y-8"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Database className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Local Storage</h3>
                    <p className="text-gray-600">
                      All your health data is stored locally using localStorage for maximum privacy and offline access.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Lock className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Privacy First</h3>
                    <p className="text-gray-600">
                      Your personal health information never leaves your device unless you explicitly choose to share
                      it.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Smartphone className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Offline Ready</h3>
                    <p className="text-gray-600">
                      Access your health data anytime, anywhere. Works completely offline with smart sync when online.
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
                <div className="bg-gradient-to-br from-green-400 to-blue-600 rounded-3xl p-8 text-white shadow-2xl">
                  <h3 className="text-3xl font-bold mb-6">Advanced AI Health Intelligence</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Brain className="w-6 h-6 text-green-200" />
                        <span className="font-semibold">Custom LLaMa AI Integration</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Shield className="w-6 h-6 text-green-200" />
                        <span className="font-semibold">Allergy Cross-Reference</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Activity className="w-6 h-6 text-green-200" />
                        <span className="font-semibold">Symptom Analysis</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Calendar className="w-6 h-6 text-green-200" />
                        <span className="font-semibold">Smart Scheduling</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Award className="w-6 h-6 text-green-200" />
                        <span className="font-semibold">Personalized Insights</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Heart className="w-6 h-6 text-green-200" />
                        <span className="font-semibold">Health Tracking</span>
                      </div>
                    </div>
                  </div>
                  <Link href="#features" passHref>
                    <Button className="bg-white text-green-600 hover:bg-gray-100 font-semibold mt-6 w-full sm:w-auto">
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

      <Footer />
    </div>
  )
}
