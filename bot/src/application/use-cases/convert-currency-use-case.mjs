import { frankfurterApi } from "../../adapters/frankfurter-api.mjs";

const parseRequest = (text) => {
  const parts = text.trim().split(/\s+/);
  const command = parts[0]?.toLowerCase().split("@")[0];

  if (command !== "/convert" || parts.length !== 4) {
    return null;
  }

  const amount = Number(parts[1].replace(",", "."));
  const fromCurrency = parts[2]?.toUpperCase();
  const toCurrency = parts[3]?.toUpperCase();

  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !/^[A-Z]{3}$/.test(fromCurrency) ||
    !/^[A-Z]{3}$/.test(toCurrency)
  ) {
    return null;
  }

  return { amount, fromCurrency, toCurrency };
};

export const convertCurrencyUseCase = {
  canHandle(text) {
    if (typeof text !== "string") {
      return false;
    }

    const command = text.trim().split(/\s+/)[0]?.toLowerCase().split("@")[0];
    return command === "/convert";
  },

  async execute(update) {
    const chatId = update?.message?.chat?.id;
    const text = update?.message?.text;

    if (chatId === undefined || typeof text !== "string") {
      return null;
    }

    const request = parseRequest(text);

    if (!request) {
      return { status: "invalid_request" };
    }

    try {
      const rate =
        request.fromCurrency === request.toCurrency
          ? {
              date: new Date().toISOString().slice(0, 10),
              rate: 1,
            }
          : await frankfurterApi.rate(
              request.fromCurrency,
              request.toCurrency,
            );

      return {
        status: "converted",
        amount: request.amount,
        fromCurrency: request.fromCurrency,
        toCurrency: request.toCurrency,
        date: rate.date,
        rate: rate.rate,
      };
    } catch (error) {
      if (error.status === 422) {
        return {
          status: "unknown_currency",
          currency: error.currency ?? request.toCurrency,
        };
      }

      return { status: "service_unavailable" };
    }
  },
};
