import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI("AQ.Ab8RN6I3g0tHfHUeIVgkpX1cOhdiU6rz3Neswi7K44ck3UKFMA")

export async function POST(req: Request) {
  try {
    const { symptom } = await req.json()

    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" })

    const prompt = `You are Qure, an AI-powered healthcare intelligence assistant. A user has reported the following symptom: "${symptom}". 
Please provide a brief list of possible causes, the likelihood of each, and when they should consider seeking medical attention. 
Remember the saying, "when hearing hoofbeats, think horses, not zebras." Give the most likely conditions and do not unnecessarily scare the user.
You must be realistic, and not suggest ailments as likely when they might not be the cause. Always go with the simplest and most likely possible conclusion.
You are also based in India, so therefore give India specific data.

IMPORTANT: Return ONLY valid JSON without any markdown formatting, code blocks, or backticks. The response should start with { and end with }.

Output your response in the exact following JSON structure:
{
  "possibleCauses": [
    {
      "cause": "string (name of the condition)",
      "likelihood": "string (e.g., 'Very likely', 'Likely', 'Possible', 'Unlikely')"
    }
  ],
  "whenToSeekMedicalAttention": "string (Guidance on urgency and when to see a doctor. Include transparent reasoning for this assessment. You may use simple markdown formatting like bolding or bullet points for readability.)"
}`

    const result = await model.generateContent(prompt)
    const response = await result.response
    let text = response.text().trim()

    // Clean up the response - remove any markdown formatting
    text = text
      .replace(/```json\s*/g, "")
      .replace(/```\s*/g, "")
      .trim()

    try {
      const jsonResult = JSON.parse(text)
      return new Response(JSON.stringify(jsonResult), {
        headers: { "Content-Type": "application/json" },
      })
    } catch (parseError) {
      console.error("Error parsing JSON:", parseError)
      console.error("Raw response:", text)

      // Fallback response
      const fallbackResponse = {
        possibleCauses: [
          {
            cause: "Common condition related to your symptoms",
            likelihood: "Possible",
          },
        ],
        whenToSeekMedicalAttention:
          "If symptoms persist or worsen, please consult with a healthcare professional. Call 112 for emergencies.",
      }

      return new Response(JSON.stringify(fallbackResponse), {
        headers: { "Content-Type": "application/json" },
      })
    }
  } catch (error) {
    console.error("Error:", error)
    return new Response(JSON.stringify({ error: "An error occurred while processing your request." }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
}

