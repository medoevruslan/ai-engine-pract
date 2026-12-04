export const defaultMessageUseCase = {
  async execute(update) {
    if (update?.message?.chat?.id === undefined) {
      return null;
    }

    return { status: "default_help" };
  },
};
