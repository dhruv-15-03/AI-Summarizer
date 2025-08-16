"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Upload, FileText, Wand2, Mail, X, Plus } from "lucide-react"
import { toast } from "sonner"

export default function AISummarizerPage() {
  const [transcript, setTranscript] = useState("")
  const [customPrompt, setCustomPrompt] = useState("")
  const [summary, setSummary] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [recipients, setRecipients] = useState<string[]>([""])

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type === "text/plain") {
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        setTranscript(content)
        toast.success("File uploaded successfully", {
          description: "Your transcript has been loaded.",
        })
      }
      reader.readAsText(file)
    } else {
      toast.error("Invalid file type", {
        description: "Please upload a .txt file.",
      })
    }
  }

  const generateSummary = async () => {
    if (!transcript.trim()) {
      toast.error("No transcript provided", {
        description: "Please upload a file or paste your transcript.",
      })
      return
    }

    setIsGenerating(true)
    try {
      // Use backend API if available, otherwise fall back to client-side
      const useBackend = process.env.NEXT_PUBLIC_USE_BACKEND === 'true' || process.env.NODE_ENV === 'production'
      
      if (useBackend) {
        // Backend API call
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
        const response = await fetch(`${backendUrl}/api/summary/generate`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            transcript,
            prompt: customPrompt || "Provide a clear and structured summary of the key points.",
          }),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Failed to generate summary')
        }

        const data = await response.json()
        setSummary(data.summary)
      } else {
        // Client-side processing (development)
        if (!process.env.NEXT_PUBLIC_GROQ_API_KEY) {
          toast.error("API key not configured", {
            description: "Please set your NEXT_PUBLIC_GROQ_API_KEY in .env.local",
          })
          return
        }

        const { generateText } = await import("ai")
        const { createGroq } = await import("@ai-sdk/groq")

        const groq = createGroq({
          apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY,
        })

        const { text } = await generateText({
          model: groq("llama-3.3-70b-versatile"),
          system:
            "You are an expert at creating clear, structured summaries from transcripts and meeting notes. Focus on extracting key information, decisions, and action items.",
          prompt: `Please analyze the following transcript and create a summary based on this instruction: "${customPrompt || "Provide a clear and structured summary of the key points."}"

Transcript:
${transcript}

Please provide a well-structured summary that follows the given instruction.`,
        })

        setSummary(text)
      }

      toast.success("Summary generated", {
        description: "Your AI summary is ready for review.",
      })
    } catch (error) {
      console.error("Error generating summary:", error)
      toast.error("Error generating summary", {
        description: error instanceof Error ? error.message : "Please check your configuration and try again.",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const addRecipient = () => {
    if (recipients.length < 5) {
      setRecipients([...recipients, ""])
    }
  }

  const removeRecipient = (index: number) => {
    if (recipients.length > 1) {
      setRecipients(recipients.filter((_, i) => i !== index))
    }
  }

  const updateRecipient = (index: number, email: string) => {
    const newRecipients = [...recipients]
    newRecipients[index] = email
    setRecipients(newRecipients)
  }

  const sendSummary = async () => {
    const validRecipients = recipients.filter((email) => email.trim() && email.includes("@"))

    if (validRecipients.length === 0) {
      toast.error("No valid recipients", {
        description: "Please add at least one valid email address.",
      })
      return
    }

    if (!summary.trim()) {
      toast.error("No summary to send", {
        description: "Please generate a summary first.",
      })
      return
    }

    setIsSending(true)
    try {
      const useBackend = process.env.NEXT_PUBLIC_USE_BACKEND === 'true' || process.env.NODE_ENV === 'production'
      const apiUrl = useBackend 
        ? `${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'}/api/email/send-summary`
        : "/api/send-summary"

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          summary,
          recipients: validRecipients,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to send summary"+errorData)
      }

      toast.success("Summary sent successfully", {
        description: `Sent to ${validRecipients.length} recipient(s).`,
      })
    } catch (error) {
      console.error("Error sending summary:", error)
      toast.error("Error sending summary", {
        description: error instanceof Error ? error.message : "Please try again later.",
      })
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-foreground">AI Transcript Summarizer</h1>
          <p className="text-muted-foreground">
            Upload your meeting notes or call transcripts and get AI-powered summaries
          </p>
        </div>

        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload Transcript
            </CardTitle>
            <CardDescription>Upload a text file or paste your transcript directly</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center w-full">
              <label
                htmlFor="file-upload"
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-accent/50 transition-colors"
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <FileText className="w-8 h-8 mb-2 text-muted-foreground" />
                  <p className="mb-2 text-sm text-muted-foreground">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground">TXT files only</p>
                </div>
                <input id="file-upload" type="file" accept=".txt" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>

            <div className="space-y-2">
              <Label htmlFor="transcript">Or paste your transcript here:</Label>
              <Textarea
                id="transcript"
                placeholder="Paste your meeting notes, call transcript, or any text you want to summarize..."
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                className="min-h-32"
              />
            </div>
          </CardContent>
        </Card>

        {/* Custom Prompt Section */}
        <Card>
          <CardHeader>
            <CardTitle>Custom Instructions</CardTitle>
            <CardDescription>Customize how you want the AI to summarize your content</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="prompt">Summarization prompt (optional):</Label>
              <Textarea
                id="prompt"
                placeholder="e.g., 'Summarize in bullet points for executives' or 'Highlight only action items and deadlines'"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                className="min-h-20"
              />
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <Badge
                variant="outline"
                className="cursor-pointer hover:bg-accent"
                onClick={() => setCustomPrompt("Summarize in bullet points for executives")}
              >
                Executive Summary
              </Badge>
              <Badge
                variant="outline"
                className="cursor-pointer hover:bg-accent"
                onClick={() => setCustomPrompt("Highlight only action items and deadlines")}
              >
                Action Items
              </Badge>
              <Badge
                variant="outline"
                className="cursor-pointer hover:bg-accent"
                onClick={() => setCustomPrompt("Create a detailed meeting summary with key decisions and next steps")}
              >
                Meeting Summary
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Generate Button */}
        <div className="flex justify-center">
          <Button onClick={generateSummary} disabled={isGenerating || !transcript.trim()} size="lg" className="px-8">
            {isGenerating ? (
              <>
                <Wand2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Summary...
              </>
            ) : (
              <>
                <Wand2 className="mr-2 h-4 w-4" />
                Generate Summary
              </>
            )}
          </Button>
        </div>

        {/* Summary Section */}
        {summary && (
          <Card>
            <CardHeader>
              <CardTitle>Generated Summary</CardTitle>
              <CardDescription>Review and edit your AI-generated summary</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="min-h-40"
                placeholder="Your generated summary will appear here..."
              />
            </CardContent>
          </Card>
        )}

        {/* Email Sharing Section */}
        {summary && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Share Summary
              </CardTitle>
              <CardDescription>Send the summary to up to 5 recipients via email</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {recipients.map((recipient, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      type="email"
                      placeholder="Enter email address"
                      value={recipient}
                      onChange={(e) => updateRecipient(index, e.target.value)}
                      className="flex-1"
                    />
                    {recipients.length > 1 && (
                      <Button variant="outline" size="icon" onClick={() => removeRecipient(index)}>
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {recipients.length < 5 && (
                <Button variant="outline" onClick={addRecipient} className="w-full bg-transparent">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Recipient ({recipients.length}/5)
                </Button>
              )}

              <Button onClick={sendSummary} disabled={isSending} className="w-full">
                {isSending ? (
                  <>
                    <Mail className="mr-2 h-4 w-4 animate-pulse" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Mail className="mr-2 h-4 w-4" />
                    Send Summary
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
