"use client"

import { useState, useEffect } from "react"
// Helper to get symptom and medication data from storage
function getUserContext() {
  let symptoms = [];
  let medications = [];
  try {
    const symptomHistory = storage.load("symptomHistory") || [];
    symptoms = symptomHistory.map((h: any) => h.symptom).filter(Boolean);
  } catch {}
  try {
    const meds = storage.load("medications") || [];
    medications = meds.map((m: any) => m.name).filter(Boolean);
  } catch {}
  return { symptoms, medications };
}
import { Calendar, Plus, Bell, Clock, Pill, AlertCircle, CheckCircle, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog"
import { storage } from "../lib/storage"

interface Appointment {
  id: string
  title: string
  date: Date
  time: string
  doctor: string
  notes: string
  type: string
}

interface Medication {
  id: string
  name: string
  dosage: string
  frequency: string
  startDate: Date
  endDate?: Date
  instructions: string
  sideEffects: string[]
  taken: { [date: string]: boolean }
}

export default function MedicalCalendar() {
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [medications, setMedications] = useState<Medication[]>([])
  const [showAddAppointment, setShowAddAppointment] = useState(false)
  const [aiSuggestions, setAiSuggestions] = useState<any | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [showAddMedication, setShowAddMedication] = useState(false)
  const [mounted, setMounted] = useState(false)

  const [newAppointment, setNewAppointment] = useState({
    title: "",
    time: "",
    doctor: "",
    notes: "",
    type: "General Checkup",
  })
  // Fetch AI suggestions when appointment dialog opens or type changes
  useEffect(() => {
    if (!showAddAppointment) {
      setAiSuggestions(null);
      setAiError(null);
      setAiLoading(false);
      return;
    }
    const { symptoms, medications } = getUserContext();
    setAiLoading(true);
    setAiError(null);
    fetch("/api/medical-reminder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        appointmentType: newAppointment.type,
        symptoms: symptoms.join(", "),
        medications: medications.join(", "),
      }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("AI assistant error");
        return res.json();
      })
      .then((data) => {
        setAiSuggestions(data);
        setAiLoading(false);
      })
      .catch((e) => {
        setAiError("Could not fetch AI suggestions.");
        setAiLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showAddAppointment, newAppointment.type]);

  const [newMedication, setNewMedication] = useState({
    name: "",
    dosage: "",
    frequency: "",
    startDate: new Date(),
    endDate: undefined as Date | undefined,
    instructions: "",
    sideEffects: "",
  })

  // Load data on component mount
  useEffect(() => {
    setMounted(true)
    loadAppointments()
    loadMedications()
  }, [])

  const loadAppointments = () => {
    try {
      const saved = storage.load("appointments") || []
      setAppointments(
        saved.map((apt: any) => ({
          ...apt,
          date: new Date(apt.date),
        })),
      )
    } catch (error) {
      console.error("Failed to load appointments:", error)
    }
  }

  const loadMedications = () => {
    try {
      const saved = storage.load("medications") || []
      setMedications(
        saved.map((med: any) => ({
          ...med,
          startDate: new Date(med.startDate),
          endDate: med.endDate ? new Date(med.endDate) : undefined,
        })),
      )
    } catch (error) {
      console.error("Failed to load medications:", error)
    }
  }

  const saveAppointments = (newAppointments: Appointment[]) => {
    setAppointments(newAppointments)
    storage.save("appointments", newAppointments)
  }

  const saveMedications = (newMedications: Medication[]) => {
    setMedications(newMedications)
    storage.save("medications", newMedications)
  }

  const addAppointment = () => {
    if (!date || !newAppointment.title) return

    const appointment: Appointment = {
      id: Date.now().toString(),
      title: newAppointment.title,
      date: date,
      time: newAppointment.time,
      doctor: newAppointment.doctor,
      notes: newAppointment.notes,
      type: newAppointment.type,
    }

    const updatedAppointments = [...appointments, appointment]
    saveAppointments(updatedAppointments)

    setNewAppointment({
      title: "",
      time: "",
      doctor: "",
      notes: "",
      type: "General Checkup",
    })
    setShowAddAppointment(false)
  }

  const deleteAppointment = (id: string) => {
    const updatedAppointments = appointments.filter((apt) => apt.id !== id)
    saveAppointments(updatedAppointments)
  }

  const addMedication = () => {
    if (!newMedication.name || !newMedication.dosage) return

    const medication: Medication = {
      id: Date.now().toString(),
      ...newMedication,
      sideEffects: newMedication.sideEffects
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s),
      taken: {},
    }

    const updatedMedications = [...medications, medication]
    saveMedications(updatedMedications)

    setNewMedication({
      name: "",
      dosage: "",
      frequency: "",
      startDate: new Date(),
      endDate: undefined,
      instructions: "",
      sideEffects: "",
    })
    setShowAddMedication(false)
  }

  const deleteMedication = (id: string) => {
    const updatedMedications = medications.filter((med) => med.id !== id)
    saveMedications(updatedMedications)
  }

  const markMedicationTaken = (medicationId: string, date: string) => {
    const updatedMedications = medications.map((med) => {
      if (med.id === medicationId) {
        return {
          ...med,
          taken: {
            ...med.taken,
            [date]: !med.taken[date],
          },
        }
      }
      return med
    })
    saveMedications(updatedMedications)
  }

  const getAppointmentsForDate = (selectedDate: Date) => {
    return appointments.filter((apt) => apt.date.toDateString() === selectedDate.toDateString())
  }

  const getTodaysMedications = () => {
    const today = new Date()
    return medications.filter((med) => {
      const startDate = new Date(med.startDate)
      const endDate = med.endDate ? new Date(med.endDate) : null
      return startDate <= today && (!endDate || endDate >= today)
    })
  }

  const getUpcomingAppointments = () => {
    const today = new Date()
    return appointments
      .filter((apt) => apt.date >= today)
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(0, 3)
  }

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="h-96 bg-gray-200 rounded"></div>
              <div className="lg:col-span-2 h-96 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
          <div className="flex items-center">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center mr-3 md:mr-4">
              <Calendar className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Medical Calendar</h1>
              <p className="text-gray-600 text-sm md:text-base">Manage your appointments and medications</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          {/* Calendar */}
          <Card className="order-2 lg:order-1">
            <CardHeader className="pb-4">
              <CardTitle className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-lg md:text-xl">Calendar</span>
                <Dialog open={showAddAppointment} onOpenChange={setShowAddAppointment}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-blue-500 hover:bg-blue-600 w-full sm:w-auto">
                      <Plus className="w-4 h-4 mr-1" />
                      Add
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="w-[95vw] max-w-md mx-auto">
                    {/* AI Assistant Section */}
                    <div className="mb-4">
                      <div className="font-semibold text-blue-700 flex items-center gap-2 mb-1">
                        <span role="img" aria-label="AI">🤖</span> Appointment Assistant
                      </div>
                      {aiLoading && <div className="text-xs text-gray-500">Loading suggestions...</div>}
                      {aiError && <div className="text-xs text-red-500">{aiError}</div>}
                      {aiSuggestions && (
                        <div className="text-xs bg-blue-50 border border-blue-200 rounded p-2 space-y-1">
                          {aiSuggestions.preparationTips && (
                            <div>
                              <span className="font-medium">Preparation Tips:</span>
                              <ul className="list-disc ml-5">
                                {aiSuggestions.preparationTips.map((tip: string, i: number) => (
                                  <li key={i}>{tip}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {aiSuggestions.questionsToAsk && (
                            <div>
                              <span className="font-medium">Questions to Ask:</span>
                              <ul className="list-disc ml-5">
                                {aiSuggestions.questionsToAsk.map((q: string, i: number) => (
                                  <li key={i}>{q}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {aiSuggestions.whatToExpected && (
                            <div>
                              <span className="font-medium">What to Expect:</span>
                              <div>{aiSuggestions.whatToExpected}</div>
                            </div>
                          )}
                          {aiSuggestions.documentsToBring && (
                            <div>
                              <span className="font-medium">Documents to Bring:</span>
                              <ul className="list-disc ml-5">
                                {aiSuggestions.documentsToBring.map((d: string, i: number) => (
                                  <li key={i}>{d}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <DialogHeader>
                      <DialogTitle>Schedule New Appointment</DialogTitle>
                      <DialogDescription>Add a new medical appointment to your calendar.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <Input
                        placeholder="Appointment title"
                        value={newAppointment.title}
                        onChange={(e) => setNewAppointment((prev) => ({ ...prev, title: e.target.value }))}
                      />
                      <Input
                        type="time"
                        value={newAppointment.time}
                        onChange={(e) => setNewAppointment((prev) => ({ ...prev, time: e.target.value }))}
                      />
                      <Select onValueChange={(value) => setNewAppointment((prev) => ({ ...prev, type: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Appointment type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="General Checkup">General Checkup</SelectItem>
                          <SelectItem value="Specialist">Specialist</SelectItem>
                          <SelectItem value="Dental">Dental</SelectItem>
                          <SelectItem value="Eye Exam">Eye Exam</SelectItem>
                          <SelectItem value="Lab Work">Lab Work</SelectItem>
                          <SelectItem value="Follow-up">Follow-up</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder="Doctor name"
                        value={newAppointment.doctor}
                        onChange={(e) => setNewAppointment((prev) => ({ ...prev, doctor: e.target.value }))}
                      />
                      <Textarea
                        placeholder="Notes"
                        value={newAppointment.notes}
                        onChange={(e) => setNewAppointment((prev) => ({ ...prev, notes: e.target.value }))}
                      />
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Button onClick={addAppointment} className="bg-blue-500 hover:bg-blue-600 flex-1">
                          Schedule Appointment
                        </Button>
                        <Button variant="outline" onClick={() => setShowAddAppointment(false)} className="flex-1">
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-2 md:px-6">
              <CalendarComponent
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md border w-full"
              />
            </CardContent>
          </Card>

          {/* Appointments */}
          <Card className="lg:col-span-2 order-1 lg:order-2">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">
                {date ? `Appointments for ${date.toLocaleDateString()}` : "Select a date"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {date && getAppointmentsForDate(date).length > 0 ? (
                <div className="space-y-4">
                  {getAppointmentsForDate(date).map((appointment) => (
                    <div key={appointment.id} className="p-3 md:p-4 bg-blue-50 rounded border relative">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteAppointment(appointment.id)}
                        className="absolute top-2 right-2 text-red-500 hover:text-red-700 h-6 w-6 p-0"
                      >
                        <X className="w-3 h-3 md:w-4 md:h-4" />
                      </Button>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 pr-8 gap-1">
                        <h4 className="font-bold text-base md:text-lg">{appointment.title}</h4>
                        <span className="text-blue-600 font-medium text-sm md:text-base">{appointment.time}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">
                          {appointment.type}
                        </Badge>
                        {appointment.doctor && <span className="text-gray-600 text-sm">Dr. {appointment.doctor}</span>}
                      </div>
                      {appointment.notes && (
                        <p className="text-gray-500 text-xs md:text-sm mt-2">{appointment.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 md:py-12 text-gray-500">
                  <Calendar className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-base md:text-lg">No appointments scheduled</p>
                  <p className="text-xs md:text-sm">Click "Add" to schedule your first appointment</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Medications */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-lg md:text-xl">Active Medications</span>
                <Dialog open={showAddMedication} onOpenChange={setShowAddMedication}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-green-500 hover:bg-green-600 w-full sm:w-auto">
                      <Plus className="w-4 h-4 mr-1" />
                      Add
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="w-[95vw] max-w-md mx-auto">
                    <DialogHeader>
                      <DialogTitle>Add New Medication</DialogTitle>
                      <DialogDescription>Add a new medication to your tracking list.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-4">
                        <Input
                          placeholder="Medication name"
                          value={newMedication.name}
                          onChange={(e) => setNewMedication((prev) => ({ ...prev, name: e.target.value }))}
                        />
                        <Input
                          placeholder="Dosage (e.g., 10mg)"
                          value={newMedication.dosage}
                          onChange={(e) => setNewMedication((prev) => ({ ...prev, dosage: e.target.value }))}
                        />
                      </div>
                      <Select onValueChange={(value) => setNewMedication((prev) => ({ ...prev, frequency: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Frequency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Once daily">Once daily</SelectItem>
                          <SelectItem value="Twice daily">Twice daily</SelectItem>
                          <SelectItem value="Three times daily">Three times daily</SelectItem>
                          <SelectItem value="Four times daily">Four times daily</SelectItem>
                          <SelectItem value="As needed">As needed</SelectItem>
                          <SelectItem value="Weekly">Weekly</SelectItem>
                          <SelectItem value="Monthly">Monthly</SelectItem>
                        </SelectContent>
                      </Select>
                      <Textarea
                        placeholder="Special instructions"
                        value={newMedication.instructions}
                        onChange={(e) => setNewMedication((prev) => ({ ...prev, instructions: e.target.value }))}
                      />
                      <Input
                        placeholder="Side effects (comma separated)"
                        value={newMedication.sideEffects}
                        onChange={(e) => setNewMedication((prev) => ({ ...prev, sideEffects: e.target.value }))}
                      />
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Button onClick={addMedication} className="bg-green-500 hover:bg-green-600 flex-1">
                          Add Medication
                        </Button>
                        <Button variant="outline" onClick={() => setShowAddMedication(false)} className="flex-1">
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {getTodaysMedications().map((medication) => (
                  <div
                    key={medication.id}
                    className="p-3 md:p-4 bg-green-50 rounded-xl border border-green-200 relative"
                  >
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteMedication(medication.id)}
                      className="absolute top-2 right-2 text-red-500 hover:text-red-700 h-6 w-6 p-0"
                    >
                      <X className="w-3 h-3 md:w-4 md:h-4" />
                    </Button>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 pr-8 gap-1">
                      <h4 className="font-bold text-gray-800 text-sm md:text-base">{medication.name}</h4>
                      <Badge variant="outline" className="text-green-600 border-green-600 text-xs w-fit">
                        {medication.frequency}
                      </Badge>
                    </div>
                    <p className="text-xs md:text-sm text-gray-600 mb-2">{medication.dosage}</p>
                    {medication.instructions && (
                      <p className="text-xs md:text-sm text-gray-500 mb-2">{medication.instructions}</p>
                    )}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <Button
                        size="sm"
                        variant={medication.taken[new Date().toDateString()] ? "default" : "outline"}
                        onClick={() => markMedicationTaken(medication.id, new Date().toDateString())}
                        className="text-xs w-full sm:w-auto"
                      >
                        {medication.taken[new Date().toDateString()] ? (
                          <>
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Taken
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3 mr-1" />
                            Mark Taken
                          </>
                        )}
                      </Button>
                      {medication.sideEffects.length > 0 && (
                        <div className="flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 md:w-4 md:h-4 text-orange-500" />
                          <span className="text-xs text-orange-600">Side effects noted</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {getTodaysMedications().length === 0 && (
                  <div className="text-center py-6 md:py-8 text-gray-500">
                    <Pill className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-base md:text-lg">No active medications</p>
                    <p className="text-xs md:text-sm">Click "Add" to add your first medication</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">Today's Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-green-600 text-sm md:text-base">
                    <Pill className="w-4 h-4" />
                    Medications Due
                  </h3>
                  {getTodaysMedications().map((med) => (
                    <div
                      key={med.id}
                      className="p-2 md:p-3 bg-green-50 rounded-lg border border-green-200 mb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-medium text-sm md:text-base block truncate">{med.name}</span>
                        <span className="text-gray-600 text-xs md:text-sm"> - {med.dosage}</span>
                      </div>
                      <Button
                        size="sm"
                        variant={med.taken[new Date().toDateString()] ? "default" : "outline"}
                        onClick={() => markMedicationTaken(med.id, new Date().toDateString())}
                        className="w-full sm:w-auto"
                      >
                        {med.taken[new Date().toDateString()] ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <Clock className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-blue-600 text-sm md:text-base">
                    <Calendar className="w-4 h-4" />
                    Today's Appointments
                  </h3>
                  {getAppointmentsForDate(new Date()).map((apt) => (
                    <div key={apt.id} className="p-2 md:p-3 bg-blue-50 rounded-lg border border-blue-200 mb-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <span className="font-medium text-sm md:text-base truncate">{apt.title}</span>
                        <span className="text-blue-600 font-medium text-xs md:text-sm">{apt.time}</span>
                      </div>
                      <p className="text-xs md:text-sm text-gray-600">{apt.type}</p>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2 text-purple-600 text-sm md:text-base">
                    <Bell className="w-4 h-4" />
                    Upcoming This Week
                  </h3>
                  {getUpcomingAppointments().map((apt) => (
                    <div
                      key={apt.id}
                      className="p-2 md:p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200 mb-2"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-1 gap-1">
                        <h4 className="font-medium text-gray-800 text-sm md:text-base truncate">{apt.title}</h4>
                        <Badge variant="outline" className="text-xs w-fit">
                          {apt.type}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs md:text-sm text-gray-600">
                        <span>{apt.date.toLocaleDateString()}</span>
                        <span>{apt.time}</span>
                        {apt.doctor && <span className="truncate">Dr. {apt.doctor}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
