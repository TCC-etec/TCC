import { test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { loginRateLimit, LOGIN_ATTEMPT_LIMIT } from "../src/middlewares/rate-limit.middleware.js";

test("tentativas repetidas de login recebem 429", async () => {
  const app = express();
  app.post("/login", loginRateLimit, (_req, res) => { res.sendStatus(422); });
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>(resolve => server.once("listening", resolve));
  try {
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    for (let i = 0; i < LOGIN_ATTEMPT_LIMIT; i++)
      assert.equal((await fetch(`http://127.0.0.1:${address.port}/login`, { method: "POST" })).status, 422);
    const limited = await fetch(`http://127.0.0.1:${address.port}/login`, { method: "POST" });
    assert.equal(limited.status, 429);
    assert.equal((await limited.json() as { error: { code: string } }).error.code, "LOGIN_RATE_LIMITED");
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});
