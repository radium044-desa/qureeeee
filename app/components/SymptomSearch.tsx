"use client"

import { useState, useEffect } from "react"
import { Search, AlertTriangle, Clock, BookOpen, Phone, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { storage } from "../lib/storage"
import { motion } from "framer-motion"
import MarkdownRenderer from "./MarkdownRenderer"
import VoiceSearch from "./VoiceSearch"

interface SymptomResult {
  possibleCauses: {
    cause: string
    likelihood: string
  }[]
  whenToSeekMedicalAttention: string
}

interface SymptomHistory {
  id: string
  symptom: string
  result: SymptomResult
  timestamp: Date
  severity: "low" | "medium" | "high"
}

export default function SymptomSearch() {
  const [searchTerm, setSearchTerm] = useState("")
  const [searchResults, setSearchResults] = useState<SymptomResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchProgress, setSearchProgress] = useState(0)
  const [history, setHistory] = useState<SymptomHistory[]>([])
  const [showEmergencyDialog, setShowEmergencyDialog] = useState(false)
  const [emergencySearchTerm, setEmergencySearchTerm] = useState("")

  // Common symptoms for quick search
  const commonSymptoms = [
    "Headache",
    "Fever",
    "Cough",
    "Sore throat",
    "Fatigue",
    "Nausea",
    "Chest pain",
    "Shortness of breath",
    "Dizziness",
    "Back pain",
    "Stomach pain",
    "Joint pain",
  ]

  // Emergency symptoms that require immediate attention
  const emergencySymptoms = [
    "chest pain",
    "difficulty breathing",
    "severe headache",
    "stroke symptoms",
    "severe bleeding",
    "unconsciousness",
    "severe allergic reaction",
  ]

  useEffect(() => {
    loadHistory()
  }, [])

  const loadHistory = () => {
    try {
      const savedHistory = storage.load("symptomHistory")
      if (savedHistory) {
        setHistory(
          savedHistory.map((item: any) => ({
            ...item,
            timestamp: new Date(item.timestamp),
          })),
        )
      }
    } catch (error) {
      console.error("Failed to load symptom history:", error)
    }
  }

  const saveToHistory = (symptom: string, result: SymptomResult) => {
    const historyItem: SymptomHistory = {
      id: Date.now().toString(),
      symptom,
      result,
      timestamp: new Date(),
      severity: result.possibleCauses.some(
        (cause) =>
          cause.likelihood.toLowerCase().includes("high") || cause.likelihood.toLowerCase().includes("very likely"),
      )
        ? "high"
        : result.possibleCauses.some(
              (cause) =>
                cause.likelihood.toLowerCase().includes("medium") || cause.likelihood.toLowerCase().includes("likely"),
            )
          ? "medium"
          : "low",
    }

    const updatedHistory = [historyItem, ...history].slice(0, 50)
    setHistory(updatedHistory)

    try {
      storage.save("symptomHistory", updatedHistory)
    } catch (error) {
      console.error("Failed to save symptom history:", error)
    }
  }

  const checkForEmergencySymptoms = (symptom: string) => {
    return emergencySymptoms.some((emergency) => symptom.toLowerCase().includes(emergency.toLowerCase()))
  }

  const handleSearch = async (symptomToSearch?: string, forceSearch = false) => {
    const symptom = symptomToSearch || searchTerm
    if (!symptom.trim()) return

    if (checkForEmergencySymptoms(symptom) && !forceSearch) {
      setEmergencySearchTerm(symptom) // Store the search term
      setShowEmergencyDialog(true)
      return
    }

    setIsLoading(true)
    setError(null)
    setSearchProgress(0)

    const progressInterval = setInterval(() => {
      setSearchProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + 15
      })
    }, 300)

    try {
      const response = await fetch("/api/symptom-search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ symptom }),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch results")
      }

      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }

      setSearchResults(data)
      setSearchProgress(100)
      saveToHistory(symptom, data)
    } catch (error) {
      console.error("Error:", error)
      setError("An error occurred while searching for symptoms. Please try again.")
      setSearchResults(null)
    }

    clearInterval(progressInterval)
    setIsLoading(false)
    if (!symptomToSearch) setSearchTerm("")
  }

  const handleVoiceResult = (transcript: string) => {
    setSearchTerm(transcript)
    handleSearch(transcript)
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "from-red-500 to-red-600"
      case "medium":
        return "from-orange-500 to-orange-600"
      case "low":
        return "from-green-500 to-green-600"
      default:
        return "from-gray-500 to-gray-600"
    }
  }

  const getLikelihoodColor = (likelihood: string) => {
    const lower = likelihood.toLowerCase()
    if (lower.includes("very likely") || lower.includes("high")) return "bg-red-100 text-red-800 border-red-200"
    if (lower.includes("likely") || lower.includes("medium")) return "bg-orange-100 text-orange-800 border-orange-200"
    if (lower.includes("possible")) return "bg-yellow-100 text-yellow-800 border-yellow-200"
    return "bg-green-100 text-green-800 border-green-200"
  }

  const exportHistory = () => {
    const exportData = {
      history,
      exportDate: new Date().toISOString(),
      totalSearches: history.length,
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `qure-symptom-history-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 md:mb-6 gap-4">
            <div className="flex items-center">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-purple-500 to-purple-700 rounded-2xl flex items-center justify-center mr-3 md:mr-4 shadow-lg">
                <Search className="w-6 h-6 md:w-8 md:h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-4xl font-bold text-gray-800">Symptom Intelligence</h1>
                <p className="text-gray-600 text-sm md:text-base">AI-powered symptom analysis and medical guidance</p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={exportHistory}
                variant="outline"
                disabled={history.length === 0}
                size="sm"
                className="flex-1 sm:flex-none bg-transparent"
              >
                <Download className="w-4 h-4 mr-2" />
                Export History
              </Button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mb-6 md:mb-8">
            <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
              <CardContent className="p-4 md:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-xs md:text-sm">Total Searches</p>
                    <p className="text-xl md:text-2xl font-bold">{history.length}</p>
                  </div>
                  <Search className="w-6 h-6 md:w-8 md:h-8 text-purple-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
              <CardContent className="p-4 md:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-xs md:text-sm">This Week</p>
                    <p className="text-xl md:text-2xl font-bold">
                      {
                        history.filter((h) => {
                          const weekAgo = new Date()
                          weekAgo.setDate(weekAgo.getDate() - 7)
                          return h.timestamp >= weekAgo
                        }).length
                      }
                    </p>
                  </div>
                  <Clock className="w-6 h-6 md:w-8 md:h-8 text-blue-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
              <CardContent className="p-4 md:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-xs md:text-sm">Low Risk</p>
                    <p className="text-xl md:text-2xl font-bold">
                      {history.filter((h) => h.severity === "low").length}
                    </p>
                  </div>
                  <BookOpen className="w-6 h-6 md:w-8 md:h-8 text-green-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white border-0">
              <CardContent className="p-4 md:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-100 text-xs md:text-sm">High Priority</p>
                    <p className="text-xl md:text-2xl font-bold">
                      {history.filter((h) => h.severity === "high").length}
                    </p>
                  </div>
                  <AlertTriangle className="w-6 h-6 md:w-8 md:h-8 text-red-200" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <Tabs defaultValue="search" className="space-y-4 md:space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white shadow-lg rounded-xl p-1">
            <TabsTrigger value="search" className="rounded-lg text-xs md:text-sm">
              Symptom Search
            </TabsTrigger>
            <TabsTrigger value="history" className="rounded-lg text-xs md:text-sm">
              Search History
            </TabsTrigger>
            <TabsTrigger value="emergency" className="rounded-lg text-xs md:text-sm">
              Emergency Guide
            </TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-4 md:space-y-6">
            {/* Search Interface */}
            <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl md:text-2xl text-center">Describe Your Symptoms</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 md:space-y-6">
                <div className="flex flex-col sm:flex-row items-center gap-3 md:gap-4">
                  <div className="flex-1 relative w-full">
                    <Input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Enter your symptoms (e.g., headache, fever, cough)..."
                      className="py-3 md:py-4 text-base md:text-lg rounded-xl border-2 focus:border-purple-300 w-full pr-12"
                      onKeyPress={(e) => e.key === "Enter" && !isLoading && handleSearch()}
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <VoiceSearch onResult={handleVoiceResult} />
                    </div>
                  </div>
                  <Button
                    onClick={() => handleSearch()}
                    disabled={isLoading || !searchTerm.trim()}
                    size="lg"
                    className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 px-6 md:px-8 py-3 md:py-4 rounded-xl w-full sm:w-auto"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Search className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                        Analyze
                      </>
                    )}
                  </Button>
                </div>

                {isLoading && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Analyzing symptoms...</span>
                      <span className="text-sm text-gray-600">{searchProgress}%</span>
                    </div>
                    <Progress value={searchProgress} className="bg-purple-100" />
                  </div>
                )}

                {/* Quick Symptom Buttons */}
                <div className="space-y-3">
                  <p className="text-sm font-medium text-gray-600">Common symptoms:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {commonSymptoms.map((symptom) => (
                      <Button
                        key={symptom}
                        variant="outline"
                        size="sm"
                        onClick={() => handleSearch(symptom)}
                        className="hover:bg-purple-50 hover:border-purple-300 text-xs md:text-sm"
                        disabled={isLoading}
                      >
                        {symptom}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Error Display */}
            {error && (
              <Card className="border-red-200 bg-red-50 shadow-xl">
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-center gap-3 text-red-800">
                    <AlertTriangle className="w-5 h-5 md:w-6 md:h-6" />
                    <span className="font-medium text-sm md:text-base">{error}</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Results Display */}
            {searchResults && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6"
              >
                <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-blue-600 text-lg md:text-xl">
                      <BookOpen className="w-4 h-4 md:w-5 md:h-5" />
                      Possible Causes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 md:space-y-4">
                      {searchResults.possibleCauses.map((cause, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="p-3 md:p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-2">
                            <h4 className="font-semibold text-gray-800 text-sm md:text-base">{cause.cause}</h4>
                            <Badge className={`${getLikelihoodColor(cause.likelihood)} border text-xs w-fit`}>
                              {cause.likelihood}
                            </Badge>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-orange-600 text-lg md:text-xl">
                      <Clock className="w-4 h-4 md:w-5 md:h-5" />
                      When to Seek Medical Attention
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="p-3 md:p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-200 mb-4 md:mb-6">
                      <div className="text-sm md:text-base">
                        <MarkdownRenderer content={searchResults.whenToSeekMedicalAttention} />
                      </div>
                    </div>
                    <div className="p-3 md:p-4 bg-red-100 rounded-xl border border-red-200">
                      <h4 className="font-semibold text-red-800 mb-2 flex items-center gap-2 text-sm md:text-base">
                        <Phone className="w-4 h-4" />
                        Emergency Contacts
                      </h4>
                      <div className="space-y-2 text-xs md:text-sm">
                        <div className="flex justify-between">
                          <span className="text-red-700">Emergency Services:</span>
                          <span className="font-bold text-red-800">112</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-red-700">Poison Control:</span>
                          <span className="font-bold text-red-800">1-800-222-1222</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* No Results State */}
            {!searchResults && !isLoading && !error && (
              <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-8 md:p-12 text-center">
                  <Search className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg md:text-xl font-semibold text-gray-600 mb-2">Ready to Help</h3>
                  <p className="text-gray-500 text-sm md:text-base">
                    Enter your symptoms above or use voice search to get AI-powered analysis and recommendations.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-4 md:space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
              {history.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm h-full">
                    <CardHeader className="pb-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <CardTitle className="text-base md:text-lg truncate">{item.symptom}</CardTitle>
                        <Badge
                          className={`bg-gradient-to-r ${getSeverityColor(item.severity)} text-white border-0 text-xs w-fit`}
                        >
                          {item.severity}
                        </Badge>
                      </div>
                      <p className="text-xs md:text-sm text-gray-500">{item.timestamp.toLocaleString()}</p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <h4 className="font-semibold text-xs md:text-sm text-gray-700 mb-2">Top Causes:</h4>
                          <div className="space-y-1">
                            {item.result.possibleCauses.slice(0, 2).map((cause, idx) => (
                              <div key={idx} className="flex items-center justify-between text-xs md:text-sm">
                                <span className="text-gray-600 truncate flex-1 mr-2">{cause.cause}</span>
                                <Badge variant="outline" className="text-xs">
                                  {cause.likelihood}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSearchResults(item.result)
                            setSearchTerm(item.symptom)
                          }}
                          className="w-full text-xs md:text-sm"
                        >
                          View Full Analysis
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
              {history.length === 0 && (
                <Card className="md:col-span-2 xl:col-span-3 shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                  <CardContent className="p-8 md:p-12 text-center">
                    <Clock className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg md:text-xl font-semibold text-gray-600 mb-2">No Search History</h3>
                    <p className="text-gray-500 text-sm md:text-base">
                      Your symptom searches will appear here for easy reference.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="emergency" className="space-y-4 md:space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
              <Card className="shadow-xl border-0 bg-gradient-to-br from-red-500 to-red-600 text-white">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                    <AlertTriangle className="w-5 h-5 md:w-6 md:h-6" />
                    Emergency Symptoms
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-red-100 mb-4 text-sm md:text-base">Call 112 immediately if experiencing:</p>
                  <ul className="space-y-2">
                    {[
                      "Chest pain or pressure",
                      "Difficulty breathing",
                      "Severe bleeding",
                      "Loss of consciousness",
                      "Severe allergic reaction",
                      "Signs of stroke (FAST)",
                      "Severe head injury",
                      "Poisoning",
                    ].map((symptom, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm md:text-base">
                        <AlertTriangle className="w-3 h-3 md:w-4 md:h-4 text-red-200 flex-shrink-0" />
                        <span>{symptom}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-blue-600 text-lg md:text-xl">Emergency Contacts</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="p-3 md:p-4 bg-red-50 rounded-xl border border-red-200">
                      <h4 className="font-bold text-red-800 text-base md:text-lg">Emergency Services</h4>
                      <p className="text-2xl md:text-3xl font-bold text-red-600">112</p>
                      <p className="text-xs md:text-sm text-red-600">For life-threatening emergencies</p>
                    </div>

                    <div className="p-3 md:p-4 bg-blue-50 rounded-xl border border-blue-200">
                      <h4 className="font-bold text-blue-800 text-sm md:text-base">Poison Control</h4>
                      <p className="text-lg md:text-xl font-bold text-blue-600">1-800-222-1222</p>
                      <p className="text-xs md:text-sm text-blue-600">24/7 poison emergency helpline</p>
                    </div>

                    <div className="p-3 md:p-4 bg-green-50 rounded-xl border border-green-200">
                      <h4 className="font-bold text-green-800 text-sm md:text-base">Crisis Text Line</h4>
                      <p className="text-lg md:text-xl font-bold text-green-600">Text HOME to 741741</p>
                      <p className="text-xs md:text-sm text-green-600">Mental health crisis support</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Emergency Dialog */}
        <Dialog open={showEmergencyDialog} onOpenChange={setShowEmergencyDialog}>
          <DialogContent className="w-[95vw] max-w-md mx-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="w-5 h-5 md:w-6 md:h-6" />
                Emergency Symptoms Detected
              </DialogTitle>
              <DialogDescription>The symptoms you described may require immediate medical attention.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-3 md:p-4 bg-red-50 rounded-lg border border-red-200">
                <p className="text-red-800 font-medium mb-2 text-sm md:text-base">
                  The symptoms you described may require immediate medical attention.
                </p>
                <p className="text-red-700 text-xs md:text-sm">
                  Please consider calling emergency services or visiting the nearest emergency room.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button className="flex-1 bg-red-600 hover:bg-red-700" onClick={() => window.open("tel:112")}>
                  <Phone className="w-4 h-4 mr-2" />
                  Call 112
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => {
                    setShowEmergencyDialog(false)
                    handleSearch(emergencySearchTerm, true) // Use the stored search term
                  }}
                >
                  Continue Anyway
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>
    </div>
  )
}
