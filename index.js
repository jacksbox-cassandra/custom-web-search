const fetch = require('node-fetch');
const { HttpsProxyAgent } = require('https-proxy-agent');

class CustomWebSearch {
  constructor(config) {
    this.userAgent = config.userAgent || 'OpenClawCustomWebSearch/1.0';
    this.rateLimit = config.rateLimit || 0; // requests per second, 0 = no limit
    this.proxy = config.proxy || null;
    this.enableFallback = config.enableFallback !== undefined ? config.enableFallback : true;
    // Default provider is DuckDuckGo, can be 'duckduckgo' or 'brave'
    this.provider = config.provider || 'duckduckgo';
    this.lastRequestTime = 0;
    this.braveApiKey = process.env.BRAVE_API_KEY || null;
  }

  _getProxyAgent() {
    if (!this.proxy) return undefined;
    try {
      return new HttpsProxyAgent(this.proxy);
    } catch (_) {
      return undefined;
    }
  }

  async _rateLimitDelay() {
    if (this.rateLimit > 0) {
      const now = Date.now();
      const delayMs = this.lastRequestTime + (1000 / this.rateLimit) - now;
      if (delayMs > 0) {
        await new Promise(res => setTimeout(res, delayMs));
      }
      this.lastRequestTime = Date.now();
    }
  }

  async _duckDuckGoSearch(query) {
    await this._rateLimitDelay();
    const url = new URL('https://api.duckduckgo.com/');
    url.searchParams.set('q', query);
    url.searchParams.set('format', 'json');
    url.searchParams.set('no_redirect', '1');
    url.searchParams.set('skip_disambig', '1');

    const headers = { 'User-Agent': this.userAgent };
    const response = await fetch(url.toString(), { headers, agent: this._getProxyAgent() });
    if (!response.ok) {
      throw new Error(`DuckDuckGo API request failed: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    return this._parseDuckDuckGoResponse(data);
  }

  async _braveSearch(query) {
    if (!this.braveApiKey) {
      throw new Error('Brave API key not configured');
    }
    await this._rateLimitDelay();
    // Correct Brave API endpoint: api.search.brave.com
    const url = new URL('https://api.search.brave.com/res/v1/web/search');
    url.searchParams.set('q', query);
    url.searchParams.set('freshness', 'py'); // past year as example
    const headers = {
      'User-Agent': this.userAgent,
      'Accept': 'application/json',
      'X-Subscription-Token': this.braveApiKey,
    };
    const response = await fetch(url.toString(), { headers, agent: this._getProxyAgent() });
    if (!response.ok) {
      throw new Error(`Brave API request failed: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    return this._parseBraveResponse(data);
  }

  _parseDuckDuckGoResponse(data) {
    const results = {
      abstractText: data.AbstractText || '',
      abstractSource: data.AbstractSource || '',
      abstractURL: data.AbstractURL || '',
      relatedTopics: data.RelatedTopics || [],
      results: data.Results || [],
    };
    results.relatedTopics = this._flattenRelatedTopics(results.relatedTopics);
    return results;
  }

  _parseBraveResponse(data) {
    // Brave web results are typically under data.web.results
    const results = (data && data.web && Array.isArray(data.web.results))
      ? data.web.results
      : [];
    return results.map(item => ({
      title: item.title || '',
      snippet: item.snippet || item.description || '',
      url: item.url || ''
    }));
  }

  _flattenRelatedTopics(relatedTopics) {
    let flatList = [];
    function flatten(items) {
      for (const item of items) {
        if (item.Topics) {
          flatten(item.Topics);
        } else {
          flatList.push(item);
        }
      }
    }
    flatten(relatedTopics);
    return flatList;
  }

  async search(query) {
    const errors = [];

    const tryBrave = async () => {
      const data = await this._braveSearch(query);
      return { source: 'Brave', data };
    };

    const tryDDG = async () => {
      const data = await this._duckDuckGoSearch(query);
      return { source: 'DuckDuckGo', data };
    };

    // Determine order based on provider config (DuckDuckGo is now default)
    let attempts = [];
    if (this.provider === 'brave' && this.braveApiKey) {
      attempts.push({ name: 'Brave', fn: tryBrave });
      attempts.push({ name: 'DuckDuckGo', fn: tryDDG });
    } else {
      // Default is DuckDuckGo
      attempts.push({ name: 'DuckDuckGo', fn: tryDDG });
      if (this.braveApiKey) {
        attempts.push({ name: 'Brave', fn: tryBrave });
      }
    }

    for (const attempt of attempts) {
      try {
        const result = await attempt.fn();
        return result;
      } catch (err) {
        errors.push(`${attempt.name}: ${err.message}`);
        if (!this.enableFallback) {
          return { error: err.message };
        }
        // Continue to next provider
      }
    }

    // All providers failed
    return { error: errors.join(' | ') || 'No results' };
  }
}

module.exports = CustomWebSearch;
