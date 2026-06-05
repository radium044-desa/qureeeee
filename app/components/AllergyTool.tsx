"use client"

import { useState, useEffect } from "react"
import { AlertTriangle, Plus, X, Shield, Download, Trash2, Search, Clock, BookOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { storage } from "../lib/storage"
import { motion } from "framer-motion"
import MarkdownRenderer from "./MarkdownRenderer"

interface AllergyResult {
  summary: string
  risks: string[]
  crossReactions: string[]
  emergencySigns: string[]
  precautions: string[]
  recommendations: string[]
}

interface AllergyProfile {
  id: string
  allergies: string[]
  medications: string[]
  foods: string[]
  result?: AllergyResult
  timestamp: Date
  severity: "low" | "medium" | "high"
}

export default function AllergyTool() {
  const [allergies, setAllergies] = useState<string[]>([])
  const [medications, setMedications] = useState<string[]>([])
  const [foods, setFoods] = useState<string[]>([])
  const [newAllergy, setNewAllergy] = useState("")
  const [newMedication, setNewMedication] = useState("")
  const [newFood, setNewFood] = useState("")
  const [result, setResult] = useState<AllergyResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [profiles, setProfiles] = useState<AllergyProfile[]>([])

  // Common allergens for quick add
  const commonAllergens = [
    "Peanuts",
    "Tree nuts",
    "Shellfish",
    "Fish",
    "Eggs",
    "Milk",
    "Soy",
    "Wheat",
    "Penicillin",
    "Aspirin",
    "Latex",
    "Pollen",
    "Dust mites",
    "Pet dander",
  ]

  useEffect(() => {
    loadData()
    loadProfiles()
  }, [])

  const loadData = () => {
    const savedAllergies = storage.load("allergies") || []
    const savedMedications = storage.load("medications") || []
    const savedFoods = storage.load("foods") || []

    setAllergies(savedAllergies)
    setMedications(savedMedications)
    setFoods(savedFoods)
  }

  const loadProfiles = () => {
    try {
      const savedProfiles = storage.load("allergyProfiles") || []
      setProfiles(
        savedProfiles.map((profile: any) => ({
          ...profile,
          timestamp: new Date(profile.timestamp),
        })),
      )
    } catch (error) {
      console.error("Failed to load allergy profiles:", error)
    }
  }

  const saveProfile = (newResult: AllergyResult) => {
    const profile: AllergyProfile = {
      id: Date.now().toString(),
      allergies: [...allergies],
      medications: [...medications],
      foods: [...foods],
      result: newResult,
      timestamp: new Date(),
      severity: newResult.risks.some(
        (risk) => risk.toLowerCase().includes("severe") || risk.toLowerCase().includes("emergency"),
      )
        ? "high"
        : newResult.risks.length > 3
          ? "medium"
          : "low",
    }

    const updatedProfiles = [profile, ...profiles].slice(0, 20)
    setProfiles(updatedProfiles)
    storage.save("allergyProfiles", updatedProfiles)
  }

  const addItem = (item: string, type: "allergy" | "medication" | "food") => {
    if (!item.trim()) return

    switch (type) {
      case "allergy":
        const newAllergies = [...allergies, item.trim()]
        setAllergies(newAllergies)
        storage.save("allergies", newAllergies)
        setNewAllergy("")
        break
      case "medication":
        const newMedications = [...medications, item.trim()]
        setMedications(newMedications)
        storage.save("medications", newMedications)
        setNewMedication("")
        break
      case "food":
        const newFoods = [...foods, item.trim()]
        setFoods(newFoods)
        storage.save("foods", newFoods)
        setNewFood("")
        break
    }
  }

  const removeItem = (index: number, type: "allergy" | "medication" | "food") => {
    switch (type) {
      case "allergy":
        const filteredAllergies = allergies.filter((_, i) => i !== index)
        setAllergies(filteredAllergies)
        storage.save("allergies", filteredAllergies)
        break
      case "medication":
        const filteredMedications = medications.filter((_, i) => i !== index)
        setMedications(filteredMedications)
        storage.save("medications", filteredMedications)
        break
      case "food":
        const filteredFoods = foods.filter((_, i) => i !== index)
        setFoods(filteredFoods)
        storage.save("foods", filteredFoods)
        break
    }
  }

  const analyzeAllergies = async () => {
    if (allergies.length === 0 && medications.length === 0 && foods.length === 0) {
      setError("Please add at least one allergy, medication, or food item.")
      return
    }

    setIsLoading(true)
    setError(null)
    setAnalysisProgress(0)

    const progressInterval = setInterval(() => {
      setAnalysisProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + 15
      })
    }, 300)

    try {
      const response = await fetch("/api/allergy-check", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ allergies, medications, foods }),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch results")
      }

      const data = await response.json()
      setResult(data)
      setAnalysisProgress(100)
      saveProfile(data)
    } catch (error) {
      console.error("Error:", error)
      setError("An error occurred while analyzing allergies. Please try again.")
      setResult(null)
    }

    clearInterval(progressInterval)
    setIsLoading(false)
  }

  const clearAll = () => {
    setAllergies([])
    setMedications([])
    setFoods([])
    setResult(null)
    storage.remove("allergies")
    storage.remove("medications")
    storage.remove("foods")
  }

  const exportData = () => {
    const exportData = {
      currentProfile: { allergies, medications, foods, result },
      profiles,
      exportDate: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `qure-allergy-profile-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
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

  const totalItems = allergies.length + medications.length + foods.length

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div className="flex items-center">
          <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-red-500 to-red-700 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
            <Shield className="w-6 h-6 md:w-8 md:h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-4xl font-bold text-gray-800">Allergy Manager</h1>
            <p className="text-gray-600 text-sm md:text-base">
              Advanced allergy tracking with AI-powered safety analysis
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={exportData} variant="outline" size="sm" className="bg-transparent">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={clearAll} variant="outline" size="sm" className="bg-transparent">
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white border-0">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 text-xs md:text-sm">Total Items</p>
                <p className="text-xl md:text-2xl font-bold">{totalItems}</p>
              </div>
              <Shield className="w-6 h-6 md:w-8 md:h-8 text-red-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-xs md:text-sm">Allergies</p>
                <p className="text-xl md:text-2xl font-bold">{allergies.length}</p>
              </div>
              <AlertTriangle className="w-6 h-6 md:w-8 md:h-8 text-orange-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-xs md:text-sm">Medications</p>
                <p className="text-xl md:text-2xl font-bold">{medications.length}</p>
              </div>
              <Search className="w-6 h-6 md:w-8 md:h-8 text-blue-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-xs md:text-sm">Foods</p>
                <p className="text-xl md:text-2xl font-bold">{foods.length}</p>
              </div>
              <BookOpen className="w-6 h-6 md:w-8 md:h-8 text-green-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="manage" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 bg-white shadow-lg rounded-xl p-1">
          <TabsTrigger value="manage" className="rounded-lg">
            Manage Allergies
          </TabsTrigger>
          <TabsTrigger value="analysis" className="rounded-lg">
            Analysis
          </TabsTrigger>
          <TabsTrigger value="history" className="rounded-lg">
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="manage" className="space-y-6">
          {/* Input Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Allergies */}
            <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-red-600 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Known Allergies
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={newAllergy}
                    onChange={(e) => setNewAllergy(e.target.value)}
                    placeholder="Enter allergy"
                    onKeyPress={(e) => e.key === "Enter" && addItem(newAllergy, "allergy")}
                  />
                  <Button onClick={() => addItem(newAllergy, "allergy")} size="sm" className="px-3">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {/* Common allergens */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-600">Common allergens:</p>
                  <div className="flex flex-wrap gap-1">
                    {commonAllergens.slice(0, 6).map((allergen) => (
                      <Button
                        key={allergen}
                        variant="outline"
                        size="sm"
                        onClick={() => addItem(allergen, "allergy")}
                        className="text-xs h-7 px-2"
                        disabled={allergies.includes(allergen)}
                      >
                        {allergen}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {allergies.map((allergy, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200"
                    >
                      <span className="text-red-800 flex-1 truncate mr-2">{allergy}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeItem(index, "allergy")}
                        className="text-red-600 h-6 w-6 p-0"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Medications */}
            <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-blue-600">Current Medications</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={newMedication}
                    onChange={(e) => setNewMedication(e.target.value)}
                    placeholder="Enter medication"
                    onKeyPress={(e) => e.key === "Enter" && addItem(newMedication, "medication")}
                  />
                  <Button onClick={() => addItem(newMedication, "medication")} size="sm" className="px-3">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {medications.map((medication, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200"
                    >
                      <span className="text-blue-800 flex-1 truncate mr-2">{medication}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeItem(index, "medication")}
                        className="text-blue-600 h-6 w-6 p-0"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Foods */}
            <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-green-600">Food Sensitivities</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={newFood}
                    onChange={(e) => setNewFood(e.target.value)}
                    placeholder="Enter food item"
                    onKeyPress={(e) => e.key === "Enter" && addItem(newFood, "food")}
                  />
                  <Button onClick={() => addItem(newFood, "food")} size="sm" className="px-3">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {foods.map((food, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200"
                    >
                      <span className="text-green-800 flex-1 truncate mr-2">{food}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeItem(index, "food")}
                        className="text-green-600 h-6 w-6 p-0"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Analysis Button */}
          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <Button
                onClick={analyzeAllergies}
                disabled={isLoading || totalItems === 0}
                size="lg"
                className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 px-8 py-4 text-lg font-semibold shadow-xl"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                ) : (
                  <Shield className="w-5 h-5 mr-2" />
                )}
                {isLoading ? "Analyzing..." : "Analyze Allergies & Interactions"}
              </Button>

              {isLoading && (
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Analyzing interactions...</span>
                    <span>{analysisProgress}%</span>
                  </div>
                  <Progress value={analysisProgress} className="bg-red-100" />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          {error && (
            <Card className="border-red-200 bg-red-50 shadow-xl">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 text-red-800">
                  <AlertTriangle className="w-5 h-5" />
                  <span className="font-medium">{error}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {result ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-blue-600">Analysis Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <MarkdownRenderer content={result.summary} />
                </CardContent>
              </Card>

              <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-red-600">Emergency Signs</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc list-inside space-y-2">
                    {result.emergencySigns?.map((sign, index) => (
                      <li key={index} className="text-red-700">
                        {sign}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-orange-600">Cross-Reactions</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc list-inside space-y-2">
                    {result.crossReactions?.map((reaction, index) => (
                      <li key={index} className="text-orange-700">
                        {reaction}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-green-600">Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc list-inside space-y-2">
                    {result.recommendations?.map((rec, index) => (
                      <li key={index} className="text-green-700">
                        {rec}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-12 text-center">
                <Shield className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No Analysis Yet</h3>
                <p className="text-gray-500">
                  Add your allergies, medications, and foods, then click "Analyze" to get AI-powered safety insights.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {profiles.map((profile, index) => (
              <motion.div
                key={profile.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm h-full">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">Analysis #{profiles.length - index}</CardTitle>
                      <Badge
                        className={`bg-gradient-to-r ${getSeverityColor(profile.severity)} text-white border-0 text-xs`}
                      >
                        {profile.severity}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">{profile.timestamp.toLocaleString()}</p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="text-sm">
                        <span className="font-medium text-red-600">{profile.allergies.length}</span> allergies,{" "}
                        <span className="font-medium text-blue-600">{profile.medications.length}</span> medications,{" "}
                        <span className="font-medium text-green-600">{profile.foods.length}</span> foods
                      </div>
                      {profile.result && (
                        <div className="text-xs text-gray-600 line-clamp-3">
                          {profile.result.summary.substring(0, 100)}...
                        </div>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setAllergies(profile.allergies)
                          setMedications(profile.medications)
                          setFoods(profile.foods)
                          setResult(profile.result || null)
                        }}
                        className="w-full text-xs"
                      >
                        Load Profile
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            {profiles.length === 0 && (
              <Card className="md:col-span-2 xl:col-span-3 shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-12 text-center">
                  <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">No Analysis History</h3>
                  <p className="text-gray-500">
                    Your allergy analyses will appear here for easy reference and comparison.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
