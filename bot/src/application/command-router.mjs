import { convertCurrencyUseCase } from "./use-cases/convert-currency-use-case.mjs";
import { defaultMessageUseCase } from "./use-cases/default-message-use-case.mjs";
import { startUseCase } from "./use-cases/start-use-case.mjs";

export const commandRouter = {
  async execute(update) {
    if (!update?.message) {
      return null;
    }

    const text = update?.message?.text;

    if (startUseCase.canHandle(text)) {
      return startUseCase.execute(update);
    }

    if (convertCurrencyUseCase.canHandle(text)) {
      return convertCurrencyUseCase.execute(update);
    }

    return defaultMessageUseCase.execute(update);
  },
};
