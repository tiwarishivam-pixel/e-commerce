export type SessionUser = {
  id: string
  email: string
  name: string | null
  role: "CUSTOMER" | "SELLER" | "ADMIN"
  totpEnabled: boolean
}
