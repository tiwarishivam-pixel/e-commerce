import NextAuth from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
