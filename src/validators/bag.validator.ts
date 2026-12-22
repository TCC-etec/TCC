import { z } from "zod";
import { idSchema } from "./registry.validator.js";

const quantity = z.number().positive().max(99999999999.999).multipleOf(0.001);
const line = z.object({ productId: idSchema, quantity });
const lines = z.array(line).max(100).refine(v => new Set(v.map(i => i.productId)).size === v.length,
  { message: "Produto repetido." });
export const templateSchema = z.object({ name: z.string().trim().min(1).max(160), items: lines.refine(v => v.length > 0) });
export const templateUpdateSchema = templateSchema.partial().refine(v => Object.keys(v).length > 0);
export const distributionSchema = z.object({
  templateId: idSchema.optional(), extraItems: lines.default([]),
  familyId: idSchema.optional(), memberId: idSchema.optional(), organizationId: idSchema.optional(),
}).refine(v => [v.familyId, v.memberId, v.organizationId].filter(Boolean).length === 1,
  { message: "Informe um único destinatário." })
  .refine(v => !!v.templateId || v.extraItems.length > 0, { message: "Informe um modelo ou itens avulsos." });
export type TemplateInput = z.infer<typeof templateSchema>;
export type DistributionInput = z.infer<typeof distributionSchema>;
