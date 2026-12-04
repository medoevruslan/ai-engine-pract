import { Hono } from "hono";
import { commandRouter } from "../application/command-router.mjs";
import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { renderTelegramMessage } from "./telegram/messages.mjs";

export const telegramWebhookRouter = new Hono();

telegramWebhookRouter.post("/webhook", async (c) => {
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const receivedSecret = c.req.header("X-Telegram-Bot-Api-Secret-Token");

  if (!expectedSecret || receivedSecret !== expectedSecret) {
    return c.json({ ok: false, error: "Unauthorized" }, 401);
  }

  const update = await c.req.json();

  console.log("Telegram update received:", update.update_id ?? "unknown");

  try {
    const result = await commandRouter.execute(update);
    const message = renderTelegramMessage(result);

    if (message !== null) {
      await telegramApiClient.message(update.message.chat.id, message);
    }
  } catch (error) {
    console.error("Failed to process Telegram update:", error.message);
  }

  return c.json({ ok: true });
});
