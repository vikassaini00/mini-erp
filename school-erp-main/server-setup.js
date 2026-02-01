// server-setup.js (New Version using node-fetch)

// This script replaces the built-in fetch with the more stable node-fetch library.
const fetch = require('node-fetch');

if (!global.fetch) {
  global.fetch = fetch;
  global.Response = fetch.Response;
  global.Headers = fetch.Headers;
  global.Request = fetch.Request;
}