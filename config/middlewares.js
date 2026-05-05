module.exports = ({ env }) => [
  'strapi::logger',
  'strapi::errors',
  'strapi::security',
  {
    name: 'strapi::cors',
    config: {
      origin: env.array('CORS_ORIGIN', [
        'http://localhost:1337',
        'http://localhost:3000',
        'http://127.0.0.1:1337',
        'http://127.0.0.1:3000',
        'https://strapi-kkwol64jd-jcapurado2004-4689s-projects.vercel.app/',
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
