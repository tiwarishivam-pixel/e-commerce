import { z } from "zod"

export const addressSchema = z.object({
  name: z.string().min(2),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  line1: z.string().min(3),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().regex(/^\d{6}$/),
})

export const placeOrderSchema = z.object({
  address: addressSchema,
  paymentMethod: z.enum(["UPI", "CARD", "NETBANKING", "COD"]),
  couponCode: z.string().optional(),
  slot: z.enum(["Standard delivery", "Tomorrow morning", "Tomorrow evening"]).optional(),
})
