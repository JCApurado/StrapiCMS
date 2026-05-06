const path = require('path');

/**
 * Typing for Strapi `env` helper: a callable function that also exposes
 * helper methods `int`, `bool`, and `array`.
 *
 * @typedef {((key: string, fallback?: any) => any) & {
 *   int: (key: string, fallback?: number) => number,
 *   bool: (key: string, fallback?: boolean) => boolean,
 *   array: (key: string, fallback?: string[]) => string[]
 * }} EnvFn
 */

/**
 * @param {{env: EnvFn}} options
 */

module.exports = ({ env }) => ({
  upload: {
    config: {
      provider: "strapi-upload-supabase-provider",
      providerOptions: {
        apiUrl: env("SUPABASE_API_URL"),
        apiKey: env("SUPABASE_API_KEY"),
        bucket: env("SUPABASE_BUCKET_NAME"),
        directory: env("SUPABASE_BUCKET_DIRECTORY"),
      },
      sizeLimit: 250 * 1024 * 1024,
      // Disable thumbnail generation
      breakpoints: {
        xlarge: null,
        large: null,
        medium: null,
        small: null,
        xsmall: null,
      },
    },
  },
});