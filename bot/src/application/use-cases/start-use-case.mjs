export const startUseCase = {
  canHandle(text) {
    if (typeof text !== "string") {
      return false;
    }

    const command = text.trim().split(/\s+/)[0]?.toLowerCase().split("@")[0];
    return command === "/start";
  },

  async execute(update) {
    const message = update?.message;
    const name = message?.from?.first_name?.trim();

    if (message?.chat?.id === undefined) {
      return null;
    }

    return {
      status: "greeting",
      name: name || null,
    };
  },
};
