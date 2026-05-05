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
  auth: {
    secret: env('ADMIN_JWT_SECRET'),
  },
  apiToken: {
    salt: env('API_TOKEN_SALT'),
  },
  transfer: {
    token: {
      salt: env('TRANSFER_TOKEN_SALT'),
    },
  },
  secrets: {
    encryptionKey: env('ENCRYPTION_KEY'),
  },
  flags: {
    nps: env.bool('FLAG_NPS', true),
    promoteEE: env.bool('FLAG_PROMOTE_EE', true),
  },
  };
};
