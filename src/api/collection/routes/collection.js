'use strict';

/**
 * collection router
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = createCoreRouter('api::collection.collection', {
  config: {
    update: { policies: ['global::is-owner'] },
    delete: { policies: ['global::is-owner'] }
  }
});
