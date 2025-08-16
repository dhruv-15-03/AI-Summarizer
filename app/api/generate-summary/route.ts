import { generateText } from "ai"
import { groq } from "@ai-sdk/groq"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    console.log("API route called")
    const { transcript, prompt } = await request.json()
    console.log("Request parsed:", { transcriptLength: transcript?.length, prompt })

    if (!transcript) {
      return NextResponse.json({ error: "Transcript is required" }, { status: 400 })
    }

    // Check if API key is available
    const apiKey = process.env.GROQ_API_KEY
    console.log("API key available:", !!apiKey)
    
    if (!apiKey) {
      console.error("GROQ_API_KEY is not set")
      return NextResponse.json({ error: "API key not configured" }, { status: 500 })
    }

    console.log("Generating summary with Groq API...")

    const { text } = await generateText({
      model: groq("llama-3.1-70b-versatile"),
      system:
        "You are an expert at creating clear, structured summaries from transcripts and meeting notes. Focus on extracting key information, decisions, and action items.",
      prompt: `Please analyze the following transcript and create a summary based on this instruction: "${prompt}"

Transcript:
${transcript}

Please provide a well-structured summary that follows the given instruction.`,
    })

    console.log("Summary generated successfully")
    return NextResponse.json({ summary: text })
  } catch (error) {
    console.error("Error generating summary:", error)
    return NextResponse.json({ 
      error: "Failed to generate summary", 
      details: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 })
  }
}
