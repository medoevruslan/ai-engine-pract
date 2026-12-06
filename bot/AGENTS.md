# Development Rules

These rules apply to all code and documentation inside the `bot/` directory. Extend and refine this file as the application evolves.

## Project Structure

```text
bot/
├── src/
│   ├── adapters/
│   ├── application/
│   │   └── use-cases/
│   ├── presentation/
│   └── index.mjs
├── docs/
│   └── diagrams/
├── package.json
└── AGENTS.md
```

Application source code belongs under `src/`. Documentation and architecture diagrams belong under `docs/`.

### `src/adapters`

Contains adapters for external services and APIs. For example, `telegram-api-client.mjs`, `frankfurter-api.mjs`, and `weather-api.mjs` are responsible for Telegram, currency-rate, and weather API calls.

Earthquake integrations are split into `geocoder-api.mjs` for resolving a concrete location and `usgs-earthquake-api.mjs` for retrieving and normalizing recent USGS events. External API response shapes must not leak into the application or presentation layers.

### `src/application`

Contains the application's application logic.

A use case is defined as an object with an `execute` method:

```js
export const someUseCase = {
  async execute(input) {
    // application logic
  },
};
```

Application use cases return statuses and data. They do not format Telegram text and do not send messages through Telegram adapters.

Command-specific use cases are stored in `src/application/use-cases/`. Telegram command parsing and routing are kept in `src/presentation/telegram/command-router.mjs`.

Presentation adapters must translate external payloads into application input contracts before invoking a use case. Application use cases must not receive Telegram updates, inspect `message`, `chat`, or `from`, or parse Telegram command text. For example, currency conversion receives `{ amount, from, to }`, weather receives `{ city }`, and earthquake search receives `{ query }`.

The earthquake flow uses `earthquakes-use-case.mjs` and `earthquake-search-area.mjs`. Supported continents are resolved locally; other queries are geocoded and searched within a 100 km radius. The use case returns statuses such as `earthquakes_found`, `earthquakes_empty`, `earthquakes_location_not_found`, and `earthquakes_service_unavailable`.

### `src/presentation`

Contains the HTTP layer and Hono routes.

- `http-app.mjs` creates the main Hono application instance.
- Routers for specific integrations are kept in separate files.
- Telegram webhook routes are defined in `telegram-webhook-router.mjs`.
- Telegram response texts and formatting are kept in `telegram/messages.mjs` and feature-specific message modules such as `telegram/earthquake-messages.mjs`.

The presentation layer sends the final message through `telegram-api-client.mjs` after receiving an application result.

### `docs/diagrams`

Contains PlantUML architecture diagrams. C4 diagrams use the following naming:

- `c4-container.puml` — C4 level 2, container diagram;
- `c4-component.puml` — C4 level 3, component diagram.

Use `!pragma layout smetana` so the diagrams do not require a local Graphviz installation.

Component diagrams are organized under `docs/diagrams/components/` by use case or shared scenario. Each diagram should show only the components involved in that scenario and group them into Presentation, Application, and Adapters layers.

### `src/index.mjs`

Is the application entry point. It contains:

- configuration loading;
- HTTP server startup;
- external webhook setup;
- wiring of the ready-to-use HTTP application.

Do not put routing or application logic in `src/index.mjs`.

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

The current Telegram route composition is:

```text
httpApp.route("/telegram", telegramWebhookRouter)
telegramWebhookRouter.post("/webhook", ...)
```

Therefore, the complete webhook endpoint is:

```text
POST /telegram/webhook
```

## Dependencies

Do not use dependency injection. Import dependencies directly from their respective modules.

## Telegram Webhook

The Telegram webhook is exposed at:

```text
{WEBHOOK_URL}/telegram/webhook
```

The webhook handler accepts a Telegram update, passes it to the presentation command router, and returns a JSON response with `ok: true`.

## Configuration and Secrets

- Runtime environment variables are centralized in the `config` object exported by `src/config.mjs`.
- Application code imports `config` and must not read `process.env` directly.
- The application validates every config field before starting the HTTP server.
- Runtime environment variables are loaded by Node using the `--env-file=.env.local` option from the package scripts.
- Keep local secrets in `.env.local`.
- Never commit Telegram tokens or other secrets.
- Do not print tokens in logs or documentation.

## Commands

Run these commands from the `bot/` directory:

```bash
pnpm start
pnpm dev:watch
```

The application entry point is `src/index.mjs`.

## Updating the Rules

Add new architectural agreements to this file. When an existing rule changes, update the relevant section so this file reflects the current project state.
