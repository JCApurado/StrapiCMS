/** @param {{ request: { header: { origin?: string } } }} ctx */
const corsOrigin = (ctx) => {
  const origin = ctx.request.header.origin;
  if (!origin || origin === 'null') {
    return '*';
  }
  if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
    return origin;
  }
  return false;
};

module.exports = [
  'strapi::logger',
  'strapi::errors',
  'strapi::security',
  {
    name: 'strapi::cors',
    config: {
      origin: corsOrigin,
    },
  },
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];
