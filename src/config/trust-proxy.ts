import { z } from "zod";

// Zero desabilita a confiança em cabeçalhos encaminhados.
export const trustProxySchema = z.string().default("0")
  .refine(value => /^(0|[1-9]\d*)$/.test(value) && Number(value) <= 10, {
    message: "TRUST_PROXY deve ser um número inteiro de saltos entre 0 e 10.",
  })
  .transform(value => Number(value) === 0 ? false : Number(value));
