import { convertCurrencyUseCase } from "./use-cases/convert-currency-use-case.mjs";
import { defaultMessageUseCase } from "./use-cases/default-message-use-case.mjs";
import { earthquakesUseCase } from "./use-cases/earthquakes-use-case.mjs";
import { startUseCase } from "./use-cases/start-use-case.mjs";
import { weatherUseCase } from "./use-cases/weather-use-case.mjs";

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

    if (weatherUseCase.canHandle(text)) {
      return weatherUseCase.execute(update);
    }

    if (earthquakesUseCase.canHandle(text)) {
      return earthquakesUseCase.execute(update);
    }

    return defaultMessageUseCase.execute(update);
  },
};
