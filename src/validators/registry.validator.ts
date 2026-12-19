import { z } from "zod";
import { CouncilOffice } from "../generated/prisma/enums.js";

export const idSchema = z.string().uuid();
const date = z.iso.date();
const text = (max: number) => z.string().trim().min(1).max(max);
const money = z.number().min(0).max(9999999999).multipleOf(0.01);

export const listSchema = z.object({
  search: z.string().trim().max(160).default(""),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  includeArchived: z.enum(["true", "false"]).default("false").transform(v => v === "true"),
});

export const conferenceSchema = z.object({ name: text(120) });
export const memberSchema = z.object({
  fullName: text(160), cpf: z.string().regex(/^\d{11}$/, "Informe o CPF com 11 dígitos."),
  email: z.email().max(254), phone: text(30), address: text(300), dateOfBirth: date,
  conferenceId: idSchema,
});
export const officeSchema = z.object({ office: z.enum(CouncilOffice), startsOn: date, endsOn: date.optional() })
  .refine(v => !v.endsOn || v.endsOn >= v.startsOn, { message: "Fim anterior ao início.", path: ["endsOn"] });
export const familySchema = z.object({
  conferenceId: idSchema, address: text(300), grossMonthlyIncome: money, isRenting: z.boolean(),
  monthlyRent: money, monthlyWaterCost: money, monthlyElectricityCost: money,
  receivesGovernmentBenefit: z.boolean(), followUpPeriod: text(160), incomeResidenceVerified: z.boolean(),
  householdMembers: z.array(z.object({ fullName: text(160), dateOfBirth: date })).min(1).max(100),
}).refine(v => v.isRenting || v.monthlyRent === 0, { message: "Informe zero quando não houver aluguel.", path: ["monthlyRent"] });

export const conferenceUpdateSchema = conferenceSchema.partial().refine(v => Object.keys(v).length > 0);
export const memberUpdateSchema = memberSchema.partial().refine(v => Object.keys(v).length > 0);
export const familyUpdateSchema = z.object({
  conferenceId: idSchema.optional(), address: text(300).optional(), grossMonthlyIncome: money.optional(),
  isRenting: z.boolean().optional(), monthlyRent: money.optional(), monthlyWaterCost: money.optional(),
  monthlyElectricityCost: money.optional(), receivesGovernmentBenefit: z.boolean().optional(),
  followUpPeriod: text(160).optional(), incomeResidenceVerified: z.boolean().optional(),
  householdMembers: z.array(z.object({ fullName: text(160), dateOfBirth: date })).min(1).max(100).optional(),
}).refine(v => Object.keys(v).length > 0);
export type ListInput = z.infer<typeof listSchema>;
export type ConferenceInput = z.infer<typeof conferenceSchema>;
export type MemberInput = z.infer<typeof memberSchema>;
export type OfficeInput = z.infer<typeof officeSchema>;
export type FamilyInput = z.infer<typeof familySchema>;
