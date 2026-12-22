import { eventDataSchema } from "../validators/activity.validator.js";
import { HttpError } from "../utils/http-error.js";
import { checkRole } from "../middlewares/auth.middleware.js";

// Pedidos antigos ou incompletos não devem gerar eventos com dados inválidos.
export function eventProposal(
  action: string,
  targetType: string,
  targetId: string | null,
  data: unknown,
) {
  if(checkRole("ADMIN")) throw new HttpError(
      401,
      "UNAUTHORIZED",
      "Acesso não autorizado.",
    );
  if (
    targetType !== "Event" ||
    (action !== "CREATE_EVENT" && action !== "UPDATE_EVENT") ||
    (action === "UPDATE_EVENT" && !targetId) ||
    (action === "CREATE_EVENT" && targetId)
  )
    throw new HttpError(
      409,
      "INVALID_REQUEST",
      "Solicitação de evento inconsistente.",
    );
  const parsed = eventDataSchema.safeParse(data);
  if (!parsed.success)
    throw new HttpError(
      422,
      "INVALID_REQUEST",
      "Dados da solicitação inválidos.",
    );
  return parsed.data;
}
