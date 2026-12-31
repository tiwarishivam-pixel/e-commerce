import * as OTPAuth from "otpauth"

export const authenticator = {
  generateSecret() {
    return new OTPAuth.Secret({ size: 20 }).base32
  },
  verify(secret: string, token: string) {
    const totp = new OTPAuth.TOTP({
      secret: OTPAuth.Secret.fromBase32(secret),
      digits: 6,
      period: 30,
    })
    return totp.validate({ token, window: 1 }) !== null
  },
  uri(email: string, secret: string) {
    return new OTPAuth.TOTP({
      issuer: "Nivaan",
      label: email,
      secret: OTPAuth.Secret.fromBase32(secret),
    }).toString()
  },
}
