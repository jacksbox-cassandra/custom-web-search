const CustomWebSearchTool = require('./tool');
const schema = require('./schema.json');

function registerSkill(openclaw) {
  openclaw.registerTool('custom_web_search', CustomWebSearchTool, {
    schema,
    description: 'Custom web search skill using DuckDuckGo and Brave Search API fallback',
    category: 'search',
  });
}

module.exports = registerSkill;
