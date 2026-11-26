import { redirect } from "next/navigation"

/**
 * `/admin` used to render the telemetry dashboard directly, which made an
 * indexable public URL for an internal screen. The protected route is
 * `/dashboard/admin` (the proxy requires a valid session for `/dashboard/*`),
 * so keep one admin surface and redirect the alias there.
 */
export default function AdminPage() {
  redirect("/dashboard/admin")
}
