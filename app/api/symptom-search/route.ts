import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI("AIzaSyBVpWhhn4M-prGDpXjI4sCpoKQN7RM6S_I")

export async function POST(req: Request) {
  try {
    const { symptom } = await req.json()

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    const prompt = `You are a helpful medical assistant. A user has reported the following symptom: "${symptom}". Please provide a brief list of possible causes and when they should consider seeking medical attention. Remember the saying, "when hearing hoofbeats, think horses, not zebras.", as in, you should not go for the wildest diseases, or the rarest for the symptoms they input, as this causes fear. You must give the most likely diseases, and not scare the user. Also include the likelihood of each result. Be clean and concise, with no extra text, except the probable causes. 

IMPORTANT: Return ONLY valid JSON without any markdown formatting, code blocks, or backticks. The response should start with { and end with }.

Output your response in the following JSON structure:
{
  "possibleCauses": [
    {
      "cause": "string",
      "likelihood": "string (e.g., 'Very likely', 'Likely', 'Possible', 'Unlikely')"
    }
  ],
  "whenToSeekMedicalAttention": "string"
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
