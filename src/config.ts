/**
 * Central runtime configuration.
 *
 * The Outscraper (Google Maps places) key is read from a Vite env var so it can
 * be swapped per-environment without touching source. Set it in a local `.env`:
 *
 *   VITE_OUTSCRAPER_API_KEY=your_key_here
 *
 * A public demo key is used as a fallback so the app still runs out of the box.
 */
export const OUTSCRAPER_API_KEY: string =
  import.meta.env.VITE_OUTSCRAPER_API_KEY ??
  "YjE5YzI1NzQ0MTRjNGQwOWJmYzU3YzZmNmU5NDZiNTZ8N2Y5YWRkMjA2Ng";

export const OUTSCRAPER_BASE_URL = "https://api.app.outscraper.com/maps/search-v3";
