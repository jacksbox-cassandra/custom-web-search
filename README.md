# Custom Web Search Skill

This OpenClaw skill provides a custom web search capability using DuckDuckGo (default) and Brave Search (optional, with API key), with true bidirectional fallback.

## Features

- DuckDuckGo Instant Answers API as the default provider
- Optional Brave Search API support (requires `BRAVE_API_KEY`)
- Bidirectional fallback: if the primary provider fails, automatically tries the other
- Proxy support for all requests via `https-proxy-agent`
- Configurable rate limiting and user-agent

## Usage

```js
const CustomWebSearch = require('./custom_web_search');

// Configure skill
const searchSkill = new CustomWebSearch({
  provider: 'duckduckgo', // or 'brave' (DDG is default)
  userAgent: 'MyCustomAgent/1.0',
  rateLimit: 1, // 1 request per second (0 = unlimited)
  proxy: null, // e.g., 'http://localhost:8888'
  enableFallback: true
});

// Optionally set Brave API key via env: process.env.BRAVE_API_KEY

(async () => {
  const query = 'OpenClaw AI';
  const results = await searchSkill.search(query);
  if (results.error) {
    console.error('Search error:', results.error);
  } else {
    console.log('Source:', results.source); // 'DuckDuckGo' or 'Brave'
    console.log('Data:', results.data);
  }
})();
```

## Configuration Options

- `provider` (string): Default provider: `'duckduckgo'` (default) or `'brave'`. If the chosen provider fails and `enableFallback` is `true`, the other provider will be tried (requires Brave key when falling back to Brave).
- `userAgent` (string): Custom User-Agent header for API requests.
- `rateLimit` (number): Requests per second limit; `0` means no limit.
- `proxy` (string|null): Optional proxy URL (HTTP proxy supported); passed to `node-fetch` via `HttpsProxyAgent`.
- `enableFallback` (boolean): Enables bidirectional fallback between DuckDuckGo and Brave.
- `braveApiKey` (string|null): Optional; Brave Search API key. Also read from environment variable `BRAVE_API_KEY`.

Notes:
- Brave API endpoint used: `https://api.search.brave.com/res/v1/web/search` (correct endpoint)
- DuckDuckGo API endpoint used: `https://api.duckduckgo.com/`

---

## DuckDuckGo Instant Answers API

API URL: `https://api.duckduckgo.com/?q=QUERY&format=json`

For more information, see [DuckDuckGo Instant Answers API documentation](https://duckduckgo.com/api).
