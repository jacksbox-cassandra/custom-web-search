# Custom Web Search Skill - Setup Instructions

## Overview
Custom Web Search provides web search capabilities using **DuckDuckGo (default)** and **Brave Search (optional fallback)**. DuckDuckGo requires no API key, while Brave Search requires a `BRAVE_API_KEY`.

## Current State
✅ All tests passing:
- Basic functionality tests ✓
- Integration tests with real API calls ✓
- DuckDuckGo default provider ✓
- Brave fallback working ✓
- Rate limiting ✓
- Proxy support ✓

## Installation

### 1. Dependencies Already Installed
The skill has these npm packages installed:
- `node-fetch@^2.7.0`
- `https-proxy-agent@^7.0.4`

```bash
cd ~/.openclaw/skills/custom_web_search
npm install
```

### 2. Optional: Configure Brave Search API Key
For Brave Search fallback, set your API key:

```bash
export BRAVE_API_KEY="your-api-key-here"
```

Add to `~/.zshrc` or `~/.bashrc` for persistence.

## Usage in Agents

### Direct Usage (Node.js)
```javascript
const CustomWebSearch = require('./custom_web_search');

const search = new CustomWebSearch({
  provider: 'duckduckgo',     // 'duckduckgo' (default) or 'brave'
  enableFallback: true,       // fallback to other provider on failure
  rateLimit: 1               // 1 request per second
});

const result = await search.search('OpenClaw AI');
console.log('Source:', result.source);   // 'DuckDuckGo' or 'Brave'
console.log('Data:', result.data);
```

### As OpenClaw Tool
```javascript
const CustomWebSearchTool = require('./custom_web_search/tool');

const tool = new CustomWebSearchTool({
  provider: 'duckduckgo',
  enableFallback: true
});

const result = await tool.run({ query: 'Python tutorial' });
```

### Registration
The skill auto-registers via `_registration.js`:
```javascript
const registerSkill = require('./custom_web_search/_registration');
registerSkill(openclaw);  // registers as 'custom_web_search'
```

## Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `provider` | string | `'duckduckgo'` | Default provider: `'duckduckgo'` or `'brave'` |
| `userAgent` | string | `'OpenClawCustomWebSearch/1.0'` | Custom User-Agent header |
| `rateLimit` | number | `0` | Requests per second (0 = unlimited) |
| `proxy` | string/null | `null` | HTTP proxy URL (optional) |
| `enableFallback` | boolean | `true` | Enable bidirectional fallback |
| `braveApiKey` | string/null | `null` | Brave API key (also reads from `BRAVE_API_KEY` env) |

## Provider Behavior

### DuckDuckGo (Default)
- **No API key required** (free, no signup)
- Returns: `abstractText`, `abstractSource`, `abstractURL`, `relatedTopics[]`, `results[]`
- Best for: Quick facts, definitions, entity information
- Endpoint: `https://api.duckduckgo.com/`

### Brave Search (Optional)
- **Requires API key** (freemium, signup at brave.com/search/api)
- Returns: `results[]` with `title`, `snippet`, `url`
- Best for: Full web search results
- Endpoint: `https://api.search.brave.com/`

## Provider Priority & Fallback

When `enableFallback: true`:

1. **If `provider: 'duckduckgo'` (default):**
   - Try DuckDuckGo first
   - If fails AND `braveApiKey` is set → fallback to Brave
   - If no Brave key → return DuckDuckGo error

2. **If `provider: 'brave'`:**
   - Try Brave first (requires API key)
   - If fails → fallback to DuckDuckGo

## Running Tests

```bash
cd ~/.openclaw/skills/custom_web_search

# Basic tests (no network)
node tests/test_basic.js

# Integration tests (with real API calls)
node tests/test_integration.js
```

## Response Format

```javascript
{
  source: 'DuckDuckGo',  // or 'Brave'
  data: {
    // DuckDuckGo structure:
    abstractText: '...',
    abstractSource: 'Wikipedia',
    abstractURL: 'https://...',
    relatedTopics: [...],
    results: [...],

    // OR Brave structure:
    results: [
      { title: '...', snippet: '...', url: '...' },
      ...
    ]
  }
}
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Brave API key not configured" | Set `BRAVE_API_KEY` env variable or pass `braveApiKey` in config |
| Rate limit errors | Increase `rateLimit` value or reduce request frequency |
| Proxy issues | Verify proxy URL format: `http://host:port` |
| Empty results | DuckDuckGo works best with entity queries (names, concepts) |

## Files
- `index.js` - Core CustomWebSearch class
- `tool.js` - OpenClaw tool wrapper
- `_registration.js` - Skill registration
- `schema.json` - JSON schema for config validation
- `tests/test_basic.js` - Basic unit tests
- `tests/test_integration.js` - Integration tests with real APIs
