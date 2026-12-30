import { rateLimit } from "express-rate-limit";

export const LOGIN_ATTEMPT_LIMIT = 10;

// Os contadores são locais ao processo. O login tem uma janela própria.
export const apiRateLimit = rateLimit({
  windowMs: 60_000,
  limit: 200,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Muitas requisições. Tente novamente mais tarde." } },
});

export const loginRateLimit = rateLimit({
  windowMs: 15 * 60_000,
  limit: LOGIN_ATTEMPT_LIMIT,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: { code: "LOGIN_RATE_LIMITED", message: "Muitas tentativas de login. Aguarde antes de tentar novamente." } },
});
