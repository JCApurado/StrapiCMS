'use strict';

/**
 * reaction router
 */

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/reactions/toggle',
      handler: 'reaction.toggle',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/reactions',
      handler: 'reaction.find',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/reactions/:id',
      handler: 'reaction.findOne',
      config: {
        policies: [],
        middlewares: [],
      },
    },
  ],
};
