/**
 * @typedef {((key: string, fallback?: unknown) => unknown) & {
 *   int: (key: string, fallback?: number) => number,
 *   bool: (key: string, fallback?: boolean) => boolean,
 *   array: (key: string, fallback?: string[]) => string[]
 * }} EnvFn
 */

/** @param {{ env: EnvFn }} options */
module.exports = (options) => {
  const env = options.env;

  return {
    host: env('HOST', '0.0.0.0'),
    port: env.int('PORT', 1337),
    app: {
      keys: env.array('APP_KEYS'),
    },
    webhooks: {
      populateRelations: env.bool('WEBHOOKS_POPULATE_RELATIONS', false),
    },
  };
};
