import { z } from "zod";
import { CalendarKind } from "../generated/prisma/enums.js";
import { idSchema } from "./registry.validator.js";

const text = (max: number) => z.string().trim().min(1).max(max);
export const calendarKindSchema = z.enum(CalendarKind);
export const eventDataSchema = z.object({
  calendarKind: calendarKindSchema,
  name: text(180),
  eventDate: z.iso.date(),
  location: text(240),
  theme: text(240),
  speaker: text(160),
});
export const eventListSchema = z.object({
  calendarKind: calendarKindSchema.optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
}).refine(v => !v.from || !v.to || v.from <= v.to, { message: "Intervalo de datas inválido." });
export const attendanceSchema = z.object({ conferenceId: idSchema, memberCount: z.number().int().min(0).max(2147483647) });
export const visitSchema = z.object({ visitDate: z.iso.date(), description: text(5000) });
export const eventDecisionSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  note: z.string().trim().max(500).optional(),
});
export const eventRequestListSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).default("PENDING"),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type EventData = z.infer<typeof eventDataSchema>;
export type EventList = z.infer<typeof eventListSchema>;
export type VisitData = z.infer<typeof visitSchema>;
