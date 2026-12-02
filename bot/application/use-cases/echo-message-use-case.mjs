import { telegramBotApi } from "../../adapters/telegram-bot-api.mjs";

export const echoMessageUseCase = {
  async execute(update) {
    const message = update?.message;
    const chatId = message?.chat?.id;
    const text = message?.text;

    if (chatId === undefined || typeof text !== "string") {
      return null;
    }

    return telegramBotApi.message(chatId, `Это эхо сообщения: ${text}`);
  },
};
