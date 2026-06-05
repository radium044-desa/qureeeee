import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI("AIzaSyBVpWhhn4M-prGDpXjI4sCpoKQN7RM6S_I")

export async function POST(req: Request) {
  try {
    const { allergies, medications, foods } = await req.json()

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    const allItems = [...(allergies || []), ...(medications || []), ...(foods || [])]

    if (allItems.length === 0) {
      return new Response(
        JSON.stringify({
          error: "Please add at least one allergy, medication, or food item to analyze.",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      )
    }

    const prompt = `As an AI medical assistant, analyze the following allergies and items: ${allItems.join(", ")}. Provide a comprehensive analysis including potential risks, common cross-reactions, emergency signs to watch for, and detailed precautions. 

IMPORTANT: Return ONLY valid JSON without any markdown formatting, code blocks, or backticks. The response should start with { and end with }.

Format the response as JSON with the following structure:
{
  "summary": "A comprehensive overview of the allergies and interactions",
  "risks": ["List of potential risks with severity levels"],
  "crossReactions": ["List of common cross-reactions and what to avoid"],
  "emergencySigns": ["List of emergency signs that require immediate medical attention"],
  "precautions": ["List of detailed precautions and safety measures"],
  "recommendations": ["List of recommendations for management and prevention"]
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
        summary: `Analysis of your allergies and items: ${allItems.join(", ")}. Please consult with a healthcare professional for detailed advice.`,
        risks: ["Potential allergic reactions", "Cross-contamination risks"],
        crossReactions: ["Always read ingredient labels carefully", "Inform healthcare providers of all allergies"],
        emergencySigns: ["Difficulty breathing", "Swelling of face or throat", "Severe skin reactions", "Rapid pulse"],
        precautions: [
          "Carry emergency medication if prescribed",
          "Avoid known allergens",
          "Read all food and medication labels",
        ],
        recommendations: [
          "Consult with an allergist",
          "Keep emergency contacts readily available",
          "Consider wearing medical alert jewelry",
        ],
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
