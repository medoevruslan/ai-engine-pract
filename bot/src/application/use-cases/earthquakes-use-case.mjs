import { usgsEarthquakeApi } from "../../adapters/usgs-earthquake-api.mjs";
import { resolveEarthquakeSearchArea } from "../earthquake-search-area.mjs";

const parseQuery = (text) => {
  const parts = text.trim().split(/\s+/);
  const command = parts[0]?.toLowerCase().split("@")[0];
  return command === "/earthquakes" ? parts.slice(1).join(" ").trim() : null;
};

export const earthquakesUseCase = {
  canHandle(text) {
    if (typeof text !== "string") return false;
    return text.trim().split(/\s+/)[0]?.toLowerCase().split("@")[0] === "/earthquakes";
  },

  async execute(update) {
    const text = update?.message?.text;
    if (typeof text !== "string") return null;
    const query = parseQuery(text);
    if (!query) return { status: "earthquakes_location_missing" };

    try {
      const search = await resolveEarthquakeSearchArea(query);
      if (!search) return { status: "earthquakes_location_not_found", query };

      const events = await usgsEarthquakeApi.recent(search.area);
      return {
        status: events.length ? "earthquakes_found" : "earthquakes_empty",
        query: search.label,
        events,
      };
    } catch {
      return { status: "earthquakes_service_unavailable" };
    }
  },
};
