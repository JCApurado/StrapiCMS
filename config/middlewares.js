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

module.exports = ({ env }) => [
  'strapi::logger',
  'strapi::errors',
  {
    name: 'strapi::security',
    config: {
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'connect-src': ["'self'", 'https:'],
          'img-src': [
            "'self'",
            'data:',
            'blob:',
            'market-assets.strapi.io',
            'https://yzbyuryyuhrupxjdogbm.supabase.co',
          ],
          'media-src': [
            "'self'",
            'data:',
            'blob:',
            'https://yzbyuryyuhrupxjdogbm.supabase.co',
          ],
          upgradeInsecureRequests: null,
        },
      },
    },
  },
  {
    name: 'strapi::cors',
    config: {
      origin: env.array('CORS_ORIGIN', [
        'http://localhost:1337',
        'http://localhost:3000',
        'http://127.0.0.1:1337',
        'http://127.0.0.1:3000',
        'https://strapi-3ovuseb9o-jcapurado2004-4689s-projects.vercel.app/',
      ]),
    },
  },
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];