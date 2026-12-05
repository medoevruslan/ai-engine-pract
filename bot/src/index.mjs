import { serve } from "@hono/node-server";
import { telegramApiClient } from "./adapters/telegram-api-client.mjs";
import { httpApp } from "./presentation/http-app.mjs";

const port = Number(process.env.PORT ?? 3002);

const webhookUrl = process.env.WEBHOOK_URL + "/telegram/webhook";

serve({ fetch: httpApp.fetch, port }, async () => {
  try {
    console.log(`server started at ${port}`);
    const result = await telegramApiClient.setHook(webhookUrl);
    console.log(`Telegram webhook set: ${webhookUrl}`);
    console.log(result);
  } catch (error) {
    console.error("Failed to set Telegram webhook:", error.message);
  }
});
