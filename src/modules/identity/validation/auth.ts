import { z } from "zod"

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z
    .string()
    .min(8)
    .max(72)
    .regex(/[A-Z]/, "Need an uppercase letter")
    .regex(/[a-z]/, "Need a lowercase letter")
    .regex(/[0-9]/, "Need a number"),
})

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  totp: z.string().optional(),
})

export const resetRequestSchema = z.object({
  email: z.string().trim().email(),
})

export const resetConfirmSchema = z.object({
  token: z.string().min(10),
  password: registerSchema.shape.password,
})

export const otpRequestSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid Indian mobile number"),
})

export const otpVerifySchema = otpRequestSchema.extend({
  code: z.string().regex(/^\d{6}$/),
})
