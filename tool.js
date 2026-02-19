const CustomWebSearch = require('./index');

class CustomWebSearchTool {
  constructor(config) {
    this.searcher = new CustomWebSearch(config);
  }

  async run({ query }) {
    if (!query) {
      throw new Error('Query parameter is required');
    }
    return await this.searcher.search(query);
  }
}

module.exports = CustomWebSearchTool;
