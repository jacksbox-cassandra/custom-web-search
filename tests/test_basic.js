// Basic functionality tests for custom_web_search skill
const assert = require('assert');

console.log('=== Custom Web Search Skill Tests ===\n');

// Test 1: Module exports correctly
console.log('Test 1: Module exports check');
try {
  const CustomWebSearch = require('../index');
  assert(typeof CustomWebSearch === 'function', 'CustomWebSearch should be a class/function');
  console.log('  ✓ Module exports CustomWebSearch class\n');
} catch (e) {
  console.log('  ✗ FAILED:', e.message, '\n');
}

// Test 2: Constructor with default config
console.log('Test 2: Constructor with default config');
try {
  const CustomWebSearch = require('../index');
  const search = new CustomWebSearch({});
  assert(search.userAgent === 'OpenClawCustomWebSearch/1.0', 'Default userAgent should match');
  assert(search.rateLimit === 0, 'Default rateLimit should be 0');
  assert(search.proxy === null, 'Default proxy should be null');
  assert(search.enableFallback === true, 'Default enableFallback should be true');
  console.log('  ✓ Default config values set correctly\n');
} catch (e) {
  console.log('  ✗ FAILED:', e.message, '\n');
}

// Test 3: Constructor with custom config
console.log('Test 3: Constructor with custom config');
try {
  const CustomWebSearch = require('../index');
  const search = new CustomWebSearch({
    userAgent: 'CustomAgent/2.0',
    rateLimit: 5,
    proxy: 'http://proxy.example.com:8080',
    enableFallback: false
  });
  assert(search.userAgent === 'CustomAgent/2.0', 'Custom userAgent should be set');
  assert(search.rateLimit === 5, 'Custom rateLimit should be set');
  assert(search.proxy === 'http://proxy.example.com:8080', 'Custom proxy should be set');
  assert(search.enableFallback === false, 'Custom enableFallback should be set');
  console.log('  ✓ Custom config values set correctly\n');
} catch (e) {
  console.log('  ✗ FAILED:', e.message, '\n');
}

// Test 4: Tool class
console.log('Test 4: Tool class instantiation');
try {
  const CustomWebSearchTool = require('../tool');
  const tool = new CustomWebSearchTool({ userAgent: 'Test/1.0' });
  assert(tool.searcher, 'Tool should have searcher instance');
  assert(tool.searcher.userAgent === 'Test/1.0', 'Tool should pass config to searcher');
  console.log('  ✓ Tool class instantiates correctly\n');
} catch (e) {
  console.log('  ✗ FAILED:', e.message, '\n');
}

// Test 5: Schema validation check
console.log('Test 5: Schema structure check');
try {
  const schema = require('../schema.json');
  assert(schema.title, 'Schema should have title');
  assert(schema.properties, 'Schema should have properties');
  assert(schema.properties.userAgent, 'Schema should define userAgent');
  assert(schema.properties.rateLimit, 'Schema should define rateLimit');
  assert(schema.properties.proxy, 'Schema should define proxy');
  assert(schema.properties.enableFallback, 'Schema should define enableFallback');
  console.log('  ✓ Schema structure is valid\n');
} catch (e) {
  console.log('  ✗ FAILED:', e.message, '\n');
}

console.log('=== Basic Tests Complete ===');
