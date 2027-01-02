import { test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { trustProxySchema } from "../src/config/trust-proxy.js";

test("confiança no proxy exige número explícito de saltos", () => {
  assert.equal(trustProxySchema.parse(undefined), false);
  assert.equal(trustProxySchema.parse("0"), false);
  assert.equal(trustProxySchema.parse("1"), 1);
  for (const value of ["true", "-1", "1.5", "11", "loopback"])
    assert.equal(trustProxySchema.safeParse(value).success, false);
});

test("IP encaminhado só é usado quando o proxy é confiável", async () => {
  for (const [trust, expected] of [[false, "127.0.0.1"], [1, "192.0.2.10"]] as const) {
    const app = express();
    app.set("trust proxy", trust);
    app.get("/", (req, res) => { res.json({ ip: req.ip }); });
    const server = app.listen(0, "127.0.0.1");
    await new Promise<void>(resolve => server.once("listening", resolve));
    try {
      const address = server.address();
      assert.ok(address && typeof address !== "string");
      const response = await fetch(`http://127.0.0.1:${address.port}`, {
        headers: { "X-Forwarded-For": "192.0.2.10" },
      });
      assert.equal((await response.json() as { ip: string }).ip, expected);
    } finally {
      await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    }
  }
});
