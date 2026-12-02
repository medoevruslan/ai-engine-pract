# Development Rules

These rules apply to all code inside the `bot/` directory. Extend and refine this file as the application evolves.

## Project Structure

```text
bot/
├── adapters/
├── application/
│   └── use-cases/
├── presentation/
├── index.mjs
└── AGENTS.md
```

### `adapters`

Contains adapters for external services and APIs. For example, `telegram-bot-api.mjs` is responsible for Telegram Bot API calls.

### `application`

Contains the application's application logic.

A use case is defined as an object with an `execute` method:

```js
export const someUseCase = {
  async execute(input) {
    // application logic
  },
};
```

### `presentation`

Contains the HTTP layer and Hono routes.

- `http-app.mjs` creates the main Hono application instance.
- Routers for specific integrations are kept in separate files.
- Telegram webhook routes are defined in `telegram-webhook-router.mjs`.

### `index.mjs`

Is the application entry point. It contains:

- configuration loading;
- HTTP server startup;
- external webhook setup;
- wiring of the ready-to-use HTTP application.

Do not put routing or application logic in `index.mjs`.

## Hono and Routing

The main application is created in the presentation layer:

```js
export const httpApp = new Hono();
```

Routers are mounted using `route`:

```js
httpApp.route("/telegram", telegramWebhookRouter);
```

Use a single `notFound` handler for unknown routes and return HTTP status `404`.

## Dependencies

Do not use dependency injection. Import dependencies directly from their respective modules.

## Telegram Webhook

The Telegram webhook is exposed at:

```text
{WEBHOOK_URL}/telegram
```

The webhook handler accepts a Telegram update, passes it to the relevant use case, and returns a JSON response with `ok: true`.

## Updating the Rules

Add new architectural agreements to this file. When an existing rule changes, update the relevant section so this file reflects the current project state.
