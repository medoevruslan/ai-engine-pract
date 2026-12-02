import { Hono } from "hono";
import { echoMessageUseCase } from "../application/use-cases/echo-message-use-case.mjs";

export const telegramWebhookRouter = new Hono();

telegramWebhookRouter.post("/webhook", async (c) => {
  const update = await c.req.json();

  console.log("Telegram update received:", update.update_id ?? "unknown");
  await echoMessageUseCase.execute(update);

  return c.json({ ok: true });
});
