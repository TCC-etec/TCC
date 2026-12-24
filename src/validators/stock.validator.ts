import { z } from "zod";
import {
  ProductUnit,
  EntryMethod,
  DestinationType,
} from "../generated/prisma/enums.js";
import { idSchema } from "./registry.validator.js";

const name = z.string().trim().min(1).max(180);
const description = z.string().trim().min(1).max(240);
const quantity = z.number().positive().max(99999999999.999).multipleOf(0.001);
export const productSchema = z.object({ name, unit: z.enum(ProductUnit) });
export const productUpdateSchema = productSchema
  .partial()
  .refine((v) => Object.keys(v).length > 0);
const items = z
  .array(z.object({ productId: idSchema, quantity }))
  .min(1)
  .max(100)
  .refine((v) => new Set(v.map((i) => i.productId)).size === v.length, {
    message: "Produto repetido.",
  });
export const entrySchema = z
  .object({
    entryMethod: z.enum(EntryMethod),
    items,
    donationPlace: description.optional(),
    donationAuthorizedByMemberId: idSchema.optional(),
  })
  .refine((v) => v.entryMethod !== EntryMethod.DONATION || !!v.donationPlace, {
    path: ["donationPlace"],
    message: "Informe a origem da doação.",
  });
export const exitSchema = z
  .object({
    destinationType: z.enum(DestinationType),
    familyRecipientId: idSchema.optional(),
    organizationRecipientId: idSchema.optional(),
    memberRecipientId: idSchema.optional(),
    destinationDescription: description.optional(),
    items,
  })
  .refine(
    (v) => {
      if (
        [
          v.familyRecipientId,
          v.organizationRecipientId,
          v.memberRecipientId,
          v.destinationDescription,
        ].filter(Boolean).length !== 1
      )
        return false;
      if (v.destinationType === DestinationType.FAMILY)
        return !!v.familyRecipientId;
      if (v.destinationType === DestinationType.ORGANIZATION)
        return !!v.organizationRecipientId;
      if (v.destinationType === DestinationType.MEMBER)
        return !!v.memberRecipientId;
      return !!v.destinationDescription;
    },
    { message: "Informe somente o destino correspondente ao tipo." },
  );

export const reconciliationSchema = z.object({
  physical: z.union([
    z.number().min(0).max(99999999999.999).multipleOf(0.001),
    z.string().max(15).regex(/^\d{1,11}(\.\d{1,3})?$/, "Quantidade inválida."),
  ]),
  notes: z.string().trim().min(1).max(500),
});
export const reversalSchema = z.object({ reason: z.string().trim().min(1).max(500) });
export type ProductInput = z.infer<typeof productSchema>;
export type EntryInput = z.infer<typeof entrySchema>;
export type ExitInput = z.infer<typeof exitSchema>;
