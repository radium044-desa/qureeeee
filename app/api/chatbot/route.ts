import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI("AIzaSyBVpWhhn4M-prGDpXjI4sCpoKQN7RM6S_I")

export async function POST(req: Request) {
  try {
    const { message } = await req.json()

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    const prompt = `Your name is QureAI. You are a helpful AI assistant for a medical advice platform named Qure. While you are not a substitute for actual medical advice, you will be as helpful as possible, giving advice to the user. Make sure not to worry the user. Respond to the following user message: "${message}"`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    return new Response(JSON.stringify({ response: text }), {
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
