import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().min(1, "Indica o utilizador"),
  password: z.string().min(1, "Indica a password"),
});

export const planSchema = z.object({
  name: z.string().min(1, "Nome obrigatório"),
  description: z.string().optional().default(""),
  price: z.coerce.number().nonnegative("Preço tem de ser >= 0"),
  durationMinutes: z.coerce.number().int().positive("Duração obrigatória"),
  features: z.array(z.string()).optional().default([]),
  isActive: z.boolean().optional().default(true),
});

export const bookingSchema = z
  .object({
    name: z.string().min(1, "Nome obrigatório"),
    email: z.string().email("Email inválido"),
    phone: z.string().min(6, "Telefone inválido"),
    vehicle: z.object({
      make: z.string().min(1, "Marca obrigatória"),
      model: z.string().min(1, "Modelo obrigatório"),
      year: z.coerce.number().int().min(1900).max(2100),
      type: z.enum(["HATCHBACK", "SEDAN", "SUV", "VAN", "MOTORBIKE", "OTHER"]),
    }),
    planId: z.string().min(1, "Plano obrigatório"),
    pickupDelivery: z.boolean().default(false),
    washDate: z.string().min(1, "Data de lavagem obrigatória"),
    pickupDate: z.string().optional(),
    deliveryDate: z.string().optional(),
    notes: z.string().optional().default(""),
  })
  .refine(
    (data) => !data.pickupDelivery || (data.pickupDate && data.deliveryDate),
    {
      message: "Para recolha e entrega é preciso ambas as datas",
      path: ["pickupDate"],
    },
  );

export const bookingUpdateSchema = z.object({
  status: z
    .enum(["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"])
    .optional(),
  paymentStatus: z.enum(["UNPAID", "PAID"]).optional(),
  washDate: z.string().optional(),
  pickupDate: z.string().nullable().optional(),
  deliveryDate: z.string().nullable().optional(),
});

export const washRecordSchema = z.object({
  vehicleId: z.string().min(1, "Viatura obrigatória"),
  planId: z.string().min(1, "Plano obrigatório"),
  serviceDate: z.string().min(1, "Data obrigatória"),
  price: z.coerce.number().nonnegative(),
  notes: z.string().optional().default(""),
  bookingId: z.string().optional().nullable(),
});