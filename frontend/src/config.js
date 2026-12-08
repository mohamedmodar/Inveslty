// Base URL of the Investly REST API.
//
// - Local development: leave VITE_API_URL unset, the API runs on :9000.
// - Docker / nginx:    the build sets VITE_API_URL=/api and nginx proxies
//                      /api/* to the backend container, so the browser only
//                      ever talks to a single origin (cookies just work).
export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:9000').replace(
  /\/+$/,
  ''
);

export default API_BASE_URL;
