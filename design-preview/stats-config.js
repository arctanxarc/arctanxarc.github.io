'use strict';
window.BLOG_STATS = Object.freeze({
  // Fill in your own GoatCounter site URL, e.g. https://YOURCODE.goatcounter.com
  // Enable "Allow adding visitor counts on your website" in that site's settings.
  siteUrl: '',
  allowedHosts: ['arctanxarc.github.io'],
  excludedPathPrefixes: ['/design-preview/'],
  // Stable article identities: themes, aliases and query parameter order do not split counts.
  pathPrefix: '/blog/',
  timeoutMs: 7000
});
