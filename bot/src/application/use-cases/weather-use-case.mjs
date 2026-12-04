import { weatherApi } from "../../adapters/weather-api.mjs";

const parseCity = (text) => {
  const parts = text.trim().split(/\s+/);
  const command = parts[0]?.toLowerCase().split("@")[0];

  if (command !== "/weather") {
    return null;
  }

  return parts.slice(1).join(" ").trim();
};

export const weatherUseCase = {
  canHandle(text) {
    if (typeof text !== "string") {
      return false;
    }

    const command = text.trim().split(/\s+/)[0]?.toLowerCase().split("@")[0];
    return command === "/weather";
  },

  async execute(update) {
    const message = update?.message;
    const text = message?.text;

    if (message?.chat?.id === undefined || typeof text !== "string") {
      return null;
    }

    const city = parseCity(text);

    if (!city) {
      return { status: "weather_city_missing" };
    }

    try {
      const result = await weatherApi.current(city);

      return {
        status: "weather_received",
        location: {
          name: result.location.name,
          country: result.location.country,
          localtime: result.location.localtime,
        },
        current: {
          condition: result.current.condition.text,
          temperature: result.current.temp_c,
          feelsLike: result.current.feelslike_c,
          windKph: result.current.wind_kph,
          humidity: result.current.humidity,
        },
      };
    } catch (error) {
      if (error.code === 1006) {
        return { status: "weather_city_not_found", city };
      }

      return { status: "weather_service_unavailable" };
    }
  },
};
