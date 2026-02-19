// Integration tests for custom_web_search skill
// Tests actual API calls with rate limiting

const assert = require('assert');

console.log('=== Integration Tests ===\n');

// Helper to handle ESM node-fetch
async function runTests() {
  const CustomWebSearch = require('../index');

  // Test 1: DuckDuckGo search with real API
  console.log('Test 1: DuckDuckGo Instant Answers API (real call)');
  try {
    const search = new CustomWebSearch({ rateLimit: 1 });
    
    // Note: This makes a real network request
    const result = await search._duckDuckGoSearch('Python programming');
    
    assert(typeof result === 'object', 'Result should be an object');
    assert(result.hasOwnProperty('abstractText') || result.hasOwnProperty('error'), 
           'Result should have expected properties');
    console.log('  ✓ DuckDuckGo API returned a response');
    console.log('  Abstract text:', result.abstractText ? result.abstractText.substring(0, 80) + '...' : '(empty)');
    console.log('');
  } catch (e) {
    console.log('  ✗ FAILED:', e.message, '\n');
  }

  // Test 2: DuckDuckGo with entity query (more likely to return results)
  console.log('Test 2: DuckDuckGo with entity query (Wikipedia)');
  try {
    const search = new CustomWebSearch({ rateLimit: 1 });
    const result = await search._duckDuckGoSearch('Stack Overflow');
    
    assert(typeof result === 'object', 'Result should be an object');
    console.log('  ✓ DuckDuckGo query executed');
    console.log('  Has abstract:', !!result.abstractText);
    console.log('  Abstract source:', result.abstractSource || 'N/A');
    console.log('  Related topics count:', result.relatedTopics?.length || 0);
    console.log('');
  } catch (e) {
    console.log('  ✗ FAILED:', e.message, '\n');
  }

  // Test 3: Search method without Brave key
  console.log('Test 3: Search without Brave API key');
  try {
    const search = new CustomWebSearch({ 
      rateLimit: 1,
      enableFallback: true 
    });
    // Ensure no brave key
    search.braveApiKey = null;
    
    const result = await search.search('JavaScript');
    assert(result.source === 'DuckDuckGo', 'Should fallback to DuckDuckGo when no Brave key');
    assert(result.data, 'Should have data property');
    console.log('  ✓ Falls back to DuckDuckGo without Brave key');
    console.log('  Source:', result.source);
    console.log('');
  } catch (e) {
    console.log('  ✗ FAILED:', e.message, '\n');
  }

  // Test 4: Error handling for empty query
  console.log('Test 4: Tool run validation');
  try {
    const CustomWebSearchTool = require('../tool');
    const tool = new CustomWebSearchTool({ rateLimit: 1 });
    
    try {
      await tool.run({}); // Empty query
      console.log('  ✗ Should have thrown error for empty query');
    } catch (e) {
      assert(e.message.includes('required'), 'Should throw meaningful error');
      console.log('  ✓ Validates query parameter');
      console.log('  Error message:', e.message);
    }
    console.log('');
  } catch (e) {
    console.log('  ✗ FAILED:', e.message, '\n');
  }

  // Test 5: Rate limiting
  console.log('Test 5: Rate limiting functionality');
  try {
    const search = new CustomWebSearch({ rateLimit: 2 }); // 2 requests per second
    
    const startTime = Date.now();
    await search._rateLimitDelay();
    await search._rateLimitDelay();
    const elapsed = Date.now() - startTime;
    
    // With 2 req/sec, there should be some delay between calls
    console.log('  ✓ Rate limiting executed');
    console.log('  Elapsed time for 2 rate-limited calls:', elapsed, 'ms');
    console.log('');
  } catch (e) {
    console.log('  ✗ FAILED:', e.message, '\n');
  }

  console.log('=== Integration Tests Complete ===');
}

runTests().catch(console.error);
