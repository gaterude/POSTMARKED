import { z } from "zod";

export const postcardSchema = z.object({
  recipientEmail: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  recipientName: z.string().trim().max(80).optional().or(z.literal("")),
  senderDisplayName: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(100),
  message: z.string().trim().min(1).max(3000),
  theme: z.enum(["paper", "postcard", "botanical"]).default("paper")
});

export const updatePostcardSchema = postcardSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  "Provide at least one field to update."
);

export const openDeliverySchema = z.object({
  token: z.string().min(30).max(200)
});

export const savePostcardSchema = z.object({
  postcardId: z.string().min(1).max(40)
});
