"use client"

import type React from "react"

interface MarkdownRendererProps {
  content: string
  className?: string
}

export default function MarkdownRenderer({ content, className = "" }: MarkdownRendererProps) {
  const renderMarkdown = (text: string) => {
    // Split by lines to handle different markdown elements
    const lines = text.split("\n")
    const elements: React.ReactNode[] = []
    let currentList: string[] = []
    let inCodeBlock = false
    let codeBlockContent: string[] = []

    const flushList = () => {
      if (currentList.length > 0) {
        elements.push(
          <ul key={`list-${elements.length}`} className="list-disc list-inside space-y-1 my-3 ml-4">
            {currentList.map((item, idx) => (
              <li key={idx} className="text-gray-700">
                <span dangerouslySetInnerHTML={{ __html: processInlineFormatting(item) }} />
              </li>
            ))}
          </ul>,
        )
        currentList = []
      }
    }

    const flushCodeBlock = () => {
      if (codeBlockContent.length > 0) {
        elements.push(
          <pre key={`code-${elements.length}`} className="bg-gray-100 p-3 rounded-lg my-3 overflow-x-auto">
            <code className="text-sm">{codeBlockContent.join("\n")}</code>
          </pre>,
        )
        codeBlockContent = []
      }
    }

    const processInlineFormatting = (text: string) => {
      let processedText = text

      // Bold text - handle **text** properly
      processedText = processedText.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>')

      // Italic text
      processedText = processedText.replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')

      // Inline code
      processedText = processedText.replace(
        /`(.*?)`/g,
        '<code class="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono">$1</code>',
      )

      return processedText
    }

    lines.forEach((line, index) => {
      const trimmedLine = line.trim()

      // Handle code blocks
      if (trimmedLine.startsWith("```")) {
        if (inCodeBlock) {
          flushCodeBlock()
          inCodeBlock = false
        } else {
          flushList()
          inCodeBlock = true
        }
        return
      }

      if (inCodeBlock) {
        codeBlockContent.push(line)
        return
      }

      // Handle headers
      if (trimmedLine.startsWith("### ")) {
        flushList()
        elements.push(
          <h3 key={`h3-${index}`} className="text-lg font-semibold text-gray-800 mt-4 mb-2">
            <span dangerouslySetInnerHTML={{ __html: processInlineFormatting(trimmedLine.substring(4)) }} />
          </h3>,
        )
        return
      }

      if (trimmedLine.startsWith("## ")) {
        flushList()
        elements.push(
          <h2 key={`h2-${index}`} className="text-xl font-bold text-gray-800 mt-4 mb-2">
            <span dangerouslySetInnerHTML={{ __html: processInlineFormatting(trimmedLine.substring(3)) }} />
          </h2>,
        )
        return
      }

      if (trimmedLine.startsWith("# ")) {
        flushList()
        elements.push(
          <h1 key={`h1-${index}`} className="text-2xl font-bold text-gray-800 mt-4 mb-2">
            <span dangerouslySetInnerHTML={{ __html: processInlineFormatting(trimmedLine.substring(2)) }} />
          </h1>,
        )
        return
      }

      // Handle lists
      if (trimmedLine.startsWith("- ") || trimmedLine.startsWith("* ")) {
        currentList.push(trimmedLine.substring(2))
        return
      }

      if (/^\d+\.\s/.test(trimmedLine)) {
        flushList()
        const match = trimmedLine.match(/^\d+\.\s(.*)/)
        if (match) {
          currentList.push(match[1])
        }
        return
      }

      // Handle regular paragraphs
      if (trimmedLine) {
        flushList()

        elements.push(
          <p
            key={`p-${index}`}
            className="text-gray-700 leading-relaxed my-2"
            dangerouslySetInnerHTML={{ __html: processInlineFormatting(trimmedLine) }}
          />,
        )
      } else if (elements.length > 0) {
        // Add spacing for empty lines
        elements.push(<div key={`space-${index}`} className="my-2" />)
      }
    })

    // Flush any remaining content
    flushList()
    flushCodeBlock()

    return elements
  }

  return <div className={`markdown-content ${className}`}>{renderMarkdown(content)}</div>
}
