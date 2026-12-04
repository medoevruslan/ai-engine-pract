import { currencyMessages } from "./currency-messages.mjs";
import { weatherMessages } from "./weather-messages.mjs";

const formatGreeting = (name) =>
  name
    ? `👋 Привет, ${name}! Я умею конвертировать валюты и показывать погоду.\nПопробуй, например:\n/convert 100 USD EUR\n/weather Минск`
    : "👋 Привет! Я умею конвертировать валюты и показывать погоду.\nПопробуй, например:\n/convert 100 USD EUR\n/weather Минск";

const formatDefaultHelp = () =>
  "Рад буду помочь, выбери команду:\n/start — приветствие\n/convert <сумма> <из валюты> <в валюту> — конвертация, например /convert 100 USD EUR\n/weather <город> — погода сейчас, например /weather Минск";

export const renderTelegramMessage = (result) => {
  switch (result?.status) {
    case "greeting":
      return formatGreeting(result.name);
    case "default_help":
      return formatDefaultHelp();
    case "converted":
      return currencyMessages.formatConverted(result);
    case "invalid_request":
      return currencyMessages.invalidRequest();
    case "unknown_currency":
      return currencyMessages.unknownCurrency(result.currency);
    case "service_unavailable":
      return currencyMessages.serviceUnavailable();
    case "weather_received":
      return weatherMessages.formatWeather(result);
    case "weather_city_missing":
      return weatherMessages.cityMissing();
    case "weather_city_not_found":
      return weatherMessages.cityNotFound(result.city);
    case "weather_service_unavailable":
      return weatherMessages.serviceUnavailable();
    default:
      return null;
  }
};
