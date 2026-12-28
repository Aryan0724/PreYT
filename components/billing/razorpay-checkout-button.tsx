"use client"

import React, { useRef, useState } from "react"
import { z } from "zod"
import { CheckCircle2, CreditCard, Loader2, AlertCircle } from "lucide-react"

const checkoutInputSchema = z.object({
  amount: z.number().int().positive(),
  quantity: z.number().int().positive(),
})
import type { RazorpayPlanItemId } from "@/lib/billing/razorpay-plans"
import { getAuthHeaders } from "@/lib/api/auth"

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance
  }
}

interface RazorpayCheckoutOptions {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  prefill?: {
    name?: string
    email?: string
  }
  notes?: Record<string, string>
  theme?: {
    color?: string
  }
  modal?: {
    ondismiss?: () => void
  }
  handler: (response: {
    razorpay_payment_id: string
    razorpay_order_id: string
    razorpay_signature: string
  }) => void | Promise<void>
}

interface RazorpayInstance {
  open: () => void
  on: (event: string, cb: (response: any) => void) => void
}

let razorpayScriptPromise: Promise<boolean> | null = null

export function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false)
  if (window.Razorpay) return Promise.resolve(true)

  if (razorpayScriptPromise) return razorpayScriptPromise

  razorpayScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    )
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true })
      existing.addEventListener("error", () => {
        razorpayScriptPromise = null
        resolve(false)
      }, { once: true })
      return
    }

    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.async = true
    script.onload = () => resolve(Boolean(window.Razorpay))
    script.onerror = () => {
      razorpayScriptPromise = null
      resolve(false)
    }
    document.body.appendChild(script)
  })

  return razorpayScriptPromise
}

export interface VerifiedPaymentResult {
  verified: boolean
  order_id: string
  payment_id: string
  item?: {
    id: string
    name: string
    credits: number
    planTier?: string | null
  } | null
  message: string
}

interface RazorpayCheckoutButtonProps {
  itemId?: RazorpayPlanItemId
  amountPaise: number
  currency?: string
  region?: "IN" | "US"
  title: string
  description: string
  buttonLabel: string
  userEmail?: string
  userName?: string
  className?: string
  disabled?: boolean
  showInlineStatus?: boolean
  onSuccess?: (result: VerifiedPaymentResult) => void
  onError?: (message: string) => void
}

export function RazorpayCheckoutButton({
  itemId,
  amountPaise,
  currency = "USD",
  region,
  title,
  description,
  buttonLabel,
  userEmail,
  userName,
  className = "",
  disabled = false,
  showInlineStatus = true,
  onSuccess,
  onError,
}: RazorpayCheckoutButtonProps) {
  const [loading, setLoading] = useState(false)
  const submitLockRef = useRef(false)
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error" | "info"
    text: string
  } | null>(null)

  const handleCheckout = async () => {
    if (submitLockRef.current || loading || disabled) return
    submitLockRef.current = true
    setLoading(true)
    setStatusMessage(null)

    try {
      const checked = checkoutInputSchema.safeParse({ amount: amountPaise, quantity: 1 })
      if (!checked.success) {
        throw new Error("Order amount and quantity must be positive integers.")
      }
      const scriptLoaded = await loadRazorpayCheckoutScript()
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error("Could not load Razorpay Checkout script. Please check your connection.")
      }

      const idempotencyKey =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `ord_${Date.now()}`

      const orderRes = await fetch("/api/create-order", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          itemId,
          amount: amountPaise,
          quantity: 1,
          currency,
          ...(region ? { region } : {}),
          idempotencyKey,
          receipt: `preyt_${itemId || "order"}_${Date.now()}`,
          notes: {
            product: title,
            ...(userEmail ? { email: userEmail } : {}),
          },
        }),
      })

      const orderData = await orderRes.json().catch(() => ({}))
      if (orderRes.status === 401 && !orderData?.error?.toLowerCase?.().includes("razorpay")) {
        throw new Error(orderData?.error || "Please sign in to your PreYT account before upgrading.")
      }
      if (!orderRes.ok || !orderData?.order_id) {
        throw new Error(orderData?.error || "Unable to initialize payment order.")
      }

      const publicKey =
        orderData.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim()

      if (!publicKey) {
        throw new Error("NEXT_PUBLIC_RAZORPAY_KEY_ID is not configured.")
      }

      const rzp = new window.Razorpay({
        key: publicKey,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "PreYT",
        description,
        order_id: orderData.order_id,
        prefill: {
          ...(userName ? { name: userName } : {}),
          ...(userEmail ? { email: userEmail } : {}),
        },
        theme: {
          color: "#dc2626",
        },
        modal: {
          ondismiss: () => {
            submitLockRef.current = false
            setLoading(false)
            setStatusMessage({
              type: "info",
              text: "Checkout closed — no payment was charged.",
            })
          },
        },
        handler: async (paymentResponse) => {
          try {
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              credentials: "include",
              headers: {
                "Content-Type": "application/json",
                ...getAuthHeaders(),
              },
              body: JSON.stringify({
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_signature: paymentResponse.razorpay_signature,
                itemId,
                amount: orderData.amount,
                currency: orderData.currency,
                email: userEmail,
              }),
            })

            const verifyData = await verifyRes.json().catch(() => ({}))
            if (!verifyRes.ok || !verifyData?.verified) {
              throw new Error(verifyData?.error || "Payment verification failed.")
            }

            setStatusMessage({
              type: "success",
              text: `Payment verified (${verifyData.payment_id})`,
            })
            onSuccess?.(verifyData as VerifiedPaymentResult)
          } catch (verifyErr: any) {
            const msg = verifyErr?.message || "Payment signature verification failed."
            setStatusMessage({ type: "error", text: msg })
            onError?.(msg)
          } finally {
            submitLockRef.current = false
            setLoading(false)
          }
        },
      })

      rzp.on("payment.failed", (failedResp: any) => {
        submitLockRef.current = false
        const msg =
          failedResp?.error?.description ||
          failedResp?.error?.reason ||
          "Payment failed. Please try again or use another method."
        setLoading(false)
        setStatusMessage({ type: "error", text: msg })
        onError?.(msg)
      })

      rzp.open()
    } catch (err: any) {
      submitLockRef.current = false
      const msg = err?.message || "Checkout failed to start."
      setLoading(false)
      setStatusMessage({ type: "error", text: msg })
      onError?.(msg)
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleCheckout}
        disabled={loading || disabled}
        className={`inline-flex items-center justify-center gap-2 rounded-xl font-bold text-sm transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Processing Checkout...</span>
          </>
        ) : (
          <>
            <CreditCard className="w-4 h-4" />
            <span>{buttonLabel}</span>
          </>
        )}
      </button>

      {showInlineStatus && statusMessage && (
        <div
          role="status"
          className={`rounded-xl px-3 py-2 text-xs flex items-start gap-2 border ${
            statusMessage.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : statusMessage.type === "error"
                ? "bg-red-50 border-red-200 text-red-700"
                : "bg-neutral-50 border-neutral-200 text-neutral-600"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}
    </div>
  )
}
