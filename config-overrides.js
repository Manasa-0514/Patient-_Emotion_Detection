const { override } = require('customize-cra');

module.exports = override(
  (config) => {
    // Remove source-map-loader
    config.module.rules = config.module.rules.map(rule => {
      if (rule.oneOf) {
        rule.oneOf = rule.oneOf.map(oneOfRule => {
          if (oneOfRule.loader && oneOfRule.loader.includes('source-map-loader')) {
            // Exclude face-api.js from source map loading
            oneOfRule.exclude = [
              ...(oneOfRule.exclude || []),
              /node_modules\/face-api\.js/
            ];
          }
          return oneOfRule;
        });
      }
      return rule;
    });
    
    return config;
  }
);