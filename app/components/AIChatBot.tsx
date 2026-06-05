"use client"

import { useState, useEffect, useRef } from "react"
import { MessageCircle, Send, Bot, User, Download, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { storage } from "../lib/storage"
import MarkdownRenderer from "./MarkdownRenderer"
import VoiceSearch from "./VoiceSearch"

type Message = {
  id: string
  text: string
  isUser: boolean
  timestamp: Date
}

export default function AIChatBot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! I'm your AI health assistant. How can I assist you today?",
      isUser: false,
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    loadChatHistory()
  }, [])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const loadChatHistory = () => {
    try {
      const savedMessages = storage.load("currentChat")
      if (savedMessages && savedMessages.length > 0) {
        setMessages(
          savedMessages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          })),
        )
      }
    } catch (error) {
      console.error("Failed to load chat history:", error)
    }
  }

  const saveChatHistory = (newMessages: Message[]) => {
    try {
      storage.save("currentChat", newMessages)
    } catch (error) {
      console.error("Failed to save chat history:", error)
    }
  }

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      isUser: true,
      timestamp: new Date(),
    }

    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInput("")
    setIsLoading(true)

    try {
      const response = await fetch("/api/chatbot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: input }),
      })

      if (!response.ok) {
        throw new Error("Network response was not ok")
      }

      const data = await response.json()

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: data.response,
        isUser: false,
        timestamp: new Date(),
      }

      const finalMessages = [...newMessages, aiMessage]
      setMessages(finalMessages)
      saveChatHistory(finalMessages)
    } catch (error) {
      console.error("Error:", error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "I'm sorry, I encountered an error. Please try again later.",
        isUser: false,
        timestamp: new Date(),
      }
      const finalMessages = [...newMessages, errorMessage]
      setMessages(finalMessages)
      saveChatHistory(finalMessages)
    }

    setIsLoading(false)
  }

  const handleVoiceResult = (transcript: string) => {
    setInput(transcript)
  }

  const clearChat = () => {
    const initialMessage = {
      id: "1",
      text: "Hello! I'm your AI health assistant. How can I assist you today?",
      isUser: false,
      timestamp: new Date(),
    }
    setMessages([initialMessage])
    storage.remove("currentChat")
  }

  const exportChat = () => {
    const exportData = {
      messages,
      exportDate: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `qure-chat-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="mb-4 md:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-green-500 to-green-700 rounded-xl flex items-center justify-center mr-3 md:mr-4">
            <MessageCircle className="w-5 h-5 md:w-6 md:h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">AI Health Assistant</h1>
            <p className="text-gray-600 text-sm md:text-base">Get personalized health guidance</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={exportChat} variant="outline" size="sm" className="flex-1 sm:flex-none bg-transparent">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={clearChat} variant="outline" size="sm" className="flex-1 sm:flex-none bg-transparent">
            <Trash2 className="w-4 h-4 mr-2" />
            Clear
          </Button>
        </div>
      </div>

      <Card className="h-[calc(100vh-200px)] md:h-[600px] flex flex-col shadow-xl border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader className="border-b pb-3 md:pb-4">
          <CardTitle className="flex items-center gap-2 text-base md:text-lg">
            <Bot className="w-4 h-4 md:w-5 md:h-5 text-green-600" />
            Chat with AI Assistant
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto p-3 md:p-4 space-y-3 md:space-y-4">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.isUser ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] md:max-w-[80%] p-3 md:p-4 rounded-xl ${
                  message.isUser
                    ? "bg-gradient-to-r from-green-500 to-green-600 text-white"
                    : "bg-gray-50 border border-gray-200"
                }`}
              >
                <div className="flex items-start gap-2 md:gap-3">
                  {!message.isUser && <Bot className="w-4 h-4 md:w-5 md:h-5 mt-1 text-green-600 flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    {message.isUser ? (
                      <p className="text-white text-sm md:text-base break-words">{message.text}</p>
                    ) : (
                      <div className="text-sm md:text-base">
                        <MarkdownRenderer content={message.text} />
                      </div>
                    )}
                    <p className={`text-xs mt-2 ${message.isUser ? "text-green-100" : "text-gray-500"}`}>
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                  {message.isUser && <User className="w-4 h-4 md:w-5 md:h-5 mt-1 text-white flex-shrink-0" />}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="max-w-[85%] md:max-w-[80%] p-3 md:p-4 rounded-xl bg-gray-50 border border-gray-200">
                <div className="flex items-center gap-2 md:gap-3">
                  <Bot className="w-4 h-4 md:w-5 md:h-5 text-green-600" />
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-green-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-green-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                  <span className="text-gray-500 text-xs md:text-sm">AI is thinking...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </CardContent>

        <div className="border-t p-3 md:p-4 bg-white">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="flex-1 relative">
              <Input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me about your health..."
                className="flex-1 border-2 focus:border-green-300 text-sm md:text-base pr-12"
                onKeyPress={(e) => e.key === "Enter" && !isLoading && handleSend()}
                disabled={isLoading}
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <VoiceSearch onResult={handleVoiceResult} />
              </div>
            </div>
            <Button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 px-4 md:px-6 py-2"
              size="sm"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
