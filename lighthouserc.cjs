const { chromium } = require('playwright');

module.exports = {
  ci: {
    collect: {
      staticDistDir: './',
      url: ['http://localhost/', 'http://localhost/contratacoes/', 'http://localhost/contratacoes/014-2026/', 'http://localhost/obras/'],
      numberOfRuns: 1,
      chromePath: chromium.executablePath(),
      settings: {
        chromeFlags: '--no-sandbox'
      }
    },
    assert: {
      assertions: {
        'categories:performance': ['warn', { minScore: 0.75 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['warn', { minScore: 0.90 }],
        'categories:seo': ['warn', { minScore: 0.90 }],
        'resource-summary:total:size': ['error', { maxNumericValue: 250000 }],
        'resource-summary:script:size': ['error', { maxNumericValue: 50000 }],
        'resource-summary:stylesheet:size': ['error', { maxNumericValue: 50000 }],
        'resource-summary:image:size': ['error', { maxNumericValue: 150000 }],
        'resource-summary:font:size': ['error', { maxNumericValue: 125000 }]
      }
    }
  }
};
