# RAJAN AI Backend

Express backend for the RAJAN AI Android app.

## API

- `GET /` — service information
- `GET /health` — health check
- `POST /api/chat` — sends a message to the configured AI provider

### Chat request

```json
{
  "message": "Namaste Rajan AI"
}
```

Successful response:

```json
{
  "reply": "Namaste! Main Rajan AI hoon. Main aapki kya madad kar sakta hoon?"
}
```

## Run locally

Requires Node.js 18 or newer.

1. Install dependencies: `npm install`
2. Set the `OPENAI_API_KEY` environment variable in your server environment.
3. Optionally set `OPENAI_MODEL` (defaults to `gpt-4o-mini`).
4. Start: `npm start`

Do not put API keys in source files, GitHub commits, or the Android app. Add the key only as a private environment variable in the hosting provider's dashboard.

## Deploy

Create a Node.js web service from this repository on your chosen hosting provider. Use:

- Build command: `npm install`
- Start command: `npm start`
- Environment variable: `OPENAI_API_KEY` (private secret)

The host should provide the `PORT` environment variable automatically. After deployment, check `/health`.

## Android integration

Send a POST request to `https://YOUR-HOST/api/chat` with JSON body `{"message":"..." }`. Parse the JSON `reply` field. Replace `YOUR-HOST` with the real HTTPS address assigned by your hosting provider.
