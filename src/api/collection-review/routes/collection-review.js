'use strict';

/**
 * collection-review router
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = createCoreRouter('api::collection-review.collection-review', {
  config: {
    update: { policies: ['global::is-owner'] },
    delete: { policies: ['global::is-owner'] }
  }
});
