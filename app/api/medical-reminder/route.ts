import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI("AIzaSyBVpWhhn4M-prGDpXjI4sCpoKQN7RM6S_I")

export async function POST(req: Request) {
  try {
    const { appointmentType, symptoms, medications } = await req.json()

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    const prompt = `As a medical assistant, provide recommendations for a ${appointmentType} appointment. Consider these symptoms: ${symptoms || "none"} and current medications: ${medications || "none"}. Provide preparation tips, questions to ask, and what to expect. Format as JSON:
{
  "preparationTips": ["List of preparation tips"],
  "questionsToAsk": ["Important questions to ask the doctor"],
  "whatToExpected": "What to expect during the appointment",
  "documentsToBring": ["List of documents or information to bring"]
}`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    const jsonResult = JSON.parse(text)
    return new Response(JSON.stringify(jsonResult), {
      headers: { "Content-Type": "application/json" },
    })
  } catch (error) {
    console.error("Error:", error)
    return new Response(JSON.stringify({ error: "An error occurred while processing your request." }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
}
