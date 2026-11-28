import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, CheckCircle, Mail } from "lucide-react"

export type EmailCaptureState =
  | "idle"
  | "submitting"
  | "success"
  | "error"

export interface EmailCaptureProps {
  onEmailCaptured: (email: string) => void
  onClose: () => void
}

export function EmailCaptureModal({ onEmailCaptured, onClose }: EmailCaptureProps) {
  const [email, setEmail] = React.useState("")
  const [state, setState] = React.useState<EmailCaptureState>("idle")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setState("submitting")
    try {
      // In a real implementation, this would send to an email service
      // For now, store the email and call the callback
      onEmailCaptured(email)
      setState("success")
    } catch (error) {
      setState("error")
    }
  }

  if (state === "success") {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-zs md:backdrop-blur-xl z-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl">
          <div className="w-12 h-12 rounded-full bg-green-100 mx-auto flex items-center justify-center mb-6">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="text-xl font-bold mb-2">Thanks!</h3>
          <p className="text-neutral-600 mb-6">
            We've saved your email address. You'll receive the full report when we launch the email feature.
          </p>
          <Button onClick={onClose} className="w-full">
            Close
          </Button>
        </div>
      </div>
    )
  }

  if (state === "error") {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-zs md:backdrop-blur-xl z-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl">
          <div className="w-12 h-12 rounded-full bg-red-100 mx-auto flex items-center justify-center mb-6">
            <AlertCircle className="w-6 h-6 text-red-600" />
          </div>
          <h3 className="text-xl font-bold mb-2">Error</h3>
          <p className="text-neutral-600 mb-6">
            Unable to capture email at this time. Please try again later.
          </p>
          <Button onClick={onClose} className="w-full">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-zs md:backdrop-blur-xl z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl">
        <h3 className="text-xl font-bold mb-4">Get Your Full Report</h3>
        <p className="text-neutral-600 text-sm mb-6">
          Enter your email address and we'll send you the complete analysis results, including contrast scores, safe zone warnings, and CTR predictions.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={state !== "idle"}
            className="w-full px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium transition-colors"
          >
            {state === "submitting" ? "Sending..." : "Send Me the Report"}
          </button>
        </form>
        <p className="text-xs text-neutral-500 mt-4">
          We'll never spam you. Unsubscribe anytime.
        </p>
      </div>
    </div>
  )
}